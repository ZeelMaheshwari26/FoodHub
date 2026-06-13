export interface Dish {
  id: string;
  name: string;
  price: number;
  image: string;
  category: 'Appetizer' | 'Main Course' | 'Dessert';
  isVegetarian: boolean;
  description: string;
}

export type Page = 'home' | 'menu' | 'about' | 'contact' | 'order';
