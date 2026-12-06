// Every tuning number, colour and piece of fixed geometry in one place. The playfield is a
// fixed 1280x720 logical area; the renderer scales it to the window, so no rule below depends
// on the screen size. The scene is one night-market lane in Yogyakarta at dusk.

export const FIELD = { width: 1280, height: 720, groundY: 560 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Title shown on the title screen and in the browser tab. */
export const TITLE = 'The Last Lantern of Pasar Malam';
export const SUBTITLE = '3 stalls · 5 hotspots · 1 stolen light';

export const PALETTE = {
  backdrop: '#0d0a1f',
  skyTop: '#1b1440',
  skyMid: '#3a2560',
  skyLow: '#7a3f6e',
  ground: '#241a33',
  groundLine: '#3a2c52',
  moon: '#f6e7c1',
  star: '#fff7d6',
  stallRed: '#b03a3a',
  stallCream: '#f2d8a7',
  stallTeal: '#2e7f7a',
  stallGold: '#e8a94c',
  wood: '#6b4a2f',
  woodDark: '#4a2f1d',
  cloth: '#8e2f4f',
  text: '#f7efdd',
  muted: '#c9b8a3',
  panel: '#171029',
  panelEdge: '#e8a94c',
  dialogueName: '#ffd98a',
  hotspotGlow: '#ffd98a',
  inventorySlot: '#2a1f45',
  inventoryEdge: '#5a4a7a',
  firefly: '#ffe98a',
  lanternGlow: '#ffb347',
  raraDress: '#c94f6d',
  raraSkin: '#e8b98a',
  darnoShirt: '#3f6d8e',
  darnoSkin: '#c98f5f',
  cat: '#3a3348',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fewest-clicks) win is kept between visits (this browser only). */
export const BEST_KEY = 'last-lantern-pasar-malam.best-clicks';

/** The three clues the player can find; the win needs all three. */
export const CLUES = [
  { id: 'darno-story', label: "Darno's story" },
  { id: 'torn-ticket', label: 'Torn ticket' },
  { id: 'lantern-note', label: "Lantern's note" },
];

/** Inventory items, in the order their slots appear in the strip. */
export const ITEMS = {
  brassKey: { id: 'brassKey', name: 'Brass Key', short: 'Key' },
  fireflyJar: { id: 'fireflyJar', name: 'Firefly Jar', short: 'Jar' },
};

/**
 * Hotspots in the scene, in Tab order. x/y/w/h are logical playfield pixels; the top of the
 * scene is the sky, the stalls sit on the ground line, and the dialogue box and inventory
 * strip live below y 560, so every hotspot fits above them.
 */
export const HOTSPOTS = [
  {
    id: 'darno',
    label: 'Talk to Pak Darno',
    short: 'Pak Darno',
    x: 148, y: 330, w: 132, h: 230,
    kind: 'talk',
  },
  {
    id: 'mat',
    label: 'Lift the woven mat',
    short: 'Woven mat',
    x: 520, y: 520, w: 150, h: 40,
    kind: 'take',
  },
  {
    id: 'chest',
    label: 'Open the lantern chest',
    short: 'Lantern chest',
    x: 610, y: 400, w: 150, h: 160,
    kind: 'use',
  },
  {
    id: 'jar',
    label: 'Take the firefly jar',
    short: 'Firefly jar',
    x: 1000, y: 420, w: 110, h: 140,
    kind: 'take',
  },
  {
    id: 'cat',
    label: 'Pet the sleeping cat',
    short: 'Sleeping cat',
    x: 1150, y: 500, w: 100, h: 60,
    kind: 'examine',
  },
];

/** The great lantern hangs above the middle stall; lighting it wins the game. */
export const GREAT_LANTERN = { x: 640, y: 150, r: 54 };

/** Fireflies drift inside this box; their rest positions come from the seeded RNG. */
export const FIREFLY_BOX = { x: 60, y: 80, w: 1160, h: 380, count: 26 };
