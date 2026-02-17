/**
 * Game Detection Service
 * Detecta automaticamente o estado do jogo via análise de imagem/OCR
 */

// Estados possíveis do jogo
export const GAME_STATES = {
  UNKNOWN: 'unknown',
  MAIN_MENU: 'main_menu',
  HERO_SELECT: 'hero_select',
  LOADING: 'loading',
  DAY_START: 'day_start',
  SHOP: 'shop',
  SKILL_SELECT: 'skill_select',
  ENCOUNTER_SELECT: 'encounter_select',
  BATTLE_PREP: 'battle_prep',
  BATTLE: 'battle',
  BATTLE_RESULT: 'battle_result',
  RUN_END: 'run_end'
};

// Palavras-chave para detectar estados (expandido para The Bazaar)
const STATE_KEYWORDS = {
  [GAME_STATES.MAIN_MENU]: ['play', 'start', 'ranked', 'casual', 'settings', 'collection', 'daily', 'quest', 'menu', 'profile'],
  [GAME_STATES.HERO_SELECT]: ['vanessa', 'dooley', 'jules', 'pygmalien', 'mak', 'stelle', 'choose', 'select', 'hero', 'pick', 'unlock'],
  [GAME_STATES.DAY_START]: ['day', 'begin', 'start day', 'night', 'dawn', 'morning'],
  [GAME_STATES.SHOP]: ['shop', 'buy', 'sell', 'refresh', 'gold', 'freeze', 'reroll', 'purchase', 'price', 'cost', 'lock', 'store', 'merchant'],
  [GAME_STATES.SKILL_SELECT]: ['skill', 'choose skill', 'leftmost', 'rightmost', 'ability', 'perk', 'upgrade', 'passive', 'active', 'trigger'],
  [GAME_STATES.ENCOUNTER_SELECT]: ['encounter', 'monster', 'event', 'choose path', 'path', 'route', 'fight', 'treasure', 'mystery'],
  [GAME_STATES.BATTLE_PREP]: ['arrange', 'prepare', 'fight', 'ready', 'board', 'place', 'position', 'setup'],
  [GAME_STATES.BATTLE]: ['hp', 'health', 'damage', 'attack', 'shield', 'poison', 'burn', 'heal', 'crit', 'cooldown', 'charge', 'slow', 'haste'],
  [GAME_STATES.BATTLE_RESULT]: ['victory', 'defeat', 'won', 'lost', 'reward', 'continue', 'winner', 'loser', 'result'],
  [GAME_STATES.RUN_END]: ['game over', 'final', 'wins', 'losses', 'run complete', 'new run', 'score', 'end', 'restart']
};

// Nomes dos heróis para detecção (múltiplas variações)
const HERO_NAMES = [
  'vanessa', 'van',
  'dooley', 'dool',
  'jules',
  'pygmalien', 'pyg', 'pygma',
  'mak',
  'stelle', 'stell'
];

// Lista de itens conhecidos para detecção (simplificada)
const KNOWN_ITEMS = [
  // Vanessa
  'oni mask', 'incendiary rounds', 'lighthouse', 'slumbering primordial', 'clamera',
  'flamethrower', 'molotov', 'fire starter', 'dragon breath', 'inferno',
  // Dooley
  'landscraper', 'dooltron', 'critical core', 'launcher core', 'nitrogen hammer',
  'toolbox', 'wrench', 'hammer', 'drill', 'saw',
  // Mak
  'magnus femur', 'calcinator', 'retort', 'space laser', 'altimeter',
  'telescope', 'star map', 'crystal ball', 'magic wand',
  // Jules
  'giant lollipop', 'dishwasher', 'freeze ray', 'cooler', 'ice cream',
  'snowball', 'frozen treat', 'popsicle',
  // Stelle
  'stelle workshop', 'angle grinder drone', 'spotlight', 'welder',
  // Pygmalien  
  'puppet master', 'clay golem', 'soul jar', 'marionette',
  // Universais
  'trebuchet', 'pufferfish', 'throwing knives', 'yoyo', 'banana',
  'backpack', 'piggy bank', 'treasure chest', 'potion', 'shield'
];

