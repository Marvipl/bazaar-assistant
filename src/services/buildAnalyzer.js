/**
 * buildAnalyzer.js - Sistema de Análise Estatística Real de Builds
 * Descobre padrões a partir dos DADOS, não de heurísticas pré-definidas
 * @version 2.1.0 - Integração com dados ricos dos itens
 * 
 * Metodologia:
 * 1. Frequência: Quais itens aparecem mais em builds vencedoras?
 * 2. Co-ocorrência: Quais itens aparecem juntos?
 * 3. Especificidade: Quais itens são únicos de certas builds?
 * 4. Performance: Peso maior para 10-0 vs 10-2
 * 5. Clustering: Agrupar builds similares automaticamente
 * 6. NOVO: Cruza com dados ricos dos itens (size, tier, tags)
 */

console.log('[BUILD-ANALYZER] v2.1.0 - Análise com Dados Ricos dos Itens');

// ============================================================================
// CONSTANTES
// ============================================================================

/**
 * Peso por performance (menos derrotas = mais peso)
 */
const PERFORMANCE_WEIGHTS = {
  0: 1.5,   // 10-0: peso máximo
  1: 1.2,   // 10-1: peso alto
  2: 1.0,   // 10-2: peso base
  3: 0.8,   // 10-3: peso reduzido
};

/**
 * Threshold para considerar um item como "core" (aparece em X% das builds)
 */
const CORE_ITEM_THRESHOLD = 0.4; // 40%

/**
 * Threshold para considerar uma co-ocorrência como sinergia
 */
const SYNERGY_THRESHOLD = 0.5; // 50% de co-ocorrência

/**
 * Mínimo de builds para análise estatística significativa
 */
const MIN_BUILDS_FOR_ANALYSIS = 3;

// ============================================================================
// CRIAÇÃO DO MAPA DE ITENS (DADOS RICOS)
// ============================================================================

/**
 * Cria um mapa de itens normalizado para busca rápida
 * @param {Array} itemsDatabase - Array de itens do banco (bazaar-complete-data.json)
 * @returns {Map} Mapa normalizado nome -> dados completos
 */
export function createItemsMap(itemsDatabase = []) {
  const map = new Map();
  
  itemsDatabase.forEach(item => {
    if (item.name) {
      const normalized = normalizeItemName(item.name);
      map.set(normalized, {
        ...item,
        // Normalizar campos importantes
        size: item.size || item.Size || detectSizeFromTier(item),
        tier: item.tier || item.Tier || extractTierFromName(item),
        tags: extractTags(item),
        isWeapon: detectIfWeapon(item),
        damageType: detectDamageType(item)
      });
    }
  });
  
  console.log('[BUILD-ANALYZER] Mapa de itens criado com', map.size, 'itens');
  return map;
}

/**
 * Detecta tamanho do item pelo tier ou nome
 */
function detectSizeFromTier(item) {
  const name = (item.name || '').toLowerCase();
  const tier = (item.tier || item.Tier || '').toLowerCase();
  const internalName = (item.InternalName || '').toLowerCase();
  
  // Por tier
  if (tier.includes('legendary') || tier.includes('diamond')) return 'Large';
  if (tier.includes('gold') || tier.includes('epic')) return 'Medium';
  if (tier.includes('silver') || tier.includes('bronze')) return 'Small';
  
  // Por InternalName (ex: "VanessaTier4_OniMask")
  if (internalName.includes('tier4') || internalName.includes('tier5')) return 'Large';
  if (internalName.includes('tier3')) return 'Medium';
  if (internalName.includes('tier1') || internalName.includes('tier2')) return 'Small';
  
  // Por palavras-chave no nome
  if (name.includes('giant') || name.includes('primordial') || name.includes('legendary')) return 'Large';
  
  return 'Medium'; // Default
}

/**
 * Extrai tier do nome interno
 */
function extractTierFromName(item) {
  const internalName = item.InternalName || '';
  const match = internalName.match(/Tier(\d)/i);
  return match ? `Tier ${match[1]}` : null;
}

/**
 * Extrai tags relevantes do item
 */
function extractTags(item) {
  const tags = new Set();
  const name = (item.name || '').toLowerCase();
  const desc = (item.description || item.tooltipText || '').toLowerCase();
  const heroes = item.heroes || [];
  
  // Tags por palavras-chave
  const patterns = {
    burn: /burn|fire|flame|heat|incendiary/i,
    poison: /poison|toxic|venom/i,
    crit: /crit|critical|deadly/i,
    shield: /shield|armor|barrier|fortify|block/i,
    freeze: /freeze|ice|cold|frost|slow/i,
    heal: /heal|life|regen|sustain|vampire|lifesteal/i,
    charge: /charge|energy|power/i,
    haste: /haste|speed|fast|quick/i,
    weapon: /weapon|sword|blade|gun|pistol|rifle/i,
    ammo: /ammo|bullet|reload|magazine/i,
    aquatic: /aquatic|water|dive|depth/i,
    food: /food|eat|consume|hungry/i,
    tech: /tech|robot|drone|mech/i
  };
  
  Object.entries(patterns).forEach(([tag, pattern]) => {
    if (pattern.test(name) || pattern.test(desc)) {
      tags.add(tag);
    }
  });
  
  // Tags dos heróis
  heroes.forEach(h => tags.add(`hero:${h.toLowerCase()}`));
  
  return Array.from(tags);
}

/**
 * Detecta se é uma arma
 */
function detectIfWeapon(item) {
  const type = (item.type || '').toLowerCase();
  const name = (item.name || '').toLowerCase();
  
  return type === 'weapon' || 
         name.includes('sword') || 
         name.includes('gun') || 
         name.includes('blade') ||
         name.includes('pistol');
}

/**
 * Detecta tipo de dano
 */
