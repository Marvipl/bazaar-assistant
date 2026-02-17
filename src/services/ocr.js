/**
 * Serviço de OCR com Tesseract.js
 * Reconhecimento de itens e texto na tela do jogo
 */

import Tesseract from 'tesseract.js';

// Estado do worker OCR
let worker = null;
let isInitialized = false;

// Cache de resultados para evitar processamento duplicado
const resultCache = new Map();
const CACHE_MAX_SIZE = 100;
const CACHE_TTL = 5000; // 5 segundos

/**
 * Inicializa o worker do Tesseract
 */
export async function initOCR(onProgress = () => {}) {
  if (isInitialized && worker) {
    console.log('[OCR] Worker já inicializado');
    return worker;
  }
  
  console.log('[OCR] Inicializando worker Tesseract...');
  
  try {
    worker = await Tesseract.createWorker('eng', 1, {
      logger: (m) => {
        console.log('[OCR] Progress:', m.status, Math.round(m.progress * 100) + '%');
        onProgress(m);
      }
    });
    
    // Configura parâmetros para melhor reconhecimento de texto de jogos
    await worker.setParameters({
      tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 +-\'',
      tessedit_pageseg_mode: Tesseract.PSM.SPARSE_TEXT,
      preserve_interword_spaces: '1'
    });
    
    isInitialized = true;
    console.log('[OCR] Worker inicializado com sucesso');
    
    return worker;
  } catch (error) {
    console.error('[OCR] Erro ao inicializar worker:', error);
    throw error;
  }
}

/**
 * Termina o worker
 */
export async function terminateOCR() {
  if (worker) {
    console.log('[OCR] Terminando worker...');
    await worker.terminate();
    worker = null;
    isInitialized = false;
    console.log('[OCR] Worker terminado');
  }
}

/**
 * Gera hash simples para cache
 */
function generateCacheKey(imageData) {
  // Hash simples baseado em amostragem de pixels
  if (typeof imageData === 'string') {
    return imageData.substring(0, 100);
  }
  return Date.now().toString();
}

/**
 * Verifica e limpa cache
 */
function checkCache(key) {
  const cached = resultCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    console.log('[OCR] Cache hit');
    return cached.result;
  }
  
  // Limpa entradas antigas se o cache estiver cheio
  if (resultCache.size > CACHE_MAX_SIZE) {
    const now = Date.now();
    for (const [k, v] of resultCache) {
      if (now - v.timestamp > CACHE_TTL) {
        resultCache.delete(k);
      }
    }
  }
  
  return null;
}

/**
 * Reconhece texto em uma imagem
 */
export async function recognizeText(imageData, options = {}) {
  console.log('[OCR] Iniciando reconhecimento de texto...');
  
  // Verifica cache
  const cacheKey = generateCacheKey(imageData);
  const cached = checkCache(cacheKey);
  if (cached) return cached;
  
  // Garante que o worker está inicializado
  if (!isInitialized) {
    await initOCR();
  }
  
  try {
    const startTime = Date.now();
    
    const result = await worker.recognize(imageData, {
      rectangle: options.region || undefined
    });
    
    const duration = Date.now() - startTime;
    console.log(`[OCR] Reconhecimento concluído em ${duration}ms`);
    console.log('[OCR] Confiança média:', Math.round(result.data.confidence) + '%');
    console.log('[OCR] Palavras encontradas:', result.data.words?.length || 0);
    
    // Log do texto completo para debugging
    const fullText = result.data.text || '';
    console.log('[OCR] === TEXTO COMPLETO DETECTADO ===');
    console.log(fullText);
    console.log('[OCR] === FIM DO TEXTO ===');
    console.log('[OCR] Tamanho do texto:', fullText.length, 'caracteres');
    
    const processedResult = {
      text: result.data.text,
      confidence: result.data.confidence,
      words: result.data.words.map(w => ({
        text: w.text,
        confidence: w.confidence,
        bbox: w.bbox
      })),
      duration
    };
    
    // Salva no cache
    resultCache.set(cacheKey, {
      result: processedResult,
      timestamp: Date.now()
    });
    
    return processedResult;
  } catch (error) {
    console.error('[OCR] Erro no reconhecimento:', error);
    throw error;
  }
}

/**
 * Extrai possíveis nomes de itens do texto
 */
export function extractItemNames(ocrResult, itemDatabase = []) {
  console.log('[OCR] Extraindo nomes de itens...');
  
  const text = ocrResult.text.toLowerCase();
  const words = ocrResult.words || [];
  
  const foundItems = [];
  
  // Busca por correspondência exata e parcial
  for (const item of itemDatabase) {
    const itemNameLower = item.name.toLowerCase();
    
    // Correspondência exata
    if (text.includes(itemNameLower)) {
      foundItems.push({
        item,
        matchType: 'exact',
        confidence: 95
      });
      continue;
    }
    
    // Correspondência parcial (pelo menos 70% das palavras)
    const itemWords = itemNameLower.split(' ');
    const matchedWords = itemWords.filter(w => text.includes(w));
    const matchRatio = matchedWords.length / itemWords.length;
    
    if (matchRatio >= 0.7) {
      foundItems.push({
        item,
        matchType: 'partial',
        confidence: Math.round(matchRatio * 80),
        matchedWords
      });
    }
  }
  
  // Ordena por confiança
  foundItems.sort((a, b) => b.confidence - a.confidence);
  
  console.log(`[OCR] ${foundItems.length} itens encontrados`);
  return foundItems;
}

