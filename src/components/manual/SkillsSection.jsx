/**
 * SkillsSection.jsx - Seção de skills do jogador
 * Permite buscar, adicionar e configurar skills com níveis
 * @version 3.0.4 - Suporte a imageUrl e dados do database
 */

import React, { useState, useCallback, useEffect } from 'react';
import { SkillAvatar } from './ItemAvatar';

console.log('[SKILLS-SECTION] Componente carregado v3.0.4');

const MAX_SKILLS = 6;

// Dados de skills (exemplo - seria carregado de database)
const SKILLS_DATABASE = [
  // Vanessa Skills
  { id: 'tracer_fire', name: 'Tracer Fire', hero: 'vanessa', type: 'damage', description: 'Rightmost weapon deals +X Burn damage', effect: { target: 'rightmost', bonuses: { burn: 15 } } },
  { id: 'full_ammo', name: 'Full Ammo', hero: 'vanessa', type: 'utility', description: 'Start with +X Ammo', effect: { target: 'all', bonuses: { ammo: 3 } } },
  { id: 'pirates_code', name: "Pirate's Code", hero: 'vanessa', type: 'damage', description: 'Weapons deal +X damage', effect: { target: 'all', targetType: 'weapon', bonuses: { damage: 10 } } },
  
  // Dooley Skills
  { id: 'improvised_weaponry', name: 'Improvised Weaponry', hero: 'dooley', type: 'damage', description: 'Small items deal +X damage', effect: { target: 'all', targetSize: 'small', bonuses: { damage: 8 } } },
  { id: 'shatter', name: 'Shatter', hero: 'dooley', type: 'damage', description: 'Crit damage +X%', effect: { target: 'all', bonuses: { critDamage: 20 } } },
  { id: 'core_fusion', name: 'Core Fusion', hero: 'dooley', type: 'utility', description: 'Cores trigger +X times', effect: { target: 'all', targetType: 'core', bonuses: { charge: 15 } } },
  
  // Mak Skills
  { id: 'strength_potion', name: 'Strength Potion', hero: 'mak', type: 'buff', description: 'First potion deals +X damage', effect: { target: 'leftmost', targetType: 'potion', bonuses: { damage: 25 } } },
  { id: 'toxic_brew', name: 'Toxic Brew', hero: 'mak', type: 'damage', description: 'Potions apply +X Poison', effect: { target: 'all', targetType: 'potion', bonuses: { poison: 20 } } },
  { id: 'alchemical_mastery', name: 'Alchemical Mastery', hero: 'mak', type: 'utility', description: 'Potion cooldown -X%', effect: { target: 'all', targetType: 'potion', bonuses: { cooldown: -15 } } },
  
  // Stelle Skills
  { id: 'stellar_forge', name: 'Stellar Forge', hero: 'stelle', type: 'damage', description: 'Workshop items deal +X damage', effect: { target: 'all', bonuses: { damage: 12 } } },
  { id: 'cosmic_charge', name: 'Cosmic Charge', hero: 'stelle', type: 'utility', description: 'Gain +X Charge on fight start', effect: { target: 'all', bonuses: { charge: 20 } } },
  { id: 'starlight', name: 'Starlight', hero: 'stelle', type: 'damage', description: 'Rightmost item deals +X damage', effect: { target: 'rightmost', bonuses: { damage: 18 } } },
  
  // Jules Skills
  { id: 'excellent_vintage', name: 'Excellent Vintage', hero: 'jules', type: 'utility', description: 'Food items trigger faster', effect: { target: 'all', targetType: 'food', bonuses: { haste: 15 } } },
  { id: 'master_chef', name: 'Master Chef', hero: 'jules', type: 'damage', description: 'Food deals +X damage', effect: { target: 'all', targetType: 'food', bonuses: { damage: 12 } } },
  { id: 'deep_freeze', name: 'Deep Freeze', hero: 'jules', type: 'control', description: 'Freeze items apply +X Slow', effect: { target: 'all', targetTag: 'freeze', bonuses: { freeze: 10, slow: 15 } } },
  
  // Universal Skills
  { id: 'critical_eye', name: 'Critical Eye', hero: 'any', type: 'damage', description: 'Crit chance +X%', effect: { target: 'all', bonuses: { critChance: 10 } } },
  { id: 'vampirism', name: 'Vampirism', hero: 'any', type: 'sustain', description: 'Gain +X Lifesteal', effect: { target: 'all', bonuses: { lifesteal: 10 } } },
  { id: 'fortify', name: 'Fortify', hero: 'any', type: 'defense', description: 'Gain +X Shield per second', effect: { target: 'all', bonuses: { shield: 15 } } },
  { id: 'haste', name: 'Haste', hero: 'any', type: 'utility', description: 'All items trigger X% faster', effect: { target: 'all', bonuses: { haste: 10 } } },
  { id: 'lucky', name: 'Lucky', hero: 'any', type: 'utility', description: 'Gain +X Gold per win', effect: { target: 'all', bonuses: { gold: 10 } } }
];

