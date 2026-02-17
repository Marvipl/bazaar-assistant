/**
 * BoardItem.jsx - Item individual no board com visual estilo jogo
 * Aspect ratio baseado no tamanho: Small=retrato, Medium=quadrado, Large=paisagem
 * @version 5.1.0 - Tooltip com descrição do item
 */

import React, { useState, useRef } from 'react';
import ItemAvatar from './ItemAvatar';

console.log('[BOARD-ITEM] Componente carregado v5.1.0');

// Dimensões baseadas no tamanho do item (estilo jogo) - 1.5x
const SIZE_DIMENSIONS = {
  'Small': { width: 105, height: 150 },   // Retrato
  'Medium': { width: 150, height: 150 },  // Quadrado
  'Large': { width: 210, height: 150 },   // Paisagem
  'small': { width: 105, height: 150 },
  'medium': { width: 150, height: 150 },
  'large': { width: 210, height: 150 },
  undefined: { width: 105, height: 150 },
  null: { width: 105, height: 150 }
};

// Mapeamento de tamanho para slots
const SIZE_TO_SLOTS = {
  'Small': 1, 'Medium': 2, 'Large': 3,
  'small': 1, 'medium': 2, 'large': 3,
  undefined: 1, null: 1
};

// Configuração de tiers (cores de borda)
const TIERS = [
  { id: 'bronze', name: 'Bronze', color: '#cd7f32', borderColor: '#8B5A2B' },
  { id: 'silver', name: 'Prata', color: '#c0c0c0', borderColor: '#A8A8A8' },
  { id: 'gold', name: 'Ouro', color: '#ffd700', borderColor: '#DAA520' },
  { id: 'platinum', name: 'Platina', color: '#e5e4e2', borderColor: '#C0C0C0' },
  { id: 'diamond', name: 'Diamante', color: '#b9f2ff', borderColor: '#00CED1' }
];

// Lista de enchants disponíveis
const ENCHANTS = [
  { id: null, name: 'Sem Enchant', icon: '⬜' },
  { id: 'deadly', name: 'Deadly', icon: '💀', color: '#ef4444' },
  { id: 'fiery', name: 'Fiery', icon: '🔥', color: '#f97316' },
  { id: 'venomous', name: 'Venomous', icon: '🐍', color: '#22c55e' },
  { id: 'frost', name: 'Frost', icon: '❄️', color: '#38bdf8' },
  { id: 'fortified', name: 'Fortified', icon: '🛡️', color: '#6b7280' },
  { id: 'regenerating', name: 'Regenerating', icon: '💚', color: '#10b981' },
  { id: 'vampiric', name: 'Vampiric', icon: '🦇', color: '#dc2626' },
  { id: 'swift', name: 'Swift', icon: '⚡', color: '#fbbf24' }
];

