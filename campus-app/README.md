# CampusStore

CampusStore is a campus essentials browsing app. Home includes a campus selector, a live search preview, and four categories with bundled images. In Assignment 3, tapping a category opens its detail screen above the Home and Explore tabs.

[View the Assignment 1 Home screenshot](docs/screenshots/assignment-1/image.png)

## Run the app

From the repository root, run the following commands with Node.js 22.13 or a compatible newer release installed.

```sh
cd campus-app
npm ci
npm start
```

Use Expo Go compatible with Expo SDK 58. On a phone, connect to the same Wi-Fi as the computer and scan the QR code. On Android, scan from Expo Go. On iPhone, use Camera. For an Android emulator, start the virtual device and press `a` in the Expo terminal.

## Assignment 4 demo

Home and Explore open the same category detail screen. Assignment 4 adds eight products, with two per category. Each card shows a bundled photo, product name, pack size, rupee price, and ADD button.

- Open Home and check that the CampusStore name, tagline, and campus options are readable within the safe area. Tap Old Campus and then New Campus to verify that the highlight follows your selection.
- Type `notebook` in the search field. Point out the “Searching for: notebook” preview and scroll down to show that all four categories are still visible.
- Tap **Clear search**. The field empties and both the preview and clear button disappear. Entering only spaces shows the clear button and keeps the preview hidden.
- Tap **Study Break Snacks**. Check that Masala Roasted Chana and Oat Cookies appear. Tap **ADD** on Oat Cookies and check that the alert names the cookies and says the cart is coming soon. Dismiss it and use Back to return to Home.
- Switch to **Explore** and tap **Refill Bottles**. Check that the flask and sports bottle appear with their capacities and prices. Tap **ADD** on either to confirm the alert follows the product. Use Back to return to Explore.
- To demonstrate an invalid link, press `w` in the Expo terminal and open `/category/999` on the same local web address. Check for the “Category” header and “Category not found” message. Use the app’s Back button to return to Home.

The [category screen](src/app/category/%5Bid%5D.tsx) finds the selected category and filters the [product array](src/data/products.ts) by its ID. It maps the results to [ProductCard](src/components/ProductCard.tsx) components inside a ScrollView. Each ADD button passes its product to the screen’s typed callback.
