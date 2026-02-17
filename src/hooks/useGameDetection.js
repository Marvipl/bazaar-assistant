/**
 * Hook para detecção automática do estado do jogo
 */
import { useState, useCallback, useEffect, useRef } from 'react';
import { 
  analyzeGameFrame, 
  generateSuggestions, 
  clearDetectionCache,
  GAME_STATES 
} from '../services/gameDetection';

export const useGameDetection = (options = {}) => {
  const {
    itemDatabase = [],
    builds = [],
    currentHero = null,
    autoSelectHero = true,
    onHeroDetected = null,
    onStateChange = null,
    onItemsDetected = null
  } = options;
  
  // Estados
  const [detection, setDetection] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [gameState, setGameState] = useState(GAME_STATES.UNKNOWN);
  const [detectedHero, setDetectedHero] = useState(null);
  const [detectedItems, setDetectedItems] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [stats, setStats] = useState({
    framesAnalyzed: 0,
    heroesDetected: 0,
    itemsDetected: 0,
    stateChanges: 0
  });
  
  // Refs para evitar re-renders desnecessários
  const previousState = useRef(GAME_STATES.UNKNOWN);
  const previousHero = useRef(null);
  
  console.log('[useGameDetection] Hook inicializado');
  
  /**
   * Processa um frame de OCR e atualiza detecções
   */
  const processOCRResult = useCallback((ocrResult) => {
    // Suporta tanto .text quanto .rawText
    const ocrText = ocrResult?.text || ocrResult?.rawText || '';
    
    if (!ocrText || ocrText.length < 3) {
      console.log('[useGameDetection] Resultado OCR vazio ou muito curto:', ocrText?.length || 0, 'chars');
      console.log('[useGameDetection] OCR Result recebido:', ocrResult);
      return null;
    }
    
    console.log('[useGameDetection] Processando resultado OCR...');
    console.log('[useGameDetection] Texto OCR (' + ocrText.length + ' chars):', ocrText.substring(0, 200) + '...');
    setIsAnalyzing(true);
    
    try {
      // Analisar frame usando o texto extraído
      const result = analyzeGameFrame(ocrText, itemDatabase);
      setDetection(result);
      
      console.log('[useGameDetection] Resultado da análise:', {
        gameState: result.gameState,
        heroes: result.heroes.length,
        items: result.items.length,
        numbers: Object.keys(result.numbers).length
      });
      
      // Atualizar estatísticas
      setStats(prev => ({
        ...prev,
        framesAnalyzed: prev.framesAnalyzed + 1,
        heroesDetected: prev.heroesDetected + result.heroes.length,
        itemsDetected: prev.itemsDetected + result.items.length
      }));
      
      // Verificar mudança de estado
      if (result.gameState !== previousState.current) {
        console.log('[useGameDetection] Estado mudou:', previousState.current, '->', result.gameState);
        previousState.current = result.gameState;
        setGameState(result.gameState);
        setStats(prev => ({ ...prev, stateChanges: prev.stateChanges + 1 }));
        
        if (onStateChange) {
          onStateChange(result.gameState, result);
        }
      }
      
      // Verificar herói detectado
      if (result.detectedHero && result.detectedHero.id !== previousHero.current) {
        console.log('[useGameDetection] Novo herói detectado:', result.detectedHero.name);
        previousHero.current = result.detectedHero.id;
        setDetectedHero(result.detectedHero);
        
        if (onHeroDetected) {
          onHeroDetected(result.detectedHero);
        }
      }
      
      // Atualizar itens detectados
      if (result.items.length > 0) {
        setDetectedItems(result.items);
        
        if (onItemsDetected) {
          onItemsDetected(result.items);
        }
      }
      
      // Gerar sugestões
      const newSuggestions = generateSuggestions(result, builds, currentHero);
      setSuggestions(newSuggestions);
      
      setIsAnalyzing(false);
      return result;
      
    } catch (error) {
      console.error('[useGameDetection] Erro ao processar:', error);
      setIsAnalyzing(false);
      return null;
    }
  }, [itemDatabase, builds, currentHero, onStateChange, onHeroDetected, onItemsDetected]);
  
  /**
   * Processa texto OCR diretamente
   */
  const processText = useCallback((text) => {
    return processOCRResult({ text });
  }, [processOCRResult]);
  
  /**
   * Limpa todas as detecções
   */
  const clearDetections = useCallback(() => {
    console.log('[useGameDetection] Limpando detecções...');
    clearDetectionCache();
    setDetection(null);
    setSuggestions([]);
    setGameState(GAME_STATES.UNKNOWN);
    setDetectedHero(null);
    setDetectedItems([]);
    previousState.current = GAME_STATES.UNKNOWN;
    previousHero.current = null;
  }, []);
  
  /**
   * Reseta estatísticas
   */
  const resetStats = useCallback(() => {
    setStats({
      framesAnalyzed: 0,
      heroesDetected: 0,
      itemsDetected: 0,
      stateChanges: 0
    });
  }, []);
  
  // Helpers para verificar estado
  const isInShop = gameState === GAME_STATES.SHOP;
  const isInBattle = gameState === GAME_STATES.BATTLE;
  const isSelectingHero = gameState === GAME_STATES.HERO_SELECT;
  const isSelectingSkill = gameState === GAME_STATES.SKILL_SELECT;
  const isSelectingEncounter = gameState === GAME_STATES.ENCOUNTER_SELECT;
  
  return {
    // Estados
    detection,
    suggestions,
    gameState,
    detectedHero,
    detectedItems,
    isAnalyzing,
    stats,
    
    // Ações
    processOCRResult,
    processText,
    clearDetections,
    resetStats,
    
    // Helpers de estado
    isInShop,
    isInBattle,
    isSelectingHero,
    isSelectingSkill,
    isSelectingEncounter,
    
    // Constantes
    GAME_STATES
  };
};

export default useGameDetection;
