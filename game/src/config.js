// Bagang of Two Lights — species, spots, gear and night phases.
// A dream-night: a Bugis-Makassar bagang (light-fishing platform, 1950s)
// remembered under a northern sky — aurora ahead, moon behind.

const VIEW = { w: 1280, h: 720, waterY: 392 };

const SPECIES = [
  { id: 'teri',   name: 'Teri Perak',      latin: 'silver anchovy',   color: '#cfd8e6', belly: '#f4f7fb', fin: '#8fa3bd', stripe: '#7fd4ff', size: 0.42, kg: [0.04, 0.18], price: 4,  fight: 0.35, rarity: 'common', depth: 0.25, spots: [0, 1], lure: 'bread',  note: 'The bagang lantern gathers them first.' },
  { id: 'selar',  name: 'Selar Kuning',    latin: 'yellowstripe scad', color: '#7fb069', belly: '#e9f2c9', fin: '#e0b458', stripe: '#ffd94d', size: 0.62, kg: [0.2, 0.9],   price: 9,  fight: 0.6,  rarity: 'common', depth: 0.4,  spots: [0, 1], lure: 'bread',  note: 'A yellow line, quick as a thrown knife.' },
  { id: 'kerong', name: 'Kerong-Kerong',   latin: 'crescent grunter',  color: '#b08968', belly: '#e6ccb2', fin: '#7f5539', stripe: '#3d2b1f', size: 0.78, kg: [0.5, 1.8],   price: 16, fight: 0.85, rarity: 'uncommon', depth: 0.62, spots: [0, 2], lure: 'shrimp', note: 'It grunts when the lantern dims.' },
  { id: 'cumi',   name: 'Cumi Lentera',    latin: 'lantern squid',     color: '#e5989b', belly: '#ffd6d8', fin: '#b56576', stripe: '#fff3b0', size: 0.7,  kg: [0.3, 1.2],   price: 22, fight: 0.75, rarity: 'uncommon', depth: 0.5,  spots: [1, 2], lure: 'shrimp', note: 'It carries its own small light, like you.' },
  { id: 'aurora', name: 'Aurora Trout',    latin: 'the dream fish',    color: '#2ec4b6', belly: '#d8fff7', fin: '#7b2ff7', stripe: '#a7ff83', size: 0.95, kg: [1.2, 4.2],   price: 48, fight: 1.25, rarity: 'rare', depth: 0.72, spots: [1, 2], lure: 'spoon',  note: 'Only when the sky is green and the lamp is low.' },
  { id: 'moon',   name: 'Moonback Kingfish', latin: 'king of two lights', color: '#4361ee', belly: '#e0e7ff', fin: '#f72585', stripe: '#ffe66d', size: 1.3, kg: [3.5, 9.5],   price: 120, fight: 1.7, rarity: 'legendary', depth: 0.85, spots: [2], lure: 'spoon', note: 'Aurora ahead. Moon behind. It swims between.' },
];

const SPOTS = [
  { name: 'Bagang Shallows', depth: '3–4 m', hint: 'Teri & selar crowd the lantern light.', tint: '#0b3b4f' },
  { name: 'Moon Channel',    depth: '9 m',   hint: 'The moon-road on the water. Squid rise here.', tint: '#0a2e52' },
  { name: 'Aurora Deep',     depth: '18 m',  hint: 'Dim the lamp. Something old is listening.', tint: '#071f3d' },
];

const LURES = [
  { id: 'bread',  name: 'Rice-cake crumb', price: 0,  hint: 'Teri & selar love it.' },
  { id: 'shrimp', name: 'Glow shrimp',     price: 35, hint: 'Kerong & cumi come closer.' },
  { id: 'spoon',  name: 'Brass spoon',     price: 90, hint: 'Flashes like a second moon. Rare fish.' },
];

const RODS = [
  { name: 'Bamboo rod',     price: 0,   power: 1.0,  hint: 'Grandfather\u2019s. It bends, it holds.' },
  { name: 'Teak rod',       price: 60,  power: 1.35, hint: 'Reel faster, tension forgives more.' },
  { name: 'Aurora rod',     price: 160, power: 1.8,  hint: 'Built for the Moonback Kingfish.' },
];

const NIGHT_PHASES = [
  { name: 'Dusk',     clock: '18:40', bite: 1.0 },
  { name: 'First dark', clock: '20:15', bite: 1.15 },
  { name: 'Lantern hour', clock: '22:30', bite: 1.3 },
  { name: 'Moon high', clock: '00:40', bite: 1.2 },
  { name: 'Deep night', clock: '02:50', bite: 1.45 },
  { name: 'Before dawn', clock: '04:35', bite: 1.1 },
];

const GOAL_COINS = 300;
