/**
 * ItemSearch.jsx - Campo de busca de itens com sugestões em tempo real
 * Permite buscar e selecionar itens para adicionar ao board ou banco
 * @version 5.0.0 - Removido filtro por herói (todos itens disponíveis)
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import ItemAvatar from './ItemAvatar';

console.log('[ITEM-SEARCH] Componente carregado v5.0.0');

const styles = {
  container: {
    position: 'relative',
    width: '100%'
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center'
  },
  input: {
    width: '100%',
    padding: 'var(--space-sm) var(--space-md)',
    paddingLeft: 'var(--space-xl)',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--color-text-primary)',
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem',
    outline: 'none',
    transition: 'all 0.2s ease'
  },
  inputFocused: {
    borderColor: 'var(--color-accent)',
    boxShadow: '0 0 0 2px rgba(139, 92, 246, 0.2)'
  },
  searchIcon: {
    position: 'absolute',
    left: 'var(--space-sm)',
    color: 'var(--color-text-muted)',
    fontSize: '1rem',
    pointerEvents: 'none'
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 'var(--space-xs)',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    maxHeight: '350px',
    overflowY: 'auto',
    zIndex: 100,
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
  },
  suggestionItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)',
    padding: 'var(--space-sm) var(--space-md)',
    cursor: 'pointer',
    transition: 'background 0.2s ease',
    borderBottom: '1px solid var(--color-border)'
  },
  suggestionItemHover: {
    background: 'var(--color-bg-tertiary)'
  },
  suggestionItemSelected: {
    background: 'rgba(139, 92, 246, 0.1)'
  },
  itemImageContainer: {
    width: '48px',
    height: '48px',
    borderRadius: 'var(--radius-sm)',
    overflow: 'hidden',
    flexShrink: 0,
    background: 'var(--color-bg-tertiary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  itemImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  itemInfo: {
    flex: 1,
    minWidth: 0
  },
  itemName: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.9rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  itemMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    marginTop: '2px'
  },
  itemType: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  itemHero: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.65rem',
    padding: '1px 6px',
    borderRadius: 'var(--radius-sm)',
    background: 'rgba(139, 92, 246, 0.2)',
    color: '#a78bfa'
  },
  itemTier: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    padding: '1px 6px',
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
  tierB: {
    background: 'rgba(59, 130, 246, 0.2)',
    color: '#60a5fa'
  },
  tierC: {
    background: 'rgba(156, 163, 175, 0.2)',
    color: '#9ca3af'
  },
  tagList: {
    display: 'flex',
    gap: 'var(--space-xs)',
    marginTop: '4px',
    flexWrap: 'wrap'
  },
  tag: {
    fontSize: '0.6rem',
    padding: '1px 4px',
    borderRadius: '3px',
    background: 'var(--color-bg-primary)',
    color: 'var(--color-text-muted)'
  },
  noResults: {
    padding: 'var(--space-lg)',
    textAlign: 'center',
    color: 'var(--color-text-muted)',
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem'
  },
  clearButton: {
    position: 'absolute',
    right: 'var(--space-sm)',
    background: 'none',
    border: 'none',
    color: 'var(--color-text-muted)',
    cursor: 'pointer',
    padding: 'var(--space-xs)',
    fontSize: '0.8rem',
    opacity: 0.7,
    transition: 'opacity 0.2s'
  },
  itemSize: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.6rem',
    padding: '1px 4px',
    borderRadius: '3px',
    background: 'var(--color-bg-primary)',
    color: 'var(--color-text-muted)',
    textTransform: 'capitalize'
  }
};

function ItemSearch({ 
  items = [], 
  onItemSelect, 
  placeholder = 'Buscar item...',
  filterHero = null,  // Mantido para compatibilidade, mas não filtra mais
  excludeItems = [],
  showSize = false,
  availableSlots = 10
}) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState(-1);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  console.log('[ITEM-SEARCH] Renderizando - Query:', query, '- Items disponíveis:', items.length);

  // Filtrar itens baseado na query
  const filteredItems = useCallback(() => {
    if (!query.trim()) return [];

    const lowerQuery = query.toLowerCase().trim();
    const excludeIds = new Set(excludeItems.map(i => i?.id));

    const results = items
      .filter(item => {
        // Excluir itens já selecionados
        if (excludeIds.has(item.id)) return false;

        // NÃO filtrar por herói - todos os itens estão disponíveis no jogo

        // Buscar por nome
        if (item.name?.toLowerCase().includes(lowerQuery)) return true;

        // Buscar por tags
        if (item.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))) return true;

        // Buscar por tipo
        if (item.type?.toLowerCase().includes(lowerQuery)) return true;
        
        // Buscar por descrição
        if (item.description?.toLowerCase().includes(lowerQuery)) return true;

        return false;
      })
      .slice(0, 12); // Limitar a 12 resultados
    
    console.log('[ITEM-SEARCH] Resultados filtrados:', results.length);
    return results;
  }, [query, items, excludeItems]);

  const suggestions = filteredItems();

  // Reset selected index quando sugestões mudam
  useEffect(() => {
    setSelectedIndex(0);
  }, [suggestions.length]);

  // Scroll para item selecionado
  useEffect(() => {
    if (dropdownRef.current && suggestions.length > 0) {
      const selectedElement = dropdownRef.current.children[selectedIndex];
      if (selectedElement) {
        selectedElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex, suggestions.length]);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    console.log('[ITEM-SEARCH] Query alterada:', value);
  };

  const handleKeyDown = (e) => {
    if (suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % suggestions.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + suggestions.length) % suggestions.length);
        break;
      case 'Enter':
        e.preventDefault();
        if (suggestions[selectedIndex]) {
          handleSelectItem(suggestions[selectedIndex]);
        }
        break;
      case 'Escape':
        setQuery('');
        inputRef.current?.blur();
        break;
      default:
        break;
    }
  };

  const handleSelectItem = (item) => {
    console.log('[ITEM-SEARCH] Item selecionado:', item.name);
    setQuery('');
    setSelectedIndex(0);
    inputRef.current?.blur();
    if (onItemSelect) {
      onItemSelect(item);
    }
  };

  const handleClear = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  const getTierStyle = (tier) => {
    switch (tier?.toUpperCase()) {
      case 'S': return styles.tierS;
      case 'A': return styles.tierA;
      case 'B': return styles.tierB;
      default: return styles.tierC;
    }
  };

  // Renderiza a imagem do item (com fallback para avatar)
  const renderItemImage = (item) => {
    const imageUrl = item.imageUrl || item.imageData;
    
    if (imageUrl) {
      return (
        <img 
          src={imageUrl} 
          alt={item.name}
          style={styles.itemImage}
          loading="lazy"
          onError={(e) => {
            // Se falhar, esconde a imagem
            e.target.style.display = 'none';
          }}
        />
      );
    }
    
    // Fallback para avatar
    return (
      <ItemAvatar
        name={item.name}
        type={item.type}
        tier={item.tier}
        size={48}
      />
    );
  };

  return (
    <div style={styles.container}>
      <div style={styles.inputWrapper}>
        <span style={styles.searchIcon}>🔍</span>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          placeholder={placeholder}
          style={{
            ...styles.input,
            ...(isFocused ? styles.inputFocused : {})
          }}
        />
        {query && (
          <button style={styles.clearButton} onClick={handleClear}>
            ✕
          </button>
        )}
      </div>

      {isFocused && query && (
        <div style={styles.dropdown} ref={dropdownRef}>
          {suggestions.length > 0 ? (
            suggestions.map((item, index) => (
              <div
                key={item.id}
                style={{
                  ...styles.suggestionItem,
                  ...(index === selectedIndex ? styles.suggestionItemSelected : {}),
                  ...(index === hoveredIndex ? styles.suggestionItemHover : {})
                }}
                onClick={() => handleSelectItem(item)}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(-1)}
              >
                <div style={styles.itemImageContainer}>
                  {renderItemImage(item)}
                </div>
                <div style={styles.itemInfo}>
                  <div style={styles.itemName}>{item.name}</div>
                  <div style={styles.itemMeta}>
                    <span style={styles.itemType}>{item.type || 'item'}</span>
                    {item.size && (
                      <span style={styles.itemSize}>{item.size}</span>
                    )}
                    {item.hero && item.hero !== 'Common' && (
                      <span style={styles.itemHero}>{item.hero}</span>
                    )}
                    {item.tier && (
                      <span style={{ ...styles.itemTier, ...getTierStyle(item.tier) }}>
                        {item.tier}
                      </span>
                    )}
                  </div>
                  {item.tags && item.tags.length > 0 && (
                    <div style={styles.tagList}>
                      {item.tags.slice(0, 4).map((tag, i) => (
                        <span key={i} style={styles.tag}>{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div style={styles.noResults}>
              Nenhum item encontrado para "{query}"
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ItemSearch;