function detectDamageType(item) {
  const desc = (item.description || item.tooltipText || '').toLowerCase();
  const name = (item.name || '').toLowerCase();
  
  if (/burn|fire|flame/i.test(name + desc)) return 'burn';
  if (/poison|toxic/i.test(name + desc)) return 'poison';
  if (/freeze|ice|cold/i.test(name + desc)) return 'freeze';
  if (/crit|critical/i.test(name + desc)) return 'crit';
  
  return null;
}

// ============================================================================
// ANÁLISE DE FREQUÊNCIA (COM DADOS RICOS)
// ============================================================================

/**
 * Calcula a frequência de cada item nas builds
 * AGORA COM DADOS RICOS: cruza com o banco de itens para obter size, tier, tags
 * 
 * @param {Array} builds - Array de builds
 * @param {Map} itemsMap - Mapa de itens com dados ricos (opcional)
 * @returns {Object} Mapa de item -> { count, frequency, weightedScore, builds, richData }
 */
export function calculateItemFrequency(builds, itemsMap = null) {
  if (!builds || builds.length === 0) return {};
  
  const itemStats = {};
  let totalWeight = 0;
  
  builds.forEach(build => {
    const weight = PERFORMANCE_WEIGHTS[build.losses] || 1.0;
    totalWeight += weight;
    
    const items = build.items || [];
    items.forEach(itemName => {
      const normalized = normalizeItemName(itemName);
      
      // Buscar dados ricos do item no mapa
      const richData = itemsMap?.get(normalized) || null;
      
      if (!itemStats[normalized]) {
        itemStats[normalized] = {
          name: itemName, // Manter nome original
          count: 0,
          weightedScore: 0,
          builds: [],
          appearances: [],
          // DADOS RICOS (do banco de itens)
          size: richData?.size || 'Unknown',
          tier: richData?.tier || null,
          tags: richData?.tags || [],
          isWeapon: richData?.isWeapon || false,
          damageType: richData?.damageType || null,
          imageUrl: richData?.imageUrl || richData?.imageData || null,
          description: richData?.description || richData?.tooltipText || null,
          hasRichData: !!richData
        };
      }
      
      itemStats[normalized].count++;
      itemStats[normalized].weightedScore += weight;
      itemStats[normalized].builds.push(build.id || build.title);
      itemStats[normalized].appearances.push({
        buildId: build.id,
        buildType: build.buildType,
        score: build.score,
        losses: build.losses
      });
    });
  });
  
  // Calcular frequência e score normalizado
  const totalBuilds = builds.length;
  Object.values(itemStats).forEach(stat => {
    stat.frequency = stat.count / totalBuilds;
    stat.frequencyPercent = Math.round(stat.frequency * 100);
    stat.normalizedScore = stat.weightedScore / totalWeight;
    stat.isCore = stat.frequency >= CORE_ITEM_THRESHOLD;
    
    // NOVO: Calcular score de "Ace Card" baseado em dados ricos
    stat.aceCardScore = calculateAceCardScore(stat);
  });
  
  // Log de estatísticas
  const withRichData = Object.values(itemStats).filter(s => s.hasRichData).length;
  const largeItems = Object.values(itemStats).filter(s => s.size === 'Large').length;
  console.log('[BUILD-ANALYZER] Frequência calculada:', {
    totalItens: Object.keys(itemStats).length,
    comDadosRicos: withRichData,
    itensLarge: largeItems
  });
  
  return itemStats;
}

/**
 * Calcula score base de Ace Card (usado na frequência)
 * O score final é recalculado em identifyAceCard com contexto do archetype
 */
function calculateAceCardScore(itemStat) {
  let score = 0;
  
  // Score base por tamanho (será refinado com contexto do archetype)
  if (itemStat.size === 'Large') score += 20;
  else if (itemStat.size === 'Medium') score += 5;
  
  // Frequência alta (base)
  if (itemStat.frequency >= 0.6) score += 15;
  else if (itemStat.frequency >= 0.4) score += 10;
  
  // Performance em builds 10-0
  const perfectAppearances = itemStat.appearances.filter(a => a.losses === 0).length;
  const perfectRatio = perfectAppearances / itemStat.appearances.length;
  if (perfectRatio > 0.5) score += 10;
  
  return score;
}

/**
 * Retorna os top N itens por frequência
 */
export function getTopItems(itemStats, n = 10) {
  return Object.values(itemStats)
    .sort((a, b) => b.weightedScore - a.weightedScore)
    .slice(0, n);
}

// ============================================================================
// ANÁLISE DE CO-OCORRÊNCIA (SINERGIAS)
// ============================================================================

/**
 * Calcula matriz de co-ocorrência entre itens
 * @param {Array} builds - Array de builds
 * @returns {Object} Matriz de co-ocorrência
 */
export function calculateCoOccurrence(builds) {
  if (!builds || builds.length === 0) return {};
  
  const coOccurrence = {};
  const itemCounts = {};
  
  builds.forEach(build => {
    const items = (build.items || []).map(normalizeItemName);
    
    // Contar cada item
    items.forEach(item => {
      itemCounts[item] = (itemCounts[item] || 0) + 1;
    });
    
    // Contar co-ocorrências (pares de itens)
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const pair = [items[i], items[j]].sort().join('|||');
        coOccurrence[pair] = (coOccurrence[pair] || 0) + 1;
      }
    }
  });
  
  // Calcular probabilidade condicional
  const synergies = [];
  
  Object.entries(coOccurrence).forEach(([pair, count]) => {
    const [item1, item2] = pair.split('|||');
    const count1 = itemCounts[item1] || 1;
    const count2 = itemCounts[item2] || 1;
    
    // P(B|A) = P(A∩B) / P(A)
    const probBGivenA = count / count1;
    const probAGivenB = count / count2;
    
    // Força da sinergia: média das probabilidades condicionais
    const synergyStrength = (probBGivenA + probAGivenB) / 2;
    
    // Lift: quanto a co-ocorrência é maior que o esperado por acaso
    const expectedCoOccurrence = (count1 * count2) / builds.length;
    const lift = count / expectedCoOccurrence;
    
    if (synergyStrength >= SYNERGY_THRESHOLD || lift > 2) {
      synergies.push({
        item1,
        item2,
        coOccurrenceCount: count,
        probBGivenA: Math.round(probBGivenA * 100),
        probAGivenB: Math.round(probAGivenB * 100),
        synergyStrength: Math.round(synergyStrength * 100),
        lift: Math.round(lift * 100) / 100,
        isStrong: synergyStrength >= 0.7 || lift > 3
      });
    }
  });
  
  // Ordenar por força da sinergia
  synergies.sort((a, b) => b.synergyStrength - a.synergyStrength);
  
  console.log('[BUILD-ANALYZER] Sinergias descobertas:', synergies.length);
  
  return {
    matrix: coOccurrence,
    itemCounts,
    synergies,
    topSynergies: synergies.slice(0, 20)
  };
}

