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

## Assignment 3 demo

A3 calls for Home and Explore in the native tab navigator and a shared category detail screen opened from Home. The brief leaves Explore’s contents open. CampusStore uses Explore as a directory of the same four categories, with each entry opening that shared screen.

- Open Home and check that the CampusStore name, tagline, and campus options are readable within the safe area. Tap Old Campus and then New Campus to verify that the highlight follows your selection.
- Type `notebook` in the search field. Point out the “Searching for: notebook” preview and scroll down to show that all four categories are still visible.
- Tap **Clear search**. The field empties and both the preview and clear button disappear. Entering only spaces shows the clear button and keeps the preview hidden.
- Tap **Study Break Snacks**. The detail screen shows its name in the header and “Products coming next.” in the body. Use the header Back button to return to Home. Repeat with the other cards to see the title change.
- Switch to **Explore** and tap **Refill Bottles** in the category directory. Use Back to return to Explore, then switch to **Home**.
- To demonstrate an invalid link, press `w` in the Expo terminal and open `/category/999` on the same local web address. Check for the “Category” header and “Category not found” message. Use the app’s Back button to return to Home.

The [Home screen](src/app/%28tabs%29/index.tsx) passes the selected category ID to Expo Router. The [category screen](src/app/category/%5Bid%5D.tsx) reads the ID and finds its entry in the [category array](src/data/categories.ts).
