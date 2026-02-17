import React from 'react';
import { HERO_LIST } from '../data/heroes';

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-md)'
  },
  label: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    color: 'var(--color-text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em'
  },
  heroGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: 'var(--space-sm)'
  },
  heroCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 'var(--space-xs)',
    padding: 'var(--space-md)',
    background: 'var(--color-bg-secondary)',
    border: '2px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  heroCardSelected: {
    borderColor: 'var(--color-accent-gold)',
    background: 'rgba(245, 158, 11, 0.1)',
    boxShadow: '0 0 20px rgba(245, 158, 11, 0.2)'
  },
  heroIcon: {
    fontSize: '2rem'
  },
  heroName: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.9rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)',
    textAlign: 'center'
  },
  heroPlaystyle: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
    textAlign: 'center',
    lineHeight: 1.3
  }
};

function HeroSelector({ selectedHero, onSelectHero, heroes: propHeroes }) {
  // Use heroes das props ou fallback para lista estática
  const heroList = propHeroes && propHeroes.length > 0 ? propHeroes : HERO_LIST;
  
  console.log('[HERO-SELECTOR] Renderizando - Herói selecionado:', selectedHero?.name || 'Nenhum');
  console.log('[HERO-SELECTOR] Lista de heróis:', heroList.length);

  return (
    <div style={styles.container}>
      <span style={styles.label}>Selecione seu Herói</span>
      <div style={styles.heroGrid}>
        {heroList.map(hero => {
          const isSelected = selectedHero?.id === hero.id;
          
          return (
            <div
              key={hero.id}
              style={{
                ...styles.heroCard,
                ...(isSelected ? styles.heroCardSelected : {}),
                borderColor: isSelected ? hero.color : 'var(--color-border)'
              }}
              onClick={() => {
                console.log('[HERO-SELECTOR] Selecionando herói:', hero.name);
                onSelectHero(hero);
              }}
              onMouseEnter={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.borderColor = hero.color;
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.borderColor = 'var(--color-border)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }
              }}
            >
              <span style={styles.heroIcon}>{hero.icon}</span>
              <span style={styles.heroName}>{hero.name}</span>
              <span style={styles.heroPlaystyle}>
                {(hero.playstyle || hero.description || '').split(' ').slice(0, 3).join(' ')}...
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default HeroSelector;
