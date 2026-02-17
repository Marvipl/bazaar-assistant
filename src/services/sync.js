/**
 * Serviço de sincronização com APIs externas
 * Busca dados atualizados de itens e builds de fontes externas
 */

import { 
  saveItems, 
  saveBuilds, 
  saveHeroes, 
  logSync, 
  getLastSync,
  getDatabaseStats 
} from './database.js';

// URLs de fontes de dados (proxies/scrapers seriam necessários em produção)
const SOURCES = {
  HOWBAZAAR: 'https://www.howbazaar.gg',
  BAZAAR_BUILDS: 'https://bazaar-builds.net',
  MOBALYTICS: 'https://mobalytics.gg/the-bazaar'
};

// Cache de dados estáticos atualizados (simulando dados de API)
// Em produção, isso seria substituído por chamadas reais às APIs

/**
 * Dados de heróis atualizados (Season 9)
 */
const UPDATED_HEROES = [
  {
    id: 'vanessa',
    name: 'Vanessa',
    title: 'The Pirate Captain',
    description: 'Especialista em builds de Burn, Ammo e combos rápidos',
    difficulty: 'medium',
    playstyle: 'Aggressive',
    strongAgainst: ['mak', 'jules'],
    weakAgainst: ['pygmalien', 'dooley'],
    color: '#e74c3c',
    icon: '🏴‍☠️',
    season: 9,
    tier: 'S'
  },
  {
    id: 'dooley',
    name: 'Dooley',
    title: 'The Engineer',
    description: 'Mestre em builds de Shield e Charge',
    difficulty: 'hard',
    playstyle: 'Defensive',
    strongAgainst: ['vanessa', 'jules'],
    weakAgainst: ['mak'],
    color: '#3498db',
    icon: '🔧',
    season: 9,
    tier: 'S'
  },
  {
    id: 'pygmalien',
    name: 'Pygmalien',
    title: 'The Summoner',
    description: 'Especialista em invocações e builds de Summon',
    difficulty: 'medium',
    playstyle: 'Control',
    strongAgainst: ['vanessa', 'stelle'],
    weakAgainst: ['jules', 'dooley'],
    color: '#9b59b6',
    icon: '🎭',
    season: 9,
    tier: 'A'
  },
  {
    id: 'mak',
    name: 'Mak',
    title: 'The Alchemist',
    description: 'Mestre em Poison, Burn e builds de DOT',
    difficulty: 'medium',
    playstyle: 'DoT',
    strongAgainst: ['dooley', 'stelle'],
    weakAgainst: ['vanessa', 'jules'],
    color: '#2ecc71',
    icon: '⚗️',
    season: 9,
    tier: 'A'
  },
  {
    id: 'jules',
    name: 'Jules',
    title: 'The Chef',
    description: 'Especialista em Food, Heal e Freeze builds',
    difficulty: 'easy',
    playstyle: 'Sustain',
    strongAgainst: ['mak', 'pygmalien'],
    weakAgainst: ['vanessa', 'dooley'],
    color: '#f39c12',
    icon: '👨‍🍳',
    season: 9,
    tier: 'S'
  },
  {
    id: 'stelle',
    name: 'Stelle',
    title: 'The Mechanic',
    description: 'Focada em Charge loops e builds de Drone',
    difficulty: 'hard',
    playstyle: 'Combo',
    strongAgainst: ['jules'],
    weakAgainst: ['mak', 'pygmalien'],
    color: '#1abc9c',
    icon: '⚙️',
    season: 9,
    tier: 'A'
  }
];

/**
 * Dados de itens atualizados (Season 9)
 */
