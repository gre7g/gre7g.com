import { G_PRODUCTS, G_PUBSUB } from "./main";
import { Product } from "./products";
import { STORIES } from "./story_data";

interface Crumb {
    name: string;
    path: string;
    parent: string;
    children?: string[];
    title?: string;
}

/**
 * This class tracks all the navigation paths, shows the breadcrumbs, and displays a sitemap.
 */
export class Breadcrumbs {
    section: JQuery<HTMLElement>;

    constructor(section: JQuery<HTMLElement>) {
        this.section = section;
    }

    crumbs: Record<string, Crumb> = {
        "/": { name: "", path: "/", parent: "" },
        "/articles/ai": { name: "AI Policy", path: "/articles/ai", parent: "/articles/sitemap" },
        "/articles/executioners-gambit": {
            name: "Executioner's Gambit",
            path: "/articles/executioners-gambit",
            parent: "/shop/books/executioners-gambit",
        },
        "/articles/fair-trade": {
            name: "Fair Trade",
            path: "/articles/fair-trade",
            parent: "/shop/books/fair-trade",
        },
        "/articles/long-way-home": {
            name: "Long Way Home (sample)",
            path: "/articles/long-way-home",
            parent: "/shop/books/long-way-home",
        },
        "/articles/nobody-left-behind": {
            name: "Nobody Left Behind (sample)",
            path: "/articles/nobody-left-behind",
            parent: "/shop/books/nobody-left-behind",
        },
        "/articles/privacy": { name: "Privacy Policy", path: "/articles/privacy", parent: "/articles/sitemap" },
        "/articles/reapers-lottery": {
            name: "Reaper's Lottery (sample)",
            path: "/articles/reapers-lottery",
            parent: "/shop/books/reapers-lottery",
        },
        "/articles/sitemap": { name: "Sitemap", path: "/articles/sitemap", parent: "/" },
        "/articles/skeleton-crew": {
            name: "Skeleton Crew (sample)",
            path: "/articles/skeleton-crew",
            parent: "/shop/books/skeleton-crew",
        },
        "/articles/small-world": {
            name: "Small World (sample)",
            path: "/articles/small-world",
            parent: "/shop/books/small-world",
        },
        "/articles/tales-of-hayven-celestia-1": {
            name: "Tales of Hayven Celestia I (sample)",
            path: "/articles/tales-of-hayven-celestia-1",
            parent: "/shop/books/tales-of-hayven-celestia-1",
        },
        "/articles/tales-of-hayven-celestia-2": {
            name: "Tales of Hayven Celestia II (sample)",
            path: "/articles/tales-of-hayven-celestia-2",
            parent: "/shop/books/tales-of-hayven-celestia-2",
        },
        "/gre7g/about": { name: "About Gre7g Luterman", path: "/gre7g/about", parent: "/" },
        "/gre7g/appearances": { name: "Upcoming Appearances", path: "/gre7g/appearances", parent: "/gre7g/about" },
        "/gre7g/contact": { name: "Contact Me", path: "/gre7g/contact", parent: "/gre7g/about" },
        "/patreon": { name: "Patreon Story Index", path: "/patreon", parent: "/" },
        "/shop/products": { name: "Products", path: "/shop/products", parent: "/" },
        "/user/cart": { name: "Shopping Cart", path: "/user/cart", parent: "/user/orders" },
        "/user/downloads": { name: "Digital Purchases", path: "/user/downloads", parent: "/user/orders" },
        "/user/password": { name: "Change Password", path: "/user/password", parent: "/user/orders" },
        "/user/orders": { name: "Order History", path: "/user/orders", parent: "/" },
    };

    init() {
        G_PUBSUB.subscribe("navigate.go", (params) => {
            this.show_breadcrumbs(params.path);
        });
        G_PUBSUB.subscribe("navigate.bury_url", (params) => {
            this.show_breadcrumbs("/");
        });

        // Set titles
        for (const crumb of Object.values(this.crumbs)) {
            crumb.title = crumb.name;
        }

        // Add products to sitemap
        const add_product = (product: Product) => {
            const parent = G_PRODUCTS.find_by_id(product.parent_id ?? "");
            if (parent) {
                this.crumbs[product.listing_path] = {
                    name: product.media,
                    title: product.name,
                    path: product.listing_path,
                    parent: parent.listing_path,
                };
            } else {
                this.crumbs[product.listing_path] = {
                    name: product.name,
                    title: product.name,
                    path: product.listing_path,
                    parent: "/shop/products",
                };
            }

            // Check for any streaming downloads
            for (const download of Object.keys(product.downloads)) {
                if (download.startsWith("streaming/")) {
                    const path = `/user/downloads/${download.substring(10)}`;
                    this.crumbs[path] = {
                        name: ".mp3 Tracks",
                        title: `${product.name} Tracks`,
                        path,
                        parent: product.listing_path,
                    };
                }
            }
        };
        for (const product of Object.values(G_PRODUCTS.product_list)) add_product(product);
        for (const story of STORIES) {
            this.crumbs[story.path] = {
                name: story.title,
                title: story.title,
                path: story.path,
                parent: "/patreon",
            };
        }
        // Cross-reference children
        for (const [path, breadcrumb] of Object.entries(this.crumbs)) {
            if (breadcrumb.parent) {
                if (!this.crumbs[breadcrumb.parent].children) {
                    this.crumbs[breadcrumb.parent].children = [];
                }
                // @ts-ignore
                this.crumbs[breadcrumb.parent].children.push(path);
            }
        }

        // Sort children
        for (const breadcrumb of Object.values(this.crumbs)) {
            if (breadcrumb.children) {
                breadcrumb.children.sort((a, b) => this.crumbs[a].name.localeCompare(this.crumbs[b].name));
            }
        }
    }

    /**
     * Recursively show the sitemap.
     *
     * @param list      <ul> element to contain the sitemap.
     * @param crumb     Parent breadcrumb to add.
     */
    show_sitemap(list: JQuery<HTMLElement>, crumb: Crumb) {
        const name = crumb.name ? crumb.name : "Gre7g&rsquo;s Bookshop";
        const html = `<li><a href="${crumb.path}" class="internal">${name}</a></li>`;
        const child = list.append(html).children().last();
        if (crumb.children) {
            const sublist = child.append("<ul></ul>").find("ul");
            for (const child_path of crumb.children) {
                this.show_sitemap(sublist, this.crumbs[child_path]);
            }
        }
    }

    /**
     * Show a breadcrumb trail for the current path.
     *
     * @param path      Current path.
     */
    show_breadcrumbs(path: string) {
        let crumb = this.crumbs[path] ?? this.crumbs["/"];
        document.title = "Gre7g's Bookshop" + (crumb.title ? ` − ${crumb.title}` : "");
        this.section.empty();
        while (path) {
            const name = crumb.name ? crumb.name : "Gre7g&rsquo;s Bookshop";
            const html = `<li><a href="${crumb.path}">${name}</a></li>`;
            this.section.prepend(html);
            path = crumb.parent;
            crumb = this.crumbs[path];
        }
        this.section.find("a").on("click", G_PUBSUB.link);
    }
}
