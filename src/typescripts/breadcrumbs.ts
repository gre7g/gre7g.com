import { G_PRODUCTS } from "./main";
import { Product } from "./products";

interface Crumb {
    name: string;
    path: string;
    parent: string;
    children?: string[];
}

/**
 * This class tracks all the navigation paths, shows the breadcrumbs, and displays a sitemap.
 */
export class Breadcrumbs {
    crumbs: Record<string, Crumb> = {
        "/": { name: "", path: "/", parent: "" },
        "/articles/ai": { name: "AI Policy", path: "/articles/ai", parent: "/articles/sitemap" },
        "/articles/privacy": { name: "Privacy Policy", path: "/articles/privacy", parent: "/articles/sitemap" },
        "/articles/sitemap": { name: "Sitemap", path: "/articles/sitemap", parent: "/" },
        "/gre7g/about": { name: "About Gre7g Luterman", path: "/gre7g/about", parent: "/" },
        "/gre7g/appearances": { name: "Upcoming Appearances", path: "/gre7g/appearances", parent: "/gre7g/about" },
        "/gre7g/contact": { name: "Contact Me", path: "/gre7g/contact", parent: "/gre7g/about" },
        "/shop/products": { name: "Products", path: "/shop/products", parent: "/" },
        "/user/cart": { name: "Shopping Cart", path: "/user/cart", parent: "/user/orders" },
        "/user/password": { name: "Change Password", path: "/user/password", parent: "/user/orders" },
        "/user/orders": { name: "Order History", path: "/user/orders", parent: "/" },
    };

    init() {
        // Add products to sitemap
        const add_product = (product: Product) => {
            const parent = G_PRODUCTS.find_by_id(product.parent_id ?? "");
            if (parent) {
                this.crumbs[product.listing_path] = {
                    name: product.media,
                    path: product.listing_path,
                    parent: parent.listing_path,
                };
            } else {
                this.crumbs[product.listing_path] = {
                    name: product.name,
                    path: product.listing_path,
                    parent: "/shop/products",
                };
            }
        };
        for (const product of Object.values(G_PRODUCTS.product_list)) add_product(product);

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
        const html = `<li><a href="${crumb.path}">${name}</a></li>`;
        const child = list.append(html).children().last();
        if (crumb.children) {
            const sublist = child.append("<ul></ul>").find("ul");
            for (const child_path of crumb.children) {
                this.show_sitemap(sublist, this.crumbs[child_path]);
            }
        }
    }
}
