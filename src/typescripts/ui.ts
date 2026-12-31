import { $ } from "jquery";

import { Breadcrumbs } from "./breadcrumbs";
import { Carousel } from "./carousel";
import { DropDown } from "./drop_down";
import { G_API, G_CART, G_PRODUCTS, G_PUBSUB, G_UI } from "./main";
import { Order, has_physical } from "./orders";
import { check_password, PasswordStatus } from "./password";
import { Patreon } from "./patreon";
import { Download } from "./player";
import { Product } from "./products";
import { STORIES, Story } from "./story_data";

// Constants:
const SERIES_PATTERN = /[\d.]+/;

interface Purchase {
    product_name: string;
    product_image: string;
    timestamp: string;
    order_id: string;
    downloads: Record<string, string | null>;
}

/**
 * Format a number as US dollars and put it in an element.
 *
 * @param select  Element to update
 * @param cost    Amount in dollars
 */
function update_cost(select: JQuery<HTMLElement>, cost: number) {
    const currency = new Intl.NumberFormat("default", {
        style: "currency",
        currency: "USD",
    }).format(cost);
    select.text(currency);
}

/**
 * Base class for a page section. On its own it's used for static sections that need no code.
 *
 * Subclasses override init() for one-time setup and update() to render the section each time it's shown.
 */
class InertSection {
    section: JQuery<HTMLElement>;

    constructor(section: JQuery<HTMLElement>) {
        this.section = section;
    }

    init() {}
    async update() {}
}

/**
 * A section built around a list.
 *
 * The first <li> in the HTML is a template: it's removed from the page and cloned for each item when rendering.
 */
class ListSection extends InertSection {
    unordered_list: JQuery<HTMLElement>;
    list_item: JQuery<HTMLElement>;

    constructor(section: JQuery<HTMLElement>) {
        super(section);
        this.unordered_list = section.find("ul");
        // Detaches every <li> in the section, nested ones included, so a nested list's template has to be detached
        // first (see OrderUI and OrdersUI)
        this.list_item = section.find("li").detach();
    }
}

/**
 * The product grid (#products). Lists every top-level product (formats of a book are left out).
 */
class ProductsUI extends ListSection {
    override async update() {
        this.unordered_list.empty();
        const product_list = Object.values(G_PRODUCTS.product_list);
        product_list.sort((a, b) => a.sort_order - b.sort_order);
        for (const product of product_list) {
            if (!product.parent_id) {
                const new_item = this.list_item.clone();
                new_item.find("a").attr("href", product.listing_path);
                new_item.find("img").attr("src", product.images[0]);
                new_item.find(".product-name").text(product.name);
                this.unordered_list.append(new_item);
            }
        }
        this.unordered_list.find("a").on("click", G_PUBSUB.link);
    }
}

/**
 * The shop page (#shop). Same product grid as ProductsUI.
 */
class ShopUI extends ProductsUI {}

/**
 * The product listing page (#product-listing).
 *
 * Shows the product's images, name, price, and description. A product with formats (children) shows links to
 * them in place of an Add to Cart button.
 */
class ProductUI extends InertSection {
    // Product to show; set by Products.show_path() before the section is shown
    product: Product | null = null;
    carousel: Carousel;

    constructor(section: JQuery<HTMLElement>, example: JQuery<HTMLElement>, views: JQuery<HTMLElement>) {
        super(section);
        this.carousel = new Carousel(example, views);
    }

    /**
     * Set up the carousel and hook up the Add to Cart button.
     */
    override init() {
        this.carousel.init();
        this.section.find(".add-to-cart").on("click", () => {
            this.add_to_cart();
        });
    }

    /**
     * Add the product being shown to the cart.
     */
    add_to_cart() {
        if (G_UI.sections.product.product) {
            G_PUBSUB.publish("cart.add", { product: G_UI.sections.product.product });
        }
    }

    /**
     * Format the price for display.
     *
     * @returns    The cost, or for a product with formats, "from" the cheapest format's cost
     */
    private price(): string {
        if (this.product?.child_ids.length == 0) {
            return new Intl.NumberFormat("default", {
                style: "currency",
                currency: "USD",
            }).format(this.product.cost_per);
        } else {
            let min_cost = 9999.99;
            const check_min = (product: Product) => {
                if (this.product?.child_ids.includes(product.product_id) && product.cost_per < min_cost) {
                    min_cost = product.cost_per;
                }
            };
            Object.values(G_PRODUCTS.product_list).forEach(check_min);
            return `from ${min_cost}`;
        }
    }