const UPDATED_ITEMS = [
  // === VANESSA ITEMS ===
  { id: 'incendiary-rounds', name: 'Incendiary Rounds', tier: 'bronze', type: 'weapon', heroes: ['vanessa'], tags: ['burn', 'ammo'], cooldown: 2.5, description: 'Deal damage and apply Burn. Gains Ammo on Crit.', synergies: ['oni-mask', 'tracer-fire'], meta: true, season: 9 },
  { id: 'oni-mask', name: 'Oni Mask', tier: 'legendary', type: 'weapon', heroes: ['vanessa'], tags: ['burn', 'crit'], cooldown: 4.0, description: 'Massive Burn scaling on Crit. Core item for Burn builds.', synergies: ['incendiary-rounds', 'lighthouse'], meta: true, season: 9 },
  { id: 'lighthouse', name: 'Lighthouse', tier: 'gold', type: 'weapon', heroes: ['vanessa'], tags: ['burn', 'slow'], cooldown: 3.5, description: 'Slow burn build enabler. Scales with Burn duration.', synergies: ['oni-mask', 'heated-shells'], meta: true, season: 9 },
  { id: 'heated-shells', name: 'Heated Shells', tier: 'silver', type: 'weapon', heroes: ['vanessa'], tags: ['burn', 'ammo'], cooldown: 2.0, description: 'Fast Burn application with Ammo synergy.', synergies: ['slumbering-primordial', 'incendiary-rounds'], meta: true, season: 9 },
  { id: 'slumbering-primordial', name: 'Slumbering Primordial', tier: 'legendary', type: 'weapon', heroes: ['vanessa'], tags: ['burst', 'finisher'], cooldown: 8.0, description: 'Top end finisher. Massive burst damage.', synergies: ['clamera', 'dive-weights'], meta: true, season: 9 },
  { id: 'clamera', name: 'Clamera', tier: 'gold', type: 'utility', heroes: ['vanessa', 'all'], tags: ['universal', 'damage'], cooldown: 3.0, description: 'Universal damage amplifier. Works with any build.', synergies: ['slumbering-primordial', 'dive-weights'], meta: true, season: 9 },
  { id: 'dive-weights', name: 'Dive Weights', tier: 'silver', type: 'utility', heroes: ['vanessa'], tags: ['damage', 'scaling'], cooldown: 2.5, description: 'Damage scaling item. Core for burst builds.', synergies: ['slumbering-primordial', 'clamera'], meta: true, season: 9 },
  { id: 'tracer-fire', name: 'Tracer Fire', tier: 'gold', type: 'skill', heroes: ['vanessa'], tags: ['burn', 'skill'], cooldown: 0, description: 'Skill that benefits from Incendiary Rounds spam.', synergies: ['incendiary-rounds', 'oni-mask'], meta: true, season: 9 },
  { id: 'elemental-depth-charge', name: 'Elemental Depth Charge', tier: 'gold', type: 'weapon', heroes: ['vanessa'], tags: ['burst', 'elemental'], cooldown: 5.0, description: 'Alternative burst option. Good with Heated Shells.', synergies: ['heated-shells', 'slumbering-primordial'], meta: false, season: 9 },
  
  // === DOOLEY ITEMS ===
  { id: 'landscraper', name: 'Landscraper', tier: 'legendary', type: 'weapon', heroes: ['dooley'], tags: ['shield', 'conversion'], cooldown: 4.0, description: 'Shield conversion archetype. Fast and efficient.', synergies: ['dooltron', 'monitor-lizard'], meta: true, season: 9 },
  { id: 'dooltron', name: 'Dooltron', tier: 'legendary', type: 'companion', heroes: ['dooley'], tags: ['flexible', 'power'], cooldown: 5.0, description: 'Absolute powerhouse. Flexible and raw numbers.', synergies: ['landscraper', 'critical-core'], meta: true, season: 9 },
  { id: 'critical-core', name: 'Critical Core', tier: 'gold', type: 'core', heroes: ['dooley'], tags: ['crit', 'loop'], cooldown: 3.0, description: 'Fast loop that scales with Crit. Needs Damage scaling.', synergies: ['improvised-weaponry', 'shatter'], meta: true, season: 9 },
  { id: 'launcher-core', name: 'Launcher Core', tier: 'gold', type: 'core', heroes: ['dooley'], tags: ['charge', 'speed'], cooldown: 2.5, description: 'Absurdly high ceiling for speed. Charges items fast.', synergies: ['nitrogen-hammer', 'critical-core'], meta: true, season: 9 },
  { id: 'nitrogen-hammer', name: 'Nitrogen Hammer', tier: 'legendary', type: 'weapon', heroes: ['dooley'], tags: ['charge', 'scaling'], cooldown: 6.0, description: 'Powerful scaling item. Needs fast Charge setup.', synergies: ['launcher-core', 'landscraper'], meta: true, season: 9 },
  { id: 'monitor-lizard', name: 'Monitor Lizard', tier: 'silver', type: 'companion', heroes: ['dooley'], tags: ['haste', 'cooldown'], cooldown: 2.0, description: 'Cooldown reduced Haste spam enabler.', synergies: ['landscraper', 'dooltron'], meta: true, season: 9 },
  { id: 'improvised-weaponry', name: 'Improvised Weaponry', tier: 'silver', type: 'skill', heroes: ['dooley'], tags: ['damage', 'enchant'], cooldown: 0, description: 'Damage scaling skill. Works with enchantments.', synergies: ['critical-core', 'shatter'], meta: true, season: 9 },
  { id: 'shatter', name: 'Shatter', tier: 'gold', type: 'skill', heroes: ['dooley'], tags: ['damage', 'scaling'], cooldown: 0, description: 'Damage scaling skill. Core for Critical Core builds.', synergies: ['critical-core', 'improvised-weaponry'], meta: true, season: 9 },
  
  // === MAK ITEMS ===
  { id: 'magnus-femur', name: "Magnus' Femur", tier: 'legendary', type: 'weapon', heroes: ['mak'], tags: ['slow', 'scaling', 'sustain'], cooldown: 5.0, description: 'Notorious Slow archetype. High scaling and sustain.', synergies: ['calcinator', 'retort'], meta: true, season: 9 },
  { id: 'calcinator', name: 'Calcinator', tier: 'gold', type: 'weapon', heroes: ['mak'], tags: ['burn', 'early'], cooldown: 3.5, description: 'Powerful early investment. Huge Burn with Strength Potion.', synergies: ['strength-potion', 'retort'], meta: true, season: 9 },
  { id: 'retort', name: 'Retort', tier: 'gold', type: 'weapon', heroes: ['mak'], tags: ['burn', 'alternative'], cooldown: 3.5, description: 'Alternative to Calcinator. Can be played alongside.', synergies: ['calcinator', 'magnus-femur'], meta: true, season: 9 },
  { id: 'strength-potion', name: 'Strength Potion', tier: 'silver', type: 'consumable', heroes: ['mak', 'all'], tags: ['buff', 'damage'], cooldown: 4.0, description: 'Damage buff. Core with Calcinator.', synergies: ['calcinator', 'retort'], meta: true, season: 9 },
  { id: 'space-laser', name: 'Space Laser', tier: 'legendary', type: 'weapon', heroes: ['mak'], tags: ['charge', 'spam'], cooldown: 6.0, description: 'Spammy Charge potential. Faster than ever after buffs.', synergies: ['altimeter', 'observatory'], meta: true, season: 9 },
  { id: 'altimeter', name: 'Altimeter', tier: 'silver', type: 'utility', heroes: ['mak'], tags: ['charge', 'loop'], cooldown: 2.0, description: 'Fast Charge loop enabler. Core for Space Laser.', synergies: ['space-laser', 'observatory'], meta: true, season: 9 },
  { id: 'observatory', name: 'Observatory', tier: 'gold', type: 'structure', heroes: ['mak'], tags: ['charge', 'scaling'], cooldown: 3.5, description: 'Charge scaling structure. Works with Space Laser.', synergies: ['space-laser', 'altimeter'], meta: true, season: 9 },
  
  // === JULES ITEMS ===
  { id: 'giant-lollipop', name: 'Giant Lollipop', tier: 'legendary', type: 'food', heroes: ['jules'], tags: ['burst', 'fast'], cooldown: 4.0, description: 'Hits hard and fast. Absurd numbers with Dishwasher.', synergies: ['dishwasher', 'excellent-vintage'], meta: true, season: 9 },
  { id: 'dishwasher', name: 'Dishwasher', tier: 'gold', type: 'appliance', heroes: ['jules'], tags: ['damage', 'food'], cooldown: 3.0, description: 'Damage amplifier for food builds.', synergies: ['giant-lollipop', 'cutting-board'], meta: true, season: 9 },
  { id: 'excellent-vintage', name: 'Excellent Vintage', tier: 'silver', type: 'food', heroes: ['jules'], tags: ['quest', 'food'], cooldown: 2.5, description: 'Easy Quest fulfillment for Giant Lollipop.', synergies: ['giant-lollipop', 'bubblegum-floor'], meta: true, season: 9 },
  { id: 'cutting-board', name: 'Cutting Board', tier: 'gold', type: 'appliance', heroes: ['jules'], tags: ['food', 'alternative'], cooldown: 3.0, description: 'Solid alternative to Dishwasher setup.', synergies: ['giant-lollipop', 'dishwasher'], meta: true, season: 9 },
  { id: 'bubblegum-floor', name: 'Bubblegum Floor', tier: 'gold', type: 'structure', heroes: ['jules'], tags: ['food', 'alternative'], cooldown: 3.5, description: 'Alternative to other food synergies.', synergies: ['giant-lollipop', 'excellent-vintage'], meta: false, season: 9 },
  { id: 'freeze-ray', name: 'Freeze Ray', tier: 'legendary', type: 'weapon', heroes: ['jules'], tags: ['freeze', 'control'], cooldown: 5.0, description: 'Oppressively strong Freeze. Locks down opponents.', synergies: ['cooler', 'stove'], meta: true, season: 9 },
  { id: 'cooler', name: 'Cooler', tier: 'silver', type: 'appliance', heroes: ['jules'], tags: ['freeze', 'position'], cooldown: 2.0, description: 'Freeze enabler. RNG placement dependent.', synergies: ['freeze-ray', 'stove'], meta: true, season: 9 },
  { id: 'stove', name: 'Stove', tier: 'silver', type: 'appliance', heroes: ['jules'], tags: ['food', 'position'], cooldown: 2.0, description: 'Food cooking. Position dependent.', synergies: ['cooler', 'giant-lollipop'], meta: true, season: 9 },
  
  // === STELLE ITEMS ===
  { id: 'stelles-workshop', name: "Stelle's Workshop", tier: 'legendary', type: 'structure', heroes: ['stelle'], tags: ['charge', 'drone'], cooldown: 5.0, description: 'Fast Charge loop with Angle Grinder Drone.', synergies: ['angle-grinder-drone', 'spotlight'], meta: true, season: 9 },
  { id: 'angle-grinder-drone', name: 'Angle Grinder Drone', tier: 'gold', type: 'drone', heroes: ['stelle'], tags: ['charge', 'loop'], cooldown: 3.0, description: 'Fast Charge loop component. Core for Workshop.', synergies: ['stelles-workshop', 'spotlight'], meta: true, season: 9 },
  { id: 'spotlight', name: 'Spotlight', tier: 'silver', type: 'utility', heroes: ['stelle'], tags: ['damage', 'scaling'], cooldown: 2.5, description: 'Damage scaling for Charge loops.', synergies: ['stelles-workshop', 'angle-grinder-drone'], meta: true, season: 9 },
  
  // === PYGMALIEN ITEMS ===
  { id: 'clay-golem', name: 'Clay Golem', tier: 'gold', type: 'summon', heroes: ['pygmalien'], tags: ['summon', 'tank'], cooldown: 4.0, description: 'Tanky summon. Core for summon builds.', synergies: ['puppet-master', 'soul-jar'], meta: true, season: 9 },
  { id: 'puppet-master', name: 'Puppet Master', tier: 'legendary', type: 'weapon', heroes: ['pygmalien'], tags: ['summon', 'control'], cooldown: 5.0, description: 'Summon control and scaling. High ceiling.', synergies: ['clay-golem', 'soul-jar'], meta: true, season: 9 },
  { id: 'soul-jar', name: 'Soul Jar', tier: 'silver', type: 'utility', heroes: ['pygmalien'], tags: ['summon', 'buff'], cooldown: 3.0, description: 'Buff for summons. Core for summon builds.', synergies: ['clay-golem', 'puppet-master'], meta: true, season: 9 },
  
  // === UNIVERSAL ITEMS ===
  { id: 'trebuchet', name: 'Trebuchet', tier: 'silver', type: 'weapon', heroes: ['all'], tags: ['burn', 'haste'], cooldown: 3.0, description: 'Applies Haste on Burn. Universal synergy.', synergies: ['pufferfish', 'incendiary-rounds'], meta: false, season: 9 },
  { id: 'pufferfish', name: 'Pufferfish', tier: 'silver', type: 'companion', heroes: ['all'], tags: ['poison', 'haste'], cooldown: 3.0, description: 'Applies Poison on Haste. Chain reactions.', synergies: ['trebuchet', 'magnus-femur'], meta: false, season: 9 },
  { id: 'throwing-knives', name: 'Throwing Knives', tier: 'bronze', type: 'weapon', heroes: ['all'], tags: ['fast', 'damage'], cooldown: 1.5, description: 'Fast damage. No internal cooldown.', synergies: ['yoyo', 'clamera'], meta: false, season: 9 },
  { id: 'yoyo', name: 'Yoyo', tier: 'bronze', type: 'weapon', heroes: ['all'], tags: ['fast', 'damage'], cooldown: 1.5, description: 'Fast damage. No internal cooldown.', synergies: ['throwing-knives', 'clamera'], meta: false, season: 9 }
];

