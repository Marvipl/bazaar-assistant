/**
 * SmartRecommendation.jsx - Recomendação Inteligente de Builds
 * Usa dados da comunidade para sugerir itens e builds baseado no estado atual do jogador
 * @version 1.1.0 - Sugestões de skills baseadas no buildType
 */

import React, { useState, useMemo, useCallback } from 'react';
import { findSimilarBuilds, suggestNextItems, analyzeBuilds } from '../../services/buildScraper';

console.log('[SMART-RECOMMENDATION] Componente carregado v1.1.0');

// Mapeamento de buildType para skills recomendadas
// Baseado em sinergias comuns do jogo
const BUILD_TYPE_SKILLS = {
  // Builds de Burn
  'burn': {
    keywords: ['burn', 'fire', 'flame', 'incendiary', 'ember'],
    skills: {
      vanessa: ['Tracer Fire', 'Powder Monkey', 'Firestarter', 'Heated Rounds'],
      stelle: ['Burn Engine', 'Fire Trail', 'Combustion'],
      mak: ['Toxic Flame', 'Burning Brew'],
      jules: ['Flambé', 'Hot Pot', 'Spicy'],
      any: ['Pyromaniac', 'Ignite', 'Spreading Flames']
    }
  },
  // Builds de Burst (dano alto instantâneo)
  'burst': {
    keywords: ['burst', 'spike', 'nuke', 'oneshot', 'big damage'],
    skills: {
      vanessa: ['Tracer Fire', "Pirate's Code", 'Heavy Rounds', 'Broadside'],
      dooley: ['Shatter', 'Overcharge', 'Critical Core', 'Power Spike'],
      mak: ['Strength Potion', 'Concentrated Dose', 'Potent Mix'],
      stelle: ['Stellar Forge', 'Starlight', 'Meteor Strike'],
      jules: ['Master Chef', 'Food Crit', 'Hearty Meal'],
      pygmalien: ['Golem Smash', 'Heavy Hands'],
      any: ['Critical Eye', 'Executioner', 'Heavy Hitter', 'Deadly Precision']
    }
  },
  // Builds de Self-Poison (Mak)
  'self-poison': {
    keywords: ['self-poison', 'self poison', 'selfpoison', 'masochist'],
    skills: {
      mak: ['Toxic Resilience', 'Pain Threshold', 'Venomous Blood', 'Alchemical Immunity', 'Poison Resistance'],
      any: ['Vampirism', 'Regeneration', 'Resilience', 'Second Wind']
    }
  },
  // Builds de Dooltron (Dooley)
  'dooltron': {
    keywords: ['dooltron', 'dool', 'mech', 'robot'],
    skills: {
      dooley: ['Core Fusion', 'Machine Mind', 'Overcharge', 'Mech Mastery', 'Power Core'],
      any: ['Charge Up', 'Power Surge', 'Amplify']
    }
  },
  // Builds de Poison
  'poison': {
    keywords: ['poison', 'toxic', 'venom', 'plague'],
    skills: {
      mak: ['Toxic Brew', 'Venomous', 'Plague Doctor', 'Potent Poison'],
      vanessa: ['Poisoned Blade', 'Toxic Rounds'],
      any: ['Festering', 'Contagion', 'Virulent']
    }
  },
  // Builds de Shield
  'shield': {
    keywords: ['shield', 'armor', 'golem', 'defense', 'block'],
    skills: {
      pygmalien: ['Stone Skin', 'Golem Shield', 'Fortification', 'Living Stone'],
      any: ['Fortify', 'Iron Will', 'Barrier', 'Aegis']
    }
  },
  // Builds de Crit
  'crit': {
    keywords: ['crit', 'critical', 'precision'],
    skills: {
      dooley: ['Shatter', 'Precision Strike', 'Critical Core'],
      any: ['Critical Eye', 'Deadly Precision', 'Executioner']
    }
  },
  // Builds com Cores (Dooley)
  'core': {
    keywords: ['core', 'machine', 'launcher', 'landscraper'],
    skills: {
      dooley: ['Core Fusion', 'Improvised Weaponry', 'Overcharge', 'Machine Mind'],
      any: ['Charge Up', 'Power Surge']
    }
  },
  // Builds de Lifesteal/Sustain
  'lifesteal': {
    keywords: ['lifesteal', 'vampire', 'leech', 'heal', 'regen'],
    skills: {
      any: ['Vampirism', 'Life Tap', 'Siphon', 'Regeneration']
    }
  },
  // Builds de Haste/Speed
  'haste': {
    keywords: ['haste', 'speed', 'fast', 'quick'],
    skills: {
      any: ['Haste', 'Quick Draw', 'Acceleration', 'Swift']
    }
  },
  // Builds de Weapon (Vanessa)
  'weapon': {
    keywords: ['weapon', 'gun', 'pistol', 'cannon', 'ammo'],
    skills: {
      vanessa: ["Pirate's Code", 'Full Ammo', 'Double Barrel', 'Tracer Fire'],
      any: ['Sharpshooter', 'Heavy Hitter']
    }
  },
  // Builds de Food (Jules)
  'food': {
    keywords: ['food', 'cook', 'chef', 'meal', 'dish', 'wok', 'gingerbread', 'dishwasher', 'jumbo'],
    skills: {
      jules: ['Master Chef', 'Excellent Vintage', 'Sous Chef', 'Food Crit'],
      any: ['Hearty Meal', 'Feast']
    }
  },
  // Builds de Freeze (Jules)
  'freeze': {
    keywords: ['freeze', 'ice', 'cold', 'frost', 'freezer'],
    skills: {
      jules: ['Deep Freeze', 'Ice Cold', 'Brain Freeze', 'Frozen Solid'],
      any: ['Frostbite', 'Chill']
    }
  },
  // Builds de Potion (Mak)
  'potion': {
    keywords: ['potion', 'brew', 'elixir', 'reagent', 'alchemy'],
    skills: {
      mak: ['Strength Potion', 'Alchemical Mastery', 'Brew Master', 'Potent Mix'],
      any: ['Chemist', 'Mixologist']
    }
  },
  // Builds de Fly (Stelle)
  'fly': {
    keywords: ['fly', 'balloon', 'airship', 'skyterror', 'flight', 'weather'],
    skills: {
      stelle: ['Aerial Assault', 'Air Superiority', 'Turbulence', 'Dive Bomb'],
      any: ['Momentum', 'Velocity']
    }
  },
  // Builds de Gold
  'gold': {
    keywords: ['gold', 'money', 'coin', 'treasure', 'rich', 'farmer'],
    skills: {
      pygmalien: ['Golden Touch', 'Midas', 'Treasure Hunter'],
      jules: ['Profitable', 'Gold Chef'],
      any: ['Lucky', 'Fortune', 'Greed']
    }
  },
  // Builds Elemental
  'elemental': {
    keywords: ['elemental', 'depth charge', 'element'],
    skills: {
      vanessa: ['Elemental Mastery', 'Charged Shot'],
      stelle: ['Weather Control', 'Storm'],
      any: ['Elemental Fury', 'Primal Force']
    }
  },
  // Builds de Powder Keg (Vanessa)
  'powder': {
    keywords: ['powder', 'keg', 'explosive', 'bomb'],
    skills: {
      vanessa: ['Powder Monkey', 'Explosives Expert', 'Chain Reaction', 'Demolition'],
      any: ['Pyromaniac', 'Blast Radius']
    }
  },
  // Builds de Aquatic/Barbspike (Vanessa)
  'barbspike': {
    keywords: ['barbspike', 'warden', 'aquatic', 'sea'],
    skills: {
      vanessa: ['Sea Legs', 'Aquatic Mastery', 'Tidal Force'],
      any: ['Thorns', 'Retaliation']
    }
  }
};

