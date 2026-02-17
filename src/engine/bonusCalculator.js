/**
 * bonusCalculator.js - Engine de cálculo de bônus e sinergias
 * Calcula dinamicamente os bônus de cada item baseado em posição, skills e outros itens
 * @version 3.0.0
 */

console.log('[BONUS-ENGINE] Inicializando engine de cálculo de bônus v3.0.0');

// Constantes de tiers e seus multiplicadores
export const TIER_MULTIPLIERS = {
  bronze: 1.0,
  silver: 1.25,
  gold: 1.5,
  platinum: 2.0,
  diamond: 2.5
};

// Tipos de bônus possíveis
export const BONUS_TYPES = {
  DAMAGE: 'damage',
  CRIT_CHANCE: 'critChance',
  CRIT_DAMAGE: 'critDamage',
  HEAL: 'heal',
  SHIELD: 'shield',
  BURN: 'burn',
  POISON: 'poison',
  FREEZE: 'freeze',
  SLOW: 'slow',
  HASTE: 'haste',
  COOLDOWN: 'cooldown',
  GOLD: 'gold',
  CHARGE: 'charge',
  LIFESTEAL: 'lifesteal'
};

// Estrutura base de stats de um item
const createBaseStats = () => ({
  damage: 0,
  critChance: 0,
  critDamage: 0,
  heal: 0,
  shield: 0,
  burn: 0,
  poison: 0,
  freeze: 0,
  slow: 0,
  haste: 0,
  cooldown: 0,
  gold: 0,
  charge: 0,
  lifesteal: 0
});

/**
 * Calcula os bônus totais de um item considerando sua posição no board
 * @param {Object} item - Item do board
 * @param {number} position - Posição do item no board (0-indexed)
 * @param {Array} board - Array completo do board
 * @param {Array} skills - Skills ativas
 * @returns {Object} Stats calculadas do item
 */
export function calculateItemBonus(item, position, board, skills = []) {
  console.log(`[BONUS-ENGINE] Calculando bônus para item: ${item.name} na posição ${position}`);
  
  if (!item) {
    console.warn('[BONUS-ENGINE] Item inválido');
    return createBaseStats();
  }

  const stats = createBaseStats();
  const tierMultiplier = TIER_MULTIPLIERS[item.tier?.toLowerCase()] || 1.0;
  
  // Aplicar stats base do item
  if (item.baseStats) {
    Object.keys(item.baseStats).forEach(stat => {
      if (stats.hasOwnProperty(stat)) {
        stats[stat] = item.baseStats[stat] * tierMultiplier;
      }
    });
  }

  // Aplicar bônus de enchant
  if (item.enchant) {
    const enchantBonus = calculateEnchantBonus(item.enchant, item);
    Object.keys(enchantBonus).forEach(stat => {
      stats[stat] += enchantBonus[stat];
    });
    console.log(`[BONUS-ENGINE] Enchant ${item.enchant} aplicado:`, enchantBonus);
  }

  // Aplicar bônus de skills posicionais
  const skillBonuses = calculateSkillBonuses(item, position, board, skills);
  Object.keys(skillBonuses).forEach(stat => {
    stats[stat] += skillBonuses[stat];
  });

  // Aplicar sinergias com outros itens no board
  const synergyBonuses = calculateSynergyBonuses(item, position, board);
  Object.keys(synergyBonuses).forEach(stat => {
    stats[stat] += synergyBonuses[stat];
  });

  console.log(`[BONUS-ENGINE] Stats finais de ${item.name}:`, stats);
  return stats;
}

/**
 * Calcula bônus de enchant
 */