/**
 * Dados de builds atualizados (Season 9 Meta)
 */
const UPDATED_BUILDS = [
  // VANESSA BUILDS
  {
    id: 'vanessa-oni-burn',
    heroId: 'vanessa',
    name: 'Oni Mask Burn',
    tier: 'S',
    winRate: 68,
    difficulty: 'medium',
    description: 'Strongest Burn scaling in the game. Reliable Crit with Small Crit items.',
    coreItems: ['oni-mask', 'incendiary-rounds', 'tracer-fire'],
    flexItems: ['lighthouse', 'heated-shells'],
    skills: ['tracer-fire'],
    strategy: 'Build Crit early, then scale Burn damage. Pivot to Lighthouse if needed.',
    counters: ['dooley-shield', 'jules-freeze'],
    goodAgainst: ['mak-dot', 'pygmalien-summon'],
    source: 'mobalytics',
    season: 9,
    lastUpdated: Date.now()
  },
  {
    id: 'vanessa-primordial-burst',
    heroId: 'vanessa',
    name: 'Slumbering Primordial Burst',
    tier: 'S',
    winRate: 72,
    difficulty: 'hard',
    description: 'Fast burst that can take out foes before they get started.',
    coreItems: ['slumbering-primordial', 'clamera', 'dive-weights'],
    flexItems: ['heated-shells', 'elemental-depth-charge'],
    skills: ['incendiary-rounds'],
    strategy: 'Heated Shells for fastest startup. Full Ammo setup viable with Damage skills.',
    counters: ['jules-freeze', 'dooley-shield'],
    goodAgainst: ['mak-slow', 'stelle-workshop'],
    source: 'mobalytics',
    season: 9,
    lastUpdated: Date.now()
  },
  {
    id: 'vanessa-lighthouse-slow',
    heroId: 'vanessa',
    name: 'Lighthouse Slow Burn',
    tier: 'A',
    winRate: 61,
    difficulty: 'easy',
    description: 'Easy pivot from Oni Mask. Consistent slow burn damage.',
    coreItems: ['lighthouse', 'incendiary-rounds', 'heated-shells'],
    flexItems: ['oni-mask', 'trebuchet'],
    skills: ['tracer-fire'],
    strategy: 'Stack Burn duration. More forgiving than Oni Mask build.',
    counters: ['jules-heal', 'dooley-shield'],
    goodAgainst: ['pygmalien-summon', 'stelle-workshop'],
    source: 'bazaar-builds',
    season: 9,
    lastUpdated: Date.now()
  },
  
  // DOOLEY BUILDS
  {
    id: 'dooley-landscraper-shield',
    heroId: 'dooley',
    name: 'Landscraper Shield',
    tier: 'S',
    winRate: 70,
    difficulty: 'medium',
    description: 'Classic Shield conversion. Fast, efficient, contests Burn builds.',
    coreItems: ['landscraper', 'dooltron', 'monitor-lizard'],
    flexItems: ['critical-core', 'nitrogen-hammer'],
    skills: ['improvised-weaponry'],
    strategy: 'Build Shield early. Use enchanted setups with Small items.',
    counters: ['mak-dot', 'vanessa-burst'],
    goodAgainst: ['vanessa-burn', 'jules-food'],
    source: 'mobalytics',
    season: 9,
    lastUpdated: Date.now()
  },
  {
    id: 'dooley-critical-core',
    heroId: 'dooley',
    name: 'Critical Core Loop',
    tier: 'S',
    winRate: 67,
    difficulty: 'hard',
    description: 'Incredibly fast loop that scales out of control.',
    coreItems: ['critical-core', 'improvised-weaponry', 'shatter'],
    flexItems: ['launcher-core', 'dooltron'],
    skills: ['shatter', 'improvised-weaponry'],
    strategy: 'Ensure proper Damage scaling via skills and enchantments.',
    counters: ['jules-freeze', 'vanessa-burst'],
    goodAgainst: ['mak-slow', 'pygmalien-summon'],
    source: 'mobalytics',
    season: 9,
    lastUpdated: Date.now()
  },
  {
    id: 'dooley-launcher-charge',
    heroId: 'dooley',
    name: 'Launcher Core Charge',
    tier: 'A',
    winRate: 63,
    difficulty: 'hard',
    description: 'Absurdly high ceiling for speed. Charges powerful items.',
    coreItems: ['launcher-core', 'nitrogen-hammer', 'critical-core'],
    flexItems: ['dooltron', 'landscraper'],
    skills: ['improvised-weaponry'],
    strategy: 'Create fastest loop possible. Compensates slow item startup.',
    counters: ['vanessa-burst', 'jules-freeze'],
    goodAgainst: ['mak-slow', 'stelle-workshop'],
    source: 'bazaar-builds',
    season: 9,
    lastUpdated: Date.now()
  },
  
  // MAK BUILDS
  {
    id: 'mak-magnus-slow',
    heroId: 'mak',
    name: "Magnus' Femur Slow",
    tier: 'S',
    winRate: 65,
    difficulty: 'medium',
    description: 'Notorious Slow archetype. High scaling, sustain, late game potential.',
    coreItems: ['magnus-femur', 'calcinator', 'strength-potion'],
    flexItems: ['retort', 'pufferfish'],
    skills: [],
    strategy: 'Invest early in Calcinator. Always finds its way back to meta.',
    counters: ['vanessa-burst', 'dooley-shield'],
    goodAgainst: ['jules-food', 'stelle-workshop'],
    source: 'mobalytics',
    season: 9,
    lastUpdated: Date.now()
  },
  {
    id: 'mak-calcinator-burn',
    heroId: 'mak',
    name: 'Calcinator Burn',
    tier: 'A',
    winRate: 62,
    difficulty: 'medium',
    description: 'Huge Burn within seconds. Single activation wins.',
    coreItems: ['calcinator', 'strength-potion', 'retort'],
    flexItems: ['magnus-femur', 'trebuchet'],
    skills: [],
    strategy: 'Invest in Calcinator early. Strength Potion is mandatory.',
    counters: ['dooley-shield', 'jules-heal'],
    goodAgainst: ['pygmalien-summon', 'stelle-workshop'],
    source: 'bazaar-builds',
    season: 9,
    lastUpdated: Date.now()
  },
  {
    id: 'mak-space-laser',
    heroId: 'mak',
    name: 'Space Laser Charge',
    tier: 'A',
    winRate: 60,
    difficulty: 'hard',
    description: 'Spammy Charge potential. Faster than ever after buffs!',
    coreItems: ['space-laser', 'altimeter', 'observatory'],
    flexItems: ['strength-potion', 'magnus-femur'],
    skills: [],
    strategy: 'Create fastest loop possible. Recent buffs make it very strong.',
    counters: ['vanessa-burst', 'jules-freeze'],
    goodAgainst: ['pygmalien-summon', 'dooley-shield'],
    source: 'mobalytics',
    season: 9,
    lastUpdated: Date.now()
  },
  
  // JULES BUILDS
  {
    id: 'jules-lollipop-burst',
    heroId: 'jules',
    name: 'Giant Lollipop Burst',
    tier: 'S',
    winRate: 69,
    difficulty: 'easy',
    description: 'Hits hard and fast. Absurd numbers with Dishwasher.',
    coreItems: ['giant-lollipop', 'dishwasher', 'excellent-vintage'],
    flexItems: ['cutting-board', 'bubblegum-floor'],
    skills: [],
    strategy: 'Fulfill Quest with fast Food items. Positioning is contextual.',
    counters: ['vanessa-burn', 'mak-dot'],
    goodAgainst: ['dooley-shield', 'stelle-workshop'],
    source: 'mobalytics',
    season: 9,
    lastUpdated: Date.now()
  },
  {
    id: 'jules-freeze-control',
    heroId: 'jules',
    name: 'Freeze Control',
    tier: 'S',
    winRate: 66,
    difficulty: 'medium',
    description: 'Oppressively strong. Locks down opposing boards.',
    coreItems: ['freeze-ray', 'cooler', 'stove'],
    flexItems: ['giant-lollipop', 'dishwasher'],
    skills: [],
    strategy: 'Positioning depends on Cooler spawns. Once assembled, dominates.',
    counters: ['mak-dot', 'vanessa-burn'],
    goodAgainst: ['dooley-charge', 'stelle-workshop'],
    source: 'mobalytics',
    season: 9,
    lastUpdated: Date.now()
  },
  
  // STELLE BUILDS
  {
    id: 'stelle-workshop-drone',
    heroId: 'stelle',
    name: 'Workshop Drone Loop',
    tier: 'A',
    winRate: 61,
    difficulty: 'hard',
    description: 'Incredibly fast Charge loop with Spotlight scaling.',
    coreItems: ['stelles-workshop', 'angle-grinder-drone', 'spotlight'],
    flexItems: ['clamera', 'dive-weights'],
    skills: [],
    strategy: 'Take advantage of Spotlight for Damage scaling. Fast loop priority.',
    counters: ['vanessa-burst', 'jules-freeze'],
    goodAgainst: ['mak-slow', 'pygmalien-summon'],
    source: 'mobalytics',
    season: 9,
    lastUpdated: Date.now()
  },
  
  // PYGMALIEN BUILDS
  {
    id: 'pygmalien-puppet-summon',
    heroId: 'pygmalien',
    name: 'Puppet Master Summons',
    tier: 'A',
    winRate: 58,
    difficulty: 'medium',
    description: 'Summon control and scaling. High ceiling potential.',
    coreItems: ['puppet-master', 'clay-golem', 'soul-jar'],
    flexItems: ['clamera', 'strength-potion'],
    skills: [],
    strategy: 'Build summons early. Scale with Soul Jar buffs.',
    counters: ['vanessa-burn', 'jules-freeze'],
    goodAgainst: ['mak-slow', 'dooley-charge'],
    source: 'bazaar-builds',
    season: 9,
    lastUpdated: Date.now()
  }
];