// Função para identificar o tipo de build baseado nos itens
function identifyBuildTypes(items, buildType = null) {
  const types = new Set();
  
  // Se temos buildType explícito, usar
  if (buildType) {
    const normalizedType = buildType.toLowerCase().trim();
    Object.keys(BUILD_TYPE_SKILLS).forEach(type => {
      if (normalizedType.includes(type) || BUILD_TYPE_SKILLS[type].keywords.some(k => normalizedType.includes(k))) {
        types.add(type);
      }
    });
  }
  
  // Analisar nomes dos itens
  const itemNames = items.map(i => (typeof i === 'string' ? i : i.name || '').toLowerCase());
  
  Object.entries(BUILD_TYPE_SKILLS).forEach(([type, config]) => {
    const hasKeyword = config.keywords.some(keyword => 
      itemNames.some(item => item.includes(keyword))
    );
    if (hasKeyword) {
      types.add(type);
    }
  });
  
  return Array.from(types);
}

// Função para obter skills recomendadas baseado nos tipos de build
function getRecommendedSkills(buildTypes, hero = null) {
  const skillScores = {};
  
  buildTypes.forEach((type, index) => {
    const config = BUILD_TYPE_SKILLS[type];
    if (!config) return;
    
    // Peso maior para tipos primários (primeiro identificado)
    const weight = 1 - (index * 0.2);
    
    // Skills específicas do herói
    if (hero && config.skills[hero]) {
      config.skills[hero].forEach(skill => {
        skillScores[skill] = (skillScores[skill] || 0) + weight * 1.5; // Bonus para skills do herói
      });
    }
    
    // Skills universais
    if (config.skills.any) {
      config.skills.any.forEach(skill => {
        skillScores[skill] = (skillScores[skill] || 0) + weight;
      });
    }
  });
  
  // Ordenar por score e retornar
  return Object.entries(skillScores)
    .sort((a, b) => b[1] - a[1])
    .map(([skill, score]) => ({
      name: skill,
      score,
      confidence: Math.min(100, Math.round(score * 50))
    }));
}

