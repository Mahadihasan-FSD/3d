export interface ChapterData {
  id: string;
  number: string;
  navLabel: string;
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  italicLine2?: boolean;
  description: string;
  spec: string;
  scrollStop: number;
  fallbackImage: string;
  fallbackAlt: string;
}

export type MenuCategory = 'all' | 'espresso' | 'filter' | 'pastry';

export interface ShopItem {
  id: string;
  category: Exclude<MenuCategory, 'all'> | 'roastery';
  categoryLabel: string;
  meta: string;
  title: string;
  description: string;
  price: number;
  image: string;
  alt: string;
  options: string[];
  optionLabel: string;
}

export const CHAPTERS: ChapterData[] = [
  {
    id: 'origin',
    number: '01',
    navLabel: 'Origin',
    eyebrow: 'Chapter 01 — Origin',
    titleLine1: 'Bean to',
    titleLine2: 'perfect cup.',
    description:
      'Dark-roasted Arabica, taken through every ritual before it reaches you.',
    spec: '18.3 g Dose · Single-Origin Arabica · Slow Drum Roast',
    scrollStop: 0,
    fallbackImage: '/assets/aistudio/13643975_1796934049014669_d5674c61.jpg',
    fallbackAlt: 'Whole dark-roasted Arabica coffee beans suspended in warm studio light',
  },
  {
    id: 'grind',
    number: '02',
    navLabel: 'Grind',
    eyebrow: 'Chapter 02 — Grind',
    titleLine1: 'Ground',
    titleLine2: 'to order.',
    description: 'Each dose is milled fresh, falling straight into the basket.',
    spec: '280 μm Particle Target · Conical Steel Burrs · Zero Retention',
    scrollStop: 0.28,
    fallbackImage: '/assets/aistudio/977184646_1796934049769763_dbb0cd9f.jpg',
    fallbackAlt: 'Matte black and brushed steel espresso grinder with glass bean hopper',
  },
  {
    id: 'extraction',
    number: '03',
    navLabel: 'Extract',
    eyebrow: 'Chapter 03 — Extraction',
    titleLine1: 'Pressure,',
    titleLine2: 'then patience.',
    description:
      'Locked into the group head under nine bars of steady thermal pressure.',
    spec: '9.0 bar Pressure · 93.0 °C Boiler · 25 s Extraction',
    scrollStop: 0.52,
    fallbackImage: '/assets/aistudio/771509892_1796934050661153_3b4ddbd7.jpg',
    fallbackAlt: 'Brushed stainless steel dual-boiler espresso machine with pressure gauges',
  },
  {
    id: 'pour',
    number: '04',
    navLabel: 'Pour',
    eyebrow: 'Chapter 04 — Pour',
    titleLine1: 'Crema',
    titleLine2: 'first.',
    description: 'The espresso pulls in twin caramel ribbons and settles gold.',
    spec: '36.6 g Yield · Tiger-Striped Crema · 1:2 Brew Ratio',
    scrollStop: 0.7,
    fallbackImage: '/assets/aistudio/206122293_1796934052343724_5d5a2c61.jpg',
    fallbackAlt: 'Golden espresso stream pouring from portafilter into a matte black ceramic cup',
  },
  {
    id: 'serve',
    number: '05',
    navLabel: 'Serve',
    eyebrow: 'Chapter 05 — Serve',
    titleLine1: 'Ready',
    titleLine2: 'to drink.',
    italicLine2: true,
    description: 'Finished with hand-poured Rosetta latte art on dark marble.',
    spec: '68 °C Service Temp · Hand-Poured Rosetta · Stoneware Cup',
    scrollStop: 1,
    fallbackImage: '/assets/aistudio/511867853_1796934053375747_0562a04f.jpg',
    fallbackAlt: 'Steaming black ceramic espresso cup and saucer on dark stone table',
  },
];

export const MENU_CATEGORIES: { id: MenuCategory; label: string }[] = [
  { id: 'all', label: 'All Menu' },
  { id: 'espresso', label: 'Espresso Bar' },
  { id: 'filter', label: 'Cold & Filter' },
  { id: 'pastry', label: 'Bakery' },
];

