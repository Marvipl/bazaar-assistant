import React from 'react';
import SyncButton from './SyncButton';

const styles = {
  header: {
    background: 'linear-gradient(180deg, rgba(17, 24, 39, 0.98) 0%, rgba(10, 14, 23, 0.95) 100%)',
    borderBottom: '1px solid var(--color-border)',
    padding: 'var(--space-md) var(--space-xl)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    backdropFilter: 'blur(10px)'
  },
  container: {
    maxWidth: '1600px',
    margin: '0 auto',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 'var(--space-lg)'
  },
  logoSection: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)'
  },
  logo: {
    fontSize: '2rem'
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.5rem',
    fontWeight: 800,
    background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 50%, #f97316 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    letterSpacing: '0.1em',
    textTransform: 'uppercase'
  },
  subtitle: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    letterSpacing: '0.2em',
    textTransform: 'uppercase',
    marginTop: '2px'
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)'
  },
  navLink: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem',
    fontWeight: 600,
    color: 'var(--color-text-secondary)',
    padding: 'var(--space-sm) var(--space-md)',
    borderRadius: 'var(--radius-md)',
    background: 'transparent',
    border: '1px solid transparent',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  navLinkActive: {
    color: 'var(--color-accent-gold)',
    background: 'rgba(245, 158, 11, 0.1)',
    borderColor: 'rgba(245, 158, 11, 0.3)'
  },
  statusIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    padding: 'var(--space-sm) var(--space-md)',
    background: 'rgba(16, 185, 129, 0.1)',
    border: '1px solid rgba(16, 185, 129, 0.3)',
    borderRadius: 'var(--radius-md)'
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: '#10b981',
    boxShadow: '0 0 10px rgba(16, 185, 129, 0.5)',
    animation: 'pulse-glow 2s infinite'
  },
  statusText: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    color: '#10b981',
    textTransform: 'uppercase',
    letterSpacing: '0.1em'
  },
  version: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
    padding: 'var(--space-xs) var(--space-sm)',
    background: 'var(--color-bg-tertiary)',
    borderRadius: 'var(--radius-sm)'
  }
};

function Header({ 
  activeTab, 
  onTabChange, 
  isCapturing,
  onSync,
  onSyncItems,
  onSyncBuilds,
  isSyncing,
  syncProgress,
  lastSync,
  stats
}) {
  console.log('[HEADER] Renderizando - Tab ativa:', activeTab, '- Capturando:', isCapturing, '- Syncing:', isSyncing);
  
  const tabs = [
    { id: 'assistant', label: 'Assistente' },
    { id: 'builds', label: 'Builds' },
    { id: 'wiki', label: 'Wiki' },
    { id: 'analytics', label: 'Analytics' }
  ];

  return (
    <header style={styles.header}>
      <div style={styles.container}>
        <div style={styles.logoSection}>
          <span style={styles.logo}>🎰</span>
          <div>
            <h1 style={styles.title}>Bazaar Assistant</h1>
            <p style={styles.subtitle}>Otimize suas 10 vitórias</p>
          </div>
        </div>

        <nav style={styles.nav}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              style={{
                ...styles.navLink,
                ...(activeTab === tab.id ? styles.navLinkActive : {})
              }}
              onClick={() => {
                console.log('[HEADER] Mudando para tab:', tab.id);
                onTabChange(tab.id);
              }}
              onMouseEnter={(e) => {
                if (activeTab !== tab.id) {
                  e.target.style.color = 'var(--color-text-primary)';
                  e.target.style.background = 'rgba(255, 255, 255, 0.05)';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== tab.id) {
                  e.target.style.color = 'var(--color-text-secondary)';
                  e.target.style.background = 'transparent';
                }
              }}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
          <SyncButton
            onSync={onSync}
            onSyncItems={onSyncItems}
            onSyncBuilds={onSyncBuilds}
            isSyncing={isSyncing}
            syncProgress={syncProgress}
            lastSync={lastSync}
            stats={stats}
          />
          
          {isCapturing && (
            <div style={styles.statusIndicator}>
              <div style={styles.statusDot} />
              <span style={styles.statusText}>Monitorando</span>
            </div>
          )}
          <span style={styles.version}>v2.0.0</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
