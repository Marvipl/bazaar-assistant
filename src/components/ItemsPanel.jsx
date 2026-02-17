import React, { useState, useMemo } from 'react';
import { ITEMS, ITEM_TAGS } from '../data/items';
import { HERO_LIST } from '../data/heroes';

const styles = {
  container: {
    padding: 'var(--space-xl)',
    maxWidth: '1400px',
    margin: '0 auto'
  },
  header: {
    marginBottom: 'var(--space-xl)'
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '2rem',
    fontWeight: 800,
    color: 'var(--color-text-primary)',
    marginBottom: 'var(--space-sm)'
  },
  subtitle: {
    fontFamily: 'var(--font-body)',
    fontSize: '1rem',
    color: 'var(--color-text-secondary)'
  },
  filters: {
    display: 'flex',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-xl)',
    flexWrap: 'wrap',
    alignItems: 'flex-end'
  },
  filterGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-xs)'
  },
  filterLabel: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em'
  },
  filterButtons: {
    display: 'flex',
    gap: 'var(--space-xs)',
    flexWrap: 'wrap'
  },
  filterButton: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.8rem',
    fontWeight: 500,
    padding: '6px 12px',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--color-text-secondary)',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  filterButtonActive: {
    background: 'rgba(245, 158, 11, 0.1)',
    borderColor: 'var(--color-accent-gold)',
    color: 'var(--color-accent-gold)'
  },
  searchInput: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem',
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--color-text-primary)',
    width: '250px'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: 'var(--space-md)'
  },
  itemCard: {
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-lg)',
    transition: 'all 0.2s ease'
  },
  itemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 'var(--space-sm)'
  },
  itemName: {
    fontFamily: 'var(--font-display)',
    fontSize: '1rem',
    fontWeight: 700,
    color: 'var(--color-text-primary)'
  },
  tierBadge: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.7rem',
    fontWeight: 700,
    padding: '3px 8px',
    borderRadius: 'var(--radius-sm)',
    letterSpacing: '0.05em'
  },
  itemDescription: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem',
    color: 'var(--color-text-secondary)',
    lineHeight: 1.4,
    marginBottom: 'var(--space-md)'
  },
  itemMeta: {
    display: 'flex',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-md)',
    flexWrap: 'wrap'
  },
  metaBadge: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    padding: '2px 6px',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--color-text-muted)'
  },
  tagList: {
    display: 'flex',
    gap: 'var(--space-xs)',
    flexWrap: 'wrap',
    marginBottom: 'var(--space-md)'
  },
  tag: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    padding: '2px 8px',
    borderRadius: 'var(--radius-sm)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  synergiesSection: {
    marginTop: 'var(--space-md)',
    paddingTop: 'var(--space-md)',
    borderTop: '1px solid var(--color-border)'
  },
  synergiesLabel: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    marginBottom: 'var(--space-xs)'
  },
  synergiesList: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.8rem',
    color: 'var(--color-text-secondary)'
  },
  tips: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.8rem',
    color: 'var(--color-accent-cyan)',
    fontStyle: 'italic',
    marginTop: 'var(--space-sm)'
  },
  emptyState: {
    gridColumn: '1 / -1',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 'var(--space-2xl)',
    background: 'var(--color-bg-card)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--color-border)',
    textAlign: 'center'
  },
  emptyIcon: {
    fontSize: '3rem',
    marginBottom: 'var(--space-md)',
    opacity: 0.5
  },
  emptyText: {
    fontFamily: 'var(--font-body)',
    fontSize: '1rem',
    color: 'var(--color-text-muted)'
  },
  resultCount: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    color: 'var(--color-text-muted)',
    marginBottom: 'var(--space-md)'
  }
};

