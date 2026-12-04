import { $ } from "jquery";

import { G_API, G_PUBSUB } from "./main";

// Key to save the player's state
const STREAMING_KEY = "streaming";

/**
 * Response from /api/v1/download/{book}/{track}
 */
export interface Download {
    // Name of the book
    book: string | null;
    // All filenames in the book
    filenames: string[];
    // Image to display
    image: string;
    // URL of the requested track
    track: string;
}

/**
 * Saved position where the player left off
 */
interface Bookmark {
    track_num: number;
    position: number;
}

/**
 * Saved streaming data
 */
interface Streaming {
    volume: number;
    // Book name maps to a bookmark
    bookmarks: Record<string, Bookmark>;
}

/**
 * In-site MP3 player that can stream samples and whole audiobooks
 *
 * Launch the player by publishing player.play({book: "book-name", path: "book-path"})
 */
export class Player {
    // Book name
    book: string = "";
    // This path corresponds to /streaming/{path} in the downloads S3
    path: string = "";
    track_num: number = 0;
    // This is a copy of the last structure returned by the API
    download: Download | null = null;
    // The audio control (JQuery)
    audio: JQuery<HTMLAudioElement> = $("#player audio");
    // The underlying HTML audio element
    audio_obj: HTMLAudioElement;

    constructor() {
        this.audio_obj = this.audio[0];
    }

    init() {
        $("#previous-track").on("click", async () => {
            await this.play(this.book, this.path, this.track_num - 1, false);
        });
        $("#next-track").on("click", async () => {
            await this.play(this.book, this.path, this.track_num + 1, false);
        });
        $("#play-close").on("click", () => {
            this.close();
        });
        $("#chapter-index").on("click", async () => {
            G_PUBSUB.publish("navigate.go", { path: `/user/downloads/${this.path}`, save: true });
        });
        this.audio.on("ended", async () => {
            await this.ended();
        });
        this.audio.on("pause", () => {
            this.save(this.track_num, this.audio_obj.currentTime);
        });
        G_PUBSUB.subscribe("player.play", async (params) => {
            await this.play(params.book, params.path, params.track_num);
        });
    }

    /**
     * This handler opens the player and optionally starts playing.
     *
     * @param book          Book name
     * @param path          Path to the book
     * @param track_num     Track number
     * @param start         true=Start playing
     * @private
     */
    private async play(book: string, path: string, track_num?: number, start: boolean = true) {
        this.book = book;
        this.path = path;

        // If specified, save the track number.
        if (typeof track_num === "number") {
            this.save(track_num);
        }

        // Note that the caller doesn't instruct where to start playing. We search for a "left-off" bookmark, and
        // default to the beginning of the book if one can't be found.
        const bookmark = this.restore();
        this.track_num = bookmark.track_num;

        // Now that we know what we're going to play, we need to fetch the track's URL. This must be done each time a
        // track is played because the pre-signed URL expires after an hour.
        $("#extra-space").show();
        $("#player").show();
        try {
            this.download = await G_API.get(`/api/v1/download/${path}/${this.track_num}`);
            if (this.download) {
                this.audio_obj.currentTime = bookmark.position;

                // Display the player and set its contents. Normally, I make the entire object based on a single ID, and
                // then we search for elements beneath it. I guess I got lazy here?
                $("#player img").attr("src", this.download.image);
                $("#player h1").text(book);
                $("#player h2").text(this.download.filenames[this.track_num]);
                $("#previous-track").prop("disabled", this.track_num == 0);
                $("#next-track").prop("disabled", this.track_num == this.download.filenames.length - 1);
                $("#chapter-index").prop("disabled", this.download.filenames.length == 1);
                this.audio.attr("src", this.download.track);

                // Start playing
                if (start) {
                    await this.audio_obj.play();
                }
            }
        } catch {
            this.close();
            G_PUBSUB.publish("ui.show_error", {
                message: "I've encountered an error and am unable to stream this track. Sorry!",
            });
        }
    }

    /**
     * The current track has ended.
     * @private
     */
    private async ended() {
        if (this.download) {
            // The track has ended. Was it the last track?
            if (this.track_num < this.download.filenames.length - 1) {
                // No, there's still more. Advance to the next.
                await this.play(this.book, this.path, this.track_num + 1);
            } else {
                // There's no more. Delete the bookmark. If they play it again, they'll start from the beginning.
                this.delete();
            }
        }
    }

    /**
     * Save the current position in the book.
     * @param track_num     Track number.
     * @param position      Play position in seconds.
     * @private
     */
    private save(track_num: number, position: number = 0.0) {
        let streaming: Streaming;
        try {
            // Start by loading the existing streaming object, if any, so we don't lose the data for other books.
            streaming = JSON.parse(localStorage.getItem(STREAMING_KEY) ?? "");
        } catch {
            // If there wasn't a saved streaming object or the object is corrupted, create a new one.
            streaming = { volume: 1.0, bookmarks: {} };
        }

        // Update the object
        streaming.volume = this.audio_obj.volume;
        streaming.bookmarks[this.book] = { track_num, position };

        // Save it
        localStorage.setItem(STREAMING_KEY, JSON.stringify(streaming));
    }

    /**
     * Return the saved position in the book and set the saved volume level.
     * @private
     */
    private restore(): Bookmark {
        try {
            // Try to fetch the existing streaming object, if any.
            const streaming: Streaming = JSON.parse(localStorage.getItem(STREAMING_KEY) ?? "");

            // Set the volume level.
            this.audio_obj.volume = streaming.volume;

            // Return the saved position, if any.
            const bookmark = streaming.bookmarks[this.book];
            if (bookmark) {
                return bookmark;
            }
        } catch {}

        // Default to the beginning of the book.
        return { track_num: 0, position: 0.0 };
    }

    /**
     * Delete the saved position in the book.
     * @private
     */
    private delete() {
        try {
            // Start by loading the existing streaming object, if any, so we don't lose the data for other books.
            const streaming: Streaming = JSON.parse(localStorage.getItem(STREAMING_KEY) ?? "");

            // Delete the bookmark for this book.
            delete streaming.bookmarks[this.book];

            // Save the updated streaming object.
            localStorage.setItem(STREAMING_KEY, JSON.stringify(streaming));
        } catch {}
    }

    /**
     * Stop, close the player, and save the current position.
     */
    close() {
        this.audio_obj.pause();
        this.save(this.track_num, this.audio_obj.currentTime);
        $("#player,#extra-space").hide();
    }
}