const baseStyles = {
  deleteButton: {
    position: 'absolute',
    top: '-8px',
    right: '-8px',
    width: '22px',
    height: '22px',
    borderRadius: '50%',
    background: '#ef4444',
    border: 'none',
    color: 'white',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.7rem',
    fontWeight: 'bold',
    zIndex: 10,
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.3)',
    opacity: 0,
    transition: 'opacity 0.2s ease'
  },
  statBadge: {
    position: 'absolute',
    top: '4px',
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'rgba(0, 0, 0, 0.7)',
    color: '#22c55e',
    padding: '2px 8px',
    borderRadius: '10px',
    fontSize: '0.7rem',
    fontWeight: 700,
    fontFamily: 'var(--font-mono)',
    minWidth: '30px',
    textAlign: 'center'
  },
  slotsBadge: {
    position: 'absolute',
    bottom: '4px',
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'rgba(0, 0, 0, 0.8)',
    padding: '2px 6px',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    gap: '2px'
  },
  slotDot: {
    width: '8px',
    height: '8px',
    borderRadius: '2px',
    background: 'var(--color-accent-gold)'
  },
  // Tooltip com detalhes do item
  tooltip: {
    position: 'absolute',
    bottom: '100%',
    left: '50%',
    transform: 'translateX(-50%)',
    marginBottom: '10px',
    padding: 'var(--space-sm) var(--space-md)',
    background: 'rgba(0, 0, 0, 0.95)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    zIndex: 1000,
    minWidth: '180px',
    maxWidth: '280px',
    pointerEvents: 'none',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.6)'
  },
  tooltipName: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.9rem',
    fontWeight: 700,
    color: 'var(--color-accent-gold)',
    marginBottom: '4px'
  },
  tooltipType: {
    fontSize: '0.7rem',
    color: 'var(--color-accent)',
    marginBottom: '6px',
    textTransform: 'capitalize'
  },
  tooltipDesc: {
    fontSize: '0.75rem',
    color: 'var(--color-text-secondary)',
    lineHeight: 1.4,
    marginBottom: '6px'
  },
  tooltipStats: {
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
    display: 'flex',
    gap: 'var(--space-sm)',
    flexWrap: 'wrap'
  },
  tooltipStat: {
    background: 'var(--color-bg-secondary)',
    padding: '2px 6px',
    borderRadius: '4px'
  },
  enchantBadge: {
    position: 'absolute',
    top: '4px',
    right: '4px',
    fontSize: '0.8rem',
    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.5))'
  },
  itemName: {
    position: 'absolute',
    bottom: '22px',
    left: '4px',
    right: '4px',
    fontFamily: 'var(--font-display)',
    fontSize: '0.55rem',
    fontWeight: 600,
    color: 'white',
    textAlign: 'center',
    textShadow: '0 1px 3px rgba(0,0,0,0.8)',
    lineHeight: 1.1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  modal: {
    position: 'absolute',
    top: '100%',
    left: '50%',
    transform: 'translateX(-50%)',
    marginTop: 'var(--space-sm)',
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    padding: 'var(--space-md)',
    zIndex: 100,
    minWidth: '200px',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)'
  },
  modalTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)',
    marginBottom: 'var(--space-sm)',
    textAlign: 'center'
  },
  modalSection: {
    marginBottom: 'var(--space-md)'
  },
  modalLabel: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: 'var(--space-xs)',
    display: 'block'
  },
  optionGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: 'var(--space-xs)'
  },
  optionButton: {
    padding: 'var(--space-xs)',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2px',
    fontSize: '0.9rem',
    transition: 'all 0.2s ease'
  },
  optionButtonSelected: {
    borderColor: 'var(--color-accent)',
    background: 'rgba(139, 92, 246, 0.1)'
  },
  optionLabel: {
    fontSize: '0.6rem',
    color: 'var(--color-text-muted)'
  }
};