// Níveis de skill
const SKILL_TIERS = [
  { id: 'bronze', name: 'Bronze', color: '#cd7f32', multiplier: 1.0 },
  { id: 'silver', name: 'Prata', color: '#c0c0c0', multiplier: 1.25 },
  { id: 'gold', name: 'Ouro', color: '#ffd700', multiplier: 1.5 },
  { id: 'platinum', name: 'Platina', color: '#e5e4e2', multiplier: 2.0 }
];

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
    justifyContent: 'space-between',
    marginBottom: 'var(--space-md)'
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--color-accent-gold)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)'
  },
  counter: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    background: 'var(--color-bg-secondary)',
    padding: '2px 8px',
    borderRadius: 'var(--radius-sm)'
  },
  searchWrapper: {
    position: 'relative',
    marginBottom: 'var(--space-md)'
  },
  searchInput: {
    width: '100%',
    padding: 'var(--space-sm) var(--space-md)',
    paddingLeft: 'var(--space-xl)',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--color-text-primary)',
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem',
    outline: 'none'
  },
  searchIcon: {
    position: 'absolute',
    left: 'var(--space-sm)',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--color-text-muted)',
    fontSize: '1rem'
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
    maxHeight: '250px',
    overflowY: 'auto',
    zIndex: 100,
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
  },
  suggestionItem: {
    padding: 'var(--space-sm) var(--space-md)',
    cursor: 'pointer',
    transition: 'background 0.2s ease',
    borderBottom: '1px solid var(--color-border)'
  },
  suggestionName: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)'
  },
  suggestionDesc: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    marginTop: '2px'
  },
  skillsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: 'var(--space-sm)'
  },
  skillCard: {
    position: 'relative',
    padding: 'var(--space-md)',
    background: 'var(--color-bg-secondary)',
    border: '2px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  skillCardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 'var(--space-xs)'
  },
  skillName: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)'
  },
  skillTier: {
    fontSize: '0.65rem',
    padding: '2px 6px',
    borderRadius: 'var(--radius-sm)',
    fontWeight: 600
  },
  skillDesc: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    color: 'var(--color-text-secondary)',
    lineHeight: 1.3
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
    fontWeight: 'bold'
  },
  tierSelector: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 'var(--space-xs)',
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    padding: 'var(--space-sm)',
    zIndex: 50,
    display: 'flex',
    gap: 'var(--space-xs)'
  },
  tierButton: {
    flex: 1,
    padding: 'var(--space-xs)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
    fontSize: '0.65rem',
    fontWeight: 600,
    textAlign: 'center'
  },
  emptyState: {
    padding: 'var(--space-lg)',
    textAlign: 'center',
    color: 'var(--color-text-muted)'
  },
  emptyStateIcon: {
    fontSize: '2rem',
    marginBottom: 'var(--space-sm)',
    opacity: 0.5
  },
  emptyStateText: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem'
  }
};

