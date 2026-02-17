/**
 * Componente SyncButton
 * Botão para sincronizar dados com APIs externas
 */

import React, { useState } from 'react';

const styles = {
  container: {
    position: 'relative'
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 16px',
    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    border: 'none',
    borderRadius: '8px',
    color: 'white',
    fontFamily: 'var(--font-sans)',
    fontSize: '0.9rem',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 8px rgba(99, 102, 241, 0.3)'
  },
  buttonHover: {
    transform: 'translateY(-1px)',
    boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)'
  },
  buttonDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed',
    transform: 'none'
  },
  buttonSyncing: {
    background: 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)',
    boxShadow: '0 2px 8px rgba(245, 158, 11, 0.3)'
  },
  icon: {
    fontSize: '1.1rem',
    transition: 'transform 0.3s ease'
  },
  iconSpinning: {
    animation: 'spin 1s linear infinite'
  },
  dropdown: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    right: 0,
    minWidth: '280px',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: '12px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
    zIndex: 100,
    overflow: 'hidden'
  },
  dropdownHeader: {
    padding: '16px',
    borderBottom: '1px solid var(--color-border)',
    background: 'var(--color-bg-tertiary)'
  },
  dropdownTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '1rem',
    color: 'var(--color-text-primary)',
    margin: 0
  },
  dropdownSubtitle: {
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
    marginTop: '4px'
  },
  dropdownBody: {
    padding: '12px'
  },
  syncOption: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px',
    background: 'var(--color-bg-primary)',
    borderRadius: '8px',
    marginBottom: '8px',
    cursor: 'pointer',
    transition: 'background 0.2s ease'
  },
  syncOptionHover: {
    background: 'var(--color-bg-tertiary)'
  },
  syncOptionInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  syncOptionIcon: {
    fontSize: '1.2rem'
  },
  syncOptionText: {
    display: 'flex',
    flexDirection: 'column'
  },
  syncOptionName: {
    fontSize: '0.9rem',
    color: 'var(--color-text-primary)',
    fontWeight: '500'
  },
  syncOptionDesc: {
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)'
  },
  syncOptionStatus: {
    fontSize: '0.75rem',
    padding: '4px 8px',
    borderRadius: '4px',
    fontWeight: '500'
  },
  statusSynced: {
    background: 'rgba(34, 197, 94, 0.1)',
    color: '#22c55e'
  },
  statusOutdated: {
    background: 'rgba(245, 158, 11, 0.1)',
    color: '#f59e0b'
  },
  statusNever: {
    background: 'rgba(239, 68, 68, 0.1)',
    color: '#ef4444'
  },
  progressContainer: {
    padding: '16px',
    borderTop: '1px solid var(--color-border)'
  },
  progressBar: {
    height: '4px',
    background: 'var(--color-bg-tertiary)',
    borderRadius: '2px',
    overflow: 'hidden',
    marginBottom: '8px'
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #6366f1 0%, #8b5cf6 100%)',
    transition: 'width 0.3s ease'
  },
  progressText: {
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
    textAlign: 'center'
  },
  syncAllButton: {
    width: '100%',
    padding: '12px',
    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    border: 'none',
    borderRadius: '8px',
    color: 'white',
    fontWeight: '500',
    cursor: 'pointer',
    marginTop: '8px',
    transition: 'opacity 0.2s ease'
  },
  lastSyncInfo: {
    padding: '12px 16px',
    borderTop: '1px solid var(--color-border)',
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    textAlign: 'center'
  }
};

// CSS para animação de spin
const spinKeyframes = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;

