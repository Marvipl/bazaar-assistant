/**
 * WikiPanel.jsx - Réplica local do howbazaar.gg
 * Usa dados locais do IndexedDB para exibir items, skills, monsters, merchants
 * @version 7.2.0 - Detalhes completos de monstros (skills, board items, drops)
 */

import React, { useState, useMemo, useEffect, useCallback } from 'react';

console.log('[WIKI-PANEL] Componente carregado v7.2.0 - Monstros com board items');

// Constantes
const CATEGORIES = [
  { id: 'all', label: 'All', icon: null },
  { id: 'items', label: 'Items', icon: null },
  { id: 'skills', label: 'Skills', icon: null },
  { id: 'monsters', label: 'Monsters', icon: null },
  { id: 'merchants', label: 'Merchants', icon: null }
];

const HEROES = ['All', 'Common', 'Dooley', 'Jules', 'Mak', 'Pygmalien', 'Stelle', 'Vanessa'];
const SIZES = ['All', 'Small', 'Medium', 'Large'];
const TIERS = ['All', 'Bronze', 'Silver', 'Gold', 'Diamond', 'Legendary'];

// Tags/Types comuns
const ITEM_TAGS = [
  'Weapon', 'Shield', 'Tool', 'Friend', 'Food', 'Aquatic', 'Vehicle', 'Flying',
  'Apparel', 'Property', 'Core', 'Tech', 'Potion', 'Burn', 'Poison', 'Freeze',
  'Heal', 'Crit', 'Ammo', 'Charge', 'Cooldown', 'Haste', 'Slow', 'Regen'
];

// Enchantments
const ENCHANTMENTS = {
  'Deadly': { color: '#ef4444', desc: 'has +50% Crit Chance' },
  'Fiery': { color: '#f97316', desc: 'Burn 3' },
  'Toxic': { color: '#22c55e', desc: 'Poison 3' },
  'Icy': { color: '#38bdf8', desc: 'Freeze for 0.5s' },
  'Heavy': { color: '#6b7280', desc: 'Slow for 1s' },
  'Turbo': { color: '#facc15', desc: 'Haste for 1s' },
  'Shielded': { color: '#3b82f6', desc: 'Shield 30' },
  'Restorative': { color: '#ec4899', desc: 'Heal 30' },
  'Obsidian': { color: '#1f2937', desc: 'deal 30 Damage' },
  'Golden': { color: '#fbbf24', desc: 'double value' },
  'Radiant': { color: '#fef3c7', desc: 'immune to Freeze/Slow' },
  'Shiny': { color: '#e879f9', desc: '+1 Multicast' }
};

