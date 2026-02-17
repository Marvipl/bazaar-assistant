/**
 * Template Matching Service
 * Reconhece itens do jogo comparando imagens com templates salvos
 */

// Configurações
const CONFIG = {
  // Tamanho padrão para normalizar templates (largura x altura)
  TEMPLATE_SIZE: { width: 80, height: 100 },
  // Threshold mínimo de similaridade para considerar match (0-1)
  MATCH_THRESHOLD: 0.75,
  // Número máximo de templates no cache
  MAX_CACHE_SIZE: 200,
  // Regiões da tela onde itens podem aparecer (em %)
  ITEM_REGIONS: {
    // Board do jogador (itens equipados)
    playerBoard: { x: 0.15, y: 0.52, width: 0.70, height: 0.20 },
    // Board do oponente
    opponentBoard: { x: 0.15, y: 0.12, width: 0.70, height: 0.20 },
    // Loja (quando visível)
    shop: { x: 0.10, y: 0.35, width: 0.80, height: 0.25 }
  },
  // Grid de slots de itens (aproximado)
  SLOTS_PER_ROW: 10,
  SLOT_ASPECT_RATIO: 0.8 // altura/largura
};

// Cache de templates carregados
let templateCache = new Map();
let isInitialized = false;

/**
 * Inicializa o serviço
 */
export const initTemplateMatching = async () => {
  console.log('[TEMPLATE-MATCHING] Inicializando serviço...');
  
  try {
    // Carregar templates do IndexedDB
    const templates = await loadTemplatesFromDB();
    
    for (const template of templates) {
      templateCache.set(template.id, template);
    }
    
    isInitialized = true;
    console.log(`[TEMPLATE-MATCHING] Inicializado com ${templateCache.size} templates`);
    
    return { success: true, templateCount: templateCache.size };
  } catch (error) {
    console.error('[TEMPLATE-MATCHING] Erro na inicialização:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Carrega templates do IndexedDB (banco principal BazaarAssistantDB)
 */
const loadTemplatesFromDB = async () => {
  console.log('[TEMPLATE-MATCHING] Carregando templates do banco principal...');
  
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('BazaarAssistantDB', 1);
    
    request.onerror = () => {
      console.error('[TEMPLATE-MATCHING] Erro ao abrir banco:', request.error);
      reject(request.error);
    };
    
    request.onsuccess = () => {
      const db = request.result;
      
      // Verifica se a store 'items' existe
      if (!db.objectStoreNames.contains('items')) {
        console.warn('[TEMPLATE-MATCHING] Store "items" não encontrada');
        resolve([]);
        return;
      }
      
      const transaction = db.transaction(['items'], 'readonly');
      const store = transaction.objectStore('items');
      const getAllRequest = store.getAll();
      
      getAllRequest.onsuccess = () => {
        const items = getAllRequest.result || [];
        // Filtra apenas itens que tem imageData (templates válidos)
        const templates = items.filter(item => item.imageData);
        console.log(`[TEMPLATE-MATCHING] ${templates.length} templates com imagem carregados`);
        resolve(templates);
      };
      
      getAllRequest.onerror = () => {
        console.error('[TEMPLATE-MATCHING] Erro ao carregar templates:', getAllRequest.error);
        reject(getAllRequest.error);
      };
    };
  });
};

/**
 * Salva um template no IndexedDB (banco principal)
 */
export const saveTemplate = async (template) => {
  console.log('[TEMPLATE-MATCHING] Salvando template:', template.name);
  
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('BazaarAssistantDB', 1);
    
    request.onerror = () => reject(request.error);
    
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction(['items'], 'readwrite');
      const store = transaction.objectStore('items');
      
      const templateData = {
        id: template.id || `template_${Date.now()}`,
        name: template.name,
        type: template.type || template.category || 'item',
        hero: template.hero || 'Common',
        imageData: template.imageData,
        imageUrl: template.imageUrl,
        size: template.size,
        tags: template.tags || [],
        createdAt: template.createdAt || Date.now(),
        metadata: template.metadata || {}
      };
      
      const putRequest = store.put(templateData);
      
      putRequest.onsuccess = () => {
        // Adiciona ao cache
        templateCache.set(templateData.id, templateData);
        console.log('[TEMPLATE-MATCHING] Template salvo:', templateData.id);
        resolve(templateData);
      };
      
      putRequest.onerror = () => reject(putRequest.error);
    };
  });
};

