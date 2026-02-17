/**
 * BuildRecommendation.jsx - Análise de build e recomendações
 * Mostra builds recomendadas, itens ideais e o que está faltando
 * @version 3.0.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { analyzeBuild } from '../../engine/bonusCalculator';

console.log('[BUILD-RECOMMENDATION] Componente carregado v3.0.0');

// Builds meta por herói (simplificado - seria carregado de database)
const META_BUILDS = {
  vanessa: [
    {
      id: 'primordial-burn',
      name: 'Slumbering Primordial',
      tier: 'S',
      description: 'Build de burst com Burn. Fast clear, high damage.',
      coreItems: ['slumbering_primordial', 'clamera', 'dive_weights', 'heated_shells', 'incendiary_rounds'],
      coreSkills: ['tracer_fire', 'full_ammo'],
      itemPriority: { slumbering_primordial: 'high', clamera: 'high', dive_weights: 'medium', heated_shells: 'medium' },
      idealBoard: [
        { id: 'heated_shells', tier: 'gold', enchant: 'fiery' },
        { id: 'incendiary_rounds', tier: 'platinum', enchant: 'fiery' },
        { id: 'clamera', tier: 'gold', enchant: 'deadly' },
        { id: 'dive_weights', tier: 'gold', enchant: null },
        { id: 'slumbering_primordial', tier: 'platinum', enchant: 'devastating' }
      ]
    },
    {
      id: 'oni-mask',
      name: 'Oni Mask Burn',
      tier: 'S',
      description: 'Build de Burn com Crit scaling. Pivota fácil para outras builds.',
      coreItems: ['oni_mask', 'incendiary_rounds', 'clamera'],
      coreSkills: ['tracer_fire', 'pirates_code'],
      itemPriority: { oni_mask: 'high', incendiary_rounds: 'high' }
    }
  ],
  dooley: [
    {
      id: 'landscraper',
      name: 'Landscraper Shield',
      tier: 'S',
      description: 'Build defensiva com conversão de Shield em dano.',
      coreItems: ['landscraper', 'duct_tape'],
      coreSkills: ['improvised_weaponry'],
      itemPriority: { landscraper: 'high' },
      idealBoard: [
        { id: 'duct_tape', tier: 'gold', enchant: 'fortified' },
        { id: 'landscraper', tier: 'platinum', enchant: 'devastating' }
      ]
    },
    {
      id: 'critical-core',
      name: 'Critical Core',
      tier: 'S',
      description: 'Build de Crit com loop rápido.',
      coreItems: ['critical_core'],
      coreSkills: ['shatter', 'improvised_weaponry'],
      itemPriority: { critical_core: 'high' }
    }
  ],
  mak: [
    {
      id: 'calcinator',
      name: 'Calcinator',
      tier: 'S',
      description: 'Build de burst com potions. Uma ativação pode ganhar.',
      coreItems: ['calcinator', 'retort'],
      coreSkills: ['strength_potion', 'toxic_brew'],
      itemPriority: { calcinator: 'high', retort: 'medium' }
    },
    {
      id: 'space-laser',
      name: 'Space Laser',
      tier: 'S',
      description: 'Build de Charge spam com loop ultra rápido.',
      coreItems: ['space_laser', 'altimeter', 'observatory'],
      coreSkills: ['cosmic_charge'],
      itemPriority: { space_laser: 'high', altimeter: 'high', observatory: 'medium' }
    }
  ],
  jules: [
    {
      id: 'lollipop',
      name: 'Giant Lollipop',
      tier: 'S',
      description: 'Build de Food burst. Absurdamente forte com Dishwasher.',
      coreItems: ['giant_lollipop', 'dishwasher'],
      coreSkills: ['excellent_vintage', 'master_chef'],
      itemPriority: { giant_lollipop: 'high', dishwasher: 'high' }
    },
    {
      id: 'freezer',
      name: 'Freezer',
      tier: 'S',
      description: 'Build de controle com Freeze. Trava o board inimigo.',
      coreItems: ['freezer'],
      coreSkills: ['deep_freeze'],
      itemPriority: { freezer: 'high' }
    }
  ],
  stelle: [
    {
      id: 'workshop',
      name: "Stelle's Workshop",
      tier: 'S',
      description: 'Build de Charge loop ultrarrápido.',
      coreItems: ['stelles_workshop', 'angle_grinder_drone', 'spotlight'],
      coreSkills: ['stellar_forge', 'starlight'],
      itemPriority: { stelles_workshop: 'high', angle_grinder_drone: 'high', spotlight: 'medium' }
    }
  ]
};

// Fontes de itens conhecidas
const ITEM_SOURCES = {
  slumbering_primordial: ['Dia 5+ Shop', 'Boss drops'],
  oni_mask: ['Dia 3+ Shop', 'Elite encounters'],
  clamera: ['Dia 2+ Shop', 'Monster drops'],
  dive_weights: ['Dia 1+ Shop', 'Comum em qualquer momento'],
  heated_shells: ['Dia 1+ Shop', 'Encounter rewards'],
  incendiary_rounds: ['Dia 1+ Shop', 'Muito comum'],
  landscraper: ['Dia 5+ Shop', 'Boss drops'],
  critical_core: ['Dia 4+ Shop', 'Elite encounters'],
  calcinator: ['Dia 4+ Shop', 'Alchemy events'],
  space_laser: ['Dia 6+ Shop', 'Boss drops'],
  giant_lollipop: ['Dia 5+ Shop', 'Food events'],
  dishwasher: ['Dia 3+ Shop', 'Kitchen encounters'],
  freezer: ['Dia 5+ Shop', 'Ice events']
};

const styles = {
  container: {
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-lg)',
    marginBottom: 'var(--space-lg)'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 'var(--space-md)'
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--color-accent-gold)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)'
  },
  strengthBadge: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    padding: '4px 10px',
    borderRadius: 'var(--radius-sm)',
    fontWeight: 600
  },
  section: {
    marginBottom: 'var(--space-lg)'
  },
  sectionTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: 'var(--space-sm)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-xs)'
  },
  buildCard: {
    padding: 'var(--space-md)',
    background: 'var(--color-bg-secondary)',
    border: '2px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    marginBottom: 'var(--space-sm)',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  buildCardSelected: {
    borderColor: 'var(--color-accent)',
    background: 'rgba(139, 92, 246, 0.1)'
  },
  buildHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 'var(--space-xs)'
  },
  buildName: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.9rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)'
  },
  buildTier: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    padding: '2px 8px',
    borderRadius: 'var(--radius-sm)',
    fontWeight: 600
  },
  tierS: {
    background: 'rgba(234, 179, 8, 0.2)',
    color: '#eab308'
  },
  tierA: {
    background: 'rgba(139, 92, 246, 0.2)',
    color: '#a78bfa'
  },
  buildDesc: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.75rem',
    color: 'var(--color-text-secondary)',
    marginBottom: 'var(--space-sm)'
  },
  matchProgress: {
    height: '4px',
    background: 'var(--color-bg-tertiary)',
    borderRadius: '2px',
    overflow: 'hidden'
  },
  matchProgressFill: {
    height: '100%',
    borderRadius: '2px',
    transition: 'width 0.3s ease'
  },
  matchLabel: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.65rem',
    color: 'var(--color-text-muted)',
    marginTop: '4px'
  },
  missingList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-sm)'
  },
  missingItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)',
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)',
    borderLeft: '3px solid'
  },
  missingPriorityHigh: {
    borderLeftColor: '#ef4444'
  },
  missingPriorityMedium: {
    borderLeftColor: '#f59e0b'
  },
  missingPriorityLow: {
    borderLeftColor: '#10b981'
  },
  missingItemInfo: {
    flex: 1
  },
  missingItemName: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)'
  },
  missingItemSources: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
    marginTop: '2px'
  },
  priorityBadge: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.65rem',
    padding: '2px 6px',
    borderRadius: 'var(--radius-sm)',
    textTransform: 'uppercase'
  },
  idealBoard: {
    display: 'flex',
    gap: 'var(--space-xs)',
    flexWrap: 'wrap',
    padding: 'var(--space-md)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)'
  },
  idealItem: {
    padding: 'var(--space-sm)',
    background: 'var(--color-bg-tertiary)',
    borderRadius: 'var(--radius-sm)',
    textAlign: 'center',
    minWidth: '80px'
  },
  idealItemName: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    color: 'var(--color-text-primary)',
    fontWeight: 500
  },
  idealItemMeta: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.6rem',
    color: 'var(--color-text-muted)',
    marginTop: '2px'
  },
  emptyState: {
    padding: 'var(--space-xl)',
    textAlign: 'center',
    color: 'var(--color-text-muted)'
  },
  emptyStateIcon: {
    fontSize: '2.5rem',
    marginBottom: 'var(--space-md)',
    opacity: 0.5
  },
  emptyStateText: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem'
  },
  recommendation: {
    padding: 'var(--space-md)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)',
    marginBottom: 'var(--space-sm)',
    borderLeft: '3px solid'
  },
  recommendationWarning: {
    borderLeftColor: '#f59e0b',
    background: 'rgba(245, 158, 11, 0.1)'
  },
  recommendationTip: {
    borderLeftColor: '#3b82f6',
    background: 'rgba(59, 130, 246, 0.1)'
  },
  recommendationTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)',
    marginBottom: 'var(--space-xs)'
  },
  recommendationText: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.8rem',
    color: 'var(--color-text-secondary)'
  }
};

function BuildRecommendation({ board = [], skills = [], bank = [], selectedHero, items = [] }) {
  const [selectedBuild, setSelectedBuild] = useState(null);
  const [analysis, setAnalysis] = useState(null);

  console.log('[BUILD-RECOMMENDATION] Renderizando - Herói:', selectedHero, '- Board items:', board.length);

  // Obter builds disponíveis para o herói
  const availableBuilds = useMemo(() => {
    return META_BUILDS[selectedHero] || [];
  }, [selectedHero]);

  // Calcular match percentage para cada build
  const buildsWithMatch = useMemo(() => {
    const currentItemIds = new Set(board.map(item => item?.id).filter(Boolean));

    return availableBuilds.map(build => {
      const coreCount = build.coreItems?.length || 0;
      let matchCount = 0;
      
      build.coreItems?.forEach(itemId => {
        if (currentItemIds.has(itemId)) {
          matchCount++;
        }
      });

      const matchPercentage = coreCount > 0 ? Math.round((matchCount / coreCount) * 100) : 0;
      
      return {
        ...build,
        matchPercentage,
        matchCount,
        totalCore: coreCount
      };
    }).sort((a, b) => b.matchPercentage - a.matchPercentage);
  }, [availableBuilds, board]);

  // Analisar build quando board/skills mudam
  useEffect(() => {
    if (board.length > 0 && selectedBuild) {
      console.log('[BUILD-RECOMMENDATION] Analisando build atual');
      const result = analyzeBuild(board, skills, bank, [selectedBuild]);
      setAnalysis(result);
    } else {
      setAnalysis(null);
    }
  }, [board, skills, bank, selectedBuild]);

  // Auto-selecionar build mais próxima
  useEffect(() => {
    if (buildsWithMatch.length > 0 && !selectedBuild) {
      setSelectedBuild(buildsWithMatch[0]);
    }
  }, [buildsWithMatch, selectedBuild]);

  const getMatchColor = (percentage) => {
    if (percentage >= 80) return '#22c55e';
    if (percentage >= 50) return '#f59e0b';
    return '#ef4444';
  };

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'high': return styles.missingPriorityHigh;
      case 'medium': return styles.missingPriorityMedium;
      default: return styles.missingPriorityLow;
    }
  };

  const getPriorityBadgeStyle = (priority) => {
    const colors = {
      high: { background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444' },
      medium: { background: 'rgba(245, 158, 11, 0.2)', color: '#f59e0b' },
      low: { background: 'rgba(16, 185, 129, 0.2)', color: '#10b981' }
    };
    return colors[priority] || colors.low;
  };

  // Gerar lista de itens faltantes
  const getMissingItems = () => {
    if (!selectedBuild) return [];

    const currentItemIds = new Set(board.map(item => item?.id).filter(Boolean));
    
    return (selectedBuild.coreItems || [])
      .filter(itemId => !currentItemIds.has(itemId))
      .map(itemId => ({
        id: itemId,
        name: items.find(i => i.id === itemId)?.name || itemId,
        priority: selectedBuild.itemPriority?.[itemId] || 'medium',
        sources: ITEM_SOURCES[itemId] || ['Shop', 'Encounters']
      }))
      .sort((a, b) => {
        const order = { high: 0, medium: 1, low: 2 };
        return (order[a.priority] || 2) - (order[b.priority] || 2);
      });
  };

  if (!selectedHero) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <span style={styles.title}>🎯 Build Recomendada</span>
        </div>
        <div style={styles.emptyState}>
          <div style={styles.emptyStateIcon}>🎭</div>
          <p style={styles.emptyStateText}>
            Selecione um herói para ver builds recomendadas.
          </p>
        </div>
      </div>
    );
  }

  const missingItems = getMissingItems();

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.title}>🎯 Build Recomendada</span>
        {analysis && (
          <span style={{
            ...styles.strengthBadge,
            background: getMatchColor(buildsWithMatch[0]?.matchPercentage || 0) + '20',
            color: getMatchColor(buildsWithMatch[0]?.matchPercentage || 0)
          }}>
            Força: {analysis.currentStrength}
          </span>
        )}
      </div>

      {/* Builds disponíveis */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>
          <span>📋</span>
          <span>Builds Meta para {selectedHero}</span>
        </div>

        {buildsWithMatch.map(build => (
          <div
            key={build.id}
            style={{
              ...styles.buildCard,
              ...(selectedBuild?.id === build.id ? styles.buildCardSelected : {})
            }}
            onClick={() => setSelectedBuild(build)}
          >
            <div style={styles.buildHeader}>
              <span style={styles.buildName}>{build.name}</span>
              <span style={{
                ...styles.buildTier,
                ...(build.tier === 'S' ? styles.tierS : styles.tierA)
              }}>
                Tier {build.tier}
              </span>
            </div>
            <p style={styles.buildDesc}>{build.description}</p>
            
            <div style={styles.matchProgress}>
              <div
                style={{
                  ...styles.matchProgressFill,
                  width: `${build.matchPercentage}%`,
                  background: getMatchColor(build.matchPercentage)
                }}
              />
            </div>
            <div style={styles.matchLabel}>
              {build.matchCount}/{build.totalCore} itens ({build.matchPercentage}% completo)
            </div>
          </div>
        ))}
      </div>

      {/* Board Ideal */}
      {selectedBuild?.idealBoard && (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>
            <span>⭐</span>
            <span>Board Ideal (com enchants)</span>
          </div>
          <div style={styles.idealBoard}>
            {selectedBuild.idealBoard.map((item, index) => (
              <div key={index} style={styles.idealItem}>
                <div style={styles.idealItemName}>
                  {items.find(i => i.id === item.id)?.name || item.id}
                </div>
                <div style={styles.idealItemMeta}>
                  {item.tier} {item.enchant && `+ ${item.enchant}`}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* O que está faltando */}
      {missingItems.length > 0 && (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>
            <span>❓</span>
            <span>O que está faltando?</span>
          </div>
          <div style={styles.missingList}>
            {missingItems.map(item => (
              <div
                key={item.id}
                style={{
                  ...styles.missingItem,
                  ...getPriorityStyle(item.priority)
                }}
              >
                <div style={styles.missingItemInfo}>
                  <div style={styles.missingItemName}>{item.name}</div>
                  <div style={styles.missingItemSources}>
                    📍 {item.sources.join(' | ')}
                  </div>
                </div>
                <span style={{
                  ...styles.priorityBadge,
                  ...getPriorityBadgeStyle(item.priority)
                }}>
                  {item.priority === 'high' ? '🔴 Alta' : item.priority === 'medium' ? '🟡 Média' : '🟢 Baixa'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recomendações da análise */}
      {analysis?.recommendations?.length > 0 && (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>
            <span>💡</span>
            <span>Recomendações</span>
          </div>
          {analysis.recommendations.map((rec, index) => (
            <div
              key={index}
              style={{
                ...styles.recommendation,
                ...(rec.type === 'warning' ? styles.recommendationWarning : styles.recommendationTip)
              }}
            >
              <div style={styles.recommendationTitle}>{rec.title}</div>
              <div style={styles.recommendationText}>{rec.text}</div>
            </div>
          ))}
        </div>
      )}

      {/* Sugestões de troca */}
      {analysis?.suggestedSwaps?.length > 0 && (
        <div style={styles.section}>
          <div style={styles.sectionTitle}>
            <span>🔄</span>
            <span>Trocas Sugeridas</span>
          </div>
          {analysis.suggestedSwaps.map((swap, index) => (
            <div
              key={index}
              style={{
                ...styles.recommendation,
                ...styles.recommendationTip
              }}
            >
              <div style={styles.recommendationTitle}>
                {swap.from?.name} → {swap.to?.name}
              </div>
              <div style={styles.recommendationText}>{swap.reason}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BuildRecommendation;