/**
 * Extrai números da tela (gold, HP, etc)
 */
export function extractNumbers(ocrResult) {
  console.log('[OCR] Extraindo números...');
  
  const numbers = [];
  const numberPattern = /\d+/g;
  
  for (const word of (ocrResult.words || [])) {
    const matches = word.text.match(numberPattern);
    if (matches) {
      matches.forEach(num => {
        numbers.push({
          value: parseInt(num, 10),
          confidence: word.confidence,
          bbox: word.bbox
        });
      });
    }
  }
  
  console.log(`[OCR] ${numbers.length} números encontrados`);
  return numbers;
}

/**
 * Analisa uma região específica da tela
 */
export async function analyzeRegion(imageData, region, type = 'text') {
  console.log(`[OCR] Analisando região ${type}:`, region);
  
  const result = await recognizeText(imageData, { region });
  
  switch (type) {
    case 'items':
      return extractItemNames(result);
    case 'numbers':
      return extractNumbers(result);
    case 'text':
    default:
      return result;
  }
}

/**
 * Pré-processa imagem para melhor OCR
 * Retorna canvas com imagem processada
 */
export function preprocessImage(imageData, options = {}) {
  console.log('[OCR] Pré-processando imagem...');
  
  const {
    contrast = 1.2,
    brightness = 1.1,
    grayscale = true,
    threshold = 128
  } = options;
  
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Desenha imagem original
      ctx.drawImage(img, 0, 0);
      
      // Obtém dados dos pixels
      const imageDataObj = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageDataObj.data;
      
      // Processa cada pixel
      for (let i = 0; i < data.length; i += 4) {
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];
        
        // Aplica contraste
        r = Math.min(255, Math.max(0, ((r - 128) * contrast) + 128));
        g = Math.min(255, Math.max(0, ((g - 128) * contrast) + 128));
        b = Math.min(255, Math.max(0, ((b - 128) * contrast) + 128));
        
        // Aplica brilho
        r = Math.min(255, r * brightness);
        g = Math.min(255, g * brightness);
        b = Math.min(255, b * brightness);
        
        // Converte para grayscale se necessário
        if (grayscale) {
          const gray = 0.299 * r + 0.587 * g + 0.114 * b;
          r = g = b = gray;
        }
        
        // Aplica threshold para binarização
        if (threshold > 0) {
          const value = r > threshold ? 255 : 0;
          r = g = b = value;
        }
        
        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;
      }
      
      ctx.putImageData(imageDataObj, 0, 0);
      
      console.log('[OCR] Pré-processamento concluído');
      resolve(canvas.toDataURL('image/png'));
    };
    
    img.onerror = () => {
      console.error('[OCR] Erro ao carregar imagem');
      reject(new Error('Failed to load image'));
    };
    
    img.src = imageData;
  });
}

/**
 * Pipeline completo de análise de frame do jogo
 */
export async function analyzeGameFrame(frameData, itemDatabase = []) {
  console.log('[OCR] Iniciando análise completa de frame...');
  
  const startTime = Date.now();
  const analysis = {
    timestamp: Date.now(),
    items: [],
    numbers: [],
    text: '',      // Alias para compatibilidade
    rawText: '',   // Texto original
    confidence: 0,
    processingTime: 0
  };
  
  try {
    // Pré-processa a imagem
    const processedImage = await preprocessImage(frameData, {
      contrast: 1.3,
      brightness: 1.1,
      grayscale: true,
      threshold: 0 // Desativa binarização para manter mais detalhes
    });
    
    // Reconhece texto
    const ocrResult = await recognizeText(processedImage);
    
    // Armazena texto em ambas propriedades
    analysis.text = ocrResult.text;
    analysis.rawText = ocrResult.text;
    analysis.confidence = ocrResult.confidence;
    
    console.log('[OCR] Texto extraído para análise:', analysis.text?.length || 0, 'chars');
    
    // Extrai itens
    analysis.items = extractItemNames(ocrResult, itemDatabase);
    
    // Extrai números
    analysis.numbers = extractNumbers(ocrResult);
    
    analysis.processingTime = Date.now() - startTime;
    
    console.log('[OCR] Análise completa:', {
      textLength: analysis.text?.length || 0,
      items: analysis.items.length,
      numbers: analysis.numbers.length,
      confidence: Math.round(analysis.confidence) + '%',
      time: analysis.processingTime + 'ms'
    });
    
    return analysis;
  } catch (error) {
    console.error('[OCR] Erro na análise:', error);
    analysis.error = error.message;
    analysis.processingTime = Date.now() - startTime;
    return analysis;
  }
}

/**
 * Status do serviço OCR
 */
export function getOCRStatus() {
  return {
    initialized: isInitialized,
    hasWorker: worker !== null,
    cacheSize: resultCache.size,
    cacheMaxSize: CACHE_MAX_SIZE
  };
}

export default {
  initOCR,
  terminateOCR,
  recognizeText,
  extractItemNames,
  extractNumbers,
  analyzeRegion,
  preprocessImage,
  analyzeGameFrame,
  getOCRStatus
};
