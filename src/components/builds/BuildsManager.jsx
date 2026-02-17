/**
 * BuildsManager.jsx - Gerenciador de Builds da Comunidade
 * Interface para importar, visualizar e sincronizar builds do bazaar-builds.net
 * @version 1.0.0
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { importBuildsFromJSON, analyzeBuilds, findSimilarBuilds, suggestNextItems } from '../../services/buildScraper';

console.log('[BUILDS-MANAGER] Componente carregado v1.0.0');

// Store name no IndexedDB
const BUILDS_STORE = 'community_builds';
const BUILDS_META_KEY = 'builds_metadata';

const styles = {
  container: {
    padding: 'var(--space-lg)',
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    marginBottom: 'var(--space-lg)'
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 'var(--space-lg)'
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.2rem',
    fontWeight: 700,
    color: 'var(--color-text-primary)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)'
  },
  subtitle: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
    marginTop: 'var(--space-xs)'
  },
  statsRow: {
    display: 'flex',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-lg)',
    flexWrap: 'wrap'
  },
  statCard: {
    flex: '1 1 120px',
    padding: 'var(--space-md)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)',
    textAlign: 'center'
  },
  statValue: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.5rem',
    fontWeight: 700,
    color: 'var(--color-accent)'
  },
  statLabel: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    marginTop: '2px'
  },
  actions: {
    display: 'flex',
    gap: 'var(--space-sm)',
    flexWrap: 'wrap'
  },
  button: {
    padding: 'var(--space-sm) var(--space-md)',
    borderRadius: 'var(--radius-md)',
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-xs)',
    border: 'none'
  },
  primaryButton: {
    background: 'var(--gradient-purple)',
    color: 'white'
  },
  secondaryButton: {
    background: 'var(--color-bg-secondary)',
    color: 'var(--color-text-secondary)',
    border: '1px solid var(--color-border)'
  },
  dangerButton: {
    background: 'rgba(239, 68, 68, 0.1)',
    color: '#ef4444',
    border: '1px solid rgba(239, 68, 68, 0.3)'
  },
  disabledButton: {
    opacity: 0.5,
    cursor: 'not-allowed'
  },
  fileInput: {
    display: 'none'
  },
  dropZone: {
    padding: 'var(--space-xl)',
    border: '2px dashed var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    textAlign: 'center',
    marginBottom: 'var(--space-lg)',
    transition: 'all 0.2s ease',
    cursor: 'pointer'
  },
  dropZoneActive: {
    borderColor: 'var(--color-accent)',
    background: 'rgba(139, 92, 246, 0.05)'
  },
  dropZoneText: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem',
    color: 'var(--color-text-secondary)'
  },
  dropZoneIcon: {
    fontSize: '2rem',
    marginBottom: 'var(--space-sm)'
  },
  progress: {
    marginTop: 'var(--space-md)',
    padding: 'var(--space-md)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)'
  },
  progressBar: {
    height: '4px',
    background: 'var(--color-bg-tertiary)',
    borderRadius: '2px',
    overflow: 'hidden',
    marginBottom: 'var(--space-sm)'
  },
  progressFill: {
    height: '100%',
    background: 'var(--gradient-purple)',
    transition: 'width 0.3s ease'
  },
  progressText: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)'
  },
  lastSync: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    marginTop: 'var(--space-sm)'
  },
  heroBreakdown: {
    marginTop: 'var(--space-lg)'
  },
  heroGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
    gap: 'var(--space-sm)'
  },
  heroCard: {
    padding: 'var(--space-sm)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)',
    textAlign: 'center'
  },
  heroName: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)',
    textTransform: 'capitalize'
  },
  heroCount: {
    fontFamily: 'var(--font-mono)',
    fontSize: '1rem',
    fontWeight: 700,
    color: 'var(--color-accent-gold)'
  },
  errorMessage: {
    padding: 'var(--space-md)',
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    borderRadius: 'var(--radius-md)',
    color: '#ef4444',
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem',
    marginBottom: 'var(--space-md)'
  },
  successMessage: {
    padding: 'var(--space-md)',
    background: 'rgba(34, 197, 94, 0.1)',
    border: '1px solid rgba(34, 197, 94, 0.3)',
    borderRadius: 'var(--radius-md)',
    color: '#22c55e',
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem',
    marginBottom: 'var(--space-md)'
  },
  instructions: {
    padding: 'var(--space-md)',
    background: 'rgba(59, 130, 246, 0.1)',
    border: '1px solid rgba(59, 130, 246, 0.3)',
    borderRadius: 'var(--radius-md)',
    marginBottom: 'var(--space-lg)'
  },
  instructionsTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#60a5fa',
    marginBottom: 'var(--space-sm)'
  },
  instructionsList: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.8rem',
    color: 'var(--color-text-secondary)',
    lineHeight: 1.6,
    margin: 0,
    paddingLeft: 'var(--space-lg)'
  },
  codeBlock: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    background: 'var(--color-bg-primary)',
    padding: 'var(--space-sm)',
    borderRadius: 'var(--radius-sm)',
    marginTop: 'var(--space-xs)',
    overflowX: 'auto'
  }
};

// Helper para formatar data
function formatDate(dateStr) {
  if (!dateStr) return 'Nunca';
  const date = new Date(dateStr);
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// Helper para calcular tempo relativo
function timeAgo(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'hoje';
  if (diffDays === 1) return 'ontem';
  if (diffDays < 7) return `${diffDays} dias atrás`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} semanas atrás`;
  return `${Math.floor(diffDays / 30)} meses atrás`;
}

function BuildsManager({ onBuildsLoaded }) {
  // Estados
  const [builds, setBuilds] = useState([]);
  const [metadata, setMetadata] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, message: '' });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  
  const fileInputRef = useRef(null);

  // Carregar builds salvos no localStorage (ou IndexedDB)
  useEffect(() => {
    loadSavedBuilds();
  }, []);

  // Carregar builds salvos
  const loadSavedBuilds = useCallback(async () => {
    console.log('[BUILDS-MANAGER] Carregando builds salvos...');
    
    try {
      const savedData = localStorage.getItem('bazaar_community_builds');
      const savedMeta = localStorage.getItem('bazaar_builds_metadata');
      
      if (savedData) {
        const parsed = JSON.parse(savedData);
        setBuilds(parsed);
        console.log('[BUILDS-MANAGER] Builds carregados:', parsed.length);
        
        if (onBuildsLoaded) {
          onBuildsLoaded(parsed);
        }
      }
      
      if (savedMeta) {
        setMetadata(JSON.parse(savedMeta));
      }
    } catch (err) {
      console.error('[BUILDS-MANAGER] Erro ao carregar builds:', err);
    }
  }, [onBuildsLoaded]);

  // Salvar builds
  const saveBuilds = useCallback((newBuilds, newMeta) => {
    console.log('[BUILDS-MANAGER] Salvando', newBuilds.length, 'builds...');
    
    try {
      localStorage.setItem('bazaar_community_builds', JSON.stringify(newBuilds));
      localStorage.setItem('bazaar_builds_metadata', JSON.stringify(newMeta));
      
      setBuilds(newBuilds);
      setMetadata(newMeta);
      
      if (onBuildsLoaded) {
        onBuildsLoaded(newBuilds);
      }
      
      console.log('[BUILDS-MANAGER] Builds salvos com sucesso');
    } catch (err) {
      console.error('[BUILDS-MANAGER] Erro ao salvar:', err);
      setError('Erro ao salvar builds: ' + err.message);
    }
  }, [onBuildsLoaded]);

  // Importar arquivo JSON
  const handleFileSelect = useCallback(async (file) => {
    console.log('[BUILDS-MANAGER] Processando arquivo:', file.name);
    setError(null);
    setSuccess(null);
    setIsLoading(true);
    setProgress({ current: 0, total: 100, message: 'Lendo arquivo...' });
    
    try {
      const text = await file.text();
      setProgress({ current: 30, total: 100, message: 'Parseando JSON...' });
      
      const result = await importBuildsFromJSON(text);
      
      if (!result.success) {
        throw new Error(result.error);
      }
      
      setProgress({ current: 60, total: 100, message: 'Processando builds...' });
      
      // Merge com builds existentes (evitar duplicatas)
      const existingIds = new Set(builds.map(b => b.sourceId));
      const newBuilds = result.builds.filter(b => !existingIds.has(b.sourceId));
      const mergedBuilds = [...builds, ...newBuilds];
      
      setProgress({ current: 90, total: 100, message: 'Salvando...' });
      
      const newMeta = {
        lastImport: new Date().toISOString(),
        totalBuilds: mergedBuilds.length,
        newBuildsAdded: newBuilds.length,
        sourceFile: file.name,
        originalStats: result.stats
      };
      
      saveBuilds(mergedBuilds, newMeta);
      
      setProgress({ current: 100, total: 100, message: 'Concluído!' });
      setSuccess(`Importado com sucesso! ${newBuilds.length} novas builds adicionadas (${result.stats.filtered} filtradas por data).`);
      
    } catch (err) {
      console.error('[BUILDS-MANAGER] Erro ao importar:', err);
      setError('Erro ao importar arquivo: ' + err.message);
    } finally {
      setIsLoading(false);
      setTimeout(() => setProgress({ current: 0, total: 0, message: '' }), 2000);
    }
  }, [builds, saveBuilds]);

  // Handle input file change
  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  // Handle drag & drop
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file && file.name.endsWith('.json')) {
      handleFileSelect(file);
    } else {
      setError('Por favor, selecione um arquivo JSON válido.');
    }
  };

  // Limpar todos os builds
  const handleClearBuilds = () => {
    if (window.confirm('Tem certeza que deseja remover todas as builds? Esta ação não pode ser desfeita.')) {
      localStorage.removeItem('bazaar_community_builds');
      localStorage.removeItem('bazaar_builds_metadata');
      setBuilds([]);
      setMetadata(null);
      setSuccess('Todas as builds foram removidas.');
      
      if (onBuildsLoaded) {
        onBuildsLoaded([]);
      }
    }
  };

  // Calcular estatísticas
  const stats = React.useMemo(() => {
    if (builds.length === 0) return null;
    
    const byHero = {};
    const byType = {};
    let totalLosses = 0;
    
    builds.forEach(build => {
      byHero[build.hero] = (byHero[build.hero] || 0) + 1;
      byType[build.buildType] = (byType[build.buildType] || 0) + 1;
      totalLosses += build.losses || 0;
    });
    
    return {
      total: builds.length,
      byHero,
      byType,
      avgLosses: (totalLosses / builds.length).toFixed(1),
      topTypes: Object.entries(byType).sort((a, b) => b[1] - a[1]).slice(0, 5)
    };
  }, [builds]);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <div style={styles.title}>
            <span>🏆</span>
            <span>Builds da Comunidade</span>
          </div>
          <p style={styles.subtitle}>
            Builds de 10 vitórias do bazaar-builds.net
          </p>
        </div>
        
        <div style={styles.actions}>
          <button
            style={{
              ...styles.button,
              ...styles.secondaryButton
            }}
            onClick={() => setShowInstructions(!showInstructions)}
          >
            {showInstructions ? '📕' : '📖'} {showInstructions ? 'Ocultar' : 'Instruções'}
          </button>
        </div>
      </div>

      {/* Mensagens */}
      {error && <div style={styles.errorMessage}>❌ {error}</div>}
      {success && <div style={styles.successMessage}>✅ {success}</div>}

      {/* Instruções */}
      {showInstructions && (
        <div style={styles.instructions}>
          <div style={styles.instructionsTitle}>📖 Como obter os dados das builds</div>
          <ol style={styles.instructionsList}>
            <li>Instale o Node.js (nodejs.org) se ainda não tiver</li>
            <li>Abra o terminal na pasta do projeto</li>
            <li>Instale o puppeteer:
              <div style={styles.codeBlock}>npm install puppeteer</div>
            </li>
            <li>Execute o scraper:
              <div style={styles.codeBlock}>node scripts/scrape-builds.js --pages=5</div>
            </li>
            <li>O arquivo <code>public/scraped-builds.json</code> será criado</li>
            <li>Arraste o arquivo JSON para a área abaixo ou clique para selecionar</li>
          </ol>
          <p style={{ ...styles.instructionsList, marginTop: 'var(--space-sm)', paddingLeft: 0 }}>
            <strong>Dica:</strong> Use <code>--hero=vanessa</code> para coletar apenas de um herói, 
            ou <code>--all-time</code> para incluir builds antigas.
          </p>
        </div>
      )}

      {/* Estatísticas */}
      {stats && (
        <>
          <div style={styles.statsRow}>
            <div style={styles.statCard}>
              <div style={styles.statValue}>{stats.total}</div>
              <div style={styles.statLabel}>Builds</div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statValue}>{Object.keys(stats.byHero).length}</div>
              <div style={styles.statLabel}>Heróis</div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statValue}>{Object.keys(stats.byType).length}</div>
              <div style={styles.statLabel}>Tipos</div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statValue}>{stats.avgLosses}</div>
              <div style={styles.statLabel}>Média Derrotas</div>
            </div>
          </div>

          <div style={styles.heroBreakdown}>
            <div style={{ 
              ...styles.statLabel, 
              marginBottom: 'var(--space-sm)',
              fontSize: '0.8rem'
            }}>
              Builds por Herói
            </div>
            <div style={styles.heroGrid}>
              {Object.entries(stats.byHero).map(([hero, count]) => (
                <div key={hero} style={styles.heroCard}>
                  <div style={styles.heroCount}>{count}</div>
                  <div style={styles.heroName}>{hero}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Drop zone para importar */}
      <div
        style={{
          ...styles.dropZone,
          ...(isDragOver ? styles.dropZoneActive : {}),
          marginTop: stats ? 'var(--space-lg)' : 0
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <div style={styles.dropZoneIcon}>📁</div>
        <div style={styles.dropZoneText}>
          {isDragOver 
            ? 'Solte o arquivo aqui...'
            : 'Arraste um arquivo JSON ou clique para selecionar'}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleInputChange}
          style={styles.fileInput}
        />
      </div>

      {/* Barra de progresso */}
      {progress.total > 0 && (
        <div style={styles.progress}>
          <div style={styles.progressBar}>
            <div 
              style={{
                ...styles.progressFill,
                width: `${(progress.current / progress.total) * 100}%`
              }}
            />
          </div>
          <div style={styles.progressText}>{progress.message}</div>
        </div>
      )}

      {/* Última sincronização e ações */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginTop: 'var(--space-md)'
      }}>
        {metadata && (
          <div style={styles.lastSync}>
            Última importação: {formatDate(metadata.lastImport)} ({timeAgo(metadata.lastImport)})
          </div>
        )}
        
        {builds.length > 0 && (
          <button
            style={{
              ...styles.button,
              ...styles.dangerButton,
              ...(isLoading ? styles.disabledButton : {})
            }}
            onClick={handleClearBuilds}
            disabled={isLoading}
          >
            🗑️ Limpar Tudo
          </button>
        )}
      </div>
    </div>
  );
}

export default BuildsManager;
