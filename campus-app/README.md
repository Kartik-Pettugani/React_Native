# CampusStore

CampusStore is an Expo and React Native app for browsing campus essentials. Home and Explore load the categories from Supabase. The category detail screen still displays eight bundled products across the original four categories. Prices are in rupees.

## Assignment 9 · Live categories

[Repository](https://github.com/Kartik-Pettugani/React_Native) · [Assignment 9 tag](https://github.com/Kartik-Pettugani/React_Native/tree/assignment-9) · [40-second walkthrough](docs/demos/assignment-9.mp4)

Home and Explore use the [Supabase client](utils/supabase.ts) and a [shared category request](src/data/loadCategories.ts). Each tab starts a read when it mounts, selects only `id`, `name` and `image`, and orders rows by ID. The loader converts numeric IDs to strings and ignores late results after cleanup. Home renders the existing cards with remote images. Campus selection and search preview are local interactions and do not trigger another read.

**A9 limitation.** Category details use the [temporary ID mapping](src/data/categories.ts) and the eight A5 products. The four original groups show two products each. Study Gear and Lab Supplies show the empty product state. A newly added category can appear on Home before it has a local detail mapping. Product reads and dynamic category details are reserved for A10.

### Setup

1. Use the development project with the A6 tables, A7 catalogue and A8 read permissions. Find the project URL and publishable key in Supabase.
2. In `campus-app/`, copy [.env.example](.env.example) to `.env.local` if the local file does not exist. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`. Use a publishable key only. [Expo includes public environment variables in the app bundle](https://docs.expo.dev/guides/environment-variables/).
3. Follow [Run the app](#run-the-app). After changing the environment file, restart Expo and reload the app.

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

Assignment 6 adds the [catalogue schema](database/schema.sql) and [verification script](database/verify.sql) for Supabase. Home, Explore and the product grid still use the A5 local arrays. The [environment template](.env.example) contains blank values for the later Expo integration.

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

Home and Explore are tabs. Home has the New Campus / Old Campus selector, a controlled search field, and a category grid. The preview displays the trimmed query and leaves the category grid visible. Explore provides a directory of the same categories.

Tapping a category in either tab opens `/category/[id]` in the root Stack. For example, `/category/4` opens Study Break Snacks. The older `/category/snacks` link still works. The screen finds the category by ID, filters the local products, and displays the title and count above a two-column `FlatList`. Each ADD button passes its product to the alert callback. Back returns to the originating tab. A direct category link has Home as its Back destination.

## Project structure

The Expo project and [database scripts](database/) share the `campus-app/` directory. Paths below are relative to that directory.

```text
assets/
  categories/             Original category photos linked from the seed
  products/               Bundled product photos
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
    _layout.tsx           Root Stack
    (tabs)/
      _layout.tsx         Native tab navigator
      index.tsx           Home
      explore.tsx         Category directory
    category/
      [id].tsx            Product grid and category states
  components/
    CategoryCard.tsx
    ProductCard.tsx
  data/
    categories.ts         Temporary detail IDs and local slugs
    loadCategories.ts     Shared category request and cleanup
    products.ts           A5 local products
  types/
    category.ts           Category model
utils/
  supabase.ts             Guest Supabase client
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
  categoryId: string;
  name: string;
  price: number;
  quantity: string;
  image: string;
};
```

In A9, the database category ID `"4"` maps to the local `Product.categoryId` value `snacks`. The card adds the ₹ symbol to the numeric price, displays the pack size from `quantity`, and looks up a bundled photo by its `image` filename. The list uses each product’s `id` as its key.

## Demo and test scenarios

| Action | Expected result |
| --- | --- |
| On Home, choose Old Campus and type `notebook`. Try spaces alone, then tap Clear search. | The campus selection changes. A nonblank query shows a trimmed preview. Spaces keep Clear search available. Clearing restores the placeholder. |
| Open the four original categories. | Lecture Stationery shows the notebook and pens. Study Break Snacks shows chana and cookies. Refill Bottles shows the flask and sports bottle. Hostel Room Essentials shows the lamp and organiser. Each header reads “2 products.” |
| Open Study Break Snacks on a narrow phone and tap ADD on Oat Cookies. | The two cards share one row. Each shows its image, name, pack size, price, and ADD button. The alert names Oat Cookies and says “Cart is coming soon.” |
| Open a category from Home, go Back, and repeat from Explore. | The detail screen opens above the tabs. Back returns to the tab used to open it. Home retains its campus selection and search text. |
| Open Lab Supplies at `/category/13`. | The title is Lab Supplies, the count is “0 products,” and the list explains that no products are listed yet. |
| Open `/category/999` directly. | The header is “Category.” The body shows “Category not found” and directions back to Home. |

## Earlier screenshots

These A5 captures use the web app at a phone viewport. The empty-category capture used a temporary Study Gear entry.

| Home | Product grid |
| --- | --- |
| <img src="docs/screenshots/assignment-5/home.png" width="220" alt="CampusStore Home with its campus selector and search preview"> | <img src="docs/screenshots/assignment-5/product-grid.png" width="220" alt="Study Break Snacks showing two product cards in one row"> |

| Valid category with zero products | Unknown category ID |
| --- | --- |
| <img src="docs/screenshots/assignment-5/empty-category.png" width="220" alt="Study Gear with zero products and the empty catalog message"> | <img src="docs/screenshots/assignment-5/invalid-category.png" width="220" alt="Category not found for route 999"> |

Earlier screenshots are available for [A1](docs/screenshots/assignment-1/), [A2](docs/screenshots/assignment-2/), [A3](docs/screenshots/assignment-3/), and [A4](docs/screenshots/assignment-4/).