const styles = {
  container: {
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden'
  },
  header: {
    padding: 'var(--space-md)',
    background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(59, 130, 246, 0.1))',
    borderBottom: '1px solid var(--color-border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '1rem',
    fontWeight: 700,
    color: 'var(--color-text-primary)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)'
  },
  badge: {
    padding: '2px 8px',
    borderRadius: 'var(--radius-full)',
    fontSize: '0.65rem',
    fontWeight: 600,
    background: 'var(--gradient-purple)',
    color: 'white'
  },
  content: {
    padding: 'var(--space-md)'
  },
  tabs: {
    display: 'flex',
    gap: 'var(--space-xs)',
    marginBottom: 'var(--space-md)',
    borderBottom: '1px solid var(--color-border)',
    paddingBottom: 'var(--space-sm)'
  },
  tab: {
    padding: 'var(--space-xs) var(--space-sm)',
    borderRadius: 'var(--radius-md)',
    fontFamily: 'var(--font-display)',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    border: 'none',
    background: 'transparent',
    color: 'var(--color-text-muted)'
  },
  tabActive: {
    background: 'var(--color-accent)',
    color: 'white'
  },
  emptyState: {
    textAlign: 'center',
    padding: 'var(--space-xl)',
    color: 'var(--color-text-muted)'
  },
  emptyIcon: {
    fontSize: '2.5rem',
    marginBottom: 'var(--space-sm)'
  },
  emptyText: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem'
  },
  emptyHint: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.75rem',
    marginTop: 'var(--space-xs)',
    opacity: 0.7
  },
  section: {
    marginBottom: 'var(--space-lg)'
  },
  sectionTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--color-text-secondary)',
    marginBottom: 'var(--space-sm)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-xs)'
  },
  suggestionList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-sm)'
  },
  suggestionItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    padding: 'var(--space-sm)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--color-border)',
    transition: 'all 0.2s ease'
  },
  suggestionRank: {
    width: '24px',
    height: '24px',
    borderRadius: 'var(--radius-full)',
    background: 'var(--gradient-gold)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'var(--font-display)',
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--color-bg-primary)',
    flexShrink: 0
  },
  suggestionContent: {
    flex: 1,
    minWidth: 0
  },
  suggestionName: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  suggestionMeta: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
    marginTop: '2px'
  },
  confidenceBadge: {
    padding: '2px 6px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.65rem',
    fontWeight: 600,
    flexShrink: 0
  },
  buildCard: {
    padding: 'var(--space-md)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--color-border)',
    marginBottom: 'var(--space-sm)'
  },
  buildHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 'var(--space-sm)'
  },
  buildTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)'
  },
  buildScore: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.8rem',
    fontWeight: 700,
    padding: '2px 8px',
    borderRadius: 'var(--radius-sm)',
    background: 'rgba(34, 197, 94, 0.2)',
    color: '#22c55e'
  },
  buildMeta: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    marginBottom: 'var(--space-sm)'
  },
  buildItems: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px'
  },
  buildItem: {
    padding: '2px 6px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.7rem',
    fontFamily: 'var(--font-body)'
  },
  buildItemMatch: {
    background: 'rgba(34, 197, 94, 0.2)',
    color: '#22c55e',
    border: '1px solid rgba(34, 197, 94, 0.3)'
  },
  buildItemMissing: {
    background: 'var(--color-bg-tertiary)',
    color: 'var(--color-text-muted)',
    border: '1px solid var(--color-border)'
  },
  buildQuote: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.75rem',
    fontStyle: 'italic',
    color: 'var(--color-text-secondary)',
    marginTop: 'var(--space-sm)',
    padding: 'var(--space-sm)',
    background: 'var(--color-bg-primary)',
    borderRadius: 'var(--radius-sm)',
    borderLeft: '3px solid var(--color-accent)'
  },
  buildLink: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    color: 'var(--color-accent)',
    textDecoration: 'none',
    marginTop: 'var(--space-xs)',
    display: 'inline-block'
  },
  matchInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-xs)',
    marginTop: 'var(--space-xs)'
  },
  matchBar: {
    flex: 1,
    height: '4px',
    background: 'var(--color-bg-tertiary)',
    borderRadius: '2px',
    overflow: 'hidden'
  },
  matchFill: {
    height: '100%',
    background: 'var(--gradient-purple)',
    transition: 'width 0.3s ease'
  },
  matchPercent: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
    minWidth: '35px',
    textAlign: 'right'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 'var(--space-sm)'
  },
  statItem: {
    padding: 'var(--space-sm)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)',
    textAlign: 'center'
  },
  statValue: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.2rem',
    fontWeight: 700,
    color: 'var(--color-accent)'
  },
  statLabel: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.65rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    marginTop: '2px'
  },
  topItemsList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px',
    marginTop: 'var(--space-sm)'
  },
  topItemBadge: {
    padding: '3px 8px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.7rem',
    fontFamily: 'var(--font-body)',
    background: 'var(--color-bg-secondary)',
    color: 'var(--color-text-secondary)',
    border: '1px solid var(--color-border)',
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  topItemPercent: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.65rem',
    color: 'var(--color-accent-gold)'
  }
};

