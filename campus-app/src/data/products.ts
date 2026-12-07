import type { ImageSourcePropType } from 'react-native';

export type Product = {
  id: string;
  categoryId: string;
  name: string;
  price: number;
  quantity: string;
  image: string;
};

export const productImages: Record<string, ImageSourcePropType> = {
  'spiral-notebook.jpg': require('../../assets/products/spiral-notebook.jpg'),
  'gel-pens.jpg': require('../../assets/products/gel-pens.jpg'),
  'roasted-chana.jpg': require('../../assets/products/roasted-chana.jpg'),
  'oat-cookies.jpg': require('../../assets/products/oat-cookies.jpg'),
  'steel-flask.jpg': require('../../assets/products/steel-flask.jpg'),
  'sports-bottle.jpg': require('../../assets/products/sports-bottle.jpg'),
  'desk-lamp.jpg': require('../../assets/products/desk-lamp.jpg'),
  'desk-organiser.jpg': require('../../assets/products/desk-organiser.jpg'),
};

export const products: Product[] = [
  {
    id: 'spiral-notebook', categoryId: 'stationery', name: 'Ruled Spiral Notebook',
    price: 85, quantity: 'A5 · 160 pages', image: 'spiral-notebook.jpg',
  },
  {
    id: 'gel-pens', categoryId: 'stationery', name: 'Black Gel Pens',
    price: 45, quantity: 'Pack of 3', image: 'gel-pens.jpg',
  },
  {
    id: 'roasted-chana', categoryId: 'snacks', name: 'Masala Roasted Chana',
    price: 30, quantity: '80 g pouch', image: 'roasted-chana.jpg',
  },
  {
    id: 'oat-cookies', categoryId: 'snacks', name: 'Oat Cookies',
    price: 35, quantity: 'Pack of 2', image: 'oat-cookies.jpg',
  },
  {
    id: 'steel-flask', categoryId: 'bottles', name: 'Insulated Steel Flask',
    price: 349, quantity: '500 ml', image: 'steel-flask.jpg',
  },
  {
    id: 'sports-bottle', categoryId: 'bottles', name: 'Flip-Top Sports Bottle',
    price: 149, quantity: '750 ml', image: 'sports-bottle.jpg',
  },
  {
    id: 'desk-lamp', categoryId: 'room', name: 'Adjustable Study Lamp',
    price: 499, quantity: '1 lamp', image: 'desk-lamp.jpg',
  },
  {
    id: 'desk-organiser', categoryId: 'room', name: 'Canvas Desk Organiser',
    price: 159, quantity: '1 basket · 3 compartments', image: 'desk-organiser.jpg',
  },
];
