/**
 * Template Import Service
 * Importa templates de fontes externas como howbazaar.gg
 */

import { saveTemplate, getAllTemplates } from './templateMatching';

/**
 * Baixa uma imagem de uma URL e converte para base64
 */
const fetchImageAsBase64 = async (url) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Normalizar para tamanho padrão
        canvas.width = 80;
        canvas.height = 100;
        
        ctx.drawImage(img, 0, 0, 80, 100);
        const base64 = canvas.toDataURL('image/png');
        resolve(base64);
      } catch (e) {
        reject(e);
      }
    };
    
    img.onerror = () => reject(new Error('Falha ao carregar imagem'));
    
    // Timeout de 10 segundos
    setTimeout(() => reject(new Error('Timeout')), 10000);
    
    img.src = url;
  });
};

/**
 * Importa itens do formato da API do howbazaar.gg
 */
export const importFromHowBazaarAPI = async (jsonData, options = {}) => {
  console.log('[IMPORT] Iniciando importação da API howbazaar.gg...');
  
  const {
    skipExisting = true,
    onProgress = null,
    maxItems = null, // null = todos
    batchSize = 10 // Processa em lotes para não travar
  } = options;
  
  let items;
  
  try {
    items = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
  } catch (e) {
    console.error('[IMPORT] Erro ao parsear JSON:', e);
    return { success: false, error: 'JSON inválido' };
  }
  
  if (!Array.isArray(items)) {
    return { success: false, error: 'JSON deve ser um array de itens' };
  }
  
  // Limitar quantidade se especificado
  if (maxItems) {
    items = items.slice(0, maxItems);
  }
  
  console.log('[IMPORT] Itens para importar:', items.length);
  
  const existingTemplates = getAllTemplates();
  const existingNames = new Set(existingTemplates.map(t => t.name.toLowerCase()));
  
  let imported = 0;
  let skipped = 0;
  let errors = 0;
  const errorDetails = [];
  
  // Processar em lotes
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    
    try {
      // Verificar se já existe
      if (skipExisting && existingNames.has(item.name.toLowerCase())) {
        console.log('[IMPORT] Pulando existente:', item.name);
        skipped++;
        
        if (onProgress) {
          onProgress({
            current: i + 1,
            total: items.length,
            imported,
            skipped,
            errors,
            currentItem: item.name,
            status: 'skipped'
          });
        }
        continue;
      }
      
      // Verificar se tem URL de imagem
      if (!item.imageUrl) {
        console.log('[IMPORT] Sem URL de imagem:', item.name);
        errors++;
        errorDetails.push({ name: item.name, error: 'Sem URL de imagem' });
        continue;
      }
      
      // Atualizar progresso antes de baixar
      if (onProgress) {
        onProgress({
          current: i + 1,
          total: items.length,
          imported,
          skipped,
          errors,
          currentItem: item.name,
          status: 'downloading'
        });
      }
      
      // Baixar imagem e converter para base64
      let imageData;
      try {
        imageData = await fetchImageAsBase64(item.imageUrl);
      } catch (imgError) {
        console.log('[IMPORT] Erro ao baixar imagem:', item.name, imgError.message);
        errors++;
        errorDetails.push({ name: item.name, error: imgError.message });
        continue;
      }
      
      // Mapear hero
      let hero = item.hero?.toLowerCase() || 'all';
      if (hero === 'common') hero = 'all';
      
      // Mapear categoria baseado nas tags ou tipo
      let category = item.type || 'item';
      if (item.tags?.includes('Weapon')) category = 'weapon';
      else if (item.tags?.includes('Apparel')) category = 'armor';
      else if (item.tags?.includes('Food')) category = 'consumable';
      else if (item.tags?.includes('Potion')) category = 'consumable';
      else if (item.tags?.includes('Tool')) category = 'accessory';
      else if (item.tags?.includes('Friend')) category = 'accessory';
      
      // Criar template
      const template = {
        id: `howbazaar_${item.type || 'item'}_${item.id}`,
        name: item.name,
        hero: hero,
        category: category,
        imageData: imageData,
        histogram: null,
        createdAt: Date.now(),
        metadata: {
          source: 'howbazaar.gg',
          sourceId: item.id,
          sourceUrl: item.imageUrl,
          size: item.size,
          tags: item.tags,
          type: item.type || 'item',
          importedAt: Date.now()
        }
      };
      
      await saveTemplate(template);
      imported++;
      existingNames.add(item.name.toLowerCase()); // Evitar duplicatas no mesmo import
      
      console.log('[IMPORT] Importado:', item.name);
      
      if (onProgress) {
        onProgress({
          current: i + 1,
          total: items.length,
          imported,
          skipped,
          errors,
          currentItem: item.name,
          status: 'imported'
        });
      }
      
      // Pequena pausa a cada lote para não travar a UI
      if ((i + 1) % batchSize === 0) {
        await new Promise(r => setTimeout(r, 50));
      }
      
    } catch (e) {
      console.error('[IMPORT] Erro em', item.name, ':', e);
      errors++;
      errorDetails.push({ name: item.name, error: e.message });
    }
  }
  
  console.log('[IMPORT] Concluído - Importados:', imported, 'Pulados:', skipped, 'Erros:', errors);
  
  return {
    success: true,
    imported,
    skipped,
    errors,
    total: items.length,
    errorDetails: errorDetails.slice(0, 20) // Primeiros 20 erros
  };
};

