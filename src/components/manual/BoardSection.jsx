/**
 * BoardSection.jsx - Seção do board do jogador
 * Visual estilo The Bazaar com cartas lado a lado
 * @version 5.0.0 - Visual estilo jogo
 */

import React, { useState, useCallback, useEffect, useMemo } from 'react';
import ItemSearch from './ItemSearch';
import BoardItem from './BoardItem';
import { calculateBoardStats } from '../../engine/bonusCalculator';

console.log('[BOARD-SECTION] Componente carregado v5.0.0');

const MAX_BOARD_SLOTS = 10;

// Mapeamento de tamanho para slots
const SIZE_TO_SLOTS = {
  'Small': 1, 'Medium': 2, 'Large': 3,
  'small': 1, 'medium': 2, 'large': 3,
  undefined: 1, null: 1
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
  slotCounter: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
    background: 'var(--color-bg-secondary)',
    padding: '2px 8px',
    borderRadius: 'var(--radius-sm)'
  },
  slotCounterFull: {
    background: 'rgba(239, 68, 68, 0.2)',
    color: '#ef4444'
  },
  slotCounterWarning: {
    background: 'rgba(245, 158, 11, 0.2)',
    color: '#f59e0b'
  },
  searchWrapper: {
    marginBottom: 'var(--space-sm)'
  },
  // Board estilo jogo - cartas lado a lado
  boardWrapper: {
    background: 'linear-gradient(180deg, rgba(88, 28, 135, 0.3) 0%, rgba(30, 27, 75, 0.5) 100%)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-md)',
    border: '2px solid rgba(139, 92, 246, 0.3)',
    boxShadow: 'inset 0 2px 20px rgba(0, 0, 0, 0.3)'
  },
  boardArea: {
    display: 'flex',
    gap: '8px',
    alignItems: 'flex-end',
    justifyContent: 'center',
    minHeight: '170px',
    padding: 'var(--space-sm) 0'
  },
  emptySlot: {
    width: '90px',
    height: '130px',
    border: '2px dashed rgba(255, 255, 255, 0.2)',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'rgba(255, 255, 255, 0.3)',
    fontSize: '1.4rem',
    transition: 'all 0.2s ease'
  },
  statsBar: {
    marginTop: 'var(--space-sm)',
    padding: 'var(--space-sm)',
    background: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 'var(--radius-sm)',
    display: 'flex',
    justifyContent: 'center',
    gap: 'var(--space-md)',
    flexWrap: 'wrap'
  },
  statItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem'
  },
  clearButton: {
    padding: '4px 8px',
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    borderRadius: 'var(--radius-sm)',
    color: '#ef4444',
    cursor: 'pointer',
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem'
  },
  emptyState: {
    textAlign: 'center',
    padding: 'var(--space-lg)',
    color: 'rgba(255, 255, 255, 0.5)'
  }
};

// Configuração de stats
const STAT_CONFIG = {
  damage: { color: '#ef4444', icon: '⚔️', label: 'DMG' },
  heal: { color: '#22c55e', icon: '💚', label: 'HEAL' },
  shield: { color: '#6b7280', icon: '🛡️', label: 'SHD' },
  burn: { color: '#f97316', icon: '🔥', label: 'BURN' },
  poison: { color: '#16a34a', icon: '🐍', label: 'PSN' },
  freeze: { color: '#38bdf8', icon: '❄️', label: 'FRZ' },
  critChance: { color: '#f472b6', icon: '🎯', label: 'CRIT' }
};