// ============================================================================
// IDENTIFICAÇÃO DE ACE CARD (COM CONTEXTO DO ARCHETYPE)
// ============================================================================

/**
 * Identifica o Ace Card de uma build ou conjunto de builds
 * AGORA CONSIDERA O CONTEXTO DO ARCHETYPE/BUILDTYPE!
 * 
 * Critérios (em ordem de importância):
 * 1. Tags relacionadas ao buildType = +40 pontos (NOVO!)
 * 2. Tamanho Large = +35 pontos
 * 3. Aparece no nome da build = +30 pontos
 * 4. Especificidade = até +100 pontos
 * 5. Frequência alta = +25 pontos
 * 6. Tier alto = +15 pontos
 * 7. Comum em builds 10-0 = +15 pontos
 * 8. PENALIZAÇÃO: Item Large sem tag do archetype = -40 pontos
 */
export function identifyAceCard(builds, allBuildsStats = null, itemsMap = null) {
  if (!builds || builds.length === 0) return null;
  
  // Detectar o buildType dominante deste cluster
  const buildTypeCounts = {};
  builds.forEach(b => {
    const type = (b.buildType || '').toLowerCase();
    if (type && type !== 'unknown') {
      buildTypeCounts[type] = (buildTypeCounts[type] || 0) + 1;
    }
  });
  const dominantBuildType = Object.entries(buildTypeCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  
  console.log('[BUILD-ANALYZER] BuildType dominante:', dominantBuildType);
  
  // Mapear buildType para tags esperadas
  const buildTypeToTags = {
    'burn': ['burn', 'fire', 'flame', 'heat', 'incendiary'],
    'poison': ['poison', 'toxic', 'venom'],
    'crit': ['crit', 'critical', 'deadly'],
    'shield': ['shield', 'armor', 'barrier', 'block', 'fortify'],
    'freeze': ['freeze', 'ice', 'cold', 'frost', 'slow'],
    'heal': ['heal', 'life', 'regen', 'sustain', 'vampire', 'lifesteal'],
    'aquatic': ['aquatic', 'water', 'dive', 'depth'],
    'weapon': ['weapon', 'sword', 'blade', 'gun'],
    'charge': ['charge', 'energy', 'power'],
    'haste': ['haste', 'speed', 'fast', 'quick'],
    'food': ['food', 'eat', 'consume', 'hungry'],
    'tech': ['tech', 'robot', 'drone', 'mech'],
    'ammo': ['ammo', 'bullet', 'reload', 'magazine']
  };
  
  // Tags esperadas para este archetype
  const expectedTags = dominantBuildType ? (buildTypeToTags[dominantBuildType] || []) : [];
  
  // Calcular frequência com dados ricos
  const itemStats = calculateItemFrequency(builds, itemsMap);
  
  // Candidatos a Ace Card com pontuação
  const candidates = [];
  
  Object.entries(itemStats).forEach(([normalizedName, stats]) => {
    let score = 0;
    const reasons = [];
    
    // ========== CRITÉRIO PRINCIPAL: CONTEXTO DO ARCHETYPE ==========
    
    // Verificar se item tem tags relacionadas ao buildType
    const itemTags = stats.tags || [];
    const itemName = normalizedName.toLowerCase();
    const itemDesc = (stats.description || '').toLowerCase();
    
    const hasRelatedTag = expectedTags.some(tag => 
      itemTags.includes(tag) || 
      itemName.includes(tag) ||
      itemDesc.includes(tag)
    );
    
    if (hasRelatedTag && dominantBuildType) {
      score += 50;
      reasons.push(`Tags relacionadas ao archetype ${dominantBuildType}`);
    } else if (dominantBuildType && stats.size === 'Large' && expectedTags.length > 0) {
      // PENALIZAR itens Large que NÃO têm tags do archetype
      score -= 40;
      reasons.push(`Item Large sem tags de ${dominantBuildType} (penalizado)`);
    }
    
    // ========== OUTROS CRITÉRIOS ==========
    
    // Critério 2: É um item Large?
    if (stats.size === 'Large') {
      score += 35;
      reasons.push(`Item Large (${stats.tier || 'alto tier'})`);
    } else if (stats.size === 'Medium') {
      score += 10;
    }
    
    // Critério 3: Aparece no nome da build?
    const appearsInBuildType = builds.some(b => {
      const buildType = (b.buildType || '').toLowerCase();
      const itemWords = normalizedName.split(/\s+/);
      return itemWords.some(word => word.length > 3 && buildType.includes(word));
    });
    if (appearsInBuildType) {
      score += 30;
      reasons.push('Nome aparece no buildType');
    }
    
    // Critério 4: Especificidade (se temos stats globais)
    if (allBuildsStats) {
      const globalFreq = allBuildsStats[normalizedName]?.frequency || 0;
      const localFreq = stats.frequency;
      const specificity = localFreq / (globalFreq + 0.01);
      
      if (specificity > 2) {
        const specificityBonus = Math.min(25 * specificity, 100);
        score += specificityBonus;
        reasons.push(`Específico deste archetype (${Math.round(specificity)}x mais comum)`);
      }
    }
    
    // Critério 5: Frequência ponderada alta
    if (stats.frequency >= 0.6) {
      score += 25;
      reasons.push(`Alta frequência (${stats.frequencyPercent}%)`);
    } else if (stats.frequency >= 0.4) {
      score += 15;
      reasons.push(`Frequência moderada (${stats.frequencyPercent}%)`);
    }
    
    // Critério 6: Tier alto
    if (stats.tier) {
      const tierStr = stats.tier.toLowerCase();
      if (tierStr.includes('4') || tierStr.includes('5') || tierStr.includes('legendary')) {
        score += 15;
        reasons.push(`Tier alto: ${stats.tier}`);
      }
    }
    
    // Critério 7: Performance das builds onde aparece
    const avgLosses = stats.appearances.reduce((sum, a) => sum + (a.losses || 0), 0) / stats.appearances.length;
    if (avgLosses < 1) {
      score += 15;
      reasons.push('Comum em builds 10-0');
    }
    
    // Critério 8: damageType combina com buildType
    if (stats.damageType && dominantBuildType && stats.damageType === dominantBuildType) {
      score += 20;
      reasons.push(`Tipo de dano combina: ${stats.damageType}`);
    }
    
    // Penalizar itens muito genéricos (aparecem em TODOS os archetypes)
    if (allBuildsStats && allBuildsStats[normalizedName]?.frequency > 0.5) {
      score -= 30;
      reasons.push('Item muito genérico (penalizado)');
    }
    
    // Penalizar itens Small
    if (stats.size === 'Small') {
      score -= 15;
      reasons.push('Item Small (penalizado)');
    }
    
    candidates.push({
      name: stats.name,
      normalizedName,
      score,
      reasons,
      frequency: stats.frequencyPercent,
      size: stats.size,
      tier: stats.tier,
      tags: stats.tags,
      imageUrl: stats.imageUrl,
      hasRichData: stats.hasRichData,
      hasArchetypeTags: hasRelatedTag,
      archetypeContext: dominantBuildType
    });
  });
  
  // Ordenar por score
  candidates.sort((a, b) => b.score - a.score);
  
  const aceCard = candidates[0] || null;
  
  if (aceCard) {
    console.log('[BUILD-ANALYZER] Ace Card identificado:', {
      name: aceCard.name,
      score: aceCard.score,
      size: aceCard.size,
      hasArchetypeTags: aceCard.hasArchetypeTags,
      archetype: dominantBuildType,
      topReasons: aceCard.reasons.slice(0, 3)
    });
    
    // Log dos top 3 candidatos para debug
    console.log('[BUILD-ANALYZER] Top 3 candidatos:', candidates.slice(0, 3).map(c => ({
      name: c.name,
      score: c.score,
      hasArchetypeTags: c.hasArchetypeTags
    })));
  }
  
  return {
    aceCard,
    candidates: candidates.slice(0, 5),
    confidence: aceCard ? Math.min(100, Math.round(aceCard.score / 2)) : 0,
    archetypeContext: dominantBuildType
  };
}

// ============================================================================
// CLUSTERING DE BUILDS (ARCHETYPES) - COM DADOS RICOS
// ============================================================================

/**
 * Agrupa builds similares em clusters (archetypes)
 * Usa similaridade de Jaccard entre os itens das builds
 * AGORA COM DADOS RICOS para identificação precisa de Ace Cards
 */
export function clusterBuilds(builds, minClusterSize = 2, itemsMap = null) {
  if (!builds || builds.length < MIN_BUILDS_FOR_ANALYSIS) {
    return { clusters: [], unclustered: builds };
  }
  
  // Agrupar builds por buildType primeiro (se disponível)
  const byBuildType = {};
  builds.forEach((build, idx) => {
    const type = build.buildType?.toLowerCase() || 'unknown';
    if (!byBuildType[type]) {
      byBuildType[type] = [];
    }
    byBuildType[type].push({ build, idx });
  });
  
  // Criar clusters
  const clusters = [];
  
  Object.entries(byBuildType).forEach(([type, buildsInType]) => {
    if (buildsInType.length >= minClusterSize) {
      const clusterBuilds = buildsInType.map(b => b.build);
      
      // Usar itemsMap para análise rica
      const itemStats = calculateItemFrequency(clusterBuilds, itemsMap);
      const coOccurrence = calculateCoOccurrence(clusterBuilds);
      const aceCardAnalysis = identifyAceCard(clusterBuilds, null, itemsMap);
      
      // Separar itens por tamanho (usando dados ricos)
      const largeItems = Object.values(itemStats).filter(s => s.size === 'Large');
      const mediumItems = Object.values(itemStats).filter(s => s.size === 'Medium');
      const smallItems = Object.values(itemStats).filter(s => s.size === 'Small');
      
      clusters.push({
        name: type,
        displayName: formatBuildTypeName(type),
        builds: clusterBuilds,
        size: clusterBuilds.length,
        
        // Estatísticas do cluster
        itemStats,
        coreItems: Object.values(itemStats).filter(s => s.isCore),
        topItems: getTopItems(itemStats, 8),
        synergies: coOccurrence.topSynergies?.slice(0, 5) || [],
        
        // NOVO: Itens por tamanho
        largeItems: largeItems.sort((a, b) => b.frequency - a.frequency).slice(0, 3),
        mediumItems: mediumItems.sort((a, b) => b.frequency - a.frequency).slice(0, 5),
        smallItems: smallItems.sort((a, b) => b.frequency - a.frequency).slice(0, 5),
        
        // Ace Card (agora com dados ricos)
        aceCard: aceCardAnalysis?.aceCard,
        aceCardConfidence: aceCardAnalysis?.confidence,
        aceCardCandidates: aceCardAnalysis?.candidates?.slice(0, 3),
        
        // Performance média
        avgLosses: clusterBuilds.reduce((sum, b) => sum + (b.losses || 0), 0) / clusterBuilds.length,
        perfectRuns: clusterBuilds.filter(b => b.losses === 0).length
      });
    }
  });
  
  // Ordenar clusters por tamanho e performance
  clusters.sort((a, b) => {
    const scoreA = a.size * (1 - a.avgLosses / 10);
    const scoreB = b.size * (1 - b.avgLosses / 10);
    return scoreB - scoreA;
  });
  
  console.log('[BUILD-ANALYZER] Clusters criados:', clusters.length, 
    '| Itens com dados ricos:', clusters.reduce((sum, c) => sum + c.largeItems.length, 0), 'Large');
  
  return {
    clusters,
    totalBuilds: builds.length,
    clusterCoverage: clusters.reduce((sum, c) => sum + c.size, 0) / builds.length
  };
}

// ============================================================================
// ANÁLISE COMPLETA POR HERÓI (COM DADOS RICOS)
// ============================================================================

/**
 * Análise completa de um herói baseada em suas builds
 * AGORA CRUZA com dados ricos dos itens do banco
 * 
 * @param {Array} heroBuilds - Builds do herói
 * @param {Array} allBuilds - Todas as builds (para calcular especificidade)
 * @param {Array} itemsDatabase - Array de itens do banco (bazaar-complete-data.json)
 */
export function analyzeHero(heroBuilds, allBuilds = [], itemsDatabase = []) {
  if (!heroBuilds || heroBuilds.length < MIN_BUILDS_FOR_ANALYSIS) {
    console.log('[BUILD-ANALYZER] Builds insuficientes para análise');
    return null;
  }
  
  const hero = heroBuilds[0]?.hero || 'unknown';
  console.log('[BUILD-ANALYZER] Analisando herói:', hero, 'com', heroBuilds.length, 'builds');
  
  // CRIAR MAPA DE ITENS COM DADOS RICOS
  const itemsMap = createItemsMap(itemsDatabase);
  console.log('[BUILD-ANALYZER] Mapa de itens criado:', itemsMap.size, 'itens com dados ricos');
  
  // Stats globais (para calcular especificidade)
  const allBuildsStats = allBuilds.length > 0 ? calculateItemFrequency(allBuilds, itemsMap) : null;
  
  // Análises com dados ricos
  const itemStats = calculateItemFrequency(heroBuilds, itemsMap);
  const coOccurrence = calculateCoOccurrence(heroBuilds);
  const clustering = clusterBuilds(heroBuilds, 2, itemsMap);
  
  // Top itens gerais do herói (agora com dados ricos)
  const topItems = getTopItems(itemStats, 15);
  
  // Separar itens por tamanho
  const allItemStats = Object.values(itemStats);
  const largeItems = allItemStats.filter(s => s.size === 'Large').sort((a, b) => b.frequency - a.frequency);
  const mediumItems = allItemStats.filter(s => s.size === 'Medium').sort((a, b) => b.frequency - a.frequency);
  const smallItems = allItemStats.filter(s => s.size === 'Small').sort((a, b) => b.frequency - a.frequency);
  
  // Identificar enablers: itens frequentes (Medium/Small) que não são Ace Cards
  const enablers = [...mediumItems, ...smallItems].filter(item => {
    // Não é o Ace Card de nenhum cluster
    const isAceCard = clustering.clusters.some(c => 
      normalizeItemName(c.aceCard?.name) === normalizeItemName(item.name)
    );
    return !isAceCard && item.frequency >= 0.25;
  }).slice(0, 8);
  
  // Descobrir win conditions pelos padrões de itens E tags
  const winConditions = discoverWinConditions(heroBuilds, itemStats);
  
  // Fórmula de sucesso derivada dos dados
  const formula = {
    hero,
    sampleSize: heroBuilds.length,
    analyzedAt: new Date().toISOString(),
    dataQuality: {
      itemsWithRichData: allItemStats.filter(s => s.hasRichData).length,
      totalItems: allItemStats.length,
      richDataPercent: Math.round(allItemStats.filter(s => s.hasRichData).length / allItemStats.length * 100)
    },
    
    // Archetypes descobertos (com dados ricos)
    archetypes: clustering.clusters.map(c => ({
      name: c.displayName,
      size: c.size,
      percentage: Math.round(c.size / heroBuilds.length * 100),
      aceCard: c.aceCard ? {
        name: c.aceCard.name,
        frequency: c.aceCard.frequency,
        size: c.aceCard.size,
        tier: c.aceCard.tier,
        imageUrl: c.aceCard.imageUrl,
        confidence: c.aceCardConfidence
      } : null,
      // Outros candidatos a Ace Card
      otherAceCards: c.aceCardCandidates?.slice(1, 3).map(a => ({
        name: a.name,
        frequency: a.frequency,
        size: a.size,
        score: a.score
      })) || [],
      // Itens Large do cluster
      largeItems: c.largeItems?.map(i => ({
        name: i.name,
        frequency: i.frequencyPercent,
        imageUrl: i.imageUrl
      })) || [],
      coreItems: c.coreItems.slice(0, 5).map(i => ({
        name: i.name,
        frequency: i.frequencyPercent,
        size: i.size,
        imageUrl: i.imageUrl
      })),
      synergies: c.synergies.slice(0, 3),
      avgLosses: Math.round(c.avgLosses * 10) / 10,
      perfectRuns: c.perfectRuns
    })),
    
    // Top itens gerais (com dados ricos)
    topItems: topItems.slice(0, 10).map(i => ({
      name: i.name,
      frequency: i.frequencyPercent,
      size: i.size,
      tier: i.tier,
      tags: i.tags,
      isCore: i.isCore,
      imageUrl: i.imageUrl
    })),
    
    // Itens por tamanho
    itemsBySize: {
      large: largeItems.slice(0, 5).map(i => ({ name: i.name, frequency: i.frequencyPercent, imageUrl: i.imageUrl })),
      medium: mediumItems.slice(0, 8).map(i => ({ name: i.name, frequency: i.frequencyPercent, imageUrl: i.imageUrl })),
      small: smallItems.slice(0, 8).map(i => ({ name: i.name, frequency: i.frequencyPercent, imageUrl: i.imageUrl }))
    },
    
    // Enablers descobertos
    enablers: enablers.map(i => ({
      name: i.name,
      frequency: i.frequencyPercent,
      size: i.size,
      tags: i.tags,
      imageUrl: i.imageUrl
    })),
    
    // Win conditions descobertas
    winConditions,
    
    // Sinergias descobertas (estatísticas)
    synergies: coOccurrence.topSynergies?.slice(0, 10).map(s => ({
      items: [s.item1, s.item2],
      strength: s.synergyStrength,
      lift: s.lift,
      isStrong: s.isStrong
    })) || [],
    
    // Estatísticas gerais
    stats: {
      totalBuilds: heroBuilds.length,
      avgLosses: heroBuilds.reduce((sum, b) => sum + (b.losses || 0), 0) / heroBuilds.length,
      perfectRuns: heroBuilds.filter(b => b.losses === 0).length,
      uniqueItems: Object.keys(itemStats).length,
      archetypeCount: clustering.clusters.length,
      largeItemsFound: largeItems.length,
      mediumItemsFound: mediumItems.length,
      smallItemsFound: smallItems.length
    }
  };
  
  console.log('[BUILD-ANALYZER] Análise completa:', {
    archetypes: formula.archetypes.length,
    topItems: formula.topItems.length,
    synergies: formula.synergies.length,
    dataQuality: formula.dataQuality.richDataPercent + '%'
  });
  
  return formula;
}

/**
 * Descobre win conditions pelos padrões de itens E TAGS dos dados ricos
 */
function discoverWinConditions(builds, itemStats) {
  const conditions = [];
  
  // Padrões a detectar
  const patterns = [
    { pattern: /burn|fire|flame|heat|incendiary/i, name: 'Burn', color: '#f97316', tag: 'burn' },
    { pattern: /poison|toxic|venom/i, name: 'Poison', color: '#22c55e', tag: 'poison' },
    { pattern: /crit|critical|deadly/i, name: 'Crit', color: '#eab308', tag: 'crit' },
    { pattern: /shield|armor|barrier|fortify/i, name: 'Shield', color: '#3b82f6', tag: 'shield' },
    { pattern: /freeze|ice|cold|frost/i, name: 'Freeze', color: '#06b6d4', tag: 'freeze' },
    { pattern: /heal|life|regen|sustain|vampire/i, name: 'Sustain', color: '#ec4899', tag: 'heal' },
    { pattern: /charge|energy|power/i, name: 'Charge', color: '#8b5cf6', tag: 'charge' },
    { pattern: /haste|speed|fast|quick/i, name: 'Haste', color: '#84cc16', tag: 'haste' },
    { pattern: /slow|heavy/i, name: 'Slow', color: '#6b7280', tag: 'slow' },
    { pattern: /weapon|sword|blade|gun/i, name: 'Weapon', color: '#ef4444', tag: 'weapon' },
    { pattern: /ammo|bullet|reload/i, name: 'Ammo', color: '#a78bfa', tag: 'ammo' },
    { pattern: /multicast|multi/i, name: 'Multicast', color: '#f472b6', tag: 'multicast' },
    { pattern: /aquatic|water|dive|depth/i, name: 'Aquatic', color: '#0ea5e9', tag: 'aquatic' }
  ];
  
  // Contar itens que matcham cada padrão (por nome E por tag)
  const patternCounts = {};
  
  Object.entries(itemStats).forEach(([name, stats]) => {
    patterns.forEach(p => {
      // Match por nome
      const nameMatch = p.pattern.test(name);
      // Match por tag (dados ricos)
      const tagMatch = stats.tags?.includes(p.tag);
      // Match por damageType
      const damageMatch = stats.damageType === p.tag;
      
      if (nameMatch || tagMatch || damageMatch) {
        if (!patternCounts[p.name]) {
          patternCounts[p.name] = { 
            ...p, 
            count: 0, 
            totalFrequency: 0, 
            items: [],
            matchTypes: { name: 0, tag: 0, damage: 0 }
          };
        }
        patternCounts[p.name].count++;
        patternCounts[p.name].totalFrequency += stats.frequency;
        patternCounts[p.name].items.push(stats.name);
        
        // Registrar tipo de match
        if (nameMatch) patternCounts[p.name].matchTypes.name++;
        if (tagMatch) patternCounts[p.name].matchTypes.tag++;
        if (damageMatch) patternCounts[p.name].matchTypes.damage++;
      }
    });
  });
  
  // Também checar buildTypes
  const buildTypeCounts = {};
  builds.forEach(b => {
    const type = (b.buildType || '').toLowerCase();
    patterns.forEach(p => {
      if (p.pattern.test(type)) {
        buildTypeCounts[p.name] = (buildTypeCounts[p.name] || 0) + 1;
      }
    });
  });
  
  // Combinar e ordenar
  Object.entries(patternCounts).forEach(([name, data]) => {
    const buildTypeCount = buildTypeCounts[name] || 0;
    const score = data.totalFrequency + (buildTypeCount / builds.length) * 2;
    
    if (score > 0.2) { // Threshold um pouco menor para pegar mais patterns
      conditions.push({
        name: data.name,
        color: data.color,
        score: Math.round(score * 100),
        itemCount: data.count,
        buildTypeMatches: buildTypeCount,
        sampleItems: data.items.slice(0, 4),
        matchQuality: data.matchTypes // Mostra se match foi por nome, tag ou damage
      });
    }
  });
  
  conditions.sort((a, b) => b.score - a.score);
  
  return conditions.slice(0, 5);
}

// ============================================================================
// RECOMENDAÇÕES INTELIGENTES
// ============================================================================

/**
 * Gera recomendações baseadas no board atual do jogador
 */
export function generateRecommendations(currentItems, heroFormula, itemsDatabase = []) {
  if (!heroFormula) {
    return { items: [], message: 'Importe builds para gerar recomendações' };
  }
  
  const currentItemsNormalized = new Set(currentItems.map(i => normalizeItemName(typeof i === 'string' ? i : i.name)));
  const itemsMap = new Map(itemsDatabase.map(i => [normalizeItemName(i.name), i]));
  
  const recommendations = {
    items: [],
    nextStep: '',
    currentArchetype: null,
    matchedArchetype: null,
    archetypeMatch: 0
  };
  
  // Identificar qual archetype o jogador está seguindo
  if (heroFormula.archetypes && heroFormula.archetypes.length > 0) {
    let bestMatch = null;
    let bestMatchScore = 0;
    
    heroFormula.archetypes.forEach(arch => {
      const archItems = new Set([
        arch.aceCard?.name,
        ...(arch.coreItems?.map(i => i.name) || [])
      ].filter(Boolean).map(normalizeItemName));
      
      const matchCount = [...currentItemsNormalized].filter(i => archItems.has(i)).length;
      const matchScore = matchCount / Math.max(archItems.size, 1);
      
      if (matchScore > bestMatchScore) {
        bestMatchScore = matchScore;
        bestMatch = arch;
      }
    });
    
    if (bestMatchScore > 0.1) {
      recommendations.matchedArchetype = bestMatch;
      recommendations.archetypeMatch = Math.round(bestMatchScore * 100);
    }
  }
  
  // Determinar o que o jogador precisa
  const hasAceCard = recommendations.matchedArchetype?.aceCard && 
    currentItemsNormalized.has(normalizeItemName(recommendations.matchedArchetype.aceCard.name));
  
  // Sugerir itens
  if (recommendations.matchedArchetype) {
    // Seguindo um archetype específico
    const arch = recommendations.matchedArchetype;
    
    if (!hasAceCard && arch.aceCard) {
      // Precisa do Ace Card
      recommendations.nextStep = `Procure ${arch.aceCard.name} - o item principal deste archetype`;
      
      const aceItemData = itemsMap.get(normalizeItemName(arch.aceCard.name));
      recommendations.items.push({
        name: arch.aceCard.name,
        role: 'Ace Card',
        priority: 'Crítica',
        reason: `Item principal do archetype ${arch.name}`,
        frequency: arch.aceCard.frequency,
        imageUrl: aceItemData?.imageUrl
      });
    } else {
      recommendations.nextStep = hasAceCard 
        ? 'Adicione enablers para potencializar seu Ace Card'
        : 'Continue montando a build com os itens core';
    }
    
    // Adicionar itens core que faltam
    arch.coreItems?.forEach(item => {
      if (!currentItemsNormalized.has(normalizeItemName(item.name)) && recommendations.items.length < 6) {
        const itemData = itemsMap.get(normalizeItemName(item.name));
        recommendations.items.push({
          name: item.name,
          role: hasAceCard ? 'Enabler' : 'Core Item',
          priority: item.frequency >= 50 ? 'Alta' : 'Média',
          reason: `Aparece em ${item.frequency}% das builds ${arch.name}`,
          frequency: item.frequency,
          imageUrl: itemData?.imageUrl
        });
      }
    });
    
    // Adicionar sinergias relevantes
    arch.synergies?.forEach(syn => {
      const hasItem1 = currentItemsNormalized.has(normalizeItemName(syn.items?.[0]));
      const hasItem2 = currentItemsNormalized.has(normalizeItemName(syn.items?.[1]));
      
      if (hasItem1 && !hasItem2 && recommendations.items.length < 6) {
        const itemData = itemsMap.get(normalizeItemName(syn.items[1]));
        recommendations.items.push({
          name: syn.items[1],
          role: 'Sinergia',
          priority: syn.isStrong ? 'Alta' : 'Média',
          reason: `${syn.strength}% de sinergia com ${syn.items[0]}`,
          frequency: null,
          imageUrl: itemData?.imageUrl
        });
      } else if (hasItem2 && !hasItem1 && recommendations.items.length < 6) {
        const itemData = itemsMap.get(normalizeItemName(syn.items[0]));
        recommendations.items.push({
          name: syn.items[0],
          role: 'Sinergia',
          priority: syn.isStrong ? 'Alta' : 'Média',
          reason: `${syn.strength}% de sinergia com ${syn.items[1]}`,
          frequency: null,
          imageUrl: itemData?.imageUrl
        });
      }
    });
  } else {
    // Não está seguindo nenhum archetype - sugerir os mais populares
    recommendations.nextStep = 'Escolha um archetype para focar sua build';
    
    heroFormula.archetypes?.slice(0, 3).forEach(arch => {
      if (arch.aceCard && recommendations.items.length < 6) {
        const itemData = itemsMap.get(normalizeItemName(arch.aceCard.name));
        recommendations.items.push({
          name: arch.aceCard.name,
          role: `Ace Card (${arch.name})`,
          priority: 'Alta',
          reason: `Archetype ${arch.name} - ${arch.percentage}% das builds`,
          frequency: arch.aceCard.frequency,
          imageUrl: itemData?.imageUrl
        });
      }
    });
  }
  
  // Limitar e ordenar
  recommendations.items = recommendations.items
    .slice(0, 6)
    .sort((a, b) => {
      const priorityOrder = { 'Crítica': 0, 'Alta': 1, 'Média': 2 };
      return (priorityOrder[a.priority] || 3) - (priorityOrder[b.priority] || 3);
    });
  
  console.log('[BUILD-ANALYZER] Recomendações geradas:', recommendations.items.length);
  
  return recommendations;
}

/**
 * Analisa o board atual do jogador
 */
export function analyzeCurrentBoard(currentItems, heroFormula, itemsDatabase = []) {
  if (!currentItems || currentItems.length === 0) {
    return null;
  }
  
  const itemsMap = new Map(itemsDatabase.map(i => [normalizeItemName(i.name), i]));
  const currentItemsNormalized = currentItems.map(i => {
    const name = typeof i === 'string' ? i : i.name;
    return {
      name,
      normalized: normalizeItemName(name),
      data: itemsMap.get(normalizeItemName(name))
    };
  });
  
  // Identificar o Ace Card atual (item Large ou mais específico)
  let aceCard = null;
  let enablers = [];
  let supporters = [];
  
  currentItemsNormalized.forEach(item => {
    const isLarge = item.data?.size === 'Large';
    const isInArchetypeAce = heroFormula?.archetypes?.some(a => 
      normalizeItemName(a.aceCard?.name) === item.normalized
    );
    
    if (isLarge || isInArchetypeAce) {
      if (!aceCard) {
        aceCard = {
          name: item.name,
          imageUrl: item.data?.imageUrl,
          size: item.data?.size
        };
      } else {
        enablers.push({
          name: item.name,
          imageUrl: item.data?.imageUrl
        });
      }
    } else {
      // Verificar se é enabler (aparece nos enablers do herói)
      const isEnabler = heroFormula?.enablers?.some(e => 
        normalizeItemName(e.name) === item.normalized
      );
      
      if (isEnabler) {
        enablers.push({
          name: item.name,
          imageUrl: item.data?.imageUrl
        });
      } else {
        supporters.push({
          name: item.name,
          imageUrl: item.data?.imageUrl
        });
      }
    }
  });
  
  // Detectar win conditions do board atual
  const winConditions = [];
  if (heroFormula?.winConditions) {
    heroFormula.winConditions.forEach(wc => {
      const hasRelatedItem = currentItemsNormalized.some(item => 
        wc.sampleItems?.some(sample => 
          normalizeItemName(sample) === item.normalized ||
          item.normalized.includes(wc.name.toLowerCase())
        )
      );
      
      if (hasRelatedItem) {
        winConditions.push(wc);
      }
    });
  }
  
  // Detectar sinergias ativas
  const activeSynergies = [];
  if (heroFormula?.synergies) {
    heroFormula.synergies.forEach(syn => {
      const hasItem1 = currentItemsNormalized.some(i => normalizeItemName(syn.items[0]) === i.normalized);
      const hasItem2 = currentItemsNormalized.some(i => normalizeItemName(syn.items[1]) === i.normalized);
      
      if (hasItem1 && hasItem2) {
        activeSynergies.push({
          name: `${syn.items[0]} + ${syn.items[1]}`,
          strength: syn.strength,
          isStrong: syn.isStrong
        });
      }
    });
  }
  
  // Identificar archetype mais próximo
  let matchedArchetype = null;
  let archetypeMatch = 0;
  
  if (heroFormula?.archetypes) {
    heroFormula.archetypes.forEach(arch => {
      const archItems = [
        arch.aceCard?.name,
        ...(arch.coreItems?.map(i => i.name) || [])
      ].filter(Boolean).map(normalizeItemName);
      
      const matchCount = currentItemsNormalized.filter(i => archItems.includes(i.normalized)).length;
      const match = archItems.length > 0 ? matchCount / archItems.length : 0;
      
      if (match > archetypeMatch) {
        archetypeMatch = match;
        matchedArchetype = arch;
      }
    });
  }
  
  return {
    aceCard,
    enablers,
    supporters,
    winConditions,
    synergies: activeSynergies,
    archetype: matchedArchetype?.name || 'Indefinido',
    archetypeMatch: Math.round(archetypeMatch * 100),
    strengths: generateStrengths(aceCard, enablers, activeSynergies, winConditions),
    weaknesses: generateWeaknesses(aceCard, enablers, winConditions, matchedArchetype)
  };
}

/**
 * Gera lista de pontos fortes
 */
function generateStrengths(aceCard, enablers, synergies, winConditions) {
  const strengths = [];
  
  if (aceCard) {
    strengths.push(`Ace Card definido: ${aceCard.name}`);
  }
  
  if (enablers.length >= 2) {
    strengths.push(`${enablers.length} enablers ativos`);
  }
  
  if (synergies.length > 0) {
    const strongSynergies = synergies.filter(s => s.isStrong);
    if (strongSynergies.length > 0) {
      strengths.push(`${strongSynergies.length} sinergia(s) forte(s)`);
    }
  }
  
  winConditions.forEach(wc => {
    strengths.push(`Win condition: ${wc.name}`);
  });
  
  return strengths.slice(0, 4);
}

/**
 * Gera lista de pontos fracos
 */
function generateWeaknesses(aceCard, enablers, winConditions, archetype) {
  const weaknesses = [];
  
  if (!aceCard) {
    weaknesses.push('Falta Ace Card (item principal)');
  }
  
  if (enablers.length < 2) {
    weaknesses.push('Poucos enablers');
  }
  
  if (winConditions.length === 0) {
    weaknesses.push('Win condition não definida');
  }
  
  if (!archetype) {
    weaknesses.push('Build sem foco definido');
  }
  
  return weaknesses.slice(0, 4);
}

// ============================================================================
// UTILITÁRIOS
// ============================================================================

/**
 * Normaliza nome de item para comparação
 */
function normalizeItemName(name) {
  if (!name) return '';
  return name.toLowerCase().trim().replace(/['']/g, "'");
}

/**
 * Calcula similaridade de Jaccard entre dois conjuntos
 */
function jaccardSimilarity(arr1, arr2) {
  const set1 = new Set(arr1.map(normalizeItemName));
  const set2 = new Set(arr2.map(normalizeItemName));
  
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);
  
  return union.size > 0 ? intersection.size / union.size : 0;
}

/**
 * Formata nome do buildType para exibição
 */
function formatBuildTypeName(type) {
  if (!type) return 'Unknown';
  return type
    .split(/[-_\s]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  // Criação de mapa de itens
  createItemsMap,
  
  // Análises
  calculateItemFrequency,
  calculateCoOccurrence,
  identifyAceCard,
  clusterBuilds,
  analyzeHero,
  
  // Recomendações
  generateRecommendations,
  analyzeCurrentBoard,
  
  // Utilitários
  getTopItems,
  
  // Constantes
  PERFORMANCE_WEIGHTS,
  CORE_ITEM_THRESHOLD,
  SYNERGY_THRESHOLD,
  MIN_BUILDS_FOR_ANALYSIS
};
