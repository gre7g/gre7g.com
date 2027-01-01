TODO
====

Although I write down TODO items in the code as I think of them, I thought it might be nice to have a centralized file
for tracking tasks, subtasks, and anything else that's more project-oriented.

High Urgency
------------
- [X] Update dependencies
- [ ] Add bookvault shop to also available link icon

Moderate Urgency
----------------
- [ ] Need sample data on dev site
- [ ] Ensure all errors thrown by lambda are legible
- [ ] Update goodreads profile
- [ ] When the user adds an order, do we reload? Is the list resorted?
- [ ] The JWT signing keys are fetched again on every request.
- [ ] Add special handling for 504 errors when the backend times out
- [ ] Better automation for uploading new managed login file

Low Urgency
-----------
- [ ] Bugs found while writing TypeScript tests (each has a `test.fails` test -- drop the `.fails` once fixed):
    - [X] Status bar never reappears after being closed (`show_*()` don't call `.show()`)
    - [X] Cart summary flickers: `.toggle(G_CART.contents.length)` passes a number, which jQuery treats as a duration
    - [ ] Carousel keeps the previous product's image when a product has no images
- [ ] Deactivated accounts
- [ ] In the dispatch script, I have a check that won't treat "No changes to deploy." as an error. However, if I have to
      re-execute a deploy command because we weren't logged in, then I still treat the "No changes to deploy." status as
      an error.
- [ ] Add code coverage for TypeScript
- [ ] Try out that script experiment in notes/suggested_console.py
- [ ] Clean out old carts 
  - [X] Add timestamp
- [ ] get_orders and get_products read only one page of DynamoDB results.
- [ ] I refactored out environment variable names, but I could just refactor out the values. This will require changing
      where they get set in testing, but it could be cleaner.
- [ ] When running a webserver, there's some constant data around scripts/dispatch.py:653 that could be fetched from the
      template instead
- [ ] When the user finishes streaming a book, pop up a suggestion to buy more
- [ ] PayPal credentials should be rotated occasionally
- [ ] On mobile, replacing a cart quantity with 0 changes it to sold out

Old and Completed
-----------------
- [X] Calculate royalties
    - [X] CLI output should print totals human-legible
    - [X] Rafe's report included ebooks
    - [X] totals.pos_net_audiobook_sales=0.0
    - [X] totals.pos_royalty_share=0.0
    - [X] pos_new_balance_owed=0.0
    - [X] Dumped results to audit log but not to gre7g-com-prod-audit-log
    - [X] Extra neg_aws_fees field in the financials object
    - [X] Dry run
- [X] Some updates should be done last or async so that the screen updates immediately without waiting for AJAX
- [X] What happens if the user pays in another currency? Can that happen?
- [X] back button is broken on the track select page
- [X] Retest that customers outside the US can buy digital downloads
- [X] Is everything logged on purchase completion (like fees)?
- [X] Test narrow and on phone
- [X] sitemap links to audiobook streams need to show a useful error
- [X] don't allow submit on a bad email address
- [X] Changing a quantity to "" makes it sold out (says barry)
- [X] Monthly reporting
- [X] Customize cognito e-mails
- [X] would be nice if test_requirements also errored if we provide an unneeded resource to a function
- [X] Validate e-mail if entered on contact page
- [X] Organize products instead of arbitrary
- [X] Report that created an account and the site said he still needed to create one to check out.
- [X] Checkout should indicate quantity
- [X] Dark mode PR
- [X] Clearing the quantity shows $NAN for price
- [X] Putting the first item in your cart shows "no items" for a while before the AJAX completes
- [X] In the cart, warn the user that I don't ship physical items outside the US
- [X] Update subtotal in cart when someone changes quantity
- [X] Checkout doesn't show quantities for items
- [X] On the thank you page, replace the coming soon with a link
- [X] On digital downloads page, streaming link is gone
- [X] Need "no downloads" to show on downloads page
- [X] Bounce users from www.gre7g.com to gre7g.com with a 301 moved permanently
- [X] Need more immediate response:
  - [X] Player sample
  - [X] Player purchase
  - [X] Order history
  - [X] Order detail
  - [X] Digital purchases
  - [X] Checkout loading shipping
  - [X] Contact may need a "sending" message
  - [X] Remove from cart could say "Removing"
  - [X] Update password
- [X] Retest checkout (bad client id)
- [X] Fix login. It needs updated URLs so it won't error out on gre7g.com being unexpected.
- [X] Contact script failed
- [X] Connect to domain name
  - [X] Order transfer
  - [x] Configure domain
  - [X] Modify deployment to handle production
- [X] Digital purchases page which connects to streaming control
- [X] Add access control to download
- [X] Track control
- [X] Saving where we left off on streaming
- [X] Refactor out constants, enums, errors, and types into a single file
- [X] Save digital purchases to a database table for easy access
- [X] Closing player should stop play
- [X] Player needs a close button
- [X] Streaming audio samples
- [X] Look inside
  - [X] Skeleton Crew
  - [X] Small World
  - [X] Fair Trade
  - [X] Nobody Left Behind
  - [X] Long Way Home
  - [X] Reaper's Lottery
  - [X] Executioner's Gambit
  - [X] Tales of Hayven Celestia 1
  - [X] Tales of Hayven Celestia 2
- [X] Update title
- [X] "books in this series" link
- [X] Links for other places an item is available
- [X] Check dynamically added HTML for links. They need to be intercepted and handled via TS navigation.
- [X] Breadcrumbs -- see breadcrumbs-feature branch for visual component, but let's work on adding the data as we go
- [X] Show a sitemap
- [X] Client controls shipping and the login rule: in place_order.py (and calculate_shipping.py), shipping and the
      "guests must log in to buy downloads" rule depend on the media values in the cart, which the client can set 
      freely. A changed value could skip the shipping charge or let a guest buy digital goods.
  - [X] recheck calculate shipping
  - [X] recheck place order
- [X] Inventory must be updated in confirm order not place!
- [X] Add a double-check to ensure delete_audit_objects can't be run on the production audit
- [X] test_logged_out_physical sends a logged-in user, so guest checkout of physical items is never tested.
- [X] Set the audiobook price
- [X] Cart merge isnt being used
- [X] Need digital downloads:
  - [X] Skeleton Crew audiobook
  - [X] Small World audiobook
  - [X] Fair Trade audiobook
  - [X] Reaper's Lottery audiobook
  - [X] Executioner's Gambit audiobook
  - [X] Long Way Home audiobook
  - [X] Tales of Hayven Celestia I audiobook
- [X] Needs to reload orders after a purchase is made
- [X] Didn't show digital download after purchase
  - [X] Threw an uncaught-in-promise error in `for (const product of this.order.products) {` in OrderUI:update, products 
        is not iterable
- [X] Logout spat an invalid request (cognito hosted page)
  - [X] logout_uri sent by AWS Amplify does not match any of the Allowed Sign-out URLs configured on your Amazon Cognito App Client.
- [X] User doesnt have password-changing privileges
- [X] Changing password didn't spit an error message (needs try/catch)
- [X] Change user profile to user password url
- [X] On main page, Sarsuk image is missing
- [X] Need all the images
- [X] How do we deal with AJAX errors?
- [X] Order page needs to handle when the user isn't logged in
- [X] Adding an item through a "products" key error
- [X] Show out of stock message as needed
- [X] Hide thumbnails when there's only one
- [X] TypeScript unit tests
- [X] Go through .ts files and add more comments, function headers, etc.
- [X] Carousel
- [X] Products with children shouldn't show the add to cart button
- [X] When cart is empty, hide the subtotal
- [X] Theme the login to match -- see notes/managed-login-theming.md
- [X] Profile menu is lower case
- [X] Upload product images
- [X] Add a configuration switch that pulls down managed login
- [X] Add a push of managed login to s3
- [X] hash must include managed login JSON
- [X] "Skeleton Crew" paperback entry is missing text
- [X] When pulling up the / page, there should be more before the products, so write some!
- [X] On vacation
- [X] User profile page
- [X] Books link needs to drop-down menu
- [X] Shopping cart items must link to listings
- [X] Single order page is broken
- [X] Orders page login button is broken
- [X] Orders page is very broken and should show a message if you're not logged in
- [X] Contact must disable the button until the fields are entered
- [X] Sending an email on the local simulation scrolled an error on the console but returned a 201
- [X] Profile link is no longer working
- [X] Local links like appearances need to be intercepted and handled via TS navigation. There's probably quite a few of
  these, so be thorough.
- [X] Empty shopping cart should show a message and disable the checkout button
- [X] Appearances should be the same width as the other sections
- [X] MCFC needs an image
- [X] Test the status bar
- [X] CSS
- [X] Python unit tests
- [X] Add code coverage for Python
- [X] Add something to monitor progress on code coverage
- [X] Show previous orders (logged in only)
- [X] Checkout must show quantity and extended amount
- [X] Handle AJAX errors
- [X] Move message bar to one consistent location
- [X] Sign in if signed out, profile if signed in
- [X] Show contact form
- [X] Show privacy policy
- [X] Shopping cart needs:
    - [X] Quantity
    - [X] price per
    - [X] remove from cart
    - [X] update amount
- [X] e-mail the administrator if we are unable to decrement the inventory quantities in confirm_order.py
- [X] Show shop
- [X] Log out
- [X] Thank you screen showing a summary and downloads
- [X] Show AI policy
- [X] Show upcoming appearances
- [X] Show about the author
- [X] Show current order and any downloads
- [X] Create another static analysis for the template file to check if there are permissions, timeouts, and environment
      variables available to the functions. Could even re-sort the items? Could we put decorators or comments on
      functions to identify which resources they require?
- [X] The products database entries should contain a description field that is longer than the item name but shorter
      than the HTML description that we have in the current description field. PayPal wants something for an item
      description, and it doesn't like the length and mark-up.
- [X] Stop using secrets manager for password generation and do it yourself
- [X] URL history is broken (at least on cloud)
- [X] Don't allow customers to buy physical items with a shipping country other than US
- [X] Is the audit log working on a thread?
- [X] 419 error on PUT resulted in a follow-up GET!
- [X] Refactor gre7g_util into lambda and database utilities
- [X] Does code= get removed from the URL after login?
- [X] Managed login
- [X] Switch internal/external link modification over to navigation interception
- [X] First POST to guest isn't triggering a retry. I think it's returning a 403 instead of 417.
- [X] Delete old .js files in s3
- [X] Split library between app and testing modules.