    /**
     * Build links to the product's formats.
     *
     * @returns    HTML such as '<a>ebook</a>, <a>paperback</a>, and <a>audiobook</a>', or "" if there are none
     */
    private media_links(): string {
        let links: string[] = [];
        const add_link = (product: Product) => {
            if (this.product?.child_ids.includes(product.product_id)) {
                links.push(`<a href="${product.listing_path}">${product.media}</a>`);
            }
        };
        Object.values(G_PRODUCTS.product_list).forEach(add_link);
        const formatter = new Intl.ListFormat("en", { style: "long", type: "conjunction" });
        return formatter.format(links);
    }

    /**
     * Build links to other places where the product is available.
     *
     * @param url   URL of "another place" to find the product
     * @private
     */
    private also_available_html(url: string): string {
        let where;
        if (this.product?.media == "audiobook") {
            where = "Audible";
        } else if (url.includes("amazon")) {
            where = "Amazon";
        } else if (url.includes("etsy")) {
            where = "Etsy";
        } else {
            where = "Payhip";
        }
        return `<li><a href="${url}" target="_blank" rel="noopener noreferrer" class="${where}" title="${where}">${where}</a></li>`;
    }

    override async update() {
        this.carousel.images = this.product?.images ?? [];
        this.carousel.update();
        let button = this.section.find(".add-to-cart");
        button.toggle(this.product?.child_ids.length == 0);
        button.text(this.product?.quantity ? "Add to Cart" : "Out of Stock");
        button.prop("disabled", !this.product?.quantity);
        $("#price").text(this.price());
        this.section.find(".product-name").text(this.product?.name!);
        let description: string = this.product?.description!;
        // A format's description is appended to its book's description
        if (this.product?.parent_id) {
            description = G_PRODUCTS.find_by_id(this.product.parent_id)?.description + description;
        }
        this.section.find(".description").html(description!);
        const media = this.media_links();
        $("#add-to-cart").toggle(media == "");
        const media_element = this.section.find(".media");
        media_element.toggle(media != "");
        const span = media_element.find("span");
        span.html(media);
        span.find("a").on("click", G_PUBSUB.link);
        this.section.find(".series").toggle(!!this.product?.in_this_series.length);
        let list = this.section.find(".series ul");
        list.empty();
        for (const product_id of this.product?.in_this_series ?? []) {
            const product = G_PRODUCTS.find_by_id(product_id);
            if (product) {
                const match = product_id.match(SERIES_PATTERN);
                const number = product.name.includes(match?.[0] ?? "XXX") ? "" : match?.[0];
                list.append(
                    `<li><span class="number">${number}</span> <a href="${product.listing_path}">${product.name}</a></li>`,
                );
            }
        }
        list.find("a").on("click", G_PUBSUB.link);
        this.section.find(".external").toggle(!!this.product?.also_available.length);
        list = this.section.find(".external ul");
        list.empty();
        for (const link of this.product?.also_available ?? []) {
            list.append(this.also_available_html(link));
        }
        button = this.section.find(".look-inside");
        let visible = this.product?.media != "audiobook" && !!this.product?.look_inside;
        button.toggle(visible);
        button.off("click").on("click", () => {
            G_PUBSUB.publish("navigate.go", { path: this.product?.look_inside ?? "/", save: true });
        });
        button = this.section.find(".play-sample");
        visible = this.product?.media == "audiobook" && !!this.product?.look_inside;
        button.toggle(visible);
        button.off("click").on("click", () => {
            G_PUBSUB.publish("player.play", { book: this.product?.name ?? "", path: this.product?.look_inside ?? "/" });
        });
    }
}

/**
 * The cart page (#cart). Lists the cart contents with quantity inputs, extended costs, and remove buttons.
 *
 * Subscribes to "cart.update_qty" and "cart.update".
 */
class CartUI extends ListSection {
    show_sold_out = true;

    override init() {
        G_PUBSUB.subscribe("cart.update_qty", async (params) => {
            this.update_qty(params.product_index, params.quantity);
        });
        G_PUBSUB.subscribe("cart.update", async () => {
            await this.update();
        });
    }

    /**
     * Show the new extended cost of a cart entry after its quantity changes.
     *
     * @param product_index   Index into the cart contents
     * @param quantity        New quantity
     */
    update_qty(product_index: number, quantity: number) {
        const select = this.section.find(`li:nth-child(${product_index + 1}) .ext-cost`);
        update_cost(select, G_CART.contents[product_index].cost_per * quantity);
    }