/**
 * Script para console do howbazaar.gg - Baixa TUDO (items, skills, merchants)
 */
export const SCRAPER_SCRIPT = `
// Cole no console do howbazaar.gg - Baixa items, skills e merchants
(async function() {
  console.log('Baixando dados...');
  
  const [itemsRes, skillsRes, merchantsRes] = await Promise.all([
    fetch('https://www.howbazaar.gg/api/items').then(r => r.json()),
    fetch('https://www.howbazaar.gg/api/skills').then(r => r.json()),
    fetch('https://www.howbazaar.gg/api/merchants').then(r => r.json())
  ]);
  
  const items = itemsRes.data.map(i => ({
    id: i.id, name: i.name, hero: i.heroes?.[0] || 'Common',
    size: i.size, tags: i.tags, type: 'item',
    imageUrl: 'https://howbazaar-images.b-cdn.net/images/items/' + i.id + '.avif'
  }));
  
  const skills = skillsRes.data.map(i => ({
    id: i.id, name: i.name, hero: i.heroes?.[0] || 'Common',
    size: i.size, tags: i.tags, type: 'skill',
    imageUrl: 'https://howbazaar-images.b-cdn.net/images/skills/' + i.id + '.avif'
  }));
  
  const merchants = merchantsRes.data.map(i => ({
    id: i.id, name: i.name, hero: i.heroes?.[0] || 'Common',
    tags: [], type: 'merchant',
    imageUrl: 'https://howbazaar-images.b-cdn.net/images/merchants/' + i.id + '.avif'
  }));
  
  const all = [...items, ...skills, ...merchants];
  
  const blob = new Blob([JSON.stringify(all, null, 2)], {type: 'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'bazaar-all-data.json';
  a.click();
  
  console.log('Download: ' + items.length + ' items, ' + skills.length + ' skills, ' + merchants.length + ' merchants');
})();
`;

/**
 * HTML para download (alternativa ao script de console)
 */
