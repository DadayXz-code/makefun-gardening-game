// EMBERGARDEN — Kebun Empat Musim: every constant that tunes the garden.
// One file, one job: the numbers behind crops, seasons, beds and the day loop.
export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const GRID = { cols: 5, rows: 4, x: 236, y: 112, cell: 138, gap: 12, plot: 126 };
export const DAYS_PER_SEASON = 5;
export const SEASON_COUNT = 4;
export const START_COINS = 40;
export const WATER_PER_DAY = 50;
export const SUMMER_DRY = 80;
export const GROWTH_PER_DAY = 34;
export const PEST_DAMAGE = 15;
export const PEST_SCORE = 5;

/** The four crops. cost is coins per seed, days is watered days to ripen, sell is base coins. */
export const CROPS = {
  carrot: {
    id: 'carrot', name: 'Wortel', key: '1', cost: 5, days: 2, sell: 12,
    color: '#e8702a', leaf: '#3f9e4d', blurb: 'Cepat panen, murah meriah.',
  },
  tomato: {
    id: 'tomato', name: 'Tomat', key: '2', cost: 10, days: 3, sell: 26,
    color: '#d93a2b', leaf: '#2f7d3a', blurb: 'Buah merah, panen lumayan.',
  },
  sunflower: {
    id: 'sunflower', name: 'Bunga Matahari', key: '3', cost: 8, days: 3, sell: 20,
    color: '#f2b705', leaf: '#4c8a3f', blurb: 'Suka panas, mekar di musim panas.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Labu', key: '4', cost: 18, days: 4, sell: 48,
    color: '#ef7d1a', leaf: '#3c7a34', blurb: 'Lambat tapi mahal, raja musim gugur.',
  },
};
export const CROP_ORDER = ['carrot', 'tomato', 'sunflower', 'pumpkin'];

/** The four seasons. bonus multiplies the sell price of its favourite crop. */
export const SEASONS = [
  {
    id: 'spring', name: 'Semi', color: '#7ec850', sky: ['#bfe8ff', '#e8f7d9'],
    rain: 0.3, growth: 1.0, favourite: 'carrot', bonus: 1.5,
    quota: 4, motto: 'Hujan ringan, tanah lembut.',
  },
  {
    id: 'summer', name: 'Panas', color: '#f2a007', sky: ['#ffe9a8', '#fff3c4'],
    rain: 0.05, growth: 1.25, favourite: 'sunflower', bonus: 1.5,
    quota: 6, motto: 'Matahari terik — siram dua kali!',
  },
  {
    id: 'autumn', name: 'Gugur', color: '#d2691e', sky: ['#ffd9a0', '#f7e3c2'],
    rain: 0.4, growth: 1.0, favourite: 'pumpkin', bonus: 2.0,
    quota: 8, motto: 'Daun jatuh, labu membesar.',
  },
  {
    id: 'winter', name: 'Dingin', color: '#7fb2d9', sky: ['#dfeef7', '#f2f7fb'],
    rain: 0.1, growth: 0.5, favourite: 'tomato', bonus: 1.5,
    quota: 6, motto: 'Tanah beku — tumbuh pelan-pelan.',
  },
];

export const SCREENS = { TITLE: 'title', PLAY: 'play', PAUSE: 'pause', END: 'end' };
export const TOOLS = { SEED: 'seed', WATER: 'water' };
export const QUOTA_BONUS = 30;
export const SEASON_CLEAR_BONUS = 20;