function BoardSection({ 
  items = [], 
  skills = [], 
  selectedHero,
  onBoardChange,
  title = "🎯 Meu Board"
}) {
  const [boardItems, setBoardItems] = useState([]);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [calculatedStats, setCalculatedStats] = useState({ totalStats: {}, itemStats: [] });

  // Calcular slots usados
  const usedSlots = useMemo(() => {
    return boardItems.reduce((total, item) => total + getItemSlots(item), 0);
  }, [boardItems]);

  const availableSlots = MAX_BOARD_SLOTS - usedSlots;

  console.log('[BOARD-SECTION] Renderizando - Itens:', boardItems.length, 'Slots:', usedSlots, '/', MAX_BOARD_SLOTS);

  // Recalcular stats
  useEffect(() => {
    if (boardItems.length > 0) {
      const stats = calculateBoardStats(boardItems, skills);
      setCalculatedStats(stats);
    } else {
      setCalculatedStats({ totalStats: {}, itemStats: [] });
    }
  }, [boardItems, skills]);

  // Notificar pai
  useEffect(() => {
    if (onBoardChange) {
      onBoardChange(boardItems);
    }
  }, [boardItems, onBoardChange]);

  const handleItemSelect = useCallback((item) => {
    const itemSlots = getItemSlots(item);
    console.log('[BOARD-SECTION] Item selecionado:', item.name, '- Slots:', itemSlots);
    
    if (itemSlots > availableSlots) {
      alert(`Slots insuficientes! Este item ocupa ${itemSlots} slot(s), mas só há ${availableSlots} disponível(is).`);
      return;
    }

    const newItem = {
      ...item,
      tier: 'bronze',
      enchant: null,
      slots: itemSlots
    };

    setBoardItems(prev => [...prev, newItem]);
  }, [availableSlots]);

  const handleDeleteItem = useCallback((index) => {
    console.log('[BOARD-SECTION] Deletando item:', index);
    setBoardItems(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleUpdateItem = useCallback((index, updatedItem) => {
    setBoardItems(prev => {
      const newItems = [...prev];
      newItems[index] = { ...updatedItem, slots: getItemSlots(updatedItem) };
      return newItems;
    });
  }, []);

  const handleDrop = useCallback((fromIndex, toIndex) => {
    if (fromIndex === toIndex) return;
    setBoardItems(prev => {
      const newItems = [...prev];
      const [draggedItem] = newItems.splice(fromIndex, 1);
      newItems.splice(toIndex, 0, draggedItem);
      return newItems;
    });
  }, []);

  const handleClearBoard = () => {
    setBoardItems([]);
  };

  // Obter stats de um item
  const getItemStats = (index) => {
    return calculatedStats.itemStats?.find(s => s.position === index)?.stats || {};
  };

  // Determinar cor do contador
  const getSlotCounterStyle = () => {
    if (availableSlots === 0) return { ...styles.slotCounter, ...styles.slotCounterFull };
    if (availableSlots <= 2) return { ...styles.slotCounter, ...styles.slotCounterWarning };
    return styles.slotCounter;
  };

  // Renderizar stats totais
  const renderStats = () => {
    const { totalStats } = calculatedStats;
    const significantStats = Object.entries(totalStats)
      .filter(([key, value]) => value > 0 && STAT_CONFIG[key])
      .slice(0, 6);

    if (significantStats.length === 0) return null;

    return (
      <div style={styles.statsBar}>
        {significantStats.map(([stat, value]) => {
          const config = STAT_CONFIG[stat];
          return (
            <div key={stat} style={styles.statItem}>
              <span>{config.icon}</span>
              <span style={{ color: config.color, fontWeight: 600 }}>{Math.round(value)}</span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.title}>{title}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
          <span style={getSlotCounterStyle()}>{usedSlots}/{MAX_BOARD_SLOTS}</span>
          {boardItems.length > 0 && (
            <button style={styles.clearButton} onClick={handleClearBoard}>🗑️</button>
          )}
        </div>
      </div>

      <div style={styles.searchWrapper}>
        <ItemSearch
          items={items}
          onItemSelect={handleItemSelect}
          placeholder="Buscar item..."
          filterHero={selectedHero}
          excludeItems={boardItems}
          showSize={true}
          availableSlots={availableSlots}
        />
      </div>

      <div style={styles.boardWrapper}>
        <div style={styles.boardArea}>
          {boardItems.length > 0 ? (
            boardItems.map((item, index) => (
              <BoardItem
                key={`${item.id}-${index}`}
                item={item}
                position={index}
                stats={getItemStats(index)}
                onDelete={handleDeleteItem}
                onUpdate={handleUpdateItem}
                onDragStart={() => {}}
                onDragEnd={() => setDragOverIndex(null)}
                onDragOver={() => setDragOverIndex(index)}
                onDrop={handleDrop}
                isDragOver={dragOverIndex === index}
              />
            ))
          ) : (
            <div style={styles.emptyState}>
              <p style={{ fontSize: '0.8rem', margin: 0 }}>
                Adicione itens ao seu board
              </p>
            </div>
          )}
          
          {/* Indicador de slots disponíveis */}
          {boardItems.length > 0 && availableSlots > 0 && (
            <div style={styles.emptySlot}>
              <span>+{availableSlots}</span>
            </div>
          )}
        </div>

        {/* Stats totais */}
        {boardItems.length > 0 && renderStats()}
      </div>
    </div>
  );
}

export default BoardSection;
