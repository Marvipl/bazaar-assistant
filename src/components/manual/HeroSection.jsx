/**
 * HeroSection.jsx - Seção de seleção e exibição do herói
 * Mostra nome, retrato e estatísticas do herói selecionado
 * @version 3.0.4 - Suporte a imageUrl do database
 */

import React, { useState, useEffect } from 'react';
import { HeroAvatar } from './ItemAvatar';

console.log('[HERO-SECTION] Componente carregado v3.0.4');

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
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-md)'
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--color-accent-gold)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em'
  },
  heroDisplay: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-lg)'
  },
  portrait: {
    width: '100px',
    height: '100px',
    borderRadius: 'var(--radius-lg)',
    background: 'var(--color-bg-secondary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '3rem',
    border: '3px solid',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
    transition: 'all 0.3s ease'
  },
  heroInfo: {
    flex: 1
  },
  heroName: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.5rem',
    fontWeight: 700,
    color: 'var(--color-text-primary)',
    marginBottom: 'var(--space-xs)'
  },
  heroDescription: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem',
    color: 'var(--color-text-secondary)',
    marginBottom: 'var(--space-sm)'
  },
  heroPlaystyle: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
    fontStyle: 'italic'
  },
  selector: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
    gap: 'var(--space-sm)',
    marginTop: 'var(--space-md)'
  },
  heroOption: {
    padding: 'var(--space-md)',
    background: 'var(--color-bg-secondary)',
    border: '2px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 'var(--space-xs)'
  },
  heroOptionSelected: {
    borderColor: 'var(--color-accent)',
    background: 'rgba(139, 92, 246, 0.1)'
  },
  heroOptionIcon: {
    fontSize: '2rem'
  },
  heroOptionName: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)',
    textAlign: 'center'
  },
  placeholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 'var(--space-xl)',
    textAlign: 'center',
    color: 'var(--color-text-muted)'
  },
  placeholderIcon: {
    fontSize: '3rem',
    marginBottom: 'var(--space-md)',
    opacity: 0.5
  },
  placeholderText: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem'
  }
};

// Dados dos heróis com informações completas
const HEROES_DATA = {
  vanessa: {
    id: 'vanessa',
    name: 'Vanessa',
    icon: '🏴‍☠️',
    color: '#ef4444',
    description: 'A Pirate Captain. Focuses on Weapons and Burn damage.',
    playstyle: 'Aggressive weapon-based combat with Burn synergies'
  },
  dooley: {
    id: 'dooley',
    name: 'Dooley',
    icon: '⚙️',
    color: '#3b82f6',
    description: 'The Engineer. Builds machines and uses Cores for powerful combos.',
    playstyle: 'Machine-based combos with Core synergies'
  },
  pygmalien: {
    id: 'pygmalien',
    name: 'Pygmalien',
    icon: '🗿',
    color: '#eab308',
    description: 'The Sculptor. Builds Shield and earns Gold.',
    playstyle: 'Defensive Shield stacking with Gold generation'
  },
  mak: {
    id: 'mak',
    name: 'Mak',
    icon: '🧪',
    color: '#22c55e',
    description: 'The Alchemist. Masters Burn, Poison, and transformation.',
    playstyle: 'DoT (Damage over Time) with Burn and Poison'
  },
  stelle: {
    id: 'stelle',
    name: 'Stelle',
    icon: '⭐',
    color: '#8b5cf6',
    description: 'The Star Voyager. Uses cosmic powers and Workshop mechanics.',
    playstyle: 'Workshop combos and stellar damage'
  },
  jules: {
    id: 'jules',
    name: 'Jules',
    icon: '👨‍🍳',
    color: '#f97316',
    description: 'The Chef. Cooks up powerful Food combos with Stoves and Coolers.',
    playstyle: 'Food-based combos with temperature mechanics'
  }
};