    show_cost_per(item: JQuery<HTMLElement>, product: Product) {
        const cost_per = new Intl.NumberFormat("default", {
            style: "currency",
            currency: "USD",
        }).format(product.cost_per);
        const ext_cost = new Intl.NumberFormat("default", {
            style: "currency",
            currency: "USD",
        }).format(product.cost_per * product.quantity);
        item.text(`${cost_per} x ${product.quantity} = ${ext_cost}`);
    }

    override async update(show_qty: boolean = false) {
        this.unordered_list.empty();
        let subtotal = 0.0;
        for (const [index, product] of G_CART.contents.entries()) {
            if (product.quantity || this.show_sold_out) {
                const new_item = this.list_item.clone();
                // Each <li> remembers its index so its input and button handlers know which entry they're for
                new_item.data("product_index", index);
                const name = new_item.find(".product-name");
                name.text(product.name);
                name.attr("href", product.listing_path);
                const quantity = new_item.find("input");
                if (product.quantity == 0) {
                    new_item.find(".sold-out").show();
                    quantity.hide();
                }
                quantity.val(product.quantity);
                quantity.on("input", function () {
                    const input = $(this);
                    let quantity = parseInt(input.val() || "1", 10);
                    if (quantity < 0 || quantity > 9) {
                        quantity = 1;
                        input.val(quantity);
                    }
                    const product_index = input.closest("li").data("product_index");
                    G_PUBSUB.publish("cart.update_qty", { product_index, quantity });
                });
                const item_cost = product.cost_per * product.quantity;
                subtotal += item_cost;
                if (show_qty && product.quantity > 1) {
                    this.show_cost_per(new_item.find(".ext-cost"), product);
                } else {
                    update_cost(new_item.find(".ext-cost"), item_cost);
                }
                new_item.find("button").on("click", function () {
                    const list = $(this).closest("li");
                    const product_index = list.data("product_index");
                    G_PUBSUB.publish("cart.delete", { product_index });
                });
                this.unordered_list.append(new_item);
            }
        }
        this.section.find(".summary").toggle(G_CART.contents.length != 0);
        update_cost(this.section.find(".subtotal .amount"), subtotal);
    }
}

/**
 * CheckoutUI is a funny object since it can't be navigated to from an URL. We bury the URL that leads to it. To make a
 * loader for it, I had to split the work into two classes. This one fetches shipping from the API. The other displays
 * the checkout page.
 */
class CheckoutLoadingUI extends InertSection {
    override async update() {
        const response = await G_API.post("/api/v1/cart/shipping", {}, true);
        G_UI.sections.checkout.shipping_cost = response.shipping_cost;
        G_UI.sections.checkout.user_status = response.user_status;
        G_PUBSUB.publish("ui.show_section", { section: "checkout" });
    }
}
/**
 * The checkout page (#checkout).
 *
 * Lists the cart like CartUI, then fetches shipping from the API and shows the subtotal, shipping, and total. It
 * also asks the user to log in, or requires it (for digital downloads), depending on what the API says.
 */
class CheckoutUI extends CartUI {
    // Order total in dollars; PayPal shows it with the buttons
    total = 0.0;
    shipping_cost = 0.0;
    user_status = "";

    /**
     * Hook up the login button. (Doesn't subscribe to the cart events like CartUI does.)
     */
    override init() {
        this.show_sold_out = false;
        this.section.find("button.login").on("click", async () => {
            G_PUBSUB.publish("user.login", undefined);
        });
    }

    override async update() {
        await super.update(true);
        $("#checkout-status").hide();

        // Calculate subtotal
        let subtotal = 0.0;
        for (const product of G_CART.contents) {
            subtotal += product.quantity * product.cost_per;
        }
        update_cost(this.section.find(".subtotal .amount"), subtotal);

        // Get shipping
        update_cost(this.section.find(".shipping .amount"), this.shipping_cost);

        // Calculate total
        this.total = subtotal + this.shipping_cost;
        update_cost(this.section.find(".total .amount"), this.total);

        // Login status message
        const login_status = $("#login_status");
        const place_order = $("#place_order");
        switch (this.user_status) {
            case "logged_in":
                login_status.hide();
                place_order.show();
                break;
            case "may_log_in":
                login_status.show();
                login_status.find("span").html(`Please consider logging in or creating an
account. Yes, I know we all hate having to make an account on every freakin’ site we visit, but having an account makes 
things so much easier if you ever wish to access or contact me about an order. I promise not to share your address, and 
I won't spam you.`);
                place_order.show();
                break;
            case "must_log_in":
                login_status.show();
                login_status.find("span").html(`Digital downloads <em>must</em> be tied 
to an account. Yes, I know we all hate having to make an account on every freakin’ site we visit, but I promise not to 
share your address, and I won't spam you.`);
                place_order.hide();
                break;
        }
    }
}