function BoardItem({
  item,
  position,
  stats = {},
  onDelete,
  onUpdate,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
  isDragging = false,
  isDragOver = false,
  showConfig: externalShowConfig,
  compact = false
}) {
  const [showConfig, setShowConfig] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef(null);
  
  // Obter dimensões baseadas no tamanho
  const itemSize = item?.size || item?.metadata?.size || 'Small';
  const dimensions = SIZE_DIMENSIONS[itemSize] || SIZE_DIMENSIONS['Small'];
  const slots = SIZE_TO_SLOTS[itemSize] || 1;

  console.log('[BOARD-ITEM] Renderizando:', item?.name, '- Size:', itemSize, '- Slots:', slots);

  if (!item) return null;

  const currentTier = TIERS.find(t => t.id === item.tier) || TIERS[0];
  const currentEnchant = ENCHANTS.find(e => e.id === item.enchant) || ENCHANTS[0];

  // Calcular stat principal para exibir
  const mainStat = stats.damage || stats.heal || stats.shield || Object.values(stats)[0] || null;

  const handleClick = (e) => {
    if (e.target.closest('button')) return;
    setShowConfig(!showConfig);
  };

  const handleTierSelect = (tier) => {
    if (onUpdate) onUpdate(position, { ...item, tier: tier.id });
  };

  const handleEnchantSelect = (enchant) => {
    if (onUpdate) onUpdate(position, { ...item, enchant: enchant.id });
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (onDelete) onDelete(position);
  };

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ position, item }));
    e.dataTransfer.effectAllowed = 'move';
    if (onDragStart) onDragStart(position);
  };

  const handleDragEnd = () => {
    if (onDragEnd) onDragEnd();
  };

  const handleDragOverLocal = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (onDragOver) onDragOver(position);
  };

  const handleDropLocal = (e) => {
    e.preventDefault();
    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
    if (onDrop) onDrop(data.position, position);
  };

  // Estilo do container baseado no tamanho
  const containerStyle = {
    position: 'relative',
    width: compact ? dimensions.width * 0.7 : dimensions.width,
    height: compact ? dimensions.height * 0.7 : dimensions.height,
    borderRadius: '8px',
    overflow: 'visible',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    border: `3px solid ${currentTier.borderColor}`,
    boxShadow: isDragOver 
      ? `0 0 15px ${currentTier.color}, inset 0 0 20px rgba(0,0,0,0.5)` 
      : `0 4px 12px rgba(0,0,0,0.4), inset 0 0 20px rgba(0,0,0,0.3)`,
    opacity: isDragging ? 0.5 : 1,
    transform: isDragging ? 'scale(0.95)' : isHovered ? 'translateY(-4px) scale(1.02)' : 'none',
    background: `linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.4) 100%)`,
    zIndex: isHovered ? 100 : 1
  };

  return (
    <div
      ref={containerRef}
      style={containerStyle}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragOver={handleDragOverLocal}
      onDrop={handleDropLocal}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Tooltip com detalhes do item */}
      {isHovered && !showConfig && (
        <div style={baseStyles.tooltip}>
          <div style={baseStyles.tooltipName}>{item.name}</div>
          {item.type && <div style={baseStyles.tooltipType}>{item.type}</div>}
          {item.description && (
            <div style={baseStyles.tooltipDesc}>{item.description}</div>
          )}
          <div style={baseStyles.tooltipStats}>
            {itemSize && <span style={baseStyles.tooltipStat}>📐 {itemSize}</span>}
            {item.tier && <span style={baseStyles.tooltipStat}>⭐ {item.tier}</span>}
            {item.enchant && <span style={baseStyles.tooltipStat}>✨ {item.enchant}</span>}
          </div>
        </div>
      )}

      {/* Imagem do item */}
      <div style={{
        width: '100%',
        height: '100%',
        borderRadius: '5px',
        overflow: 'hidden',
        position: 'absolute',
        top: 0,
        left: 0
      }}>
        {(item.imageUrl || item.imageData) ? (
          <img 
            src={item.imageUrl || item.imageData}
            alt={item.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center'
            }}
            loading="lazy"
          />
        ) : (
          <div style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--color-bg-tertiary)',
            fontSize: compact ? '1.5rem' : '2rem'
          }}>
            <ItemAvatar name={item.name} type={item.type} size={compact ? 40 : 60} />
          </div>
        )}
      </div>

      {/* Botão delete (aparece no hover) */}
      <button 
        style={{ ...baseStyles.deleteButton, opacity: isHovered ? 1 : 0 }} 
        onClick={handleDelete}
      >
        ✕
      </button>

      {/* Badge de stat principal */}
      {mainStat && !compact && (
        <div style={baseStyles.statBadge}>
          {Math.round(mainStat)}
        </div>
      )}

      {/* Badge de enchant */}
      {item.enchant && (
        <div style={baseStyles.enchantBadge}>{currentEnchant.icon}</div>
      )}

      {/* Nome do item */}
      {!compact && (
        <div style={baseStyles.itemName}>{item.name}</div>
      )}

      {/* Badge de slots */}
      <div style={baseStyles.slotsBadge}>
        {Array(slots).fill(null).map((_, i) => (
          <div key={i} style={baseStyles.slotDot} />
        ))}
      </div>

      {/* Modal de configuração */}
      {showConfig && (
        <div style={baseStyles.modal} onClick={e => e.stopPropagation()}>
          <div style={baseStyles.modalTitle}>{item.name}</div>

          <div style={baseStyles.modalSection}>
            <span style={baseStyles.modalLabel}>Tier / Nível</span>
            <div style={baseStyles.optionGrid}>
              {TIERS.map(tier => (
                <button
                  key={tier.id}
                  style={{
                    ...baseStyles.optionButton,
                    ...(item.tier === tier.id ? baseStyles.optionButtonSelected : {}),
                    borderColor: item.tier === tier.id ? tier.color : 'var(--color-border)'
                  }}
                  onClick={() => handleTierSelect(tier)}
                >
                  <span style={{ color: tier.color }}>●</span>
                  <span style={baseStyles.optionLabel}>{tier.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={baseStyles.modalSection}>
            <span style={baseStyles.modalLabel}>Enchant</span>
            <div style={{ ...baseStyles.optionGrid, gridTemplateColumns: 'repeat(3, 1fr)' }}>
              {ENCHANTS.slice(0, 9).map(enchant => (
                <button
                  key={enchant.id || 'none'}
                  style={{
                    ...baseStyles.optionButton,
                    ...(item.enchant === enchant.id ? baseStyles.optionButtonSelected : {})
                  }}
                  onClick={() => handleEnchantSelect(enchant)}
                >
                  <span>{enchant.icon}</span>
                  <span style={baseStyles.optionLabel}>{enchant.name}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            style={{
              width: '100%',
              padding: 'var(--space-sm)',
              background: 'var(--color-bg-secondary)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--color-text-secondary)',
              cursor: 'pointer',
              fontFamily: 'var(--font-body)',
              fontSize: '0.8rem'
            }}
            onClick={() => setShowConfig(false)}
          >
            Fechar
          </button>
        </div>
      )}
    </div>
  );
}

export default BoardItem;