// Cache para evitar processamento repetido
let lastDetectionResult = null;
let lastFrameHash = null;

/**
 * Gera um hash simples do frame para cache
 */
const generateFrameHash = (text) => {
  if (!text) return null;
  // Hash simples baseado no texto detectado
  let hash = 0;
  const sample = text.substring(0, 200);
  for (let i = 0; i < sample.length; i++) {
    hash = ((hash << 5) - hash) + sample.charCodeAt(i);
    hash = hash & hash;
  }
  return hash;
};

/**
 * Detecta o estado atual do jogo baseado no texto OCR
 */
export const detectGameState = (ocrText) => {
  console.log('[GAME-DETECTION] Detectando estado do jogo...');
  console.log('[GAME-DETECTION] Texto recebido (' + (ocrText?.length || 0) + ' chars)');
  
  if (!ocrText || ocrText.length < 3) {
    console.log('[GAME-DETECTION] Texto insuficiente para análise');
    return GAME_STATES.UNKNOWN;
  }
  
  const lowerText = ocrText.toLowerCase();
  console.log('[GAME-DETECTION] Texto (primeiros 300 chars):', lowerText.substring(0, 300));
  
  const stateScores = {};
  const matchedKeywords = {};
  
  // Calcular pontuação para cada estado
  for (const [state, keywords] of Object.entries(STATE_KEYWORDS)) {
    stateScores[state] = 0;
    matchedKeywords[state] = [];
    
    for (const keyword of keywords) {
      if (lowerText.includes(keyword)) {
        stateScores[state] += keyword.length; // Palavras maiores têm mais peso
        matchedKeywords[state].push(keyword);
      }
    }
  }
  
  // Log de keywords encontradas
  for (const [state, keywords] of Object.entries(matchedKeywords)) {
    if (keywords.length > 0) {
      console.log(`[GAME-DETECTION] ${state}: encontradas [${keywords.join(', ')}] - score: ${stateScores[state]}`);
    }
  }
  
  // Encontrar estado com maior pontuação
  let maxScore = 0;
  let detectedState = GAME_STATES.UNKNOWN;
  
  for (const [state, score] of Object.entries(stateScores)) {
    if (score > maxScore) {
      maxScore = score;
      detectedState = state;
    }
  }
  
  console.log('[GAME-DETECTION] Estado detectado:', detectedState, '- Score:', maxScore);
  return detectedState;
};

/**
 * Detecta heróis visíveis na tela
 */
export const detectHeroes = (ocrText) => {
  console.log('[GAME-DETECTION] Detectando heróis...');
  
  if (!ocrText) {
    console.log('[GAME-DETECTION] Sem texto para detectar heróis');
    return [];
  }
  
  const lowerText = ocrText.toLowerCase();
  const detectedHeroes = [];
  
  // Mapeamento de variações para ID do herói
  const heroMapping = {
    'vanessa': 'vanessa', 'van': 'vanessa',
    'dooley': 'dooley', 'dool': 'dooley',
    'jules': 'jules',
    'pygmalien': 'pygmalien', 'pyg': 'pygmalien', 'pygma': 'pygmalien',
    'mak': 'mak',
    'stelle': 'stelle', 'stell': 'stelle'
  };
  
  for (const [variation, heroId] of Object.entries(heroMapping)) {
    if (lowerText.includes(variation)) {
      // Evitar duplicatas
      if (!detectedHeroes.find(h => h.id === heroId)) {
        const heroName = heroId.charAt(0).toUpperCase() + heroId.slice(1);
        detectedHeroes.push({
          name: heroName,
          id: heroId,
          confidence: variation === heroId ? 95 : 80, // Confiança maior para nome completo
          matchedText: variation
        });
        console.log(`[GAME-DETECTION] Herói encontrado: ${heroName} (matched: "${variation}")`);
      }
    }
  }
  
  console.log('[GAME-DETECTION] Total heróis detectados:', detectedHeroes.length);
  return detectedHeroes;
};