/**
 * The order details page (#order): line items with downloads, totals, and a link to the PayPal transaction.
 */
class OrderUI extends ListSection {
    // Order to show; set before the section is shown
    order: Order | null = null;

    override async update() {
        this.section.find(".available").toggle(!!this.order);
        this.section.find(".order-note").toggle(!this.order);
        if (this.order) {
            this.unordered_list.empty();
            const date: Date = new Date(this.order.timestamp);
            this.section.find(".timestamp").text(date.toLocaleDateString() + ":");
            for (const product of this.order.products) {
                const new_item = this.list_item.clone();
                const item_link = new_item.find("a");
                item_link.attr("href", product.listing_path);
                item_link.text(product.name);
                const quantity = new_item.find(".quantity");
                if (product.quantity > 1) {
                    quantity.text(`Qty: ${product.quantity}`);
                } else {
                    quantity.hide();
                }
                update_cost(new_item.find(".amount"), product.cost_per * product.quantity);

                let html = "";
                let stream: string = "";
                for (const [download, url] of Object.entries(product.downloads)) {
                    if (download.startsWith("streaming/")) {
                        // Streaming links use a button to launch the player
                        stream = download.split("/").pop() ?? "";
                        html += `<button class="stream">Stream from Cloud</button>`;
                    } else {
                        // Other files use a download link
                        const type = download.split(".").pop();
                        html += `<a href="${url}" download="${download}" class="${type}">Download .${type}</a>`;
                    }
                }
                new_item.find("div").html(html);

                // If we created a streaming button, add a click handler
                if (stream) {
                    new_item.find("button").on("click", () => {
                        G_PUBSUB.publish("player.play", { book: product.name, path: stream });
                    });
                }

                this.unordered_list.append(new_item);
            }
            update_cost(this.section.find(".subtotal .amount"), this.order.subtotal_cost);
            update_cost(this.section.find(".shipping .amount"), this.order.shipping_cost);
            const discount = this.section.find(".discount");
            if (this.order.discount) {
                update_cost(discount.find(".amount"), this.order.discount);
                discount.show();
            } else {
                discount.hide();
            }
            update_cost(this.section.find(".total .amount"), this.order.total_cost);
            update_cost(this.section.find(".paid .amount"), -this.order.total_cost);
            const link = `https://www.paypal.com/unifiedtransactions/details/payment/${this.order.transaction_id}`;
            this.section.find("a.paypal").attr("href", link);
        }
    }
}

/**
 * The product names in one order on the orders page.
 *
 * OrdersUI points unordered_list at the order's list before each update().
 */
class MinimalOrderUI extends ListSection {
    order: Order | null = null;

    override async update() {
        this.unordered_list.empty();
        if (this.order) {
            for (const product of this.order.products) {
                const new_item = this.list_item.clone();
                new_item.find(".product-name").text(product.name);
                this.unordered_list.append(new_item);
            }
        }
    }
}

/**
 * The order history page (#orders). Lists past orders, newest first, with links to their details.
 *
 * If there are none, shows a note saying so, or asking the user to log in if they aren't.
 */
class OrdersUI extends ListSection {
    orders: Order[] = [];
    order_ui: MinimalOrderUI;
    note: JQuery<HTMLElement>;

    constructor(section: JQuery<HTMLElement>, order: JQuery<HTMLElement>) {
        // Created before super() so it can grab the product template <li> before ListSection detaches it
        const order_ui = new MinimalOrderUI(order);
        super(section);
        this.order_ui = order_ui;
        this.note = section.find(".orders-note");
    }

    override init() {
        G_PUBSUB.subscribe("orders.fetch", this.fetch.bind(this));
    }
    /**
     * Fetch the user's orders from the API. On error, show no orders.
     */
    async fetch() {
        let orders;
        try {
            orders = await G_API.get("/api/v1/order");
            orders.orders.sort((a: Order, b: Order) => b.timestamp.localeCompare(a.timestamp));
            this.orders = orders.orders;
        } catch {
            this.orders = [];
        }
    }