function HeroSection({ selectedHeroId, onHeroSelect, heroes = Object.values(HEROES_DATA), allItems = [] }) {
  const [isExpanded, setIsExpanded] = useState(!selectedHeroId);
  
  console.log('[HERO-SECTION] Renderizando - Herói selecionado:', selectedHeroId);
  console.log('[HERO-SECTION] Heroes disponíveis:', heroes.length);
  console.log('[HERO-SECTION] AllItems para buscar imagens:', allItems.length);

  // Debug: listar tipos únicos no database
  useEffect(() => {
    if (allItems.length > 0) {
      const types = [...new Set(allItems.map(i => i.type))];
      console.log('[HERO-SECTION] Tipos únicos no database:', types);
      
      // Procurar por qualquer item que possa ser herói
      const possibleHeroes = allItems.filter(item => 
        item.type?.toLowerCase() === 'hero' ||
        item.name === 'Vanessa' ||
        item.name === 'Dooley' ||
        item.name === 'Pygmalien' ||
        item.name === 'Mak' ||
        item.name === 'Stelle' ||
        item.name === 'Jules'
      );
      console.log('[HERO-SECTION] Possíveis heróis encontrados:', possibleHeroes.map(h => ({ name: h.name, type: h.type, hasImage: !!h.imageUrl })));
    }
  }, [allItems]);

  // Efeito para colapsar quando herói é selecionado
  useEffect(() => {
    if (selectedHeroId) {
      setIsExpanded(false);
    }
  }, [selectedHeroId]);

  // Busca dados do herói - procura por nome em qualquer tipo de item
  const getHeroData = (heroId) => {
    const heroName = HEROES_DATA[heroId]?.name || heroId;
    
    console.log('[HERO-SECTION] Buscando herói:', heroId, '- Nome:', heroName);
    
    // Procura no database por nome (case insensitive)
    const fromDB = allItems.find(item => 
      item.name?.toLowerCase() === heroName?.toLowerCase()
    );
    
    if (fromDB) {
      console.log('[HERO-SECTION] ✓ Herói encontrado no DB:', fromDB.name, '- Type:', fromDB.type, '- Tem imagem:', !!fromDB.imageUrl);
      return {
        ...HEROES_DATA[heroId],
        ...fromDB,
        id: heroId
      };
    }
    
    // Fallback para dados locais
    console.log('[HERO-SECTION] ✗ Herói não encontrado no DB, usando fallback local');
    return HEROES_DATA[heroId] || heroes.find(h => h.id === heroId);
  };

  const selectedHero = selectedHeroId ? getHeroData(selectedHeroId) : null;

  const handleHeroClick = (heroId) => {
    console.log('[HERO-SECTION] Herói clicado:', heroId);
    if (onHeroSelect) {
      onHeroSelect(heroId);
    }
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
    console.log('[HERO-SECTION] Toggle expandido:', !isExpanded);
  };

  // Renderiza imagem ou avatar do herói
  const renderHeroImage = (hero, size = 100) => {
    const imageUrl = hero?.imageUrl || hero?.imageData;
    
    if (imageUrl) {
      return (
        <img
          src={imageUrl}
          alt={hero.name}
          style={{
            width: size,
            height: size,
            objectFit: 'cover',
            borderRadius: 'var(--radius-lg)',
            border: `3px solid ${hero.color || 'var(--color-border)'}`,
            boxShadow: `0 4px 20px ${hero.color || '#8b5cf6'}40`
          }}
        />
      );
    }
    
    return (
      <HeroAvatar
        heroId={hero.id}
        name={hero.name}
        size={size}
        style={{
          boxShadow: `0 4px 20px ${hero.color || '#8b5cf6'}40`
        }}
      />
    );
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.title}>👤 Meu Herói</span>
        {selectedHero && (
          <button
            onClick={toggleExpanded}
            style={{
              marginLeft: 'auto',
              padding: 'var(--space-xs) var(--space-sm)',
              background: 'var(--color-bg-secondary)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--color-text-secondary)',
              cursor: 'pointer',
              fontSize: '0.75rem',
              fontFamily: 'var(--font-body)'
            }}
          >
            {isExpanded ? '▲ Fechar' : '▼ Trocar Herói'}
          </button>
        )}
      </div>

      {selectedHero ? (
        <div style={styles.heroDisplay}>
          {renderHeroImage(selectedHero, 100)}
          <div style={styles.heroInfo}>
            <h2 style={{ ...styles.heroName, color: selectedHero.color }}>
              {selectedHero.name}
            </h2>
            <p style={styles.heroDescription}>{selectedHero.description}</p>
            <p style={styles.heroPlaystyle}>{selectedHero.playstyle}</p>
          </div>
        </div>
      ) : (
        <div style={styles.placeholder}>
          <span style={styles.placeholderIcon}>🎭</span>
          <p style={styles.placeholderText}>Selecione seu herói abaixo</p>
        </div>
      )}

      {(isExpanded || !selectedHero) && (
        <div style={styles.selector}>
          {Object.values(HEROES_DATA).map((hero) => {
            // Busca dados com imagem do database
            const heroWithImage = getHeroData(hero.id);
            
            return (
              <div
                key={hero.id}
                style={{
                  ...styles.heroOption,
                  ...(selectedHeroId === hero.id ? styles.heroOptionSelected : {}),
                  borderColor: selectedHeroId === hero.id ? hero.color : 'var(--color-border)'
                }}
                onClick={() => handleHeroClick(hero.id)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = hero.color;
                  e.currentTarget.style.transform = 'scale(1.02)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = selectedHeroId === hero.id ? hero.color : 'var(--color-border)';
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                {renderHeroImage(heroWithImage, 48)}
                <span style={styles.heroOptionName}>{hero.name}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default HeroSection;
