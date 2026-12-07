# CampusStore

CampusStore is a campus essentials browsing app. Assignment 1 introduced Home and the New Campus / Old Campus selector. Assignment 2 adds a live search preview and four image-backed categories in a two-column grid. Category images are bundled with the app.

[View the Assignment 1 Home screenshot](docs/screenshots/assignment-1/image.png)

## Run the app

From the repository root, run the following commands with Node.js 22.13 or a compatible newer release installed.

```sh
cd campus-app
npm ci
npm start
```

Use Expo Go compatible with Expo SDK 58. On a phone, connect to the same Wi-Fi as the computer and scan the QR code. On Android, scan from Expo Go. On iPhone, use Camera. For an Android emulator, start the virtual device and press `a` in the Expo terminal.

## Assignment 2 demo

- Open Home and check that the CampusStore name, tagline, and campus options are readable within the safe area. Tap Old Campus and then New Campus to verify that the highlight follows your selection.
- Type `notebook` in the search field. Point out the “Searching for: notebook” preview and scroll down to show that all four categories are still visible.
- Tap **Clear search**. The field empties and both the preview and clear button disappear. Entering only spaces shows the clear button and keeps the preview hidden.
- Tap **Study Break Snacks** and dismiss the alert. Tap **Refill Bottles** to show that the same card component displays the name of whichever category you select.

The [Home screen](src/app/index.tsx) keeps the search text in React state. It maps the [typed category array](src/data/categories.ts) to one [CategoryCard](src/components/CategoryCard.tsx) per entry. Each card passes its category to Home’s press callback.
