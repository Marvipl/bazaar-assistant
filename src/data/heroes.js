// Dados dos heróis do The Bazaar
// Fonte: howbazaar.gg e bazaar-builds.net

export const HEROES = {
  VANESSA: {
    id: 'vanessa',
    name: 'Vanessa',
    description: 'A Pirate Captain. Focuses on Weapons and Burn damage.',
    color: '#ef4444',
    icon: '🏴‍☠️',
    playstyle: 'Aggressive weapon-based combat with Burn synergies',
    strengths: ['Strong early game', 'Burn scaling', 'Weapon variety'],
    weaknesses: ['Can be outscaled late game', 'Dependent on weapon RNG'],
    recommendedBuilds: [
      'Slumbering Primordial',
      'Oni Mask Burn',
      'Elemental Depth Charge',
      'Powder Keg'
    ],
    keyItems: [
      'Clamera',
      'Dive Weights',
      'Incendiary Rounds',
      'Heated Shells',
      'Slumbering Primordial'
    ],
    keySkills: [
      'Tracer Fire',
      'Full Ammo',
      'Damage skills',
      'Burn skills'
    ]
  },
  DOOLEY: {
    id: 'dooley',
    name: 'Dooley',
    description: 'The Engineer. Builds machines and uses Cores for powerful combos.',
    color: '#3b82f6',
    icon: '⚙️',
    playstyle: 'Machine-based combos with Core synergies',
    strengths: ['High scaling potential', 'Flexible builds', 'Strong late game'],
    weaknesses: ['Slow startup', 'Core dependent'],
    recommendedBuilds: [
      'Landscraper Shield',
      'Critical Core',
      'Launcher Core',
      'Dooltron'
    ],
    keyItems: [
      'Landscraper',
      'Critical Core',
      'Launcher Core',
      'Dooltron',
      'Monitor Lizard'
    ],
    keySkills: [
      'Improvised Weaponry',
      'Shatter',
      'Cooldown reduction skills',
      'Small item buffs'
    ]
  },
  PYGMALIEN: {
    id: 'pygmalien',
    name: 'Pygmalien',
    description: 'The Sculptor. Builds Shield and earns Gold.',
    color: '#eab308',
    icon: '🗿',
    playstyle: 'Defensive Shield stacking with Gold generation',
    strengths: ['Excellent survivability', 'Gold generation', 'Late game scaling'],
    weaknesses: ['Slow damage output', 'Vulnerable to Burn'],
    recommendedBuilds: [
      'Shield conversion',
      'Gold farming',
      'Golem builds'
    ],
    keyItems: [
      'Gold generation items',
      'Shield items',
      'Golem items'
    ],
    keySkills: [
      'Shield skills',
      'Gold skills'
    ]
  },
  MAK: {
    id: 'mak',
    name: 'Mak',
    description: 'The Alchemist. Masters Burn, Poison, and transformation.',
    color: '#22c55e',
    icon: '🧪',
    playstyle: 'DoT (Damage over Time) with Burn and Poison',
    strengths: ['High sustained damage', 'Excellent scaling', 'Versatile'],
    weaknesses: ['Slow startup', 'Complex combos'],
    recommendedBuilds: [
      "Magnus' Femur",
      'Calcinator',
      'Space Laser',
      'Skyterror',
      'Burn Mak'
    ],
    keyItems: [
      "Magnus' Femur",
      'Calcinator',
      'Retort',
      'Space Laser',
      'Altimeter',
      'Observatory'
    ],
    keySkills: [
      'Strength Potion',
      'Burn skills',
      'Poison skills',
      'Charge skills'
    ]
  },
  STELLE: {
    id: 'stelle',
    name: 'Stelle',
    description: 'The Star Voyager. Uses cosmic powers and Workshop mechanics.',
    color: '#8b5cf6',
    icon: '⭐',
    playstyle: 'Workshop combos and stellar damage',
    strengths: ['Fast combos', 'High burst damage', 'Good scaling'],
    weaknesses: ['Position dependent', 'Complex setups'],
    recommendedBuilds: [
      "Stelle's Workshop",
      'Angle Grinder Drone',
      'Weather Machine',
      'Burn Stelle'
    ],
    keyItems: [
      "Stelle's Workshop",
      'Angle Grinder Drone',
      'Spotlight',
      'Weather Machine'
    ],
    keySkills: [
      'Charge skills',
      'Damage skills',
      'Workshop synergies'
    ]
  },
  JULES: {
    id: 'jules',
    name: 'Jules',
    description: 'The Chef. Cooks up powerful Food combos with Stoves and Coolers.',
    color: '#f97316',
    icon: '👨‍🍳',
    playstyle: 'Food-based combos with temperature mechanics',
    strengths: ['High burst damage', 'Good sustain', 'Fun combos'],
    weaknesses: ['Position RNG (Stoves/Coolers)', 'Setup dependent'],
    recommendedBuilds: [
      'Giant Lollipop',
      'Dishwasher',
      'Freezer',
      'Jumbo Wok',
      "Farmer's Market"
    ],
    keyItems: [
      'Giant Lollipop',
      'Dishwasher',
      'Cutting Board',
      'Bubblegum Floor',
      'Freezer',
      'Jumbo Wok'
    ],
    keySkills: [
      'Excellent Vintage',
      'Food skills',
      'Freeze skills'
    ]
  }
};

export const HERO_LIST = Object.values(HEROES);

export default HEROES;
