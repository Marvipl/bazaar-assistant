// Builds do Meta - Season 9
// Fonte: mobalytics.gg/the-bazaar/guides/meta-builds e bazaar-builds.net

export const META_BUILDS = [
  // VANESSA BUILDS
  {
    id: 'vanessa_primordial',
    name: 'Slumbering Primordial',
    hero: 'vanessa',
    tier: 'S',
    difficulty: 'Medium',
    description: 'Top end finisher for Vanessa. Incredibly fast burst that can take out foes before they even get started.',
    winRate: '65%+',
    coreItems: [
      'Slumbering Primordial',
      'Clamera',
      'Dive Weights',
      'Incendiary Rounds'
    ],
    supportItems: [
      'Heated Shells',
      'Elemental Depth Charge'
    ],
    keySkills: [
      'Full Ammo',
      'Damage skills',
      'Ammo skills'
    ],
    gameplan: [
      'Early: Look for Clamera and Dive Weights',
      'Mid: Acquire Incendiary Rounds and setup Burn synergy',
      'Late: Find Slumbering Primordial as finisher',
      'Victory: Burst down opponents before they can respond'
    ],
    tips: [
      'Heated Shells enables fastest startup',
      'Post Orange Julian nerfs, this is the faster/more reliable option',
      'Can pair with Elemental Depth Charge as alternative'
    ],
    counters: ['Heavy Shield builds'],
    goodAgainst: ['Slow startup builds', 'Low sustain builds']
  },
  {
    id: 'vanessa_oni_mask',
    name: 'Oni Mask Burn',
    hero: 'vanessa',
    tier: 'S',
    difficulty: 'Medium',
    description: 'Strongest Burn scaling in the game with reliable Crit.',
    winRate: '60%+',
    coreItems: [
      'Oni Mask',
      'Small Crit items',
      'Incendiary Rounds'
    ],
    supportItems: [
      'Tracer Fire',
      'Burn items'
    ],
    keySkills: [
      'Tracer Fire',
      'Crit skills',
      'Burn skills'
    ],
    gameplan: [
      'Early: Pick up small Crit items',
      'Mid: Find Oni Mask and Tracer Fire skill',
      'Late: Stack Incendiary Rounds for Burn scaling',
      'Fallback: Easy pivot into Lighthouse builds'
    ],
    tips: [
      'Crit is achievable with various Small Crit items',
      'Tracer Fire benefits greatly from Incendiary spam',
      'Can pivot to Lighthouse if Oni Mask not found'
    ],
    counters: ['Heal-heavy builds'],
    goodAgainst: ['Low Shield builds']
  },
  {
    id: 'vanessa_elemental_depth',
    name: 'Elemental Depth Charge',
    hero: 'vanessa',
    tier: 'A',
    difficulty: 'Easy',
    description: 'Reliable aquatic build with Burn synergy.',
    winRate: '55%+',
    coreItems: [
      'Elemental Depth Charge',
      'Clamera',
      'Aquatic items'
    ],
    supportItems: [
      'Dive Weights',
      'Burn items'
    ],
    keySkills: [
      'Damage skills',
      'Burn skills'
    ],
    gameplan: [
      'Early: Collect aquatic items',
      'Mid: Build around Elemental Depth Charge',
      'Late: Stack damage and Burn',
      'Victory: Sustained damage output'
    ],
    tips: [
      'Good alternative to Primordial build',
      'More consistent, less explosive'
    ],
    counters: ['Fast burst builds'],
    goodAgainst: ['Defensive builds']
  },

  // DOOLEY BUILDS
  {
    id: 'dooley_landscraper',
    name: 'Landscraper Shield',
    hero: 'dooley',
    tier: 'S',
    difficulty: 'Medium',
    description: 'Classic Shield conversion archetype. Fast, efficient, and contests Burn builds.',
    winRate: '65%+',
    coreItems: [
      'Landscraper'
    ],
    supportItems: [
      'Shield items',
      'Core synergies'
    ],
    keySkills: [
      'Shield skills',
      'Damage conversion skills'
    ],
    gameplan: [
      'Early: Pick up Shield generation items',
      'Mid: Find Landscraper',
      'Late: Stack Shield for conversion damage',
      'Victory: Outscale while staying alive'
    ],
    tips: [
      'Fast and efficient core game plan',
      'Shield helps contest against Burn meta',
      'Look for Shield-on-damage items'
    ],
    counters: ['Heavy Poison builds'],
    goodAgainst: ['Burn builds', 'Low damage builds']
  },
  {
    id: 'dooley_critical_core',
    name: 'Critical Core',
    hero: 'dooley',
    tier: 'S',
    difficulty: 'Hard',
    description: 'Fast loop that scales out of control quickly.',
    winRate: '60%+',
    coreItems: [
      'Critical Core'
    ],
    supportItems: [
      'Damage scaling items'
    ],
    keySkills: [
      'Improvised Weaponry',
      'Shatter',
      'Damage enchantments'
    ],
    gameplan: [
      'Early: Set up Damage scaling foundation',
      'Mid: Acquire Critical Core',
      'Late: Loop rapidly with scaling damage',
      'Victory: Snowball damage before opponent can respond'
    ],
    tips: [
      'Requires proper Damage scaling via skills/enchantments',
      'Improvised Weaponry and Shatter are key',
      'Fast loop gets out of hand quickly'
    ],
    counters: ['Disruption builds'],
    goodAgainst: ['Slow builds']
  },
  {
    id: 'dooley_launcher_core',
    name: 'Launcher Core',
    hero: 'dooley',
    tier: 'S',
    difficulty: 'Hard',
    description: 'Absurdly high speed ceiling for Charge builds.',
    winRate: '60%+',
    coreItems: [
      'Launcher Core',
      'Nitrogen Hammer'
    ],
    supportItems: [
      'Charge items'
    ],
    keySkills: [
      'Charge skills',
      'Damage skills'
    ],
    gameplan: [
      'Early: Set up Charge generation',
      'Mid: Find Launcher Core',
      'Late: Charge powerful scaling items like Nitrogen Hammer',
      'Victory: Make up for slow startup with massive damage'
    ],
    tips: [
      'Efficiently Charges powerful scaling items',
      'Compensates for otherwise slow startup',
      'Need to find the right Charge targets'
    ],
    counters: ['Fast burst builds'],
    goodAgainst: ['Slow scaling builds']
  },
  {
    id: 'dooley_dooltron',
    name: 'Dooltron',
    hero: 'dooley',
    tier: 'S',
    difficulty: 'Medium',
    description: 'Absolute powerhouse with flexibility and raw numbers.',
    winRate: '60%+',
    coreItems: [
      'Dooltron'
    ],
    supportItems: [
      'Small items',
      'Monitor Lizard',
      'Haste items'
    ],
    keySkills: [
      'Cooldown reduction',
      'Haste skills',
      'Small item buffs'
    ],
    gameplan: [
      'Early: Collect Small items',
      'Mid: Find Dooltron',
      'Late: Either enchanted setups OR Haste spam',
      'Victory: Flexible path to victory'
    ],
    tips: [
      'Wide variety of efficient engines',
      'Can use contextual enchanted setups with Small items',
      'OR use CD reduced Haste spam with Monitor Lizard'
    ],
    counters: ['Anti-small tech'],
    goodAgainst: ['Predictable builds']
  },

  // MAK BUILDS
  {
    id: 'mak_magnus_femur',
    name: "Magnus' Femur",
    hero: 'mak',
    tier: 'S',
    difficulty: 'Medium',
    description: 'Notorious Slow archetype with high scaling and sustain.',
    winRate: '60%+',
    coreItems: [
      "Magnus' Femur"
    ],
    supportItems: [
      'Sustain items',
      'Scaling items'
    ],
    keySkills: [
      'Slow skills',
      'Sustain skills'
    ],
    gameplan: [
      "Early: Survive and look for Magnus' Femur",
      'Mid: Build sustain around it',
      'Late: Outscale with high value',
      'Victory: Well-rounded late game dominance'
    ],
    tips: [
      'Despite buffs/nerfs, always finds way back to meta',
      'High scaling and sustain',
      'Well-rounded late game potential'
    ],
    counters: ['Fast burst builds'],
    goodAgainst: ['Slow builds', 'Low scaling builds']
  },
  {
    id: 'mak_calcinator',
    name: 'Calcinator Burn',
    hero: 'mak',
    tier: 'S',
    difficulty: 'Medium',
    description: 'Powerful early investment with Strength Potion combo.',
    winRate: '65%+',
    coreItems: [
      'Calcinator',
      'Strength Potion'
    ],
    supportItems: [
      'Retort',
      'Burn items'
    ],
    keySkills: [
      'Strength Potion',
      'Burn skills'
    ],
    gameplan: [
      'Early: Invest in Calcinator early',
      'Mid: Find Strength Potion skill',
      'Late: Apply huge Burn in seconds',
      'Victory: Often wins with single activation'
    ],
    tips: [
      'Needs early investment to payoff',
      'Combined with Strength Potion = huge Burn',
      'Retort can be played as alternative or alongside'
    ],
    counters: ['Heal-heavy builds'],
    goodAgainst: ['Low Shield builds']
  },
  {
    id: 'mak_space_laser',
    name: 'Space Laser',
    hero: 'mak',
    tier: 'S',
    difficulty: 'Hard',
    description: 'Spammy Charge build with recent buffs. Faster than ever!',
    winRate: '60%+',
    coreItems: [
      'Space Laser',
      'Altimeter',
      'Observatory'
    ],
    supportItems: [
      'Charge items'
    ],
    keySkills: [
      'Charge skills',
      'Speed skills'
    ],
    gameplan: [
      'Early: Set up Charge generation with Altimeter',
      'Mid: Find Space Laser and Observatory',
      'Late: Create fastest loop possible',
      'Victory: Recently buffed - faster than ever!'
    ],
    tips: [
      'Takes advantage of spammy Charge potential',
      'All about creating fastest loop',
      'Recent buffs made it faster than ever'
    ],
    counters: ['Disruption builds'],
    goodAgainst: ['Slow startup builds']
  },

  // STELLE BUILDS
  {
    id: 'stelle_workshop',
    name: "Stelle's Workshop + Angle Grinder",
    hero: 'stelle',
    tier: 'S',
    difficulty: 'Medium',
    description: 'Incredibly fast Charge loop with Spotlight damage scaling.',
    winRate: '65%+',
    coreItems: [
      "Stelle's Workshop",
      'Angle Grinder Drone',
      'Spotlight'
    ],
    supportItems: [
      'Charge items',
      'Damage items'
    ],
    keySkills: [
      'Charge skills',
      'Damage skills'
    ],
    gameplan: [
      'Early: Look for Workshop components',
      'Mid: Assemble Workshop + Angle Grinder combo',
      'Late: Add Spotlight for damage scaling',
      'Victory: Fast Charge loop dominates'
    ],
    tips: [
      'Incredibly fast Charge loop',
      'Takes advantage of Spotlight for Damage scaling',
      'One of the fastest builds in the game'
    ],
    counters: ['Disruption builds'],
    goodAgainst: ['Slow builds', 'Setup-heavy builds']
  },

  // JULES BUILDS
  {
    id: 'jules_lollipop',
    name: 'Giant Lollipop',
    hero: 'jules',
    tier: 'S',
    difficulty: 'Easy',
    description: 'Hits hard and fast with absurd Dishwasher numbers.',
    winRate: '65%+',
    coreItems: [
      'Giant Lollipop',
      'Dishwasher'
    ],
    supportItems: [
      'Excellent Vintage',
      'Fast Food items'
    ],
    keySkills: [
      'Excellent Vintage',
      'Food skills'
    ],
    gameplan: [
      'Early: Pick up Food items',
      'Mid: Find Giant Lollipop',
      'Late: Quest is easy with Excellent Vintage',
      'Victory: Massive threat once online'
    ],
    tips: [
      'Quest is easy to fulfill with Excellent Vintage',
      'Once online becomes massive threat',
      'Cutting Board and Bubblegum Floor are alternatives'
    ],
    counters: ['Freeze builds'],
    goodAgainst: ['Low sustain builds']
  },
  {
    id: 'jules_freeze',
    name: 'Freezer',
    hero: 'jules',
    tier: 'S',
    difficulty: 'Hard',
    description: 'Oppressively strong Freeze that locks down boards.',
    winRate: '60%+',
    coreItems: [
      'Freezer'
    ],
    supportItems: [
      'Coolers',
      'Freeze items'
    ],
    keySkills: [
      'Freeze skills'
    ],
    gameplan: [
      'Early: Set up Cooler positions',
      'Mid: Find Freezer',
      'Late: Lock down opposing boards',
      'Victory: Deal damage while they can not respond'
    ],
    tips: [
      'Oppressively strong but has positioning issues',
      'Depends on Cooler spawn positions',
      'Once assembled, locks down opponents'
    ],
    counters: ['Anti-Freeze tech'],
    goodAgainst: ['Cooldown-dependent builds']
  }
];

// Função para buscar builds
export const getBuildsByHero = (heroId) => {
  console.log(`[BUILDS] Buscando builds para herói: ${heroId}`);
  const builds = META_BUILDS.filter(build => build.hero === heroId);
  console.log(`[BUILDS] Encontradas ${builds.length} builds`);
  return builds;
};

export const getBuildsByTier = (tier) => {
  console.log(`[BUILDS] Buscando builds tier: ${tier}`);
  return META_BUILDS.filter(build => build.tier === tier);
};

export const getBuildById = (id) => {
  console.log(`[BUILDS] Buscando build: ${id}`);
  return META_BUILDS.find(build => build.id === id);
};

export const searchBuilds = (query) => {
  console.log(`[BUILDS] Pesquisando: ${query}`);
  const lowerQuery = query.toLowerCase();
  return META_BUILDS.filter(build =>
    build.name.toLowerCase().includes(lowerQuery) ||
    build.description.toLowerCase().includes(lowerQuery) ||
    build.coreItems.some(item => item.toLowerCase().includes(lowerQuery))
  );
};

export default META_BUILDS;
