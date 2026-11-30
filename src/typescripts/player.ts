import { G_API, G_PUBSUB } from "./main";

export class Player {
    init() {
        $("#play-close").on("click", () => {
            this.close();
        });
        G_PUBSUB.subscribe("player.play", async (params) => {
            await this.play(params.book, params.path);
        });
    }

    async play(book: string, path: string) {
        const result = await G_API.get(`/api/v1/download/${path}/0`);
        $("#extra-space").show();
        $("#player").show();
        $("#player img").attr("src", result.image);
        $("#player h1").text(book);
        $("#player h2").text(result.filenames[0]);
        $("#previous-track").prop("disabled", true);
        $("#next-track").prop("disabled", true);
        $("#chapter-index").prop("disabled", result.filenames.length == 1);
        $("#player audio").attr("src", result.track);
    }

    close() {
        const player = $("#player audio")[0] as HTMLAudioElement;
        player.pause();
        $("#player,#extra-space").hide();
    }
}
