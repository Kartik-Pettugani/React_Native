# CampusStore

CampusStore is an Expo and React Native shopping app. Home, Explore and product details read from the Supabase catalogue. Tap ADD to select a product, then use − and + to adjust its count. Tap **View Cart** on Home or a category screen to review and edit the basket. The cart stays in memory for the current session.

## Assignment 20 · Integrated CampusStore

[Repository](https://github.com/Kartik-Pettugani/React_Native) · [Assignment 20 tag](https://github.com/Kartik-Pettugani/React_Native/tree/assignment-20) · [75-second final demo](docs/demos/assignment-20.mp4) · [Screenshots](docs/screenshots/assignment-20/) · [Test matrix](#a20-test-matrix)

Guests can shop before signing in. Open **Study Break Snacks**, add Oat Cookies and Masala Roasted Chana, then open **View Cart**. Increase Oat Cookies to two packs. The ₹70 and ₹30 lines total ₹100. Go back to Home, use **Account** to sign in and choose **Back to Home**. The same three items remain selected. **Account → Sign out** clears them.

### Set up a fresh development project

1. Clone the [repository](https://github.com/Kartik-Pettugani/React_Native) and open `campus-app/`. Use Node.js 22.13 or a compatible newer version, npm and an Expo SDK 58 compatible client.
2. Create a separate Supabase development project. In its SQL Editor, run [schema.sql](database/schema.sql) once, then [seed.sql](database/seed.sql). In Table Editor add one row to `public.category` named `Lab Supplies` with image `https://placehold.co/600x600/F5F1E7/173D32.png?text=Lab+Supplies`. Leave the generated fields alone. Run section 7 of [queries.sql](database/queries.sql) for the cookie photo.
3. Run [permissions.sql](database/permissions.sql), then [verify-permissions.sql](database/verify-permissions.sql). Both roles should have SELECT with RLS enabled and all four write flags false. Verify the Data API exposes the public schema and both catalogue tables. On an existing configured project, skip creation and seeding.
4. Enable email/password sign-in in Supabase Auth. Use two disposable development accounts for testing. If email confirmation is enabled, follow the email link before signing in. A signup without a session leaves the form open.
5. Copy [.env.example](.env.example) to `.env.local` if absent. Set `EXPO_PUBLIC_SUPABASE_URL` to your project URL and `EXPO_PUBLIC_SUPABASE_KEY` to its publishable key. Only the blank template belongs in Git. Never put a secret key, service-role key, database password or account credentials in these variables.
6. Run the commands below from `campus-app/`. Connect the computer and phone to the same Wi-Fi, scan the QR code in Expo Go and check that Home shows six categories. Restart Expo after changing environment variables.

```sh
npm ci
npx tsc --noEmit
npx expo start --clear
```

### Schema, navigation and state

| Data | Where it lives | Access and lifetime |
| --- | --- | --- |
| `category` | Public table with generated `id`, unique `name`, `image` and `created_at` | Both client roles can read rows. A category may have no products. |
| `products` | Generated `id`, `category_id` referencing `category.id`, `name`, `image`, `quantity` and nonnegative `price` | Read-only for both roles. Quantity describes a pack. The cart tracks the number of packs. |
| Identity and session | Supabase Auth, with the SDK's AsyncStorage adapter on native | The SDK stores the native session. Web keeps it in memory. Name metadata is for display only. |
| Basket | Root `CartProvider` in memory | Shared across screens. Totals use integer paise. Sign-out, account changes and cold restarts clear it. |

```mermaid
flowchart TD
  Home[Home] --> Category[Category]
  Explore[Explore] --> Category
  Category -->|Add or edit| Basket[Shared basket]
  Home -->|View Cart| Cart[Cart]
  Category -->|View Cart| Cart
  Cart <-->|Read and edit| Basket
  Home -->|Account| Guard{Session present?}
  Guard -->|No| Form[Sign up or sign in]
  Form -->|No session or error| Form
  Form -->|Session| Guard
  Guard -->|Yes| Verify{User verified?}
  Verify -->|Yes| Profile[Profile]
  Verify -->|Invalid| Form
  Verify -->|Offline, retry| Guard
  Profile -->|Return with basket| Home
  Profile -->|Local sign-out| Clear[Clear basket and identity]
  Clear --> Form
```

[Profile](src/app/profile.tsx) checks `getSession()` and then [verifies the user](src/data/loadProfile.ts) with `getUser()`. A missing session redirects to the form. An invalid identity offers Sign in, and a connection error offers Retry. A successful request displays the confirmed user. Returning to Profile repeats the check. Database grants and RLS enforce access independently of navigation.

### A20 test matrix

The SQL checks ran against the hosted development database. Chromium ran the exported Expo web app at 390 × 844 and 320 × 650. The browser tests and video used the real SDK with intercepted HTTP responses, a snapshot of the hosted catalogue, local photos and fictional identities. No live credentials were used for the browser runs.

| Test | Observed result |
| --- | --- |
| Clean installation and builds | An isolated `npm ci --offline` installed 580 packages from cache. `npx tsc --noEmit` passed in the workspace and the local TypeScript compiler passed in the clean copy. Expo exported Android, iOS and web. |
| Hosted reads and attempted writes | Under both `anon` and `authenticated`, counts were 6 categories and 15 products. Each table had one SELECT policy and RLS enabled. Both roles lacked INSERT, UPDATE, DELETE and TRUNCATE. Planning a product UPDATE with `EXPLAIN` returned SQLSTATE `42501` for each role without executing a write. |
| [Missing configuration](docs/screenshots/assignment-20/config.png) | A separate export with both variables absent showed setup messages on Home, category, Profile and account submission. No Auth or catalogue requests were sent. |
| Offline catalogue and recovery | Home Retry preserved Old Campus and the search text. Explore Retry restored its directory. An interrupted product request kept one ₹35 item. Retry showed loading, restored the list and allowed an increment to ₹70. |
| [Invalid category](docs/screenshots/assignment-20/notfound.png) and [empty list](docs/screenshots/assignment-20/empty.png) | Both `invalid` and `999999` showed Category not found. Lab Supplies had zero products. An empty category response and an empty cart showed their own messages. Start Shopping returned Home. |
| Basket through authentication | Totals changed from ₹35 to ₹65 to ₹100, down to ₹65 and back to ₹100. Three items remained on Home and on a [signed-in category read](docs/screenshots/assignment-20/signed.png). |
| [Invalid credentials](docs/screenshots/assignment-20/invalid.png), [offline Auth](docs/screenshots/assignment-20/offline.png) and [no-session signup](docs/screenshots/assignment-20/pending.png) | Failed sign-in stayed on the form. Signup without a session cleared the passwords and requested confirmation. Offline profile verification hid the identity and Retry restored it after reconnection. |
| Logout and [second account](docs/screenshots/assignment-20/second.png) | Five taps issued one local logout. Back showed the guest catalogue. A direct Profile link opened the form. Only the second identity appeared and both previously selected products showed ADD. |
| Restart and app lifecycle | Recreating the SDK with a shared test storage adapter restored the verified identity, then returned a guest after logout. Simulated Android and iOS transitions stopped and resumed refresh. Web reload returned a guest. |
| Layout and accessibility | At 320 pixels wide, Retry and the cart bar remained separate. Tests located account, product, quantity and cart controls by accessible name. The delayed request hid Retry and showed loading. |
| Android phone and live Auth | All seven [manual checks in Expo Go](#android-acceptance-run) passed, including session restoration after a full restart and isolation between two accounts. |

| Edit the guest basket | Verified profile | Failed request | After Retry and one increment |
| --- | --- | --- | --- |
| <img src="docs/screenshots/assignment-20/cart.png" width="190" alt="Two cookie packs and one chana pouch total 100 rupees"> | <img src="docs/screenshots/assignment-20/profile.png" width="190" alt="Fictional first account and Sign out button"> | <img src="docs/screenshots/assignment-20/retry.png" width="160" alt="Retry above the retained 35 rupee basket"> | <img src="docs/screenshots/assignment-20/recovered.png" width="160" alt="Recovered product grid with two cookie packs for 70 rupees"> |

### Android acceptance run

The tester reported **7 of 7 checks passed** on a physical Android phone using Expo Go. The screenshots and demo above come from the separate web run.

| Manual check | Observed result | Status |
| --- | --- | --- |
| 1. Guest catalogue | Home and Explore showed six categories. Lab Supplies was empty and Study Break Snacks showed three products. | Pass |
| 2. Edit the basket | Increasing Oat Cookies to two packs alongside one Masala Roasted Chana brought the total to three items and ₹100. | Pass |
| 3. Sign in | An incorrect password showed an error. Signing in successfully opened the correct profile and preserved the ₹100 basket. | Pass |
| 4. Restart Expo Go | After fully closing Expo Go and reopening the same project online, Account showed the same signed-in user and the basket was empty. | Pass |
| 5. Sign out and go Back | Signing out cleared the newly added item. Back returned to the catalogue. Account opened the account form without revealing the previous profile. | Pass |
| 6. Switch accounts | Only the second account's details appeared, with an empty basket. | Pass |
| 7. Recover from an offline request | Opening a category offline showed an error. After reconnecting, Retry restored the products and preserved the basket. | Pass |

### Review and limitations

The prompt was “complete A20”. The accepted review suggestion added [Retry](src/components/CatalogueRetry.tsx) after failed catalogue reads. The interrupted-request test verified that the basket survived. Reloading the entire app was rejected because it discards in-memory selections.

Native AsyncStorage is for this classroom exercise. The app needs a network connection for fresh catalogue reads and user verification. Some images use temporary remote placeholders. Expo lint could not install its missing ESLint dependencies in the restricted test environment. Checkout, orders and payments are outside this milestone.

## Assignment 19 · Session persistence and logout

[Repository](https://github.com/Kartik-Pettugani/React_Native) · [Assignment 19 tag](https://github.com/Kartik-Pettugani/React_Native/tree/assignment-19) · [45-second logout demo](docs/demos/assignment-19.mp4) · [Setup](#setup)

On Android and iOS, the [Supabase client](utils/supabase.ts) uses [AsyncStorage](utils/sessionOptions.native.ts) with `persistSession` and `autoRefreshToken` enabled. The [root layout](src/app/_layout.tsx) starts refresh while the app is active, stops it when inactive or in the background, and removes the listener on cleanup. [Web](utils/sessionOptions.ts) keeps the session in memory, so a page reload requires signing in again.

**The session and basket have different lifetimes.** A valid native session survives a restart. The [basket](src/context/CartContext.tsx) lives in memory and starts empty after a restart. Signing in keeps a guest's selections. Signing out or switching accounts clears them. Only the SDK manages session storage. The app saves no separate passwords, tokens or login flags. AsyncStorage is a classroom solution and does not provide the full safeguards needed for production.

Open **Account** on Home to view [Profile](src/app/profile.tsx). On each visit and return from the background, the app checks the session and verifies the user before displaying the profile. **Sign out** calls `signOut({ scope: 'local' })` for this device, hides private details and disables repeat taps. Success replaces Profile with `/signup`. If the request fails, **Retry** checks the session again.

### A19 acceptance results

The browser tests, screenshots and demo used the Expo web app with the Supabase SDK, simulated HTTP responses and fictional accounts. The A19 restart and lifecycle checks used test adapters.

| Check | Observed result |
| --- | --- |
| Restart with a valid session, then restart after logout | With a shared in-memory storage adapter, a new SDK client restored and verified the first account without another sign-in. After sign-out a third client opened as a guest. A full web reload also returned to guest mode. |
| Background, resume and unmount | Simulated Android and iOS state changes stopped and restarted refresh. Cleanup removed the listener and stopped refresh. Web registered no native listener. |
| Add Oat Cookies as a guest, sign in, then tap Sign out five times | The first account kept the guest item. Only one local logout request ran. The disabled button appeared while waiting, then the account form opened. |
| Use Back and open `/profile` after logout | Back showed the catalogue with an empty basket. The direct link opened the account form without showing the previous profile. |
| Sign in with a second account | Only the second identity appeared. Oat Cookies showed **ADD**. |
| Return HTTP 500 during logout | The screen showed an error and hid the identity. Retry found the SDK had removed the session and opened the form. Guest browsing remained available. |

The subsequent [A20 Android run](#android-acceptance-run) confirmed native session persistence, basket reset on restart, logout and account isolation on a physical phone.

<table>
  <tr><th>First account</th><th>Sign-out pending</th></tr>
  <tr>
    <td><img src="docs/screenshots/assignment-19/first.png" alt="First test account with Sign out available" width="230"></td>
    <td><img src="docs/screenshots/assignment-19/busy.png" alt="Disabled Signing out button with profile details hidden" width="230"></td>
  </tr>
  <tr><th>Second account</th><th>Sign-out error</th></tr>
  <tr>
    <td><img src="docs/screenshots/assignment-19/second.png" alt="Second test account after switching users" width="230"></td>
    <td><img src="docs/screenshots/assignment-19/failure.png" alt="Sign-out error with Retry on a narrow screen" width="230"></td>
  </tr>
</table>

**AI assistance.** The prompt was “now complete A19”. Testing showed the SDK can emit `SIGNED_OUT` before the server responds. The basket clears on that event, while the profile waits for the request result so it can report a failure.

## Assignment 18 · Protected profile

[Repository](https://github.com/Kartik-Pettugani/React_Native) · [Assignment 18 tag](https://github.com/Kartik-Pettugani/React_Native/tree/assignment-18) · [Profile demo](docs/demos/assignment-18.mp4) · [Setup](#setup)

Tap **Account** on Home. The [profile screen](src/app/profile.tsx) shows a loading indicator while the [profile loader](src/data/loadProfile.ts) checks the current session. Guests go to the account form. After signing in, use **Back to Home** to return to the catalogue with the same basket.

1. `getSession()` checks whether the client has a session. A missing session redirects to `/signup` without requesting a user record.
2. `getUser()` requests the current user from Supabase Auth. The app checks the returned ID against the session and displays only the confirmed record's details.
3. The screen shows initials, full name, email and the account creation date. If the name is missing, the avatar uses the first letter of the email. An unavailable date has its own label.
4. An invalid session offers **Sign in**. A failed connection offers **Retry**. Leaving the screen cancels UI updates from that request.

The full name comes from editable `user_metadata.full_name` and is used only for display. Database access still depends on Supabase permissions and row-level security. Sessions remain in memory through A18, so a full reload requires signing in again.

### A18 acceptance results

| Check | Observed result |
| --- | --- |
| Open Account and a direct `/profile` link as a guest | Both opened the account form. A browser observer detected no profile details during the redirects. Signup without a session also kept the profile closed. |
| Sign in and delay the user request | Only the loading message appeared while waiting. The name, initials, email and date came from the user response, which deliberately differed from the sign-in data. |
| Return to Home and reopen Account | The selected snack remained in the basket. Reopening Profile fetched the user again. |
| Omit the name and creation date at 320 pixels wide | The screen showed the email initial, “Name unavailable” and “Date unavailable”. A malformed name and missing email also displayed safe fallbacks. |
| Reject the session or return an unrelated user ID | Neither case showed private details. Sign in opened the two-field form. Signing in again with a valid session recovered the profile. |
| Interrupt the user request, reconnect and tap Retry | The previous identity was absent during the error. The next response supplied the updated name and initials. |
| Leave while loading, then release the response | Home stayed visible. A later visit fetched the profile again. |
| Build without Supabase configuration | The configuration message and Back to Home appeared. No Auth request was made. |

The Expo web tests and demo used the installed Supabase SDK with simulated Auth responses and fictional identities. The hosted endpoint was unreachable from the test environment, so live A18 verification remains open. TypeScript and the Android, iOS and web exports passed. Expo lint could not download its missing configuration.

To verify on a device, sign in with a development account, compare Profile with its Supabase Auth details and return Home. Disconnect before reopening Account. Restore connectivity and tap **Retry**. Redact personal information in any screenshots.

| Verified response | Missing name and date |
| --- | --- |
| <img src="docs/screenshots/assignment-18/profile.png" width="230" alt="Profile with sample initials, name, email and account date"> | <img src="docs/screenshots/assignment-18/fallback.png" width="230" alt="Email initial with missing name and date labels"> |
| Connection failure | Invalid session |
| <img src="docs/screenshots/assignment-18/offline.png" width="230" alt="Connection error and Retry action without account details"> | <img src="docs/screenshots/assignment-18/invalid.png" width="230" alt="Rejected session with a Sign in button"> |

**AI assistance.** The request to complete A18 guided the profile implementation and tests. Using different names in the sign-in and user responses verified that the app reads the current user record.

## Assignment 17 · Supabase Auth

[Repository](https://github.com/Kartik-Pettugani/React_Native) · [Assignment 17 tag](https://github.com/Kartik-Pettugani/React_Native/tree/assignment-17) · [Auth demo](docs/demos/assignment-17.mp4) · [Setup](#setup)

Open **Account** on Home and choose **Sign up** or **Sign in**. Browsing and editing the cart remain available to guests. The [form](src/app/signup.tsx) validates locally before using the existing [Supabase client](utils/supabase.ts). Signup sends the trimmed name as `options.data.full_name` through `signUp`. Returning users use `signInWithPassword`. The app sends passwords unchanged to Auth and never stores them in catalogue tables.

The form locks during a request. A user record alone does not open Profile. At the A17 tag, a session replaced the form with a temporary signed-in message. A18 adds the verified account details.

### A17 acceptance results

The screenshots and demo show the Expo web app using the installed Supabase SDK with **simulated Auth responses** in the test browser. The app itself uses the configured project. No real credentials were used in the recording.

| Check | Observed result |
| --- | --- |
| Submit invalid fields, then send six rapid signup presses with valid details | Invalid input sent no request. Six presses sent one signup request with the trimmed email and full name. The inputs and mode switch were disabled until the response arrived. |
| Return a signup session or a successful password sign-in | Both opened Profile. Back after signup returned to Home. A fresh guest visit to `/profile` redirected to the form. |
| Return a signup user without a session | The form cleared both passwords and displayed an email confirmation prompt. It stayed on `/signup`. |
| Reject sign-in, interrupt the network or return a rate limit | The form displayed the corresponding error without navigating. A later successful retry opened Profile. |
| Press Back while a response is pending | Home stayed visible after the response arrived. |
| Build without the public Supabase configuration | The form reported missing configuration and made no Auth request. A direct Profile visit returned to the form. |
| Check hosted account creation and immediate session | Manual checks were reported complete before A18. Individual dashboard and confirmation outcomes were not recorded. |

To repeat the hosted check, use a separate development project configured for immediate sessions and a disposable address you control. Submit **Create account**, check **Authentication → Users** in Supabase and confirm Profile opens. Reload, then sign in with the same account. If the project requires confirmation, confirm the email before signing in. Leave production settings unchanged and redact identifiers in any evidence.

TypeScript and the Android, iOS and web exports passed. The test browser detected no test passwords or session tokens in console output. Expo lint could not download its missing configuration.

| Signup in progress | Email confirmation required |
| --- | --- |
| <img src="docs/screenshots/assignment-17/progress.png" width="230" alt="Signup disabled while waiting for Auth"> | <img src="docs/screenshots/assignment-17/pending.png" width="230" alt="Confirmation prompt with empty password fields"> |
| Rejected sign-in | Profile after a session |
| <img src="docs/screenshots/assignment-17/wrong.png" width="230" alt="Invalid credentials message on the form"> | <img src="docs/screenshots/assignment-17/profile.png" width="230" alt="Signed-in profile placeholder"> |

**AI assistance.** The prompt “implement A17” guided the Auth integration and review of duplicate submissions. A synchronous request guard covers the gap before the disabled button renders. A delayed-response test verified the guard.

## Assignment 16 · Mobile account form

[Repository](https://github.com/Kartik-Pettugani/React_Native) · [Assignment 16 tag](https://github.com/Kartik-Pettugani/React_Native/tree/assignment-16) · [Form demo](docs/demos/assignment-16.mp4) · [Setup](#setup)

At the A16 tag, **Check details** validated the form locally and left the student signed out. A17 replaces that preview with Supabase Auth.

| Mode | Conditions for a valid submission |
| --- | --- |
| Sign up | A full name, a valid email, a password of at least eight characters and an identical confirmation. |
| Sign in | A valid email and a nonempty password. |

The [validation rules](src/utils/accountValidation.ts) check trimmed names and emails. Both password fields stay masked and comparisons include spaces exactly as entered. Switching modes clears both password fields, errors and the previous result. A successful check also clears the passwords. The fields scroll inside a keyboard-aware layout, with the submit button below the scrolling area.

### A16 acceptance results

| Test | Observed result |
| --- | --- |
| Submit blank fields, then enter a spaces-only name and an incomplete email | The blank form showed four field alerts. The name and email stayed blocked until corrected. |
| Submit seven characters, then eight with a different confirmation | The first attempt showed the length error. The second showed a mismatch, including when only spaces differed. Matching eight characters passed. |
| Switch from invalid sign-up to sign-in and back | The number of masked inputs changed from two to one and back to two. Passwords and old errors cleared on both switches. |
| Submit valid details in each mode | Names and emails lost surrounding spaces. Both checks stayed on `/signup`, showed a local result and made no Auth request. Sign-in also worked with the keyboard's Enter key. |
| Open Account from Home and return using Back | The selected snack remained in the cart. The header Back link also returned to Home from a direct `/signup` visit. |
| Reduce the 320 × 568 browser viewport to 320 × 310 | Scrolling brought the confirmation field above the fully visible 52-pixel submit button. This simulated limited vertical space. Native keyboard behaviour remains unverified. |

All 30 validation checks, TypeScript and the Android, iOS and web exports passed. The Expo web checks used synthetic form values and replayed catalogue responses. Android debugging could not start because it lacked permission to create its working directory. Expo lint could not download the missing configuration.

| Sign up | Validation errors | Sign-in result |
| --- | --- | --- |
| <img src="docs/screenshots/assignment-16/signup.png" width="220" alt="Account form with four sign-up fields"> | <img src="docs/screenshots/assignment-16/errors.png" width="220" alt="Four inline validation errors and masked inputs"> | <img src="docs/screenshots/assignment-16/signin-ok.png" width="220" alt="Two sign-in fields and a local result confirming the student remains signed out"> |

**AI assistance.** The prompt “complete A16” guided the form and boundary tests. The checks covered seven versus eight characters, mismatched confirmation, exact whitespace handling and switching modes. No real credentials were used.

## Assignment 15 · Shopping flow and regression checks

[Repository](https://github.com/Kartik-Pettugani/React_Native) · [Assignment 15 tag](https://github.com/Kartik-Pettugani/React_Native/tree/assignment-15) · [Final Expo demo](docs/demos/assignment-15.mp4) · [Setup](#setup)

### How the cart works

One [CartProvider](src/context/CartContext.tsx) wraps the [root Stack](src/app/_layout.tsx). Its only cart state is `cartItems: CartItem[]`. Each row is `{ product: Product, count: number }`, with one row per string product ID and a positive selected count. The package description belongs to the product. For example, Oat Cookies has `quantity: "Pack of 2"`. Selecting three packs sets `count` to 3 and costs ₹105.00. The basket counts three packs, even though the packs contain six cookies.

| Action | Effect |
| --- | --- |
| `addToCart(product)` | Append a new row at 1 or increment the row with the same ID. |
| `decrementQuantity(productId)` | Subtract one, drop a row at zero and ignore an unknown ID. |
| `removeFromCart(productId)` | Remove every unit of that product and keep the other rows. |
| `clearCart()` | Replace the basket with an empty array after confirmation. Cancel leaves the basket unchanged. |
| `getProductCount(productId)` | Read the selected count or return zero for a missing row. |

Changes that depend on earlier counts use functional state updates, so queued taps see the latest array. The provider sums counts for `totalItems`. It multiplies each unit price in paise by its count, sums the line totals and divides by 100 for `totalAmount`. [Shared formatting](src/utils/cartFormatting.ts) displays rupees with two decimals.

For product ID `7`, the product card reads its own count, the floating bar reads the basket totals, and the cart row uses the same selector as the card. Back keeps the provider mounted. A cold restart or full page reload recreates the provider with an empty array. Cart actions have no storage or database writes.

### A15 regression matrix

| Check | Observed result | Status |
| --- | --- | --- |
| Add two Oat Cookies, one Masala Roasted Chana and one Insulated Steel Flask | The two categories kept their individual counts. Home, the bar and the cart agreed on 4 units and ₹449.00 across 3 rows. | Pass |
| Increase cookies, remove chana and return through Explore | 5 units cost ₹484.00. Removing chana left 4 units at ₹454.00. Cookies showed 3, the flask showed 1 and chana showed ADD. | Pass |
| Cancel Clear Cart, then confirm it | Cancel kept ₹454.00. Confirm removed the footer and bar. Start Shopping returned to Home. | Pass |
| Re-add cookies and press plus five times rapidly | One row held 6 packs costing ₹210.00. A full reload showed an empty cart, and the card returned to ADD. | Pass |
| Delay a snack request, go Back, open bottles, then release the first response | The bottles screen kept its two products and the cart retained the selected snack. | Pass |
| Compare Lab Supplies, an interrupted product request and an unknown category | Lab Supplies showed zero products. The interrupted request showed “Could not load category” and recovered on reopening. Both `/category/invalid` and `/category/999999` showed “Category not found”. | Pass |
| Return an empty category list on Home, then abort the request | “No categories are available yet.” and “Could not load categories” appeared separately. Neither response produced substitute products. | Pass |
| Check every grid at 320 × 710 | Counts were 5, 3, 2, 2, 3 and 0. All 15 names fit, prices had two decimals, card widths matched, and the last quantity control scrolled above the bar. | Pass |
| Double-tap a Home category or View Cart, then press Back once | Each action opened just one screen. Back returned to Home or the category respectively. | Pass |

**Bugs reproduced and fixed.** On A14, two rapid presses pushed duplicate screens. One Back press still showed the destination. Home and View Cart now use `router.navigate`. Repeating the same two presses and one Back on A15 returned to the origin. At 320 pixels, “Masala Roasted Chana” also needed 66 pixels of text height and had only 44. Removing the two-line cap let the full name wrap.

**Accessibility and layout.** Add, plus, minus and Remove identify the product. The summary and footer announce the count and price together, and each line total names the product. The grid and basket use product IDs as keys. Only the odd grid's empty cell uses `layout-spacer`. The summary and footer occupy their own space within the safe area. The narrow-screen test checked that the last product remained reachable and that the tested controls measured at least 44 × 44.

**Test environment.** `npx tsc --noEmit` and the Expo web, Android and iOS exports passed. Interactive checks and the demo ran on Expo web in Chromium at phone widths. The browser replayed a read-only Supabase snapshot and local image responses, with delays and failures introduced only in the test browser. The main flow issued 14 catalogue GET requests and no writes. Guest reads before and after matched across all six categories and 15 products. No physical-device or screen-reader test was run. Expo lint could not fetch its missing configuration because network access was blocked.

| Second category | Shared cart | After editing and returning |
| --- | --- | --- |
| <img src="docs/screenshots/assignment-15/bottles.png" width="220" alt="Flask selected and four units totalling ₹449.00"> | <img src="docs/screenshots/assignment-15/cart.png" width="220" alt="Three cart rows with two cookie packs, chana and a flask"> | <img src="docs/screenshots/assignment-15/returned.png" width="220" alt="Three cookie packs, chana ready to add and a cart total of ₹454.00"> |

**AI assistance.** The prompt “next A15” guided the review. The earlier single-tap navigation tests missed duplicate routes. Repeating a press before the first navigation finished exposed the issue and provided a test for the fix.

## Assignment 14 · Interactive cart

[Repository](https://github.com/Kartik-Pettugani/React_Native) · [Assignment 14 tag](https://github.com/Kartik-Pettugani/React_Native/tree/assignment-14) · [Interactive cart demo](docs/demos/assignment-14.mp4) · [Setup](#setup)

The [cart screen](src/app/cart.tsx) uses a `FlatList` keyed by product ID. Each [row](src/components/CartRow.tsx) shows the image, name, package size, unit price, selected count and line total. The catalogue and cart share the same [quantity selector](src/components/QuantitySelector.tsx). The footer sums the selected units and line totals using [CartProvider](src/context/CartContext.tsx).

Minus removes one unit. **Remove** drops the entire row by ID. **Clear Cart** asks for confirmation before calling `clearCart()`. Once the last product is gone, **Start Shopping** replaces the list and footer and takes you back to Home.

### A14 acceptance results

| Test | Observed result |
| --- | --- |
| Select two ₹80 units and three ₹25 units | Two rows showed ₹160.00 and ₹75.00. The footer showed 5 items and ₹235.00. |
| Remove the ₹80 row and cancel Clear Cart | All three ₹25 units remained. The total stayed at ₹75.00 after Cancel. |
| Confirm Clear Cart and go Back | The provider returned zero units and ₹0.00. The empty view replaced the footer, the floating bar disappeared and both cards showed ADD again. |
| Adjust snacks in the cart and go Back | Two Oat Cookies and three Masala Roasted Chana packs cost ₹160.00. Decreasing chana once left both cards at 2 and the bar at 4 items and ₹130.00. |
| Remove the last unit with minus, then repeat with Remove | Both paths showed the empty view. Start Shopping returned to Home. Opening an empty `/cart` directly also worked. |
| Open five stationery rows at 320 × 710 | Cancelling kept all five. The last row scrolled above the footer and its Remove button worked. Clearing the remaining rows restored all five ADD buttons. |

The ₹80 and ₹25 prices were isolated test inputs in the provider and Expo web tests. The catalogue tests and demo replayed six categories and 15 products read from Supabase, with local image responses. Cart edits made no database requests. The browser checks passed at 320 × 710 and 390 × 844. TypeScript and the Android, iOS and web exports passed. Expo lint could not download its missing configuration because network access was blocked.

| Selected products | Clear confirmation | Empty cart |
| --- | --- | --- |
| <img src="docs/screenshots/assignment-14/cart.png" width="220" alt="Five snack packs in two rows, totalling ₹160.00"> | <img src="docs/screenshots/assignment-14/confirm.png" width="220" alt="Clear Cart dialog with Cancel and Clear Cart actions"> | <img src="docs/screenshots/assignment-14/empty.png" width="220" alt="Empty cart with Start Shopping action"> |

**AI assistance.** The prompt “next A14” guided implementation and review of the editable cart. An additional regression check selected cookies through Home and a flask through Explore. Removing the cookies left two flasks worth ₹698.00, and both categories showed the correct selections after Back.

## Assignment 13 · Floating cart summary

[Repository](https://github.com/Kartik-Pettugani/React_Native) · [Assignment 13 tag](https://github.com/Kartik-Pettugani/React_Native/tree/assignment-13) · [Cart bar demo](docs/demos/assignment-13.mp4) · [Setup](#setup)

[CartProvider](src/context/CartContext.tsx) derives both totals from the same cart rows with `reduce`. Each pack counts as one unit, even when several packs share one row. The provider multiplies the unit price in paise by the count, adds those amounts and converts the sum back to rupees. Keeping a separate state variable for the total would require updating it on every addition and removal, including when a row disappears.

[FloatingCartBar](src/components/FloatingCartBar.tsx) sits below the scrollable content inside the safe area. It takes up space only while the cart contains items. A13 introduced the `/cart` summary route and A14 added editable rows. Back returns to the previous screen with the current selections.

### A13 acceptance results

| Test | Observed result |
| --- | --- |
| Add two ₹50 notebooks and one ₹30 pen in an isolated test basket | Two rows, 3 items and ₹130.00. Decreasing the notebook once showed 2 items and ₹80.00. |
| Remove the last unit of each product | The bar disappeared immediately on the category screen and stayed hidden on Home. |
| Add Oat Cookies through Home, reopen Study Break Snacks through Explore and tap plus | The count rose from 1 to 2 and the amount from ₹35.00 to ₹70.00. Adding Masala Roasted Chana brought both screens to 3 items and ₹100.00. |
| Open View Cart from both screens and go Back | Both visits to `/cart` showed 3 items and ₹100.00. Back preserved the basket. Adding a flask in Refill Bottles brought the total to 4 items and ₹449.00. |
| Scroll to Peanut Chikki at 320 × 710 and 390 × 844 | The final ADD button cleared the cart bar by 49 pixels at both sizes. Adding and removing the product worked. Home and Explore remained reachable. |

The notebook and pen case passed in both the provider and Expo web. The catalogue checks replayed a read-only Supabase snapshot of six categories and 15 products with local image responses. The empty category, failed read, direct cart link and full reload checks also passed. TypeScript and the Android, iOS and web exports passed. Expo lint could not download its missing configuration because network access was blocked.

| Category with three units selected | Same basket on Home |
| --- | --- |
| <img src="docs/screenshots/assignment-13/category.png" width="245" alt="Two packs of cookies and one pack of chana with a ₹100.00 total"> | <img src="docs/screenshots/assignment-13/home.png" width="245" alt="Home with three items, ₹100.00 and View Cart"> |

**AI assistance.** The prompt “complete A13” led to shared totals, the floating bar and navigation tests. The tests checked the assignment basket and confirmed that the same product keeps its count across both entry points.

## Assignment 12 · Quantity selector

[Repository](https://github.com/Kartik-Pettugani/React_Native) · [Assignment 12 tag](https://github.com/Kartik-Pettugani/React_Native/tree/assignment-12) · [Quantity demo](docs/demos/assignment-12.mp4) · [Setup](#setup)

[ProductCard](src/components/ProductCard.tsx) reads the selected count directly from `getProductCount(product.id)`. At zero it shows ADD. After the first tap it shows minus, the selected count and plus. The pack description stays the same. Each button names its product for screen readers.

[CartProvider](src/context/CartContext.tsx) handles both directions. Plus calls `addToCart(product)`. Minus calls `decrementQuantity(productId)`, which reduces the matching count or removes the row when its last unit is removed. An unknown ID returns the existing array unchanged. Both operations use functional state updates so queued taps apply to the latest count.

### A12 acceptance results

| Test | Observed result |
| --- | --- |
| Add Oat Cookies, tap plus once, then tap minus twice | ADD → 1 → 2 → 1 → ADD. The shared count returned to zero. |
| Add once, then tap plus five times rapidly | The card and cart each showed 6. The route stayed on Study Break Snacks. |
| Decrease an unknown ID in a provider test | The cart retained the same array and both rows. Decreasing past zero left the other product intact. |
| Add one flask after selecting six cookie packs, then reopen snacks through Explore | The cookies still showed 6 and the shared count was 7. Removing the cookies left the flask selected. |
| Check narrow screens and accessibility | The buttons had product-specific labels and at least 44 × 44 touch targets. The controls fit at 320 and 390 pixels wide. |

The Expo web checks used replayed Supabase rows and local image responses because outbound HTTPS was blocked. All six categories, Back, Home search, empty and failed reads, invalid routes and reload passed. Quantity changes made no catalogue requests. TypeScript and the Android, iOS and web exports passed. Expo lint could not download its missing configuration.

| Two selected packs | After removing the last pack |
| --- | --- |
| <img src="docs/screenshots/assignment-12/selector.png" width="245" alt="Oat Cookies with minus, count two and plus"> | <img src="docs/screenshots/assignment-12/removed.png" width="245" alt="Oat Cookies shows ADD again and the cart is empty"> |

**AI assistance.** The prompt “now next A12” guided implementation and review of the quantity controls. The provider tests checked for mutation and lost updates using frozen previous rows and batched presses.

## Assignment 11 · Shared cart

[Repository](https://github.com/Kartik-Pettugani/React_Native) · [Assignment 11 tag](https://github.com/Kartik-Pettugani/React_Native/tree/assignment-11) · [Cart demo](docs/demos/assignment-11.mp4) · [Setup](#setup)

The [root layout](src/app/_layout.tsx) wraps the Stack in one [CartProvider](src/context/CartContext.tsx). Navigating to another category leaves that provider mounted. A full reload starts with an empty cart because the provider keeps the rows in memory only.

- Each [CartItem](src/types/cart.ts) holds a product and a selected count. If a flask is labelled “500 ml”, adding it twice leaves the label unchanged and sets the count to 2.
- `addToCart(product)` uses the latest state and the normalized product ID. It appends a new row or replaces the matching row with an incremented copy. Two products can share a display name and have different counts.
- [ProductCard](src/components/ProductCard.tsx) reads `getProductCount(product.id)` through `useCart()`. The card shows how many units of that product are selected. A11 used a temporary gold label for the overall count. A13 replaces it with the floating summary.

### Acceptance results

| Test | Observed result |
| --- | --- |
| Start with an empty provider and look up an unknown ID | Zero rows and count 0 |
| Add a ₹50 notebook twice using two objects with the same ID | One row with count 2. The previous state remained unchanged. |
| Add a notebook with the same name and a different ID | Two independent rows with counts 2 and 1 |
| Add five more units of the first notebook in one batch | Counts 7 and 1. Package quantity stayed unchanged. |
| Add Oat Cookies twice, switch categories, add an Insulated Steel Flask, then return through Explore | Cart count 3, cookies 2, flask 1. No request was triggered by ADD. |
| Open all six categories, navigate Back and reload | Counts survived navigation without provider errors. A full reload reset the count to 0. |

The ₹50 notebook was isolated test data for the React provider. The catalogue still lists the Ruled Spiral Notebook at ₹85. Expo web checks at 320 and 390 pixels used replayed Supabase rows and local copies of images because outbound HTTPS was unavailable. The app uses the existing live client. TypeScript and the Android, iOS and web exports passed. Expo lint could not download its missing configuration.

| Adding a flask after two cookie packs | Returning to snacks through Explore |
| --- | --- |
| <img src="docs/screenshots/assignment-11/two-categories.png" width="245" alt="One flask selected with three units in the shared cart"> | <img src="docs/screenshots/assignment-11/returned.png" width="245" alt="Two packs of Oat Cookies selected with the cart still at three units"> |

**AI assistance.** The prompt “now complete A11” was used with the assignment brief to implement the provider, connect ADD and test identity, immutable updates and navigation. The results are recorded above.

## Assignment 10 · Live product catalogue

[Repository](https://github.com/Kartik-Pettugani/React_Native) · [Assignment 10 tag](https://github.com/Kartik-Pettugani/React_Native/tree/assignment-10) · [39-second demo](docs/demos/assignment-10.mp4) · [Setup](#setup)

### How the catalogue works

- Home and Explore load categories through the [Supabase client](utils/supabase.ts). Selecting a card opens the [category screen](src/app/category/%5Bid%5D.tsx) with the database ID.
- The screen requests the category using `eq('id', id).maybeSingle()` and its products using `eq('category_id', id)`. Both queries run together with `Promise.all`. Each product references one category through `products.category_id → category.id`.
- A new route ID clears the old result and triggers fresh reads. Cleanup ignores late responses. The screen distinguishes loading, a failed request, a missing category and a valid category with zero products.
- The two-column grid uses product IDs as keys. For an odd count, a final empty cell keeps both columns equal. The count and ADD actions include only actual products. No catalogue rows are bundled with the app.
- The publishable key uses the guest role. [Read grants and RLS policies](database/permissions.sql) allow catalogue reads and deny client writes. No privileged key is needed.

### Screenshots

| Study Break Snacks · three products | Lab Supplies · empty category |
| --- | --- |
| <img src="docs/screenshots/assignment-10/snacks.png" width="245" alt="Three products with an equal-width final card"> | <img src="docs/screenshots/assignment-10/empty.png" width="245" alt="Lab Supplies with a zero count and empty message"> |

### Verification and limitations

The guest SQL read returned six categories and 15 products. A temporary Supabase transaction changed Oat Cookies from ₹35 to ₹36 and inserted a test ruler in Lab Supplies. The guest role could read both changes. After rollback, the catalogue matched the original rows exactly.

The Expo web tests replayed the original and changed Supabase responses through the SDK because outbound HTTPS was blocked in the test environment. The screenshots and walkthrough show this controlled run. The app itself uses Supabase directly. A live device run still needs network access.

TypeScript and Expo exports for Android, iOS and web passed. At 320 and 390 pixels wide, all three snack cards measured 134 and 169 pixels respectively. See [demo and test scenarios](#demo-and-test-scenarios) for the interaction checks.

The app displays remote image URLs. Some entries use temporary PNG placeholders. Photos require public access to the repository's A6 assets. If an image host is unavailable the image area may be blank, while the name, quantity, price and ADD action remain available. Browser tests supplied the matching repository photos and stand-in placeholders.

### Setup

1. Use a development project with the [A6 schema](database/schema.sql), [A7 catalogue](database/seed.sql) and [A8 read permissions](database/permissions.sql). For a new project, follow the milestone sections below in order, including the manual Lab Supplies row. Skip setup already completed on the hosted project.
2. In `campus-app/`, copy [.env.example](.env.example) to `.env.local` if the local file does not exist. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` to the project URL and publishable key. Keep the local file out of Git. [Expo includes public environment variables in the app bundle](https://docs.expo.dev/guides/environment-variables/).
3. Follow [Run the app](#run-the-app). After changing the environment file, restart Expo and reload the app.

## Assignment 9 · Live categories

[Repository](https://github.com/Kartik-Pettugani/React_Native) · [Assignment 9 commit](https://github.com/Kartik-Pettugani/React_Native/commit/304300775e352fd343dbee09c0f69b016f4ea6dc) · [40-second walkthrough](docs/demos/assignment-9.mp4)

Home and Explore use the [Supabase client](utils/supabase.ts) and a [shared category request](src/data/loadCategories.ts). Each tab starts a read when it mounts, selects only `id`, `name` and `image`, and orders rows by ID. The loader converts numeric IDs to strings and ignores late results after cleanup. Home renders the existing cards with remote images. Campus selection and search preview are local interactions and do not trigger another read.

At the A9 checkpoint, category details still used a temporary ID mapping and eight local products. A10 removed both.

### A9 test evidence

The hosted guest query returned six categories. The web test replayed those rows through the SDK with local copies of the photos and stand-ins for the two temporary images. This let the test exercise changed, empty and denied responses without editing the hosted database. The screenshots and demo show that controlled run. Direct outbound HTTPS was blocked in the test environment.

| Check | Result |
| --- | --- |
| Initial request and remount | Loading text appeared before the cards. A changed response showed Reading Room Snacks and its updated image after remount. |
| Empty response and denied read | An empty array showed “No categories are available yet.” A denied read showed a separate error. Neither case displayed local categories. |
| Missing settings and cleanup | Missing or invalid settings produced a setup message. Late successes, errors and rejections were ignored after cleanup. |
| Interactions | Verified campus switching, trimmed search preview, Clear, both tabs, all six IDs, Back, ADD and the unknown category state. |
| Build | TypeScript passed. Expo exported Android, iOS and web bundles. |

For a live check, temporarily change the name or image of one category in Supabase Table Editor. Reload Home, verify the change, restore the original value and reload again. Image downloads require public access to the image host.

| Home grid | Controlled empty response |
| --- | --- |
| <img src="docs/screenshots/assignment-9/grid.png" width="235" alt="Home grid showing the six Supabase categories"> | <img src="docs/screenshots/assignment-9/empty.png" width="235" alt="Home showing the empty catalogue message"> |

## Assignment 8 · Read-only catalogue API

[Repository](https://github.com/Kartik-Pettugani/React_Native) · [Assignment 8 tag](https://github.com/Kartik-Pettugani/React_Native/tree/assignment-8) · [42-second walkthrough](docs/demos/assignment-8.mp4)

At the A8 checkpoint the catalogue had six categories, including Lab Supplies with zero products. Guests and signed-in users could read the catalogue. The mobile app still used the A5 arrays.

### Access controls

| Layer | What it controls |
| --- | --- |
| Data API exposure | Enable the Data API and include `public` in the exposed schemas. Keep automatic exposure of new tables off. Exposure makes an endpoint addressable. |
| Grants | The `anon` and `authenticated` roles have `SELECT` on `public.category` and `public.products`. Neither role can insert, update, delete or truncate. |
| Row-level security | Each table has one `SELECT` policy for those roles. All rows are intentionally public, so the condition is `true`. There is no availability flag or write policy. |

The project URL identifies the API endpoint. The publishable key identifies the client application. Without a user session, requests use the guest role. A database password grants direct database access. Secret and service-role keys can bypass RLS. Keep all three privileged credentials out of mobile bundles, Postman exports, screenshots and Git. See [Supabase API keys](https://supabase.com/docs/guides/api/api-keys) and [Data API security](https://supabase.com/docs/guides/api/securing-your-api).

### Reproduce the checks

1. On a new A7 project, inspect grants and existing policies using [verify-permissions.sql](database/verify-permissions.sql). Apply [permissions.sql](database/permissions.sql) once and repeat the checks. The hosted project already has these policies.
2. In Supabase, check Data API settings and locate the project URL and publishable key using **Connect** or **Settings → API Keys**.
3. Import the [Postman collection](docs/postman/assignment-8.postman_collection.json). Check `projectUrl` and set `publishableKey` locally. Keep the key out of shared values. Requests send `apikey: {{publishableKey}}` with no login token.
4. Run all six requests in order. The first two responses supply the IDs and original price. The PATCH filters by both ID and current price and sends that same price. A successful PATCH fails the test even if the price is unchanged.
5. Check the [request and response notes](docs/postman/assignment-8.md). Record only the results summary, with the key and request headers hidden.

### Verification

All 11 assertions passed in the [live Postman Newman run](docs/postman/assignment-8.md#postman-run). The five GET requests returned HTTP 200. The guest could read six categories and 15 products, filter to three snacks in category 4, and retrieve nine products below ₹100 in ascending price order.

The guest PATCH returned HTTP 401 with PostgreSQL code `42501` (permission denied). A follow-up GET confirmed that Oat Cookies still cost ₹35. Separate SQL checks verified both roles' permissions and confirmed all 15 prices were unchanged. The screenshots show formatted results from PostgreSQL and Newman.

| Effective access | Denied guest update |
| --- | --- |
| [![Read-only grants for both client roles](docs/screenshots/assignment-8/permissions.png)](docs/screenshots/assignment-8/permissions.png) | [![Newman recorded HTTP 401 for PATCH and HTTP 200 for the unchanged price](docs/screenshots/assignment-8/denied-update.png)](docs/screenshots/assignment-8/denied-update.png) |

## Assignment 7 · Campus catalogue and SQL exercises

[Repository](https://github.com/Kartik-Pettugani/React_Native) · [Assignment 7 tag](https://github.com/Kartik-Pettugani/React_Native/tree/assignment-7) · [42-second SQL walkthrough](docs/demos/assignment-7.mp4)

The [batch seed](database/seed.sql) keeps the original products, prices and pack sizes, adds Study Gear and introduces seven more products. It resolves category IDs by name. Existing categories are skipped by their unique name and existing products by category and product name. The [SQL exercises](database/queries.sql) include one guarded image update. The app, schema and access rules are unchanged.

### Reproduce the catalogue

Start with the A6 tables. Skip any step already completed in the development project.

1. For the manual insert, open **Table Editor → public.category → Insert → Insert row**. If `Lab Supplies` is absent, enter that exact name and set `image` to `https://placehold.co/600x600/F5F1E7/173D32.png?text=Lab+Supplies`. Keep the defaults for `id` and `created_at` and save once. Leave this category empty.
2. Run [seed.sql](database/seed.sql) in SQL Editor. It inserts five other categories and 15 products. The manual row is deliberately excluded, so the two steps can be performed in either order.
3. Run the numbered statements in [queries.sql](database/queries.sql) separately. Exercise 6 uses a left join and counts product IDs. After the manual step, it should show six categories, including Lab Supplies with zero products.
4. Exercise 7a replaces the temporary Oat Cookies image with the original photo. Check the returned row and run 7b to read the saved URL. Repeating 7a returns no rows once the placeholder is gone.

The original photos use HTTPS links to the repository's `assignment-6` tag. These links require public access to the repository. The `placehold.co` PNG images for new entries are temporary placeholders.

### Hosted PostgreSQL results

| Exercise | Observed result |
| --- | --- |
| 1 · List the batch | Five populated categories and 15 distinct products |
| 2 · Study Break Snacks | Masala Roasted Chana, Oat Cookies and Peanut Chikki |
| 3 · Name contains `pEn` | Black Gel Pens and Mechanical Pencil Set |
| 4a · Price below ₹100 | Nine results from ₹25 to ₹99. The ₹100 Lab Record Book is excluded. |
| 4b · Ascending price | All 15 products, from Peanut Chikki at ₹25 to Adjustable Study Lamp at ₹499 |
| 5 · Join | 15 matching category and product pairs, zero orphaned products |
| 6 · Counts by category | Lecture Stationery 5, Study Break Snacks 3, Study Gear 3, Refill Bottles 2, Hostel Room Essentials 2 |
| 7 · Update and verify | Only the image of Oat Cookies changed. Its generated ID was 7 on this run. The other 14 products were unchanged. |

A separate read-only test added an empty category to the query input and returned a count of zero without storing a row. Rerunning the seed added zero products and preserved the image edit. Repeating the update changed zero rows. RLS remained enabled on both tables with zero client grants and zero policies.

The screenshots and walkthrough show formatted results from the hosted SQL exercises.

| Category counts | Targeted update |
| --- | --- |
| [![Product counts by category](docs/screenshots/assignment-7/category-counts.png)](docs/screenshots/assignment-7/category-counts.png) | [![Verified image change for Oat Cookies](docs/screenshots/assignment-7/image-update.png)](docs/screenshots/assignment-7/image-update.png) |

## Assignment 6 · PostgreSQL schema

[Repository](https://github.com/Kartik-Pettugani/React_Native) · [Assignment 6 tag](https://github.com/Kartik-Pettugani/React_Native/tree/assignment-6) · [42-second SQL walkthrough](docs/demos/assignment-6.mp4)

Assignment 6 added the [catalogue schema](database/schema.sql) and [verification script](database/verify.sql) for Supabase. At this checkpoint Home, Explore and the product grid still used the A5 local arrays. The [environment template](.env.example) contains blank values for the Expo integration.

One category can have many products. For example, Oat Cookies and Masala Roasted Chana can both reference the ID of Study Break Snacks. Each product must have exactly one existing category. PostgreSQL rejects deletion of a category while products reference it.

| Table | Columns and constraints |
| --- | --- |
| `public.category` | Generated numeric primary key `id`, unique required `name`, required `image` URL and `created_at` defaulting to the current time |
| `public.products` | Generated numeric primary key `id`, required `category_id` referencing `category.id`, required `name`, `image` URL, text `quantity` and nonnegative `numeric(10,2)` price |

### Set up and verify Supabase

Open the CampusStore development project. In SQL Editor, check whether the catalogue tables already exist.

```sql
select to_regclass('public.category') as category_table,
       to_regclass('public.products') as products_table;
```

1. In Data API settings, enable the Data API, keep `public` in the exposed schemas and turn off **Automatically expose new tables** where available. Enable automatic RLS if offered.
2. If both query results are null, run [schema.sql](database/schema.sql) once. If either table already exists, skip creation and inspect the existing definitions in Table Editor. Check the identity keys, the foreign key and both row-level security (RLS) indicators.
3. Once both tables are present, run [verify.sql](database/verify.sql) as a complete script. It inserts a temporary category and a zero-price product, checks the generated IDs and timestamp, then tests each expected rejection. An unexpected success raises an error. The transaction rolls back the test rows. Identity values can advance, so later inserts should use the generated IDs.
4. Compare the two result rows with the recorded values below. Check the Data API switch separately in the dashboard.

### Supabase verification results

The hosted PostgreSQL results matched the Supabase SQL Editor output. Both tables use generated primary keys and have row-level security enabled. The query found zero direct grants to `PUBLIC`, `anon` or `authenticated` and zero policies on either table.

| Table | ID generation | ID is primary key | Required columns | RLS enabled | Client grants | Policies |
| --- | --- | --- | ---: | --- | ---: | ---: |
| category | ALWAYS | true | 4 | true | 0 | 0 |
| products | ALWAYS | true | 6 | true | 0 | 0 |

### Constraint checks

The hosted constraint definitions confirm unique category names, HTTP or HTTPS image URLs, a nonnegative price check that rejects `NaN`, and `ON DELETE RESTRICT` on the category reference. Both tables contained zero rows after verification. Seeding starts in Assignment 7.

| Product schema excerpt | Formatted hosted query results |
| --- | --- |
| [![Product table and category reference](docs/screenshots/assignment-6/product-schema.png)](docs/screenshots/assignment-6/product-schema.png) | [![Supabase identity, RLS, grants and row counts](docs/screenshots/assignment-6/hosted-checks.png)](docs/screenshots/assignment-6/hosted-checks.png) |

## Run the app

From the repository root, run the following with Node.js 22.13 or a compatible newer release.

```sh
cd campus-app
npm ci
npm start
```

Use Expo Go compatible with Expo SDK 58. Connect the phone and computer to the same Wi-Fi and scan the QR code. For an Android emulator, start the virtual device and press `a` in the Expo terminal. Press `w` to run the web version and test a direct category URL.

## Navigation flow

The Home account button opens `/profile` on the root Stack. Guests are redirected to `/signup`. A successful session replaces the form with `/profile`. Back returns to Home with the current basket. Sign out clears the basket and replaces Profile with `/signup`. Guest browsing and cart controls remain available without completing the form.

Home and Explore are tabs. Home has the New Campus / Old Campus selector, a controlled search field, and a category grid. The preview displays the trimmed query and leaves the category grid visible. Explore provides a directory of the same categories.

Tapping a category in either tab opens `/category/[id]` in the root Stack. For example, `/category/4` opens Study Break Snacks in the development project. Routes use numeric database IDs. The screen displays the title and product count above a two-column `FlatList`. ADD updates the cart bar below the list. Back returns to the originating tab. A direct category link has Home as its Back destination.

## Project structure

The Expo project and [database scripts](database/) share the `campus-app/` directory. Paths below are relative to that directory.

```text
assets/
  categories/             Original category photos linked from the seed
  products/               Original product photos linked from the seed
database/
  schema.sql              Tables, constraints and access controls
  verify.sql              Rollback tests and schema inspection
  seed.sql                Batch catalogue inserts
  queries.sql             Catalogue exercises and image update
  permissions.sql         Read-only grants and RLS policies
  verify-permissions.sql  Effective access, policies and price verification
docs/postman/             Guest API requests and A8 test evidence
docs/screenshots/         Milestone screenshots
docs/demos/               Milestone walkthroughs
src/
  app/
    _layout.tsx           CartProvider and root Stack
    cart.tsx              Editable cart, clear confirmation and empty state
    signup.tsx            Sign-up and sign-in with Supabase Auth
    profile.tsx           Protected profile and recovery actions
    (tabs)/
      _layout.tsx         Native tab navigator
      index.tsx           Home
      explore.tsx         Category directory
    category/
      [id].tsx            Product grid and category states
  components/
    CartRow.tsx
    CatalogueRetry.tsx    Retry a failed catalogue read in place
    CategoryCard.tsx
    FloatingCartBar.tsx
    ProductCard.tsx
    QuantitySelector.tsx  Shared by catalogue cards and cart rows
  context/
    CartContext.tsx       Shared cart state, actions and useCart
  data/
    loadCategories.ts     Shared category hook, retry and cleanup
    loadProfile.ts        Session check and server-confirmed account details
  types/
    cart.ts               CartItem with product and count
    category.ts           Category model
    product.ts            Product model
  utils/
    accountValidation.ts  Required fields, email format and password checks
    cartFormatting.ts     Rupee prices and item counts
utils/
  sessionOptions.native.ts  Native AsyncStorage and token refresh settings
  sessionOptions.ts         In-memory web session settings
  supabase.ts             Shared catalogue and Auth client
.env.example              Blank Expo configuration
.gitignore
package.json
README.md
```

## TypeScript models

```ts
type Category = {
  id: string;
  name: string;
  image: string;
};

type Product = {
  id: string;
  category_id: string;
  name: string;
  price: number;
  quantity: string;
  image: string;
};

type CartItem = {
  product: Product;
  count: number;
};
```

IDs are normalized to strings for routing and list keys. Each `Product.category_id` refers to `Category.id`. The reusable card displays the HTTPS image, quantity and numeric price in rupees.

## Demo and test scenarios

| Action | Expected result |
| --- | --- |
| On Home, choose Old Campus and type `notebook`. Try spaces alone, then tap Clear search. | The campus selection changes. A nonblank query shows a trimmed preview. Spaces keep Clear search available. Clearing restores the placeholder. |
| Open each category and compare the product names and counts against the database. | Lecture Stationery 5, Study Break Snacks 3, Refill Bottles 2, Hostel Room Essentials 2, Study Gear 3 and Lab Supplies 0 in the development project. |
| With an empty cart, open Study Break Snacks, tap ADD on Oat Cookies and tap plus. | The header still reads “3 products.” The cart and the selector both show 2. Peanut Chikki occupies half the last row. |
| Open a category from Home, go Back, and repeat from Explore. | The detail screen opens above the tabs. Back returns to the tab used to open it. Home retains its campus selection and search text. |
| Open Lab Supplies at `/category/13`. | The title is Lab Supplies, the count is “0 products,” and the list explains that no products are listed yet. |
| Open `/category/999` directly. | The header is “Category.” The body shows “Category not found” and directions back to Home. |
| Delay the snack requests, go Back, and open Refill Bottles before the snack responses arrive. | Loading appears while waiting. The late snack response cannot replace the two bottle cards. |
| Simulate a failed category request and a failed product request separately. | Both display “Could not load category” with no previous cards visible. |
| Change a product price or add a row in a development project, then go Back and reopen its category. | The new price or product appears without source changes. Restore the original test data afterward. |

## Earlier screenshots

These A5 captures use the web app at a phone viewport. The empty-category capture used a temporary Study Gear entry.

| Home | Product grid |
| --- | --- |
| <img src="docs/screenshots/assignment-5/home.png" width="220" alt="CampusStore Home with its campus selector and search preview"> | <img src="docs/screenshots/assignment-5/product-grid.png" width="220" alt="Study Break Snacks showing two product cards in one row"> |

| Valid category with zero products | Unknown category ID |
| --- | --- |
| <img src="docs/screenshots/assignment-5/empty-category.png" width="220" alt="Study Gear with zero products and the empty catalog message"> | <img src="docs/screenshots/assignment-5/invalid-category.png" width="220" alt="Category not found for route 999"> |

Earlier screenshots are available for [A1](docs/screenshots/assignment-1/), [A2](docs/screenshots/assignment-2/), [A3](docs/screenshots/assignment-3/), and [A4](docs/screenshots/assignment-4/).
