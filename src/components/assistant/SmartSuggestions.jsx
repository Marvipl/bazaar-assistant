/**
 * SmartSuggestions.jsx - Sugestões inteligentes com Fórmula de Sucesso
 * Análise ESTATÍSTICA REAL de builds vencedoras
 * @version 6.2.0 - Integração com dados ricos dos itens
 */

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { getCommunityBuilds, getItems } from '../../services/database';
import { analyzeBuilds, findSimilarBuilds, suggestNextItems } from '../../services/buildScraper';
import { 
  analyzeHero, 
  generateRecommendations, 
  analyzeCurrentBoard,
  calculateItemFrequency,
  calculateCoOccurrence,
  createItemsMap
} from '../../services/buildAnalyzer';

console.log('[SMART-SUGGESTIONS] Componente carregado v6.2.0 - Dados Ricos dos Itens');

// Mapeamento de buildType para skills recomendadas
const BUILD_TYPE_SKILLS = {
  'burn': ['Tracer Fire', 'Firestarter', 'Pyromaniac', 'Heated Rounds'],
  'burst': ['Critical Eye', 'Shatter', 'Heavy Hitter', 'Executioner'],
  'self-poison': ['Toxic Resilience', 'Vampirism', 'Pain Threshold', 'Regeneration'],
  'selfpoison': ['Toxic Resilience', 'Vampirism', 'Pain Threshold', 'Regeneration'],
  'poison': ['Toxic Brew', 'Venomous', 'Festering', 'Contagion'],
  'shield': ['Fortify', 'Stone Skin', 'Barrier', 'Iron Will'],
  'crit': ['Critical Eye', 'Shatter', 'Deadly Precision', 'Executioner'],
  'freeze': ['Deep Freeze', 'Ice Cold', 'Frostbite', 'Brain Freeze'],
  'weapon': ["Pirate's Code", 'Full Ammo', 'Sharpshooter', 'Heavy Hitter']
};

const HERO_SKILLS = {
  'vanessa': ['Quick Draw', 'Vampiric', 'Firestarter', 'Critical Eye', 'Burst Fire'],
  'pygmalien': ['Artistic Flair', 'Shield Bash', 'Fortify', 'Stone Skin'],
  'stelle': ['Star Power', 'Cosmic Ray', 'Nova Blast', 'Gravity Well'],
  'dooley': ['Machine Mind', 'Overcharge', 'Power Core', 'System Boost'],
  'mak': ['Berserker', 'Blood Rage', 'Pain Threshold', 'Unstoppable'],
  'jules': ['Alchemical Mastery', 'Brew Master', 'Potent Mix', 'Transmute']
};

// Dimensões de card para slideshow (menores para caber sem scroll)
const SLIDESHOW_CARD_SIZES = {
  'Small': { width: 70, height: 100 },
  'Medium': { width: 100, height: 100 },
  'Large': { width: 140, height: 100 }
};