    override async update() {
        this.unordered_list.empty();
        if (this.orders.length) {
            for (const order of this.orders) {
                const new_item = this.list_item.clone();
                const order_link = new_item.find("a");
                order_link.attr("href", `/user/order/${order.order_id}`);
                const date: Date = new Date(order.timestamp);
                order_link.text(date.toLocaleDateString());
                this.order_ui.unordered_list = new_item.find("ul");
                this.order_ui.order = order;
                await this.order_ui.update();
                this.unordered_list.append(new_item);
            }
            this.note.hide();
        } else {
            const logged_in = await G_API.logged_in();
            const html = logged_in ? "Found no old orders" : '<a class="login">Log in</a> to view old orders';
            this.note.html(html);
            this.note.show();
            this.note.find("a").on("click", () => {
                G_PUBSUB.publish("user.login", undefined);
            });
        }
    }
}

/**
 * The thank-you page (#thank-you). Like the order details page, plus a message about what happens next.
 */
class ThankYou extends OrderUI {
    override async update() {
        await super.update();

        if (this.order) {
            let message;
            if (has_physical(this.order)) {
                message = "We'll get those shipped right out to you!";
            } else {
                message = "You can download your purchases from the following links.";
            }
            this.section.find(".message").text(message);
        }
    }
}

/**
 * The change password page (#edit-password).
 *
 * Checks the new password as it's typed, and enables Save only when it's acceptable and both entries match. The
 * fields are cleared whenever the user navigates.
 */
class Password extends InertSection {
    old_password: JQuery<HTMLElement>;
    new_password: JQuery<HTMLElement>;
    meter: JQuery<HTMLElement>;
    repeat_password: JQuery<HTMLElement>;

    constructor(
        section: JQuery<HTMLElement>,
        old_password: JQuery<HTMLElement>,
        new_password: JQuery<HTMLElement>,
        meter: JQuery<HTMLElement>,
        repeat_password: JQuery<HTMLElement>,
    ) {
        super(section);

        this.old_password = old_password;
        this.new_password = new_password;
        this.meter = meter;
        this.repeat_password = repeat_password;
    }

    /**
     * Clear the form on navigation, check the password as it's typed, and hook up Save.
     */
    override init() {
        G_PUBSUB.subscribe("navigate.go", async () => {
            await this.reset();
        });
        G_PUBSUB.subscribe("navigate.bury_url", async () => {
            await this.reset();
        });
        this.new_password.on("input", async () => {
            await this.update();
        });
        this.repeat_password.on("input", async () => {
            await this.update();
        });
        this.section.find("button").on("click", async () => {
            try {
                this.set_status({ strength: 0, sufficient: false, message: "Updating..." });
                await G_API.update_password(
                    String(this.old_password.val() ?? ""),
                    String(this.new_password.val() ?? ""),
                );
                await this.reset();
                this.set_status({ strength: 0, sufficient: false, message: "Password updated" });
            } catch (error) {
                const message = error instanceof Error ? error.message : "Password update failed";
                G_PUBSUB.publish("ui.show_error", { message });
            }
        });
    }

    /**
     * Clear all the fields and the status.
     */
    async reset() {
        this.old_password.val("");
        this.new_password.val("");
        this.repeat_password.val("");
        await this.update();
    }

    /**
     * Show a password check result.
     *
     * @param status  Strength for the meter, whether Save is enabled, and the message to show
     */
    set_status(status: PasswordStatus) {
        this.meter.attr("value", status.strength);
        this.section.find("button").prop("disabled", !status.sufficient);
        this.section.find(".message").text(status.message);
    }

    /**
     * Check the passwords that have been entered and show the result.
     */
    override async update() {
        await super.update();
        const new_password = String(this.new_password.val() ?? "");
        const repeat_password = String(this.repeat_password.val() ?? "");
        this.set_status(await check_password(new_password, repeat_password));
    }
}

/**
 * Show the sitemap.
 */
class Sitemap extends InertSection {
    breadcrumbs: Breadcrumbs;
    first_time: boolean = true;

    constructor(section: JQuery<HTMLElement>, breadcrumbs: Breadcrumbs) {
        super(section);
        this.breadcrumbs = breadcrumbs;
    }