function calculateEnchantBonus(enchant, item) {
  console.log(`[BONUS-ENGINE] Calculando bônus de enchant: ${enchant}`);
  
  const bonuses = createBaseStats();
  
  const enchantEffects = {
    // Enchants de dano
    'deadly': { damage: 15, critChance: 10 },
    'fiery': { damage: 10, burn: 20 },
    'venomous': { damage: 5, poison: 25 },
    'frost': { damage: 10, freeze: 15, slow: 10 },
    
    // Enchants defensivos
    'fortified': { shield: 30 },
    'regenerating': { heal: 20 },
    'vampiric': { lifesteal: 15 },
    
    // Enchants de utilidade
    'swift': { haste: 20, cooldown: -10 },
    'golden': { gold: 25 },
    'charged': { charge: 30 },
    
    // Enchants de crit
    'precise': { critChance: 15 },
    'devastating': { critDamage: 30 },
    'lethal': { critChance: 10, critDamage: 20 }
  };

  const effect = enchantEffects[enchant.toLowerCase()];
  if (effect) {
    Object.keys(effect).forEach(stat => {
      bonuses[stat] = effect[stat];
    });
  }

  return bonuses;
}

/**
 * Calcula bônus de skills baseado na posição do item
 */
function calculateSkillBonuses(item, position, board, skills) {
  console.log(`[BONUS-ENGINE] Calculando bônus de ${skills.length} skills para posição ${position}`);
  
  const bonuses = createBaseStats();
  const boardLength = board.filter(Boolean).length;
  const isLeftmost = position === 0;
  const isRightmost = position === boardLength - 1;
  
  skills.forEach(skill => {
    if (!skill || !skill.effect) return;
    
    const skillMultiplier = TIER_MULTIPLIERS[skill.tier?.toLowerCase()] || 1.0;
    
    // Skills que afetam item mais à esquerda
    if (skill.effect.target === 'leftmost' && isLeftmost) {
      applySkillEffect(skill.effect, bonuses, skillMultiplier);
      console.log(`[BONUS-ENGINE] Skill ${skill.name} aplicada (leftmost)`);
    }
    
    // Skills que afetam item mais à direita
    if (skill.effect.target === 'rightmost' && isRightmost) {
      applySkillEffect(skill.effect, bonuses, skillMultiplier);
      console.log(`[BONUS-ENGINE] Skill ${skill.name} aplicada (rightmost)`);
    }
    
    // Skills que afetam todos os itens
    if (skill.effect.target === 'all') {
      applySkillEffect(skill.effect, bonuses, skillMultiplier);
      console.log(`[BONUS-ENGINE] Skill ${skill.name} aplicada (all)`);
    }
    
    // Skills que afetam itens adjacentes
    if (skill.effect.target === 'adjacent') {
      const skillPosition = board.findIndex(b => b?.isSkillSource);
      if (Math.abs(skillPosition - position) === 1) {
        applySkillEffect(skill.effect, bonuses, skillMultiplier);
        console.log(`[BONUS-ENGINE] Skill ${skill.name} aplicada (adjacent)`);
      }
    }
    
    // Skills que afetam por tipo de item
    if (skill.effect.targetType && item.type === skill.effect.targetType) {
      applySkillEffect(skill.effect, bonuses, skillMultiplier);
      console.log(`[BONUS-ENGINE] Skill ${skill.name} aplicada (type: ${item.type})`);
    }
    
    // Skills que afetam por tag
    if (skill.effect.targetTag && item.tags?.includes(skill.effect.targetTag)) {
      applySkillEffect(skill.effect, bonuses, skillMultiplier);
      console.log(`[BONUS-ENGINE] Skill ${skill.name} aplicada (tag: ${skill.effect.targetTag})`);
    }
  });

  return bonuses;
}

/**
 * Aplica efeito de skill aos bônus
 */
function applySkillEffect(effect, bonuses, multiplier) {
  if (effect.bonuses) {
    Object.keys(effect.bonuses).forEach(stat => {
      if (bonuses.hasOwnProperty(stat)) {
        bonuses[stat] += effect.bonuses[stat] * multiplier;
      }
    });
  }
}

/**
 * Calcula bônus de sinergia entre itens
 */
