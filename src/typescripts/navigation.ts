import { G_API, G_PRODUCTS, G_PUBSUB, G_UI, G_CART } from "./main";
import { find_story } from "./story_data";

/**
 * Client-side router: turns a URL path into the UI section to show.
 *
 * Subscribes to "navigate.go" and intercepts user-initiated browser navigations (via the Navigation API) so
 * that links within the site don't reload the page.
 */
export class Navigator {
    /**
     * Subscribe to "navigate.go" and start intercepting browser navigations.
     */
    init() {
        G_PUBSUB.subscribe("navigate.go", async (params) => {
            await this.go(params.path, params.save);
        });
        navigation.addEventListener("navigate", async (event) => {
            await this.navigate(event);
        });
    }

    /**
     * Handle a browser navigation by routing it in-page instead of loading a new page.
     *
     * Downloads, form submissions, and navigations the page didn't start from a user action are left alone.
     *
     * @param event   Navigation API event
     */
    async navigate(event: NavigateEvent) {
        window.scrollTo({ top: 0, left: 0, behavior: "smooth" });

        // `this` isn't the Navigator inside handler(), so keep a reference
        const navigator = this;
        if (event.canIntercept && !event.downloadRequest && !event.formData && event.userInitiated) {
            const target_url = new URL(event.destination.url);
            event.intercept({
                async handler() {
                    event.preventDefault();
                    await navigator.go(target_url.pathname);
                },
            });
        }
    }

    /**
     * Show the section for a URL path.
     *
     * Fixed paths are matched first, then product listing paths, then /user/order/{order_id}. Anything else shows
     * the shop page.
     *
     * @param path    URL path to route
     * @param save    If true, push the path onto the browser history
     */
    async go(path: string, save?: boolean): Promise<void> {
        window.scrollTo({ top: 0, left: 0, behavior: "smooth" });

        if (save) {
            history.pushState(null, "", path);
        }
        switch (path) {
            // Simple, static URLs
            case "/articles/ai":
                G_PUBSUB.publish("ui.show_section", { section: "ai" });
                break;
            case "/articles/executioners-gambit":
                G_UI.sections.look_inside.path = "/static/html/executioners-gambit.html";
                G_PUBSUB.publish("ui.show_section", { section: "look_inside" });
                break;
            case "/articles/fair-trade":
                G_UI.sections.look_inside.path = "/static/html/fair-trade.html";
                G_PUBSUB.publish("ui.show_section", { section: "look_inside" });
                break;
            case "/articles/long-way-home":
                G_UI.sections.look_inside.path = "/static/html/long-way-home.html";
                G_PUBSUB.publish("ui.show_section", { section: "look_inside" });
                break;
            case "/articles/nobody-left-behind":
                G_UI.sections.look_inside.path = "/static/html/nobody-left-behind.html";
                G_PUBSUB.publish("ui.show_section", { section: "look_inside" });
                break;
            case "/articles/privacy":
                G_PUBSUB.publish("ui.show_section", { section: "privacy" });
                break;
            case "/articles/reapers-lottery":
                G_UI.sections.look_inside.path = "/static/html/reapers-lottery.html";
                G_PUBSUB.publish("ui.show_section", { section: "look_inside" });
                break;
            case "/articles/skeleton-crew":
                G_UI.sections.look_inside.path = "/static/html/skeleton-crew.html";
                G_PUBSUB.publish("ui.show_section", { section: "look_inside" });
                break;
            case "/articles/sitemap":
                G_PUBSUB.publish("ui.show_section", { section: "sitemap" });
                break;
            case "/articles/small-world":
                G_UI.sections.look_inside.path = "/static/html/small-world.html";
                G_PUBSUB.publish("ui.show_section", { section: "look_inside" });
                break;
            case "/articles/tales-of-hayven-celestia-1":
                G_UI.sections.look_inside.path = "/static/html/tales-of-hayven-celestia-1.html";
                G_PUBSUB.publish("ui.show_section", { section: "look_inside" });
                break;
            case "/articles/tales-of-hayven-celestia-2":
                G_UI.sections.look_inside.path = "/static/html/tales-of-hayven-celestia-2.html";
                G_PUBSUB.publish("ui.show_section", { section: "look_inside" });
                break;
            case "/gre7g/about":
                G_PUBSUB.publish("ui.show_section", { section: "about" });
                break;
            case "/gre7g/appearances":
                G_PUBSUB.publish("ui.show_section", { section: "appearances" });
                break;
            case "/gre7g/contact":
                G_PUBSUB.publish("ui.show_section", { section: "contact" });
                break;
            case "/login": // Bounce from Cognito
                history.replaceState(null, "", "/");
                G_PUBSUB.publish("ui.show_section", { section: "products" });
                const response = await G_API.put("/api/v1/guest", {});
                G_CART.contents = response.products;
                G_PUBSUB.publish("cart.update", undefined);
                G_PUBSUB.publish("ui.update", undefined);
                G_PUBSUB.publish("user.logged_in", undefined);
                break;
            case "/patreon":
                G_PUBSUB.publish("ui.show_section", { section: "patreon_index" });
                break;
            case "/shop/products":
                G_PUBSUB.publish("ui.show_section", { section: "products" });
                break;
            case "/user/cart":
                G_PUBSUB.publish("ui.show_section", { section: "cart" });
                break;
            case "/user/downloads":
                G_PUBSUB.publish("ui.show_section", { section: "downloads_loading" });
                await G_PUBSUB.publish_async("downloads.fetch", undefined);
                G_PUBSUB.publish("ui.show_section", { section: "downloads" });
                break;
            case "/user/orders":
                G_PUBSUB.publish("ui.show_section", { section: "orders_loading" });
                await G_PUBSUB.publish_async("orders.fetch", undefined);
                G_PUBSUB.publish("ui.show_section", { section: "orders" });
                break;
            case "/user/password":
                G_PUBSUB.publish("ui.show_section", { section: "password" });
                break;
            default:
                // Check URLs from the product listings
                if (G_PRODUCTS.has_path(path)) {
                    await G_PRODUCTS.show_path(path);
                } else {
                    // None of those matched, so now we have to go through the paths that actually dissect the URL
                    const parts = path.split("/");
                    if (parts.length == 4 && parts[1] == "user" && parts[2] == "order") {
                        // URL: /user/order/{order_id}
                        G_PUBSUB.publish("ui.show_section", { section: "order_loading" });
                        try {
                            const order = await G_API.get(`/api/v1/order/${parts[3]}`);
                            G_UI.sections.order.order = order.order;
                        } catch {
                            G_UI.sections.order.order = null;
                        }
                        // The order page has handling logic if the user isn't logged in
                        G_PUBSUB.publish("ui.show_section", { section: "order" });
                    } else if (parts.length == 4 && parts[1] == "user" && parts[2] == "downloads") {
                        // URL /user/downloads/{book}
                        G_UI.sections.track_select.path = parts[3];
                        try {
                            G_UI.sections.track_select.download = null;
                            G_UI.sections.track_select.download = await G_API.get(`/api/v1/download/${parts[3]}/0`);
                        } catch {}
                        G_PUBSUB.publish("ui.show_section", { section: "track_select" });
                    } else if (parts.length == 3 && parts[1] == "patreon") {
                        // URL /patreon/{story}
                        G_UI.sections.story_parts.story = find_story(path);
                        G_PUBSUB.publish("ui.show_section", { section: "story_parts" });
                    } else {
                        G_PUBSUB.publish("ui.show_section", { section: "shop" });
                    }
                }
        }
    }
}