export const DOWNLOADER_HTML = `
<!DOCTYPE html>
<html>
<head><title>Download Bazaar Data</title></head>
<body style="font-family: Arial; padding: 20px; background: #1a1a2e; color: white;">
<h1>Baixar dados do Bazaar</h1>
<p>Clique no botao para baixar items, skills e merchants</p>
<button onclick="baixar()" style="padding: 15px 30px; font-size: 18px; cursor: pointer; margin: 5px;">
  Baixar TUDO (Items + Skills + Merchants)
</button>
<br><br>
<button onclick="baixarItems()" style="padding: 10px 20px; cursor: pointer; margin: 5px;">
  Apenas Items
</button>
<button onclick="baixarSkills()" style="padding: 10px 20px; cursor: pointer; margin: 5px;">
  Apenas Skills
</button>
<button onclick="baixarMerchants()" style="padding: 10px 20px; cursor: pointer; margin: 5px;">
  Apenas Merchants
</button>
<p id="status"></p>
<script>
async function baixar() {
  document.getElementById('status').innerText = 'Baixando...';
  try {
    const [itemsRes, skillsRes, merchantsRes] = await Promise.all([
      fetch('https://www.howbazaar.gg/api/items').then(r => r.json()),
      fetch('https://www.howbazaar.gg/api/skills').then(r => r.json()),
      fetch('https://www.howbazaar.gg/api/merchants').then(r => r.json())
    ]);
    
    const items = itemsRes.data.map(i => ({
      id: i.id, name: i.name, hero: i.heroes?.[0] || 'Common',
      size: i.size, tags: i.tags, type: 'item',
      imageUrl: 'https://howbazaar-images.b-cdn.net/images/items/' + i.id + '.avif'
    }));
    
    const skills = skillsRes.data.map(i => ({
      id: i.id, name: i.name, hero: i.heroes?.[0] || 'Common',
      size: i.size, tags: i.tags, type: 'skill',
      imageUrl: 'https://howbazaar-images.b-cdn.net/images/skills/' + i.id + '.avif'
    }));
    
    const merchants = merchantsRes.data.map(i => ({
      id: i.id, name: i.name, hero: i.heroes?.[0] || 'Common',
      tags: [], type: 'merchant',
      imageUrl: 'https://howbazaar-images.b-cdn.net/images/merchants/' + i.id + '.avif'
    }));
    
    const all = [...items, ...skills, ...merchants];
    download(all, 'bazaar-all-data.json');
    document.getElementById('status').innerText = items.length + ' items + ' + skills.length + ' skills + ' + merchants.length + ' merchants baixados!';
  } catch(e) {
    document.getElementById('status').innerText = 'Erro: ' + e.message;
  }
}

async function baixarItems() {
  document.getElementById('status').innerText = 'Baixando items...';
  try {
    const res = await fetch('https://www.howbazaar.gg/api/items').then(r => r.json());
    const items = res.data.map(i => ({
      id: i.id, name: i.name, hero: i.heroes?.[0] || 'Common',
      size: i.size, tags: i.tags, type: 'item',
      imageUrl: 'https://howbazaar-images.b-cdn.net/images/items/' + i.id + '.avif'
    }));
    download(items, 'bazaar-items.json');
    document.getElementById('status').innerText = items.length + ' items baixados!';
  } catch(e) {
    document.getElementById('status').innerText = 'Erro: ' + e.message;
  }
}

async function baixarSkills() {
  document.getElementById('status').innerText = 'Baixando skills...';
  try {
    const res = await fetch('https://www.howbazaar.gg/api/skills').then(r => r.json());
    const skills = res.data.map(i => ({
      id: i.id, name: i.name, hero: i.heroes?.[0] || 'Common',
      size: i.size, tags: i.tags, type: 'skill',
      imageUrl: 'https://howbazaar-images.b-cdn.net/images/skills/' + i.id + '.avif'
    }));
    download(skills, 'bazaar-skills.json');
    document.getElementById('status').innerText = skills.length + ' skills baixados!';
  } catch(e) {
    document.getElementById('status').innerText = 'Erro: ' + e.message;
  }
}

async function baixarMerchants() {
  document.getElementById('status').innerText = 'Baixando merchants...';
  try {
    const res = await fetch('https://www.howbazaar.gg/api/merchants').then(r => r.json());
    const merchants = res.data.map(i => ({
      id: i.id, name: i.name, hero: i.heroes?.[0] || 'Common',
      tags: [], type: 'merchant',
      imageUrl: 'https://howbazaar-images.b-cdn.net/images/merchants/' + i.id + '.avif'
    }));
    download(merchants, 'bazaar-merchants.json');
    document.getElementById('status').innerText = merchants.length + ' merchants baixados!';
  } catch(e) {
    document.getElementById('status').innerText = 'Erro: ' + e.message;
  }
}

function download(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}
<\/script>
</body>
</html>
`;

// Manter compatibilidade com versão anterior
export const SCRAPER_SCRIPT_V2 = SCRAPER_SCRIPT;

export const importTemplatesFromJSON = importFromHowBazaarAPI;

export default {
  SCRAPER_SCRIPT,
  SCRAPER_SCRIPT_V2,
  DOWNLOADER_HTML,
  importTemplatesFromJSON,
  importFromHowBazaarAPI
};
