# A8 · Guest catalogue requests

The [Postman collection](assignment-8.postman_collection.json) sends a publishable key in the `apikey` header. The key is omitted here. Paths below are relative to the project's `/rest/v1/` endpoint.

## Hosted database results

The two roles were checked separately with `SET LOCAL ROLE` in PostgreSQL. Both returned six categories and 15 products. Each table has RLS enabled and one read policy. Neither role had write privileges.

The guest SQL update targeted Oat Cookies, ID 7, at its existing price of ₹35. PostgreSQL returned `42501: permission denied for table products`. A separate read confirmed ₹35, and a comparison of all 15 products found no price changes.

## Request and response checks

The collection resolves the IDs and price from the first two responses. These examples use the values from the development project.

| Request | Expected HTTP result | Response check |
| --- | --- | --- |
| `GET category?select=*&order=id.asc` | 200 | 6 rows including Lab Supplies. Study Break Snacks has ID 4. |
| `GET products?select=*&order=id.asc` | 200 | 15 rows. Oat Cookies has ID 7 and price 35. |
| `GET products?select=id,name,category_id,price&category_id=eq.4&order=name.asc` | 200 | Masala Roasted Chana, Oat Cookies and Peanut Chikki, all in category 4 |
| `GET products?select=id,name,price&price=lt.100&order=price.asc,name.asc` | 200 | 9 prices in order, 25, 30, 35, 45, 55, 65, 75, 85, 99 |
| `PATCH products?id=eq.7&price=eq.35` with body `{"price":35}` | 401 or 403 | Permission error with code `42501`. A missing or invalid API key does not pass. |
| `GET products?select=id,name,price&id=eq.7` | 200 | One row, `{"id":7,"name":"Oat Cookies","price":35}` |

## Postman run

All 11 assertions passed against the live Supabase Data API in Postman Newman. The publishable key and headers are omitted.

| Request | HTTP | Observed response |
| --- | --- | --- |
| 1 · GET | 200 | 6 categories |
| 2 · GET | 200 | 15 products |
| 3 · GET | 200 | 3 snacks in category 4 |
| 4 · GET | 200 | 25, 30, 35, 45, 55, 65, 75, 85, 99 in ascending order |
| 5 · PATCH | 401 | Permission denied, PostgreSQL code 42501 |
| 6 · GET | 200 | Oat Cookies ID 7 unchanged at INR 35 |
