import { G_API, G_THEME, G_PUBSUB } from "./main";
import { STORIES, Story, find_story } from "./story_data";

type Vote = "liked" | "loved" | "no_vote" | "disliked";

interface StorySave {
    vote: Vote;
    notes: string;
    read: boolean[];
}

interface PatreonSave {
    filter: boolean;
    read: boolean;
    unread: boolean;
    incomplete: boolean;
    liked: boolean;
    loved: boolean;
    no_vote: boolean;
    disliked: boolean;
    stories: Record<string, StorySave>;
}

export class Patreon {
    saved: PatreonSave;

    constructor() {
        this.saved = {
            filter: false,
            read: true,
            unread: true,
            incomplete: true,
            liked: true,
            loved: true,
            no_vote: true,
            disliked: true,
            stories: {},
        };
    }

    /**
     * Classify a story as "read" (all chapters read), "incomplete" (some chapters read), or "unread" (no chapters
     * read).
     *
     * @param num_links     Number of chapters in the story
     * @param read          Whether chapters have been read (unlisted chapters are considered unread)
     */
    private get_story_state(num_links: number, read: boolean[]): "read" | "incomplete" | "unread" {
        const read_count = read.filter(Boolean).length;
        if (read_count === 0) return "unread";
        if (read_count === num_links) return "read";
        return "incomplete";
    }

    get_filtered_stories(): Story[] {
        let stories: Story[] = [];
        for (const story of STORIES) {
            const state = this.get_story_state(story.links.length, this.saved.stories[story.path]?.read ?? []);
            const state_included = this.saved[state];
            const vote_included = this.saved[this.saved.stories[story.path]?.vote ?? "no_vote"];
            if (state_included && vote_included) {
                stories.push(story);
            }
        }
        return stories;
    }

    show_vote(image: JQuery<HTMLElement>, story: Story) {
        let sprite;
        const is_dark = G_THEME.in_dark();
        switch (this.saved.stories[story.path]?.vote) {
            case "liked":
                sprite = is_dark ? "s25" : "s51";
                break;
            case "loved":
                sprite = is_dark ? "s45" : "s71";
                break;
            case "disliked":
                sprite = is_dark ? "s35" : "s61";
                break;
            default:
                sprite = "s41";
                break;
        }
        image.attr("class", `vote ${sprite}`);
    }

    get_saved_story(path: string): StorySave {
        if (!(path in this.saved.stories)) {
            this.saved.stories[path] = { vote: "no_vote", notes: "", read: [] };
        }
        return this.saved.stories[path];
    }

    get_generic_icon(path: string): string {
        const saved_story = this.get_saved_story(path);
        const story = find_story(path);
        const is_dark = G_THEME.in_dark();
        if (story) {
            switch (this.get_story_state(story.links.length, saved_story.read)) {
                case "read":
                    return is_dark ? "s65" : "s21";
                case "unread":
                    return is_dark ? "s15" : "s11";
            }
        }
        return is_dark ? "s55" : "s31";
    }

    vote(image: JQuery<HTMLElement>, story: Story) {
        const is_dark = G_THEME.in_dark();
        let sprite = is_dark ? "s25" : "s51";
        let vote: Vote = "liked";
        switch (this.saved.stories[story.path]?.vote) {
            case "liked":
                vote = "loved";
                sprite = is_dark ? "s45" : "s71";
                break;
            case "loved":
                vote = "disliked";
                sprite = is_dark ? "s35" : "s61";
                break;
            case "disliked":
                vote = "no_vote";
                sprite = "s41";
                break;
        }
        this.get_saved_story(story.path).vote = vote;
        image.attr("class", `vote ${sprite}`);
        this.save();
        G_PUBSUB.publish("ui.update", undefined);
    }

    save() {
        void G_API.put("api/v1/user", { patreon_save: this.saved });
    }
}