/**
 * Detecta itens visíveis na tela (shop, inventário, etc.)
 */
export const detectItems = (ocrText, itemDatabase = []) => {
  console.log('[GAME-DETECTION] Detectando itens...');
  console.log('[GAME-DETECTION] Database de itens:', itemDatabase.length);
  
  if (!ocrText) {
    console.log('[GAME-DETECTION] Sem texto para detectar itens');
    return [];
  }
  
  const lowerText = ocrText.toLowerCase();
  const detectedItems = [];
  const foundNames = new Set(); // Evitar duplicatas
  
  // Usar database de itens se disponível
  if (itemDatabase.length > 0) {
    console.log('[GAME-DETECTION] Buscando itens no database...');
    
    for (const item of itemDatabase) {
      const itemName = (item.name || '').toLowerCase();
      if (itemName && itemName.length > 2 && lowerText.includes(itemName)) {
        if (!foundNames.has(itemName)) {
          foundNames.add(itemName);
          detectedItems.push({
            name: item.name,
            item: item,
            confidence: 90,
            source: 'database_exact'
          });
          console.log(`[GAME-DETECTION] Item encontrado (DB): ${item.name}`);
        }
      }
    }
  }
  
  // Também buscar na lista conhecida
  console.log('[GAME-DETECTION] Buscando itens na lista conhecida...');
  for (const itemName of KNOWN_ITEMS) {
    if (lowerText.includes(itemName) && !foundNames.has(itemName)) {
      foundNames.add(itemName);
      const formattedName = itemName.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      const dbItem = itemDatabase.find(i => i.name?.toLowerCase() === itemName);
      detectedItems.push({
        name: formattedName,
        item: dbItem || null,
        confidence: 85,
        source: 'known_list'
      });
      console.log(`[GAME-DETECTION] Item encontrado (known): ${formattedName}`);
    }
  }
  
  // Busca por palavras individuais que podem ser itens
  const words = lowerText.split(/\s+/).filter(w => w.length > 3);
  for (const word of words) {
    // Verificar se algum item conhecido começa com essa palavra
    for (const itemName of KNOWN_ITEMS) {
      if (itemName.startsWith(word) && !foundNames.has(itemName)) {
        // Verificação parcial - menor confiança
        const formattedName = itemName.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        console.log(`[GAME-DETECTION] Possível item (parcial): "${word}" -> ${formattedName}`);
      }
    }
  }
  
  console.log('[GAME-DETECTION] Total itens detectados:', detectedItems.length);
  return detectedItems;
};

/**
 * Detecta números importantes (gold, HP, damage, etc.)
 */
export const detectNumbers = (ocrText) => {
  console.log('[GAME-DETECTION] Detectando números...');
  
  if (!ocrText) return {};
  
  const numbers = {};
  
  // Padrões para detectar valores específicos
  const patterns = {
    gold: /(\d+)\s*(?:gold|g\b|coins?)/gi,
    hp: /(?:hp|health|life)[\s:]*(\d+)/gi,
    damage: /(?:damage|dmg|atk)[\s:]*(\d+)/gi,
    shield: /(?:shield|armor)[\s:]*(\d+)/gi,
    day: /day\s*(\d+)/gi,
    wins: /(\d+)\s*wins?/gi,
    losses: /(\d+)\s*loss(?:es)?/gi,
    price: /(?:cost|price)[\s:]*(\d+)/gi
  };
  
  for (const [key, pattern] of Object.entries(patterns)) {
    const matches = [...ocrText.matchAll(pattern)];
    if (matches.length > 0) {
      numbers[key] = matches.map(m => parseInt(m[1]));
    }
  }
  
  // Também extrair números soltos que podem ser relevantes
  const allNumbers = ocrText.match(/\b\d+\b/g);
  if (allNumbers) {
    numbers.all = allNumbers.map(n => parseInt(n)).filter(n => n < 10000);
  }
  
  console.log('[GAME-DETECTION] Números detectados:', Object.keys(numbers).length, 'categorias');
  return numbers;
};

