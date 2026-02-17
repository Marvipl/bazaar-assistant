/**
 * Hook useTemplateMatching
 * Gerencia detecção de itens via template matching
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import {
  initTemplateMatching,
  analyzeFrame,
  getAllTemplates,
  getStatus
} from '../services/templateMatching';

export function useTemplateMatching(options = {}) {
  const {
    autoInit = true,
    onItemsDetected = null
  } = options;
  
  // Estados
  const [isInitialized, setIsInitialized] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [lastResult, setLastResult] = useState(null);
  const [detectedItems, setDetectedItems] = useState([]);
  const [stats, setStats] = useState({
    framesAnalyzed: 0,
    itemsDetected: 0,
    averageTime: 0
  });
  
  // Refs
  const analysisQueue = useRef([]);
  const isProcessing = useRef(false);
  
  console.log('[useTemplateMatching] Hook inicializado');
  
  /**
   * Inicializa o serviço
   */
  const initialize = useCallback(async () => {
    console.log('[useTemplateMatching] Inicializando...');
    
    try {
      const result = await initTemplateMatching();
      setIsInitialized(result.success);
      
      if (result.success) {
        const loadedTemplates = getAllTemplates();
        setTemplates(loadedTemplates);
        console.log('[useTemplateMatching] Inicializado com', loadedTemplates.length, 'templates');
      }
      
      return result;
    } catch (error) {
      console.error('[useTemplateMatching] Erro na inicialização:', error);
      return { success: false, error: error.message };
    }
  }, []);
  
  /**
   * Analisa um frame para detectar itens
   */
  const analyzeGameFrame = useCallback(async (frameData, analysisOptions = {}) => {
    if (!isInitialized) {
      console.log('[useTemplateMatching] Não inicializado, inicializando...');
      await initialize();
    }
    
    // Evitar processamento paralelo
    if (isProcessing.current) {
      console.log('[useTemplateMatching] Já processando, adicionando à fila');
      analysisQueue.current.push(frameData);
      return null;
    }
    
    isProcessing.current = true;
    setIsAnalyzing(true);
    
    console.log('[useTemplateMatching] Analisando frame...');
    
    try {
      const result = await analyzeFrame(frameData, {
        regions: ['playerBoard', 'opponentBoard'],
        threshold: 0.75,
        ...analysisOptions
      });
      
      setLastResult(result);
      
      if (result.success && result.detectedItems.length > 0) {
        setDetectedItems(result.detectedItems);
        
        console.log('[useTemplateMatching] Itens detectados:', result.detectedItems.map(i => i.name));
        
        if (onItemsDetected) {
          onItemsDetected(result.detectedItems);
        }
      }
      
      // Atualizar estatísticas
      setStats(prev => {
        const newFrames = prev.framesAnalyzed + 1;
        const newItems = prev.itemsDetected + result.detectedItems.length;
        const newAvgTime = ((prev.averageTime * prev.framesAnalyzed) + result.processingTime) / newFrames;
        
        return {
          framesAnalyzed: newFrames,
          itemsDetected: newItems,
          averageTime: Math.round(newAvgTime)
        };
      });
      
      return result;
      
    } catch (error) {
      console.error('[useTemplateMatching] Erro na análise:', error);
      return { success: false, error: error.message, detectedItems: [] };
    } finally {
      isProcessing.current = false;
      setIsAnalyzing(false);
      
      // Processar próximo da fila
      if (analysisQueue.current.length > 0) {
        const nextFrame = analysisQueue.current.shift();
        analyzeGameFrame(nextFrame, analysisOptions);
      }
    }
  }, [isInitialized, initialize, onItemsDetected]);
  
  /**
   * Recarrega templates do banco de dados
   */
  const reloadTemplates = useCallback(async () => {
    console.log('[useTemplateMatching] Recarregando templates do banco...');
    
    try {
      // Re-inicializa para carregar do banco
      const result = await initTemplateMatching();
      
      if (result.success) {
        const loadedTemplates = getAllTemplates();
        setTemplates(loadedTemplates);
        console.log('[useTemplateMatching] Templates recarregados:', loadedTemplates.length);
        return loadedTemplates;
      }
    } catch (error) {
      console.error('[useTemplateMatching] Erro ao recarregar templates:', error);
    }
    
    return [];
  }, []);
  
  /**
   * Limpa resultados
   */
  const clearResults = useCallback(() => {
    setLastResult(null);
    setDetectedItems([]);
  }, []);
  
  /**
   * Reseta estatísticas
   */
  const resetStats = useCallback(() => {
    setStats({
      framesAnalyzed: 0,
      itemsDetected: 0,
      averageTime: 0
    });
  }, []);
  
  // Auto-inicialização
  useEffect(() => {
    if (autoInit) {
      initialize();
    }
  }, [autoInit, initialize]);
  
  return {
    // Estados
    isInitialized,
    isAnalyzing,
    templates,
    lastResult,
    detectedItems,
    stats,
    
    // Ações
    initialize,
    analyzeGameFrame,
    reloadTemplates,
    clearResults,
    resetStats,
    
    // Status
    templateCount: templates.length,
    hasTemplates: templates.length > 0
  };
}

export default useTemplateMatching;
