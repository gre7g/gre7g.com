import { $ } from "jquery";

const THEME_KEY = "theme";

/**
 * Light/dark theme toggle stored in localStorage, falling back to the OS preference.
 */
export class Theme {
    init() {

        $("#theme-toggle > input").on("change", () => {
            Theme.toggle();
        });


        const savedTheme = localStorage.getItem(THEME_KEY);
        if (savedTheme) {
            $("body").toggleClass("dark", savedTheme === "dark");
            $("#theme-toggle > input").prop("checked", savedTheme === "dark");
        } else {
            const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
            $("body").toggleClass("dark", prefersDark);
            $("#theme-toggle > input").prop("checked", prefersDark);
        }
    }

    static toggle() {
        const isDark = $("body").hasClass("dark");
        $("body").toggleClass("dark", !isDark);
        $("#theme-toggle > input").prop("checked", !isDark);
        localStorage.setItem(THEME_KEY, !isDark ? "dark" : "light");
    }
}