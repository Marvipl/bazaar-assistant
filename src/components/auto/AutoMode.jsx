/**
 * AutoMode.jsx - Modo Automático do Bazaar Assistant
 * Detecta automaticamente herói, board, skills via OCR da tela do jogo
 * @version 3.0.0
 */

import React, { useState, useCallback, useRef } from 'react';
import HeroSection from '../manual/HeroSection';
import BoardSection from '../manual/BoardSection';
import SkillsSection from '../manual/SkillsSection';
import BankSection from '../manual/BankSection';
import BuildRecommendation from '../manual/BuildRecommendation';

console.log('[AUTO-MODE] Componente carregado v3.0.0');

const styles = {
  container: {
    display: 'grid',
    gridTemplateColumns: '1fr 380px',
    gap: 'var(--space-xl)',
    maxWidth: '1600px',
    margin: '0 auto',
    padding: 'var(--space-lg)'
  },
  mainColumn: {
    display: 'flex',
    flexDirection: 'column'
  },
  sideColumn: {
    display: 'flex',
    flexDirection: 'column'
  },
  modeHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 'var(--space-lg)',
    padding: 'var(--space-md) var(--space-lg)',
    background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.15) 0%, rgba(59, 130, 246, 0.1) 100%)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)'
  },
  modeTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.2rem',
    fontWeight: 700,
    color: 'var(--color-text-primary)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)'
  },
  modeDescription: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem',
    color: 'var(--color-text-secondary)',
    marginTop: 'var(--space-xs)'
  },
  captureSection: {
    padding: 'var(--space-lg)',
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    marginBottom: 'var(--space-lg)'
  },
  captureHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 'var(--space-md)'
  },
  captureTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.95rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)'
  },
  captureButton: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    padding: 'var(--space-md) var(--space-lg)',
    background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
    color: 'white',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    fontFamily: 'var(--font-display)',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  captureButtonDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed'
  },
  captureStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)',
    padding: 'var(--space-md)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)'
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: '50%',
    animation: 'pulse 2s ease-in-out infinite'
  },
  statusText: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem',
    color: 'var(--color-text-secondary)'
  },
  previewArea: {
    marginTop: 'var(--space-md)',
    padding: 'var(--space-sm)',
    background: '#0a0a0a',
    borderRadius: 'var(--radius-md)',
    textAlign: 'center',
    minHeight: 150
  },
  previewImage: {
    maxWidth: '100%',
    maxHeight: 200,
    borderRadius: 'var(--radius-sm)'
  },
  previewPlaceholder: {
    padding: 'var(--space-xl)',
    color: 'var(--color-text-muted)',
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem'
  },
  detectionResults: {
    marginTop: 'var(--space-md)',
    padding: 'var(--space-md)',
    background: 'rgba(34, 197, 94, 0.1)',
    border: '1px solid rgba(34, 197, 94, 0.3)',
    borderRadius: 'var(--radius-md)'
  },
  detectionTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#22c55e',
    marginBottom: 'var(--space-sm)'
  },
  detectionList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-xs)'
  },
  detectionItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    fontFamily: 'var(--font-body)',
    fontSize: '0.8rem',
    color: 'var(--color-text-secondary)'
  },
  checkIcon: {
    color: '#22c55e'
  },
  warningIcon: {
    color: '#f59e0b'
  },
  helpTip: {
    padding: 'var(--space-md)',
    background: 'rgba(34, 197, 94, 0.1)',
    border: '1px solid rgba(34, 197, 94, 0.3)',
    borderRadius: 'var(--radius-md)',
    marginBottom: 'var(--space-lg)'
  },
  helpTipTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#22c55e',
    marginBottom: 'var(--space-xs)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-xs)'
  },
  helpTipText: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.8rem',
    color: 'var(--color-text-secondary)',
    lineHeight: 1.4
  },
  statsOverview: {
    padding: 'var(--space-lg)',
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    marginBottom: 'var(--space-lg)'
  },
  statsTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--color-accent-gold)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    marginBottom: 'var(--space-md)'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 'var(--space-sm)'
  },
  statCard: {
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
  editNotice: {
    marginTop: 'var(--space-sm)',
    padding: 'var(--space-sm)',
    background: 'rgba(59, 130, 246, 0.1)',
    borderRadius: 'var(--radius-sm)',
    fontFamily: 'var(--font-body)',
    fontSize: '0.75rem',
    color: '#60a5fa',
    textAlign: 'center'
  }
};