/**
 * Detecta escolhas disponíveis (skills, encounters, etc.)
 */
export const detectChoices = (ocrText, gameState) => {
  console.log('[GAME-DETECTION] Detectando escolhas...');
  
  if (!ocrText) return [];
  
  const choices = [];
  const lowerText = ocrText.toLowerCase();
  
  // Detectar baseado no estado do jogo
  switch (gameState) {
    case GAME_STATES.SKILL_SELECT:
      // Procurar por skills conhecidas
      const skillPatterns = [
        /leftmost/gi,
        /rightmost/gi,
        /when this/gi,
        /gain \d+/gi,
        /deal \d+/gi,
        /heal \d+/gi
      ];
      for (const pattern of skillPatterns) {
        const matches = ocrText.match(pattern);
        if (matches) {
          choices.push({
            type: 'skill',
            text: matches[0],
            confidence: 80
          });
        }
      }
      break;
      
    case GAME_STATES.ENCOUNTER_SELECT:
      // Procurar por tipos de encontro
      const encounterTypes = ['monster', 'elite', 'boss', 'event', 'treasure', 'shop'];
      for (const type of encounterTypes) {
        if (lowerText.includes(type)) {
          choices.push({
            type: 'encounter',
            encounterType: type,
            confidence: 85
          });
        }
      }
      break;
      
    case GAME_STATES.SHOP:
      // Procurar por ações de shop
      if (lowerText.includes('buy')) choices.push({ type: 'action', action: 'buy', confidence: 90 });
      if (lowerText.includes('sell')) choices.push({ type: 'action', action: 'sell', confidence: 90 });
      if (lowerText.includes('refresh') || lowerText.includes('reroll')) {
        choices.push({ type: 'action', action: 'refresh', confidence: 90 });
      }
      if (lowerText.includes('freeze')) choices.push({ type: 'action', action: 'freeze', confidence: 90 });
      break;
      
    default:
      break;
  }
  
  console.log('[GAME-DETECTION] Escolhas detectadas:', choices.length);
  return choices;
};

/**
 * Análise completa do frame do jogo
 * Retorna todas as informações detectadas
 */
export const analyzeGameFrame = (ocrText, itemDatabase = []) => {
  console.log('[GAME-DETECTION] Iniciando análise completa do frame...');
  
  // Verificar cache
  const frameHash = generateFrameHash(ocrText);
  if (frameHash === lastFrameHash && lastDetectionResult) {
    console.log('[GAME-DETECTION] Cache hit - retornando resultado anterior');
    return lastDetectionResult;
  }
  
  const startTime = performance.now();
  
  // Detectar estado do jogo
  const gameState = detectGameState(ocrText);
  
  // Detectar heróis
  const heroes = detectHeroes(ocrText);
  
  // Detectar itens
  const items = detectItems(ocrText, itemDatabase);
  
  // Detectar números
  const numbers = detectNumbers(ocrText);
  
  // Detectar escolhas
  const choices = detectChoices(ocrText, gameState);
  
  const endTime = performance.now();
  
  const result = {
    gameState,
    heroes,
    items,
    numbers,
    choices,
    rawText: ocrText,
    timestamp: Date.now(),
    processingTime: endTime - startTime,
    
    // Helpers para acesso rápido
    isInShop: gameState === GAME_STATES.SHOP,
    isInBattle: gameState === GAME_STATES.BATTLE,
    isSelectingHero: gameState === GAME_STATES.HERO_SELECT,
    isSelectingSkill: gameState === GAME_STATES.SKILL_SELECT,
    hasChoices: choices.length > 0,
    detectedHero: heroes.length > 0 ? heroes[0] : null,
    gold: numbers.gold ? numbers.gold[0] : null,
    currentDay: numbers.day ? numbers.day[0] : null
  };
  
  // Atualizar cache
  lastFrameHash = frameHash;
  lastDetectionResult = result;
  
  console.log('[GAME-DETECTION] Análise completa:', {
    estado: gameState,
    herois: heroes.length,
    itens: items.length,
    escolhas: choices.length,
    tempo: `${result.processingTime.toFixed(2)}ms`
  });
  
  return result;
};

