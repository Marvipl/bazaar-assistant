import React, { useState, useEffect, useMemo } from 'react';
import HeroSelector from './HeroSelector';
import ScreenCapture from './ScreenCapture';
import BuildCard from './BuildCard';

// Imports de fallback (caso props não sejam passadas)
import { getBuildsByHero as getBuildsStatic } from '../data/builds';
import { getItemsByHero as getItemsStatic } from '../data/items';
import HEROES_STATIC from '../data/heroes';

const styles = {
  container: {
    display: 'grid',
    gridTemplateColumns: '1fr 400px',
    gap: 'var(--space-xl)',
    padding: 'var(--space-xl)',
    maxWidth: '1600px',
    margin: '0 auto'
  },
  mainContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-xl)'
  },
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-lg)'
  },
  card: {
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-lg)',
    overflow: 'hidden'
  },
  cardTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--color-accent-gold)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    marginBottom: 'var(--space-md)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)'
  },
  suggestionCard: {
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    padding: 'var(--space-md)',
    marginBottom: 'var(--space-sm)',
    transition: 'all 0.2s ease'
  },
  suggestionTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.9rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)',
    marginBottom: 'var(--space-xs)'
  },
  suggestionText: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem',
    color: 'var(--color-text-secondary)',
    lineHeight: 1.4
  },
  priorityHigh: {
    borderLeft: '3px solid #ef4444'
  },
  priorityMedium: {
    borderLeft: '3px solid #f59e0b'
  },
  priorityLow: {
    borderLeft: '3px solid #10b981'
  },
  heroInfoCard: {
    background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(6, 182, 212, 0.1) 100%)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-lg)'
  },
  heroHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-md)'
  },
  heroIcon: {
    fontSize: '2.5rem'
  },
  heroName: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.5rem',
    fontWeight: 700,
    color: 'var(--color-text-primary)'
  },
  heroPlaystyle: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem',
    color: 'var(--color-text-secondary)'
  },
  tagList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'var(--space-xs)',
    marginTop: 'var(--space-sm)'
  },
  tag: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.75rem',
    padding: '3px 8px',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--color-text-secondary)'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 'var(--space-md)',
    marginTop: 'var(--space-lg)'
  },
  statCard: {
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)',
    padding: 'var(--space-md)',
    textAlign: 'center'
  },
  statValue: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.5rem',
    fontWeight: 700,
    color: 'var(--color-accent-gold)'
  },
  statLabel: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.7rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    marginTop: '4px'
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 'var(--space-2xl)',
    textAlign: 'center',
    color: 'var(--color-text-muted)'
  },
  emptyIcon: {
    fontSize: '3rem',
    marginBottom: 'var(--space-md)',
    opacity: 0.5
  },
  buildsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-md)'
  }
};

