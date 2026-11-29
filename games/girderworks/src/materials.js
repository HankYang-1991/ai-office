// Construction materials. Density is per square metre of side view; strength scales how
// much load a bolt or weld in this material takes before it snaps.

export const MATERIALS = {
  wood: {
    key: 'wood', name: 'Timber', density: 220, friction: 0.65, restitution: 0.12, strength: 1, price: 40,
    shatterSpeed: 15, breaks: 'snap', color: '#b9793f', dark: '#6f4320', light: '#dfa864', dust: '#c99a62',
    blurb: 'Light and cheap. Bolts hold medium loads.',
  },
  steel: {
    key: 'steel', name: 'Steel', density: 600, friction: 0.45, restitution: 0.08, strength: 3, price: 110,
    shatterSpeed: Infinity, breaks: null, color: '#8794a3', dark: '#414b58', light: '#c4d0dc', dust: '#aeb8c4',
    blurb: 'Heavy and very strong. Never shatters.',
  },
  stone: {
    key: 'stone', name: 'Stone', density: 850, friction: 0.85, restitution: 0.04, strength: 1.7, price: 60,
    shatterSpeed: 17, breaks: 'crumble', color: '#a49a8b', dark: '#655d52', light: '#c9bfae', dust: '#b5ab9a',
    blurb: 'Massive. Great for counterweights and footings.',
  },
  glass: {
    key: 'glass', name: 'Glass', density: 380, friction: 0.3, restitution: 0.1, strength: 0.55, price: 50,
    shatterSpeed: 4.5, breaks: 'shatter', color: '#a9e4ee', dark: '#4c97a8', light: '#ecfdff', dust: '#d4f6fb',
    blurb: 'Brittle. Shatters into shards on a hard knock.',
  },
  rubber: {
    key: 'rubber', name: 'Rubber', density: 260, friction: 1.1, restitution: 0.78, strength: 0.8, price: 55,
    shatterSpeed: Infinity, breaks: null, color: '#3b3f46', dark: '#17191d', light: '#6a707a', dust: '#55595f',
    blurb: 'Bouncy and grippy. Softens hard landings.',
  },
  ice: {
    key: 'ice', name: 'Ice', density: 300, friction: 0.04, restitution: 0.08, strength: 0.7, price: 30,
    shatterSpeed: 9, breaks: 'shatter', color: '#bfe0fb', dark: '#6596c4', light: '#f2faff', dust: '#e6f4ff',
    blurb: 'Almost frictionless. Cracks when struck.',
  },
};

export const MATERIAL_ORDER = ['wood', 'steel', 'stone', 'glass', 'rubber', 'ice'];

// Materials that are not offered in the picker.
export const SPECIAL = {
  tnt: { ...MATERIALS.wood, key: 'tnt', name: 'TNT', density: 220, color: '#c8372d', dark: '#6e1712', light: '#ef6a52', dust: '#d9634a', breaks: null, shatterSpeed: Infinity },
  rock: { ...MATERIALS.stone, key: 'rock', name: 'Bedrock', strength: 6, friction: 0.9, color: '#6d5b4b', breaks: null, shatterSpeed: Infinity },
  egg: { ...MATERIALS.wood, key: 'egg', name: 'Egg', density: 160, friction: 0.5, restitution: 0.05, color: '#fbf1dc', dark: '#c8b48d', light: '#ffffff', dust: '#ffd34d', breaks: 'yolk', shatterSpeed: 5.4 },
  canvas: { ...MATERIALS.rubber, key: 'canvas', name: 'Canvas', density: 22, restitution: 0.3, friction: 0.5, color: '#d9534f', dark: '#8c2b2b', light: '#ff9a8a', dust: '#ff9a8a', breaks: 'pop', shatterSpeed: 14 },
};

export function material(key) {
  return MATERIALS[key] ?? SPECIAL[key] ?? MATERIALS.wood;
}

/** Load in newtons that a bolt between two materials survives. */
export function boltStrength(a, b) {
  return 30000 * Math.min(material(a).strength, material(b).strength);
}