export const MENU_ITEMS: ShopItem[] = [
  {
    id: 'double-espresso',
    category: 'espresso',
    categoryLabel: 'Espresso Bar',
    meta: '60 ml · 18.3 g Dose',
    title: 'Maison Double Espresso',
    description:
      'Syrupy caramelized pull with dark cacao body, toasted almond sweetness, and dense tiger-striped crema.',
    price: 4.5,
    image: '/assets/aistudio/206122293_1796934052343724_5d5a2c61.jpg',
    alt: 'Twin caramel espresso streams pouring into a matte black ceramic cup',
    optionLabel: 'Roast',
    options: ['House Arabica', 'Decaf Swiss Water'],
  },
  {
    id: 'rosetta-latte',
    category: 'espresso',
    categoryLabel: 'Espresso Bar',
    meta: '210 ml · Micro-Foam Milk',
    title: 'Velvet Rosetta Latte',
    description:
      'Double ristretto folded under steamed whole or oat milk, finished with a hand-poured Rosetta crown.',
    price: 6.0,
    image: '/src/assets/images/menu_rosetta_latte_1797011577021.jpg',
    alt: 'Matte black stoneware latte cup with crisp Rosetta milk art on dark slate',
    optionLabel: 'Milk',
    options: ['Whole Milk', 'Oat Milk', 'Almond Milk'],
  },
  {
    id: 'noir-cortado',
    category: 'espresso',
    categoryLabel: 'Espresso Bar',
    meta: '120 ml · 1:1 Espresso & Milk',
    title: 'Obsidian Cortado',
    description:
      'Equal parts rich double espresso and silky warm milk in a pre-heated stoneware vessel for clean balance.',
    price: 5.25,
    image: '/assets/aistudio/511867853_1796934053375747_0562a04f.jpg',
    alt: 'Steaming dark stoneware cup and saucer on dark stone table',
    optionLabel: 'Milk',
    options: ['Whole Milk', 'Oat Milk'],
  },
  {
    id: 'smoked-cold-brew',
    category: 'filter',
    categoryLabel: 'Cold & Filter',
    meta: '280 ml · 18 hr Slow Steep',
    title: 'Smoked Cold Brew',
    description:
      'Coarse-ground Guji beans cold-steeped for eighteen hours and poured over a single hand-carved crystal ice sphere.',
    price: 5.75,
    image: '/src/assets/images/menu_iced_cold_brew_1797011578429.jpg',
    alt: 'Crystal rocks glass with dark cold brew coffee over a clear ice sphere',
    optionLabel: 'Finish',
    options: ['Served Black', 'Sweet Cream Cap'],
  },
  {
    id: 'v60-pourover',
    category: 'filter',
    categoryLabel: 'Cold & Filter',
    meta: '300 ml · Hand-Poured Carafe',
    title: 'Single-Origin V60',
    description:
      'Brewed tableside in matte ceramic dripper to highlight bergamot blossom, stone fruit, and clean tea-like clarity.',
    price: 6.5,
    image: '/src/assets/images/menu_pourover_carafe_1797011577504.jpg',
    alt: 'Matte black ceramic V60 dripper over smoked glass server filled with amber coffee',
    optionLabel: 'Origin',
    options: ['Ethiopia Guji', 'Colombia Pink Bourbon'],
  },
  {
    id: 'cacao-croissant',
    category: 'pastry',
    categoryLabel: 'Bakery',
    meta: 'Fresh Morning Bake · Laminated',
    title: 'Espresso Cacao Croissant',
    description:
      'Twenty-seven honeycomb cultured-butter layers finished with a fine dusting of single-origin dark cacao and espresso sugar.',
    price: 5.0,
    image: '/src/assets/images/menu_dark_croissant_1797011579516.jpg',
    alt: 'Flaky caramelized butter croissant dusted with dark espresso cacao on black plate',
    optionLabel: 'Preparation',
    options: ['Oven Warmed', 'Room Temperature'],
  },
];

export const ROASTERY_GOODS: ShopItem[] = [
  {
    id: 'house-reserve-bag',
    category: 'roastery',
    categoryLabel: 'Whole Bean',
    meta: '250 g · Roasted Weekly',
    title: 'Noir House Reserve',
    description:
      'Our signature slow drum-roasted Arabica blend tuned for syrupy 9-bar espresso and velvety milk drinks at home.',
    price: 19.0,
    image: '/assets/aistudio/13643975_1796934049014669_d5674c61.jpg',
    alt: 'Dark-roasted single-origin Arabica coffee beans in warm studio light',
    optionLabel: 'Grind',
    options: ['Whole Bean', 'Espresso Fine', 'Pour-Over Medium'],
  },
  {
    id: 'obsidian-cup-set',
    category: 'roastery',
    categoryLabel: 'Stoneware',
    meta: '90 ml Cup + Matching Saucer',
    title: 'Obsidian Espresso Vessel',
    description:
      'Heavy-walled matte stoneware engineered with a parabolic base to retain thermal stability and cushion crema.',
    price: 34.0,
    image: '/assets/aistudio/884341289_1796934051462149_152ec6f7.jpg',
    alt: 'Matte black ceramic espresso cup and matching saucer on slate',
    optionLabel: 'Glaze',
    options: ['Matte Obsidian', 'Satin Charcoal'],
  },
  {
    id: 'barista-kit',
    category: 'roastery',
    categoryLabel: 'Roastery Set',
    meta: '250 g Reserve + Stoneware Cup',
    title: 'The Morning Ritual Set',
    description:
      'Paired house reserve beans milled to your brewing method alongside one numbered Maison Noir espresso cup.',
    price: 48.0,
    image: '/assets/aistudio/977184646_1796934049769763_dbb0cd9f.jpg',
    alt: 'Commercial matte black and brushed stainless espresso grinder on studio counter',
    optionLabel: 'Grind',
    options: ['Whole Bean', 'Espresso Fine', 'Pour-Over Medium'],
  },
];

export const CAFE_INFO = {
  addressLine1: '428 Mercer Street, SoHo',
  addressLine2: 'New York, NY 10013',
  hoursWeekday: 'Mon – Fri · 07:00 – 19:00',
  hoursWeekend: 'Sat – Sun · 08:00 – 20:00',
  phone: '+1 (212) 555-0148',
  email: 'hello@maisonnoir.coffee',
};