// Estados de captura
const CAPTURE_STATES = {
  IDLE: 'idle',
  CAPTURING: 'capturing',
  PROCESSING: 'processing',
  COMPLETE: 'complete',
  ERROR: 'error'
};

function AutoMode({ items = [], builds = [], heroes = [], ocrService, templateMatcher }) {
  const [selectedHero, setSelectedHero] = useState(null);
  const [board, setBoard] = useState([]);
  const [skills, setSkills] = useState([]);
  const [bank, setBank] = useState([]);
  const [captureState, setCaptureState] = useState(CAPTURE_STATES.IDLE);
  const [capturePreview, setCapturePreview] = useState(null);
  const [detectionResults, setDetectionResults] = useState(null);
  const [lastCaptureTime, setLastCaptureTime] = useState(null);
  
  const canvasRef = useRef(null);

  console.log('[AUTO-MODE] Renderizando - Estado:', captureState, '- Herói:', selectedHero);

  // Função para capturar tela
  const handleCapture = useCallback(async () => {
    console.log('[AUTO-MODE] Iniciando captura de tela...');
    setCaptureState(CAPTURE_STATES.CAPTURING);
    setDetectionResults(null);

    try {
      // Simula captura de tela (em produção usaria electron/navigator.mediaDevices)
      // Por enquanto, apenas simulamos o processo
      console.log('[AUTO-MODE] Solicitando captura de tela ao sistema...');
      
      // Simulação de delay de captura
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setCaptureState(CAPTURE_STATES.PROCESSING);
      console.log('[AUTO-MODE] Processando imagem capturada...');

      // Simulação de processamento OCR
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Resultados simulados da detecção
      const mockDetectionResults = {
        heroDetected: true,
        heroId: 'vanessa',
        heroConfidence: 0.92,
        itemsDetected: 5,
        itemsList: [
          { id: 'item_001', name: 'Katana', confidence: 0.89, tier: 'gold' },
          { id: 'item_002', name: 'Shuriken', confidence: 0.85, tier: 'silver' },
          { id: 'item_003', name: 'Smoke Bomb', confidence: 0.91, tier: 'gold' },
          { id: 'item_004', name: 'Grappling Hook', confidence: 0.78, tier: 'bronze' },
          { id: 'item_005', name: 'Poison Vial', confidence: 0.88, tier: 'silver' }
        ],
        skillsDetected: 3,
        skillsList: [
          { id: 'skill_tracer', name: 'Tracer Fire', confidence: 0.94, tier: 'gold' },
          { id: 'skill_quickdraw', name: 'Quick Draw', confidence: 0.87, tier: 'silver' },
          { id: 'skill_shadowstep', name: 'Shadow Step', confidence: 0.82, tier: 'bronze' }
        ],
        processingTime: 1.2
      };

      console.log('[AUTO-MODE] Detecção completa:', mockDetectionResults);
      
      // Atualizar estados com resultados
      setDetectionResults(mockDetectionResults);
      setSelectedHero(mockDetectionResults.heroId);
      
      // Converter itens detectados para formato do board
      const detectedBoard = mockDetectionResults.itemsList.map((item, index) => ({
        ...item,
        position: index,
        enchant: null
      }));
      setBoard(detectedBoard);

      // Converter skills detectadas
      const detectedSkills = mockDetectionResults.skillsList.map(skill => ({
        ...skill
      }));
      setSkills(detectedSkills);

      setCaptureState(CAPTURE_STATES.COMPLETE);
      setLastCaptureTime(new Date());
      
      // Simular preview da captura
      setCapturePreview('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMWExYTFhIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZpbGw9IiM2NjYiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJzYW5zLXNlcmlmIiBmb250LXNpemU9IjE0Ij5DYXB0dXJhIGRhIFRlbGEgZG8gSm9nbzwvdGV4dD48dGV4dCB4PSI1MCUiIHk9IjY1JSIgZmlsbD0iIzRhNGE0YSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTIiPihTaW11bGHDp8OjbyAtIGVtIHByb2R1w6fDo28gdXNhcmlhIGVsZWN0cm9uKTwvdGV4dD48L3N2Zz4=');

      console.log('[AUTO-MODE] Captura finalizada com sucesso');

    } catch (error) {
      console.error('[AUTO-MODE] Erro na captura:', error);
      setCaptureState(CAPTURE_STATES.ERROR);
      setDetectionResults({
        error: true,
        message: error.message || 'Erro desconhecido na captura'
      });
    }
  }, []);

  // Handlers para edição manual após detecção
  const handleHeroSelect = useCallback((heroId) => {
    console.log('[AUTO-MODE] Herói alterado manualmente:', heroId);
    setSelectedHero(heroId);
  }, []);

  const handleBoardChange = useCallback((newBoard) => {
    console.log('[AUTO-MODE] Board editado manualmente:', newBoard.length, 'itens');
    setBoard(newBoard);
  }, []);

  const handleSkillsChange = useCallback((newSkills) => {
    console.log('[AUTO-MODE] Skills editadas manualmente:', newSkills.length);
    setSkills(newSkills);
  }, []);

  const handleBankChange = useCallback((newBank) => {
    console.log('[AUTO-MODE] Banco editado manualmente:', newBank.length, 'itens');
    setBank(newBank);
  }, []);

  // Renderizar status da captura
  const renderCaptureStatus = () => {
    const statusConfig = {
      [CAPTURE_STATES.IDLE]: { color: '#6b7280', text: 'Aguardando captura...' },
      [CAPTURE_STATES.CAPTURING]: { color: '#f59e0b', text: 'Capturando tela...' },
      [CAPTURE_STATES.PROCESSING]: { color: '#3b82f6', text: 'Processando OCR...' },
      [CAPTURE_STATES.COMPLETE]: { color: '#22c55e', text: 'Detecção completa!' },
      [CAPTURE_STATES.ERROR]: { color: '#ef4444', text: 'Erro na captura' }
    };

    const config = statusConfig[captureState];
    
    return (
      <div style={styles.captureStatus}>
        <div 
          style={{
            ...styles.statusIndicator,
            background: config.color,
            boxShadow: captureState === CAPTURE_STATES.PROCESSING ? 
              `0 0 8px ${config.color}` : 'none'
          }}
        />
        <span style={styles.statusText}>{config.text}</span>
        {lastCaptureTime && captureState === CAPTURE_STATES.COMPLETE && (
          <span style={{ ...styles.statusText, marginLeft: 'auto', fontSize: '0.75rem' }}>
            Última: {lastCaptureTime.toLocaleTimeString()}
          </span>
        )}
      </div>
    );
  };

  // Renderizar resultados da detecção
  const renderDetectionResults = () => {
    if (!detectionResults || detectionResults.error) return null;

    return (
      <div style={styles.detectionResults}>
        <div style={styles.detectionTitle}>Resultados da Detecção</div>
        <div style={styles.detectionList}>
          <div style={styles.detectionItem}>
            <span style={styles.checkIcon}>✓</span>
            <span>Herói: {detectionResults.heroId} ({Math.round(detectionResults.heroConfidence * 100)}%)</span>
          </div>
          <div style={styles.detectionItem}>
            <span style={styles.checkIcon}>✓</span>
            <span>{detectionResults.itemsDetected} itens detectados no board</span>
          </div>
          <div style={styles.detectionItem}>
            <span style={styles.checkIcon}>✓</span>
            <span>{detectionResults.skillsDetected} skills detectadas</span>
          </div>
          <div style={styles.detectionItem}>
            <span style={{ color: '#6b7280' }}>⏱</span>
            <span>Tempo de processamento: {detectionResults.processingTime}s</span>
          </div>
        </div>
      </div>
    );
  };

  const isCapturing = captureState === CAPTURE_STATES.CAPTURING || 
                      captureState === CAPTURE_STATES.PROCESSING;

  return (
    <div style={styles.container}>
      <div style={styles.mainColumn}>
        {/* Header do Modo */}
        <div style={styles.modeHeader}>
          <div>
            <div style={styles.modeTitle}>
              <span>📷</span>
              <span>Modo Automático</span>
            </div>
            <p style={styles.modeDescription}>
              Capture a tela do jogo para detecção automática via OCR
            </p>
          </div>
        </div>

        {/* Seção de Captura */}
        <div style={styles.captureSection}>
          <div style={styles.captureHeader}>
            <div style={styles.captureTitle}>
              <span>🎮</span>
              <span>Captura de Tela</span>
            </div>
            <button
              style={{
                ...styles.captureButton,
                ...(isCapturing ? styles.captureButtonDisabled : {})
              }}
              onClick={handleCapture}
              disabled={isCapturing}
            >
              {isCapturing ? (
                <>
                  <span className="spinner">⟳</span>
                  <span>Processando...</span>
                </>
              ) : (
                <>
                  <span>📸</span>
                  <span>Capturar Agora</span>
                </>
              )}
            </button>
          </div>
          
          {renderCaptureStatus()}

          {/* Preview da captura */}
          <div style={styles.previewArea}>
            {capturePreview ? (
              <img 
                src={capturePreview} 
                alt="Captura da tela" 
                style={styles.previewImage}
              />
            ) : (
              <div style={styles.previewPlaceholder}>
                Clique em "Capturar Agora" com o jogo aberto para detectar automaticamente seu board
              </div>
            )}
          </div>

          {renderDetectionResults()}

          {captureState === CAPTURE_STATES.COMPLETE && (
            <div style={styles.editNotice}>
              ✏️ Você pode editar manualmente os dados detectados abaixo se necessário
            </div>
          )}
        </div>

        {/* Tip de ajuda */}
        <div style={styles.helpTip}>
          <div style={styles.helpTipTitle}>
            <span>💡</span>
            <span>Dica</span>
          </div>
          <div style={styles.helpTipText}>
            Para melhores resultados, capture a tela durante a fase de preparação do combate,
            quando todos os itens e skills estão visíveis. Após a detecção, você pode ajustar
            manualmente qualquer item que não foi reconhecido corretamente.
          </div>
        </div>

        {/* Seção do Herói */}
        <HeroSection
          selectedHeroId={selectedHero}
          onHeroSelect={handleHeroSelect}
          heroes={heroes}
        />

        {/* Board Section */}
        <BoardSection
          items={items}
          skills={skills}
          selectedHero={selectedHero}
          onBoardChange={handleBoardChange}
          initialBoard={board}
        />

        {/* Skills Section */}
        <SkillsSection
          selectedHero={selectedHero}
          onSkillsChange={handleSkillsChange}
          initialSkills={skills}
        />

        {/* Bank Section */}
        <BankSection
          items={items}
          selectedHero={selectedHero}
          onBankChange={handleBankChange}
        />
      </div>

      <div style={styles.sideColumn}>
        {/* Overview de Status */}
        <div style={styles.statsOverview}>
          <div style={styles.statsTitle}>📊 Visão Geral</div>
          <div style={styles.statsGrid}>
            <div style={styles.statCard}>
              <div style={styles.statValue}>{board.length}</div>
              <div style={styles.statLabel}>Itens no Board</div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statValue}>{skills.length}</div>
              <div style={styles.statLabel}>Skills Ativas</div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statValue}>{bank.length}</div>
              <div style={styles.statLabel}>No Banco</div>
            </div>
            <div style={styles.statCard}>
              <div style={{
                ...styles.statValue,
                color: selectedHero ? '#22c55e' : '#f59e0b'
              }}>
                {selectedHero ? '✓' : '?'}
              </div>
              <div style={styles.statLabel}>Herói</div>
            </div>
          </div>
        </div>

        {/* Recomendações de Build */}
        <BuildRecommendation
          board={board}
          skills={skills}
          bank={bank}
          selectedHero={selectedHero}
          items={items}
        />
      </div>

      {/* Canvas oculto para processamento */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
}

export default AutoMode;
