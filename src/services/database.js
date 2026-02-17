/**
 * Serviço de persistência com IndexedDB
 * Armazena itens, builds, analytics e configurações de forma persistente
 * @version 2.0.0 - Adicionado community_builds
 */

const DB_NAME = 'BazaarAssistantDB';
const DB_VERSION = 2; // Incrementado para adicionar community_builds

// Stores disponíveis
const STORES = {
  ITEMS: 'items',
  BUILDS: 'builds',
  HEROES: 'heroes',
  ANALYTICS: 'analytics',
  SETTINGS: 'settings',
  SYNC_LOG: 'syncLog',
  COMMUNITY_BUILDS: 'community_builds' // Novo
};

let db = null;

/**
 * Inicializa o banco de dados IndexedDB
 */
export async function initDatabase() {
  console.log('[DATABASE] Inicializando IndexedDB...');
  
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = (event) => {
      console.error('[DATABASE] Erro ao abrir banco:', event.target.error);
      reject(event.target.error);
    };
    
    request.onsuccess = (event) => {
      db = event.target.result;
      console.log('[DATABASE] Banco aberto com sucesso');
      resolve(db);
    };
    
    request.onupgradeneeded = (event) => {
      console.log('[DATABASE] Criando/atualizando estrutura do banco...');
      const database = event.target.result;
      
      // Store de itens
      if (!database.objectStoreNames.contains(STORES.ITEMS)) {
        const itemStore = database.createObjectStore(STORES.ITEMS, { keyPath: 'id' });
        itemStore.createIndex('name', 'name', { unique: false });
        itemStore.createIndex('tier', 'tier', { unique: false });
        itemStore.createIndex('type', 'type', { unique: false });
        itemStore.createIndex('heroes', 'heroes', { unique: false, multiEntry: true });
        console.log('[DATABASE] Store de itens criado');
      }
      
      // Store de builds
      if (!database.objectStoreNames.contains(STORES.BUILDS)) {
        const buildStore = database.createObjectStore(STORES.BUILDS, { keyPath: 'id' });
        buildStore.createIndex('heroId', 'heroId', { unique: false });
        buildStore.createIndex('tier', 'tier', { unique: false });
        buildStore.createIndex('winRate', 'winRate', { unique: false });
        console.log('[DATABASE] Store de builds criado');
      }
      
      // Store de heróis
      if (!database.objectStoreNames.contains(STORES.HEROES)) {
        const heroStore = database.createObjectStore(STORES.HEROES, { keyPath: 'id' });
        heroStore.createIndex('name', 'name', { unique: true });
        console.log('[DATABASE] Store de heróis criado');
      }
      
      // Store de analytics
      if (!database.objectStoreNames.contains(STORES.ANALYTICS)) {
        const analyticsStore = database.createObjectStore(STORES.ANALYTICS, { keyPath: 'id', autoIncrement: true });
        analyticsStore.createIndex('heroId', 'heroId', { unique: false });
        analyticsStore.createIndex('buildId', 'buildId', { unique: false });
        analyticsStore.createIndex('timestamp', 'timestamp', { unique: false });
        analyticsStore.createIndex('result', 'result', { unique: false });
        console.log('[DATABASE] Store de analytics criado');
      }
      
      // Store de configurações
      if (!database.objectStoreNames.contains(STORES.SETTINGS)) {
        database.createObjectStore(STORES.SETTINGS, { keyPath: 'key' });
        console.log('[DATABASE] Store de settings criado');
      }
      
      // Store de log de sincronização
      if (!database.objectStoreNames.contains(STORES.SYNC_LOG)) {
        const syncStore = database.createObjectStore(STORES.SYNC_LOG, { keyPath: 'id', autoIncrement: true });
        syncStore.createIndex('timestamp', 'timestamp', { unique: false });
        syncStore.createIndex('type', 'type', { unique: false });
        console.log('[DATABASE] Store de sync log criado');
      }
      
      // Store de builds da comunidade (novo na versão 2)
      if (!database.objectStoreNames.contains(STORES.COMMUNITY_BUILDS)) {
        const communityStore = database.createObjectStore(STORES.COMMUNITY_BUILDS, { keyPath: 'id' });
        communityStore.createIndex('hero', 'hero', { unique: false });
        communityStore.createIndex('buildType', 'buildType', { unique: false });
        communityStore.createIndex('losses', 'losses', { unique: false });
        communityStore.createIndex('sourceUrl', 'sourceUrl', { unique: false });
        console.log('[DATABASE] Store de community_builds criado');
      }
    };
  });
}

/**
 * Obtém conexão com o banco
 */
async function getDB() {
  if (!db) {
    await initDatabase();
  }
  return db;
}

