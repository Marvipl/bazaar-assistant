import React, { useState, useMemo } from 'react';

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
  statsBar: {
    display: 'flex',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-xl)',
    flexWrap: 'wrap'
  },
  statBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-xs)',
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.85rem',
    color: 'var(--color-text-secondary)'
  },
  statNumber: {
    fontFamily: 'var(--font-mono)',
    fontWeight: 600,
    color: 'var(--color-accent-gold)'
  },
  categoryTabs: {
    display: 'flex',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-xl)',
    flexWrap: 'wrap'
  },
  categoryTab: {
    padding: 'var(--space-sm) var(--space-lg)',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--color-text-secondary)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontSize: '0.9rem',
    fontWeight: 500
  },
  categoryTabActive: {
    background: 'rgba(245, 158, 11, 0.1)',
    borderColor: 'var(--color-accent-gold)',
    color: 'var(--color-accent-gold)'
  },
  filters: {
    display: 'flex',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-lg)',
    flexWrap: 'wrap',
    alignItems: 'center'
  },
  searchInput: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem',
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--color-text-primary)',
    width: '300px'
  },
  filterSelect: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem',
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--color-text-primary)',
    cursor: 'pointer'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: 'var(--space-md)'
  },
  card: {
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-md)',
    transition: 'all 0.2s ease',
    cursor: 'pointer'
  },
  cardHeader: {
    display: 'flex',
    gap: 'var(--space-md)',
    alignItems: 'flex-start',
    marginBottom: 'var(--space-sm)'
  },
  cardImage: {
    width: '64px',
    height: '64px',
    borderRadius: 'var(--radius-md)',
    objectFit: 'cover',
    background: 'var(--color-bg-tertiary)',
    border: '1px solid var(--color-border)'
  },
  cardImagePlaceholder: {
    width: '64px',
    height: '64px',
    borderRadius: 'var(--radius-md)',
    background: 'var(--color-bg-tertiary)',
    border: '1px solid var(--color-border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem'
  },
  cardInfo: {
    flex: 1,
    minWidth: 0
  },
  cardName: {
    fontFamily: 'var(--font-display)',
    fontSize: '1rem',
    fontWeight: 700,
    color: 'var(--color-text-primary)',
    marginBottom: '4px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  cardMeta: {
    display: 'flex',
    gap: 'var(--space-xs)',
    flexWrap: 'wrap'
  },
  badge: {
    padding: '2px 8px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.7rem',
    fontWeight: 500,
    textTransform: 'uppercase'
  },
  tagList: {
    display: 'flex',
    gap: '4px',
    flexWrap: 'wrap',
    marginTop: 'var(--space-sm)'
  },
  tag: {
    padding: '2px 6px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.65rem',
    background: 'var(--color-bg-tertiary)',
    color: 'var(--color-text-muted)'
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

// Cores por tipo
const TYPE_COLORS = {
  item: { bg: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24' },
  skill: { bg: 'rgba(139, 92, 246, 0.2)', color: '#a78bfa' },
  merchant: { bg: 'rgba(34, 197, 94, 0.2)', color: '#4ade80' },
  monster: { bg: 'rgba(239, 68, 68, 0.2)', color: '#f87171' },
  skin: { bg: 'rgba(6, 182, 212, 0.2)', color: '#22d3ee' }
};

// Cores por tamanho
const SIZE_COLORS = {
  Small: { bg: 'rgba(100, 116, 139, 0.2)', color: '#94a3b8' },
  Medium: { bg: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa' },
  Large: { bg: 'rgba(168, 85, 247, 0.2)', color: '#c084fc' }
};

// Ícones por categoria
const CATEGORY_ICONS = {
  all: '📚',
  item: '💎',
  skill: '⚡',
  merchant: '🏪',
  monster: '👹',
  skin: '🎨'
};

function WikiPanel({ items = [] }) {
  const [category, setCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [heroFilter, setHeroFilter] = useState('all');
  const [sizeFilter, setSizeFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);

  console.log('[WIKI-PANEL] Renderizando - Total items:', items.length);
  console.log('[WIKI-PANEL] Categoria:', category, 'Busca:', searchQuery);

  // Calcula estatísticas por tipo
  const stats = useMemo(() => {
    const counts = {
      total: items.length,
      item: 0,
      skill: 0,
      merchant: 0,
      monster: 0,
      skin: 0
    };
    
    items.forEach(item => {
      const type = (item.type || 'item').toLowerCase();
      if (counts[type] !== undefined) {
        counts[type]++;
      } else {
        counts.item++;
      }
    });
    
    console.log('[WIKI-PANEL] Stats:', counts);
    return counts;
  }, [items]);

  // Extrai heróis únicos
  const heroes = useMemo(() => {
    const heroSet = new Set();
    items.forEach(item => {
      if (item.hero) {
        heroSet.add(item.hero);
      }
    });
    return Array.from(heroSet).sort();
  }, [items]);

  // Filtra itens
  const filteredItems = useMemo(() => {
    console.log('[WIKI-PANEL] Filtrando...');
    
    let result = [...items];

    // Filtro por categoria
    if (category !== 'all') {
      result = result.filter(item => {
        const type = (item.type || 'item').toLowerCase();
        return type === category;
      });
    }

    // Filtro por herói
    if (heroFilter !== 'all') {
      result = result.filter(item => item.hero === heroFilter);
    }

    // Filtro por tamanho
    if (sizeFilter !== 'all') {
      result = result.filter(item => item.size === sizeFilter);
    }

    // Busca por nome
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(item =>
        (item.name || '').toLowerCase().includes(query) ||
        (item.id || '').toLowerCase().includes(query)
      );
    }

    console.log('[WIKI-PANEL] Itens filtrados:', result.length);
    return result;
  }, [items, category, heroFilter, sizeFilter, searchQuery]);

  // Renderiza card de item
  const renderCard = (item) => {
    const type = (item.type || 'item').toLowerCase();
    const typeColor = TYPE_COLORS[type] || TYPE_COLORS.item;
    const sizeColor = SIZE_COLORS[item.size] || {};
    const tags = item.tags || [];

    return (
      <div
        key={item.id}
        style={styles.card}
        onClick={() => {
          console.log('[WIKI-PANEL] Item selecionado:', item.name);
          console.log('[WIKI-PANEL] Dados do item:', {
            id: item.id,
            description: item.description ? item.description.substring(0, 50) + '...' : 'SEM DESCRIÇÃO',
            enchantments: item.enchantments?.length || 0,
            tier: item.tier,
            hero: item.hero
          });
          setSelectedItem(item);
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = typeColor.color;
          e.currentTarget.style.transform = 'translateY(-2px)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--color-border)';
          e.currentTarget.style.transform = 'translateY(0)';
        }}
      >
        <div style={styles.cardHeader}>
          {(item.imageData || item.imageUrl) ? (
            <img
              src={item.imageData || item.imageUrl}
              alt={item.name}
              style={styles.cardImage}
              loading="lazy"
            />
          ) : (
            <div style={styles.cardImagePlaceholder}>
              {CATEGORY_ICONS[type] || '❓'}
            </div>
          )}
          
          <div style={styles.cardInfo}>
            <div style={styles.cardName} title={item.name}>
              {item.name || item.id}
            </div>
            
            <div style={styles.cardMeta}>
              <span style={{
                ...styles.badge,
                background: typeColor.bg,
                color: typeColor.color
              }}>
                {type}
              </span>
              
              {item.size && (
                <span style={{
                  ...styles.badge,
                  background: sizeColor.bg || 'var(--color-bg-tertiary)',
                  color: sizeColor.color || 'var(--color-text-muted)'
                }}>
                  {item.size}
                </span>
              )}
              
              {item.hero && item.hero !== 'Common' && (
                <span style={{
                  ...styles.badge,
                  background: 'rgba(139, 92, 246, 0.2)',
                  color: '#a78bfa'
                }}>
                  {item.hero}
                </span>
              )}
            </div>
          </div>
        </div>

        {tags.length > 0 && (
          <div style={styles.tagList}>
            {tags.slice(0, 5).map((tag, idx) => (
              <span key={idx} style={styles.tag}>
                {tag}
              </span>
            ))}
            {tags.length > 5 && (
              <span style={styles.tag}>+{tags.length - 5}</span>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>📚 Wiki do The Bazaar</h1>
        <p style={styles.subtitle}>
          Consulte todos os itens, skills, merchants, monsters e skins do jogo
        </p>
      </div>

      {/* Stats Bar */}
      <div style={styles.statsBar}>
        <div style={styles.statBadge}>
          <span>📦 Total:</span>
          <span style={styles.statNumber}>{stats.total}</span>
        </div>
        <div style={styles.statBadge}>
          <span>💎 Items:</span>
          <span style={styles.statNumber}>{stats.item}</span>
        </div>
        <div style={styles.statBadge}>
          <span>⚡ Skills:</span>
          <span style={styles.statNumber}>{stats.skill}</span>
        </div>
        <div style={styles.statBadge}>
          <span>🏪 Merchants:</span>
          <span style={styles.statNumber}>{stats.merchant}</span>
        </div>
        <div style={styles.statBadge}>
          <span>👹 Monsters:</span>
          <span style={styles.statNumber}>{stats.monster}</span>
        </div>
        <div style={styles.statBadge}>
          <span>🎨 Skins:</span>
          <span style={styles.statNumber}>{stats.skin}</span>
        </div>
      </div>

      {/* Category Tabs */}
      <div style={styles.categoryTabs}>
        {['all', 'item', 'skill', 'merchant', 'monster', 'skin'].map(cat => (
          <button
            key={cat}
            style={{
              ...styles.categoryTab,
              ...(category === cat ? styles.categoryTabActive : {})
            }}
            onClick={() => {
              console.log('[WIKI-PANEL] Mudando categoria para:', cat);
              setCategory(cat);
            }}
          >
            {CATEGORY_ICONS[cat]} {cat === 'all' ? 'Todos' : cat.charAt(0).toUpperCase() + cat.slice(1) + 's'}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div style={styles.filters}>
        <input
          type="text"
          placeholder="🔍 Buscar por nome..."
          style={styles.searchInput}
          value={searchQuery}
          onChange={(e) => {
            console.log('[WIKI-PANEL] Busca:', e.target.value);
            setSearchQuery(e.target.value);
          }}
        />
        
        <select
          style={styles.filterSelect}
          value={heroFilter}
          onChange={(e) => {
            console.log('[WIKI-PANEL] Filtro herói:', e.target.value);
            setHeroFilter(e.target.value);
          }}
        >
          <option value="all">Todos os heróis</option>
          {heroes.map(hero => (
            <option key={hero} value={hero}>{hero}</option>
          ))}
        </select>
        
        <select
          style={styles.filterSelect}
          value={sizeFilter}
          onChange={(e) => {
            console.log('[WIKI-PANEL] Filtro tamanho:', e.target.value);
            setSizeFilter(e.target.value);
          }}
        >
          <option value="all">Todos os tamanhos</option>
          <option value="Small">Small</option>
          <option value="Medium">Medium</option>
          <option value="Large">Large</option>
        </select>
      </div>

      <p style={styles.resultCount}>
        Exibindo {filteredItems.length} de {stats.total} registros
      </p>

      {/* Items Grid */}
      <div style={styles.grid}>
        {filteredItems.length > 0 ? (
          filteredItems.map(renderCard)
        ) : (
          <div style={styles.emptyState}>
            <span style={styles.emptyIcon}>🔍</span>
            <p style={styles.emptyText}>
              Nenhum registro encontrado com os filtros selecionados
            </p>
          </div>
        )}
      </div>

      {/* Modal de Detalhes */}
      {selectedItem && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.9)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: 'var(--space-lg)'
          }}
          onClick={() => setSelectedItem(null)}
        >
          <div 
            style={{
              background: 'linear-gradient(180deg, #1e1e2f 0%, #16162a 100%)',
              border: '1px solid rgba(245, 158, 11, 0.3)',
              borderRadius: '16px',
              maxWidth: '900px',
              width: '100%',
              maxHeight: '90vh',
              overflow: 'auto',
              boxShadow: '0 25px 50px rgba(0, 0, 0, 0.5)',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Botão fechar */}
            <button
              onClick={() => setSelectedItem(null)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'rgba(255, 255, 255, 0.1)',
                border: 'none',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'var(--color-text-secondary)',
                fontSize: '1.2rem',
                zIndex: 10
              }}
            >
              ✕
            </button>
            
            {/* Header do Modal */}
            <div style={{
              display: 'flex',
              gap: '24px',
              padding: '24px',
              borderBottom: '1px solid rgba(255,255,255,0.1)'
            }}>
              {/* Imagem */}
              {(selectedItem.imageData || selectedItem.imageUrl) ? (
                <img
                  src={selectedItem.imageData || selectedItem.imageUrl}
                  alt={selectedItem.name}
                  style={{
                    width: '140px',
                    height: '140px',
                    borderRadius: '12px',
                    objectFit: 'cover',
                    border: '2px solid rgba(245, 158, 11, 0.3)',
                    flexShrink: 0
                  }}
                />
              ) : (
                <div style={{
                  width: '140px',
                  height: '140px',
                  borderRadius: '12px',
                  background: 'var(--color-bg-tertiary)',
                  border: '2px solid var(--color-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '3rem',
                  flexShrink: 0
                }}>
                  {CATEGORY_ICONS[(selectedItem.type || 'item').toLowerCase()] || '❓'}
                </div>
              )}
              
              <div style={{ flex: 1, minWidth: 0 }}>
                {/* Nome */}
                <h2 style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.75rem',
                  fontWeight: 800,
                  color: 'var(--color-text-primary)',
                  margin: '0 0 12px 0'
                }}>
                  {selectedItem.name}
                </h2>
                
                {/* Badges */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                  {selectedItem.hero && (
                    <span style={{
                      padding: '6px 14px',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      background: 'rgba(245, 158, 11, 0.2)',
                      color: '#fbbf24',
                      border: '1px solid rgba(245, 158, 11, 0.4)'
                    }}>
                      {selectedItem.hero}
                    </span>
                  )}
                  
                  {selectedItem.size && (
                    <span style={{
                      padding: '6px 14px',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      background: 'rgba(139, 92, 246, 0.2)',
                      color: '#a78bfa',
                      border: '1px solid rgba(139, 92, 246, 0.4)'
                    }}>
                      {selectedItem.size}
                    </span>
                  )}
                  
                  {/* Health (para monsters) */}
                  {selectedItem.health && (
                    <span style={{
                      padding: '6px 14px',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      background: 'rgba(239, 68, 68, 0.2)',
                      color: '#f87171',
                      border: '1px solid rgba(239, 68, 68, 0.4)'
                    }}>
                      ❤️ {selectedItem.health} HP
                    </span>
                  )}
                  
                  {/* Day (para monsters) */}
                  {selectedItem.day && (
                    <span style={{
                      padding: '6px 14px',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      background: 'rgba(59, 130, 246, 0.2)',
                      color: '#60a5fa',
                      border: '1px solid rgba(59, 130, 246, 0.4)'
                    }}>
                      📅 Day {selectedItem.day}
                    </span>
                  )}
                  
                  {/* SellsType (para merchants) */}
                  {selectedItem.sellsType && (
                    <span style={{
                      padding: '6px 14px',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      background: 'rgba(34, 197, 94, 0.2)',
                      color: '#4ade80',
                      border: '1px solid rgba(34, 197, 94, 0.4)'
                    }}>
                      🛒 {selectedItem.sellsType}
                    </span>
                  )}
                  
                  {/* Quantidade de items (para merchants) */}
                  {selectedItem.soldItems && selectedItem.soldItems.length > 0 && (
                    <span style={{
                      padding: '6px 14px',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      background: 'rgba(251, 191, 36, 0.2)',
                      color: '#fbbf24',
                      border: '1px solid rgba(251, 191, 36, 0.4)'
                    }}>
                      📦 {selectedItem.soldItems.length} items
                    </span>
                  )}
                  
                  <span style={{
                    padding: '6px 14px',
                    borderRadius: '20px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    background: TYPE_COLORS[(selectedItem.type || 'item').toLowerCase()]?.bg || 'rgba(100, 116, 139, 0.2)',
                    color: TYPE_COLORS[(selectedItem.type || 'item').toLowerCase()]?.color || '#94a3b8',
                    border: `1px solid ${TYPE_COLORS[(selectedItem.type || 'item').toLowerCase()]?.color || '#94a3b8'}40`
                  }}>
                    {selectedItem.type || 'Item'}
                  </span>
                </div>
                
                {/* Tags/Propriedades no header */}
                {(selectedItem.tags || []).length > 0 && (
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {selectedItem.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '6px',
                          fontSize: '0.75rem',
                          fontWeight: 500,
                          background: 'rgba(34, 197, 94, 0.15)',
                          color: '#4ade80',
                          border: '1px solid rgba(34, 197, 94, 0.3)'
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            {/* Conteúdo do Modal */}
            <div style={{ padding: '24px' }}>
              
              {/* Descrição Principal */}
              {selectedItem.description && (
                <div style={{
                  background: 'rgba(59, 130, 246, 0.08)',
                  border: '1px solid rgba(59, 130, 246, 0.2)',
                  borderRadius: '12px',
                  padding: '20px',
                  marginBottom: '24px'
                }}>
                  <div style={{ 
                    fontSize: '1rem', 
                    lineHeight: 1.7,
                    color: 'var(--color-text-primary)'
                  }}
                    dangerouslySetInnerHTML={{ 
                      __html: formatDescription(selectedItem.description) 
                    }}
                  />
                </div>
              )}
              
              {/* Tooltips (se houver múltiplos) */}
              {selectedItem.tooltips && selectedItem.tooltips.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <h3 style={{
                    fontSize: '0.85rem',
                    color: 'var(--color-text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    marginBottom: '12px'
                  }}>
                    Efeitos
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {selectedItem.tooltips.map((tooltip, idx) => (
                      <div 
                        key={idx}
                        style={{
                          background: 'var(--color-bg-secondary)',
                          borderRadius: '8px',
                          padding: '12px 16px',
                          border: '1px solid var(--color-border)',
                          fontSize: '0.9rem',
                          color: 'var(--color-text-secondary)'
                        }}
                        dangerouslySetInnerHTML={{ 
                          __html: formatDescription(typeof tooltip === 'string' ? tooltip : tooltip.text || JSON.stringify(tooltip)) 
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
              
              {/* Tiers/Níveis */}
              {selectedItem.tiers && selectedItem.tiers.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <h3 style={{
                    fontSize: '0.85rem',
                    color: 'var(--color-text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    marginBottom: '12px'
                  }}>
                    Níveis
                  </h3>
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                    gap: '12px' 
                  }}>
                    {selectedItem.tiers.map((tier, idx) => {
                      const tierColors = {
                        'Bronze': { bg: 'rgba(180, 83, 9, 0.15)', color: '#f59e0b', border: 'rgba(180, 83, 9, 0.3)' },
                        'Silver': { bg: 'rgba(148, 163, 184, 0.15)', color: '#94a3b8', border: 'rgba(148, 163, 184, 0.3)' },
                        'Gold': { bg: 'rgba(234, 179, 8, 0.15)', color: '#facc15', border: 'rgba(234, 179, 8, 0.3)' },
                        'Diamond': { bg: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee', border: 'rgba(6, 182, 212, 0.3)' },
                        'Legendary': { bg: 'rgba(168, 85, 247, 0.15)', color: '#a78bfa', border: 'rgba(168, 85, 247, 0.3)' }
                      };
                      const tierName = tier.tier || tier.name || `Tier ${idx + 1}`;
                      const colors = tierColors[tierName] || tierColors['Bronze'];
                      
                      return (
                        <div 
                          key={idx}
                          style={{
                            background: colors.bg,
                            border: `1px solid ${colors.border}`,
                            borderRadius: '10px',
                            padding: '14px'
                          }}
                        >
                          <div style={{ 
                            fontWeight: 700, 
                            color: colors.color,
                            marginBottom: '8px',
                            fontSize: '0.9rem'
                          }}>
                            {tierName}
                          </div>
                          {tier.description && (
                            <div 
                              style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}
                              dangerouslySetInnerHTML={{ __html: formatDescription(tier.description) }}
                            />
                          )}
                          {tier.attributes && Object.keys(tier.attributes).length > 0 && (
                            <div style={{ marginTop: '8px', fontSize: '0.8rem' }}>
                              {Object.entries(tier.attributes).map(([key, val]) => (
                                <div key={key} style={{ color: 'var(--color-text-muted)' }}>
                                  {key}: <span style={{ color: colors.color }}>{val}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              
              {/* Enchantments */}
              {selectedItem.enchantments && selectedItem.enchantments.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <h3 style={{
                    fontSize: '0.85rem',
                    color: 'var(--color-text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    marginBottom: '12px'
                  }}>
                    Encantamentos
                  </h3>
                  <div style={{ 
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
                    gap: '10px'
                  }}>
                    {selectedItem.enchantments.map((ench, idx) => {
                      const enchName = typeof ench === 'string' ? ench : ench.name || ench.id;
                      const enchDesc = typeof ench === 'object' ? ench.description : null;
                      
                      // Cores por tipo de enchantment
                      const enchColors = {
                        'Deadly': '#ef4444',
                        'Fiery': '#f97316',
                        'Golden': '#facc15',
                        'Heavy': '#6b7280',
                        'Icy': '#22d3ee',
                        'Obsidian': '#1f2937',
                        'Radiant': '#fbbf24',
                        'Restorative': '#ec4899',
                        'Shielded': '#3b82f6',
                        'Shiny': '#f59e0b',
                        'Toxic': '#22c55e',
                        'Turbo': '#8b5cf6'
                      };
                      const color = enchColors[enchName] || '#a78bfa';
                      
                      return (
                        <div 
                          key={idx}
                          style={{
                            background: 'var(--color-bg-secondary)',
                            border: '1px solid var(--color-border)',
                            borderRadius: '8px',
                            padding: '12px',
                            borderLeft: `3px solid ${color}`
                          }}
                        >
                          <div style={{ 
                            fontWeight: 600, 
                            color: color,
                            marginBottom: enchDesc ? '6px' : 0,
                            fontSize: '0.9rem'
                          }}>
                            {enchName}
                          </div>
                          {enchDesc && (
                            <div 
                              style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', lineHeight: 1.4 }}
                              dangerouslySetInnerHTML={{ __html: formatDescription(enchDesc) }}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              
              {/* Atributos/Stats */}
              {selectedItem.attributes && Object.keys(selectedItem.attributes).length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <h3 style={{
                    fontSize: '0.85rem',
                    color: 'var(--color-text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    marginBottom: '12px'
                  }}>
                    Atributos
                  </h3>
                  <div style={{ 
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                    gap: '10px'
                  }}>
                    {Object.entries(selectedItem.attributes).map(([key, value]) => (
                      <div 
                        key={key}
                        style={{
                          background: 'var(--color-bg-secondary)',
                          border: '1px solid var(--color-border)',
                          borderRadius: '8px',
                          padding: '12px',
                          textAlign: 'center'
                        }}
                      >
                        <div style={{ 
                          fontSize: '1.25rem', 
                          fontWeight: 700,
                          color: '#fbbf24'
                        }}>
                          {value}
                        </div>
                        <div style={{ 
                          fontSize: '0.75rem', 
                          color: 'var(--color-text-muted)',
                          textTransform: 'capitalize'
                        }}>
                          {key.replace(/_/g, ' ')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Cooldown/Ammo */}
              {(selectedItem.cooldown || selectedItem.ammo) && (
                <div style={{ 
                  display: 'flex', 
                  gap: '16px', 
                  marginBottom: '24px',
                  flexWrap: 'wrap'
                }}>
                  {selectedItem.cooldown && (
                    <div style={{
                      background: 'rgba(59, 130, 246, 0.1)',
                      border: '1px solid rgba(59, 130, 246, 0.3)',
                      borderRadius: '8px',
                      padding: '12px 20px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <span style={{ fontSize: '1.2rem' }}>⏱️</span>
                      <div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                          Cooldown
                        </div>
                        <div style={{ fontWeight: 600, color: '#60a5fa' }}>
                          {selectedItem.cooldown}s
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {selectedItem.ammo && (
                    <div style={{
                      background: 'rgba(168, 85, 247, 0.1)',
                      border: '1px solid rgba(168, 85, 247, 0.3)',
                      borderRadius: '8px',
                      padding: '12px 20px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <span style={{ fontSize: '1.2rem' }}>🔫</span>
                      <div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>
                          Munição
                        </div>
                        <div style={{ fontWeight: 600, color: '#c084fc' }}>
                          {selectedItem.ammo}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {/* Monster Skills */}
              {selectedItem.skills && selectedItem.skills.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <h3 style={{
                    fontSize: '0.85rem',
                    color: 'var(--color-text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    marginBottom: '12px'
                  }}>
                    🎯 Skills do Monster
                  </h3>
                  <div style={{ 
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}>
                    {selectedItem.skills.map((skill, idx) => {
                      const tierColors = {
                        'Bronze': { bg: 'rgba(180, 83, 9, 0.15)', color: '#f59e0b', border: 'rgba(180, 83, 9, 0.3)' },
                        'Silver': { bg: 'rgba(148, 163, 184, 0.15)', color: '#94a3b8', border: 'rgba(148, 163, 184, 0.3)' },
                        'Gold': { bg: 'rgba(234, 179, 8, 0.15)', color: '#facc15', border: 'rgba(234, 179, 8, 0.3)' },
                        'Diamond': { bg: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee', border: 'rgba(6, 182, 212, 0.3)' },
                        'Legendary': { bg: 'rgba(168, 85, 247, 0.15)', color: '#a78bfa', border: 'rgba(168, 85, 247, 0.3)' }
                      };
                      const colors = tierColors[skill.tier] || tierColors['Bronze'];
                      
                      return (
                        <div 
                          key={idx}
                          style={{
                            background: colors.bg,
                            border: `1px solid ${colors.border}`,
                            borderRadius: '10px',
                            padding: '14px'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                            <span style={{ fontWeight: 700, color: 'var(--color-text-primary)' }}>
                              {skill.name}
                            </span>
                            <span style={{
                              padding: '2px 8px',
                              borderRadius: '12px',
                              fontSize: '0.7rem',
                              fontWeight: 600,
                              background: colors.bg,
                              color: colors.color,
                              border: `1px solid ${colors.border}`
                            }}>
                              {skill.tier}
                            </span>
                            {skill.types && skill.types.map((type, tidx) => (
                              <span key={tidx} style={{
                                padding: '2px 8px',
                                borderRadius: '12px',
                                fontSize: '0.7rem',
                                background: 'var(--color-bg-tertiary)',
                                color: 'var(--color-text-muted)'
                              }}>
                                {type}
                              </span>
                            ))}
                          </div>
                          {skill.description && (
                            <div 
                              style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}
                              dangerouslySetInnerHTML={{ __html: formatDescription(skill.description) }}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              
              {/* Monster Items */}
              {selectedItem.items && selectedItem.items.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <h3 style={{
                    fontSize: '0.85rem',
                    color: 'var(--color-text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    marginBottom: '12px'
                  }}>
                    🎒 Items do Monster
                  </h3>
                  <div style={{ 
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                    gap: '10px'
                  }}>
                    {selectedItem.items.map((item, idx) => {
                      const tierColors = {
                        'Bronze': { bg: 'rgba(180, 83, 9, 0.15)', color: '#f59e0b', border: 'rgba(180, 83, 9, 0.3)' },
                        'Silver': { bg: 'rgba(148, 163, 184, 0.15)', color: '#94a3b8', border: 'rgba(148, 163, 184, 0.3)' },
                        'Gold': { bg: 'rgba(234, 179, 8, 0.15)', color: '#facc15', border: 'rgba(234, 179, 8, 0.3)' },
                        'Diamond': { bg: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee', border: 'rgba(6, 182, 212, 0.3)' },
                        'Legendary': { bg: 'rgba(168, 85, 247, 0.15)', color: '#a78bfa', border: 'rgba(168, 85, 247, 0.3)' }
                      };
                      const colors = tierColors[item.tier] || tierColors['Bronze'];
                      
                      return (
                        <div 
                          key={idx}
                          style={{
                            background: colors.bg,
                            border: `1px solid ${colors.border}`,
                            borderRadius: '10px',
                            padding: '12px'
                          }}
                        >
                          <div style={{ fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: '4px' }}>
                            {item.name}
                          </div>
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '6px' }}>
                            <span style={{
                              padding: '2px 6px',
                              borderRadius: '10px',
                              fontSize: '0.65rem',
                              fontWeight: 600,
                              color: colors.color
                            }}>
                              {item.tier}
                            </span>
                            {item.types && item.types.map((type, tidx) => (
                              <span key={tidx} style={{
                                padding: '2px 6px',
                                borderRadius: '10px',
                                fontSize: '0.65rem',
                                background: 'var(--color-bg-tertiary)',
                                color: 'var(--color-text-muted)'
                              }}>
                                {type}
                              </span>
                            ))}
                          </div>
                          {item.description && (
                            <div 
                              style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', lineHeight: 1.4 }}
                              dangerouslySetInnerHTML={{ __html: formatDescription(item.description) }}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              
              {/* Merchant Sold Items */}
              {selectedItem.type === 'merchant' && selectedItem.soldItems && selectedItem.soldItems.length > 0 && (
                <div style={{ marginBottom: '24px' }}>
                  <h3 style={{
                    fontSize: '0.85rem',
                    color: 'var(--color-text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    marginBottom: '12px'
                  }}>
                    🛒 Items à Venda ({selectedItem.soldItems.length})
                  </h3>
                  <div style={{ 
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                    gap: '8px',
                    maxHeight: '400px',
                    overflowY: 'auto',
                    padding: '4px'
                  }}>
                    {selectedItem.soldItems.map((item, idx) => (
                      <div 
                        key={idx}
                        style={{
                          background: item.type === 'skill' 
                            ? 'rgba(168, 85, 247, 0.1)' 
                            : 'rgba(34, 197, 94, 0.1)',
                          border: `1px solid ${item.type === 'skill' 
                            ? 'rgba(168, 85, 247, 0.2)' 
                            : 'rgba(34, 197, 94, 0.2)'}`,
                          borderRadius: '8px',
                          padding: '8px 10px',
                          fontSize: '0.75rem',
                          color: 'var(--color-text-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <span style={{ 
                          fontSize: '0.65rem',
                          opacity: 0.7
                        }}>
                          {item.type === 'skill' ? '🎯' : '📦'}
                        </span>
                        <span style={{ 
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {item.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* ID (colapsado) */}
              <div style={{
                background: 'var(--color-bg-secondary)',
                borderRadius: '8px',
                padding: '12px 16px',
                border: '1px solid var(--color-border)'
              }}>
                <div style={{ 
                  fontSize: '0.7rem', 
                  color: 'var(--color-text-muted)', 
                  textTransform: 'uppercase',
                  marginBottom: '4px'
                }}>
                  ID
                </div>
                <div style={{ 
                  fontFamily: 'var(--font-mono)', 
                  fontSize: '0.75rem', 
                  color: 'var(--color-text-secondary)',
                  wordBreak: 'break-all'
                }}>
                  {selectedItem.id}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Função para formatar descrição com cores (keywords do jogo)
function formatDescription(text) {
  if (!text) return '';
  
  // Primeiro, formatar os números ANTES de adicionar spans com cores hex
  let formatted = text;
  
  // Números com + ou valores (ex: +20, 5%, 1.5)
  formatted = formatted.replace(/(\+?\d+(?:\.\d+)?%?)/g, '{{NUM:$1}}');
  
  // Agora aplicar cores nas keywords
  const keywords = {
    'Crit Chance': '#f59e0b',
    'Weapon': '#ef4444',
    'Weapons': '#ef4444',
    'Shield': '#3b82f6',
    'Damage': '#ef4444',
    'Heal': '#ec4899',
    'Burn': '#f97316',
    'Poison': '#22c55e',
    'Freeze': '#22d3ee',
    'Slow': '#6b7280',
    'Haste': '#10b981',
    'Crit': '#f59e0b',
    'Ammo': '#a78bfa',
    'Gold': '#facc15',
    'Charge': '#8b5cf6',
    'Regen': '#10b981',
    'Lifesteal': '#ec4899'
  };
  
  // Aplicar keywords (ordenar por tamanho desc para pegar "Crit Chance" antes de "Crit")
  const sortedKeywords = Object.entries(keywords).sort((a, b) => b[0].length - a[0].length);
  
  sortedKeywords.forEach(([word, color]) => {
    const regex = new RegExp(`\\b(${word})\\b`, 'gi');
    formatted = formatted.replace(regex, `<span style="color: ${color}; font-weight: 600;">$1</span>`);
  });
  
  // Substituir placeholders de números por spans coloridos
  formatted = formatted.replace(/\{\{NUM:([^}]+)\}\}/g, '<span style="color: #fbbf24; font-weight: 600;">$1</span>');
  
  return formatted;
}

export default WikiPanel;
