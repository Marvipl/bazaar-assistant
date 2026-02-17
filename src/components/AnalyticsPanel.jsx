/**
 * Componente AnalyticsPanel
 * Dashboard de analytics com métricas de performance
 */

import React, { useMemo, useState } from 'react';

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-lg)'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 'var(--space-md)'
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.5rem',
    color: 'var(--color-text-primary)',
    margin: 0
  },
  subtitle: {
    color: 'var(--color-text-muted)',
    fontSize: '0.9rem',
    marginTop: '4px'
  },
  filters: {
    display: 'flex',
    gap: 'var(--space-sm)'
  },
  filterButton: {
    padding: '8px 16px',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: '8px',
    color: 'var(--color-text-secondary)',
    fontSize: '0.85rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  filterButtonActive: {
    background: 'var(--color-accent)',
    borderColor: 'var(--color-accent)',
    color: 'white'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: 'var(--space-md)'
  },
  statCard: {
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: '12px',
    padding: 'var(--space-lg)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-sm)'
  },
  statIcon: {
    fontSize: '2rem',
    marginBottom: 'var(--space-sm)'
  },
  statValue: {
    fontFamily: 'var(--font-display)',
    fontSize: '2rem',
    color: 'var(--color-text-primary)',
    lineHeight: 1
  },
  statLabel: {
    color: 'var(--color-text-muted)',
    fontSize: '0.85rem'
  },
  statTrend: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '0.8rem',
    marginTop: 'var(--space-xs)'
  },
  trendUp: {
    color: '#22c55e'
  },
  trendDown: {
    color: '#ef4444'
  },
  trendNeutral: {
    color: 'var(--color-text-muted)'
  },
  chartsSection: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: 'var(--space-lg)'
  },
  chartCard: {
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: '12px',
    padding: 'var(--space-lg)',
    minHeight: '300px'
  },
  chartTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.1rem',
    color: 'var(--color-text-primary)',
    marginBottom: 'var(--space-md)'
  },
  barChart: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginTop: 'var(--space-md)'
  },
  barRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  barLabel: {
    width: '100px',
    fontSize: '0.85rem',
    color: 'var(--color-text-secondary)',
    textAlign: 'right'
  },
  barContainer: {
    flex: 1,
    height: '24px',
    background: 'var(--color-bg-tertiary)',
    borderRadius: '4px',
    overflow: 'hidden',
    position: 'relative'
  },
  barFill: {
    height: '100%',
    borderRadius: '4px',
    transition: 'width 0.5s ease'
  },
  barValue: {
    position: 'absolute',
    right: '8px',
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: '0.75rem',
    color: 'var(--color-text-primary)',
    fontWeight: '500'
  },
  recentRuns: {
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: '12px',
    overflow: 'hidden'
  },
  runHeader: {
    padding: 'var(--space-md) var(--space-lg)',
    borderBottom: '1px solid var(--color-border)',
    background: 'var(--color-bg-tertiary)'
  },
  runTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.1rem',
    color: 'var(--color-text-primary)',
    margin: 0
  },
  runList: {
    maxHeight: '400px',
    overflowY: 'auto'
  },
  runItem: {
    display: 'flex',
    alignItems: 'center',
    padding: 'var(--space-md) var(--space-lg)',
    borderBottom: '1px solid var(--color-border)',
    gap: 'var(--space-md)',
    transition: 'background 0.2s ease'
  },
  runItemHover: {
    background: 'var(--color-bg-tertiary)'
  },
  runIcon: {
    fontSize: '1.5rem'
  },
  runInfo: {
    flex: 1
  },
  runBuild: {
    fontSize: '0.95rem',
    color: 'var(--color-text-primary)',
    fontWeight: '500'
  },
  runHero: {
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)'
  },
  runResult: {
    textAlign: 'right'
  },
  runWins: {
    fontSize: '1.1rem',
    fontWeight: '600'
  },
  runWin: {
    color: '#22c55e'
  },
  runLoss: {
    color: '#ef4444'
  },
  runDate: {
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)'
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 'var(--space-xl)',
    textAlign: 'center',
    gap: 'var(--space-md)'
  },
  emptyIcon: {
    fontSize: '3rem',
    opacity: 0.5
  },
  emptyText: {
    color: 'var(--color-text-muted)',
    fontSize: '0.95rem',
    maxWidth: '300px'
  },
  insightCard: {
    background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%)',
    border: '1px solid rgba(99, 102, 241, 0.2)',
    borderRadius: '12px',
    padding: 'var(--space-lg)',
    marginBottom: 'var(--space-lg)'
  },
  insightTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    fontSize: '0.95rem',
    color: '#a78bfa',
    fontWeight: '500',
    marginBottom: 'var(--space-sm)'
  },
  insightText: {
    color: 'var(--color-text-secondary)',
    fontSize: '0.9rem',
    lineHeight: 1.6
  }
};

