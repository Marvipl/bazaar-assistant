import React, { useState } from 'react';

const styles = {
  card: {
    background: 'linear-gradient(180deg, rgba(21, 29, 43, 0.95) 0%, rgba(10, 14, 23, 0.98) 100%)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    transition: 'all 0.3s ease'
  },
  cardHeader: {
    padding: 'var(--space-md) var(--space-lg)',
    borderBottom: '1px solid var(--color-border)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 'var(--space-md)'
  },
  titleSection: {
    flex: 1
  },
  buildName: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.1rem',
    fontWeight: 700,
    color: 'var(--color-text-primary)',
    marginBottom: 'var(--space-xs)'
  },
  description: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem',
    color: 'var(--color-text-secondary)',
    lineHeight: 1.4
  },
  badges: {
    display: 'flex',
    gap: 'var(--space-xs)',
    flexShrink: 0
  },
  tierBadge: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.75rem',
    fontWeight: 700,
    padding: '4px 10px',
    borderRadius: 'var(--radius-sm)',
    letterSpacing: '0.05em'
  },
  difficultyBadge: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    fontWeight: 600,
    padding: '4px 8px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--color-bg-tertiary)',
    color: 'var(--color-text-secondary)'
  },
  content: {
    padding: 'var(--space-lg)'
  },
  section: {
    marginBottom: 'var(--space-lg)'
  },
  sectionTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'var(--color-accent-gold)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    marginBottom: 'var(--space-sm)'
  },
  itemList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'var(--space-xs)'
  },
  itemTag: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.8rem',
    padding: '4px 10px',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--color-text-primary)'
  },
  coreItem: {
    borderColor: 'var(--color-accent-gold)',
    background: 'rgba(245, 158, 11, 0.1)'
  },
  gameplanList: {
    listStyle: 'none',
    padding: 0,
    margin: 0
  },
  gameplanItem: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem',
    color: 'var(--color-text-secondary)',
    padding: 'var(--space-xs) 0',
    paddingLeft: 'var(--space-md)',
    position: 'relative',
    lineHeight: 1.4
  },
  tipsList: {
    listStyle: 'none',
    padding: 0,
    margin: 0
  },
  tipItem: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
    padding: 'var(--space-xs) 0',
    paddingLeft: 'var(--space-md)',
    position: 'relative'
  },
  expandButton: {
    width: '100%',
    padding: 'var(--space-sm)',
    background: 'var(--color-bg-secondary)',
    border: 'none',
    borderTop: '1px solid var(--color-border)',
    color: 'var(--color-text-secondary)',
    fontFamily: 'var(--font-body)',
    fontSize: '0.8rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  winRate: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.9rem',
    color: 'var(--color-accent-green)',
    fontWeight: 600
  }
};