    override async update(): Promise<void> {
        if (this.first_time) {
            this.first_time = false;
            this.breadcrumbs.show_sitemap(this.section.find("ul"), this.breadcrumbs.crumbs["/"]);
        }
    }
}

/**
 * Show a subfile.
 */
class SubFile extends InertSection {
    path: string = "";

    override async update(): Promise<void> {
        const response = await fetch(this.path);
        const html = await response.text();
        this.section.html(html);
        await super.update();
    }
}

/**
 * Show a list of digital purchases.
 */
class Downloads extends ListSection {
    purchases: Purchase[] = [];
    note: JQuery<HTMLElement>;

    constructor(section: JQuery<HTMLElement>) {
        super(section);
        G_PUBSUB.subscribe("downloads.fetch", this.fetch.bind(this));
        this.note = section.find(".downloads-note");
    }

    /**
     * Fetch the user's purchases from the API. On error, show no purchases.
     */
    async fetch() {
        try {
            const user = await G_API.get("/api/v1/download");
            this.purchases = user.digital_purchases;
            this.purchases.sort((a: Purchase, b: Purchase) => b.timestamp.localeCompare(a.timestamp));
        } catch {
            this.purchases = [];
        }
    }

    override async update() {
        this.unordered_list.empty();
        if (this.purchases.length) {
            for (const purchase of this.purchases) {
                const new_item = this.list_item.clone();
                new_item.find("img").attr("src", purchase.product_image);
                new_item.find("h2").text(purchase.product_name);
                const link = new_item.find("a");
                link.attr("href", `/user/order/${purchase.order_id}`);
                const date = new Date(purchase.timestamp);
                link.text(date.toLocaleDateString());

                // Create buttons
                let html = "";
                let stream: string = "";
                for (const [download, url] of Object.entries(purchase.downloads)) {
                    if (download.startsWith("streaming/")) {
                        // Streaming links use a button to launch the player
                        stream = download.split("/").pop() ?? "";
                        html += `<button class="stream">Stream from Cloud</button>`;
                    } else {
                        // Other files use a download link
                        const type = download.split(".").pop();
                        html += `<a href="${url}" download="${download}" class="${type}">Download .${type}</a>`;
                    }
                }
                new_item.find("div").html(html);

                // If we created a streaming button, add a click handler
                if (stream) {
                    new_item.find("button").on("click", () => {
                        G_PUBSUB.publish("player.play", { book: purchase.product_name, path: stream });
                    });
                }

                this.unordered_list.append(new_item);
            }
            this.note.hide();
        } else {
            const logged_in = await G_API.logged_in();
            const html = logged_in ? "Found no digital downloads" : '<a class="login">Log in</a> to view purchases';
            this.note.html(html);
            this.note.show();
            this.note.find("a").on("click", () => {
                G_PUBSUB.publish("user.login", undefined);
            });
        }
    }
}

class TrackSelect extends ListSection {
    path: string = "";
    download: Download | null = null;

    override init(): void {
        this.section.find("button").on("click", () => {
            history.back();
        });
    }

    override async update(): Promise<void> {
        this.unordered_list.empty();
        const book = this.download?.book ?? "Not Found";
        this.section.find(".note").toggle(this.download === null);
        this.section.find("h1").text(book);
        if (this.download) {
            for (const [track_num, filename] of this.download.filenames.entries()) {
                const new_item = this.list_item.clone();
                const link = new_item.find("a");
                link.text(filename);
                link.on("click", () => {
                    G_PUBSUB.publish("player.play", { book, path: this.path, track_num });
                });
                this.unordered_list.append(new_item);
            }
        }
    }
}

/**
 * Shows cards for all the story threads up on Patreon.
 */
class PatreonIndex extends ListSection {
    patreon = new Patreon();

    override init(): void {
        this.section.find("button").on("click", () => {
            const filter = this.section.find(".filter");
            filter.toggle();
            if (this.patreon.saved) {
                this.patreon.saved.filter = filter.is(":visible");
            }
        });
        G_PUBSUB.subscribe("user.logout", async () => {
            this.patreon = new Patreon();
            await this.update();
        });
        G_PUBSUB.subscribe("ui.update", async () => {
            await this.update();
        });
        G_PUBSUB.subscribe("user.logged_in", async () => {
            const response = await G_API.get("api/v1/user");
            this.patreon.saved = response.patreon_save;
            await this.update();
        });
        this.section.find("input").on("change", async () => {
            this.patreon.saved = {
                ...this.patreon.saved,
                read: this.section.find("#filter-read").prop("checked"),
                incomplete: $("#filter-incomplete").prop("checked"),
                unread: $("#filter-unread").prop("checked"),
                liked: $("#filter-liked").prop("checked"),
                loved: $("#filter-loved").prop("checked"),
                no_vote: $("#filter-no-vote").prop("checked"),
                disliked: $("#filter-disliked").prop("checked"),
            };
            this.patreon.save();
            await this.update();
        });
    }

