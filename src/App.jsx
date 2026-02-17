/**
 * App.jsx - Componente Principal do Bazaar Assistant
 * Integra todos os componentes, hooks e serviços
 * @version 3.0.0 - Adicionado suporte a Modo Manual e Automático
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import Header from './components/Header';
import AssistantPanel from './components/AssistantPanel';
import BuildsPanel from './components/BuildsPanel';
import WikiPanel from './components/WikiPanel';
import AnalyticsPanel from './components/AnalyticsPanel';
import TemplateManager from './components/TemplateManager';
import ManualMode from './components/manual/ManualMode';
import AutoMode from './components/auto/AutoMode';
import useDatabase from './hooks/useDatabase';
import useOCR from './hooks/useOCR';
import useGameDetection from './hooks/useGameDetection';
import useTemplateMatching from './hooks/useTemplateMatching';

console.log('[APP] Bazaar Assistant v3.0.0 - Iniciando...');

// Estilos do App
const styles = {
  app: {
    minHeight: '100vh',
    background: 'var(--color-bg-primary)',
    color: 'var(--color-text-primary)'
  },
  main: {
    maxWidth: '1600px',
    margin: '0 auto',
    padding: 'var(--space-lg)'
  },
  modeToggleContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-lg)',
    padding: 'var(--space-sm)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-lg)',
    maxWidth: '400px',
    margin: '0 auto var(--space-lg)'
  },
  modeButton: {
    flex: 1,
    padding: 'var(--space-md) var(--space-lg)',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    fontFamily: 'var(--font-display)',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-sm)'
  },
  modeButtonActive: {
    background: 'var(--gradient-purple)',
    color: 'white',
    boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
  },
  modeButtonInactive: {
    background: 'transparent',
    color: 'var(--color-text-muted)'
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: 'var(--space-lg)'
  },
  loadingSpinner: {
    width: '48px',
    height: '48px',
    border: '4px solid var(--color-bg-tertiary)',
    borderTopColor: 'var(--color-accent)',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  },
  loadingText: {
    color: 'var(--color-text-muted)',
    fontSize: '1rem'
  },
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '40vh',
    gap: 'var(--space-md)',
    textAlign: 'center'
  },
  errorIcon: {
    fontSize: '3rem'
  },
  errorTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.5rem',
    color: '#ef4444'
  },
  errorText: {
    color: 'var(--color-text-muted)',
    maxWidth: '400px'
  },
  retryButton: {
    padding: 'var(--space-sm) var(--space-lg)',
    background: 'var(--color-accent)',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    color: 'white',
    fontWeight: '500',
    cursor: 'pointer',
    marginTop: 'var(--space-md)'
  },
  ocrStatus: {
    position: 'fixed',
    bottom: 'var(--space-lg)',
    right: 'var(--space-lg)',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-md)',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
    zIndex: 1000,
    minWidth: '200px'
  },
  ocrStatusHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-sm)'
  },
  ocrStatusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%'
  },
  ocrStatusActive: {
    background: '#22c55e',
    boxShadow: '0 0 8px rgba(34, 197, 94, 0.5)'
  },
  ocrStatusInactive: {
    background: '#6b7280'
  },
  ocrStatusText: {
    fontSize: '0.85rem',
    color: 'var(--color-text-secondary)'
  },
  ocrStats: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 'var(--space-xs)',
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)'
  },
  // Modal para TemplateManager
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000
  },
  modalContent: {
    background: 'var(--color-bg-primary)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--color-border)',
    maxWidth: '900px',
    width: '90%',
    maxHeight: '90vh',
    overflow: 'auto'
  },
  templateButton: {
    position: 'fixed',
    bottom: 'var(--space-lg)',
    left: 'var(--space-lg)',
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--gradient-purple)',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    color: 'white',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    fontSize: '0.85rem',
    fontWeight: 500,
    boxShadow: '0 4px 15px rgba(139, 92, 246, 0.3)',
    zIndex: 100
  }
};

// CSS para animação
const globalStyles = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;

function App() {
  console.log('[APP] Inicializando componente principal');
  
  // Database hook - gerencia dados persistentes
  const {
    items,
    builds,
    heroes,
    analytics,
    isLoading,
    isSyncing,
    syncProgress,
    error: dbError,
    stats,
    lastSync,
    loadData,
    syncAllData,
    syncItemsOnly,
    syncBuildsOnly,
    addAnalyticsEntry,
    getItemsByHero,
    getBuildsByHero
  } = useDatabase();
  
  // OCR hook - gerencia reconhecimento de tela
  const {
    isInitialized: ocrInitialized,
    isProcessing: ocrProcessing,
    lastResult: ocrResult,
    stats: ocrStats,
    initialize: initOCR,
    processFrame
  } = useOCR(items);
  
  // Estados locais - declarados ANTES do useGameDetection
  const [activeTab, setActiveTab] = useState('assistant');
  const [assistantMode, setAssistantMode] = useState('manual'); // 'manual' ou 'auto'
  const [isCapturing, setIsCapturing] = useState(false);
  const [selectedHero, setSelectedHero] = useState(null);
  const [capturedFrames, setCapturedFrames] = useState([]);
  const [showOCRStatus, setShowOCRStatus] = useState(false);
  const [showTemplateManager, setShowTemplateManager] = useState(false);
  const [lastCapturedFrame, setLastCapturedFrame] = useState(null);
  
  console.log('[APP] Modo atual:', assistantMode);
  
  // Template Matching hook - detecta itens via comparação de imagens
  const {
    isInitialized: templateInitialized,
    isAnalyzing: templateAnalyzing,
    templates,
    detectedItems: templateDetectedItems,
    stats: templateStats,
    analyzeGameFrame: analyzeWithTemplates,
    reloadTemplates,
    templateCount
  } = useTemplateMatching({
    autoInit: true,
    onItemsDetected: (items) => {
      console.log('[APP] Template Matching detectou itens:', items.length);
    }
  });
  
  // Game Detection hook - detecta estado do jogo automaticamente
  const {
    detection: gameDetection,
    suggestions: autoSuggestions,
    gameState,
    detectedHero,
    detectedItems,
    isAnalyzing,
    stats: detectionStats,
    processOCRResult,
    isInShop,
    isInBattle,
    isSelectingHero,
    GAME_STATES
  } = useGameDetection({
    itemDatabase: items,
    builds,
    currentHero: selectedHero,
    autoSelectHero: true,
    onHeroDetected: (hero) => {
      console.log('[APP] Herói detectado automaticamente:', hero.name);
      // Auto-selecionar herói se nenhum selecionado
      if (!selectedHero) {
        setSelectedHero(hero.id);
      }
    },
    onStateChange: (newState, detection) => {
      console.log('[APP] Estado do jogo mudou:', newState);
    },
    onItemsDetected: (detectedItems) => {
      console.log('[APP] Itens detectados na tela:', detectedItems.length);
    }
  });
  
  console.log('[APP] Estado atual:', {
    activeTab,
    isCapturing,
    selectedHero,
    isLoading,
    isSyncing,
    itemsCount: items.length,
    buildsCount: builds.length
  });
  
  // Recarrega templates quando items são carregados
  useEffect(() => {
    if (items.length > 0 && templateCount === 0) {
      console.log('[APP] Items carregados, recarregando templates...');
      reloadTemplates();
    }
  }, [items.length, templateCount, reloadTemplates]);
  
  // Handlers
  const handleTabChange = useCallback((tabId) => {
    console.log('[APP] Mudando tab de', activeTab, 'para', tabId);
    setActiveTab(tabId);
  }, [activeTab]);
  
  const handleCaptureStatusChange = useCallback((status) => {
    console.log('[APP] Status de captura alterado:', status);
    setIsCapturing(status);
    setShowOCRStatus(status);
    
    // Inicializa OCR quando começa a captura
    if (status && !ocrInitialized) {
      console.log('[APP] Inicializando OCR para captura');
      initOCR();
    }
  }, [ocrInitialized, initOCR]);
  
  const handleHeroSelect = useCallback((heroId) => {
    console.log('[APP] Herói selecionado:', heroId);
    setSelectedHero(heroId);
  }, []);
  
  const handleFrameCapture = useCallback(async (frameData) => {
    console.log('[APP] Frame capturado - Timestamp:', new Date().toISOString());
    
    // Guardar último frame para TemplateManager
    setLastCapturedFrame(frameData);
    
    // Armazena frame no buffer
    setCapturedFrames(prev => {
      const updated = [...prev, { data: frameData, timestamp: Date.now() }];
      if (updated.length > 10) {
        return updated.slice(-10);
      }
      return updated;
    });
    
    // 1. Template Matching (para detectar itens por imagem)
    if (templateInitialized && templateCount > 0 && !templateAnalyzing) {
      console.log('[APP] Processando frame com Template Matching');
      analyzeWithTemplates(frameData);
    }
    
    // 2. OCR (para detectar texto/estado do jogo)
    if (ocrInitialized && !ocrProcessing) {
      console.log('[APP] Processando frame com OCR');
      const result = await processFrame(frameData);
      
      if (result) {
        // Processar resultado de OCR com detecção de jogo
        console.log('[APP] Processando OCR com detecção de jogo');
        processOCRResult(result);
        
        if (result.items && result.items.length > 0) {
          console.log('[APP] Itens detectados pelo OCR:', result.items.map(i => i.item?.name || 'unknown'));
        }
      }
    }
  }, [ocrInitialized, ocrProcessing, processFrame, processOCRResult, templateInitialized, templateCount, templateAnalyzing, analyzeWithTemplates]);
  
  const handleAddRun = useCallback(async (runData) => {
    console.log('[APP] Adicionando run ao analytics:', runData);
    await addAnalyticsEntry({
      heroId: runData.heroId,
      buildId: runData.buildId,
      wins: runData.wins,
      result: runData.wins >= 10 ? 'win' : 'loss',
      itemsUsed: runData.items || [],
      duration: runData.duration || 0
    });
  }, [addAnalyticsEntry]);
  
  // Auto-sync ao iniciar se dados estiverem desatualizados
  useEffect(() => {
    const checkInitialSync = async () => {
      if (!isLoading && items.length === 0 && !isSyncing) {
        console.log('[APP] Dados vazios - iniciando sync automático');
        await syncAllData();
      }
    };
    
    checkInitialSync();
  }, [isLoading, items.length, isSyncing, syncAllData]);
  
  // Renderiza loading
  if (isLoading) {
    return (
      <div style={styles.app}>
        <style>{globalStyles}</style>
        <div style={styles.loadingContainer}>
          <div style={styles.loadingSpinner} />
          <p style={styles.loadingText}>Carregando dados...</p>
        </div>
      </div>
    );
  }
  
  // Renderiza erro
  if (dbError && items.length === 0) {
    return (
      <div style={styles.app}>
        <div style={styles.errorContainer}>
          <span style={styles.errorIcon}>⚠️</span>
          <h2 style={styles.errorTitle}>Erro ao carregar dados</h2>
          <p style={styles.errorText}>{dbError}</p>
          <button style={styles.retryButton} onClick={loadData}>
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }
  
  // Renderiza o toggle de modo (Manual/Auto)
  const renderModeToggle = () => {
    console.log('[APP] Renderizando toggle de modo:', assistantMode);
    
    return (
      <div style={styles.modeToggleContainer}>
        <button
          style={{
            ...styles.modeButton,
            ...(assistantMode === 'manual' ? styles.modeButtonActive : styles.modeButtonInactive)
          }}
          onClick={() => {
            console.log('[APP] Alternando para modo Manual');
            setAssistantMode('manual');
          }}
        >
          <span>✏️</span>
          <span>Manual</span>
        </button>
        <button
          style={{
            ...styles.modeButton,
            ...(assistantMode === 'auto' ? styles.modeButtonActive : styles.modeButtonInactive)
          }}
          onClick={() => {
            console.log('[APP] Alternando para modo Automático');
            setAssistantMode('auto');
          }}
        >
          <span>📷</span>
          <span>Automático</span>
        </button>
      </div>
    );
  };
  
  // Renderiza o painel ativo
  const renderActivePanel = () => {
    console.log('[APP] Renderizando painel:', activeTab);
    
    switch (activeTab) {
      case 'assistant':
        return (
          <>
            {renderModeToggle()}
            {assistantMode === 'manual' ? (
              <ManualMode
                items={items}
                builds={builds}
                heroes={heroes}
                isLoading={isLoading}
              />
            ) : (
              <AutoMode
                items={items}
                builds={builds}
                heroes={heroes}
                ocrService={{ processFrame, isInitialized: ocrInitialized }}
                templateMatcher={{ 
                  analyzeWithTemplates, 
                  isInitialized: templateInitialized,
                  templateCount 
                }}
              />
            )}
          </>
        );
      
      case 'builds':
        return (
          <BuildsPanel
            selectedHero={selectedHero}
            onHeroSelect={handleHeroSelect}
            builds={builds}
            heroes={heroes}
            items={items}
          />
        );
      
      case 'wiki':
        return (
          <WikiPanel
            items={items}
          />
        );
      
      case 'analytics':
        return (
          <AnalyticsPanel
            analytics={analytics}
            heroes={heroes}
            builds={builds}
            onAddRun={handleAddRun}
          />
        );
      
      default:
        console.warn('[APP] Tab desconhecida:', activeTab);
        return <AssistantPanel />;
    }
  };
  
  console.log('[APP] Renderizando aplicação completa');
  
  return (
    <div style={styles.app}>
      <style>{globalStyles}</style>
      
      <Header
        activeTab={activeTab}
        onTabChange={handleTabChange}
        isCapturing={isCapturing}
        onSync={syncAllData}
        onSyncItems={syncItemsOnly}
        onSyncBuilds={syncBuildsOnly}
        isSyncing={isSyncing}
        syncProgress={syncProgress}
        lastSync={lastSync}
        stats={stats}
      />
      
      <main style={styles.main}>
        {renderActivePanel()}
      </main>
      
      {/* Status do OCR (quando ativo) */}
      {showOCRStatus && (
        <div style={styles.ocrStatus}>
          <div style={styles.ocrStatusHeader}>
            <div style={{
              ...styles.ocrStatusDot,
              ...(ocrProcessing ? styles.ocrStatusActive : styles.ocrStatusInactive)
            }} />
            <span style={styles.ocrStatusText}>
              {ocrProcessing ? 'Processando...' : 'OCR Ativo'}
            </span>
          </div>
          <div style={styles.ocrStats}>
            <span>Frames: {ocrStats.framesProcessed}</span>
            <span>Itens: {ocrStats.itemsDetected}</span>
            <span>Conf: {ocrStats.averageConfidence}%</span>
            <span>Tempo: {ocrStats.averageTime}ms</span>
          </div>
        </div>
      )}
      
      {/* Botão flutuante para Template Manager */}
      <button
        style={styles.templateButton}
        onClick={() => setShowTemplateManager(true)}
        title="Gerenciar Templates de Itens"
      >
        <span>🎨</span>
        <span>Templates ({templateCount})</span>
      </button>
      
      {/* Modal do Template Manager */}
      {showTemplateManager && (
        <div style={styles.modalOverlay} onClick={() => setShowTemplateManager(false)}>
          <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
            <TemplateManager
              capturedFrame={lastCapturedFrame}
              onClose={() => {
                setShowTemplateManager(false);
                reloadTemplates();
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
