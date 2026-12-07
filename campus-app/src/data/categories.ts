import type { ImageSourcePropType } from 'react-native';

export type Category = {
  id: string;
  name: string;
  image: string;
};

// Metro needs literal paths to include local images in the app bundle.
export const categoryImages: Record<string, ImageSourcePropType> = {
  'lecture-notes.jpg': require('../../assets/categories/lecture-notes.jpg'),
  'study-snacks.jpg': require('../../assets/categories/study-snacks.jpg'),
  'refill-bottles.jpg': require('../../assets/categories/refill-bottles.jpg'),
  'hostel-room.jpg': require('../../assets/categories/hostel-room.jpg'),
};

export const categories: Category[] = [
  { id: 'stationery', name: 'Lecture Stationery', image: 'lecture-notes.jpg' },
  { id: 'snacks', name: 'Study Break Snacks', image: 'study-snacks.jpg' },
  { id: 'bottles', name: 'Refill Bottles', image: 'refill-bottles.jpg' },
  { id: 'room', name: 'Hostel Room Essentials', image: 'hostel-room.jpg' },
];
