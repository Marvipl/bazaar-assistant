/**
 * BankSection.jsx - Seção de banco do jogador
 * Visual compacto com cartas estilo jogo
 * @version 5.0.0 - Visual estilo jogo
 */

import React, { useState, useCallback, useMemo } from 'react';
import ItemSearch from './ItemSearch';
import ItemAvatar from './ItemAvatar';

console.log('[BANK-SECTION] Componente carregado v5.0.0');

const MAX_BANK_SLOTS = 8;

const SIZE_TO_SLOTS = {
  'Small': 1, 'Medium': 2, 'Large': 3,
  'small': 1, 'medium': 2, 'large': 3,
  undefined: 1, null: 1
};

const CARD_SIZES = {
  'Small': { width: 75, height: 105 },   // Proporcional ao board (70%)
  'Medium': { width: 105, height: 105 },
  'Large': { width: 150, height: 105 }
};

const getItemSlots = (item) => {
  if (!item) return 0;
  const size = item.size || item.metadata?.size || 'Small';
  return SIZE_TO_SLOTS[size] || 1;
};

const styles = {
  container: {
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-md)',
    marginBottom: 'var(--space-md)'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 'var(--space-sm)'
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'var(--color-accent-gold)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em'
  },
  counter: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
    background: 'var(--color-bg-secondary)',
    padding: '2px 8px',
    borderRadius: 'var(--radius-sm)'
  },
  searchWrapper: {
    marginBottom: 'var(--space-sm)'
  },
  bankWrapper: {
    background: 'linear-gradient(180deg, rgba(139, 92, 246, 0.1) 0%, rgba(30, 27, 75, 0.3) 100%)',
    borderRadius: 'var(--radius-md)',
    padding: 'var(--space-sm)',
    border: '1px solid rgba(139, 92, 246, 0.2)'
  },
  bankArea: {
    display: 'flex',
    gap: '8px',
    alignItems: 'flex-end',
    justifyContent: 'center',
    minHeight: '120px',
    flexWrap: 'wrap'
  },
  bankCard: {
    position: 'relative',
    borderRadius: '4px',
    overflow: 'hidden',
    border: '2px solid #8B5A2B',
    boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  cardImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: 'center'
  },
  cardFallback: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--color-bg-tertiary)',
    fontSize: '1rem'
  },
  deleteButton: {
    position: 'absolute',
    top: '-6px',
    right: '-6px',
    width: '18px',
    height: '18px',
    borderRadius: '50%',
    background: '#ef4444',
    border: 'none',
    color: 'white',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.6rem',
    fontWeight: 'bold',
    opacity: 0,
    transition: 'opacity 0.2s ease',
    zIndex: 10
  },
  slotsBadge: {
    position: 'absolute',
    bottom: '2px',
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    gap: '2px'
  },
  slotDot: {
    width: '6px',
    height: '6px',
    borderRadius: '2px',
    background: 'var(--color-accent-gold)'
  },
  emptyState: {
    textAlign: 'center',
    padding: 'var(--space-md)',
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: '0.75rem'
  },
  emptySlot: {
    width: '65px',
    height: '90px',
    border: '2px dashed rgba(255, 255, 255, 0.2)',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'rgba(255, 255, 255, 0.3)',
    fontSize: '0.9rem'
  }
};

function BankSection({ items = [], selectedHero, onBankChange }) {
  const [bank, setBank] = useState([]);
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const usedSlots = useMemo(() => {
    return bank.reduce((total, item) => total + getItemSlots(item), 0);
  }, [bank]);

  const availableSlots = MAX_BANK_SLOTS - usedSlots;

  console.log('[BANK-SECTION] Renderizando - Itens:', bank.length, 'Slots:', usedSlots);

  const handleItemSelect = useCallback((item) => {
    const itemSlots = getItemSlots(item);
    
    if (itemSlots > availableSlots) {
      alert(`Slots insuficientes! Este item ocupa ${itemSlots} slot(s).`);
      return;
    }

    const newItem = { ...item, tier: 'bronze', slots: itemSlots };
    const newBank = [...bank, newItem];
    setBank(newBank);
    if (onBankChange) onBankChange(newBank);
  }, [bank, availableSlots, onBankChange]);

  const handleDeleteItem = useCallback((index) => {
    const newBank = bank.filter((_, i) => i !== index);
    setBank(newBank);
    if (onBankChange) onBankChange(newBank);
  }, [bank, onBankChange]);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.title}>💼 Banco</span>
        <span style={styles.counter}>{usedSlots}/{MAX_BANK_SLOTS}</span>
      </div>

      <div style={styles.searchWrapper}>
        <ItemSearch
          items={items}
          onItemSelect={handleItemSelect}
          placeholder="Adicionar ao banco..."
          filterHero={selectedHero}
          excludeItems={bank}
          showSize={true}
          availableSlots={availableSlots}
        />
      </div>

      <div style={styles.bankWrapper}>
        <div style={styles.bankArea}>
          {bank.length > 0 ? (
            <>
              {bank.map((item, index) => {
                const itemSize = item.size || item.metadata?.size || 'Small';
                const dimensions = CARD_SIZES[itemSize] || CARD_SIZES['Small'];
                const slots = item.slots || getItemSlots(item);
                
                return (
                  <div
                    key={`${item.id}-${index}`}
                    style={{
                      ...styles.bankCard,
                      width: dimensions.width,
                      height: dimensions.height
                    }}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    title={item.name}
                  >
                    <button
                      style={{
                        ...styles.deleteButton,
                        opacity: hoveredIndex === index ? 1 : 0
                      }}
                      onClick={() => handleDeleteItem(index)}
                    >
                      ✕
                    </button>
                    
                    {(item.imageUrl || item.imageData) ? (
                      <img 
                        src={item.imageUrl || item.imageData}
                        alt={item.name}
                        style={styles.cardImage}
                        loading="lazy"
                      />
                    ) : (
                      <div style={{ ...styles.cardFallback, width: dimensions.width, height: dimensions.height }}>
                        <ItemAvatar name={item.name} type={item.type} size={30} />
                      </div>
                    )}
                    
                    {slots > 1 && (
                      <div style={styles.slotsBadge}>
                        {Array(slots).fill(null).map((_, i) => (
                          <div key={i} style={styles.slotDot} />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              
              {availableSlots > 0 && (
                <div style={styles.emptySlot}>+{availableSlots}</div>
              )}
            </>
          ) : (
            <div style={styles.emptyState}>
              Adicione itens do seu banco do jogo
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default BankSection;