/**
 * Operações genéricas CRUD
 */
export async function put(storeName, data) {
  console.log(`[DATABASE] PUT em ${storeName}:`, data.id || data.key || 'auto');
  const database = await getDB();
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.put(data);
    
    request.onsuccess = () => {
      console.log(`[DATABASE] PUT sucesso em ${storeName}`);
      resolve(request.result);
    };
    request.onerror = () => {
      console.error(`[DATABASE] PUT erro em ${storeName}:`, request.error);
      reject(request.error);
    };
  });
}

export async function putMany(storeName, dataArray) {
  console.log(`[DATABASE] PUT MANY em ${storeName}: ${dataArray.length} registros`);
  const database = await getDB();
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    let completed = 0;
    
    dataArray.forEach(data => {
      const request = store.put(data);
      request.onsuccess = () => {
        completed++;
        if (completed === dataArray.length) {
          console.log(`[DATABASE] PUT MANY concluído: ${completed} registros`);
          resolve(completed);
        }
      };
      request.onerror = () => reject(request.error);
    });
    
    if (dataArray.length === 0) resolve(0);
  });
}

export async function get(storeName, key) {
  console.log(`[DATABASE] GET em ${storeName}:`, key);
  const database = await getDB();
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.get(key);
    
    request.onsuccess = () => {
      console.log(`[DATABASE] GET resultado:`, request.result ? 'encontrado' : 'não encontrado');
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function getAll(storeName) {
  console.log(`[DATABASE] GET ALL em ${storeName}`);
  const database = await getDB();
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();
    
    request.onsuccess = () => {
      console.log(`[DATABASE] GET ALL resultado: ${request.result.length} registros`);
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function remove(storeName, key) {
  console.log(`[DATABASE] DELETE em ${storeName}:`, key);
  const database = await getDB();
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.delete(key);
    
    request.onsuccess = () => {
      console.log(`[DATABASE] DELETE sucesso`);
      resolve();
    };
    request.onerror = () => reject(request.error);
  });
}

export async function clear(storeName) {
  console.log(`[DATABASE] CLEAR em ${storeName}`);
  const database = await getDB();
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.clear();
    
    request.onsuccess = () => {
      console.log(`[DATABASE] CLEAR sucesso`);
      resolve();
    };
    request.onerror = () => reject(request.error);
  });
}