/**
 * Gera sugestões baseadas no estado detectado
 */
export const generateSuggestions = (detection, builds = [], currentHero = null) => {
  console.log('[GAME-DETECTION] Gerando sugestões...');
  
  const suggestions = [];
  
  // Sugestões baseadas no estado
  switch (detection.gameState) {
    case GAME_STATES.HERO_SELECT:
      suggestions.push({
        id: 'hero-select',
        priority: 'high',
        title: '🎭 Seleção de Herói',
        text: 'Detectamos a tela de seleção de herói. Vanessa e Dooley são os mais fortes no meta atual.'
      });
      break;
      
    case GAME_STATES.SHOP:
      if (detection.items.length > 0) {
        const itemNames = detection.items.slice(0, 5).map(i => i.name).join(', ');
        suggestions.push({
          id: 'shop-items',
          priority: 'high',
          title: '🛒 Itens na Loja',
          text: `Itens detectados: ${itemNames}. Analisando sinergias...`
        });
      }
      
      if (detection.gold) {
        suggestions.push({
          id: 'gold-info',
          priority: 'medium',
          title: '💰 Gold Disponível',
          text: `Você tem ${detection.gold} gold. ${detection.gold > 15 ? 'Bom momento para investir!' : 'Economize para itens chave.'}`
        });
      }
      break;
      
    case GAME_STATES.SKILL_SELECT:
      suggestions.push({
        id: 'skill-select',
        priority: 'high',
        title: '⚡ Escolha de Skill',
        text: 'Priorize skills "leftmost/rightmost" no início para flexibilidade. Busque sinergias com sua build.'
      });
      break;
      
    case GAME_STATES.BATTLE:
      suggestions.push({
        id: 'battle-active',
        priority: 'low',
        title: '⚔️ Batalha em Andamento',
        text: 'Boa sorte! Após a batalha, analise o resultado para ajustar sua estratégia.'
      });
      break;
      
    case GAME_STATES.ENCOUNTER_SELECT:
      suggestions.push({
        id: 'encounter-select',
        priority: 'high',
        title: '🗺️ Escolha de Caminho',
        text: 'Escolha encounters baseado nos drops que complementam sua build atual.'
      });
      break;
      
    default:
      break;
  }
  
  // Se temos um herói detectado e não temos herói selecionado manualmente
  if (detection.detectedHero && !currentHero) {
    suggestions.push({
      id: 'detected-hero',
      priority: 'high',
      title: '🔍 Herói Detectado',
      text: `Detectamos que você está jogando de ${detection.detectedHero.name}. Clique para carregar builds recomendadas.`,
      action: 'selectHero',
      heroId: detection.detectedHero.id
    });
  }
  
  // Sugestões de build se temos herói
  if (currentHero && builds.length > 0) {
    const heroBuilds = builds.filter(b => 
      b.heroId === currentHero || b.hero === currentHero
    );
    
    if (heroBuilds.length > 0) {
      const topBuild = heroBuilds.sort((a, b) => (b.winRate || 0) - (a.winRate || 0))[0];
      suggestions.push({
        id: 'top-build',
        priority: 'medium',
        title: '🏆 Build Recomendada',
        text: `${topBuild.name} tem ${topBuild.winRate || 65}% win rate. Itens core: ${(topBuild.coreItems || []).slice(0, 3).join(', ')}`
      });
    }
  }
  
  console.log('[GAME-DETECTION] Sugestões geradas:', suggestions.length);
  return suggestions;
};

/**
 * Limpa o cache de detecção
 */
export const clearDetectionCache = () => {
  lastFrameHash = null;
  lastDetectionResult = null;
  console.log('[GAME-DETECTION] Cache limpo');
};

export default {
  GAME_STATES,
  detectGameState,
  detectHeroes,
  detectItems,
  detectNumbers,
  detectChoices,
  analyzeGameFrame,
  generateSuggestions,
  clearDetectionCache
};
