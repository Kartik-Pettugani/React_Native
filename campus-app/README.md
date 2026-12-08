# CampusStore

CampusStore is an Expo and React Native app for browsing campus essentials. It includes four categories and eight sample products. Prices are in rupees, and the app bundles its photos with the catalog.

## Run the app

From the repository root, run the following with Node.js 22.13 or a compatible newer release.

```sh
cd campus-app
npm ci
npm start
```

Use Expo Go compatible with Expo SDK 58. Connect the phone and computer to the same Wi-Fi and scan the QR code. For an Android emulator, start the virtual device and press `a` in the Expo terminal. Press `w` to run the web version and test a direct category URL.

## Navigation flow

Home and Explore are tabs. Home has the New Campus / Old Campus selector, a controlled search field, and a category grid. The search preview displays the trimmed query and keeps all four categories visible. Explore provides a directory of the same categories.

Tapping a category in either tab opens `/category/[id]` in the root Stack. For example, `/category/snacks` opens Study Break Snacks. The screen finds the category by ID, filters its products, and displays the title and count above a two-column `FlatList`. Each ADD button passes its product to the alert callback. Back returns to the originating tab. A direct category link has Home as its Back destination.

## Project structure

The assignment files are under `campus-app/`.

```text
assets/
  categories/             Bundled category photos
  products/               Bundled product photos
docs/screenshots/         Milestone screenshots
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
    categories.ts
    products.ts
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

`Product.categoryId` refers to `Category.id`. For example, Oat Cookies belongs to `snacks`. The card adds the ₹ symbol to the numeric price, displays the pack size from `quantity`, and looks up a bundled photo by its `image` filename. The list uses each product’s `id` as its key.

## Demo and test scenarios

| Action | Expected result |
| --- | --- |
| On Home, choose Old Campus and type `notebook`. Try spaces alone, then tap Clear search. | The campus selection changes. A nonblank query shows a trimmed preview. Spaces keep Clear search available. Clearing restores the placeholder. |
| Open each category. | Lecture Stationery shows the notebook and pens. Study Break Snacks shows chana and cookies. Refill Bottles shows the flask and sports bottle. Hostel Room Essentials shows the lamp and organiser. Each header reads “2 products.” |
| Open Study Break Snacks on a narrow phone and tap ADD on Oat Cookies. | The two cards share one row. Each shows its image, name, pack size, price, and ADD button. The alert names Oat Cookies and says “Cart is coming soon.” |
| Open a category from Home, go Back, and repeat from Explore. | The detail screen opens above the tabs. Back returns to the tab used to open it. Home retains its campus selection and search text. |
| Temporarily add the category below to the category array and open `/category/study-gear`. | The title is Study Gear, the count is “0 products,” and the list explains that no products are listed yet. |
| Open `/category/999` directly. | The header is “Category.” The body shows “Category not found” and directions back to Home. |

To reproduce the valid-empty screenshot, add this entry to `categories` in `src/data/categories.ts`. Leave the product array as it is and remove the entry after testing.

```ts
{ id: 'study-gear', name: 'Study Gear', image: 'lecture-notes.jpg' },
```

## Screenshots

These A5 captures use the web app at a phone viewport. The empty-category capture uses the temporary Study Gear entry described above.

| Home | Product grid |
| --- | --- |
| <img src="docs/screenshots/assignment-5/home.png" width="220" alt="CampusStore Home with its campus selector and search preview"> | <img src="docs/screenshots/assignment-5/product-grid.png" width="220" alt="Study Break Snacks showing two product cards in one row"> |

| Valid category with zero products | Unknown category ID |
| --- | --- |
| <img src="docs/screenshots/assignment-5/empty-category.png" width="220" alt="Study Gear with zero products and the empty catalog message"> | <img src="docs/screenshots/assignment-5/invalid-category.png" width="220" alt="Category not found for route 999"> |

Earlier screenshots are available for [A1](docs/screenshots/assignment-1/), [A2](docs/screenshots/assignment-2/), [A3](docs/screenshots/assignment-3/), and [A4](docs/screenshots/assignment-4/).
