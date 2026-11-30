// The wholesale sales deck, from the approved deck (11 slides). Bracketed text
// is still to be filled in by Nono José, same as in the deck itself.

export type DeckItem = { label?: string; title: string; body?: string };

export type DeckSlide = {
  id: string;
  /** Short name shown under the preview, e.g. "Cover". */
  name: string;
  eyebrow: string;
  heading: string;
  intro?: string;
  items?: DeckItem[];
  note?: string;
  photo?: 'tray' | 'beef' | 'chimichurri';
};

export const DECK_SLIDES: DeckSlide[] = [
  {
    id: 'cover',
    name: 'Cover',
    eyebrow: 'Wholesale partner program',
    heading: 'Authentic Argentine flavors.',
    intro:
      'Authentic Argentinian empanadas from a family recipe, ready for your café, coffee shop or store.',
    note: 'El Cajon, California · nonojose.com',
    photo: 'tray',
  },
  {
    id: 'story',
    name: 'Our story',
    eyebrow: 'Our story',
    heading: 'A grandfather’s recipe, shared with your customers',
    intro:
      'Nono José started with José Cuberli. Born in Italy, he moved to Argentina at age 10 and learned to make empanadas there. His grandson Nelson founded Nono José as a tribute to him, sharing the family recipes from El Cajon.',
    items: [
      { title: '4.8 ★', body: 'Google rating from our customers' },
      { title: 'Top Rated', body: 'Restaurant 2026' },
    ],
    note: '“At Nono José, we believe that food tells a story.”',
  },
  {
    id: 'why',
    name: 'Why empanadas',
    eyebrow: 'Why Nono José',
    heading: 'Why empanadas work in your shop',
    items: [
      {
        label: 'All day',
        title: 'Breakfast to dessert',
        body: 'Savory, vegetarian, breakfast and sweet flavors cover every part of your day.',
      },
      {
        label: 'Easy to serve',
        title: 'No prep line',
        body: 'Heat and serve. A handheld item that pairs with coffee and travels well.',
      },
      {
        label: 'Stands out',
        title: 'Something new',
        body: 'Authentic Argentinian empanadas your customers won’t find at the chain down the street.',
      },
      {
        label: 'Margin',
        title: '$2 each',
        body: 'Your cost is $2 per empanada. Suggested menu price: [$6].',
      },
    ],
  },
  {
    id: 'terms',
    name: 'Terms',
    eyebrow: 'Wholesale terms',
    heading: 'Simple terms, one price',
    items: [
      { title: '$2', label: 'Per empanada', body: 'One wholesale price across every flavor.' },
      { title: '100', label: 'Minimum order', body: 'Mix and match any flavors to reach 100.' },
      {
        title: '2 days',
        label: 'Lead time',
        body: 'Place your order at least 48 hours before you need it.',
      },
      {
        title: '1 app',
        label: 'Order and pay',
        body: 'Order, pay and schedule pickup or delivery in the Nono José app.',
      },
    ],
    note: 'Example: a minimum order of 100 empanadas is $200.',
  },
  {
    id: 'traditional',
    name: 'Traditional',
    eyebrow: 'The menu · Traditional',
    heading: 'Our traditional flavors',
    items: [
      {
        title: 'Beef',
        label: 'Carne tradicional',
        body: 'Shredded beef, onions, red bell peppers',
      },
      { title: 'Chicken', label: 'Pollo', body: 'Chicken breast, onions, red bell peppers' },
      {
        title: 'Ham & cheese',
        label: 'Jamón y queso',
        body: 'Cooked ham, mozzarella, smoked gouda',
      },
    ],
    photo: 'beef',
  },
  {
    id: 'veggie',
    name: 'Vegetarian',
    eyebrow: 'The menu · Vegetarian',
    heading: 'Vegetarian flavors',
    items: [
      { title: 'Spinach & mozzarella', body: 'Spinach, mozzarella, onions, red bell peppers' },
      { title: 'Mushroom', body: 'Mushrooms, caramelized onions' },
      {
        title: 'Mushroom & blue cheese',
        body: 'Mushrooms, caramelized onions, blue cheese, mozzarella',
      },
      {
        title: 'Sweet creamy corn',
        body: 'Humita: sweet corn, creamy white sauce, vegan cheese, onions, red bell peppers',
      },
      { title: 'Caprese', body: 'Tomatoes, mozzarella, basil' },
      { title: 'Double cheese & onion', body: 'Fugazzetta: provolone, mozzarella, onions' },
    ],
  },
  {
    id: 'more',
    name: 'Breakfast and sweet',
    eyebrow: 'The menu · Breakfast, sweet and sauce',
    heading: 'Breakfast, dessert and our chimichurri',
    items: [
      { label: 'Breakfast', title: 'Egg, bacon & cheese', body: '[Ingredients]' },
      { label: 'Sweet', title: 'Apple pie · Sweet peach · Blueberry cheese' },
      { label: 'Sauce', title: 'Chimichurri argentino', body: '8 oz jar. Wholesale price [$__]' },
    ],
    photo: 'chimichurri',
  },
  {
    id: 'ordering',
    name: 'How it works',
    eyebrow: 'How it works',
    heading: 'Everything happens in the Nono José app',
    items: [
      {
        label: '1',
        title: 'Get set up',
        body: 'Your rep signs you up in the app. Have your seller’s permit and the owner’s driver’s license ready.',
      },
      {
        label: '2',
        title: 'Place an order',
        body: 'Mix and match 100 or more, at least 2 days before you need them.',
      },
      {
        label: '3',
        title: 'Pay in the app',
        body: 'Pay by card when you order, or on delivery if your account is set up for it.',
      },
      {
        label: '4',
        title: 'Pick up or get delivery',
        body: 'Schedule a pickup, or choose delivery on the day your rep is in your area.',
      },
    ],
    note: 'Your store login also shows past orders and your upcoming order.',
  },
  {
    id: 'pickup',
    name: 'Pickup or delivery',
    eyebrow: 'How it works',
    heading: 'Pickup or delivery, your choice',
    items: [
      {
        label: 'Pickup',
        title: 'Schedule it in the app',
        body: 'Book your pickup at least 48 hours ahead. Parkway Plaza food court, 415 Fletcher Pkwy, El Cajon. Pickup hours: [Hours]',
      },
      {
        label: 'Delivery',
        title: 'On your rep’s route day',
        body: 'We bring your order on the day your sales rep is in your area. Delivery fee: [$__ or free over __]',
      },
    ],
  },
  {
    id: 'storage',
    name: 'Storing and serving',
    eyebrow: 'Handling',
    heading: 'Storing and serving',
    items: [
      {
        label: 'Store',
        title: 'Keep them cold',
        body: 'Frozen: [temp and shelf life]. Refrigerated: [temp and days]',
      },
      {
        label: 'Cook',
        title: 'Bake and serve',
        body: 'Oven: [__°F for __ minutes from frozen]. Hold or reheat: [guidance]',
      },
      {
        label: 'Serve',
        title: 'Finish with chimichurri',
        body: 'Serve warm with our chimichurri argentino on the side.',
      },
    ],
    note: 'Before your first order, you’ll sign a short customer agreement that covers storage, cooking and liability.',
  },
  {
    id: 'closing',
    name: 'Get started',
    eyebrow: 'Get started',
    heading: 'Let’s bring Nono José to your shop',
    intro: 'Scan to download the app, or let your rep sign you up today.',
    items: [{ title: '[QR code: download the Nono José app]' }],
    note: 'nonojose.com · Instagram @nonojoseempanadas',
  },
];