const styles = {
  // Container principal - dark theme estilo howbazaar
  container: {
    minHeight: '100vh',
    background: '#0a0a0f',
    color: '#e5e5e5',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif"
  },
  
  // Header/Nav
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 24px',
    borderBottom: '1px solid #1f1f2e',
    background: '#0d0d14',
    position: 'sticky',
    top: 0,
    zIndex: 100
  },
  logo: {
    fontSize: '1.25rem',
    fontWeight: 800,
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  logoAccent: {
    color: '#a78bfa'
  },
  nav: {
    display: 'flex',
    gap: '8px'
  },
  navItem: {
    padding: '8px 16px',
    borderRadius: '8px',
    color: '#9ca3af',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: 500,
    transition: 'all 0.15s ease',
    border: 'none',
    background: 'transparent'
  },
  navItemActive: {
    background: '#1f1f2e',
    color: '#fff'
  },
  navItemHover: {
    background: '#1a1a24',
    color: '#e5e5e5'
  },
  
  // Search
  searchContainer: {
    position: 'relative',
    flex: 1,
    maxWidth: '500px',
    margin: '0 24px'
  },
  searchInput: {
    width: '100%',
    padding: '10px 16px 10px 40px',
    background: '#1a1a24',
    border: '1px solid #2d2d3d',
    borderRadius: '10px',
    color: '#fff',
    fontSize: '0.9rem',
    outline: 'none',
    transition: 'all 0.2s ease'
  },
  searchInputFocus: {
    borderColor: '#6366f1',
    boxShadow: '0 0 0 3px rgba(99, 102, 241, 0.1)'
  },
  searchIcon: {
    position: 'absolute',
    left: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#6b7280',
    fontSize: '0.9rem'
  },
  searchHint: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    padding: '2px 6px',
    background: '#2d2d3d',
    borderRadius: '4px',
    color: '#6b7280',
    fontSize: '0.7rem',
    fontFamily: 'monospace'
  },
  
  // Main content
  main: {
    padding: '24px',
    maxWidth: '1600px',
    margin: '0 auto'
  },
  
  // Filters
  filtersBar: {
    display: 'flex',
    gap: '12px',
    marginBottom: '20px',
    flexWrap: 'wrap',
    alignItems: 'center'
  },
  filterGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  filterLabel: {
    fontSize: '0.8rem',
    color: '#6b7280',
    fontWeight: 500
  },
  filterSelect: {
    padding: '6px 12px',
    background: '#1a1a24',
    border: '1px solid #2d2d3d',
    borderRadius: '6px',
    color: '#e5e5e5',
    fontSize: '0.85rem',
    cursor: 'pointer',
    outline: 'none'
  },
  filterToggle: {
    padding: '6px 12px',
    background: '#1a1a24',
    border: '1px solid #2d2d3d',
    borderRadius: '6px',
    color: '#9ca3af',
    fontSize: '0.8rem',
    cursor: 'pointer',
    transition: 'all 0.15s ease'
  },
  filterToggleActive: {
    background: '#312e81',
    borderColor: '#6366f1',
    color: '#a5b4fc'
  },
  
  // Tags filter
  tagsContainer: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap',
    marginBottom: '20px',
    padding: '12px',
    background: '#0d0d14',
    borderRadius: '8px',
    border: '1px solid #1f1f2e'
  },
  tag: {
    padding: '4px 10px',
    background: '#1a1a24',
    border: '1px solid #2d2d3d',
    borderRadius: '20px',
    color: '#9ca3af',
    fontSize: '0.75rem',
    cursor: 'pointer',
    transition: 'all 0.15s ease'
  },
  tagActive: {
    background: '#312e81',
    borderColor: '#6366f1',
    color: '#c7d2fe'
  },
  
  // Results info
  resultsInfo: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    padding: '8px 0'
  },
  resultsCount: {
    fontSize: '0.85rem',
    color: '#6b7280'
  },
  resultsCountNumber: {
    color: '#a78bfa',
    fontWeight: 600
  },
  sortSelect: {
    padding: '6px 12px',
    background: '#1a1a24',
    border: '1px solid #2d2d3d',
    borderRadius: '6px',
    color: '#e5e5e5',
    fontSize: '0.8rem',
    cursor: 'pointer'
  },
  
  // Grid de items
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px'
  },
  
  // Card de item
  card: {
    background: '#12121a',
    border: '1px solid #1f1f2e',
    borderRadius: '12px',
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  cardHover: {
    borderColor: '#3730a3',
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)'
  },
  cardHeader: {
    display: 'flex',
    gap: '12px',
    padding: '16px'
  },
  cardImageContainer: {
    width: '72px',
    height: '72px',
    borderRadius: '10px',
    overflow: 'hidden',
    background: '#1a1a24',
    border: '2px solid #2d2d3d',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cardImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  cardImagePlaceholder: {
    fontSize: '1.8rem',
    color: '#4b5563'
  },
  cardInfo: {
    flex: 1,
    minWidth: 0
  },
  cardName: {
    fontSize: '1rem',
    fontWeight: 700,
    color: '#fff',
    marginBottom: '6px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  cardHeroBadge: {
    fontSize: '0.65rem',
    padding: '2px 6px',
    borderRadius: '4px',
    background: '#312e81',
    color: '#a5b4fc',
    fontWeight: 600
  },
  cardMeta: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap',
    marginBottom: '8px'
  },
  cardBadge: {
    fontSize: '0.7rem',
    padding: '2px 8px',
    borderRadius: '4px',
    fontWeight: 500
  },
  cardDesc: {
    fontSize: '0.8rem',
    color: '#9ca3af',
    lineHeight: 1.5,
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden'
  },
  cardTags: {
    display: 'flex',
    gap: '4px',
    flexWrap: 'wrap',
    padding: '0 16px 12px'
  },
  cardTag: {
    fontSize: '0.65rem',
    padding: '2px 6px',
    borderRadius: '4px',
    background: '#1f1f2e',
    color: '#6b7280'
  },
  
  // Enchantments section
  cardEnchants: {
    borderTop: '1px solid #1f1f2e',
    padding: '12px 16px',
    background: '#0d0d14'
  },
  enchantTitle: {
    fontSize: '0.7rem',
    color: '#6b7280',
    marginBottom: '8px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  enchantGrid: {
    display: 'flex',
    gap: '6px',
    flexWrap: 'wrap'
  },
  enchantBadge: {
    fontSize: '0.7rem',
    padding: '3px 8px',
    borderRadius: '4px',
    fontWeight: 500
  },
  
  // Tiers colors
  tierBronze: { background: 'rgba(180, 83, 9, 0.2)', color: '#fbbf24', borderColor: '#b45309' },
  tierSilver: { background: 'rgba(148, 163, 184, 0.2)', color: '#cbd5e1', borderColor: '#64748b' },
  tierGold: { background: 'rgba(234, 179, 8, 0.2)', color: '#fde047', borderColor: '#ca8a04' },
  tierDiamond: { background: 'rgba(56, 189, 248, 0.2)', color: '#7dd3fc', borderColor: '#0284c7' },
  tierLegendary: { background: 'rgba(168, 85, 247, 0.2)', color: '#c4b5fd', borderColor: '#7c3aed' },
  
  // Size badges
  sizeSmall: { background: 'rgba(100, 116, 139, 0.2)', color: '#94a3b8' },
  sizeMedium: { background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa' },
  sizeLarge: { background: 'rgba(168, 85, 247, 0.2)', color: '#c084fc' },
  
  // Type badges
  typeItem: { background: 'rgba(245, 158, 11, 0.2)', color: '#fbbf24' },
  typeSkill: { background: 'rgba(139, 92, 246, 0.2)', color: '#a78bfa' },
  typeMonster: { background: 'rgba(239, 68, 68, 0.2)', color: '#f87171' },
  typeMerchant: { background: 'rgba(34, 197, 94, 0.2)', color: '#4ade80' },
  
  // Empty state
  emptyState: {
    gridColumn: '1 / -1',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 20px',
    textAlign: 'center'
  },
  emptyIcon: {
    fontSize: '3rem',
    marginBottom: '16px',
    opacity: 0.5
  },
  emptyTitle: {
    fontSize: '1.1rem',
    fontWeight: 600,
    color: '#fff',
    marginBottom: '8px'
  },
  emptyText: {
    fontSize: '0.9rem',
    color: '#6b7280'
  },
  
  // Modal de detalhes
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '20px'
  },
  modal: {
    background: '#12121a',
    border: '1px solid #2d2d3d',
    borderRadius: '16px',
    maxWidth: '600px',
    width: '100%',
    maxHeight: '80vh',
    overflow: 'auto'
  },
  modalHeader: {
    display: 'flex',
    gap: '16px',
    padding: '24px',
    borderBottom: '1px solid #1f1f2e'
  },
  modalImage: {
    width: '120px',
    height: '120px',
    borderRadius: '12px',
    objectFit: 'cover',
    background: '#1a1a24',
    border: '3px solid'
  },
  modalInfo: {
    flex: 1
  },
  modalName: {
    fontSize: '1.5rem',
    fontWeight: 800,
    color: '#fff',
    marginBottom: '8px'
  },
  modalClose: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    background: '#1f1f2e',
    border: 'none',
    color: '#9ca3af',
    cursor: 'pointer',
    fontSize: '1.2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  modalBody: {
    padding: '24px'
  },
  modalSection: {
    marginBottom: '20px'
  },
  modalSectionTitle: {
    fontSize: '0.8rem',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '10px'
  },
  modalDesc: {
    fontSize: '0.95rem',
    color: '#e5e5e5',
    lineHeight: 1.6
  },
  
  // Version badge
  versionBadge: {
    fontSize: '0.7rem',
    color: '#6b7280',
    padding: '4px 8px',
    background: '#1a1a24',
    borderRadius: '4px'
  }
};