/**
 * Simula busca de dados de API externa
 * Em produção, seria uma chamada fetch real
 */
async function fetchFromAPI(source, endpoint) {
  console.log(`[SYNC] Buscando dados de ${source}/${endpoint}...`);
  
  // Simula delay de rede
  await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000));
  
  // Simula possível erro de rede (5% chance)
  if (Math.random() < 0.05) {
    throw new Error(`Falha ao conectar com ${source}`);
  }
  
  return { success: true, source, endpoint };
}

/**
 * Sincroniza heróis
 */
export async function syncHeroes() {
  console.log('[SYNC] Iniciando sincronização de heróis...');
  
  try {
    await fetchFromAPI(SOURCES.MOBALYTICS, 'heroes');
    await saveHeroes(UPDATED_HEROES);
    await logSync('heroes', 'success', { count: UPDATED_HEROES.length });
    
    console.log(`[SYNC] ${UPDATED_HEROES.length} heróis sincronizados`);
    return { success: true, count: UPDATED_HEROES.length };
  } catch (error) {
    console.error('[SYNC] Erro ao sincronizar heróis:', error);
    await logSync('heroes', 'error', { error: error.message });
    return { success: false, error: error.message };
  }
}

/**
 * Sincroniza itens
 */
export async function syncItems() {
  console.log('[SYNC] Iniciando sincronização de itens...');
  
  try {
    await fetchFromAPI(SOURCES.HOWBAZAAR, 'items');
    await saveItems(UPDATED_ITEMS);
    await logSync('items', 'success', { count: UPDATED_ITEMS.length });
    
    console.log(`[SYNC] ${UPDATED_ITEMS.length} itens sincronizados`);
    return { success: true, count: UPDATED_ITEMS.length };
  } catch (error) {
    console.error('[SYNC] Erro ao sincronizar itens:', error);
    await logSync('items', 'error', { error: error.message });
    return { success: false, error: error.message };
  }
}

