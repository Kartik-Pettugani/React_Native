# CampusStore

Assignment 1 builds the Home screen for a campus essentials app. A campus selector extends the static assignment brief. New Campus is selected when Home first opens. Tap either campus to select it. The active campus is highlighted in gold.

## Run the app

From the repository root, run the following commands with Node.js 22.13 or a compatible newer release installed.

```sh
cd campus-app
npm ci
npm start
```

Use Expo Go compatible with Expo SDK 58. On a phone, connect to the same Wi-Fi as the computer and scan the QR code. On Android, scan from Expo Go. On iPhone, use Camera. For an Android emulator, start the virtual device and press `a` in the Expo terminal.

## Check the milestone

- Open Home and check that the CampusStore name, tagline, and campus options are readable within the safe area. Tap Old Campus and then New Campus to verify that the highlight follows your selection.
- Tap the labeled search field and type `notebook`. The native input should display the text. A1 leaves the field uncontrolled.
- On a small phone, keep the keyboard open and swipe upward on the page to read the “Shop by Category” introduction. If everything fits, increase the device font size to check scrolling.

The Home screen is in [campus-app/src/app/index.tsx](campus-app/src/app/index.tsx). It uses a horizontal Flexbox row for the location, a vertical ScrollView for the page, and StyleSheet.create for layout and colors.
