/**
 * ItemAvatar.jsx - Componente de avatar visual para itens, heróis e skills
 * Gera avatares coloridos com iniciais ou ícones
 * @version 3.0.1
 */

import React from 'react';

console.log('[ITEM-AVATAR] Componente carregado v3.0.1');

// Cores por tipo de item
const TYPE_COLORS = {
  weapon: '#ef4444',
  tool: '#3b82f6',
  friend: '#22c55e',
  food: '#f59e0b',
  property: '#8b5cf6',
  core: '#06b6d4',
  aquatic: '#0ea5e9',
  potion: '#a855f7',
  default: '#6b7280'
};

// Ícones emoji por tipo
const TYPE_ICONS = {
  weapon: '⚔️',
  tool: '🔧',
  friend: '🐾',
  food: '🍖',
  property: '🏠',
  core: '💎',
  aquatic: '🌊',
  potion: '🧪',
  default: '📦'
};

// Cores dos heróis
const HERO_COLORS = {
  vanessa: '#ef4444',
  dooley: '#3b82f6',
  pygmalien: '#eab308',
  mak: '#22c55e',
  stelle: '#8b5cf6',
  jules: '#f97316'
};

// Ícones dos heróis
const HERO_ICONS = {
  vanessa: '🏴‍☠️',
  dooley: '⚙️',
  pygmalien: '🗿',
  mak: '🧪',
  stelle: '⭐',
  jules: '👨‍🍳'
};

// Cores de tier
const TIER_COLORS = {
  bronze: '#cd7f32',
  silver: '#c0c0c0',
  gold: '#ffd700',
  platinum: '#e5e4e2',
  diamond: '#b9f2ff',
  S: '#ffd700',
  A: '#a78bfa',
  B: '#60a5fa',
  C: '#9ca3af'
};

/**
 * Gera uma cor baseada no hash do nome
 */
function stringToColor(str) {
  if (!str) return TYPE_COLORS.default;
  
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const colors = [
    '#ef4444', '#f97316', '#f59e0b', '#eab308',
    '#84cc16', '#22c55e', '#10b981', '#14b8a6',
    '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
    '#8b5cf6', '#a855f7', '#d946ef', '#ec4899'
  ];
  
  return colors[Math.abs(hash) % colors.length];
}

/**
 * Extrai iniciais do nome
 */
function getInitials(name, maxChars = 2) {
  if (!name) return '?';
  
  const words = name.split(/[\s\-_]+/);
  if (words.length === 1) {
    return name.substring(0, maxChars).toUpperCase();
  }
  
  return words
    .slice(0, maxChars)
    .map(word => word[0])
    .join('')
    .toUpperCase();
}

const styles = {
  avatar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    borderRadius: 'var(--radius-md)',
    flexShrink: 0,
    position: 'relative',
    overflow: 'hidden'
  },
  icon: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    opacity: 0.15,
    fontSize: '150%',
    pointerEvents: 'none'
  },
  initials: {
    position: 'relative',
    zIndex: 1,
    textShadow: '0 1px 2px rgba(0,0,0,0.3)'
  },
  tierBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: '50%',
    border: '1px solid rgba(0,0,0,0.3)',
    zIndex: 2
  }
};

/**
 * ItemAvatar - Avatar visual para itens, heróis e skills
 * 
 * @param {string} name - Nome do item/herói/skill
 * @param {string} type - Tipo (weapon, tool, food, etc) ou 'hero' ou 'skill'
 * @param {string} heroId - ID do herói (para cores específicas)
 * @param {string} tier - Tier do item (bronze, silver, gold, etc)
 * @param {number} size - Tamanho em pixels (default: 40)
 * @param {string} icon - Ícone emoji personalizado (opcional)
 * @param {boolean} showTier - Mostrar badge de tier
 */
function ItemAvatar({ 
  name, 
  type = 'default', 
  heroId, 
  tier,
  size = 40,
  icon,
  showTier = false,
  style: customStyle = {}
}) {
  // Determinar cor de fundo
  let bgColor;
  let displayIcon;
  
  if (type === 'hero' && heroId) {
    bgColor = HERO_COLORS[heroId] || stringToColor(name);
    displayIcon = icon || HERO_ICONS[heroId] || '👤';
  } else {
    bgColor = TYPE_COLORS[type] || stringToColor(name);
    displayIcon = icon || TYPE_ICONS[type] || TYPE_ICONS.default;
  }
  
  const initials = getInitials(name);
  const fontSize = size * 0.4;
  const iconFontSize = size * 0.6;
  
  const tierColor = tier ? TIER_COLORS[tier.toLowerCase()] || TIER_COLORS[tier] : null;
  
  return (
    <div
      style={{
        ...styles.avatar,
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${bgColor} 0%, ${bgColor}dd 100%)`,
        fontSize: fontSize,
        color: '#fff',
        boxShadow: `0 2px 8px ${bgColor}40`,
        ...customStyle
      }}
      title={name}
    >
      {/* Ícone de fundo */}
      <span style={{ ...styles.icon, fontSize: iconFontSize }}>
        {displayIcon}
      </span>
      
      {/* Iniciais */}
      <span style={styles.initials}>
        {initials}
      </span>
      
      {/* Badge de tier */}
      {showTier && tierColor && (
        <div 
          style={{
            ...styles.tierBadge,
            background: tierColor,
            boxShadow: `0 0 4px ${tierColor}`
          }}
          title={tier}
        />
      )}
    </div>
  );
}

/**
 * HeroAvatar - Avatar específico para heróis (maior, com mais detalhes)
 */
export function HeroAvatar({ heroId, name, size = 80, style: customStyle = {} }) {
  const color = HERO_COLORS[heroId] || stringToColor(name);
  const icon = HERO_ICONS[heroId] || '👤';
  
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 'var(--radius-lg)',
        background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.5,
        border: `3px solid ${color}`,
        boxShadow: `0 4px 20px ${color}40`,
        ...customStyle
      }}
      title={name}
    >
      {icon}
    </div>
  );
}

/**
 * SkillAvatar - Avatar para skills
 */
export function SkillAvatar({ name, tier, heroId, size = 36, style: customStyle = {} }) {
  const baseColor = heroId ? HERO_COLORS[heroId] : stringToColor(name);
  const tierColor = tier ? TIER_COLORS[tier.toLowerCase()] : null;
  
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: `linear-gradient(135deg, ${baseColor} 0%, ${baseColor}cc 100%)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.35,
        fontFamily: 'var(--font-display)',
        fontWeight: 700,
        color: '#fff',
        border: tierColor ? `2px solid ${tierColor}` : `2px solid ${baseColor}`,
        boxShadow: tierColor ? `0 0 8px ${tierColor}` : `0 2px 8px ${baseColor}40`,
        textShadow: '0 1px 2px rgba(0,0,0,0.3)',
        ...customStyle
      }}
      title={name}
    >
      {getInitials(name, 2)}
    </div>
  );
}

export default ItemAvatar;
export { TYPE_COLORS, TYPE_ICONS, HERO_COLORS, HERO_ICONS, TIER_COLORS, stringToColor, getInitials };