function SyncButton({ 
  onSync, 
  onSyncItems, 
  onSyncBuilds, 
  isSyncing, 
  syncProgress,
  lastSync,
  stats 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredOption, setHoveredOption] = useState(null);
  
  console.log('[SyncButton] Renderizando - isSyncing:', isSyncing, 'isOpen:', isOpen);
  
  const formatLastSync = (timestamp) => {
    if (!timestamp) return 'Nunca';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Agora mesmo';
    if (diffMins < 60) return `${diffMins} min atrás`;
    if (diffHours < 24) return `${diffHours}h atrás`;
    if (diffDays < 7) return `${diffDays} dias atrás`;
    
    return date.toLocaleDateString('pt-BR');
  };
  
  const getSyncStatus = (lastSyncTime) => {
    if (!lastSyncTime) return { status: 'never', label: 'Nunca' };
    
    const diffMs = Date.now() - new Date(lastSyncTime).getTime();
    const diffHours = diffMs / 3600000;
    
    if (diffHours < 1) return { status: 'synced', label: 'Atualizado' };
    if (diffHours < 24) return { status: 'synced', label: formatLastSync(lastSyncTime) };
    return { status: 'outdated', label: 'Desatualizado' };
  };
  
  const getProgressPercentage = () => {
    if (!syncProgress) return 0;
    
    const steps = ['heroes', 'items', 'builds', 'complete'];
    const currentIndex = steps.indexOf(syncProgress.step);
    
    if (syncProgress.status === 'syncing') {
      return Math.min(((currentIndex + 0.5) / 3) * 100, 95);
    }
    
    return currentIndex === 3 ? 100 : (currentIndex / 3) * 100;
  };
  
  const getProgressMessage = () => {
    if (!syncProgress) return '';
    
    const messages = {
      heroes: 'Sincronizando heróis...',
      items: 'Sincronizando itens...',
      builds: 'Sincronizando builds...',
      complete: syncProgress.status === 'success' ? 'Concluído!' : 'Erro na sincronização'
    };
    
    return messages[syncProgress.step] || 'Preparando...';
  };
  
  const handleSyncAll = async () => {
    console.log('[SyncButton] Iniciando sync completo');
    await onSync();
  };
  
  const handleSyncItems = async () => {
    console.log('[SyncButton] Sincronizando apenas itens');
    await onSyncItems();
  };
  
  const handleSyncBuilds = async () => {
    console.log('[SyncButton] Sincronizando apenas builds');
    await onSyncBuilds();
  };
  
  const itemsStatus = getSyncStatus(lastSync?.items);
  const buildsStatus = getSyncStatus(lastSync?.builds);
  
  return (
    <div style={styles.container}>
      {/* Injeta CSS de animação */}
      <style>{spinKeyframes}</style>
      
      {/* Botão principal */}
      <button
        style={{
          ...styles.button,
          ...(isSyncing ? styles.buttonSyncing : {}),
          ...(isSyncing ? styles.buttonDisabled : {})
        }}
        onClick={() => !isSyncing && setIsOpen(!isOpen)}
        disabled={isSyncing}
      >
        <span 
          style={{
            ...styles.icon,
            ...(isSyncing ? { animation: 'spin 1s linear infinite' } : {})
          }}
        >
          {isSyncing ? '⟳' : '🔄'}
        </span>
        <span>{isSyncing ? 'Sincronizando...' : 'Atualizar Dados'}</span>
      </button>
      
      {/* Dropdown */}
      {isOpen && !isSyncing && (
        <div style={styles.dropdown}>
          <div style={styles.dropdownHeader}>
            <h3 style={styles.dropdownTitle}>Sincronização</h3>
            <p style={styles.dropdownSubtitle}>
              Atualize os dados de itens e builds
            </p>
          </div>
          
          <div style={styles.dropdownBody}>
            {/* Opção: Itens */}
            <div 
              style={{
                ...styles.syncOption,
                ...(hoveredOption === 'items' ? styles.syncOptionHover : {})
              }}
              onMouseEnter={() => setHoveredOption('items')}
              onMouseLeave={() => setHoveredOption(null)}
              onClick={handleSyncItems}
            >
              <div style={styles.syncOptionInfo}>
                <span style={styles.syncOptionIcon}>📦</span>
                <div style={styles.syncOptionText}>
                  <span style={styles.syncOptionName}>Itens</span>
                  <span style={styles.syncOptionDesc}>
                    {stats?.items || 0} itens no banco
                  </span>
                </div>
              </div>
              <span style={{
                ...styles.syncOptionStatus,
                ...(itemsStatus.status === 'synced' ? styles.statusSynced : 
                    itemsStatus.status === 'outdated' ? styles.statusOutdated : 
                    styles.statusNever)
              }}>
                {itemsStatus.label}
              </span>
            </div>
            
            {/* Opção: Builds */}
            <div 
              style={{
                ...styles.syncOption,
                ...(hoveredOption === 'builds' ? styles.syncOptionHover : {})
              }}
              onMouseEnter={() => setHoveredOption('builds')}
              onMouseLeave={() => setHoveredOption(null)}
              onClick={handleSyncBuilds}
            >
              <div style={styles.syncOptionInfo}>
                <span style={styles.syncOptionIcon}>📋</span>
                <div style={styles.syncOptionText}>
                  <span style={styles.syncOptionName}>Builds</span>
                  <span style={styles.syncOptionDesc}>
                    {stats?.builds || 0} builds no banco
                  </span>
                </div>
              </div>
              <span style={{
                ...styles.syncOptionStatus,
                ...(buildsStatus.status === 'synced' ? styles.statusSynced : 
                    buildsStatus.status === 'outdated' ? styles.statusOutdated : 
                    styles.statusNever)
              }}>
                {buildsStatus.label}
              </span>
            </div>
            
            {/* Botão Sincronizar Tudo */}
            <button 
              style={styles.syncAllButton}
              onClick={handleSyncAll}
            >
              ⚡ Sincronizar Tudo
            </button>
          </div>
          
          {/* Info de última sincronização */}
          <div style={styles.lastSyncInfo}>
            Dados atualizados de howbazaar.gg, bazaar-builds.net e mobalytics.gg
          </div>
        </div>
      )}
      
      {/* Progress durante sync */}
      {isSyncing && syncProgress && (
        <div style={styles.dropdown}>
          <div style={styles.progressContainer}>
            <div style={styles.progressBar}>
              <div 
                style={{
                  ...styles.progressFill,
                  width: `${getProgressPercentage()}%`
                }}
              />
            </div>
            <p style={styles.progressText}>{getProgressMessage()}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default SyncButton;
