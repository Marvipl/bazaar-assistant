/**
 * Hook useDatabase
 * Gerencia acesso ao banco de dados IndexedDB com estados React
 */

import { useState, useEffect, useCallback } from 'react';
import { 
  initDatabase,
  loadBundledDataIfEmpty,
  getItems, 
  getBuilds, 
  getHeroes,
  getAnalytics,
  saveAnalyticsEntry,
  getDatabaseStats,
  exportData,
  importData
} from '../services/database.js';
import { 
  syncAll, 
  syncItems, 
  syncBuilds, 
  syncHeroes,
  getSyncStatus,
  needsSync
} from '../services/sync.js';

// Dados padrão (fallback se o DB estiver vazio)
import ITEMS from '../data/items.js';
import { META_BUILDS } from '../data/builds.js';
import { HERO_LIST } from '../data/heroes.js';

const defaultItems = ITEMS;
const defaultBuilds = META_BUILDS;
const defaultHeroes = HERO_LIST;

export function useDatabase() {
  // Estados de dados
  const [items, setItems] = useState([]);
  const [builds, setBuilds] = useState([]);
  const [heroes, setHeroes] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  
  // Estados de controle
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState(null);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [lastSync, setLastSync] = useState(null);
  
  /**
   * Carrega dados do banco
   */
  const loadData = useCallback(async () => {
    console.log('[useDatabase] Carregando dados...');
    setIsLoading(true);
    setError(null);
    
    try {
      await initDatabase();
      
      // Tenta carregar dados bundled se o banco estiver vazio
      const bundledResult = await loadBundledDataIfEmpty();
      if (bundledResult.loaded) {
        console.log(`[useDatabase] ✓ ${bundledResult.count} templates carregados do bundle`);
      }
      
      // Carrega dados do banco
      let loadedItems = await getItems();
      let loadedBuilds = await getBuilds();
      let loadedHeroes = await getHeroes();
      const loadedAnalytics = await getAnalytics();
      
      // Se não há dados, usa os padrões
      if (loadedItems.length === 0) {
        console.log('[useDatabase] DB vazio - usando itens padrão');
        loadedItems = defaultItems;
      }
      
      if (loadedBuilds.length === 0) {
        console.log('[useDatabase] DB vazio - usando builds padrão');
        loadedBuilds = defaultBuilds;
      }
      
      if (loadedHeroes.length === 0) {
        console.log('[useDatabase] DB vazio - usando heróis padrão');
        loadedHeroes = defaultHeroes;
      }
      
      setItems(loadedItems);
      setBuilds(loadedBuilds);
      setHeroes(loadedHeroes);
      setAnalytics(loadedAnalytics);
      
      // Atualiza estatísticas
      const dbStats = await getDatabaseStats();
      setStats(dbStats);
      
      // Verifica último sync
      const syncStatus = await getSyncStatus();
      setLastSync(syncStatus.lastSync);
      
      console.log('[useDatabase] Dados carregados:', {
        items: loadedItems.length,
        builds: loadedBuilds.length,
        heroes: loadedHeroes.length,
        analytics: loadedAnalytics.length
      });
      
    } catch (err) {
      console.error('[useDatabase] Erro ao carregar dados:', err);
      setError(err.message);
      
      // Fallback para dados padrão em caso de erro
      setItems(defaultItems);
      setBuilds(defaultBuilds);
      setHeroes(defaultHeroes);
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  /**
   * Sincroniza todos os dados
   */
  const syncAllData = useCallback(async () => {
    console.log('[useDatabase] Iniciando sincronização completa...');
    setIsSyncing(true);
    setSyncProgress({ step: 'starting', status: 'syncing' });
    setError(null);
    
    try {
      const result = await syncAll((progress) => {
        console.log('[useDatabase] Progresso:', progress);
        setSyncProgress(progress);
      });
      
      if (result.success) {
        console.log('[useDatabase] Sincronização concluída com sucesso');
        // Recarrega dados após sync
        await loadData();
        setSyncProgress({ step: 'complete', status: 'success', result });
      } else {
        console.error('[useDatabase] Sincronização falhou:', result.error);
        setError(result.error);
        setSyncProgress({ step: 'complete', status: 'error', error: result.error });
      }
      
      return result;
    } catch (err) {
      console.error('[useDatabase] Erro na sincronização:', err);
      setError(err.message);
      setSyncProgress({ step: 'complete', status: 'error', error: err.message });
      return { success: false, error: err.message };
    } finally {
      setIsSyncing(false);
    }
  }, [loadData]);
  
  /**
   * Sincroniza apenas itens
   */
  const syncItemsOnly = useCallback(async () => {
    console.log('[useDatabase] Sincronizando itens...');
    setIsSyncing(true);
    
    try {
      const result = await syncItems();
      if (result.success) {
        const loadedItems = await getItems();
        setItems(loadedItems);
      }
      return result;
    } finally {
      setIsSyncing(false);
    }
  }, []);
  
  /**
   * Sincroniza apenas builds
   */
  const syncBuildsOnly = useCallback(async () => {
    console.log('[useDatabase] Sincronizando builds...');
    setIsSyncing(true);
    
    try {
      const result = await syncBuilds();
      if (result.success) {
        const loadedBuilds = await getBuilds();
        setBuilds(loadedBuilds);
      }
      return result;
    } finally {
      setIsSyncing(false);
    }
  }, []);
  
  /**
   * Adiciona entrada de analytics
   */
  const addAnalyticsEntry = useCallback(async (entry) => {
    console.log('[useDatabase] Adicionando analytics:', entry);
    
    try {
      await saveAnalyticsEntry(entry);
      const loadedAnalytics = await getAnalytics();
      setAnalytics(loadedAnalytics);
      return { success: true };
    } catch (err) {
      console.error('[useDatabase] Erro ao salvar analytics:', err);
      return { success: false, error: err.message };
    }
  }, []);
  
  /**
   * Exporta dados para backup
   */
  const exportBackup = useCallback(async () => {
    console.log('[useDatabase] Exportando backup...');
    
    try {
      const data = await exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `bazaar-assistant-backup-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      
      URL.revokeObjectURL(url);
      console.log('[useDatabase] Backup exportado');
      return { success: true };
    } catch (err) {
      console.error('[useDatabase] Erro ao exportar:', err);
      return { success: false, error: err.message };
    }
  }, []);
  
  /**
   * Importa dados de backup
   */
  const importBackup = useCallback(async (file) => {
    console.log('[useDatabase] Importando backup...');
    
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      
      await importData(data);
      await loadData();
      
      console.log('[useDatabase] Backup importado');
      return { success: true };
    } catch (err) {
      console.error('[useDatabase] Erro ao importar:', err);
      return { success: false, error: err.message };
    }
  }, [loadData]);
  
  /**
   * Verifica se precisa sincronizar
   */
  const checkNeedsSync = useCallback(async () => {
    return await needsSync('full', 24 * 60 * 60 * 1000); // 24 horas
  }, []);
  
  /**
   * Filtra itens por herói
   */
  const getItemsByHero = useCallback((heroId) => {
    if (!heroId) return items;
    return items.filter(item => 
      item.heroes.includes(heroId) || item.heroes.includes('all')
    );
  }, [items]);
  
  /**
   * Filtra builds por herói
   */
  const getBuildsByHero = useCallback((heroId) => {
    if (!heroId) return builds;
    return builds.filter(build => build.heroId === heroId);
  }, [builds]);
  
  /**
   * Obtém herói por ID
   */
  const getHeroById = useCallback((heroId) => {
    return heroes.find(h => h.id === heroId);
  }, [heroes]);
  
  /**
   * Obtém item por ID
   */
  const getItemById = useCallback((itemId) => {
    return items.find(i => i.id === itemId);
  }, [items]);
  
  /**
   * Obtém build por ID
   */
  const getBuildById = useCallback((buildId) => {
    return builds.find(b => b.id === buildId);
  }, [builds]);
  
  // Carrega dados na montagem
  useEffect(() => {
    loadData();
  }, [loadData]);
  
  // Verifica se precisa sync automático
  useEffect(() => {
    const checkAutoSync = async () => {
      const needs = await checkNeedsSync();
      if (needs && !isSyncing) {
        console.log('[useDatabase] Sync automático necessário');
        // Não faz sync automático, apenas notifica
        // O usuário pode clicar no botão para sincronizar
      }
    };
    
    if (!isLoading) {
      checkAutoSync();
    }
  }, [isLoading, isSyncing, checkNeedsSync]);
  
  return {
    // Dados
    items,
    builds,
    heroes,
    analytics,
    
    // Estados
    isLoading,
    isSyncing,
    syncProgress,
    error,
    stats,
    lastSync,
    
    // Ações
    loadData,
    syncAllData,
    syncItemsOnly,
    syncBuildsOnly,
    addAnalyticsEntry,
    exportBackup,
    importBackup,
    checkNeedsSync,
    
    // Helpers
    getItemsByHero,
    getBuildsByHero,
    getHeroById,
    getItemById,
    getBuildById
  };
}

export default useDatabase;