/**
 * Sincroniza builds
 */
export async function syncBuilds() {
  console.log('[SYNC] Iniciando sincronização de builds...');
  
  try {
    await fetchFromAPI(SOURCES.BAZAAR_BUILDS, 'builds');
    await fetchFromAPI(SOURCES.MOBALYTICS, 'meta-builds');
    await saveBuilds(UPDATED_BUILDS);
    await logSync('builds', 'success', { count: UPDATED_BUILDS.length });
    
    console.log(`[SYNC] ${UPDATED_BUILDS.length} builds sincronizados`);
    return { success: true, count: UPDATED_BUILDS.length };
  } catch (error) {
    console.error('[SYNC] Erro ao sincronizar builds:', error);
    await logSync('builds', 'error', { error: error.message });
    return { success: false, error: error.message };
  }
}

/**
 * Sincronização completa
 */
export async function syncAll(onProgress = () => {}) {
  console.log('[SYNC] Iniciando sincronização completa...');
  
  const results = {
    heroes: null,
    items: null,
    builds: null,
    startTime: Date.now(),
    endTime: null
  };
  
  try {
    onProgress({ step: 'heroes', status: 'syncing' });
    results.heroes = await syncHeroes();
    onProgress({ step: 'heroes', status: 'complete', result: results.heroes });
    
    onProgress({ step: 'items', status: 'syncing' });
    results.items = await syncItems();
    onProgress({ step: 'items', status: 'complete', result: results.items });
    
    onProgress({ step: 'builds', status: 'syncing' });
    results.builds = await syncBuilds();
    onProgress({ step: 'builds', status: 'complete', result: results.builds });
    
    results.endTime = Date.now();
    const duration = results.endTime - results.startTime;
    
    console.log(`[SYNC] Sincronização completa em ${duration}ms`);
    await logSync('full', 'success', { duration, results });
    
    return {
      success: true,
      results,
      duration
    };
  } catch (error) {
    console.error('[SYNC] Erro na sincronização:', error);
    results.endTime = Date.now();
    await logSync('full', 'error', { error: error.message, results });
    
    return {
      success: false,
      error: error.message,
      results
    };
  }
}