function SkillsSection({ selectedHero, skills: externalSkills, onSkillsChange, skillsDatabase = [], allItems = [] }) {
  const [skills, setSkills] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedSkillIndex, setSelectedSkillIndex] = useState(null);

  console.log('[SKILLS-SECTION] Renderizando - Skills:', skills.length, '- Herói:', selectedHero);
  console.log('[SKILLS-SECTION] SkillsDatabase do props:', skillsDatabase.length);

  // Mescla skills do database com skills locais
  const allSkills = skillsDatabase.length > 0 
    ? [...skillsDatabase, ...SKILLS_DATABASE.filter(s => !skillsDatabase.find(db => db.id === s.id || db.name === s.name))]
    : SKILLS_DATABASE;

  // Filtrar skills baseado na query e herói
  console.log('[SKILLS-SECTION] Buscando skills - Query:', searchQuery, '- Herói:', selectedHero);
  console.log('[SKILLS-SECTION] Total skills disponíveis:', allSkills.length);
  
  const filteredSkills = searchQuery.trim() 
    ? allSkills.filter(skill => {
        // Se tem herói selecionado, filtra por herói ou 'any'/'Common'
        // Se não tem herói, mostra todas
        if (selectedHero) {
          const skillHero = skill.hero?.toLowerCase();
          if (skillHero && skillHero !== 'any' && skillHero !== 'common' && skillHero !== selectedHero.toLowerCase()) {
            return false;
          }
        }
        
        // Não mostrar skills já adicionadas
        if (skills.some(s => s.id === skill.id)) return false;
        
        const query = searchQuery.toLowerCase();
        const matches = skill.name?.toLowerCase().includes(query) ||
               skill.description?.toLowerCase().includes(query) ||
               skill.type?.toLowerCase().includes(query);
        
        if (matches) {
          console.log('[SKILLS-SECTION] Match encontrado:', skill.name, '- Tem imagem:', !!(skill.imageUrl || skill.imageData));
        }
        return matches;
      }).slice(0, 8)
    : [];
  
  console.log('[SKILLS-SECTION] Resultados filtrados:', filteredSkills.length);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setShowDropdown(true);
  };

  const handleSelectSkill = useCallback((skill) => {
    console.log('[SKILLS-SECTION] Skill selecionada:', skill.name);
    
    if (skills.length >= MAX_SKILLS) {
      console.warn('[SKILLS-SECTION] Máximo de skills atingido');
      return;
    }

    const newSkill = {
      ...skill,
      tier: 'bronze'
    };

    const newSkills = [...skills, newSkill];
    setSkills(newSkills);
    setSearchQuery('');
    setShowDropdown(false);

    if (onSkillsChange) {
      onSkillsChange(newSkills);
    }
  }, [skills, onSkillsChange]);

  const handleDeleteSkill = useCallback((index) => {
    console.log('[SKILLS-SECTION] Removendo skill no índice:', index);
    
    const newSkills = skills.filter((_, i) => i !== index);
    setSkills(newSkills);
    setSelectedSkillIndex(null);

    if (onSkillsChange) {
      onSkillsChange(newSkills);
    }
  }, [skills, onSkillsChange]);

  const handleTierChange = useCallback((index, tier) => {
    console.log('[SKILLS-SECTION] Alterando tier da skill:', index, '->', tier);
    
    const newSkills = [...skills];
    newSkills[index] = { ...newSkills[index], tier };
    setSkills(newSkills);
    setSelectedSkillIndex(null);

    if (onSkillsChange) {
      onSkillsChange(newSkills);
    }
  }, [skills, onSkillsChange]);

  const handleSkillClick = (index) => {
    setSelectedSkillIndex(selectedSkillIndex === index ? null : index);
  };

  const getTierStyle = (tier) => {
    const tierData = SKILL_TIERS.find(t => t.id === tier) || SKILL_TIERS[0];
    return {
      background: `${tierData.color}20`,
      color: tierData.color,
      borderColor: tierData.color
    };
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.title}>⚡ Minhas Skills</span>
        <span style={styles.counter}>{skills.length}/{MAX_SKILLS}</span>
      </div>

      {/* Busca de Skills */}
      <div style={styles.searchWrapper}>
        <span style={styles.searchIcon}>🔍</span>
        <input
          type="text"
          value={searchQuery}
          onChange={handleSearchChange}
          onFocus={() => setShowDropdown(true)}
          onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
          placeholder="Buscar skill..."
          style={styles.searchInput}
        />

        {showDropdown && filteredSkills.length > 0 && (
          <div style={styles.dropdown}>
            {filteredSkills.map(skill => (
              <div
                key={skill.id}
                style={{
                  ...styles.suggestionItem,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-sm)'
                }}
                onClick={() => handleSelectSkill(skill)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--color-bg-tertiary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                {/* Imagem da skill */}
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  flexShrink: 0,
                  background: 'var(--color-bg-secondary)'
                }}>
                  {(skill.imageUrl || skill.imageData) ? (
                    <img 
                      src={skill.imageUrl || skill.imageData}
                      alt={skill.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                      loading="lazy"
                    />
                  ) : (
                    <SkillAvatar
                      name={skill.name}
                      tier={skill.tier}
                      heroId={skill.hero}
                      size={36}
                    />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={styles.suggestionName}>{skill.name}</div>
                  <div style={styles.suggestionDesc}>{skill.description}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Grid de Skills */}
      {skills.length > 0 ? (
        <div style={styles.skillsGrid}>
          {skills.map((skill, index) => {
            const tierStyle = getTierStyle(skill.tier);
            const tierData = SKILL_TIERS.find(t => t.id === skill.tier);
            
            return (
              <div
                key={`${skill.id}-${index}`}
                style={{
                  ...styles.skillCard,
                  borderColor: tierData?.color || 'var(--color-border)'
                }}
                onClick={() => handleSkillClick(index)}
              >
                <button
                  style={styles.deleteButton}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteSkill(index);
                  }}
                >
                  ✕
                </button>

                <div style={styles.skillCardHeader}>
                  {/* Imagem da skill */}
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    flexShrink: 0
                  }}>
                    {(skill.imageUrl || skill.imageData) ? (
                      <img 
                        src={skill.imageUrl || skill.imageData}
                        alt={skill.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover'
                        }}
                        loading="lazy"
                      />
                    ) : (
                      <SkillAvatar
                        name={skill.name}
                        tier={skill.tier}
                        heroId={skill.hero}
                        size={32}
                      />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <span style={styles.skillName}>{skill.name}</span>
                    <span style={{ ...styles.skillTier, ...tierStyle }}>
                      {tierData?.name || 'Bronze'}
                    </span>
                  </div>
                </div>
                <div style={styles.skillDesc}>{skill.description}</div>

                {/* Seletor de Tier */}
                {selectedSkillIndex === index && (
                  <div style={styles.tierSelector} onClick={e => e.stopPropagation()}>
                    {SKILL_TIERS.map(tier => (
                      <button
                        key={tier.id}
                        style={{
                          ...styles.tierButton,
                          background: skill.tier === tier.id ? `${tier.color}30` : 'var(--color-bg-secondary)',
                          borderColor: tier.color,
                          color: tier.color
                        }}
                        onClick={() => handleTierChange(index, tier.id)}
                      >
                        {tier.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div style={styles.emptyState}>
          <div style={styles.emptyStateIcon}>⚡</div>
          <p style={styles.emptyStateText}>
            Use a busca acima para adicionar skills.
            <br />
            Clique em uma skill para alterar seu nível.
          </p>
        </div>
      )}
    </div>
  );
}

export default SkillsSection;
