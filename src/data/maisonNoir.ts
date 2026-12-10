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

export interface ElementItem {
  id: string;
  index: string;
  chapter: string;
  title: string;
  subtitle: string;
  description: string;
  metric: string;
  image: string;
  alt: string;
  featured?: boolean;
}

export interface BrewProfile {
  id: string;
  name: string;
  ratio: string;
  dose: string;
  yieldWeight: string;
  pressure: string;
  temperature: string;
  timeWindow: string;
  notes: string;
  tasting: {
    body: string;
    acidity: string;
    crema: string;
    finish: string;
  };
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
    spec: '18.5 g Dose · Single-Origin Arabica · Slow Drum Roast',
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
    scrollStop: 0.29,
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
    scrollStop: 0.54,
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
    description: 'The espresso falls in one thin caramel stream and settles gold.',
    spec: '36.0 g Yield · Tiger-Striped Crema · 1:2 Brew Ratio',
    scrollStop: 0.71,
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
    description: 'Finished with hand-poured latte art and still gently steaming.',
    spec: '68 °C Service Temp · Hand-Poured Rosetta · Stoneware Cup',
    scrollStop: 1,
    fallbackImage: '/assets/aistudio/511867853_1796934053375747_0562a04f.jpg',
    fallbackAlt: 'Steaming black ceramic espresso cup and saucer on dark stone table',
  },
];

export const ELEMENTS: ElementItem[] = [
  {
    id: 'beans',
    index: '01',
    chapter: 'Origin',
    title: 'Single-Origin Arabica',
    subtitle: 'High-altitude dark roast',
    description:
      'Whole beans selected for dense cellular structure and natural cocoa oils, roasted slowly to preserve caramelized sweetness without bitterness.',
    metric: '1,950 m Elevation · Dark City+ Roast',
    image: '/assets/aistudio/13643975_1796934049014669_d5674c61.jpg',
    alt: 'Macro view of dark-roasted coffee beans floating against a deep obsidian backdrop',
    featured: true,
  },
  {
    id: 'grinder',
    index: '02',
    chapter: 'Grind',
    title: 'Precision Burr Mill',
    subtitle: 'Stepless micro-adjustment',
    description:
      'Low-RPM hardened steel burrs shear each bean into uniform micro-particles seconds before tamping, keeping volatile aromatics intact.',
    metric: '280 μm Grind · 18.5 g Single Dose',
    image: '/assets/aistudio/977184646_1796934049769763_dbb0cd9f.jpg',
    alt: 'Studio view of matte obsidian and stainless steel coffee grinder with smoked glass hopper',
  },
  {
    id: 'machine',
    index: '03',
    chapter: 'Extraction',
    title: 'Dual-Boiler Group',
    subtitle: 'PID thermal architecture',
    description:
      'Saturated brass group head and twin pressure gauges hold water at exact temperature and nine bars of steady hydraulic force.',
    metric: '9.0 bar · 93.0 °C Thermal Lock',
    image: '/assets/aistudio/771509892_1796934050661153_3b4ddbd7.jpg',
    alt: 'Commercial brushed steel and matte black espresso machine with dual pressure gauges',
  },
  {
    id: 'vessel',
    index: '04',
    chapter: 'Vessel',
    title: 'Obsidian Stoneware',
    subtitle: 'Pre-warmed thick wall',
    description:
      'Hand-finished matte black ceramic engineered with a parabolic interior base that cushions the espresso stream and preserves crema structure.',
    metric: '65 °C Pre-Warmed · 90 ml Capacity',
    image: '/assets/aistudio/884341289_1796934051462149_152ec6f7.jpg',
    alt: 'Matte black ceramic espresso cup resting on matching stoneware saucer',
  },
  {
    id: 'pour',
    index: '05',
    chapter: 'Pour',
    title: 'The Golden Stream',
    subtitle: 'Emulsified crema flow',
    description:
      'First drops coalesce into a syrupy hazelnut ribbon, layering micro-foam oils cleanly across the dark espresso heart.',
    metric: '25 s Pull · 36.0 g Yield',
    image: '/assets/aistudio/206122293_1796934052343724_5d5a2c61.jpg',
    alt: 'Espresso extracting in a single rich golden stream into a matte black cup',
    featured: true,
  },
  {
    id: 'serve',
    index: '06',
    chapter: 'Serve',
    title: 'The Final Serve',
    subtitle: 'Steaming at the table',
    description:
      'Presented moments after extraction finishes, while delicate aromatics lift off the warm amber crema surface.',
    metric: '68 °C Cup Temp · Immediate Service',
    image: '/assets/aistudio/511867853_1796934053375747_0562a04f.jpg',
    alt: 'Finished espresso cup with rich golden crema and rising steam on dark slate',
  },
];

export const BREW_PROFILES: BrewProfile[] = [
  {
    id: 'ristretto',
    name: 'Noir Ristretto',
    ratio: '1 : 1.5',
    dose: '19.0 g',
    yieldWeight: '28.5 g',
    pressure: '8.8 bar',
    temperature: '92.5 °C',
    timeWindow: '27 s',
    notes:
      'Concentrated and velvety, emphasizing bittersweet cacao, roasted hazelnut, and a lingering spiced finish.',
    tasting: {
      body: 'Syrupy & Dense',
      acidity: 'Low, Molasses',
      crema: 'Deep Mahogany',
      finish: 'Dark Chocolate',
    },
  },
  {
    id: 'maison',
    name: 'Maison Espresso',
    ratio: '1 : 2.0',
    dose: '18.5 g',
    yieldWeight: '36.0 g',
    pressure: '9.0 bar',
    temperature: '93.0 °C',
    timeWindow: '25 s',
    notes:
      'Our signature house calibration balancing caramelized cane sugar, toasted almond, and bright bergamot clarity.',
    tasting: {
      body: 'Silky & Balanced',
      acidity: 'Crisp Citrus',
      crema: 'Tiger-Striped Gold',
      finish: 'Toasted Almond',
    },
  },
  {
    id: 'lungo',
    name: 'Velvet Lungo',
    ratio: '1 : 2.6',
    dose: '18.0 g',
    yieldWeight: '46.5 g',
    pressure: '8.5 bar',
    temperature: '93.5 °C',
    timeWindow: '31 s',
    notes:
      'Extended aromatic pull opening up cedarwood, burnt caramel, and delicate stone-fruit sweetness.',
    tasting: {
      body: 'Clean & Tea-Like',
      acidity: 'Warm Stone Fruit',
      crema: 'Fine Amber Lace',
      finish: 'Burnt Caramel',
    },
  },
];