// Função para formatar descrição com cores (keywords do jogo)
function formatDescription(text) {
  if (!text) return '';
  
  let formatted = text;
  
  // Números com + ou valores
  formatted = formatted.replace(/(\+?\d+(?:\.\d+)?%?)/g, '<span style="color: #fbbf24; font-weight: 600;">$1</span>');
  
  // Keywords coloridas
  const keywords = {
    'Crit Chance': '#f59e0b',
    'Crit': '#f59e0b',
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
    'Ammo': '#a78bfa',
    'Gold': '#facc15',
    'Charge': '#8b5cf6',
    'Regen': '#10b981',
    'Lifesteal': '#ec4899',
    'Multicast': '#f472b6',
    'Cooldown': '#60a5fa'
  };
  
  Object.entries(keywords)
    .sort((a, b) => b[0].length - a[0].length)
    .forEach(([word, color]) => {
      const regex = new RegExp(`\\b(${word})\\b`, 'gi');
      formatted = formatted.replace(regex, `<span style="color: ${color}; font-weight: 600;">$1</span>`);
    });
  
  return formatted;
}

// Componente de Card
function ItemCard({ item, onClick }) {
  const [isHovered, setIsHovered] = useState(false);
  
  const tierStyle = {
    Bronze: styles.tierBronze,
    Silver: styles.tierSilver,
    Gold: styles.tierGold,
    Diamond: styles.tierDiamond,
    Legendary: styles.tierLegendary
  }[item.tier] || styles.tierBronze;
  
  const sizeStyle = {
    Small: styles.sizeSmall,
    Medium: styles.sizeMedium,
    Large: styles.sizeLarge
  }[item.size] || styles.sizeSmall;
  
  const typeStyle = {
    item: styles.typeItem,
    skill: styles.typeSkill,
    monster: styles.typeMonster,
    merchant: styles.typeMerchant
  }[item.type?.toLowerCase()] || styles.typeItem;
  
  // Determinar enchantments aplicáveis
  const applicableEnchants = useMemo(() => {
    if (item.type?.toLowerCase() !== 'item') return [];
    const tags = item.tags || item.types || [];
    const tagSet = new Set(tags.map(t => t.toLowerCase()));
    
    // Se tem Weapon ou Shield, mostrar enchants
    if (tagSet.has('weapon') || tagSet.has('shield')) {
      return Object.entries(ENCHANTMENTS).slice(0, 6);
    }
    return Object.entries(ENCHANTMENTS).slice(0, 4);
  }, [item]);
  
  return (
    <div
      style={{
        ...styles.card,
        ...(isHovered ? styles.cardHover : {})
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onClick(item)}
    >
      <div style={styles.cardHeader}>
        <div style={{
          ...styles.cardImageContainer,
          borderColor: tierStyle.borderColor || '#2d2d3d'
        }}>
          {item.imageUrl || item.imageData ? (
            <img
              src={item.imageUrl || item.imageData}
              alt={item.name}
              style={styles.cardImage}
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          ) : (
            <span style={styles.cardImagePlaceholder}>
              {item.type === 'skill' ? '⚡' : item.type === 'monster' ? '👹' : item.type === 'merchant' ? '🏪' : '📦'}
            </span>
          )}
        </div>
        
        <div style={styles.cardInfo}>
          <div style={styles.cardName}>
            {item.name}
            {item.hero && item.hero !== 'Common' && (
              <span style={styles.cardHeroBadge}>{item.hero}</span>
            )}
          </div>
          
          <div style={styles.cardMeta}>
            {item.tier && (
              <span style={{ ...styles.cardBadge, ...tierStyle }}>{item.tier}</span>
            )}
            {item.size && (
              <span style={{ ...styles.cardBadge, ...sizeStyle }}>{item.size}</span>
            )}
            <span style={{ ...styles.cardBadge, ...typeStyle }}>
              {item.type?.charAt(0).toUpperCase() + item.type?.slice(1)}
            </span>
          </div>
          
          {/* Monster Stats inline */}
          {item.type?.toLowerCase() === 'monster' && (
            <div style={{ 
              display: 'flex', 
              gap: '8px', 
              marginBottom: '6px',
              fontSize: '0.75rem',
              flexWrap: 'wrap'
            }}>
              {item.health && (
                <span style={{ color: '#f87171' }}>❤️ {item.health}</span>
              )}
              {item.damage && (
                <span style={{ color: '#fbbf24' }}>⚔️ {item.damage}</span>
              )}
              {(item.skills || item.monsterSkills || item.abilities) && (item.skills || item.monsterSkills || item.abilities).length > 0 && (
                <span style={{ color: '#a78bfa' }}>⚡ {(item.skills || item.monsterSkills || item.abilities).length} skills</span>
              )}
              {(item.items || item.boardItems || item.board || item.equipment) && (item.items || item.boardItems || item.board || item.equipment).length > 0 && (
                <span style={{ color: '#fbbf24' }}>📦 {(item.items || item.boardItems || item.board || item.equipment).length} items</span>
              )}
              {(item.drops || item.rewards) && (item.drops || item.rewards).length > 0 && (
                <span style={{ color: '#4ade80' }}>🎁 {(item.drops || item.rewards).length} drops</span>
              )}
            </div>
          )}
          
          {/* Merchant info inline */}
          {item.type?.toLowerCase() === 'merchant' && item.soldItems && item.soldItems.length > 0 && (
            <div style={{ 
              fontSize: '0.75rem',
              color: '#4ade80',
              marginBottom: '6px'
            }}>
              🛒 {item.soldItems.length} items for sale
            </div>
          )}
          
          {item.description && (
            <div 
              style={styles.cardDesc}
              dangerouslySetInnerHTML={{ __html: formatDescription(item.description) }}
            />
          )}
        </div>
      </div>
      
      {/* Tags */}
      {(item.tags || item.types) && (item.tags || item.types).length > 0 && (
        <div style={styles.cardTags}>
          {(item.tags || item.types).slice(0, 5).map((tag, idx) => (
            <span key={idx} style={styles.cardTag}>{tag}</span>
          ))}
          {(item.tags || item.types).length > 5 && (
            <span style={styles.cardTag}>+{(item.tags || item.types).length - 5}</span>
          )}
        </div>
      )}
      
      {/* Enchantments */}
      {applicableEnchants.length > 0 && isHovered && (
        <div style={styles.cardEnchants}>
          <div style={styles.enchantTitle}>Enchantments</div>
          <div style={styles.enchantGrid}>
            {applicableEnchants.map(([name, data]) => (
              <span
                key={name}
                style={{
                  ...styles.enchantBadge,
                  background: `${data.color}20`,
                  color: data.color
                }}
                title={data.desc}
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Componente Modal de Detalhes
function ItemModal({ item, onClose, allItems }) {
  if (!item) return null;
  
  const tierStyle = {
    Bronze: styles.tierBronze,
    Silver: styles.tierSilver,
    Gold: styles.tierGold,
    Diamond: styles.tierDiamond,
    Legendary: styles.tierLegendary
  }[item.tier] || styles.tierBronze;
  
  const isMonster = item.type?.toLowerCase() === 'monster';
  const isMerchant = item.type?.toLowerCase() === 'merchant';
  
  // Encontrar items relacionados
  const relatedItems = useMemo(() => {
    if (!allItems || !item.tags) return [];
    const itemTags = new Set((item.tags || []).map(t => t.toLowerCase()));
    return allItems
      .filter(i => i.id !== item.id && i.tags?.some(t => itemTags.has(t.toLowerCase())))
      .slice(0, 4);
  }, [allItems, item]);
  
  // Encontrar skills do monstro por referência
  const monsterSkills = useMemo(() => {
    if (!isMonster || !allItems) return [];
    
    // Tentar vários campos possíveis para skills
    const skillsData = item.skills || item.monsterSkills || item.abilities || [];
    
    if (skillsData.length > 0) {
      return skillsData.map(skill => {
        if (typeof skill === 'string') {
          // Buscar skill pelo nome
          const found = allItems.find(i => 
            i.name?.toLowerCase() === skill.toLowerCase() && 
            (i.type === 'skill' || i.type === 'monster_skill')
          );
          return found || { name: skill, description: '' };
        }
        if (skill.id) {
          const found = allItems.find(i => i.id === skill.id);
          return found || skill;
        }
        return skill;
      });
    }
    
    // Buscar skills que mencionam o monstro no nome
    const monsterName = item.name?.toLowerCase().split(' ')[0]; // Primeiro nome
    const foundSkills = allItems
      .filter(i => (i.type === 'skill' || i.type === 'monster_skill') && 
        i.name?.toLowerCase().includes(monsterName)
      )
      .slice(0, 6);
    
    return foundSkills;
  }, [allItems, item, isMonster]);
  
  // Encontrar items no board do monstro
  const monsterBoardItems = useMemo(() => {
    if (!isMonster || !allItems) return [];
    
    // Tentar vários campos possíveis para items do board
    const boardData = item.items || item.boardItems || item.board || item.equipment || [];
    
    if (boardData.length > 0) {
      return boardData.map(boardItem => {
        if (typeof boardItem === 'string') {
          // Buscar item pelo nome
          const found = allItems.find(i => 
            i.name?.toLowerCase() === boardItem.toLowerCase() && 
            i.type === 'item'
          );
          return found || { name: boardItem, type: 'item' };
        }
        if (boardItem.id) {
          const found = allItems.find(i => i.id === boardItem.id);
          return found || boardItem;
        }
        return boardItem;
      });
    }
    
    return [];
  }, [allItems, item, isMonster]);
  
  // Encontrar items que o monstro dropa
  const monsterDrops = useMemo(() => {
    if (!isMonster || !allItems) return [];
    
    // Se o monstro tem drops diretos
    if (item.drops && item.drops.length > 0) {
      return item.drops.map(drop => {
        if (typeof drop === 'string') {
          return allItems.find(i => i.name?.toLowerCase() === drop.toLowerCase()) || { name: drop };
        }
        return drop;
      });
    }
    
    // Se tem rewards
    if (item.rewards && item.rewards.length > 0) {
      return item.rewards.map(reward => {
        if (typeof reward === 'string') {
          return allItems.find(i => i.name?.toLowerCase() === reward.toLowerCase()) || { name: reward };
        }
        return reward;
      });
    }
    
    return [];
  }, [allItems, item, isMonster]);
  
  // Items vendidos pelo merchant
  const merchantItems = useMemo(() => {
    if (!isMerchant || !allItems) return [];
    
    if (item.soldItems && item.soldItems.length > 0) {
      return item.soldItems.map(soldItem => {
        if (typeof soldItem === 'string') {
          return allItems.find(i => i.name?.toLowerCase() === soldItem.toLowerCase()) || { name: soldItem };
        }
        if (soldItem.id) {
          return allItems.find(i => i.id === soldItem.id) || soldItem;
        }
        return soldItem;
      }).slice(0, 12);
    }
    
    return [];
  }, [allItems, item, isMerchant]);
  
  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={{...styles.modal, maxWidth: isMonster || isMerchant ? '700px' : '600px'}} onClick={e => e.stopPropagation()}>
        <div style={{ position: 'relative' }}>
          <button style={styles.modalClose} onClick={onClose}>✕</button>
          
          <div style={styles.modalHeader}>
            <img
              src={item.imageUrl || item.imageData || ''}
              alt={item.name}
              style={{
                ...styles.modalImage,
                borderColor: tierStyle.borderColor || '#2d2d3d'
              }}
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            
            <div style={styles.modalInfo}>
              <div style={styles.modalName}>{item.name}</div>
              <div style={{ ...styles.cardMeta, marginBottom: '12px' }}>
                {item.tier && (
                  <span style={{ ...styles.cardBadge, ...tierStyle }}>{item.tier}</span>
                )}
                {item.size && (
                  <span style={{ ...styles.cardBadge, ...styles[`size${item.size}`] || styles.sizeSmall }}>{item.size}</span>
                )}
                {item.hero && item.hero !== 'Common' && (
                  <span style={styles.cardHeroBadge}>{item.hero}</span>
                )}
                {isMonster && (
                  <span style={{ ...styles.cardBadge, ...styles.typeMonster }}>Monster</span>
                )}
                {isMerchant && (
                  <span style={{ ...styles.cardBadge, ...styles.typeMerchant }}>Merchant</span>
                )}
              </div>
              
              {/* Monster Stats */}
              {isMonster && (item.health || item.damage || item.difficulty) && (
                <div style={{ 
                  display: 'flex', 
                  gap: '12px', 
                  marginBottom: '12px',
                  padding: '8px 12px',
                  background: '#1a1a24',
                  borderRadius: '8px'
                }}>
                  {item.health && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ color: '#ef4444' }}>❤️</span>
                      <span style={{ color: '#f87171', fontWeight: 600 }}>{item.health}</span>
                      <span style={{ color: '#6b7280', fontSize: '0.75rem' }}>HP</span>
                    </div>
                  )}
                  {item.damage && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span style={{ color: '#f59e0b' }}>⚔️</span>
                      <span style={{ color: '#fbbf24', fontWeight: 600 }}>{item.damage}</span>
                      <span style={{ color: '#6b7280', fontSize: '0.75rem' }}>DMG</span>
                    </div>
                  )}
                  {item.difficulty && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <span>💀</span>
                      <span style={{ color: '#a78bfa', fontWeight: 600 }}>{item.difficulty}</span>
                    </div>
                  )}
                </div>
              )}
              
              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {(item.tags || item.types || []).map((tag, idx) => (
                  <span key={idx} style={styles.cardTag}>{tag}</span>
                ))}
              </div>
            </div>
          </div>
          
          <div style={styles.modalBody}>
            {item.description && (
              <div style={styles.modalSection}>
                <div style={styles.modalSectionTitle}>Description</div>
                <div 
                  style={styles.modalDesc}
                  dangerouslySetInnerHTML={{ __html: formatDescription(item.description) }}
                />
              </div>
            )}
            
            {/* Monster Skills */}
            {isMonster && monsterSkills.length > 0 && (
              <div style={styles.modalSection}>
                <div style={styles.modalSectionTitle}>⚡ Monster Skills ({monsterSkills.length})</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {monsterSkills.map((skill, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        gap: '12px',
                        padding: '12px',
                        background: 'rgba(139, 92, 246, 0.1)',
                        border: '1px solid rgba(139, 92, 246, 0.25)',
                        borderRadius: '10px',
                        alignItems: 'flex-start'
                      }}
                    >
                      {skill.imageUrl && (
                        <img
                          src={skill.imageUrl}
                          alt={skill.name}
                          style={{ 
                            width: '48px', 
                            height: '48px', 
                            borderRadius: '8px', 
                            objectFit: 'cover',
                            border: '2px solid rgba(139, 92, 246, 0.4)'
                          }}
                        />
                      )}
                      <div style={{ flex: 1 }}>
                        <div style={{ 
                          fontWeight: 600, 
                          fontSize: '0.9rem',
                          color: '#c4b5fd',
                          marginBottom: '4px'
                        }}>
                          ⚡ {skill.name}
                        </div>
                        {skill.description && (
                          <div 
                            style={{ 
                              fontSize: '0.8rem', 
                              color: '#9ca3af',
                              lineHeight: 1.4
                            }}
                            dangerouslySetInnerHTML={{ __html: formatDescription(skill.description) }}
                          />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Monster Board Items */}
            {isMonster && monsterBoardItems.length > 0 && (
              <div style={styles.modalSection}>
                <div style={styles.modalSectionTitle}>📦 Monster Board Items ({monsterBoardItems.length})</div>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', 
                  gap: '10px' 
                }}>
                  {monsterBoardItems.map((boardItem, idx) => {
                    const itemTierStyle = {
                      Bronze: styles.tierBronze,
                      Silver: styles.tierSilver,
                      Gold: styles.tierGold,
                      Diamond: styles.tierDiamond,
                      Legendary: styles.tierLegendary
                    }[boardItem.tier] || styles.tierBronze;
                    
                    return (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          gap: '10px',
                          padding: '12px',
                          background: 'rgba(245, 158, 11, 0.1)',
                          border: `1px solid ${itemTierStyle.borderColor || 'rgba(245, 158, 11, 0.25)'}`,
                          borderRadius: '10px',
                          alignItems: 'flex-start'
                        }}
                      >
                        {boardItem.imageUrl ? (
                          <img
                            src={boardItem.imageUrl}
                            alt={boardItem.name}
                            style={{ 
                              width: '48px', 
                              height: '48px', 
                              borderRadius: '8px', 
                              objectFit: 'cover',
                              border: `2px solid ${itemTierStyle.borderColor || 'rgba(245, 158, 11, 0.4)'}`,
                              flexShrink: 0
                            }}
                          />
                        ) : (
                          <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '8px',
                            background: '#1a1a24',
                            border: `2px solid ${itemTierStyle.borderColor || 'rgba(245, 158, 11, 0.4)'}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.2rem',
                            flexShrink: 0
                          }}>
                            📦
                          </div>
                        )}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ 
                            fontWeight: 600, 
                            fontSize: '0.85rem',
                            color: '#fbbf24',
                            marginBottom: '4px'
                          }}>
                            {boardItem.name}
                          </div>
                          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginBottom: '4px' }}>
                            {boardItem.tier && (
                              <span style={{ 
                                ...styles.cardBadge, 
                                ...itemTierStyle,
                                fontSize: '0.6rem',
                                padding: '2px 6px'
                              }}>
                                {boardItem.tier}
                              </span>
                            )}
                            {boardItem.size && (
                              <span style={{ 
                                fontSize: '0.6rem',
                                padding: '2px 6px',
                                background: '#1f1f2e',
                                borderRadius: '4px',
                                color: '#9ca3af'
                              }}>
                                {boardItem.size}
                              </span>
                            )}
                          </div>
                          {boardItem.description && (
                            <div 
                              style={{ 
                                fontSize: '0.7rem', 
                                color: '#9ca3af',
                                lineHeight: 1.3,
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden'
                              }}
                              dangerouslySetInnerHTML={{ __html: formatDescription(boardItem.description) }}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            
            {/* Monster Drops */}
            {isMonster && monsterDrops.length > 0 && (
              <div style={styles.modalSection}>
                <div style={styles.modalSectionTitle}>🎁 Possible Drops ({monsterDrops.length})</div>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', 
                  gap: '8px' 
                }}>
                  {monsterDrops.map((drop, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        gap: '8px',
                        padding: '10px',
                        background: 'rgba(34, 197, 94, 0.1)',
                        border: '1px solid rgba(34, 197, 94, 0.25)',
                        borderRadius: '8px',
                        alignItems: 'center'
                      }}
                    >
                      {drop.imageUrl && (
                        <img
                          src={drop.imageUrl}
                          alt={drop.name}
                          style={{ 
                            width: '36px', 
                            height: '36px', 
                            borderRadius: '6px', 
                            objectFit: 'cover' 
                          }}
                        />
                      )}
                      <div>
                        <div style={{ fontSize: '0.8rem', color: '#4ade80', fontWeight: 500 }}>
                          {drop.name}
                        </div>
                        {drop.tier && (
                          <div style={{ fontSize: '0.65rem', color: '#6b7280' }}>
                            {drop.tier}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Monster - No Data Warning */}
            {isMonster && monsterSkills.length === 0 && monsterBoardItems.length === 0 && monsterDrops.length === 0 && (
              <div style={styles.modalSection}>
                <div style={{
                  padding: '16px',
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.25)',
                  borderRadius: '10px',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>🔍</div>
                  <div style={{ color: '#f87171', fontWeight: 600, marginBottom: '4px' }}>
                    Dados detalhados não disponíveis
                  </div>
                  <div style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                    As informações de skills, items e drops deste monstro ainda não foram carregadas no banco de dados.
                  </div>
                </div>
                
                {/* Debug: Show raw data fields */}
                <div style={{ 
                  marginTop: '12px',
                  padding: '12px',
                  background: '#1a1a24',
                  borderRadius: '8px',
                  fontSize: '0.7rem',
                  color: '#6b7280'
                }}>
                  <div style={{ fontWeight: 600, marginBottom: '8px', color: '#9ca3af' }}>
                    Campos disponíveis:
                  </div>
                  <div style={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                    {Object.entries(item)
                      .filter(([key, value]) => value !== null && value !== undefined && key !== 'imageUrl' && key !== 'imageData')
                      .map(([key, value]) => {
                        const displayValue = typeof value === 'object' 
                          ? JSON.stringify(value).slice(0, 100) + (JSON.stringify(value).length > 100 ? '...' : '')
                          : String(value).slice(0, 100);
                        return `${key}: ${displayValue}`;
                      })
                      .join('\n')
                    }
                  </div>
                </div>
              </div>
            )}
            
            {/* Merchant Items */}
            {isMerchant && merchantItems.length > 0 && (
              <div style={styles.modalSection}>
                <div style={styles.modalSectionTitle}>🛒 Items for Sale ({merchantItems.length})</div>
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', 
                  gap: '8px',
                  maxHeight: '400px',
                  overflowY: 'auto',
                  padding: '4px'
                }}>
                  {merchantItems.map((soldItem, idx) => {
                    const isSkill = soldItem.type === 'skill';
                    return (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          gap: '10px',
                          padding: '10px',
                          background: isSkill ? 'rgba(139, 92, 246, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                          border: `1px solid ${isSkill ? 'rgba(139, 92, 246, 0.25)' : 'rgba(34, 197, 94, 0.25)'}`,
                          borderRadius: '8px',
                          alignItems: 'center'
                        }}
                      >
                        {soldItem.imageUrl && (
                          <img
                            src={soldItem.imageUrl}
                            alt={soldItem.name}
                            style={{ 
                              width: '40px', 
                              height: '40px', 
                              borderRadius: '6px', 
                              objectFit: 'cover' 
                            }}
                          />
                        )}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ 
                            fontSize: '0.8rem', 
                            color: isSkill ? '#c4b5fd' : '#4ade80', 
                            fontWeight: 500,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}>
                            {isSkill ? '⚡ ' : ''}{soldItem.name}
                          </div>
                          {soldItem.tier && (
                            <div style={{ fontSize: '0.65rem', color: '#6b7280' }}>
                              {soldItem.tier} {soldItem.size && `· ${soldItem.size}`}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            
            {/* Enchantments */}
            {item.type?.toLowerCase() === 'item' && (
              <div style={styles.modalSection}>
                <div style={styles.modalSectionTitle}>Possible Enchantments</div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {Object.entries(ENCHANTMENTS).map(([name, data]) => (
                    <div
                      key={name}
                      style={{
                        padding: '8px 12px',
                        background: `${data.color}15`,
                        border: `1px solid ${data.color}40`,
                        borderRadius: '8px'
                      }}
                    >
                      <div style={{ color: data.color, fontWeight: 600, fontSize: '0.85rem', marginBottom: '2px' }}>
                        {name}
                      </div>
                      <div style={{ color: '#9ca3af', fontSize: '0.75rem' }}>
                        {data.desc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Related Items */}
            {relatedItems.length > 0 && !isMonster && !isMerchant && (
              <div style={styles.modalSection}>
                <div style={styles.modalSectionTitle}>Related Items</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                  {relatedItems.map(related => (
                    <div
                      key={related.id}
                      style={{
                        display: 'flex',
                        gap: '8px',
                        padding: '8px',
                        background: '#1a1a24',
                        borderRadius: '8px',
                        alignItems: 'center'
                      }}
                    >
                      {related.imageUrl && (
                        <img
                          src={related.imageUrl}
                          alt={related.name}
                          style={{ width: '32px', height: '32px', borderRadius: '4px', objectFit: 'cover' }}
                        />
                      )}
                      <span style={{ fontSize: '0.8rem', color: '#e5e5e5' }}>{related.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* ID */}
            <div style={{ 
              marginTop: '20px',
              padding: '12px',
              background: '#0d0d14',
              borderRadius: '8px',
              fontSize: '0.75rem',
              color: '#6b7280',
              fontFamily: 'monospace'
            }}>
              ID: {item.id}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WikiPanel({ items = [] }) {
  const [category, setCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [heroFilter, setHeroFilter] = useState('All');
  const [sizeFilter, setSizeFilter] = useState('All');
  const [tierFilter, setTierFilter] = useState('All');
  const [selectedTags, setSelectedTags] = useState([]);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [sortBy, setSortBy] = useState('name');
  const [searchFocused, setSearchFocused] = useState(false);
  const [hoveredNav, setHoveredNav] = useState(null);

  console.log('[WIKI-PANEL] Renderizando - Items:', items.length, 'Categoria:', category);

  // Filtrar items
  const filteredItems = useMemo(() => {
    let result = [...items];
    
    // Filtro por categoria
    if (category !== 'all') {
      const categoryMap = {
        'items': 'item',
        'skills': 'skill',
        'monsters': 'monster',
        'merchants': 'merchant'
      };
      result = result.filter(item => 
        item.type?.toLowerCase() === categoryMap[category]
      );
    }
    
    // Filtro por busca (suporta | para OR)
    if (searchQuery.trim()) {
      const terms = searchQuery.toLowerCase().split('|').map(t => t.trim()).filter(Boolean);
      result = result.filter(item => {
        const searchText = [
          item.name,
          item.description,
          ...(item.tags || []),
          ...(item.types || []),
          item.hero
        ].filter(Boolean).join(' ').toLowerCase();
        
        return terms.some(term => searchText.includes(term));
      });
    }
    
    // Filtro por herói
    if (heroFilter !== 'All') {
      result = result.filter(item => 
        item.hero?.toLowerCase() === heroFilter.toLowerCase() ||
        (heroFilter === 'Common' && (!item.hero || item.hero === 'Common'))
      );
    }
    
    // Filtro por tamanho
    if (sizeFilter !== 'All') {
      result = result.filter(item => item.size === sizeFilter);
    }
    
    // Filtro por tier
    if (tierFilter !== 'All') {
      result = result.filter(item => item.tier === tierFilter);
    }
    
    // Filtro por tags
    if (selectedTags.length > 0) {
      result = result.filter(item => {
        const itemTags = [...(item.tags || []), ...(item.types || [])].map(t => t.toLowerCase());
        return selectedTags.every(tag => itemTags.includes(tag.toLowerCase()));
      });
    }
    
    // Ordenar
    result.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return (a.name || '').localeCompare(b.name || '');
        case 'tier':
          const tierOrder = { Bronze: 1, Silver: 2, Gold: 3, Diamond: 4, Legendary: 5 };
          return (tierOrder[b.tier] || 0) - (tierOrder[a.tier] || 0);
        case 'size':
          const sizeOrder = { Small: 1, Medium: 2, Large: 3 };
          return (sizeOrder[a.size] || 0) - (sizeOrder[b.size] || 0);
        default:
          return 0;
      }
    });
    
    return result;
  }, [items, category, searchQuery, heroFilter, sizeFilter, tierFilter, selectedTags, sortBy]);

  // Toggle tag
  const toggleTag = useCallback((tag) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  }, []);

  // Keyboard shortcut para busca
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('wiki-search')?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div style={styles.container}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.logo}>
          <span>How</span>
          <span style={styles.logoAccent}>Bazaar</span>
          <span style={styles.versionBadge}>Local v7.0</span>
        </div>
        
        {/* Search */}
        <div style={styles.searchContainer}>
          <span style={styles.searchIcon}>🔍</span>
          <input
            id="wiki-search"
            type="text"
            placeholder='Search... Use | for multiple terms (e.g. "sword | shield")'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              ...styles.searchInput,
              ...(searchFocused ? styles.searchInputFocus : {})
            }}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
          <span style={styles.searchHint}>ctrl + k</span>
        </div>
        
        {/* Nav */}
        <nav style={styles.nav}>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              style={{
                ...styles.navItem,
                ...(category === cat.id ? styles.navItemActive : {}),
                ...(hoveredNav === cat.id && category !== cat.id ? styles.navItemHover : {})
              }}
              onClick={() => setCategory(cat.id)}
              onMouseEnter={() => setHoveredNav(cat.id)}
              onMouseLeave={() => setHoveredNav(null)}
            >
              {cat.label}
            </button>
          ))}
        </nav>
      </header>
      
      {/* Main Content */}
      <main style={styles.main}>
        {/* Filters */}
        <div style={styles.filtersBar}>
          <div style={styles.filterGroup}>
            <span style={styles.filterLabel}>Hero</span>
            <select 
              style={styles.filterSelect}
              value={heroFilter}
              onChange={(e) => setHeroFilter(e.target.value)}
            >
              {HEROES.map(hero => (
                <option key={hero} value={hero}>{hero}</option>
              ))}
            </select>
          </div>
          
          <div style={styles.filterGroup}>
            <span style={styles.filterLabel}>Size</span>
            <select 
              style={styles.filterSelect}
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value)}
            >
              {SIZES.map(size => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </div>
          
          <div style={styles.filterGroup}>
            <span style={styles.filterLabel}>Tier</span>
            <select 
              style={styles.filterSelect}
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
            >
              {TIERS.map(tier => (
                <option key={tier} value={tier}>{tier}</option>
              ))}
            </select>
          </div>
          
          <button
            style={{
              ...styles.filterToggle,
              ...(showAdvancedFilters ? styles.filterToggleActive : {})
            }}
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
          >
            {showAdvancedFilters ? '▼' : '▶'} Advanced Filters
          </button>
          
          {(heroFilter !== 'All' || sizeFilter !== 'All' || tierFilter !== 'All' || selectedTags.length > 0) && (
            <button
              style={{ ...styles.filterToggle, color: '#f87171' }}
              onClick={() => {
                setHeroFilter('All');
                setSizeFilter('All');
                setTierFilter('All');
                setSelectedTags([]);
              }}
            >
              ✕ Clear Filters
            </button>
          )}
        </div>
        
        {/* Tags Filter */}
        {showAdvancedFilters && (
          <div style={styles.tagsContainer}>
            {ITEM_TAGS.map(tag => (
              <button
                key={tag}
                style={{
                  ...styles.tag,
                  ...(selectedTags.includes(tag) ? styles.tagActive : {})
                }}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
        
        {/* Results Info */}
        <div style={styles.resultsInfo}>
          <span style={styles.resultsCount}>
            <span style={styles.resultsCountNumber}>{filteredItems.length}</span> {category === 'all' ? 'items' : category}
          </span>
          
          <select
            style={styles.sortSelect}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="name">Sort by Name</option>
            <option value="tier">Sort by Tier</option>
            <option value="size">Sort by Size</option>
          </select>
        </div>
        
        {/* Grid */}
        <div style={styles.grid}>
          {filteredItems.length === 0 ? (
            <div style={styles.emptyState}>
              <span style={styles.emptyIcon}>🔍</span>
              <h3 style={styles.emptyTitle}>No results found</h3>
              <p style={styles.emptyText}>
                Try adjusting your filters or search terms
              </p>
            </div>
          ) : (
            filteredItems.map(item => (
              <ItemCard
                key={item.id}
                item={item}
                onClick={setSelectedItem}
              />
            ))
          )}
        </div>
      </main>
      
      {/* Modal */}
      {selectedItem && (
        <ItemModal
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          allItems={items}
        />
      )}
    </div>
  );
}

export default WikiPanel;