// Dados mockados para demonstração
const mockAnalytics = {
  totalRuns: 47,
  totalWins: 31,
  averageWins: 6.8,
  bestRun: 10,
  favoriteHero: 'vanessa',
  favoriteBuild: 'Oni Mask Burn',
  recentTrend: 'up',
  trendValue: 12,
  heroStats: [
    { hero: 'Vanessa', winRate: 72, games: 18, color: '#e74c3c' },
    { hero: 'Dooley', winRate: 68, games: 12, color: '#3498db' },
    { hero: 'Jules', winRate: 65, games: 9, color: '#f39c12' },
    { hero: 'Mak', winRate: 58, games: 5, color: '#2ecc71' },
    { hero: 'Stelle', winRate: 55, games: 3, color: '#1abc9c' }
  ],
  buildStats: [
    { build: 'Oni Mask Burn', hero: 'Vanessa', winRate: 75, games: 12 },
    { build: 'Landscraper Shield', hero: 'Dooley', winRate: 70, games: 8 },
    { build: 'Giant Lollipop', hero: 'Jules', winRate: 67, games: 6 },
    { build: 'Primordial Burst', hero: 'Vanessa', winRate: 64, games: 5 },
    { build: 'Magnus Slow', hero: 'Mak', winRate: 60, games: 4 }
  ],
  recentRuns: [
    { id: 1, build: 'Oni Mask Burn', hero: 'Vanessa', wins: 10, result: 'win', date: '2024-01-15' },
    { id: 2, build: 'Landscraper Shield', hero: 'Dooley', wins: 8, result: 'win', date: '2024-01-15' },
    { id: 3, build: 'Giant Lollipop', hero: 'Jules', wins: 6, result: 'loss', date: '2024-01-14' },
    { id: 4, build: 'Critical Core', hero: 'Dooley', wins: 9, result: 'win', date: '2024-01-14' },
    { id: 5, build: 'Primordial Burst', hero: 'Vanessa', wins: 7, result: 'win', date: '2024-01-13' },
    { id: 6, build: 'Freeze Control', hero: 'Jules', wins: 4, result: 'loss', date: '2024-01-13' },
    { id: 7, build: 'Magnus Slow', hero: 'Mak', wins: 5, result: 'loss', date: '2024-01-12' }
  ]
};