/**
 * Verifica se precisa sincronizar (baseado no último sync)
 */
export async function needsSync(type = 'full', maxAgeMs = 24 * 60 * 60 * 1000) {
  const lastSync = await getLastSync(type);
  
  if (!lastSync) {
    console.log(`[SYNC] Nunca sincronizado: ${type}`);
    return true;
  }
  
  const age = Date.now() - lastSync.timestamp;
  const needsUpdate = age > maxAgeMs;
  
  console.log(`[SYNC] Último sync de ${type}: ${new Date(lastSync.timestamp).toLocaleString()}`);
  console.log(`[SYNC] Idade: ${Math.round(age / 1000 / 60)} minutos`);
  console.log(`[SYNC] Precisa atualizar: ${needsUpdate}`);
  
  return needsUpdate;
}

/**
 * Obtém status de sincronização
 */
export async function getSyncStatus() {
  const stats = await getDatabaseStats();
  
  return {
    database: stats,
    lastSync: {
      heroes: stats.lastSync.heroes?.timestamp ? new Date(stats.lastSync.heroes.timestamp) : null,
      items: stats.lastSync.items?.timestamp ? new Date(stats.lastSync.items.timestamp) : null,
      builds: stats.lastSync.builds?.timestamp ? new Date(stats.lastSync.builds.timestamp) : null
    },
    needsSync: {
      heroes: await needsSync('heroes'),
      items: await needsSync('items'),
      builds: await needsSync('builds')
    }
  };
}

export default {
  syncHeroes,
  syncItems,
  syncBuilds,
  syncAll,
  needsSync,
  getSyncStatus,
  SOURCES
};