const styles = {
  container: {
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    marginBottom: 'var(--space-md)',
    overflow: 'hidden'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 'var(--space-md)',
    background: 'var(--color-bg-secondary)',
    borderBottom: '1px solid var(--color-border)'
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 700,
    color: 'var(--color-accent-gold)'
  },
  badge: {
    fontSize: '0.65rem',
    padding: '2px 6px',
    background: 'rgba(34, 197, 94, 0.1)',
    color: '#22c55e',
    borderRadius: 'var(--radius-sm)',
    fontWeight: 600
  },
  content: {
    padding: 'var(--space-md)'
  },
  section: {
    marginBottom: 'var(--space-lg)'
  },
  sectionTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'var(--color-text-muted)',
    marginBottom: 'var(--space-sm)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  // Slideshow de builds
  slideshowContainer: {
    position: 'relative',
    background: 'linear-gradient(180deg, rgba(88, 28, 135, 0.2) 0%, rgba(30, 27, 75, 0.4) 100%)',
    border: '2px solid rgba(139, 92, 246, 0.3)',
    borderRadius: 'var(--radius-md)',
    padding: 'var(--space-md)'
  },
  slideshowHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 'var(--space-sm)'
  },
  slideshowTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)'
  },
  slideshowScore: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    fontWeight: 700,
    color: '#22c55e',
    background: 'rgba(34, 197, 94, 0.1)',
    padding: '2px 8px',
    borderRadius: 'var(--radius-sm)'
  },
  slideshowItems: {
    display: 'flex',
    gap: '6px',
    alignItems: 'flex-end',
    justifyContent: 'center',
    padding: 'var(--space-sm) 0',
    flexWrap: 'nowrap'
  },
  slideshowControls: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-md)',
    marginTop: 'var(--space-sm)',
    paddingTop: 'var(--space-sm)',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)'
  },
  navButton: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'rgba(139, 92, 246, 0.2)',
    border: '1px solid rgba(139, 92, 246, 0.4)',
    color: 'var(--color-accent)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.2rem',
    transition: 'all 0.2s ease'
  },
  navButtonDisabled: {
    opacity: 0.3,
    cursor: 'not-allowed'
  },
  navButtonHover: {
    background: 'rgba(139, 92, 246, 0.4)',
    transform: 'scale(1.1)'
  },
  slideCounter: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
    minWidth: '60px',
    textAlign: 'center'
  },
  matchInfo: {
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
    display: 'inline'
  },
  matchHighlight: {
    color: 'var(--color-accent-gold)',
    fontWeight: 600
  },
  // Mini card de item no slideshow
  miniCard: {
    borderRadius: '6px',
    overflow: 'hidden',
    border: '2px solid',
    boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
    flexShrink: 0,
    cursor: 'pointer',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    position: 'relative'
  },
  miniCardHover: {
    transform: 'translateY(-4px)',
    boxShadow: '0 6px 12px rgba(0,0,0,0.5)'
  },
  miniCardImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: 'center'
  },
  miniCardFallback: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--color-bg-tertiary)',
    fontSize: '1.2rem',
    color: 'var(--color-text-muted)'
  },
  // Itens sugeridos (2x maior)
  suggestedGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'var(--space-md)'
  },
  suggestedItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: 'var(--space-sm)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    position: 'relative'
  },
  suggestedItemHover: {
    background: 'var(--color-bg-tertiary)',
    transform: 'translateY(-2px)'
  },
  suggestedImage: {
    width: '100px',
    height: '100px',
    borderRadius: 'var(--radius-md)',
    objectFit: 'cover',
    objectPosition: 'center',
    border: '2px solid var(--color-border)'
  },
  suggestedName: {
    fontSize: '0.75rem',
    color: 'var(--color-text-secondary)',
    textAlign: 'center',
    maxWidth: '100px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    marginTop: 'var(--space-xs)'
  },
  suggestedPercent: {
    fontSize: '0.7rem',
    color: 'var(--color-accent-gold)',
    fontWeight: 600
  },
  // Build types
  buildTypes: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'var(--space-xs)'
  },
  buildTypeTag: {
    padding: '4px 8px',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.7rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  buildTypeTagActive: {
    background: 'rgba(245, 158, 11, 0.1)',
    borderColor: 'var(--color-accent-gold)',
    color: 'var(--color-accent-gold)'
  },
  // Skills sugeridas (2x maior)
  skillsGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'var(--space-md)'
  },
  skillCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: 'var(--space-sm)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    position: 'relative'
  },
  skillImage: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '3px solid rgba(139, 92, 246, 0.4)'
  },
  skillImageFallback: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.3) 0%, rgba(59, 130, 246, 0.3) 100%)',
    border: '3px solid rgba(139, 92, 246, 0.4)',
    fontSize: '1.5rem',
    color: 'var(--color-accent)'
  },
  skillName: {
    fontSize: '0.75rem',
    color: 'var(--color-text-secondary)',
    textAlign: 'center',
    maxWidth: '90px',
    marginTop: 'var(--space-xs)'
  },
  emptyState: {
    textAlign: 'center',
    padding: 'var(--space-lg)',
    color: 'var(--color-text-muted)',
    fontSize: '0.8rem'
  },
  
  // ========== FÓRMULA DE SUCESSO ==========
  formulaContainer: {
    background: 'linear-gradient(180deg, rgba(34, 197, 94, 0.1) 0%, rgba(30, 27, 75, 0.3) 100%)',
    border: '2px solid rgba(34, 197, 94, 0.3)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-md)',
    marginBottom: 'var(--space-md)'
  },
  formulaHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 'var(--space-md)'
  },
  formulaTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.9rem',
    fontWeight: 700,
    color: '#22c55e',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  archetypeBadge: {
    padding: '4px 10px',
    background: 'rgba(139, 92, 246, 0.2)',
    border: '1px solid rgba(139, 92, 246, 0.4)',
    borderRadius: 'var(--radius-md)',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#a78bfa'
  },
  formulaGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 'var(--space-sm)'
  },
  formulaCard: {
    background: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 'var(--radius-md)',
    padding: 'var(--space-sm)',
    border: '1px solid rgba(255, 255, 255, 0.1)'
  },
  formulaCardTitle: {
    fontSize: '0.65rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '6px'
  },
  winConditionList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px'
  },
  winConditionBadge: {
    padding: '3px 8px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.7rem',
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  aceCardDisplay: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  aceCardImage: {
    width: '40px',
    height: '40px',
    borderRadius: '6px',
    border: '2px solid #fbbf24',
    objectFit: 'cover'
  },
  aceCardName: {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#fbbf24'
  },
  aceCardRole: {
    fontSize: '0.65rem',
    color: 'var(--color-text-muted)'
  },
  enablerList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '4px'
  },
  enablerBadge: {
    padding: '2px 6px',
    background: 'rgba(59, 130, 246, 0.2)',
    border: '1px solid rgba(59, 130, 246, 0.3)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.65rem',
    color: '#60a5fa'
  },
  synergyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  synergyBadge: {
    padding: '4px 8px',
    background: 'rgba(236, 72, 153, 0.15)',
    border: '1px solid rgba(236, 72, 153, 0.3)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.7rem',
    color: '#f472b6'
  },
  strengthWeakness: {
    display: 'flex',
    gap: 'var(--space-sm)'
  },
  strengthList: {
    flex: 1
  },
  weaknessList: {
    flex: 1
  },
  strengthItem: {
    fontSize: '0.7rem',
    color: '#4ade80',
    marginBottom: '2px',
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  weaknessItem: {
    fontSize: '0.7rem',
    color: '#f87171',
    marginBottom: '2px',
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  nextStepBanner: {
    background: 'linear-gradient(90deg, rgba(245, 158, 11, 0.2) 0%, rgba(245, 158, 11, 0.1) 100%)',
    border: '1px solid rgba(245, 158, 11, 0.3)',
    borderRadius: 'var(--radius-md)',
    padding: 'var(--space-sm) var(--space-md)',
    marginTop: 'var(--space-sm)'
  },
  nextStepTitle: {
    fontSize: '0.7rem',
    color: 'var(--color-accent-gold)',
    fontWeight: 600,
    marginBottom: '4px'
  },
  nextStepText: {
    fontSize: '0.75rem',
    color: 'var(--color-text-secondary)'
  },
  // Item com role badge
  itemWithRole: {
    position: 'relative'
  },
  roleBadge: {
    position: 'absolute',
    top: '-4px',
    right: '-4px',
    padding: '2px 6px',
    borderRadius: '10px',
    fontSize: '0.55rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    zIndex: 10
  },
  roleAce: {
    background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
    color: '#000'
  },
  roleEnabler: {
    background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
    color: '#fff'
  },
  roleSupporter: {
    background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
    color: '#fff'
  },
  
  // Tooltip
  tooltip: {
    position: 'absolute',
    bottom: '100%',
    left: '50%',
    transform: 'translateX(-50%)',
    marginBottom: '8px',
    padding: 'var(--space-sm) var(--space-md)',
    background: 'rgba(0, 0, 0, 0.95)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    zIndex: 1000,
    minWidth: '150px',
    maxWidth: '250px',
    pointerEvents: 'none',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)'
  },
  tooltipName: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--color-accent-gold)',
    marginBottom: '4px'
  },
  tooltipType: {
    fontSize: '0.7rem',
    color: 'var(--color-accent)',
    marginBottom: '4px',
    textTransform: 'capitalize'
  },
  tooltipDesc: {
    fontSize: '0.7rem',
    color: 'var(--color-text-secondary)',
    lineHeight: 1.4
  },
  tooltipStats: {
    marginTop: '6px',
    paddingTop: '6px',
    borderTop: '1px solid var(--color-border)',
    fontSize: '0.65rem',
    color: 'var(--color-text-muted)'
  },
  // Link da build
  buildLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '4px 10px',
    background: 'rgba(59, 130, 246, 0.1)',
    border: '1px solid rgba(59, 130, 246, 0.3)',
    borderRadius: 'var(--radius-sm)',
    color: '#60a5fa',
    fontSize: '0.7rem',
    textDecoration: 'none',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  buildLinkHover: {
    background: 'rgba(59, 130, 246, 0.2)',
    borderColor: '#60a5fa'
  },
  buildInfo: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 'var(--space-sm)',
    flexWrap: 'wrap',
    gap: 'var(--space-xs)'
  },
  playerName: {
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)'
  }
};

