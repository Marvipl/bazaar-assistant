/**
 * ManualMode.jsx - Modo Manual do Bazaar Assistant
 * Layout em 2 colunas: Esquerda (meus dados) / Direita (sugestões)
 * @version 5.0.0 - Layout 2 colunas iguais
 */

import React, { useState, useCallback, useEffect } from 'react';
import HeroSection from './HeroSection';
import BoardSection from './BoardSection';
import SkillsSection from './SkillsSection';
import BankSection from './BankSection';
import BuildRecommendation from './BuildRecommendation';
import SmartSuggestions from '../assistant/SmartSuggestions';

console.log('[MANUAL-MODE] Componente carregado v5.0.0');

const styles = {
  container: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 'var(--space-lg)',
    maxWidth: '2200px',
    margin: '0 auto',
    padding: 'var(--space-sm)'
  },
  column: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0
  },
  columnHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-md)',
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)'
  },
  columnTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.9rem',
    fontWeight: 700,
    color: 'var(--color-text-primary)'
  },
  columnIcon: {
    fontSize: '1.2rem'
  },
  badge: {
    marginLeft: 'auto',
    padding: '2px 8px',
    background: 'rgba(34, 197, 94, 0.1)',
    color: '#22c55e',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.7rem',
    fontWeight: 600
  },
  helpTip: {
    padding: 'var(--space-sm) var(--space-md)',
    background: 'rgba(59, 130, 246, 0.1)',
    border: '1px solid rgba(59, 130, 246, 0.3)',
    borderRadius: 'var(--radius-md)',
    marginBottom: 'var(--space-md)',
    fontSize: '0.75rem',
    color: '#60a5fa',
    lineHeight: 1.4
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: 'var(--space-md)'
  },
  loadingSpinner: {
    width: '40px',
    height: '40px',
    border: '3px solid var(--color-border)',
    borderTopColor: 'var(--color-accent)',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  },
  loadingText: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem',
    color: 'var(--color-text-muted)'
  },
  retryButton: {
    marginTop: 'var(--space-md)',
    padding: 'var(--space-sm) var(--space-lg)',
    background: 'var(--color-accent)',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    color: 'white',
    cursor: 'pointer',
    fontFamily: 'var(--font-display)',
    fontSize: '0.9rem',
    fontWeight: 600
  },
  // Seção para visão geral compacta
  quickStats: {
    display: 'flex',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-md)',
    padding: 'var(--space-sm)',
    background: 'var(--color-bg-card)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--color-border)'
  },
  quickStat: {
    flex: 1,
    textAlign: 'center',
    padding: 'var(--space-xs)'
  },
  quickStatValue: {
    fontFamily: 'var(--font-mono)',
    fontSize: '1.2rem',
    fontWeight: 700,
    color: 'var(--color-accent-gold)'
  },
  quickStatLabel: {
    fontSize: '0.6rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase'
  }
};

