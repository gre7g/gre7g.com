import { $ } from "jquery";

import { G_PUBSUB } from "./main";

const THEME_KEY = "theme";

/**
 * Light/dark theme toggle stored in localStorage, falling back to the OS preference.
 */
export class Theme {
    body: JQuery<HTMLInputElement> = $("body");
    input: JQuery<HTMLInputElement> = $("#theme-toggle > input");

    init() {
        this.input.on("change", () => {
            this.toggle();
            G_PUBSUB.publish("ui.update", undefined);
        });

        const saved_theme = localStorage.getItem(THEME_KEY);
        if (saved_theme) {
            this.body.toggleClass("dark", saved_theme === "dark");
            this.input.prop("checked", saved_theme === "dark");
        } else {
            const prefers_dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
            this.body.toggleClass("dark", prefers_dark);
            this.input.prop("checked", prefers_dark);
        }
    }

    in_dark() {
        return this.body.hasClass("dark");
    }

    toggle() {
        const is_dark = this.in_dark();
        this.body.toggleClass("dark", !is_dark);
        this.input.prop("checked", !is_dark);
        localStorage.setItem(THEME_KEY, !is_dark ? "dark" : "light");
    }
}