// ============================================================================
// COMPONENTE: FÓRMULA DE SUCESSO (v2.0 - Dados Reais)
// ============================================================================
function FormulaDisplay({ formula, currentAnalysis, recommendations }) {
  if (!formula && !currentAnalysis) return null;
  
  // Se tem análise do board atual, usa ela
  // Se não, usa o template do herói
  const hasCurrentBoard = currentAnalysis && (currentAnalysis.aceCard || currentAnalysis.enablers?.length > 0);
  
  // Win conditions: do board atual ou do herói
  const winConditions = hasCurrentBoard 
    ? (currentAnalysis?.winConditions || [])
    : (formula?.winConditions || []);
    
  // Ace Card: do board atual ou do archetype mais popular
  const aceCard = hasCurrentBoard 
    ? currentAnalysis?.aceCard 
    : (formula?.archetypes?.[0]?.aceCard || null);
    
  // Enablers: do board atual ou descobertos nas builds
  const enablers = hasCurrentBoard 
    ? (currentAnalysis?.enablers || [])
    : (formula?.enablers || []);
    
  // Sinergias ativas ou descobertas
  const synergies = hasCurrentBoard
    ? (currentAnalysis?.synergies || [])
    : (formula?.synergies?.slice(0, 3) || []);
    
  const strengths = currentAnalysis?.strengths || [];
  const weaknesses = currentAnalysis?.weaknesses || [];
  
  // Archetype atual ou mais popular
  const archetype = hasCurrentBoard 
    ? (currentAnalysis?.archetype || 'Indefinido')
    : (formula?.archetypes?.[0]?.name || 'Analisando...');
  
  const isTemplateMode = !hasCurrentBoard && formula;
  
  // Stats do herói
  const stats = formula?.stats || {};
  
  return (
    <div style={styles.formulaContainer}>
      <div style={styles.formulaHeader}>
        <span style={styles.formulaTitle}>
          📊 {isTemplateMode ? 'Análise do Herói' : 'Sua Build'}
        </span>
        <span style={styles.archetypeBadge}>{archetype}</span>
      </div>
      
      {isTemplateMode && formula && (
        <div style={{ 
          fontSize: '0.7rem', 
          color: '#22c55e', 
          marginBottom: 'var(--space-sm)',
          padding: '6px 10px',
          background: 'rgba(34, 197, 94, 0.1)',
          borderRadius: 'var(--radius-sm)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px'
        }}>
          <span>📈 Baseado em <strong>{stats.totalBuilds || formula.sampleSize}</strong> builds vencedoras</span>
          <span style={{ color: '#fbbf24' }}>
            🏆 {stats.perfectRuns || 0} runs 10-0 | 
            📉 Média: {(stats.avgLosses || 0).toFixed(1)} derrotas
          </span>
        </div>
      )}
      
      {/* Indicador de qualidade dos dados */}
      {isTemplateMode && formula?.dataQuality && (
        <div style={{ 
          fontSize: '0.65rem', 
          color: formula.dataQuality.richDataPercent >= 50 ? '#22c55e' : '#f97316',
          marginBottom: 'var(--space-sm)',
          padding: '4px 8px',
          background: formula.dataQuality.richDataPercent >= 50 ? 'rgba(34, 197, 94, 0.1)' : 'rgba(249, 115, 22, 0.1)',
          borderRadius: 'var(--radius-sm)',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          <span>{formula.dataQuality.richDataPercent >= 50 ? '✓' : '⚠️'}</span>
          <span>
            Qualidade dos dados: {formula.dataQuality.richDataPercent}% 
            ({formula.dataQuality.itemsWithRichData}/{formula.dataQuality.totalItems} itens com info completa)
          </span>
          {stats.largeItemsFound > 0 && (
            <span style={{ marginLeft: 'auto', color: '#fbbf24' }}>
              {stats.largeItemsFound} Large | {stats.mediumItemsFound} Medium | {stats.smallItemsFound} Small
            </span>
          )}
        </div>
      )}
      
      {/* Archetypes disponíveis (só em template mode) */}
      {isTemplateMode && formula?.archetypes?.length > 1 && (
        <div style={{ marginBottom: 'var(--space-sm)' }}>
          <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', marginBottom: '4px' }}>
            ARCHETYPES DESCOBERTOS
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {formula.archetypes.slice(0, 5).map((arch, idx) => (
              <span 
                key={idx}
                style={{
                  padding: '3px 8px',
                  background: idx === 0 ? 'rgba(34, 197, 94, 0.2)' : 'rgba(100, 100, 100, 0.2)',
                  border: `1px solid ${idx === 0 ? 'rgba(34, 197, 94, 0.4)' : 'rgba(100, 100, 100, 0.3)'}`,
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.65rem',
                  color: idx === 0 ? '#4ade80' : '#9ca3af'
                }}
              >
                {arch.name} ({arch.percentage}%)
              </span>
            ))}
          </div>
        </div>
      )}
      
      <div style={styles.formulaGrid}>
        {/* Win Conditions */}
        <div style={styles.formulaCard}>
          <div style={styles.formulaCardTitle}>🎯 Win Conditions</div>
          <div style={styles.winConditionList}>
            {winConditions.length > 0 ? (
              winConditions.slice(0, 3).map((wc, idx) => (
                <span 
                  key={idx}
                  style={{
                    ...styles.winConditionBadge,
                    background: `${wc.color || '#6b7280'}20`,
                    color: wc.color || '#9ca3af',
                    border: `1px solid ${wc.color || '#6b7280'}40`
                  }}
                  title={wc.sampleItems?.join(', ') || ''}
                >
                  {wc.name} {isTemplateMode && wc.score && <span style={{ opacity: 0.7 }}>({wc.score})</span>}
                </span>
              ))
            ) : (
              <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                Adicione itens para identificar
              </span>
            )}
          </div>
        </div>
        
        {/* Ace Card */}
        <div style={styles.formulaCard}>
          <div style={styles.formulaCardTitle}>
            👑 Ace Card {isTemplateMode && aceCard?.frequency && <span style={{ color: '#22c55e', fontSize: '0.6rem' }}>({aceCard.frequency}%)</span>}
          </div>
          {aceCard ? (
            <div style={styles.aceCardDisplay}>
              {aceCard.imageUrl && (
                <img 
                  src={aceCard.imageUrl} 
                  alt={aceCard.name}
                  style={styles.aceCardImage}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              )}
              <div>
                <div style={styles.aceCardName}>{aceCard.name}</div>
                <div style={styles.aceCardRole}>
                  {isTemplateMode ? 'Mais usado no archetype' : 'Item principal'}
                </div>
              </div>
            </div>
          ) : (
            <span style={{ fontSize: '0.7rem', color: '#fbbf24' }}>
              🔍 Procurando Ace Card...
            </span>
          )}
        </div>
        
        {/* Enablers */}
        <div style={styles.formulaCard}>
          <div style={styles.formulaCardTitle}>
            ⚡ Enablers {enablers.length > 0 && `(${enablers.length})`}
          </div>
          <div style={styles.enablerList}>
            {enablers.length > 0 ? (
              enablers.slice(0, 4).map((en, idx) => (
                <span key={idx} style={styles.enablerBadge}>
                  {en.name} {isTemplateMode && en.frequency && <span style={{ opacity: 0.7 }}>({en.frequency}%)</span>}
                </span>
              ))
            ) : (
              <span style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)' }}>
                Itens que potencializam a build
              </span>
            )}
          </div>
        </div>
        
        {/* Sinergias Descobertas */}
        <div style={styles.formulaCard}>
          <div style={styles.formulaCardTitle}>
            🔗 Sinergias {synergies.length > 0 && `(${synergies.length})`}
          </div>
          <div style={styles.synergyList}>
            {synergies.length > 0 ? (
              synergies.slice(0, 3).map((syn, idx) => (
                <span key={idx} style={{
                  ...styles.synergyBadge,
                  background: syn.isStrong ? 'rgba(236, 72, 153, 0.2)' : 'rgba(236, 72, 153, 0.1)'
                }}>
                  {syn.isStrong && '💪 '}
                  {syn.name || (syn.items ? syn.items.join(' + ') : '')}
                  {syn.strength && <span style={{ opacity: 0.7, marginLeft: '4px' }}>({syn.strength}%)</span>}
                </span>
              ))
            ) : (
              <span style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)' }}>
                {isTemplateMode ? 'Analisando sinergias...' : 'Combine mais itens para sinergias'}
              </span>
            )}
          </div>
        </div>
      </div>
      
      {/* Forças e Fraquezas */}
      {(strengths.length > 0 || weaknesses.length > 0) && (
        <div style={{ ...styles.strengthWeakness, marginTop: 'var(--space-sm)' }}>
          <div style={styles.strengthList}>
            {strengths.slice(0, 2).map((s, idx) => (
              <div key={idx} style={styles.strengthItem}>
                <span>✓</span> {s}
              </div>
            ))}
          </div>
          <div style={styles.weaknessList}>
            {weaknesses.slice(0, 2).map((w, idx) => (
              <div key={idx} style={styles.weaknessItem}>
                <span>✗</span> {w}
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Próximo Passo */}
      {recommendations?.nextStep && (
        <div style={styles.nextStepBanner}>
          <div style={styles.nextStepTitle}>📍 Próximo Passo</div>
          <div style={styles.nextStepText}>{recommendations.nextStep}</div>
        </div>
      )}
    </div>
  );
}

// Componente de mini card no slideshow
function MiniItemCard({ name, imageUrl, size = 'Small', tier = 'bronze', itemsMap = {} }) {
  const [hasError, setHasError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  const normalizedName = name?.toLowerCase().trim();
  const itemData = itemsMap[normalizedName];
  const finalImageUrl = imageUrl || itemData?.imageUrl || itemData?.imageData;
  const itemSize = itemData?.size || itemData?.metadata?.size || size;
  const dimensions = SLIDESHOW_CARD_SIZES[itemSize] || SLIDESHOW_CARD_SIZES['Small'];
  
  const tierColors = {
    bronze: '#8B5A2B',
    silver: '#A8A8A8',
    gold: '#DAA520',
    platinum: '#C0C0C0',
    diamond: '#00CED1'
  };
  
  return (
    <div 
      style={{
        ...styles.miniCard,
        ...(isHovered ? styles.miniCardHover : {}),
        width: dimensions.width,
        height: dimensions.height,
        borderColor: tierColors[tier] || tierColors.bronze
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {isHovered && (
        <div style={styles.tooltip}>
          <div style={styles.tooltipName}>{itemData?.name || name}</div>
          {itemData?.type && <div style={styles.tooltipType}>{itemData.type}</div>}
          {itemData?.description ? (
            <div style={styles.tooltipDesc}>{itemData.description}</div>
          ) : (
            <div style={styles.tooltipDesc}>Item do jogo</div>
          )}
          {itemData?.size && (
            <div style={styles.tooltipStats}>Tamanho: {itemData.size}</div>
          )}
        </div>
      )}
      
      <div style={{ width: '100%', height: '100%', borderRadius: '4px', overflow: 'hidden' }}>
        {finalImageUrl && !hasError ? (
          <img
            src={finalImageUrl}
            alt={name}
            style={styles.miniCardImage}
            onError={() => setHasError(true)}
            loading="lazy"
          />
        ) : (
          <div style={{ ...styles.miniCardFallback, width: '100%', height: '100%' }}>
            {name?.charAt(0)?.toUpperCase() || '?'}
          </div>
        )}
      </div>
    </div>
  );
}

// Componente de Slideshow de Builds
function BuildSlideshow({ builds, itemsMap }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHoveringPrev, setIsHoveringPrev] = useState(false);
  const [isHoveringNext, setIsHoveringNext] = useState(false);
  const [isHoveringLink, setIsHoveringLink] = useState(false);

  const handlePrev = useCallback(() => {
    setCurrentIndex(prev => Math.max(0, prev - 1));
  }, []);

  const handleNext = useCallback(() => {
    setCurrentIndex(prev => Math.min((builds?.length || 1) - 1, prev + 1));
  }, [builds?.length]);

  console.log('[BUILD-SLIDESHOW] Renderizando -', builds?.length || 0, 'builds');

  if (!builds || builds.length === 0) {
    return (
      <div style={styles.slideshowContainer}>
        <div style={styles.emptyState}>
          Adicione itens ao board para ver builds similares
        </div>
      </div>
    );
  }

  const currentBuild = builds[currentIndex];
  const buildData = currentBuild?.build || {};
  const items = Array.isArray(buildData.items) ? buildData.items : [];
  const sourceUrl = buildData.sourceUrl || buildData.url;
  const player = buildData.player;
  
  const canGoPrev = currentIndex > 0;
  const canGoNext = currentIndex < builds.length - 1;

  return (
    <div style={styles.slideshowContainer}>
      <div style={styles.slideshowHeader}>
        <span style={styles.slideshowTitle}>
          {buildData.buildType || 'Build'} #{currentIndex + 1}
        </span>
        {buildData.score && (
          <span style={styles.slideshowScore}>{buildData.score}</span>
        )}
      </div>

      <div style={styles.slideshowItems}>
        {items.slice(0, 10).map((itemName, index) => (
          <MiniItemCard 
            key={`${itemName}-${index}`}
            name={itemName}
            itemsMap={itemsMap}
          />
        ))}
      </div>

      {/* Info de match e link */}
      <div style={styles.buildInfo}>
        <div>
          {currentBuild?.matchingItems && (
            <span style={styles.matchInfo}>
              <span style={styles.matchHighlight}>{currentBuild.matchingItems}</span> itens em comum
              {currentBuild.similarity && (
                <span> · {Math.round(currentBuild.similarity * 100)}%</span>
              )}
            </span>
          )}
          {player && (
            <span style={styles.playerName}> · por {player}</span>
          )}
        </div>
        
        {sourceUrl && (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              ...styles.buildLink,
              ...(isHoveringLink ? styles.buildLinkHover : {})
            }}
            onMouseEnter={() => setIsHoveringLink(true)}
            onMouseLeave={() => setIsHoveringLink(false)}
          >
            🔗 Ver no site
          </a>
        )}
      </div>

      <div style={styles.slideshowControls}>
        <button
          style={{
            ...styles.navButton,
            ...(canGoPrev ? {} : styles.navButtonDisabled),
            ...(isHoveringPrev && canGoPrev ? styles.navButtonHover : {})
          }}
          onClick={handlePrev}
          disabled={!canGoPrev}
          onMouseEnter={() => setIsHoveringPrev(true)}
          onMouseLeave={() => setIsHoveringPrev(false)}
        >
          ◀
        </button>
        
        <span style={styles.slideCounter}>
          {currentIndex + 1} / {builds.length}
        </span>
        
        <button
          style={{
            ...styles.navButton,
            ...(canGoNext ? {} : styles.navButtonDisabled),
            ...(isHoveringNext && canGoNext ? styles.navButtonHover : {})
          }}
          onClick={handleNext}
          disabled={!canGoNext}
          onMouseEnter={() => setIsHoveringNext(true)}
          onMouseLeave={() => setIsHoveringNext(false)}
        >
          ▶
        </button>
      </div>
    </div>
  );
}

// Componente de item sugerido (2x maior)
function SuggestedItem({ name, percentage, itemsMap }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  const normalizedName = name?.toLowerCase().trim();
  const itemData = itemsMap[normalizedName];
  const imageUrl = itemData?.imageUrl || itemData?.imageData;
  
  return (
    <div 
      style={{ 
        ...styles.suggestedItem,
        ...(isHovered ? styles.suggestedItemHover : {})
      }}
      onMouseEnter={() => { setShowTooltip(true); setIsHovered(true); }}
      onMouseLeave={() => { setShowTooltip(false); setIsHovered(false); }}
    >
      {showTooltip && (
        <div style={styles.tooltip}>
          <div style={styles.tooltipName}>{itemData?.name || name}</div>
          {itemData?.type && <div style={styles.tooltipType}>{itemData.type}</div>}
          {itemData?.description && (
            <div style={styles.tooltipDesc}>{itemData.description}</div>
          )}
          {percentage && (
            <div style={styles.tooltipStats}>
              Usado em {percentage}% das builds do herói
            </div>
          )}
        </div>
      )}
      
      {imageUrl && !hasError ? (
        <img
          src={imageUrl}
          alt={name}
          style={styles.suggestedImage}
          onError={() => setHasError(true)}
          loading="lazy"
        />
      ) : (
        <div style={{ ...styles.suggestedImage, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg-tertiary)', fontSize: '1.5rem' }}>
          {name?.charAt(0)?.toUpperCase() || '?'}
        </div>
      )}
      <span style={styles.suggestedName}>{name}</span>
      {percentage && <span style={styles.suggestedPercent}>{percentage}%</span>}
    </div>
  );
}

// Componente de skill sugerida (2x maior)
function SuggestedSkill({ name, allItems }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  
  // Buscar skill no allItems (pode estar como type='skill' ou ter 'skill' no nome)
  const skillData = useMemo(() => {
    if (!allItems || !name) return null;
    const normalizedName = name.toLowerCase().trim();
    
    // Tentar encontrar por nome exato
    let found = allItems.find(item => 
      item.name?.toLowerCase().trim() === normalizedName
    );
    
    // Se não encontrar, tentar busca parcial
    if (!found) {
      found = allItems.find(item => 
        item.name?.toLowerCase().includes(normalizedName) ||
        normalizedName.includes(item.name?.toLowerCase() || '')
      );
    }
    
    return found;
  }, [name, allItems]);
  
  const imageUrl = skillData?.imageUrl || skillData?.imageData;
  
  return (
    <div 
      style={{ 
        ...styles.skillCard,
        ...(isHovered ? styles.suggestedItemHover : {})
      }}
      onMouseEnter={() => { setShowTooltip(true); setIsHovered(true); }}
      onMouseLeave={() => { setShowTooltip(false); setIsHovered(false); }}
    >
      {showTooltip && (
        <div style={styles.tooltip}>
          <div style={styles.tooltipName}>{skillData?.name || name}</div>
          <div style={styles.tooltipType}>Skill</div>
          {skillData?.description && (
            <div style={styles.tooltipDesc}>{skillData.description}</div>
          )}
        </div>
      )}
      
      {imageUrl && !hasError ? (
        <img
          src={imageUrl}
          alt={name}
          style={styles.skillImage}
          onError={() => setHasError(true)}
          loading="lazy"
        />
      ) : (
        <div style={styles.skillImageFallback}>
          {name?.charAt(0)?.toUpperCase() || '⚡'}
        </div>
      )}
      <span style={styles.skillName}>{name}</span>
    </div>
  );
}

function SmartSuggestions({ 
  selectedHero, 
  playerItems = [], 
  playerSkills = [],
  allItems = []
}) {
  const [communityBuilds, setCommunityBuilds] = useState([]);
  const [databaseItems, setDatabaseItems] = useState([]);
  const [selectedBuildType, setSelectedBuildType] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  console.log('[SMART-SUGGESTIONS] Renderizando v6.2 - Hero:', selectedHero, 'Items:', playerItems.length, 'AllItems:', allItems.length);

  // Criar mapa de itens para busca (UI)
  const itemsMap = useMemo(() => {
    const map = {};
    // Usar allItems passado como prop OU databaseItems carregados
    const items = allItems.length > 0 ? allItems : databaseItems;
    items.forEach(item => {
      if (item.name) {
        map[item.name.toLowerCase().trim()] = item;
      }
    });
    console.log('[SMART-SUGGESTIONS] ItemsMap criado com', Object.keys(map).length, 'itens');
    return map;
  }, [allItems, databaseItems]);

  // Carregar builds da comunidade E itens do banco
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Carregar builds
        const builds = await getCommunityBuilds();
        console.log('[SMART-SUGGESTIONS] Builds carregadas:', builds.length);
        setCommunityBuilds(builds);
        
        // Carregar itens do banco (se allItems não foi passado)
        if (allItems.length === 0) {
          try {
            const items = await getItems();
            console.log('[SMART-SUGGESTIONS] Itens do banco carregados:', items.length);
            setDatabaseItems(items);
          } catch (e) {
            console.warn('[SMART-SUGGESTIONS] Não foi possível carregar itens do banco:', e);
          }
        }
      } catch (error) {
        console.error('[SMART-SUGGESTIONS] Erro ao carregar dados:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [allItems.length]);

  // Array de itens para análise (preferir allItems, fallback para databaseItems)
  const itemsForAnalysis = useMemo(() => {
    return allItems.length > 0 ? allItems : databaseItems;
  }, [allItems, databaseItems]);

  // Filtrar builds do herói
  const heroBuilds = useMemo(() => {
    if (!selectedHero) return communityBuilds;
    const heroLower = selectedHero.toLowerCase();
    return communityBuilds.filter(b => b.hero === heroLower || b.hero === selectedHero);
  }, [communityBuilds, selectedHero]);

  // ========== ANÁLISE ESTATÍSTICA REAL v2.1 (COM DADOS RICOS) ==========
  
  // Analisar herói com estatísticas reais e dados ricos dos itens
  const heroFormula = useMemo(() => {
    if (heroBuilds.length < 3) return null;
    try {
      // AGORA USA itemsForAnalysis para cruzar com dados ricos!
      const formula = analyzeHero(heroBuilds, communityBuilds, itemsForAnalysis);
      console.log('[SMART-SUGGESTIONS] Fórmula do herói extraída:', {
        archetypes: formula?.archetypes?.length,
        topItems: formula?.topItems?.length,
        synergies: formula?.synergies?.length,
        sampleSize: formula?.sampleSize,
        dataQuality: formula?.dataQuality?.richDataPercent + '%'
      });
      return formula;
    } catch (error) {
      console.error('[SMART-SUGGESTIONS] Erro na análise do herói:', error);
      return null;
    }
  }, [heroBuilds, communityBuilds, itemsForAnalysis]);

  // Analisar board atual do jogador
  const currentBoardAnalysis = useMemo(() => {
    if (playerItems.length === 0 || !heroFormula) return null;
    try {
      const analysis = analyzeCurrentBoard(playerItems, heroFormula, itemsForAnalysis);
      console.log('[SMART-SUGGESTIONS] Análise do board atual:', {
        archetype: analysis?.archetype,
        archetypeMatch: analysis?.archetypeMatch,
        aceCard: analysis?.aceCard?.name,
        enablers: analysis?.enablers?.length,
        synergies: analysis?.synergies?.length
      });
      return analysis;
    } catch (error) {
      console.error('[SMART-SUGGESTIONS] Erro na análise do board:', error);
      return null;
    }
  }, [playerItems, heroFormula, itemsForAnalysis]);

  // Gerar recomendações inteligentes baseadas nos dados reais
  const smartRecommendations = useMemo(() => {
    if (!heroFormula) return null;
    try {
      const recommendations = generateRecommendations(playerItems, heroFormula, itemsForAnalysis);
      console.log('[SMART-SUGGESTIONS] Recomendações geradas:', {
        items: recommendations.items?.length,
        matchedArchetype: recommendations.matchedArchetype?.name,
        archetypeMatch: recommendations.archetypeMatch
      });
      return recommendations;
    } catch (error) {
      console.error('[SMART-SUGGESTIONS] Erro nas recomendações:', error);
      return null;
    }
  }, [playerItems, heroFormula, itemsForAnalysis]);

  // ========== FIM: Análise Estatística Real ==========

  // Análise de builds (sistema antigo - mantido para compatibilidade)
  const analysis = useMemo(() => {
    if (heroBuilds.length === 0) return null;
    return analyzeBuilds(heroBuilds);
  }, [heroBuilds]);

  // Top itens do herói
  const topItems = useMemo(() => {
    if (!analysis || !selectedHero) return [];
    return analysis.byHero[selectedHero]?.topItems?.slice(0, 6) || [];
  }, [analysis, selectedHero]);

  // Top tipos de build
  const topBuildTypes = useMemo(() => {
    if (!analysis || !selectedHero) return [];
    return analysis.byHero[selectedHero]?.topBuildTypes?.slice(0, 5) || [];
  }, [analysis, selectedHero]);

  // Builds similares
  const similarBuilds = useMemo(() => {
    if (playerItems.length === 0 || heroBuilds.length === 0) return [];
    const playerItemNames = playerItems.map(i => i.name || i);
    return findSimilarBuilds(playerItemNames, heroBuilds, { maxResults: 100, minMatchingItems: 1 });
  }, [playerItems, heroBuilds]);

  // Próximos itens sugeridos (sistema antigo)
  const nextItems = useMemo(() => {
    if (playerItems.length === 0 || heroBuilds.length === 0) return [];
    const playerItemNames = playerItems.map(i => i.name || i);
    return suggestNextItems(playerItemNames, heroBuilds, null, { maxSuggestions: 6 });
  }, [playerItems, heroBuilds]);

  // Skills sugeridas
  const suggestedSkills = useMemo(() => {
    if (!selectedHero) return [];
    const heroSkills = HERO_SKILLS[selectedHero] || [];
    if (selectedBuildType) {
      const typeKey = selectedBuildType.toLowerCase().replace(/[^a-z]/g, '');
      const typeSkills = BUILD_TYPE_SKILLS[typeKey] || [];
      return [...new Set([...typeSkills, ...heroSkills])].slice(0, 6);
    }
    return heroSkills.slice(0, 6);
  }, [selectedHero, selectedBuildType]);

  const playerSkillNames = useMemo(() => {
    return new Set(playerSkills.map(s => (s.name || s).toLowerCase()));
  }, [playerSkills]);

  const nextSkillsSuggested = useMemo(() => {
    return suggestedSkills.filter(skill => !playerSkillNames.has(skill.toLowerCase()));
  }, [suggestedSkills, playerSkillNames]);

  if (isLoading) {
    return (
      <div style={styles.container}>
        <div style={styles.emptyState}>Carregando sugestões...</div>
      </div>
    );
  }

  if (communityBuilds.length === 0) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <span style={styles.title}>💡 Sugestões</span>
        </div>
        <div style={styles.content}>
          <div style={styles.emptyState}>
            Importe builds da comunidade na aba <strong>Builds</strong> para ver sugestões
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.title}>💡 Sugestões Inteligentes</span>
        <span style={styles.badge}>{heroBuilds.length} builds</span>
      </div>

      <div style={styles.content}>
        {/* ========== FÓRMULA DE SUCESSO ========== */}
        {(currentBoardAnalysis || heroFormula) && (
          <FormulaDisplay 
            formula={heroFormula}
            currentAnalysis={currentBoardAnalysis?.formula}
            recommendations={smartRecommendations}
          />
        )}

        {/* Tipos de Build */}
        {topBuildTypes.length > 0 && (
          <div style={styles.section}>
            <div style={styles.sectionTitle}>🎯 Tipos de Build</div>
            <div style={styles.buildTypes}>
              {topBuildTypes.map(({ type, count }) => (
                <span
                  key={type}
                  style={{
                    ...styles.buildTypeTag,
                    ...(selectedBuildType === type ? styles.buildTypeTagActive : {})
                  }}
                  onClick={() => setSelectedBuildType(selectedBuildType === type ? null : type)}
                >
                  {type} ({count})
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ========== RECOMENDAÇÕES INTELIGENTES ========== */}
        {smartRecommendations?.items?.length > 0 && (
          <div style={styles.section}>
            <div style={styles.sectionTitle}>
              🎯 Recomendações ({smartRecommendations.items.length})
            </div>
            <div style={styles.suggestedGrid}>
              {smartRecommendations.items.map((item, idx) => (
                <div key={idx} style={styles.itemWithRole}>
                  <span style={{
                    ...styles.roleBadge,
                    ...(item.role === 'Ace Card' ? styles.roleAce : 
                        item.role === 'Enabler' ? styles.roleEnabler : styles.roleSupporter)
                  }}>
                    {item.role}
                  </span>
                  <SuggestedItem 
                    name={item.name} 
                    percentage={parseInt(item.usage) || null}
                    itemsMap={itemsMap}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Builds Similares - Slideshow */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>
            🎮 Builds Similares {similarBuilds.length > 0 && `(${similarBuilds.length})`}
          </div>
          <BuildSlideshow 
            builds={similarBuilds} 
            itemsMap={itemsMap}
          />
        </div>

        {/* Top Itens */}
        {topItems.length > 0 && (
          <div style={styles.section}>
            <div style={styles.sectionTitle}>⭐ Itens Populares</div>
            <div style={styles.suggestedGrid}>
              {topItems.map(({ item, count, percentage }) => (
                <SuggestedItem 
                  key={item} 
                  name={item} 
                  percentage={percentage}
                  itemsMap={itemsMap}
                />
              ))}
            </div>
          </div>
        )}

        {/* Próximos Itens */}
        {nextItems.length > 0 && (
          <div style={styles.section}>
            <div style={styles.sectionTitle}>🔮 Próximos Itens</div>
            <div style={styles.suggestedGrid}>
              {nextItems.map(({ item, percentage }) => (
                <SuggestedItem 
                  key={item} 
                  name={item} 
                  percentage={percentage}
                  itemsMap={itemsMap}
                />
              ))}
            </div>
          </div>
        )}

        {/* Skills Sugeridas */}
        {nextSkillsSuggested.length > 0 && (
          <div style={styles.section}>
            <div style={styles.sectionTitle}>⚡ Skills Recomendadas</div>
            <div style={styles.skillsGrid}>
              {nextSkillsSuggested.map(skill => (
                <SuggestedSkill 
                  key={skill} 
                  name={skill}
                  allItems={allItems}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SmartSuggestions;