function AnalyticsPanel({ analytics = [], heroes = [], builds = [] }) {
  const [timeFilter, setTimeFilter] = useState('all');
  const [hoveredRun, setHoveredRun] = useState(null);
  
  console.log('[AnalyticsPanel] Renderizando com', analytics.length, 'entradas');
  
  // Usa dados mockados se não houver analytics reais
  const data = useMemo(() => {
    if (analytics.length === 0) {
      console.log('[AnalyticsPanel] Usando dados mockados');
      return mockAnalytics;
    }
    
    // Processa analytics reais
    const totalRuns = analytics.length;
    const wins = analytics.filter(a => a.result === 'win');
    const totalWins = wins.length;
    const averageWins = totalRuns > 0 
      ? analytics.reduce((sum, a) => sum + (a.wins || 0), 0) / totalRuns 
      : 0;
    const bestRun = Math.max(...analytics.map(a => a.wins || 0), 0);
    
    // Agrupa por herói
    const heroGroups = {};
    analytics.forEach(a => {
      if (!heroGroups[a.heroId]) {
        heroGroups[a.heroId] = { games: 0, wins: 0 };
      }
      heroGroups[a.heroId].games++;
      if (a.result === 'win') heroGroups[a.heroId].wins++;
    });
    
    const heroStats = Object.entries(heroGroups)
      .map(([heroId, stats]) => {
        const hero = heroes.find(h => h.id === heroId);
        return {
          hero: hero?.name || heroId,
          winRate: Math.round((stats.wins / stats.games) * 100),
          games: stats.games,
          color: hero?.color || '#888'
        };
      })
      .sort((a, b) => b.winRate - a.winRate);
    
    return {
      totalRuns,
      totalWins,
      averageWins: averageWins.toFixed(1),
      bestRun,
      heroStats,
      recentRuns: analytics.slice(-10).reverse()
    };
  }, [analytics, heroes]);
  
  const generateInsight = () => {
    if (data.heroStats.length === 0) return null;
    
    const bestHero = data.heroStats[0];
    const worstHero = data.heroStats[data.heroStats.length - 1];
    
    if (bestHero.winRate - worstHero.winRate > 20) {
      return `Você tem uma performance significativamente melhor com ${bestHero.hero} (${bestHero.winRate}% win rate) comparado a ${worstHero.hero} (${worstHero.winRate}%). Considere focar mais em ${bestHero.hero} para subir de rank.`;
    }
    
    if (data.averageWins >= 7) {
      return `Excelente performance! Sua média de ${data.averageWins} vitórias por run está acima da média. Continue com sua estratégia atual.`;
    }
    
    return `Dica: Tente diversificar menos e focar nos heróis que você tem melhor performance. ${bestHero.hero} parece ser sua melhor opção atualmente.`;
  };
  
  const insight = generateInsight();
  
  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>📊 Analytics Dashboard</h2>
          <p style={styles.subtitle}>Acompanhe sua performance e melhore suas decisões</p>
        </div>
        
        <div style={styles.filters}>
          {['all', '7d', '30d'].map(filter => (
            <button
              key={filter}
              style={{
                ...styles.filterButton,
                ...(timeFilter === filter ? styles.filterButtonActive : {})
              }}
              onClick={() => setTimeFilter(filter)}
            >
              {filter === 'all' ? 'Tudo' : filter === '7d' ? '7 dias' : '30 dias'}
            </button>
          ))}
        </div>
      </div>
      
      {/* Insight */}
      {insight && (
        <div style={styles.insightCard}>
          <div style={styles.insightTitle}>
            <span>💡</span>
            <span>Insight</span>
          </div>
          <p style={styles.insightText}>{insight}</p>
        </div>
      )}
      
      {/* Stats Grid */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <span style={styles.statIcon}>🎮</span>
          <span style={styles.statValue}>{data.totalRuns}</span>
          <span style={styles.statLabel}>Total de Runs</span>
        </div>
        
        <div style={styles.statCard}>
          <span style={styles.statIcon}>🏆</span>
          <span style={styles.statValue}>{data.totalWins}</span>
          <span style={styles.statLabel}>Vitórias (10 wins)</span>
          <div style={{
            ...styles.statTrend,
            ...(data.recentTrend === 'up' ? styles.trendUp : styles.trendDown)
          }}>
            <span>{data.recentTrend === 'up' ? '↑' : '↓'}</span>
            <span>{data.trendValue}% vs última semana</span>
          </div>
        </div>
        
        <div style={styles.statCard}>
          <span style={styles.statIcon}>📈</span>
          <span style={styles.statValue}>{data.averageWins}</span>
          <span style={styles.statLabel}>Média de Vitórias</span>
        </div>
        
        <div style={styles.statCard}>
          <span style={styles.statIcon}>⭐</span>
          <span style={styles.statValue}>{data.bestRun}</span>
          <span style={styles.statLabel}>Melhor Run</span>
        </div>
      </div>
      
      {/* Charts Section */}
      <div style={styles.chartsSection}>
        {/* Win Rate por Herói */}
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Win Rate por Herói</h3>
          <div style={styles.barChart}>
            {data.heroStats.map((stat, index) => (
              <div key={index} style={styles.barRow}>
                <span style={styles.barLabel}>{stat.hero}</span>
                <div style={styles.barContainer}>
                  <div 
                    style={{
                      ...styles.barFill,
                      width: `${stat.winRate}%`,
                      background: stat.color
                    }}
                  />
                  <span style={styles.barValue}>{stat.winRate}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Win Rate por Build */}
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Top Builds</h3>
          <div style={styles.barChart}>
            {(data.buildStats || mockAnalytics.buildStats).slice(0, 5).map((stat, index) => (
              <div key={index} style={styles.barRow}>
                <span style={styles.barLabel}>{stat.build.substring(0, 12)}...</span>
                <div style={styles.barContainer}>
                  <div 
                    style={{
                      ...styles.barFill,
                      width: `${stat.winRate}%`,
                      background: `hsl(${260 - index * 20}, 70%, 60%)`
                    }}
                  />
                  <span style={styles.barValue}>{stat.winRate}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Recent Runs */}
      <div style={styles.recentRuns}>
        <div style={styles.runHeader}>
          <h3 style={styles.runTitle}>Runs Recentes</h3>
        </div>
        
        <div style={styles.runList}>
          {(data.recentRuns || mockAnalytics.recentRuns).length === 0 ? (
            <div style={styles.emptyState}>
              <span style={styles.emptyIcon}>📊</span>
              <p style={styles.emptyText}>
                Nenhuma run registrada ainda. Comece a jogar com o assistente ativo para ver suas estatísticas aqui.
              </p>
            </div>
          ) : (
            (data.recentRuns || mockAnalytics.recentRuns).map((run, index) => (
              <div 
                key={run.id || index}
                style={{
                  ...styles.runItem,
                  ...(hoveredRun === index ? styles.runItemHover : {})
                }}
                onMouseEnter={() => setHoveredRun(index)}
                onMouseLeave={() => setHoveredRun(null)}
              >
                <span style={styles.runIcon}>
                  {run.result === 'win' ? '🏆' : '💀'}
                </span>
                <div style={styles.runInfo}>
                  <div style={styles.runBuild}>{run.build}</div>
                  <div style={styles.runHero}>{run.hero}</div>
                </div>
                <div style={styles.runResult}>
                  <div style={{
                    ...styles.runWins,
                    ...(run.result === 'win' ? styles.runWin : styles.runLoss)
                  }}>
                    {run.wins} vitórias
                  </div>
                  <div style={styles.runDate}>{run.date}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default AnalyticsPanel;