export async function count(storeName) {
  const database = await getDB();
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.count();
    
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * Funções específicas para cada tipo de dado
 */

// Items
export async function saveItems(items) {
  console.log('[DATABASE] Salvando itens:', items.length);
  return putMany(STORES.ITEMS, items);
}

export async function getItems() {
  return getAll(STORES.ITEMS);
}

export async function getItemsByHero(heroId) {
  console.log('[DATABASE] Buscando itens do herói:', heroId);
  const items = await getAll(STORES.ITEMS);
  return items.filter(item => 
    item.heroes.includes(heroId) || item.heroes.includes('all')
  );
}

// Builds
export async function saveBuilds(builds) {
  console.log('[DATABASE] Salvando builds:', builds.length);
  return putMany(STORES.BUILDS, builds);
}

export async function getBuilds() {
  return getAll(STORES.BUILDS);
}

export async function getBuildsByHero(heroId) {
  console.log('[DATABASE] Buscando builds do herói:', heroId);
  const builds = await getAll(STORES.BUILDS);
  return builds.filter(build => build.heroId === heroId);
}

// Heroes
export async function saveHeroes(heroes) {
  console.log('[DATABASE] Salvando heróis:', heroes.length);
  return putMany(STORES.HEROES, heroes);
}

export async function getHeroes() {
  return getAll(STORES.HEROES);
}

// Analytics
export async function saveAnalyticsEntry(entry) {
  const data = {
    ...entry,
    timestamp: Date.now()
  };
  console.log('[DATABASE] Salvando entrada de analytics');
  return put(STORES.ANALYTICS, data);
}

export async function getAnalytics() {
  return getAll(STORES.ANALYTICS);
}

export async function getAnalyticsByHero(heroId) {
  const analytics = await getAll(STORES.ANALYTICS);
  return analytics.filter(a => a.heroId === heroId);
}

export async function getAnalyticsByBuild(buildId) {
  const analytics = await getAll(STORES.ANALYTICS);
  return analytics.filter(a => a.buildId === buildId);
}

// Settings
export async function saveSetting(key, value) {
  console.log('[DATABASE] Salvando setting:', key);
  return put(STORES.SETTINGS, { key, value, updatedAt: Date.now() });
}

export async function getSetting(key) {
  const result = await get(STORES.SETTINGS, key);
  return result?.value;
}

// Sync Log
export async function logSync(type, status, details = {}) {
  const entry = {
    type,
    status,
    details,
    timestamp: Date.now()
  };
  console.log('[DATABASE] Registrando sync:', type, status);
  return put(STORES.SYNC_LOG, entry);
}

export async function getLastSync(type) {
  const logs = await getAll(STORES.SYNC_LOG);
  const filtered = logs
    .filter(log => log.type === type && log.status === 'success')
    .sort((a, b) => b.timestamp - a.timestamp);
  return filtered[0] || null;
}

export async function getSyncHistory() {
  const logs = await getAll(STORES.SYNC_LOG);
  return logs.sort((a, b) => b.timestamp - a.timestamp).slice(0, 50);
}

/**
 * Estatísticas do banco
 */
export async function getDatabaseStats() {
  console.log('[DATABASE] Obtendo estatísticas...');
  
  const stats = {
    items: await count(STORES.ITEMS),
    builds: await count(STORES.BUILDS),
    heroes: await count(STORES.HEROES),
    analytics: await count(STORES.ANALYTICS),
    lastSync: {}
  };
  
  stats.lastSync.items = await getLastSync('items');
  stats.lastSync.builds = await getLastSync('builds');
  
  console.log('[DATABASE] Estatísticas:', stats);
  return stats;
}

/**
 * Exporta dados para backup
 */
export async function exportData() {
  console.log('[DATABASE] Exportando dados...');
  
  const data = {
    items: await getItems(),
    builds: await getBuilds(),
    heroes: await getHeroes(),
    analytics: await getAnalytics(),
    exportedAt: new Date().toISOString()
  };
  
  return data;
}

/**
 * Importa dados de backup
 */
export async function importData(data) {
  console.log('[DATABASE] Importando dados...');
  
  if (data.items) await saveItems(data.items);
  if (data.builds) await saveBuilds(data.builds);
  if (data.heroes) await saveHeroes(data.heroes);
  
  console.log('[DATABASE] Importação concluída');
  return true;
}

/**
 * Carrega dados pré-bundled automaticamente se o banco estiver vazio
 * Os dados incluem imagens em base64 para funcionar offline
 */
export async function loadBundledDataIfEmpty() {
  console.log('[DATABASE] Verificando se precisa carregar dados bundled...');
  
  const itemCount = await count(STORES.ITEMS);
  
  if (itemCount > 0) {
    // Verificar se os dados existentes têm os campos novos
    const items = await getAll(STORES.ITEMS);
    const withDesc = items.filter(i => i.description).length;
    
    // Verificar merchants com soldItems
    const merchants = items.filter(i => i.type === 'merchant');
    const merchantsWithItems = merchants.filter(m => m.soldItems && m.soldItems.length > 0).length;
    
    // Verificar monsters com skills
    const monsters = items.filter(i => i.type === 'monster');
    const monstersWithSkills = monsters.filter(m => m.skills && m.skills.length > 0).length;
    
    console.log(`[DATABASE] Verificação de dados:
      - Total: ${itemCount}
      - Com descrição: ${withDesc}
      - Merchants: ${merchants.length} (com items: ${merchantsWithItems})
      - Monsters: ${monsters.length} (com skills: ${monstersWithSkills})`);
    
    // Se merchants não têm soldItems OU monsters não têm skills, recarregar
    const needsReload = (merchants.length > 0 && merchantsWithItems === 0) ||
                        (monsters.length > 0 && monstersWithSkills === 0);
    
    if (!needsReload && withDesc > items.length * 0.5) {
      // Dados completos, não precisa recarregar
      console.log(`[DATABASE] Banco já contém dados completos, pulando carregamento`);
      return { loaded: false, count: itemCount };
    } else {
      // Dados incompletos, limpar e recarregar
      console.log(`[DATABASE] Dados incompletos detectados, atualizando...`);
      await clear(STORES.ITEMS);
    }
  }
  
  console.log('[DATABASE] Carregando dados bundled...');
  
  try {
    // Carrega o JSON da pasta public
    const response = await fetch('/bazaar-complete-data.json');
    
    if (!response.ok) {
      console.warn('[DATABASE] Arquivo bazaar-complete-data.json não encontrado');
      return { loaded: false, error: 'Arquivo não encontrado' };
    }
    
    const templates = await response.json();
    console.log(`[DATABASE] ${templates.length} templates carregados do JSON`);
    
    // Debug: verificar dados
    const withDesc = templates.filter(t => t.description).length;
    const merchants = templates.filter(t => t.type === 'merchant');
    const merchantsWithItems = merchants.filter(m => m.soldItems && m.soldItems.length > 0).length;
    const monsters = templates.filter(t => t.type === 'monster');
    const monstersWithSkills = monsters.filter(m => m.skills && m.skills.length > 0).length;
    
    console.log(`[DATABASE] Dados carregados:
      - Total: ${templates.length}
      - Com descrição: ${withDesc}
      - Merchants: ${merchants.length} (com items: ${merchantsWithItems})
      - Monsters: ${monsters.length} (com skills: ${monstersWithSkills})`);
    
    // Salva todos os templates no IndexedDB
    await saveItems(templates);
    
    // Registra no sync log
    await logSync('bundled-data', 'success', { 
      count: templates.length,
      source: 'bazaar-complete-data.json'
    });
    
    console.log(`[DATABASE] ✓ ${templates.length} templates salvos no IndexedDB`);
    return { loaded: true, count: templates.length };
    
  } catch (error) {
    console.error('[DATABASE] Erro ao carregar dados bundled:', error);
    return { loaded: false, error: error.message };
  }
}

/**
 * Operações para Community Builds
 */

// Salva builds da comunidade (substitui todas)
export async function saveCommunityBuilds(builds) {
  console.log(`[DATABASE] Salvando ${builds.length} community builds...`);
  const database = await getDB();
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORES.COMMUNITY_BUILDS, 'readwrite');
    const store = transaction.objectStore(STORES.COMMUNITY_BUILDS);
    
    // Limpa store existente
    store.clear();
    
    // Adiciona todas as builds
    let added = 0;
    builds.forEach(build => {
      // Garante que cada build tem um id único
      const buildWithId = {
        ...build,
        id: build.id || build.sourceUrl || `cb-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      };
      const request = store.put(buildWithId);
      request.onsuccess = () => {
        added++;
      };
    });
    
    transaction.oncomplete = () => {
      console.log(`[DATABASE] ✓ ${added} community builds salvas`);
      resolve(added);
    };
    transaction.onerror = () => {
      console.error('[DATABASE] Erro ao salvar community builds:', transaction.error);
      reject(transaction.error);
    };
  });
}

// Carrega todas as builds da comunidade
export async function getCommunityBuilds() {
  console.log('[DATABASE] Carregando community builds...');
  const database = await getDB();
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORES.COMMUNITY_BUILDS, 'readonly');
    const store = transaction.objectStore(STORES.COMMUNITY_BUILDS);
    const request = store.getAll();
    
    request.onsuccess = () => {
      console.log(`[DATABASE] ✓ ${request.result.length} community builds carregadas`);
      resolve(request.result);
    };
    request.onerror = () => {
      console.error('[DATABASE] Erro ao carregar community builds:', request.error);
      reject(request.error);
    };
  });
}

// Adiciona novas builds (merge com existentes)
export async function addCommunityBuilds(newBuilds) {
  console.log(`[DATABASE] Adicionando ${newBuilds.length} novas community builds...`);
  
  const existingBuilds = await getCommunityBuilds();
  const existingIds = new Set(existingBuilds.map(b => b.id || b.sourceUrl));
  
  // Filtra apenas builds novas
  const uniqueNewBuilds = newBuilds.filter(b => {
    const id = b.id || b.sourceUrl;
    return !existingIds.has(id);
  });
  
  if (uniqueNewBuilds.length === 0) {
    console.log('[DATABASE] Nenhuma build nova para adicionar');
    return { added: 0, total: existingBuilds.length };
  }
  
  // Merge e salva
  const mergedBuilds = [...existingBuilds, ...uniqueNewBuilds];
  await saveCommunityBuilds(mergedBuilds);
  
  return { added: uniqueNewBuilds.length, total: mergedBuilds.length };
}

// Limpa todas as builds da comunidade
export async function clearCommunityBuilds() {
  console.log('[DATABASE] Limpando community builds...');
  return clear(STORES.COMMUNITY_BUILDS);
}

// Conta builds da comunidade
export async function countCommunityBuilds() {
  return count(STORES.COMMUNITY_BUILDS);
}

export { STORES };
export default {
  initDatabase,
  loadBundledDataIfEmpty,
  put,
  putMany,
  get,
  getAll,
  remove,
  clear,
  count,
  saveItems,
  getItems,
  getItemsByHero,
  saveBuilds,
  getBuilds,
  getBuildsByHero,
  saveHeroes,
  getHeroes,
  saveAnalyticsEntry,
  getAnalytics,
  getAnalyticsByHero,
  getAnalyticsByBuild,
  saveSetting,
  getSetting,
  logSync,
  getLastSync,
  getSyncHistory,
  getDatabaseStats,
  exportData,
  importData,
  // Community builds
  saveCommunityBuilds,
  getCommunityBuilds,
  addCommunityBuilds,
  clearCommunityBuilds,
  countCommunityBuilds,
  STORES
};