function AssistantPanel({
  selectedHero: propSelectedHero,
  onHeroSelect,
  onFrameCapture: propOnFrameCapture,
  onCaptureStatusChange,
  items: propItems = [],
  builds: propBuilds = [],
  heroes: propHeroes = [],
  ocrResult,
  getItemsByHero: getItemsDB,
  getBuildsByHero: getBuildsDB,
  // Props de detecção automática
  gameDetection,
  gameState,
  detectedHero: autoDetectedHero,
  detectedItems: autoDetectedItems = [],
  autoSuggestions = [],
  isAnalyzing = false,
  // Props de Template Matching
  templateDetectedItems = [],
  templateCount = 0,
  onOpenTemplateManager
}) {
  // Use props ou fallback para dados estáticos
  const heroes = propHeroes.length > 0 ? propHeroes : HEROES_STATIC;
  const getItemsByHero = getItemsDB || getItemsStatic;
  const getBuildsByHero = getBuildsDB || getBuildsStatic;
  
  const [selectedHero, setSelectedHero] = useState(propSelectedHero || null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [heroBuilds, setHeroBuilds] = useState([]);
  const [heroItems, setHeroItems] = useState([]);
  const [detectedItems, setDetectedItems] = useState([]);
  
  // Sincroniza com prop de herói selecionado
  useEffect(() => {
    if (propSelectedHero !== undefined) {
      setSelectedHero(propSelectedHero);
    }
  }, [propSelectedHero]);
  
  // Auto-selecionar herói detectado
  useEffect(() => {
    if (autoDetectedHero && !selectedHero) {
      console.log('[ASSISTANT-PANEL] Auto-selecionando herói detectado:', autoDetectedHero.name);
      handleHeroSelect(autoDetectedHero);
    }
  }, [autoDetectedHero, selectedHero]);
  
  // Combinar sugestões manuais com automáticas
  useEffect(() => {
    if (autoSuggestions.length > 0) {
      console.log('[ASSISTANT-PANEL] Adicionando sugestões automáticas:', autoSuggestions.length);
      setSuggestions(prev => {
        // Remover duplicatas baseado no id
        const existingIds = new Set(prev.map(s => s.id));
        const newSuggestions = autoSuggestions.filter(s => !existingIds.has(s.id));
        return [...newSuggestions, ...prev].slice(0, 6); // Limitar a 6 sugestões
      });
    }
  }, [autoSuggestions]);

  console.log('[ASSISTANT-PANEL] Renderizando - Herói:', selectedHero?.name || selectedHero, '- Capturando:', isCapturing);
  console.log('[ASSISTANT-PANEL] Dados disponíveis - Items:', propItems.length, 'Builds:', propBuilds.length, 'Heroes:', heroes.length);
  console.log('[ASSISTANT-PANEL] Estado do jogo:', gameState, '- Analisando:', isAnalyzing);

  // Atualizar dados quando herói mudar
  useEffect(() => {
    const heroId = typeof selectedHero === 'string' ? selectedHero : selectedHero?.id;
    const heroData = typeof selectedHero === 'string' 
      ? heroes.find(h => h.id === selectedHero) 
      : selectedHero;
    
    if (heroId && heroData) {
      console.log('[ASSISTANT-PANEL] Herói selecionado:', heroData.name);
      
      // Buscar builds do herói (do database ou fallback)
      let builds;
      if (propBuilds.length > 0) {
        builds = propBuilds.filter(b => b.heroId === heroId);
      } else {
        builds = getBuildsByHero(heroId);
      }
      setHeroBuilds(builds);
      
      // Buscar itens do herói
      let items;
      if (propItems.length > 0) {
        items = propItems.filter(i => {
          // Verificar se item tem propriedade heroes definida
          if (!i.heroes) return false;
          return i.heroes.includes(heroId) || i.heroes.includes('all');
        });
      } else {
        items = getItemsByHero(heroId);
      }
      setHeroItems(items);
      
      // Gerar sugestões iniciais
      generateInitialSuggestions(heroData, builds);
    } else {
      setHeroBuilds([]);
      setHeroItems([]);
      setSuggestions([]);
    }
  }, [selectedHero, propBuilds, propItems, heroes, getBuildsByHero, getItemsByHero]);

  // Processar resultados de OCR
  useEffect(() => {
    if (ocrResult && ocrResult.items && ocrResult.items.length > 0) {
      console.log('[ASSISTANT-PANEL] OCR detectou itens:', ocrResult.items.length);
      setDetectedItems(ocrResult.items);
      
      // Gerar sugestões baseadas nos itens detectados
      generateOCRSuggestions(ocrResult.items);
    }
  }, [ocrResult]);
  
  const generateOCRSuggestions = (items) => {
    console.log('[ASSISTANT-PANEL] Gerando sugestões baseadas em OCR');
    
    const newSuggestions = [];
    
    // Verificar sinergias entre itens detectados
    const itemNames = items.map(i => i.item?.name).filter(Boolean);
    if (itemNames.length > 1) {
      newSuggestions.push({
        id: 'ocr-detected',
        priority: 'high',
        title: '🔍 Itens Detectados na Tela',
        text: `Encontrados: ${itemNames.join(', ')}. Analisando sinergias...`
      });
    }
    
    // Adicionar às sugestões existentes
    setSuggestions(prev => {
      const filtered = prev.filter(s => !s.id.startsWith('ocr-'));
      return [...newSuggestions, ...filtered];
    });
  };

  const generateInitialSuggestions = (hero, builds) => {
    console.log('[ASSISTANT-PANEL] Gerando sugestões iniciais para:', hero.name);
    
    const newSuggestions = [];
    
    // Sugestão de builds recomendadas
    const topBuilds = builds.filter(b => b.tier === 'S').slice(0, 2);
    if (topBuilds.length > 0) {
      newSuggestions.push({
        id: 'top-builds',
        priority: 'high',
        title: '🏆 Builds Meta Recomendadas',
        text: `Para ${hero.name}, as melhores builds do momento são: ${topBuilds.map(b => b.name).join(' e ')}. Considere seguir um desses caminhos.`
      });
    }
    
    // Sugestão de itens chave
    if (hero.keyItems && hero.keyItems.length > 0) {
      newSuggestions.push({
        id: 'key-items',
        priority: 'medium',
        title: '💎 Itens para Priorizar',
        text: `Fique de olho em: ${hero.keyItems.slice(0, 4).join(', ')}. Estes são os itens mais importantes para ${hero.name}.`
      });
    }
    
    // Sugestão de skills
    if (hero.keySkills && hero.keySkills.length > 0) {
      newSuggestions.push({
        id: 'key-skills',
        priority: 'low',
        title: '⚡ Skills Importantes',
        text: `Procure por skills como: ${hero.keySkills.slice(0, 3).join(', ')}. Elas complementam bem as builds de ${hero.name}.`
      });
    }
    
    // Sugestão geral de gameplay
    newSuggestions.push({
      id: 'gameplay-tip',
      priority: 'low',
      title: '💡 Dica de Gameplay',
      text: hero.playstyle
    });
    
    setSuggestions(newSuggestions);
    console.log('[ASSISTANT-PANEL] Sugestões geradas:', newSuggestions.length);
  };

  const handleFrameCapture = (frame) => {
    console.log('[ASSISTANT-PANEL] Frame capturado:', {
      width: frame.width,
      height: frame.height,
      timestamp: new Date(frame.timestamp).toISOString()
    });
    
    // Chamar prop handler se fornecido
    if (propOnFrameCapture) {
      propOnFrameCapture(frame.dataUrl || frame);
    }
  };
  
  const handleCaptureStatus = (status) => {
    setIsCapturing(status);
    if (onCaptureStatusChange) {
      onCaptureStatusChange(status);
    }
  };
  
  const handleHeroSelect = (hero) => {
    console.log('[ASSISTANT-PANEL] Selecionando herói:', hero?.name || hero);
    setSelectedHero(hero);
    if (onHeroSelect) {
      onHeroSelect(typeof hero === 'object' ? hero.id : hero);
    }
  };
  
  // Obter dados do herói para exibição
  const heroData = useMemo(() => {
    if (!selectedHero) return null;
    if (typeof selectedHero === 'object') return selectedHero;
    return heroes.find(h => h.id === selectedHero);
  }, [selectedHero, heroes]);

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'high': return styles.priorityHigh;
      case 'medium': return styles.priorityMedium;
      case 'low': return styles.priorityLow;
      default: return {};
    }
  };

  // Função para exportar log
  const handleExportLog = () => {
    const logData = {
      timestamp: new Date().toISOString(),
      version: '2.2.0',
      state: {
        isCapturing,
        isAnalyzing,
        gameState,
        selectedHero: selectedHero?.name || selectedHero || null,
        autoDetectedHero: autoDetectedHero?.name || null
      },
      ocr: {
        hasResult: !!ocrResult,
        textLength: ocrResult?.text?.length || ocrResult?.rawText?.length || 0,
        confidence: ocrResult?.confidence || 0,
        rawText: ocrResult?.text || ocrResult?.rawText || ''
      },
      gameDetection: gameDetection ? {
        gameState: gameDetection.gameState,
        itemsCount: gameDetection.items?.length || 0,
        heroesCount: gameDetection.heroes?.length || 0,
        numbers: gameDetection.numbers || {},
        gold: gameDetection.gold,
        currentDay: gameDetection.currentDay
      } : null,
      templateMatching: {
        templateCount,
        detectedItemsCount: templateDetectedItems?.length || 0,
        detectedItems: templateDetectedItems?.map(i => ({
          name: i.name,
          similarity: i.similarity
        })) || []
      }
    };
    
    const blob = new Blob([JSON.stringify(logData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bazaar-assistant-log-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    console.log('[ASSISTANT-PANEL] Log exportado:', logData);
  };

  return (
    <div style={styles.container}>
      <div style={styles.mainContent}>
        {/* Screen Capture */}
        <ScreenCapture
          onFrameCapture={handleFrameCapture}
          onCaptureStatusChange={handleCaptureStatus}
        />

        {/* DEBUG PANEL - Diagnóstico Completo */}
        {isCapturing && (
          <div style={{
            ...styles.card,
            background: 'rgba(239, 68, 68, 0.1)',
            borderColor: 'rgba(239, 68, 68, 0.5)'
          }}>
            <div style={{...styles.cardTitle, marginBottom: 'var(--space-sm)'}}>
              <span>🔬</span>
              <span>DEBUG - Diagnóstico</span>
              <button
                onClick={handleExportLog}
                style={{
                  marginLeft: 'auto',
                  padding: '4px 12px',
                  background: 'var(--color-bg-tertiary)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--color-text-primary)',
                  fontSize: '0.7rem',
                  cursor: 'pointer'
                }}
              >
                📥 Exportar Log
              </button>
            </div>
            
            {/* Status Grid */}
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 'var(--space-sm)',
              fontSize: '0.75rem',
              marginBottom: 'var(--space-sm)'
            }}>
              <div style={{
                padding: 'var(--space-xs) var(--space-sm)',
                background: 'var(--color-bg-secondary)',
                borderRadius: 'var(--radius-sm)'
              }}>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.65rem' }}>OCR</div>
                <div style={{ 
                  color: ocrResult?.confidence > 50 ? '#22c55e' : '#ef4444',
                  fontWeight: 600
                }}>
                  {ocrResult?.confidence ? Math.round(ocrResult.confidence) + '%' : 'N/A'}
                </div>
              </div>
              
              <div style={{
                padding: 'var(--space-xs) var(--space-sm)',
                background: 'var(--color-bg-secondary)',
                borderRadius: 'var(--radius-sm)'
              }}>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.65rem' }}>Gold Detectado</div>
                <div style={{ color: '#facc15', fontWeight: 600 }}>
                  {gameDetection?.gold || 'N/A'}
                </div>
              </div>
              
              <div style={{
                padding: 'var(--space-xs) var(--space-sm)',
                background: 'var(--color-bg-secondary)',
                borderRadius: 'var(--radius-sm)'
              }}>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.65rem' }}>Itens Template</div>
                <div style={{ 
                  color: templateDetectedItems?.length > 0 ? '#a78bfa' : 'var(--color-text-secondary)',
                  fontWeight: 600
                }}>
                  {templateDetectedItems?.length || 0} detectados
                </div>
              </div>
            </div>
            
            {/* Aviso sobre OCR */}
            {ocrResult?.confidence && ocrResult.confidence < 50 && (
              <div style={{
                padding: 'var(--space-sm)',
                background: 'rgba(245, 158, 11, 0.1)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                borderRadius: 'var(--radius-sm)',
                marginBottom: 'var(--space-sm)',
                fontSize: '0.75rem',
                color: '#f59e0b'
              }}>
                ⚠️ <strong>OCR com baixa confiança ({Math.round(ocrResult.confidence)}%).</strong> 
                {' '}Os itens do jogo são imagens, não texto. Use o <strong>Template Matching</strong> para detectar itens - cadastre templates clicando no botão roxo "Templates".
              </div>
            )}
            
            {/* Texto OCR bruto (colapsável) */}
            <details style={{ marginTop: 'var(--space-sm)' }}>
              <summary style={{ 
                cursor: 'pointer', 
                color: 'var(--color-text-muted)',
                fontSize: '0.7rem'
              }}>
                Ver texto OCR bruto ({ocrResult?.text?.length || ocrResult?.rawText?.length || 0} chars)
              </summary>
              <div style={{
                background: 'var(--color-bg-primary)',
                padding: 'var(--space-sm)',
                borderRadius: 'var(--radius-sm)',
                maxHeight: '100px',
                overflow: 'auto',
                fontSize: '0.6rem',
                fontFamily: 'monospace',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all',
                color: 'var(--color-text-muted)',
                marginTop: 'var(--space-xs)'
              }}>
                {ocrResult?.text || ocrResult?.rawText || '(nenhum texto)'}
              </div>
            </details>
          </div>
        )}

        {/* Estado do Jogo Detectado */}
        {isCapturing && gameState && (
          <div style={{
            ...styles.card,
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(6, 182, 212, 0.1) 100%)',
            borderColor: isAnalyzing ? 'rgba(245, 158, 11, 0.5)' : 'rgba(139, 92, 246, 0.5)'
          }}>
            <div style={styles.cardTitle}>
              <span>{isAnalyzing ? '⏳' : '🎮'}</span>
              <span>Detecção Automática</span>
              {isAnalyzing && (
                <span style={{
                  marginLeft: 'auto',
                  fontSize: '0.7rem',
                  color: 'var(--color-accent-gold)',
                  animation: 'pulse 1s infinite'
                }}>
                  Analisando...
                </span>
              )}
            </div>
            
            <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
              {/* Estado do Jogo */}
              <div style={{
                padding: 'var(--space-sm) var(--space-md)',
                background: 'var(--color-bg-secondary)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)'
              }}>
                <span style={{ 
                  fontSize: '0.7rem', 
                  color: 'var(--color-text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em'
                }}>Estado</span>
                <div style={{ 
                  fontSize: '0.9rem', 
                  fontWeight: 600, 
                  color: 'var(--color-text-primary)',
                  marginTop: '4px'
                }}>
                  {gameState === 'shop' && '🛒 Loja'}
                  {gameState === 'battle' && '⚔️ Batalha'}
                  {gameState === 'hero_select' && '🎭 Seleção de Herói'}
                  {gameState === 'skill_select' && '⚡ Escolha de Skill'}
                  {gameState === 'encounter_select' && '🗺️ Escolha de Caminho'}
                  {gameState === 'battle_result' && '🏆 Resultado'}
                  {gameState === 'unknown' && '❓ Detectando...'}
                  {!['shop', 'battle', 'hero_select', 'skill_select', 'encounter_select', 'battle_result', 'unknown'].includes(gameState) && `📌 ${gameState}`}
                </div>
              </div>
              
              {/* Gold Detectado */}
              {gameDetection?.gold && (
                <div style={{
                  padding: 'var(--space-sm) var(--space-md)',
                  background: 'var(--color-bg-secondary)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid rgba(234, 179, 8, 0.3)'
                }}>
                  <span style={{ 
                    fontSize: '0.7rem', 
                    color: 'var(--color-text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em'
                  }}>Gold</span>
                  <div style={{ 
                    fontSize: '0.9rem', 
                    fontWeight: 600, 
                    color: '#facc15',
                    marginTop: '4px'
                  }}>
                    💰 {gameDetection.gold}
                  </div>
                </div>
              )}
              
              {/* Dia Detectado */}
              {gameDetection?.currentDay && (
                <div style={{
                  padding: 'var(--space-sm) var(--space-md)',
                  background: 'var(--color-bg-secondary)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--color-border)'
                }}>
                  <span style={{ 
                    fontSize: '0.7rem', 
                    color: 'var(--color-text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em'
                  }}>Dia</span>
                  <div style={{ 
                    fontSize: '0.9rem', 
                    fontWeight: 600, 
                    color: 'var(--color-text-primary)',
                    marginTop: '4px'
                  }}>
                    📅 Day {gameDetection.currentDay}
                  </div>
                </div>
              )}
              
              {/* Herói Detectado */}
              {autoDetectedHero && !heroData && (
                <div 
                  style={{
                    padding: 'var(--space-sm) var(--space-md)',
                    background: 'rgba(34, 197, 94, 0.1)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid rgba(34, 197, 94, 0.3)',
                    cursor: 'pointer'
                  }}
                  onClick={() => handleHeroSelect(autoDetectedHero)}
                >
                  <span style={{ 
                    fontSize: '0.7rem', 
                    color: 'var(--color-text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em'
                  }}>Herói Detectado</span>
                  <div style={{ 
                    fontSize: '0.9rem', 
                    fontWeight: 600, 
                    color: '#22c55e',
                    marginTop: '4px'
                  }}>
                    🎭 {autoDetectedHero.name} (clique para selecionar)
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Hero Selector */}
        <div style={styles.card}>
          <HeroSelector
            selectedHero={heroData}
            onSelectHero={handleHeroSelect}
            heroes={heroes}
          />
        </div>

        {/* Itens Detectados por OCR/Auto */}
        {/* Itens Detectados por Template Matching */}
        {templateDetectedItems.length > 0 && (
          <div style={{...styles.card, borderColor: 'rgba(139, 92, 246, 0.5)'}}>
            <div style={styles.cardTitle}>
              <span>🎯</span>
              <span>Itens Detectados (Template)</span>
              <span style={{
                marginLeft: 'auto',
                fontSize: '0.7rem',
                background: 'rgba(139, 92, 246, 0.2)',
                padding: '2px 8px',
                borderRadius: '10px',
                color: '#a78bfa'
              }}>
                {templateDetectedItems.length} encontrados
              </span>
            </div>
            <div style={styles.tagList}>
              {templateDetectedItems.slice(0, 12).map((detected, i) => (
                <span key={i} style={{
                  ...styles.tag,
                  background: 'rgba(139, 92, 246, 0.1)',
                  borderColor: 'rgba(139, 92, 246, 0.3)',
                  color: '#a78bfa'
                }}>
                  {detected.name} ({Math.round(detected.similarity * 100)}%)
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Aviso se não houver templates */}
        {isCapturing && templateCount === 0 && (
          <div style={{
            ...styles.card,
            background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(234, 88, 12, 0.1) 100%)',
            borderColor: 'rgba(245, 158, 11, 0.5)'
          }}>
            <div style={styles.cardTitle}>
              <span>⚠️</span>
              <span>Nenhum Template Cadastrado</span>
            </div>
            <p style={{ 
              fontSize: '0.85rem', 
              color: 'var(--color-text-secondary)',
              marginBottom: 'var(--space-md)'
            }}>
              Para detectar itens automaticamente, você precisa cadastrar templates primeiro.
              Os templates são recortes de imagem que o sistema usa para reconhecer os itens na tela.
            </p>
            <button
              onClick={onOpenTemplateManager}
              style={{
                padding: 'var(--space-sm) var(--space-md)',
                background: 'var(--gradient-gold)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                color: 'white',
                cursor: 'pointer',
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-sm)'
              }}
            >
              <span>🎨</span>
              <span>Abrir Gerenciador de Templates</span>
            </button>
          </div>
        )}

        {/* Itens Detectados por OCR (fallback) */}
        {(detectedItems.length > 0 || autoDetectedItems.length > 0) && (
          <div style={{...styles.card, borderColor: 'rgba(34, 197, 94, 0.5)'}}>
            <div style={styles.cardTitle}>
              <span>🔍</span>
              <span>Itens Detectados (OCR)</span>
              <span style={{
                marginLeft: 'auto',
                fontSize: '0.7rem',
                background: 'rgba(34, 197, 94, 0.2)',
                padding: '2px 8px',
                borderRadius: '10px',
                color: '#22c55e'
              }}>
                {(autoDetectedItems.length || detectedItems.length)} encontrados
              </span>
            </div>
            <div style={styles.tagList}>
              {(autoDetectedItems.length > 0 ? autoDetectedItems : detectedItems).slice(0, 10).map((detected, i) => (
                <span key={i} style={{
                  ...styles.tag,
                  background: 'rgba(34, 197, 94, 0.1)',
                  borderColor: 'rgba(34, 197, 94, 0.3)',
                  color: '#22c55e'
                }}>
                  {detected.name || detected.item?.name || 'Item'} 
                  {detected.confidence && ` (${detected.confidence}%)`}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Builds Recomendadas */}
        {heroData && heroBuilds.length > 0 && (
          <div style={styles.card}>
            <div style={styles.cardTitle}>
              <span>📋</span>
              <span>Builds Recomendadas para {heroData.name}</span>
            </div>
            <div style={styles.buildsGrid}>
              {heroBuilds.slice(0, 3).map(build => (
                <BuildCard
                  key={build.id}
                  build={build}
                  heroColor={heroData.color}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div style={styles.sidebar}>
        {/* Hero Info */}
        {heroData && (
          <div style={styles.heroInfoCard}>
            <div style={styles.heroHeader}>
              <span style={styles.heroIcon}>{heroData.icon}</span>
              <div>
                <h3 style={styles.heroName}>{heroData.name}</h3>
                <p style={styles.heroPlaystyle}>{heroData.description}</p>
              </div>
            </div>
            
            {heroData.strengths && (
              <div>
                <span style={{ ...styles.cardTitle, marginBottom: 'var(--space-xs)' }}>
                  Pontos Fortes
                </span>
                <div style={styles.tagList}>
                  {heroData.strengths.map((strength, i) => (
                    <span key={i} style={{
                      ...styles.tag,
                      background: 'rgba(16, 185, 129, 0.1)',
                      borderColor: 'rgba(16, 185, 129, 0.3)',
                      color: '#10b981'
                    }}>
                      {strength}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {heroData.weaknesses && (
              <div style={{ marginTop: 'var(--space-md)' }}>
                <span style={{ ...styles.cardTitle, marginBottom: 'var(--space-xs)' }}>
                  Pontos Fracos
                </span>
                <div style={styles.tagList}>
                  {heroData.weaknesses.map((weakness, i) => (
                    <span key={i} style={{
                      ...styles.tag,
                      background: 'rgba(239, 68, 68, 0.1)',
                      borderColor: 'rgba(239, 68, 68, 0.3)',
                      color: '#ef4444'
                    }}>
                      {weakness}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div style={styles.statsGrid}>
              <div style={styles.statCard}>
                <div style={styles.statValue}>{heroBuilds.length}</div>
                <div style={styles.statLabel}>Builds</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statValue}>{heroItems.length}</div>
                <div style={styles.statLabel}>Itens</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statValue}>
                  {heroBuilds.filter(b => b.tier === 'S').length}
                </div>
                <div style={styles.statLabel}>Tier S</div>
              </div>
            </div>
          </div>
        )}

        {/* Sugestões */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <span>💡</span>
            <span>Sugestões</span>
          </div>
          
          {suggestions.length > 0 ? (
            suggestions.map(suggestion => (
              <div
                key={suggestion.id}
                style={{
                  ...styles.suggestionCard,
                  ...getPriorityStyle(suggestion.priority)
                }}
              >
                <h4 style={styles.suggestionTitle}>{suggestion.title}</h4>
                <p style={styles.suggestionText}>{suggestion.text}</p>
              </div>
            ))
          ) : (
            <div style={styles.emptyState}>
              <span style={styles.emptyIcon}>🎯</span>
              <p>Selecione um herói para receber sugestões personalizadas</p>
            </div>
          )}
        </div>

        {/* Quick Tips */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <span>📚</span>
            <span>Dicas Rápidas</span>
          </div>
          
          <div style={styles.suggestionCard}>
            <h4 style={styles.suggestionTitle}>🎮 Início do Jogo</h4>
            <p style={styles.suggestionText}>
              Escolha skills "leftmost/rightmost" para máxima flexibilidade no Day 1.
            </p>
          </div>
          
          <div style={styles.suggestionCard}>
            <h4 style={styles.suggestionTitle}>💰 Economia</h4>
            <p style={styles.suggestionText}>
              Mantenha ~10 Gold para comprar itens importantes. Não precisa acumular muito.
            </p>
          </div>
          
          <div style={styles.suggestionCard}>
            <h4 style={styles.suggestionTitle}>🎲 PvE</h4>
            <p style={styles.suggestionText}>
              Escolha encounters com base nos drops que complementam sua build.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AssistantPanel;
