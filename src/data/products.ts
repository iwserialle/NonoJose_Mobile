// Sample product list for building screens before the server exists.
// Names and ingredients come from nonojose.com; price from the Nov 17 meeting.
// Text in [brackets] still needs the kitchen's real list.
import type { ImageSourcePropType } from 'react-native';

export type Category = 'savory' | 'veggie' | 'sweet' | 'sauce';

export type Product = {
  id: string;
  name: string;
  nameEs?: string;
  category: Category;
  kind: 'empanada' | 'sauce';
  ingredients: string;
  allergens?: string;
  priceCents: number;
  /** Counts toward the 100 minimum. Chimichurri does not (still to confirm). */
  countsTowardMinimum: boolean;
  photo?: ImageSourcePropType;
};

const beef = require('../../assets/photos/beef.jpg');
const chimi = require('../../assets/photos/chimichurri.jpg');

type EmpInput = Pick<
  Product,
  'id' | 'name' | 'nameEs' | 'category' | 'ingredients' | 'allergens' | 'photo'
>;
const emp = (p: EmpInput): Product => ({
  ...p,
  kind: 'empanada',
  priceCents: 200,
  countsTowardMinimum: true,
});

const TBD = '[Ingredients to confirm with the kitchen]';

export const PRODUCTS: Product[] = [
  emp({
    id: 'emp-beef',
    name: 'Beef',
    nameEs: 'Carne',
    category: 'savory',
    ingredients: 'Shredded beef, onions, red bell peppers.',
    photo: beef,
  }),
  emp({
    id: 'emp-chicken',
    name: 'Chicken',
    nameEs: 'Pollo',
    category: 'savory',
    ingredients: 'Chicken breast, onions, red bell peppers.',
  }),
  emp({
    id: 'emp-ham-cheese',
    name: 'Ham & cheese',
    nameEs: 'Jamón y queso',
    category: 'savory',
    ingredients: 'Cooked ham, mozzarella, smoked gouda.',
  }),
  emp({
    id: 'emp-spinach',
    name: 'Spinach & mozzarella',
    nameEs: 'Espinaca y muzzarella',
    category: 'veggie',
    ingredients: 'Spinach, mozzarella, onions, red bell peppers.',
  }),
  emp({
    id: 'emp-mushroom',
    name: 'Mushroom',
    category: 'veggie',
    ingredients: 'Mushrooms, caramelized onions.',
  }),
  emp({
    id: 'emp-mushroom-blue',
    name: 'Mushroom & blue cheese',
    category: 'veggie',
    ingredients: 'Mushrooms, caramelized onions, blue cheese, mozzarella.',
  }),
  emp({
    id: 'emp-humita',
    name: 'Sweet creamy corn',
    nameEs: 'Humita',
    category: 'veggie',
    ingredients: 'Sweet corn, creamy white sauce, vegan cheese, onions, red bell peppers.',
  }),
  emp({
    id: 'emp-caprese',
    name: 'Caprese',
    category: 'veggie',
    ingredients: 'Tomatoes, mozzarella, basil.',
  }),
  emp({
    id: 'emp-fugazzetta',
    name: 'Double cheese & onion',
    nameEs: 'Fugazzetta',
    category: 'veggie',
    ingredients: 'Provolone, mozzarella, onions.',
  }),
  emp({
    id: 'emp-egg-bacon-cheese',
    name: 'Egg, bacon & cheese',
    category: 'savory',
    ingredients: 'Scrambled egg, bacon, mozzarella, peppers.',
    allergens: 'Eggs, milk, wheat',
  }),
  emp({ id: 'emp-apple-pie', name: 'Apple pie', category: 'sweet', ingredients: TBD }),
  emp({ id: 'emp-sweet-peach', name: 'Sweet peach', category: 'sweet', ingredients: TBD }),
  emp({
    id: 'emp-blueberry-cheese',
    name: 'Blueberry cheese',
    category: 'sweet',
    ingredients: TBD,
  }),
  {
    id: 'sauce-chimichurri-8oz',
    name: 'Chimichurri',
    nameEs: '8 oz jar',
    category: 'sauce',
    kind: 'sauce',
    ingredients: 'House chimichurri argentino. [Full list to confirm]',
    // Wholesale price not set yet: a placeholder so totals work on sample data.
    priceCents: 600,
    countsTowardMinimum: false,
    photo: chimi,
  },
];

/** Tray of baked empanadas, used on the Home favorites card. */
export const TRAY_PHOTO = require('../../assets/photos/tray.jpg');
export const BEEF_PHOTO = beef;
export const CHIMICHURRI_PHOTO = chimi;

export const productById = (id: string) => PRODUCTS.find((p) => p.id === id);
