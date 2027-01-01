-- A7 batch. In Table Editor, add Lab Supplies separately as described in README.md.
-- The two inserts below also work before the manual step. Never supply identity IDs.
-- All placehold.co images are temporary PNG placeholders.
begin;

insert into public.category (name, image) values
  ('Lecture Stationery', 'https://raw.githubusercontent.com/Kartik-Pettugani/React_Native/assignment-6/campus-app/assets/categories/lecture-notes.jpg'),
  ('Study Break Snacks', 'https://raw.githubusercontent.com/Kartik-Pettugani/React_Native/assignment-6/campus-app/assets/categories/study-snacks.jpg'),
  ('Refill Bottles', 'https://raw.githubusercontent.com/Kartik-Pettugani/React_Native/assignment-6/campus-app/assets/categories/refill-bottles.jpg'),
  ('Hostel Room Essentials', 'https://raw.githubusercontent.com/Kartik-Pettugani/React_Native/assignment-6/campus-app/assets/categories/hostel-room.jpg'),
  ('Study Gear', 'https://placehold.co/600x600/F5F1E7/173D32.png?text=Study+Gear')
on conflict (name) do nothing;

-- Use the stored category IDs. Skip existing products so a rerun preserves edits.
insert into public.products (category_id, name, quantity, price, image)
select c.id, item.name, item.quantity, item.price, item.image
from (values
  ('Lecture Stationery', 'Ruled Spiral Notebook', 'A5 · 160 pages', 85,
   'https://raw.githubusercontent.com/Kartik-Pettugani/React_Native/assignment-6/campus-app/assets/products/spiral-notebook.jpg'),
  ('Lecture Stationery', 'Black Gel Pens', 'Pack of 3', 45,
   'https://raw.githubusercontent.com/Kartik-Pettugani/React_Native/assignment-6/campus-app/assets/products/gel-pens.jpg'),
  ('Lecture Stationery', 'Mechanical Pencil Set', '2 pencils · 0.5 mm', 65,
   'https://placehold.co/600x600/F5F1E7/173D32.png?text=Mechanical+Pencils'),
  ('Lecture Stationery', 'Pastel Highlighters', 'Pack of 4', 99,
   'https://placehold.co/600x600/F5F1E7/173D32.png?text=Pastel+Highlighters'),
  ('Lecture Stationery', 'Lab Record Book', 'A4 · 100 sheets', 100,
   'https://placehold.co/600x600/F5F1E7/173D32.png?text=Lab+Record+Book'),
  ('Study Break Snacks', 'Masala Roasted Chana', '80 g pouch', 30,
   'https://raw.githubusercontent.com/Kartik-Pettugani/React_Native/assignment-6/campus-app/assets/products/roasted-chana.jpg'),
  ('Study Break Snacks', 'Oat Cookies', 'Pack of 2', 35,
   'https://placehold.co/600x600/F5F1E7/173D32.png?text=Oat+Cookies'),
  ('Study Break Snacks', 'Peanut Chikki', '2 bars · 25 g each', 25,
   'https://placehold.co/600x600/F5F1E7/173D32.png?text=Peanut+Chikki'),
  ('Refill Bottles', 'Insulated Steel Flask', '500 ml', 349,
   'https://raw.githubusercontent.com/Kartik-Pettugani/React_Native/assignment-6/campus-app/assets/products/steel-flask.jpg'),
  ('Refill Bottles', 'Flip-Top Sports Bottle', '750 ml', 149,
   'https://raw.githubusercontent.com/Kartik-Pettugani/React_Native/assignment-6/campus-app/assets/products/sports-bottle.jpg'),
  ('Hostel Room Essentials', 'Adjustable Study Lamp', '1 lamp', 499,
   'https://raw.githubusercontent.com/Kartik-Pettugani/React_Native/assignment-6/campus-app/assets/products/desk-lamp.jpg'),
  ('Hostel Room Essentials', 'Canvas Desk Organiser', '1 basket · 3 compartments', 159,
   'https://raw.githubusercontent.com/Kartik-Pettugani/React_Native/assignment-6/campus-app/assets/products/desk-organiser.jpg'),
  ('Study Gear', 'Revision Flashcards', '50 ruled cards', 55,
   'https://placehold.co/600x600/F5F1E7/173D32.png?text=Revision+Flashcards'),
  ('Study Gear', 'Foldable Book Stand', '1 stand · 6 angles', 249,
   'https://placehold.co/600x600/F5F1E7/173D32.png?text=Book+Stand'),
  ('Study Gear', 'Exam Clipboard', '1 A4 board', 75,
   'https://placehold.co/600x600/F5F1E7/173D32.png?text=Exam+Clipboard')
) as item(category_name, name, quantity, price, image)
join public.category c on c.name = item.category_name
where not exists (
  select 1 from public.products p
  where p.category_id = c.id and p.name = item.name
)
returning id, category_id, name;

commit;
