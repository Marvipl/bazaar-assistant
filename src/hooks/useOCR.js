/**
 * Hook useOCR
 * Gerencia serviço de OCR com estados React
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  initOCR, 
  terminateOCR, 
  analyzeGameFrame,
  getOCRStatus 
} from '../services/ocr.js';

export function useOCR(itemDatabase = []) {
  // Estados
  const [isInitialized, setIsInitialized] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [initProgress, setInitProgress] = useState(0);
  const [lastResult, setLastResult] = useState(null);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    framesProcessed: 0,
    itemsDetected: 0,
    averageConfidence: 0,
    averageTime: 0
  });
  
  // Refs para controle
  const processingQueueRef = useRef([]);
  const isProcessingRef = useRef(false);
  
  /**
   * Inicializa o OCR
   */
  const initialize = useCallback(async () => {
    console.log('[useOCR] Inicializando...');
    setError(null);
    
    try {
      await initOCR((progress) => {
        setInitProgress(Math.round(progress.progress * 100));
      });
      
      setIsInitialized(true);
      console.log('[useOCR] Inicializado com sucesso');
      return { success: true };
    } catch (err) {
      console.error('[useOCR] Erro na inicialização:', err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  }, []);
  
  /**
   * Termina o OCR
   */
  const terminate = useCallback(async () => {
    console.log('[useOCR] Terminando...');
    
    try {
      await terminateOCR();
      setIsInitialized(false);
      setInitProgress(0);
      console.log('[useOCR] Terminado');
    } catch (err) {
      console.error('[useOCR] Erro ao terminar:', err);
    }
  }, []);
  
  /**
   * Processa um frame
   */
  const processFrame = useCallback(async (frameData) => {
    if (!isInitialized) {
      console.log('[useOCR] Não inicializado, inicializando...');
      await initialize();
    }
    
    // Evita processamento paralelo
    if (isProcessingRef.current) {
      console.log('[useOCR] Já processando, adicionando à fila');
      processingQueueRef.current.push(frameData);
      return null;
    }
    
    isProcessingRef.current = true;
    setIsProcessing(true);
    setError(null);
    
    try {
      console.log('[useOCR] Processando frame...');
      const result = await analyzeGameFrame(frameData, itemDatabase);
      
      setLastResult(result);
      
      // Atualiza estatísticas
      setStats(prev => {
        const newFrames = prev.framesProcessed + 1;
        const newItems = prev.itemsDetected + result.items.length;
        const newAvgConf = ((prev.averageConfidence * prev.framesProcessed) + result.confidence) / newFrames;
        const newAvgTime = ((prev.averageTime * prev.framesProcessed) + result.processingTime) / newFrames;
        
        return {
          framesProcessed: newFrames,
          itemsDetected: newItems,
          averageConfidence: Math.round(newAvgConf),
          averageTime: Math.round(newAvgTime)
        };
      });
      
      console.log('[useOCR] Frame processado:', {
        items: result.items.length,
        confidence: Math.round(result.confidence) + '%',
        time: result.processingTime + 'ms'
      });
      
      return result;
    } catch (err) {
      console.error('[useOCR] Erro ao processar frame:', err);
      setError(err.message);
      return { error: err.message };
    } finally {
      isProcessingRef.current = false;
      setIsProcessing(false);
      
      // Processa próximo da fila se houver
      if (processingQueueRef.current.length > 0) {
        const nextFrame = processingQueueRef.current.shift();
        processFrame(nextFrame);
      }
    }
  }, [isInitialized, initialize, itemDatabase]);
  
  /**
   * Processa múltiplos frames em sequência
   */
  const processFrames = useCallback(async (frames) => {
    console.log(`[useOCR] Processando ${frames.length} frames...`);
    
    const results = [];
    for (const frame of frames) {
      const result = await processFrame(frame);
      if (result) results.push(result);
    }
    
    return results;
  }, [processFrame]);
  
  /**
   * Limpa resultados
   */
  const clearResults = useCallback(() => {
    setLastResult(null);
    setError(null);
  }, []);
  
  /**
   * Reseta estatísticas
   */
  const resetStats = useCallback(() => {
    setStats({
      framesProcessed: 0,
      itemsDetected: 0,
      averageConfidence: 0,
      averageTime: 0
    });
  }, []);
  
  /**
   * Obtém status do serviço
   */
  const getStatus = useCallback(() => {
    const serviceStatus = getOCRStatus();
    return {
      ...serviceStatus,
      isProcessing,
      queueLength: processingQueueRef.current.length,
      stats
    };
  }, [isProcessing, stats]);
  
  // Inicializa automaticamente
  useEffect(() => {
    // Não inicializa automaticamente para economizar recursos
    // O usuário pode inicializar quando necessário
    
    return () => {
      // Termina o worker quando o componente desmonta
      terminate();
    };
  }, [terminate]);
  
  return {
    // Estados
    isInitialized,
    isProcessing,
    initProgress,
    lastResult,
    error,
    stats,
    
    // Ações
    initialize,
    terminate,
    processFrame,
    processFrames,
    clearResults,
    resetStats,
    getStatus
  };
}

export default useOCR;
