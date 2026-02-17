// Database de itens do The Bazaar
// Dados compilados de howbazaar.gg e mobalytics.gg

export const ITEM_SIZES = {
  SMALL: 'small',
  MEDIUM: 'medium',
  LARGE: 'large'
};

export const ITEM_TIERS = {
  BRONZE: { name: 'Bronze', color: '#cd7f32', value: 1 },
  SILVER: { name: 'Silver', color: '#c0c0c0', value: 2 },
  GOLD: { name: 'Gold', color: '#ffd700', value: 3 },
  DIAMOND: { name: 'Diamond', color: '#b9f2ff', value: 4 }
};

export const ITEM_TYPES = {
  WEAPON: 'weapon',
  TOOL: 'tool',
  FRIEND: 'friend',
  FOOD: 'food',
  PROPERTY: 'property',
  CORE: 'core',
  AQUATIC: 'aquatic',
  POTION: 'potion'
};

export const ITEM_TAGS = {
  BURN: 'burn',
  POISON: 'poison',
  FREEZE: 'freeze',
  SHIELD: 'shield',
  HEAL: 'heal',
  HASTE: 'haste',
  SLOW: 'slow',
  DAMAGE: 'damage',
  CRIT: 'crit',
  CHARGE: 'charge',
  AMMO: 'ammo',
  GOLD: 'gold'
};