function calculateSynergyBonuses(item, position, board) {
  console.log(`[BONUS-ENGINE] Calculando sinergias para ${item.name}`);
  
  const bonuses = createBaseStats();
  
  if (!item.synergies || item.synergies.length === 0) {
    return bonuses;
  }

  // Verificar quais itens sinérgicos estão no board
  const boardItemNames = board
    .filter(Boolean)
    .map(b => b.name?.toLowerCase());

  item.synergies.forEach(synergy => {
    const synergyName = synergy.toLowerCase();
    if (boardItemNames.includes(synergyName)) {
      // Bônus de sinergia padrão
      bonuses.damage += 5;
      bonuses.critChance += 2;
      console.log(`[BONUS-ENGINE] Sinergia encontrada: ${item.name} + ${synergy}`);
    }
  });

  // Bônus por itens adjacentes do mesmo tipo
  const leftItem = position > 0 ? board[position - 1] : null;
  const rightItem = position < board.length - 1 ? board[position + 1] : null;

  if (leftItem?.type === item.type || rightItem?.type === item.type) {
    bonuses.damage += 3;
    console.log(`[BONUS-ENGINE] Bônus de adjacência por tipo`);
  }

  return bonuses;
}

/**
 * Calcula as estatísticas totais do board
 */
export function calculateBoardStats(board, skills) {
  console.log(`[BONUS-ENGINE] Calculando stats do board completo (${board.filter(Boolean).length} itens)`);
  
  const totalStats = createBaseStats();
  const itemStats = [];

  board.forEach((item, position) => {
    if (!item) return;
    
    const stats = calculateItemBonus(item, position, board, skills);
    itemStats.push({
      item,
      position,
      stats
    });

    // Somar ao total
    Object.keys(stats).forEach(stat => {
      totalStats[stat] += stats[stat];
    });
  });

  console.log('[BONUS-ENGINE] Stats totais do board:', totalStats);
  
  return {
    totalStats,
    itemStats
  };
}

/**
 * Analisa a build e sugere melhorias
 */
export function analyzeBuild(board, skills, bank, metaBuilds) {
  console.log('[BONUS-ENGINE] Analisando build atual');
  
  const analysis = {
    currentStrength: 0,
    recommendations: [],
    missingItems: [],
    missingSkills: [],
    suggestedSwaps: []
  };

  // Calcular força atual
  const { totalStats } = calculateBoardStats(board, skills);
  analysis.currentStrength = calculateBuildStrength(totalStats);

  // Encontrar a build meta mais próxima
  const closestMeta = findClosestMetaBuild(board, metaBuilds);
  
  if (closestMeta) {
    console.log(`[BONUS-ENGINE] Build meta mais próxima: ${closestMeta.build.name}`);
    
    // Identificar itens faltantes
    const currentItemIds = board.filter(Boolean).map(i => i.id);
    closestMeta.build.coreItems?.forEach(itemId => {
      if (!currentItemIds.includes(itemId)) {
        analysis.missingItems.push({
          id: itemId,
          priority: closestMeta.build.itemPriority?.[itemId] || 'medium',
          sources: getItemSources(itemId)
        });
      }
    });

    // Identificar skills faltantes
    const currentSkillIds = skills.filter(Boolean).map(s => s.id);
    closestMeta.build.coreSkills?.forEach(skillId => {
      if (!currentSkillIds.includes(skillId)) {
        analysis.missingSkills.push({
          id: skillId,
          priority: closestMeta.build.skillPriority?.[skillId] || 'medium',
          sources: getSkillSources(skillId)
        });
      }
    });

    // Sugerir trocas do banco
    if (bank && bank.length > 0) {
      analysis.suggestedSwaps = suggestSwaps(board, bank, closestMeta.build);
    }

    // Gerar recomendações
    analysis.recommendations = generateRecommendations(board, skills, closestMeta.build, totalStats);
  }

  // Ordenar itens faltantes por prioridade
  analysis.missingItems.sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return (priorityOrder[a.priority] || 2) - (priorityOrder[b.priority] || 2);
  });

  console.log('[BONUS-ENGINE] Análise completa:', analysis);
  return analysis;
}

/**
 * Calcula a força de uma build baseada nos stats
 */