/**
 * Remove um template
 */
export const deleteTemplate = async (templateId) => {
  console.log('[TEMPLATE-MATCHING] Removendo template:', templateId);
  
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('BazaarAssistantDB', 1);
    
    request.onsuccess = () => {
      const db = request.result;
      const transaction = db.transaction(['items'], 'readwrite');
      const store = transaction.objectStore('items');
      
      const deleteRequest = store.delete(templateId);
      
      deleteRequest.onsuccess = () => {
        templateCache.delete(templateId);
        resolve({ success: true });
      };
      
      deleteRequest.onerror = () => reject(deleteRequest.error);
    };
  });
};

/**
 * Obtém todos os templates
 */
export const getAllTemplates = () => {
  return Array.from(templateCache.values());
};

/**
 * Cria um template a partir de uma região da imagem
 */
export const createTemplateFromRegion = async (imageData, region, metadata = {}) => {
  console.log('[TEMPLATE-MATCHING] Criando template de região:', region);
  
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      try {
        // Criar canvas para recortar região
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Calcular região em pixels
        const x = Math.floor(region.x * img.width);
        const y = Math.floor(region.y * img.height);
        const width = Math.floor(region.width * img.width);
        const height = Math.floor(region.height * img.height);
        
        // Normalizar para tamanho padrão
        canvas.width = CONFIG.TEMPLATE_SIZE.width;
        canvas.height = CONFIG.TEMPLATE_SIZE.height;
        
        // Desenhar região recortada e redimensionada
        ctx.drawImage(img, x, y, width, height, 0, 0, canvas.width, canvas.height);
        
        // Extrair dados da imagem
        const templateImageData = canvas.toDataURL('image/png');
        
        // Calcular histograma de cores para comparação rápida
        const histogram = calculateHistogram(ctx.getImageData(0, 0, canvas.width, canvas.height));
        
        const template = {
          id: `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          imageData: templateImageData,
          histogram,
          createdAt: Date.now(),
          metadata: {
            ...metadata,
            originalRegion: region,
            sourceSize: { width: img.width, height: img.height }
          }
        };
        
        resolve(template);
      } catch (error) {
        reject(error);
      }
    };
    
    img.onerror = () => reject(new Error('Erro ao carregar imagem'));
    img.src = imageData;
  });
};

/**
 * Calcula histograma de cores de uma imagem
 */
const calculateHistogram = (imageData) => {
  const data = imageData.data;
  const histogram = {
    r: new Array(32).fill(0),
    g: new Array(32).fill(0),
    b: new Array(32).fill(0)
  };
  
  // Quantizar para 32 bins
  for (let i = 0; i < data.length; i += 4) {
    const r = Math.floor(data[i] / 8);
    const g = Math.floor(data[i + 1] / 8);
    const b = Math.floor(data[i + 2] / 8);
    
    histogram.r[r]++;
    histogram.g[g]++;
    histogram.b[b]++;
  }
  
  // Normalizar
  const total = data.length / 4;
  histogram.r = histogram.r.map(v => v / total);
  histogram.g = histogram.g.map(v => v / total);
  histogram.b = histogram.b.map(v => v / total);
  
  return histogram;
};

/**
 * Compara dois histogramas (retorna similaridade 0-1)
 */
const compareHistograms = (hist1, hist2) => {
  if (!hist1 || !hist2) return 0;
  
  let similarity = 0;
  
  // Correlação de histogramas
  for (let i = 0; i < 32; i++) {
    similarity += Math.min(hist1.r[i], hist2.r[i]);
    similarity += Math.min(hist1.g[i], hist2.g[i]);
    similarity += Math.min(hist1.b[i], hist2.b[i]);
  }
  
  return similarity / 3; // Normalizar para 0-1
};

/**
 * Compara duas imagens pixel a pixel
 */
const compareImages = async (imageData1, imageData2) => {
  return new Promise((resolve) => {
    const canvas1 = document.createElement('canvas');
    const canvas2 = document.createElement('canvas');
    const ctx1 = canvas1.getContext('2d');
    const ctx2 = canvas2.getContext('2d');
    
    const img1 = new Image();
    const img2 = new Image();
    
    let loadedCount = 0;
    
    const onBothLoaded = () => {
      loadedCount++;
      if (loadedCount < 2) return;
      
      // Normalizar tamanho
      const width = CONFIG.TEMPLATE_SIZE.width;
      const height = CONFIG.TEMPLATE_SIZE.height;
      
      canvas1.width = canvas2.width = width;
      canvas1.height = canvas2.height = height;
      
      ctx1.drawImage(img1, 0, 0, width, height);
      ctx2.drawImage(img2, 0, 0, width, height);
      
      const data1 = ctx1.getImageData(0, 0, width, height).data;
      const data2 = ctx2.getImageData(0, 0, width, height).data;
      
      let diff = 0;
      const total = data1.length / 4;
      
      for (let i = 0; i < data1.length; i += 4) {
        // Diferença de cor normalizada
        const dr = Math.abs(data1[i] - data2[i]) / 255;
        const dg = Math.abs(data1[i + 1] - data2[i + 1]) / 255;
        const db = Math.abs(data1[i + 2] - data2[i + 2]) / 255;
        
        diff += (dr + dg + db) / 3;
      }
      
      const similarity = 1 - (diff / total);
      resolve(similarity);
    };
    
    img1.onload = onBothLoaded;
    img2.onload = onBothLoaded;
    img1.onerror = () => resolve(0);
    img2.onerror = () => resolve(0);
    
    img1.src = imageData1;
    img2.src = imageData2;
  });
};

/**
 * Extrai slots de itens de uma região da tela
 */
const extractItemSlots = async (frameData, region) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      try {
        const slots = [];
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Calcular região em pixels
        const regionX = Math.floor(region.x * img.width);
        const regionY = Math.floor(region.y * img.height);
        const regionWidth = Math.floor(region.width * img.width);
        const regionHeight = Math.floor(region.height * img.height);
        
        // Estimar tamanho de cada slot
        const slotWidth = regionWidth / CONFIG.SLOTS_PER_ROW;
        const slotHeight = slotWidth / CONFIG.SLOT_ASPECT_RATIO;
        const rows = Math.floor(regionHeight / slotHeight);
        
        canvas.width = CONFIG.TEMPLATE_SIZE.width;
        canvas.height = CONFIG.TEMPLATE_SIZE.height;
        
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < CONFIG.SLOTS_PER_ROW; col++) {
            const x = regionX + (col * slotWidth);
            const y = regionY + (row * slotHeight);
            
            // Desenhar slot normalizado
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, x, y, slotWidth, slotHeight, 0, 0, canvas.width, canvas.height);
            
            const slotImageData = canvas.toDataURL('image/png');
            const histogram = calculateHistogram(ctx.getImageData(0, 0, canvas.width, canvas.height));
            
            slots.push({
              index: row * CONFIG.SLOTS_PER_ROW + col,
              row,
              col,
              imageData: slotImageData,
              histogram,
              position: { x: x / img.width, y: y / img.height }
            });
          }
        }
        
        resolve(slots);
      } catch (error) {
        reject(error);
      }
    };
    
    img.onerror = () => reject(new Error('Erro ao carregar frame'));
    img.src = frameData;
  });
};

/**
 * Encontra matches para um slot contra todos os templates
 */
const findMatchesForSlot = async (slot, threshold = CONFIG.MATCH_THRESHOLD) => {
  const matches = [];
  
  // Primeiro filtro rápido por histograma
  const candidates = [];
  for (const template of templateCache.values()) {
    const histSimilarity = compareHistograms(slot.histogram, template.histogram);
    if (histSimilarity > threshold * 0.8) { // Threshold mais baixo para pré-filtro
      candidates.push({ template, histSimilarity });
    }
  }
  
  // Comparação detalhada dos candidatos
  for (const { template, histSimilarity } of candidates) {
    const pixelSimilarity = await compareImages(slot.imageData, template.imageData);
    
    // Média ponderada (histograma 30%, pixels 70%)
    const combinedSimilarity = (histSimilarity * 0.3) + (pixelSimilarity * 0.7);
    
    if (combinedSimilarity >= threshold) {
      matches.push({
        template,
        similarity: combinedSimilarity,
        histSimilarity,
        pixelSimilarity
      });
    }
  }
  
  // Ordenar por similaridade
  matches.sort((a, b) => b.similarity - a.similarity);
  
  return matches;
};

/**
 * Analisa um frame do jogo e detecta itens
 */
export const analyzeFrame = async (frameData, options = {}) => {
  console.log('[TEMPLATE-MATCHING] Analisando frame...');
  
  if (!isInitialized) {
    await initTemplateMatching();
  }
  
  if (templateCache.size === 0) {
    console.log('[TEMPLATE-MATCHING] Nenhum template cadastrado');
    return {
      success: true,
      detectedItems: [],
      message: 'Nenhum template cadastrado. Adicione templates primeiro.'
    };
  }
  
  const startTime = performance.now();
  const detectedItems = [];
  const regionsToScan = options.regions || ['playerBoard'];
  
  try {
    for (const regionName of regionsToScan) {
      const region = CONFIG.ITEM_REGIONS[regionName];
      if (!region) continue;
      
      console.log(`[TEMPLATE-MATCHING] Escaneando região: ${regionName}`);
      
      // Extrair slots da região
      const slots = await extractItemSlots(frameData, region);
      console.log(`[TEMPLATE-MATCHING] ${slots.length} slots extraídos`);
      
      // Encontrar matches para cada slot
      for (const slot of slots) {
        const matches = await findMatchesForSlot(slot, options.threshold || CONFIG.MATCH_THRESHOLD);
        
        if (matches.length > 0) {
          const bestMatch = matches[0];
          detectedItems.push({
            name: bestMatch.template.name,
            templateId: bestMatch.template.id,
            category: bestMatch.template.category,
            hero: bestMatch.template.hero,
            similarity: bestMatch.similarity,
            position: slot.position,
            slotIndex: slot.index,
            region: regionName,
            metadata: bestMatch.template.metadata
          });
          
          console.log(`[TEMPLATE-MATCHING] Match encontrado: ${bestMatch.template.name} (${(bestMatch.similarity * 100).toFixed(1)}%)`);
        }
      }
    }
    
    const processingTime = performance.now() - startTime;
    
    console.log(`[TEMPLATE-MATCHING] Análise concluída em ${processingTime.toFixed(0)}ms`);
    console.log(`[TEMPLATE-MATCHING] ${detectedItems.length} itens detectados`);
    
    return {
      success: true,
      detectedItems,
      processingTime,
      templatesUsed: templateCache.size
    };
    
  } catch (error) {
    console.error('[TEMPLATE-MATCHING] Erro na análise:', error);
    return {
      success: false,
      error: error.message,
      detectedItems: []
    };
  }
};

/**
 * Detecta região clicada para criar template
 */
export const detectClickedRegion = (frameData, clickX, clickY, frameWidth, frameHeight) => {
  // Normalizar coordenadas do clique
  const normalizedX = clickX / frameWidth;
  const normalizedY = clickY / frameHeight;
  
  // Estimar tamanho do slot baseado na região
  const slotWidth = 0.07; // ~7% da largura
  const slotHeight = 0.12; // ~12% da altura
  
  return {
    x: normalizedX - slotWidth / 2,
    y: normalizedY - slotHeight / 2,
    width: slotWidth,
    height: slotHeight
  };
};

/**
 * Status do serviço
 */
export const getStatus = () => ({
  initialized: isInitialized,
  templateCount: templateCache.size,
  config: CONFIG
});

export default {
  initTemplateMatching,
  saveTemplate,
  deleteTemplate,
  getAllTemplates,
  createTemplateFromRegion,
  analyzeFrame,
  detectClickedRegion,
  getStatus,
  CONFIG
};