    override async update(): Promise<void> {
        const logged_in = await G_API.logged_in();
        this.section.find(".note").toggle(!logged_in);
        this.section.find("button").prop("disabled", !logged_in);
        if (this.patreon.saved) {
            this.section.find(".filter").toggle(this.patreon.saved.filter);
            $("#filter-read").prop("checked", this.patreon.saved.read);
            $("#filter-incomplete").prop("checked", this.patreon.saved.incomplete);
            $("#filter-unread").prop("checked", this.patreon.saved.unread);
            $("#filter-liked").prop("checked", this.patreon.saved.liked);
            $("#filter-loved").prop("checked", this.patreon.saved.loved);
            $("#filter-no-vote").prop("checked", this.patreon.saved.no_vote);
            $("#filter-disliked").prop("checked", this.patreon.saved.disliked);
        }

        this.unordered_list.empty();
        const story_list = this.patreon.get_filtered_stories();
        this.section.find(".no-stories").toggle(story_list.length == 0);
        for (const story of story_list) {
            const new_item = this.list_item.clone();
            new_item.find(".icon").addClass(story.icon ? story.icon : this.patreon.get_generic_icon(story.path));
            new_item.find("p").html(story.title);
            new_item.find(".icon,p").on("click", () => {
                G_PUBSUB.publish("navigate.go", { path: story.path, save: true });
            });
            if (logged_in) {
                const image = new_item.find(".vote");
                image.on("click", () => {
                    this.patreon.vote(image, story);
                });
                this.patreon.show_vote(image, story);
                const input = new_item.find("input");
                const saved_story = this.patreon.get_saved_story(story.path);
                input.prop("disabled", false);
                input.on("change", () => {
                    saved_story.notes = input.val() ?? "";
                    this.patreon.save();
                });
                input.val(saved_story.notes);
            }
            this.unordered_list.append(new_item);
        }
    }
}

class StoryParts extends ListSection {
    story?: Story;

    override init(): void {
        G_PUBSUB.subscribe("user.logout", async () => {
            await this.update();
        });
        G_PUBSUB.subscribe("ui.update", async () => {
            await this.update();
        });
        const notes = this.section.find("textarea");
        notes.on("change", () => {
            if (this.story) {
                const patreon = G_UI.sections.patreon_index.patreon;
                const saved_story = patreon.get_saved_story(this.story.path);
                saved_story.notes = notes.val() ?? "";
                patreon.save();
                G_PUBSUB.publish("ui.update", undefined);
            }
        });
    }

    override async update(): Promise<void> {
        const logged_in = await G_API.logged_in();
        this.section.find(".note").toggle(!logged_in);
        const notes = this.section.find("textarea");
        notes.prop("disabled", !logged_in);
        if (this.story) {
            const patreon = G_UI.sections.patreon_index.patreon;
            const saved_story = patreon.get_saved_story(this.story.path);
            notes.val(saved_story.notes);
            const sprite = this.story.icon ? this.story.icon : patreon.get_generic_icon(this.story.path);
            const icon = this.section.find(".icon");
            icon.attr("class", `icon ${sprite}`);
            this.section.find("h1").html(this.story.title);
            const image = this.section.find(".vote");
            image.off("click");
            if (logged_in) {
                image.on("click", () => {
                    if (this.story) {
                        patreon.vote(image, this.story);
                    }
                });
                patreon.show_vote(image, this.story);
            } else {
                image.attr("class", "vote");
            }
            this.unordered_list.empty();
            for (const [index, link] of this.story.links.entries()) {
                const new_item = this.list_item.clone();
                new_item.find("a").attr("href", link.url).text(link.title);
                const input = new_item.find("input");
                input.prop({ disabled: !logged_in, checked: !!saved_story.read[index] });
                input.on("change", () => {
                    saved_story.read[index] = input.prop("checked");
                    if (this.story) {
                        const sprite = this.story.icon ? this.story.icon : patreon.get_generic_icon(this.story.path);
                        icon.attr("class", `icon ${sprite}`);
                        patreon.save();
                    }
                    G_PUBSUB.publish("ui.update", undefined);
                });
                this.unordered_list.append(new_item);
            }
        }
    }
}