function calculateBuildStrength(stats) {
  // Pesos para cada stat
  const weights = {
    damage: 2.0,
    critChance: 1.5,
    critDamage: 1.2,
    heal: 0.8,
    shield: 0.8,
    burn: 1.5,
    poison: 1.3,
    freeze: 1.0,
    slow: 0.7,
    haste: 1.0,
    cooldown: 1.2,
    charge: 1.0,
    lifesteal: 1.0,
    gold: 0.3
  };

  let strength = 0;
  Object.keys(stats).forEach(stat => {
    strength += (stats[stat] || 0) * (weights[stat] || 1);
  });

  return Math.round(strength);
}

/**
 * Encontra a build meta mais próxima da configuração atual
 */
function findClosestMetaBuild(board, metaBuilds) {
  if (!metaBuilds || metaBuilds.length === 0) return null;

  const currentItemIds = new Set(board.filter(Boolean).map(i => i.id));
  
  let bestMatch = null;
  let bestScore = -1;

  metaBuilds.forEach(build => {
    let score = 0;
    const totalCoreItems = build.coreItems?.length || 0;
    
    build.coreItems?.forEach(itemId => {
      if (currentItemIds.has(itemId)) {
        score += 1;
      }
    });

    // Normalizar score
    const normalizedScore = totalCoreItems > 0 ? score / totalCoreItems : 0;

    if (normalizedScore > bestScore) {
      bestScore = normalizedScore;
      bestMatch = { build, score: normalizedScore };
    }
  });

  return bestMatch;
}

/**
 * Retorna as fontes possíveis de um item
 */
function getItemSources(itemId) {
  // TODO: Implementar busca real de fontes
  const sources = {
    default: ['Shop (qualquer dia)', 'Drops de monstros']
  };
  
  return sources[itemId] || sources.default;
}

/**
 * Retorna as fontes possíveis de uma skill
 */
function getSkillSources(skillId) {
  return ['Nível up', 'Eventos especiais', 'Drops'];
}

/**
 * Sugere trocas entre board e banco
 */
function suggestSwaps(board, bank, targetBuild) {
  const swaps = [];
  
  bank.forEach(bankItem => {
    if (!bankItem) return;
    
    // Verificar se item do banco está na build meta
    if (targetBuild.coreItems?.includes(bankItem.id)) {
      // Encontrar item no board que pode ser substituído
      board.forEach((boardItem, position) => {
        if (!boardItem) return;
        if (!targetBuild.coreItems?.includes(boardItem.id)) {
          swaps.push({
            from: boardItem,
            to: bankItem,
            position,
            reason: `${bankItem.name} é core na build ${targetBuild.name}`
          });
        }
      });
    }
  });

  return swaps.slice(0, 3); // Limitar a 3 sugestões
}

/**
 * Gera recomendações baseadas na análise
 */
function generateRecommendations(board, skills, targetBuild, currentStats) {
  const recommendations = [];

  // Verificar se está faltando dano
  if (currentStats.damage < 50) {
    recommendations.push({
      type: 'warning',
      title: 'Dano Baixo',
      text: 'Considere adicionar mais itens de dano ou skills que bufam damage.'
    });
  }

  // Verificar equilíbrio
  if (currentStats.shield > 0 && currentStats.heal === 0) {
    recommendations.push({
      type: 'tip',
      title: 'Adicione Sustain',
      text: 'Você tem shield mas sem heal. Considere itens com lifesteal ou heal.'
    });
  }

  // Verificar sinergias ativas
  const boardItems = board.filter(Boolean);
  const uniqueTypes = new Set(boardItems.map(i => i.type));
  if (uniqueTypes.size > 4) {
    recommendations.push({
      type: 'warning',
      title: 'Foco na Build',
      text: 'Muitos tipos de itens diferentes. Tente focar em 2-3 tipos para maximizar sinergias.'
    });
  }

  return recommendations;
}

export default {
  calculateItemBonus,
  calculateBoardStats,
  analyzeBuild,
  TIER_MULTIPLIERS,
  BONUS_TYPES
};