function ManualMode({ 
  items: propsItems = [], 
  heroes: propsHeroes = [], 
  loading: propsLoading = false 
}) {
  const [selectedHero, setSelectedHero] = useState(null);
  const [board, setBoard] = useState([]);
  const [skills, setSkills] = useState([]);
  const [bank, setBank] = useState([]);
  const [dataReady, setDataReady] = useState(false);
  const [waitingForData, setWaitingForData] = useState(true);

  console.log('[MANUAL-MODE] Renderizando - Items:', propsItems.length, '- Heroes:', propsHeroes.length);

  // Aguardar dados carregarem
  useEffect(() => {
    if (propsItems.length > 0 && !propsLoading) {
      console.log('[MANUAL-MODE] Dados prontos!');
      setDataReady(true);
      setWaitingForData(false);
    } else if (!propsLoading) {
      const timeout = setTimeout(() => {
        console.log('[MANUAL-MODE] Timeout - continuando sem dados');
        setWaitingForData(false);
      }, 5000);
      return () => clearTimeout(timeout);
    }
  }, [propsItems, propsLoading]);

  const handleHeroSelect = useCallback((heroId) => {
    console.log('[MANUAL-MODE] Herói selecionado:', heroId);
    setSelectedHero(heroId);
    setBoard([]);
    setSkills([]);
    setBank([]);
  }, []);

  const handleBoardChange = useCallback((newBoard) => {
    console.log('[MANUAL-MODE] Board atualizado:', newBoard.length, 'itens');
    setBoard(newBoard);
  }, []);

  const handleSkillsChange = useCallback((newSkills) => {
    console.log('[MANUAL-MODE] Skills atualizadas:', newSkills.length);
    setSkills(newSkills);
  }, []);

  const handleBankChange = useCallback((newBank) => {
    console.log('[MANUAL-MODE] Banco atualizado:', newBank.length, 'itens');
    setBank(newBank);
  }, []);

  // Loading state
  if (waitingForData || propsLoading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.loadingSpinner} />
        <div style={styles.loadingText}>Carregando dados do jogo...</div>
      </div>
    );
  }

  // Erro de dados
  if (!dataReady && propsItems.length === 0) {
    return (
      <div style={styles.loadingContainer}>
        <div style={{ fontSize: '3rem' }}>⚠️</div>
        <div style={styles.loadingText}>Não foi possível carregar os dados do jogo.</div>
        <button style={styles.retryButton} onClick={() => window.location.reload()}>
          Tentar novamente
        </button>
      </div>
    );
  }

  // Filtrar dados
  const searchableItems = propsItems.filter(item => 
    item.type && !['merchant', 'monster', 'encounter', 'skill'].includes(item.type.toLowerCase())
  );
  
  const skillsFromDB = propsItems.filter(item => 
    item.type && item.type.toLowerCase() === 'skill'
  );
  
  const heroesData = propsHeroes.length > 0 ? propsHeroes : propsItems.filter(item =>
    item.type && item.type.toLowerCase() === 'hero'
  );

  return (
    <div style={styles.container}>
      {/* COLUNA ESQUERDA - Meus Dados */}
      <div style={styles.column}>
        <div style={styles.columnHeader}>
          <span style={styles.columnIcon}>🎮</span>
          <span style={styles.columnTitle}>Minha Partida</span>
          <span style={styles.badge}>{searchableItems.length} itens</span>
        </div>

        {/* Tip inicial */}
        {!selectedHero && (
          <div style={styles.helpTip}>
            💡 Selecione seu herói → adicione itens ao board → configure skills → veja sugestões
          </div>
        )}

        {/* Quick Stats */}
        <div style={styles.quickStats}>
          <div style={styles.quickStat}>
            <div style={styles.quickStatValue}>{selectedHero ? '✓' : '—'}</div>
            <div style={styles.quickStatLabel}>Herói</div>
          </div>
          <div style={styles.quickStat}>
            <div style={styles.quickStatValue}>{board.length}</div>
            <div style={styles.quickStatLabel}>Board</div>
          </div>
          <div style={styles.quickStat}>
            <div style={styles.quickStatValue}>{skills.length}</div>
            <div style={styles.quickStatLabel}>Skills</div>
          </div>
          <div style={styles.quickStat}>
            <div style={styles.quickStatValue}>{bank.length}</div>
            <div style={styles.quickStatLabel}>Banco</div>
          </div>
        </div>

        {/* Seleção de Herói */}
        <HeroSection
          selectedHeroId={selectedHero}
          onHeroSelect={handleHeroSelect}
          heroes={heroesData}
          allItems={propsItems}
        />

        {/* Board - Visual estilo jogo */}
        <BoardSection
          items={searchableItems}
          skills={skills}
          selectedHero={selectedHero}
          onBoardChange={handleBoardChange}
        />

        {/* Skills */}
        <SkillsSection
          selectedHero={selectedHero}
          onSkillsChange={handleSkillsChange}
          skillsDatabase={skillsFromDB}
          allItems={propsItems}
        />

        {/* Banco */}
        <BankSection
          items={searchableItems}
          selectedHero={selectedHero}
          onBankChange={handleBankChange}
        />
      </div>

      {/* COLUNA DIREITA - Sugestões */}
      <div style={styles.column}>
        <div style={styles.columnHeader}>
          <span style={styles.columnIcon}>💡</span>
          <span style={styles.columnTitle}>Sugestões & Builds</span>
        </div>

        {/* Sugestões Inteligentes */}
        <SmartSuggestions
          selectedHero={selectedHero}
          playerItems={board}
          playerSkills={skills}
          allItems={searchableItems}
        />

        {/* Recomendações de Build */}
        <BuildRecommendation
          board={board}
          skills={skills}
          bank={bank}
          selectedHero={selectedHero}
          items={searchableItems}
        />
      </div>
    </div>
  );
}

export default ManualMode;