const getTierColors = (tier) => {
  switch (tier) {
    case 'S': return { bg: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24', border: '#f59e0b' };
    case 'A': return { bg: 'rgba(139, 92, 246, 0.2)', color: '#a78bfa', border: '#8b5cf6' };
    case 'B': return { bg: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', border: '#3b82f6' };
    default: return { bg: 'var(--color-bg-tertiary)', color: 'var(--color-text-secondary)', border: 'var(--color-border)' };
  }
};

const getTagColor = (tag) => {
  const colors = {
    burn: { bg: 'rgba(239, 68, 68, 0.2)', color: '#f87171' },
    poison: { bg: 'rgba(34, 197, 94, 0.2)', color: '#4ade80' },
    freeze: { bg: 'rgba(6, 182, 212, 0.2)', color: '#22d3ee' },
    shield: { bg: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa' },
    heal: { bg: 'rgba(236, 72, 153, 0.2)', color: '#f472b6' },
    damage: { bg: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24' },
    crit: { bg: 'rgba(249, 115, 22, 0.2)', color: '#fb923c' },
    charge: { bg: 'rgba(139, 92, 246, 0.2)', color: '#a78bfa' },
    haste: { bg: 'rgba(16, 185, 129, 0.2)', color: '#34d399' },
    slow: { bg: 'rgba(100, 116, 139, 0.2)', color: '#94a3b8' },
    gold: { bg: 'rgba(234, 179, 8, 0.2)', color: '#facc15' },
    ammo: { bg: 'rgba(168, 85, 247, 0.2)', color: '#c084fc' }
  };
  return colors[tag] || { bg: 'var(--color-bg-tertiary)', color: 'var(--color-text-muted)' };
};

function ItemsPanel({
  selectedHero: propSelectedHero,
  onHeroSelect,
  items: propItems = [],
  heroes: propHeroes = []
}) {
  // Use props ou fallback para dados estáticos
  const allItems = propItems.length > 0 ? propItems : ITEMS;
  const heroList = propHeroes.length > 0 ? propHeroes : HERO_LIST;
  
  const [heroFilter, setHeroFilter] = useState(propSelectedHero || 'all');
  const [tierFilter, setTierFilter] = useState('all');
  const [tagFilter, setTagFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  console.log('[ITEMS-PANEL] Renderizando - Filtros:', { heroFilter, tierFilter, tagFilter, searchQuery });
  console.log('[ITEMS-PANEL] Dados disponíveis - Itens:', allItems.length, 'Heroes:', heroList.length);
  
  // Extrair todas as tags dos itens
  const allTags = useMemo(() => {
    const tags = new Set();
    allItems.forEach(item => {
      if (item.tags) {
        item.tags.forEach(tag => tags.add(tag));
      }
    });
    return Array.from(tags).sort();
  }, [allItems]);

  const filteredItems = useMemo(() => {
    console.log('[ITEMS-PANEL] Filtrando itens...');
    
    let items = [...allItems];

    if (heroFilter !== 'all') {
      items = items.filter(item => {
        if (item.heroes) {
          return item.heroes.includes(heroFilter) || item.heroes.includes('all');
        }
        return item.hero === heroFilter || item.hero === 'any';
      });
    }

    if (tierFilter !== 'all') {
      items = items.filter(item => item.tier === tierFilter);
    }

    if (tagFilter !== 'all') {
      items = items.filter(item => item.tags && item.tags.includes(tagFilter));
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      items = items.filter(item =>
        item.name.toLowerCase().includes(query) ||
        (item.description || '').toLowerCase().includes(query)
      );
    }

    console.log('[ITEMS-PANEL] Itens filtrados:', items.length);
    return items;
  }, [heroFilter, tierFilter, tagFilter, searchQuery, allItems]);
  
  const handleHeroFilter = (heroId) => {
    console.log('[ITEMS-PANEL] Filtro herói:', heroId);
    setHeroFilter(heroId);
    if (onHeroSelect && heroId !== 'all') {
      onHeroSelect(heroId);
    }
  };
  
  const stats = useMemo(() => ({
    total: allItems.length,
    filtered: filteredItems.length,
    fromDB: propItems.length > 0
  }), [allItems, filteredItems, propItems]);

  const getHeroById = (id) => heroList.find(h => h.id === id);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>
          💎 Database de Itens
          {stats.fromDB && (
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              background: 'rgba(34, 197, 94, 0.1)',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              borderRadius: '20px',
              fontSize: '0.75rem',
              color: '#22c55e',
              marginLeft: 'var(--space-md)'
            }}>
              <span>✓</span> Sincronizado
            </span>
          )}
        </h1>
        <p style={styles.subtitle}>
          {stats.total} itens disponíveis - {stats.filtered} exibindo
        </p>
      </div>

      {/* Filters */}
      <div style={styles.filters}>
        <div style={styles.filterGroup}>
          <span style={styles.filterLabel}>Herói</span>
          <div style={styles.filterButtons}>
            <button
              style={{
                ...styles.filterButton,
                ...(heroFilter === 'all' ? styles.filterButtonActive : {})
              }}
              onClick={() => handleHeroFilter('all')}
            >
              Todos
            </button>
            {heroList.map(hero => (
              <button
                key={hero.id}
                style={{
                  ...styles.filterButton,
                  ...(heroFilter === hero.id ? styles.filterButtonActive : {})
                }}
                onClick={() => handleHeroFilter(hero.id)}
              >
                {hero.icon}
              </button>
            ))}
          </div>
        </div>

        <div style={styles.filterGroup}>
          <span style={styles.filterLabel}>Tier</span>
          <div style={styles.filterButtons}>
            {['all', 'S', 'A', 'B'].map(tier => (
              <button
                key={tier}
                style={{
                  ...styles.filterButton,
                  ...(tierFilter === tier ? styles.filterButtonActive : {})
                }}
                onClick={() => {
                  console.log('[ITEMS-PANEL] Filtro tier:', tier);
                  setTierFilter(tier);
                }}
              >
                {tier === 'all' ? 'Todos' : `Tier ${tier}`}
              </button>
            ))}
          </div>
        </div>

        <div style={styles.filterGroup}>
          <span style={styles.filterLabel}>Tag</span>
          <div style={styles.filterButtons}>
            <button
              style={{
                ...styles.filterButton,
                ...(tagFilter === 'all' ? styles.filterButtonActive : {})
              }}
              onClick={() => setTagFilter('all')}
            >
              Todas
            </button>
            {(allTags.length > 0 ? allTags : Object.values(ITEM_TAGS)).slice(0, 12).map(tag => (
              <button
                key={tag}
                style={{
                  ...styles.filterButton,
                  ...(tagFilter === tag ? styles.filterButtonActive : {})
                }}
                onClick={() => {
                  console.log('[ITEMS-PANEL] Filtro tag:', tag);
                  setTagFilter(tag);
                }}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div style={styles.filterGroup}>
          <span style={styles.filterLabel}>Buscar</span>
          <input
            type="text"
            placeholder="Nome ou descrição..."
            style={styles.searchInput}
            value={searchQuery}
            onChange={(e) => {
              console.log('[ITEMS-PANEL] Busca:', e.target.value);
              setSearchQuery(e.target.value);
            }}
          />
        </div>
      </div>

      <p style={styles.resultCount}>
        Exibindo {filteredItems.length} de {ITEMS.length} itens
      </p>

      {/* Items Grid */}
      <div style={styles.grid}>
        {filteredItems.length > 0 ? (
          filteredItems.map(item => {
            const tierColors = getTierColors(item.tier);
            const hero = item.hero !== 'any' ? getHeroById(item.hero) : null;
            
            return (
              <div
                key={item.id}
                style={styles.itemCard}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = tierColors.border;
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = `0 4px 20px rgba(0, 0, 0, 0.3)`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-border)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div style={styles.itemHeader}>
                  <div>
                    <h3 style={styles.itemName}>{item.name}</h3>
                    <div style={styles.itemMeta}>
                      {hero && (
                        <span style={{
                          ...styles.metaBadge,
                          background: `${hero.color}20`,
                          color: hero.color
                        }}>
                          {hero.icon} {hero.name}
                        </span>
                      )}
                      {item.hero === 'any' && (
                        <span style={styles.metaBadge}>🌐 Universal</span>
                      )}
                      <span style={styles.metaBadge}>{item.size}</span>
                      <span style={styles.metaBadge}>{item.type}</span>
                    </div>
                  </div>
                  <span
                    style={{
                      ...styles.tierBadge,
                      background: tierColors.bg,
                      color: tierColors.color,
                      border: `1px solid ${tierColors.border}`
                    }}
                  >
                    {item.tier}
                  </span>
                </div>

                <p style={styles.itemDescription}>{item.description}</p>

                <div style={styles.tagList}>
                  {item.tags.map(tag => {
                    const tagColor = getTagColor(tag);
                    return (
                      <span
                        key={tag}
                        style={{
                          ...styles.tag,
                          background: tagColor.bg,
                          color: tagColor.color
                        }}
                      >
                        {tag}
                      </span>
                    );
                  })}
                </div>

                {item.synergies && item.synergies.length > 0 && (
                  <div style={styles.synergiesSection}>
                    <span style={styles.synergiesLabel}>Sinergias</span>
                    <p style={styles.synergiesList}>
                      {item.synergies.join(' • ')}
                    </p>
                  </div>
                )}

                {item.tips && (
                  <p style={styles.tips}>💡 {item.tips}</p>
                )}
              </div>
            );
          })
        ) : (
          <div style={styles.emptyState}>
            <span style={styles.emptyIcon}>🔍</span>
            <p style={styles.emptyText}>
              Nenhum item encontrado com os filtros selecionados
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ItemsPanel;