// Função para cor de confiança
function getConfidenceColor(confidence) {
  if (confidence >= 70) return { bg: 'rgba(34, 197, 94, 0.2)', color: '#22c55e' };
  if (confidence >= 40) return { bg: 'rgba(234, 179, 8, 0.2)', color: '#eab308' };
  return { bg: 'rgba(100, 116, 139, 0.2)', color: '#94a3b8' };
}

function SmartRecommendation({ 
  communityBuilds = [], 
  playerItems = [], 
  playerSkills = [],
  selectedHero = null,
  allItems = []
}) {
  const [activeTab, setActiveTab] = useState('suggestions');
  
  console.log('[SMART-RECOMMENDATION] Renderizando');
  console.log('[SMART-RECOMMENDATION] Community builds:', communityBuilds.length);
  console.log('[SMART-RECOMMENDATION] Player items:', playerItems.length);
  console.log('[SMART-RECOMMENDATION] Selected hero:', selectedHero);

  // Normalizar itens do jogador para nomes
  const playerItemNames = useMemo(() => {
    return playerItems
      .filter(item => item && item.name)
      .map(item => item.name);
  }, [playerItems]);

  // Análise geral das builds
  const analysis = useMemo(() => {
    if (communityBuilds.length === 0) return null;
    return analyzeBuilds(communityBuilds);
  }, [communityBuilds]);

  // Builds similares ao estado atual do jogador
  const similarBuilds = useMemo(() => {
    if (communityBuilds.length === 0 || playerItemNames.length === 0) return [];
    
    console.log('[SMART-RECOMMENDATION] Buscando builds similares para:', playerItemNames);
    
    return findSimilarBuilds(playerItemNames, communityBuilds, {
      hero: selectedHero,
      minMatchingItems: 1,
      maxResults: 5
    });
  }, [communityBuilds, playerItemNames, selectedHero]);

  // Sugestões de próximos itens
  const itemSuggestions = useMemo(() => {
    if (communityBuilds.length === 0 || playerItemNames.length === 0) return [];
    
    console.log('[SMART-RECOMMENDATION] Gerando sugestões de itens');
    
    return suggestNextItems(playerItemNames, communityBuilds, selectedHero, {
      maxSuggestions: 8
    });
  }, [communityBuilds, playerItemNames, selectedHero]);

  // Top itens para o herói selecionado
  const heroTopItems = useMemo(() => {
    if (!analysis || !selectedHero) return [];
    
    const heroData = analysis.byHero[selectedHero];
    if (!heroData) return [];
    
    return heroData.topItems || [];
  }, [analysis, selectedHero]);

  // Top tipos de build para o herói
  const heroBuildTypes = useMemo(() => {
    if (!analysis || !selectedHero) return [];
    
    const heroData = analysis.byHero[selectedHero];
    if (!heroData) return [];
    
    return heroData.topBuildTypes || [];
  }, [analysis, selectedHero]);

  // Identificar tipos de build baseado nos itens do jogador e builds similares
  const detectedBuildTypes = useMemo(() => {
    const types = new Set();
    
    // Dos itens do jogador
    const fromItems = identifyBuildTypes(playerItemNames);
    fromItems.forEach(t => types.add(t));
    
    // Das builds similares
    similarBuilds.forEach(({ build }) => {
      if (build.buildType) {
        const fromBuild = identifyBuildTypes([], build.buildType);
        fromBuild.forEach(t => types.add(t));
      }
    });
    
    console.log('[SMART-RECOMMENDATION] Tipos de build detectados:', Array.from(types));
    return Array.from(types);
  }, [playerItemNames, similarBuilds]);

  // Skills recomendadas baseadas nos tipos de build
  const recommendedSkills = useMemo(() => {
    if (detectedBuildTypes.length === 0 && !selectedHero) return [];
    
    // Se não detectou tipos mas tem herói, usar tipos genéricos
    const typesToUse = detectedBuildTypes.length > 0 
      ? detectedBuildTypes 
      : ['weapon', 'damage']; // Fallback genérico
    
    const skills = getRecommendedSkills(typesToUse, selectedHero);
    console.log('[SMART-RECOMMENDATION] Skills recomendadas:', skills.length);
    
    return skills.slice(0, 8);
  }, [detectedBuildTypes, selectedHero]);

  // Renderizar estado vazio
  if (communityBuilds.length === 0) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <div style={styles.title}>
            <span>🧠</span>
            <span>Recomendação Inteligente</span>
          </div>
        </div>
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>📊</div>
          <div style={styles.emptyText}>Nenhuma build da comunidade carregada</div>
          <div style={styles.emptyHint}>
            Importe builds do bazaar-builds.net para receber sugestões personalizadas
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.title}>
          <span>🧠</span>
          <span>Recomendação Inteligente</span>
          <span style={styles.badge}>{communityBuilds.length} builds</span>
        </div>
      </div>

      <div style={styles.content}>
        {/* Tabs */}
        <div style={styles.tabs}>
          <button
            style={{
              ...styles.tab,
              ...(activeTab === 'suggestions' ? styles.tabActive : {})
            }}
            onClick={() => setActiveTab('suggestions')}
          >
            💡 Sugestões
          </button>
          <button
            style={{
              ...styles.tab,
              ...(activeTab === 'similar' ? styles.tabActive : {})
            }}
            onClick={() => setActiveTab('similar')}
          >
            🎯 Builds Similares
          </button>
          <button
            style={{
              ...styles.tab,
              ...(activeTab === 'meta' ? styles.tabActive : {})
            }}
            onClick={() => setActiveTab('meta')}
          >
            📈 Meta
          </button>
          <button
            style={{
              ...styles.tab,
              ...(activeTab === 'skills' ? styles.tabActive : {})
            }}
            onClick={() => setActiveTab('skills')}
          >
            ⚡ Skills
          </button>
        </div>

        {/* Tab: Sugestões de Itens */}
        {activeTab === 'suggestions' && (
          <div>
            {playerItemNames.length === 0 ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>🎮</div>
                <div style={styles.emptyText}>Adicione itens ao seu board</div>
                <div style={styles.emptyHint}>
                  As sugestões serão baseadas nos seus itens atuais
                </div>
              </div>
            ) : itemSuggestions.length === 0 ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>🤔</div>
                <div style={styles.emptyText}>Nenhuma sugestão encontrada</div>
                <div style={styles.emptyHint}>
                  Tente adicionar mais itens ou selecionar um herói
                </div>
              </div>
            ) : (
              <div style={styles.section}>
                <div style={styles.sectionTitle}>
                  <span>🎯</span>
                  <span>Próximos Itens Recomendados</span>
                </div>
                <div style={styles.suggestionList}>
                  {itemSuggestions.map((suggestion, index) => {
                    const confidenceColor = getConfidenceColor(suggestion.confidence);
                    return (
                      <div key={suggestion.item} style={styles.suggestionItem}>
                        <div style={styles.suggestionRank}>{index + 1}</div>
                        <div style={styles.suggestionContent}>
                          <div style={styles.suggestionName}>{suggestion.item}</div>
                          <div style={styles.suggestionMeta}>
                            Aparece em {suggestion.count} builds similares
                          </div>
                        </div>
                        <div 
                          style={{
                            ...styles.confidenceBadge,
                            background: confidenceColor.bg,
                            color: confidenceColor.color
                          }}
                        >
                          {suggestion.confidence}%
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab: Builds Similares */}
        {activeTab === 'similar' && (
          <div>
            {playerItemNames.length === 0 ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>🎮</div>
                <div style={styles.emptyText}>Adicione itens ao seu board</div>
                <div style={styles.emptyHint}>
                  Encontraremos builds de 10 vitórias com itens similares
                </div>
              </div>
            ) : similarBuilds.length === 0 ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>🔍</div>
                <div style={styles.emptyText}>Nenhuma build similar encontrada</div>
                <div style={styles.emptyHint}>
                  Seus itens são únicos! Continue experimentando.
                </div>
              </div>
            ) : (
              <div>
                {similarBuilds.map(({ build, matchingItems, matchCount, similarity }) => {
                  const matchPercent = Math.round(similarity * 100);
                  const playerItemsLower = playerItemNames.map(i => i.toLowerCase());
                  
                  return (
                    <div key={build.id} style={styles.buildCard}>
                      <div style={styles.buildHeader}>
                        <div style={styles.buildTitle}>{build.buildType}</div>
                        <div style={styles.buildScore}>{build.score}</div>
                      </div>
                      
                      <div style={styles.buildMeta}>
                        👤 {build.player} 
                        {build.legendRank && ` • #${build.legendRank} Legend`}
                      </div>
                      
                      <div style={styles.matchInfo}>
                        <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                          Similaridade:
                        </span>
                        <div style={styles.matchBar}>
                          <div 
                            style={{
                              ...styles.matchFill,
                              width: `${matchPercent}%`
                            }}
                          />
                        </div>
                        <span style={styles.matchPercent}>{matchPercent}%</span>
                      </div>
                      
                      <div style={styles.buildItems}>
                        {build.items.map((item, idx) => {
                          const isMatch = playerItemsLower.some(pi => 
                            item.toLowerCase().includes(pi) || pi.includes(item.toLowerCase())
                          );
                          return (
                            <span
                              key={idx}
                              style={{
                                ...styles.buildItem,
                                ...(isMatch ? styles.buildItemMatch : styles.buildItemMissing)
                              }}
                            >
                              {isMatch && '✓ '}{item}
                            </span>
                          );
                        })}
                      </div>
                      
                      {build.quote && (
                        <div style={styles.buildQuote}>
                          "{build.quote}"
                        </div>
                      )}
                      
                      {build.sourceUrl && (
                        <a 
                          href={build.sourceUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          style={styles.buildLink}
                        >
                          Ver build completa →
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab: Meta */}
        {activeTab === 'meta' && (
          <div>
            {!selectedHero ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>👤</div>
                <div style={styles.emptyText}>Selecione um herói</div>
                <div style={styles.emptyHint}>
                  Veja os itens e builds mais populares para cada herói
                </div>
              </div>
            ) : (
              <>
                {/* Estatísticas do herói */}
                <div style={styles.section}>
                  <div style={styles.sectionTitle}>
                    <span>📊</span>
                    <span>Estatísticas de {selectedHero}</span>
                  </div>
                  
                  <div style={styles.statsGrid}>
                    <div style={styles.statItem}>
                      <div style={styles.statValue}>
                        {analysis?.byHero[selectedHero]?.builds.length || 0}
                      </div>
                      <div style={styles.statLabel}>Builds</div>
                    </div>
                    <div style={styles.statItem}>
                      <div style={styles.statValue}>
                        {analysis?.byHero[selectedHero]?.avgLosses?.toFixed(1) || '-'}
                      </div>
                      <div style={styles.statLabel}>Média Derrotas</div>
                    </div>
                  </div>
                </div>

                {/* Tipos de build populares */}
                {heroBuildTypes.length > 0 && (
                  <div style={styles.section}>
                    <div style={styles.sectionTitle}>
                      <span>🏆</span>
                      <span>Tipos de Build Populares</span>
                    </div>
                    <div style={styles.topItemsList}>
                      {heroBuildTypes.slice(0, 6).map(({ type, percentage }) => (
                        <span key={type} style={styles.topItemBadge}>
                          {type}
                          <span style={styles.topItemPercent}>{percentage}%</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Itens mais usados */}
                {heroTopItems.length > 0 && (
                  <div style={styles.section}>
                    <div style={styles.sectionTitle}>
                      <span>⭐</span>
                      <span>Itens Mais Usados</span>
                    </div>
                    <div style={styles.topItemsList}>
                      {heroTopItems.slice(0, 12).map(({ item, percentage }) => (
                        <span key={item} style={styles.topItemBadge}>
                          {item}
                          <span style={styles.topItemPercent}>{percentage}%</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Tab: Skills Recomendadas */}
        {activeTab === 'skills' && (
          <div>
            {!selectedHero && playerItemNames.length === 0 ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>⚡</div>
                <div style={styles.emptyText}>Selecione um herói ou adicione itens</div>
                <div style={styles.emptyHint}>
                  As skills serão sugeridas baseadas no tipo de build detectado
                </div>
              </div>
            ) : (
              <>
                {/* Tipos de build detectados */}
                {detectedBuildTypes.length > 0 && (
                  <div style={styles.section}>
                    <div style={styles.sectionTitle}>
                      <span>🔍</span>
                      <span>Tipo de Build Detectado</span>
                    </div>
                    <div style={styles.topItemsList}>
                      {detectedBuildTypes.map(type => (
                        <span 
                          key={type} 
                          style={{
                            ...styles.topItemBadge,
                            background: 'rgba(139, 92, 246, 0.2)',
                            color: '#a78bfa',
                            border: '1px solid rgba(139, 92, 246, 0.3)',
                            textTransform: 'capitalize'
                          }}
                        >
                          {type}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Skills recomendadas */}
                <div style={styles.section}>
                  <div style={styles.sectionTitle}>
                    <span>⚡</span>
                    <span>Skills Recomendadas</span>
                    {selectedHero && (
                      <span style={{
                        marginLeft: 'auto',
                        fontSize: '0.7rem',
                        color: 'var(--color-text-muted)',
                        textTransform: 'capitalize'
                      }}>
                        para {selectedHero}
                      </span>
                    )}
                  </div>
                  
                  {recommendedSkills.length === 0 ? (
                    <div style={{
                      ...styles.emptyState,
                      padding: 'var(--space-md)'
                    }}>
                      <div style={styles.emptyText}>
                        Adicione mais itens para detectar o tipo de build
                      </div>
                    </div>
                  ) : (
                    <div style={styles.suggestionList}>
                      {recommendedSkills.map((skill, index) => {
                        const confidenceColor = getConfidenceColor(skill.confidence);
                        return (
                          <div key={skill.name} style={styles.suggestionItem}>
                            <div style={{
                              ...styles.suggestionRank,
                              background: index < 3 ? 'var(--gradient-gold)' : 'var(--color-bg-tertiary)',
                              color: index < 3 ? 'var(--color-bg-primary)' : 'var(--color-text-muted)'
                            }}>
                              {index + 1}
                            </div>
                            <div style={styles.suggestionContent}>
                              <div style={styles.suggestionName}>{skill.name}</div>
                              <div style={styles.suggestionMeta}>
                                Sinérgica com {detectedBuildTypes.slice(0, 2).join(', ') || 'seu herói'}
                              </div>
                            </div>
                            <div 
                              style={{
                                ...styles.confidenceBadge,
                                background: confidenceColor.bg,
                                color: confidenceColor.color
                              }}
                            >
                              {skill.confidence}%
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Dica */}
                <div style={{
                  padding: 'var(--space-sm) var(--space-md)',
                  background: 'rgba(59, 130, 246, 0.1)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid rgba(59, 130, 246, 0.2)',
                  marginTop: 'var(--space-md)'
                }}>
                  <div style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.75rem',
                    color: '#60a5fa'
                  }}>
                    💡 <strong>Dica:</strong> As skills são sugeridas com base no tipo de build 
                    detectado pelos seus itens e nas sinergias mais comuns das builds de 10 vitórias.
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default SmartRecommendation;