/**
 * All the page sections and the header controls.
 *
 * Only one section is shown at a time; showing one calls its update() to render it. Subscribes to
 * "navigate.bury_url", "ui.show_section", "ui.update", and "cart.update".
 */
export class UI {
    // Key into sections of the section being shown
    current_section = "products";
    author_menu: DropDown = new DropDown($("#author"));
    breadcrumbs = new Breadcrumbs($("#breadcrumbs"));
    profile_menu: DropDown = new DropDown($("#profile"));

    // Keys here are the section names used by "ui.show_section"
    sections = {
        about: new InertSection($("#about")),
        ai: new InertSection($("#ai")),
        appearances: new InertSection($("#appearances")),
        cart: new CartUI($("#cart")),
        checkout: new CheckoutUI($("#checkout")),
        checkout_loading: new CheckoutLoadingUI($("#checkout-loading")),
        contact: new InertSection($("#contact")),
        downloads: new Downloads($("#downloads")),
        downloads_loading: new InertSection($("#downloads-loading")),
        loading: new InertSection($("#loading")),
        look_inside: new SubFile($("#look-inside")),
        order: new OrderUI($("#order")),
        orders: new OrdersUI($("#orders"), $("#orders .products")),
        order_loading: new InertSection($("#order-loading")),
        orders_loading: new InertSection($("#orders-loading")),
        password: new Password(
            $("#edit-password"),
            $("#old-password"),
            $("#new-password"),
            $("#strength"),
            $("#repeat"),
        ),
        patreon_index: new PatreonIndex($("#patreon-index")),
        privacy: new InertSection($("#privacy")),
        product: new ProductUI($("#product-listing"), $("#example"), $("#views")),
        products: new ProductsUI($("#products")),
        shop: new ShopUI($("#shop")),
        sitemap: new Sitemap($("#sitemap"), this.breadcrumbs),
        story_parts: new StoryParts($("#story-parts")),
        thank_you: new ThankYou($("#thank-you")),
        track_select: new TrackSelect($("#track-select")),
    };

    /**
     * Set up the menus and every section, and subscribe to the UI events.
     */
    init() {
        this.author_menu.init();
        this.breadcrumbs.init();
        this.profile_menu.init();

        G_PUBSUB.subscribe("navigate.bury_url", async (params) => {
            await this.bury_url(params.section, params.path);
        });
        G_PUBSUB.subscribe("ui.show_section", async (params) => {
            await this.show(params.section);
        });
        G_PUBSUB.subscribe("ui.update", async () => {
            await this.update_header();
        });
        G_PUBSUB.subscribe("cart.update", async () => {
            await this.update_header();
        });

        $("#nav-bar > .login > button").on("click", () => {
            G_PUBSUB.publish("user.login", undefined);
        });

        Object.values(this.sections).forEach((section) => {
            section.init();
        });
    }

    /**
     * Sets the URL bar to path and show the UI section but do not decode the URL.
     *
     * Call bury() without adding code to decode the path in Navigator. This allows the user to hit Back to the previous
     * page but not to bookmark the new page. Google searches haven't returned a standard name for this practice of
     * creating ephemeral routes, but I prefer "burying the URL".
     *
     * @param section   UI section to display
     * @param path      URL path to push
     */
    async bury_url(section: string, path: string) {
        history.pushState(null, "", path);
        G_PUBSUB.publish("ui.show_section", { section });
    }

    /**
     * Show one section, hide the rest, and render the one being shown.
     *
     * @param section     Key into sections
     */
    async show(section: string) {
        this.current_section = section;
        for (const [key, value] of Object.entries(this.sections)) {
            const show = key == section;
            value.section.toggle(show);
            if (show) {
                await value.update();
            }
        }
    }

    /**
     * Update the cart count and show either the login button or the profile menu.
     */
    async update_header() {
        // Shopping cart contents
        $("#cart_button a").text(G_CART.contents.length == 0 ? "" : G_CART.contents.length);

        // Login button or profile menu is visible depending on whether the user is logged in
        const logged_in = await G_API.logged_in();
        this.profile_menu.section.toggle(logged_in);
        $("#nav-bar > .login").toggle(!logged_in);
    }
}