const getTierColor = (tier) => {
  switch (tier) {
    case 'S': return { bg: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24', border: '#f59e0b' };
    case 'A': return { bg: 'rgba(139, 92, 246, 0.2)', color: '#a78bfa', border: '#8b5cf6' };
    case 'B': return { bg: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', border: '#3b82f6' };
    default: return { bg: 'var(--color-bg-tertiary)', color: 'var(--color-text-secondary)', border: 'var(--color-border)' };
  }
};

function BuildCard({ build, heroColor = '#f59e0b' }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const tierColors = getTierColor(build.tier);

  console.log('[BUILD-CARD] Renderizando build:', build.name, '- Expandido:', isExpanded);

  return (
    <div
      style={{
        ...styles.card,
        borderColor: isExpanded ? heroColor : 'var(--color-border)'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = `0 4px 20px rgba(0, 0, 0, 0.3)`;
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      <div style={styles.cardHeader}>
        <div style={styles.titleSection}>
          <h3 style={styles.buildName}>{build.name}</h3>
          <p style={styles.description}>{build.description}</p>
        </div>
        <div style={styles.badges}>
          <span
            style={{
              ...styles.tierBadge,
              background: tierColors.bg,
              color: tierColors.color,
              border: `1px solid ${tierColors.border}`
            }}
          >
            Tier {build.tier}
          </span>
          <span style={styles.difficultyBadge}>{build.difficulty}</span>
        </div>
      </div>

      <div style={styles.content}>
        {/* Win Rate */}
        <div style={styles.section}>
          <span style={styles.sectionTitle}>Win Rate Estimado</span>
          <span style={styles.winRate}>{build.winRate}</span>
        </div>

        {/* Core Items */}
        <div style={styles.section}>
          <span style={styles.sectionTitle}>Itens Core</span>
          <div style={styles.itemList}>
            {build.coreItems.map((item, index) => (
              <span key={index} style={{ ...styles.itemTag, ...styles.coreItem }}>
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Support Items */}
        {build.supportItems && build.supportItems.length > 0 && (
          <div style={styles.section}>
            <span style={styles.sectionTitle}>Itens de Suporte</span>
            <div style={styles.itemList}>
              {build.supportItems.map((item, index) => (
                <span key={index} style={styles.itemTag}>
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Key Skills */}
        {build.keySkills && build.keySkills.length > 0 && (
          <div style={styles.section}>
            <span style={styles.sectionTitle}>Skills Chave</span>
            <div style={styles.itemList}>
              {build.keySkills.map((skill, index) => (
                <span key={index} style={styles.itemTag}>
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Expanded Content */}
        {isExpanded && (
          <>
            {/* Gameplan */}
            {build.gameplan && build.gameplan.length > 0 && (
              <div style={styles.section}>
                <span style={styles.sectionTitle}>Gameplan</span>
                <ul style={styles.gameplanList}>
                  {build.gameplan.map((step, index) => (
                    <li key={index} style={styles.gameplanItem}>
                      <span style={{
                        position: 'absolute',
                        left: 0,
                        color: 'var(--color-accent-cyan)'
                      }}>▸</span>
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Tips */}
            {build.tips && build.tips.length > 0 && (
              <div style={styles.section}>
                <span style={styles.sectionTitle}>Dicas</span>
                <ul style={styles.tipsList}>
                  {build.tips.map((tip, index) => (
                    <li key={index} style={styles.tipItem}>
                      <span style={{
                        position: 'absolute',
                        left: 0,
                        color: 'var(--color-accent-purple)'
                      }}>•</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Matchups */}
            <div style={{ display: 'flex', gap: 'var(--space-lg)' }}>
              {build.goodAgainst && build.goodAgainst.length > 0 && (
                <div style={{ ...styles.section, flex: 1 }}>
                  <span style={{...styles.sectionTitle, color: 'var(--color-accent-green)'}}>
                    Bom Contra
                  </span>
                  <div style={styles.itemList}>
                    {build.goodAgainst.map((matchup, index) => (
                      <span key={index} style={{
                        ...styles.itemTag,
                        borderColor: 'rgba(16, 185, 129, 0.3)',
                        background: 'rgba(16, 185, 129, 0.1)'
                      }}>
                        {matchup}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {build.counters && build.counters.length > 0 && (
                <div style={{ ...styles.section, flex: 1 }}>
                  <span style={{...styles.sectionTitle, color: 'var(--color-accent-red)'}}>
                    Counters
                  </span>
                  <div style={styles.itemList}>
                    {build.counters.map((counter, index) => (
                      <span key={index} style={{
                        ...styles.itemTag,
                        borderColor: 'rgba(239, 68, 68, 0.3)',
                        background: 'rgba(239, 68, 68, 0.1)'
                      }}>
                        {counter}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <button
        style={styles.expandButton}
        onClick={() => {
          console.log('[BUILD-CARD] Toggle expand:', !isExpanded);
          setIsExpanded(!isExpanded);
        }}
        onMouseEnter={(e) => {
          e.target.style.background = 'var(--color-bg-tertiary)';
          e.target.style.color = 'var(--color-accent-gold)';
        }}
        onMouseLeave={(e) => {
          e.target.style.background = 'var(--color-bg-secondary)';
          e.target.style.color = 'var(--color-text-secondary)';
        }}
      >
        {isExpanded ? '▲ Ver menos' : '▼ Ver gameplan e dicas'}
      </button>
    </div>
  );
}

export default BuildCard;