// Itens populares do meta atual (Season 9)
export const ITEMS = [
  // VANESSA ITEMS
  {
    id: 'slumbering_primordial',
    name: 'Slumbering Primordial',
    hero: 'vanessa',
    size: ITEM_SIZES.LARGE,
    type: ITEM_TYPES.AQUATIC,
    tags: [ITEM_TAGS.DAMAGE, ITEM_TAGS.BURN],
    description: 'Powerful finisher for Vanessa builds. Fast burst damage.',
    tier: 'S',
    synergies: ['Clamera', 'Dive Weights', 'Incendiary Rounds'],
    tips: 'Works best with Heated Shells or Elemental Depth Charge setups.'
  },
  {
    id: 'oni_mask',
    name: 'Oni Mask',
    hero: 'vanessa',
    size: ITEM_SIZES.MEDIUM,
    type: ITEM_TYPES.WEAPON,
    tags: [ITEM_TAGS.BURN, ITEM_TAGS.CRIT],
    description: 'Strong Burn scaling with Crit synergy.',
    tier: 'S',
    synergies: ['Small Crit items', 'Tracer Fire', 'Incendiary Rounds'],
    tips: 'Easy pivot into Lighthouse builds if needed.'
  },
  {
    id: 'clamera',
    name: 'Clamera',
    hero: 'vanessa',
    size: ITEM_SIZES.MEDIUM,
    type: ITEM_TYPES.AQUATIC,
    tags: [ITEM_TAGS.DAMAGE],
    description: 'Universal component for Vanessa builds.',
    tier: 'A',
    synergies: ['Dive Weights', 'Slumbering Primordial'],
    tips: 'Core item for most Vanessa builds.'
  },
  {
    id: 'dive_weights',
    name: 'Dive Weights',
    hero: 'vanessa',
    size: ITEM_SIZES.SMALL,
    type: ITEM_TYPES.AQUATIC,
    tags: [ITEM_TAGS.DAMAGE],
    description: 'Excellent support item for aquatic builds.',
    tier: 'A',
    synergies: ['Clamera', 'Slumbering Primordial'],
    tips: 'Stack multiple for faster damage.'
  },
  {
    id: 'incendiary_rounds',
    name: 'Incendiary Rounds',
    hero: 'vanessa',
    size: ITEM_SIZES.SMALL,
    type: ITEM_TYPES.AMMO,
    tags: [ITEM_TAGS.BURN, ITEM_TAGS.AMMO],
    description: 'Key burn enabler for Vanessa.',
    tier: 'A',
    synergies: ['Oni Mask', 'Tracer Fire'],
    tips: 'Spam this for burn scaling.'
  },
  {
    id: 'heated_shells',
    name: 'Heated Shells',
    hero: 'vanessa',
    size: ITEM_SIZES.SMALL,
    type: ITEM_TYPES.AMMO,
    tags: [ITEM_TAGS.BURN],
    description: 'Enables fastest startup for Primordial builds.',
    tier: 'A',
    synergies: ['Slumbering Primordial'],
    tips: 'Best for fast burst setups.'
  },
  {
    id: 'powder_keg',
    name: 'Powder Keg',
    hero: 'vanessa',
    size: ITEM_SIZES.MEDIUM,
    type: ITEM_TYPES.WEAPON,
    tags: [ITEM_TAGS.BURN, ITEM_TAGS.DAMAGE],
    description: 'Explosive damage with burn potential.',
    tier: 'A',
    synergies: ['Burn items'],
    tips: 'Good for aggressive builds.'
  },
  {
    id: 'elemental_depth_charge',
    name: 'Elemental Depth Charge',
    hero: 'vanessa',
    size: ITEM_SIZES.MEDIUM,
    type: ITEM_TYPES.AQUATIC,
    tags: [ITEM_TAGS.DAMAGE, ITEM_TAGS.BURN],
    description: 'Alternative to Heated Shells for Primordial.',
    tier: 'A',
    synergies: ['Slumbering Primordial'],
    tips: 'Pairs well with aquatic builds.'
  },

  // DOOLEY ITEMS
  {
    id: 'landscraper',
    name: 'Landscraper',
    hero: 'dooley',
    size: ITEM_SIZES.LARGE,
    type: ITEM_TYPES.CORE,
    tags: [ITEM_TAGS.SHIELD, ITEM_TAGS.DAMAGE],
    description: 'Defines Shield conversion archetype.',
    tier: 'S',
    synergies: ['Shield items', 'Core synergies'],
    tips: 'Fast and efficient. Shield helps against Burn builds.'
  },
  {
    id: 'dooltron',
    name: 'Dooltron',
    hero: 'dooley',
    size: ITEM_SIZES.LARGE,
    type: ITEM_TYPES.CORE,
    tags: [ITEM_TAGS.DAMAGE],
    description: 'Powerhouse due to flexibility and raw numbers.',
    tier: 'S',
    synergies: ['Small items', 'Monitor Lizard', 'Haste items'],
    tips: 'Works with enchanted setups or CD reduced Haste spam.'
  },
  {
    id: 'critical_core',
    name: 'Critical Core',
    hero: 'dooley',
    size: ITEM_SIZES.MEDIUM,
    type: ITEM_TYPES.CORE,
    tags: [ITEM_TAGS.CRIT, ITEM_TAGS.DAMAGE],
    description: 'Fast loop that scales quickly.',
    tier: 'S',
    synergies: ['Improvised Weaponry', 'Shatter'],
    tips: 'Needs proper Damage scaling via skills/enchantments.'
  },
  {
    id: 'launcher_core',
    name: 'Launcher Core',
    hero: 'dooley',
    size: ITEM_SIZES.MEDIUM,
    type: ITEM_TYPES.CORE,
    tags: [ITEM_TAGS.CHARGE, ITEM_TAGS.DAMAGE],
    description: 'Absurdly high speed ceiling.',
    tier: 'S',
    synergies: ['Nitrogen Hammer', 'Charge items'],
    tips: 'Efficiently charges powerful scaling items.'
  },
  {
    id: 'monitor_lizard',
    name: 'Monitor Lizard',
    hero: 'dooley',
    size: ITEM_SIZES.SMALL,
    type: ITEM_TYPES.FRIEND,
    tags: [ITEM_TAGS.HASTE],
    description: 'Key component for Haste spam builds.',
    tier: 'A',
    synergies: ['Dooltron', 'Cooldown reduction'],
    tips: 'Enables fast loops with Haste.'
  },
  {
    id: 'nitrogen_hammer',
    name: 'Nitrogen Hammer',
    hero: 'dooley',
    size: ITEM_SIZES.MEDIUM,
    type: ITEM_TYPES.WEAPON,
    tags: [ITEM_TAGS.CHARGE, ITEM_TAGS.FREEZE],
    description: 'Powerful scaling item when charged.',
    tier: 'A',
    synergies: ['Launcher Core'],
    tips: 'Slow startup but massive payoff.'
  },

  // MAK ITEMS
  {
    id: 'magnus_femur',
    name: "Magnus' Femur",
    hero: 'mak',
    size: ITEM_SIZES.LARGE,
    type: ITEM_TYPES.WEAPON,
    tags: [ITEM_TAGS.SLOW, ITEM_TAGS.DAMAGE],
    description: 'Notorious Slow archetype with high scaling.',
    tier: 'S',
    synergies: ['Sustain items', 'Late game scaling'],
    tips: 'High scaling, sustain, and well-rounded late game.'
  },
  {
    id: 'calcinator',
    name: 'Calcinator',
    hero: 'mak',
    size: ITEM_SIZES.MEDIUM,
    type: ITEM_TYPES.POTION,
    tags: [ITEM_TAGS.BURN],
    description: 'Powerful early investment payoff.',
    tier: 'S',
    synergies: ['Strength Potion'],
    tips: 'Can win with single activation when combined with Strength Potion.'
  },
  {
    id: 'retort',
    name: 'Retort',
    hero: 'mak',
    size: ITEM_SIZES.MEDIUM,
    type: ITEM_TYPES.POTION,
    tags: [ITEM_TAGS.BURN],
    description: 'Alternative or complement to Calcinator.',
    tier: 'A',
    synergies: ['Calcinator', 'Strength Potion'],
    tips: 'Can be played alongside Calcinator.'
  },
  {
    id: 'space_laser',
    name: 'Space Laser',
    hero: 'mak',
    size: ITEM_SIZES.LARGE,
    type: ITEM_TYPES.WEAPON,
    tags: [ITEM_TAGS.CHARGE, ITEM_TAGS.DAMAGE],
    description: 'Takes advantage of spammy Charge potential.',
    tier: 'S',
    synergies: ['Altimeter', 'Observatory'],
    tips: 'Create the fastest loop possible. Recently buffed!'
  },
  {
    id: 'altimeter',
    name: 'Altimeter',
    hero: 'mak',
    size: ITEM_SIZES.SMALL,
    type: ITEM_TYPES.TOOL,
    tags: [ITEM_TAGS.CHARGE],
    description: 'Enables Space Laser spam.',
    tier: 'A',
    synergies: ['Space Laser', 'Observatory'],
    tips: 'Core support for Space Laser builds.'
  },
  {
    id: 'observatory',
    name: 'Observatory',
    hero: 'mak',
    size: ITEM_SIZES.MEDIUM,
    type: ITEM_TYPES.PROPERTY,
    tags: [ITEM_TAGS.CHARGE],
    description: 'Support for Charge-based builds.',
    tier: 'A',
    synergies: ['Space Laser', 'Altimeter'],
    tips: 'Combine with Altimeter for maximum Charge.'
  },
  {
    id: 'skyterror',
    name: 'Skyterror',
    hero: 'mak',
    size: ITEM_SIZES.LARGE,
    type: ITEM_TYPES.FRIEND,
    tags: [ITEM_TAGS.DAMAGE],
    description: 'Strong damage dealer for Mak.',
    tier: 'A',
    synergies: ['Burn items', 'Damage scaling'],
    tips: 'Good for aggressive Mak builds.'
  },

  // STELLE ITEMS
  {
    id: 'stelles_workshop',
    name: "Stelle's Workshop",
    hero: 'stelle',
    size: ITEM_SIZES.LARGE,
    type: ITEM_TYPES.PROPERTY,
    tags: [ITEM_TAGS.CHARGE],
    description: 'Fast Charge loop cornerstone.',
    tier: 'S',
    synergies: ['Angle Grinder Drone', 'Spotlight'],
    tips: 'Incredibly fast Charge loop.'
  },
  {
    id: 'angle_grinder_drone',
    name: 'Angle Grinder Drone',
    hero: 'stelle',
    size: ITEM_SIZES.MEDIUM,
    type: ITEM_TYPES.TOOL,
    tags: [ITEM_TAGS.CHARGE, ITEM_TAGS.DAMAGE],
    description: 'Key combo piece with Workshop.',
    tier: 'S',
    synergies: ["Stelle's Workshop", 'Spotlight'],
    tips: 'Combined with Workshop for fast Charge.'
  },
  {
    id: 'spotlight',
    name: 'Spotlight',
    hero: 'stelle',
    size: ITEM_SIZES.SMALL,
    type: ITEM_TYPES.PROPERTY,
    tags: [ITEM_TAGS.DAMAGE],
    description: 'Damage scaling for Workshop builds.',
    tier: 'A',
    synergies: ["Stelle's Workshop", 'Angle Grinder Drone'],
    tips: 'Essential for Damage scaling in Stelle builds.'
  },
  {
    id: 'weather_machine',
    name: 'Weather Machine',
    hero: 'stelle',
    size: ITEM_SIZES.LARGE,
    type: ITEM_TYPES.PROPERTY,
    tags: [ITEM_TAGS.DAMAGE],
    description: 'Alternative build path for Stelle.',
    tier: 'A',
    synergies: ['Various Stelle items'],
    tips: 'Different playstyle from Workshop builds.'
  },

  // JULES ITEMS
  {
    id: 'giant_lollipop',
    name: 'Giant Lollipop',
    hero: 'jules',
    size: ITEM_SIZES.LARGE,
    type: ITEM_TYPES.FOOD,
    tags: [ITEM_TAGS.DAMAGE],
    description: 'Hits hard and fast with Dishwasher.',
    tier: 'S',
    synergies: ['Dishwasher', 'Excellent Vintage'],
    tips: 'Quest is easy with Excellent Vintage and fast Food.'
  },
  {
    id: 'dishwasher',
    name: 'Dishwasher',
    hero: 'jules',
    size: ITEM_SIZES.MEDIUM,
    type: ITEM_TYPES.TOOL,
    tags: [ITEM_TAGS.DAMAGE],
    description: 'Massive damage combo with Giant Lollipop.',
    tier: 'S',
    synergies: ['Giant Lollipop'],
    tips: 'Absurd numbers with Lollipop builds.'
  },
  {
    id: 'cutting_board',
    name: 'Cutting Board',
    hero: 'jules',
    size: ITEM_SIZES.MEDIUM,
    type: ITEM_TYPES.TOOL,
    tags: [ITEM_TAGS.DAMAGE],
    description: 'Solid alternative for Jules builds.',
    tier: 'A',
    synergies: ['Food items'],
    tips: 'Good if Dishwasher not available.'
  },
  {
    id: 'bubblegum_floor',
    name: 'Bubblegum Floor',
    hero: 'jules',
    size: ITEM_SIZES.MEDIUM,
    type: ITEM_TYPES.PROPERTY,
    tags: [ITEM_TAGS.SLOW],
    description: 'Alternative build piece for Jules.',
    tier: 'A',
    synergies: ['Food items'],
    tips: 'Can enable different build paths.'
  },
  {
    id: 'freezer',
    name: 'Freezer',
    hero: 'jules',
    size: ITEM_SIZES.LARGE,
    type: ITEM_TYPES.PROPERTY,
    tags: [ITEM_TAGS.FREEZE],
    description: 'Oppressively strong Freeze build.',
    tier: 'S',
    synergies: ['Coolers', 'Freeze items'],
    tips: 'Locks down opposing boards. Has positioning issues.'
  },
  {
    id: 'jumbo_wok',
    name: 'Jumbo Wok',
    hero: 'jules',
    size: ITEM_SIZES.LARGE,
    type: ITEM_TYPES.TOOL,
    tags: [ITEM_TAGS.DAMAGE],
    description: 'Powerful cooking item for Jules.',
    tier: 'A',
    synergies: ['Food items', 'Stoves'],
    tips: 'Good for food-focused builds.'
  },
  {
    id: 'farmers_market',
    name: "Farmer's Market",
    hero: 'jules',
    size: ITEM_SIZES.LARGE,
    type: ITEM_TYPES.PROPERTY,
    tags: [ITEM_TAGS.GOLD, ITEM_TAGS.DAMAGE],
    description: 'Food and gold generation combo.',
    tier: 'A',
    synergies: ['Food items'],
    tips: 'Good economy and damage.'
  },

  // GENERIC/UNIVERSAL ITEMS
  {
    id: 'duct_tape',
    name: 'Duct Tape',
    hero: 'any',
    size: ITEM_SIZES.SMALL,
    type: ITEM_TYPES.TOOL,
    tags: [ITEM_TAGS.SHIELD],
    description: 'Incredible on Shield builds.',
    tier: 'A',
    synergies: ['Shield items'],
    tips: 'Get from Tiny Furry Monster event.'
  },
  {
    id: 'healthy_jolt',
    name: 'Healthy Jolt',
    hero: 'any',
    size: ITEM_SIZES.SMALL,
    type: ITEM_TYPES.FOOD,
    tags: [ITEM_TAGS.HEAL],
    description: 'Excellent with any Heal/Lifesteal.',
    tier: 'A',
    synergies: ['Heal items', 'Lifesteal items'],
    tips: 'Great general pickup.'
  },
  {
    id: 'shadowed_cloak',
    name: 'Shadowed Cloak',
    hero: 'any',
    size: ITEM_SIZES.MEDIUM,
    type: ITEM_TYPES.PROPERTY,
    tags: [ITEM_TAGS.DAMAGE],
    description: 'Huge early power spike for Weapon builds.',
    tier: 'A',
    synergies: ['Weapons'],
    tips: 'Get from Covetous Thief encounter.'
  },
  {
    id: 'rigged',
    name: 'Rigged',
    hero: 'any',
    size: ITEM_SIZES.SMALL,
    type: ITEM_TYPES.TOOL,
    tags: [ITEM_TAGS.DAMAGE],
    description: 'One of the strongest skills you can acquire.',
    tier: 'S',
    synergies: ['Any build'],
    tips: 'Priority pickup from certain encounters.'
  }
];

// Função para buscar itens por filtros
export const getItemsByHero = (heroId) => {
  console.log(`[ITEMS] Buscando itens para herói: ${heroId}`);
  const items = ITEMS.filter(item => item.hero === heroId || item.hero === 'any');
  console.log(`[ITEMS] Encontrados ${items.length} itens`);
  return items;
};

export const getItemsByTag = (tag) => {
  console.log(`[ITEMS] Buscando itens com tag: ${tag}`);
  return ITEMS.filter(item => item.tags.includes(tag));
};

export const getItemsByTier = (tier) => {
  console.log(`[ITEMS] Buscando itens tier: ${tier}`);
  return ITEMS.filter(item => item.tier === tier);
};

export const getItemById = (id) => {
  console.log(`[ITEMS] Buscando item: ${id}`);
  return ITEMS.find(item => item.id === id);
};

export const searchItems = (query) => {
  console.log(`[ITEMS] Pesquisando: ${query}`);
  const lowerQuery = query.toLowerCase();
  return ITEMS.filter(item => 
    item.name.toLowerCase().includes(lowerQuery) ||
    item.description.toLowerCase().includes(lowerQuery) ||
    item.tags.some(tag => tag.includes(lowerQuery))
  );
};

export default ITEMS;
