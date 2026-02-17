#!/usr/bin/env node
/**
 * scrape-builds.js - Script para coletar builds do bazaar-builds.net
 * 
 * Uso: node scripts/scrape-builds.js [opções]
 * 
 * Opções:
 *   --hero=<nome>     Scraping apenas de um herói específico
 *   --pages=<n>       Número máximo de páginas por herói (default: 10)
 *   --output=<file>   Arquivo de saída (default: scraped-builds.json)
 *   --all-time        Incluir builds de todos os tempos (default: últimos 6 meses)
 * 
 * Requer: npm install puppeteer
 * 
 * @version 1.0.1 - ES Modules
 */

import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// ES Module equivalents for __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configurações
const BASE_URL = 'https://bazaar-builds.net';
const HERO_URLS = {
  vanessa: `${BASE_URL}/category/builds/vanessa-builds/`,
  dooley: `${BASE_URL}/category/builds/dooley-builds/`,
  pygmalien: `${BASE_URL}/category/builds/pygmalien-builds/`,
  mak: `${BASE_URL}/category/builds/mak-builds/`,
  stelle: `${BASE_URL}/category/builds/stelle-builds/`,
  jules: `${BASE_URL}/category/builds/jules-builds/`
};

// Parse argumentos
const args = process.argv.slice(2).reduce((acc, arg) => {
  const [key, value] = arg.replace('--', '').split('=');
  acc[key] = value || true;
  return acc;
}, {});

const config = {
  hero: args.hero || null,
  maxPages: parseInt(args.pages) || 10,
  outputFile: args.output || 'public/scraped-builds.json',
  sixMonthsOnly: !args['all-time'],
  delayMs: 1500
};

console.log('🚀 Bazaar Builds Scraper v1.0.1');
console.log('================================');
console.log('Configuração:', JSON.stringify(config, null, 2));
console.log('');

// Regex para parsear títulos
const TITLE_REGEX = /^(.+?)\s+(Vanessa|Dooley|Pygmalien|Mak|Stelle|Jules)\s+(\d+-\d+)\s+Build(?:\s+#(\d+)\s+Legend)?\s*[-–]\s*(.+)$/i;

function parseBuildTitle(title) {
  const match = title.match(TITLE_REGEX);
  if (!match) return null;
  
  const [, buildType, hero, score, legendRank, player] = match;
  const [wins, losses] = score.split('-').map(Number);
  
  return {
    buildType: buildType.trim(),
    hero: hero.toLowerCase(),
    score,
    wins,
    losses,
    legendRank: legendRank ? parseInt(legendRank) : null,
    player: player.trim()
  };
}

function isWithinSixMonths(dateStr) {
  if (!dateStr) return true;
  const buildDate = new Date(dateStr);
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  return buildDate >= sixMonthsAgo;
}

async function scrapeListPage(page, url) {
  console.log(`📄 Acessando: ${url}`);
  
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
  
  const builds = await page.evaluate(() => {
    const results = [];
    
    // Buscar todos os links que parecem ser builds
    const allLinks = document.querySelectorAll('a[href*="bazaar-builds.net/"]');
    const seenUrls = new Set();
    
    allLinks.forEach(link => {
      const url = link.href;
      
      // Ignorar links de categoria, tag, página
      if (url.includes('/category/') || 
          url.includes('/tag/') || 
          url.includes('/page/') ||
          url.includes('#') ||
          url === 'https://bazaar-builds.net/' ||
          url.includes('discord') ||
          url.includes('submit') ||
          url.includes('patreon') ||
          url.includes('twitter') ||
          url.includes('reddit') ||
          seenUrls.has(url)) {
        return;
      }
      
      // Pegar título do link ou de elemento próximo
      let title = link.textContent.trim();
      
      // Se o link é uma imagem, procurar título em elemento irmão ou pai
      if (!title || title.length < 10) {
        const parent = link.closest('article') || link.closest('.elementor-post') || link.parentElement;
        if (parent) {
          const titleEl = parent.querySelector('h2, h3, .elementor-post__title');
          if (titleEl) {
            title = titleEl.textContent.trim();
          }
        }
      }
      
      // Verificar se parece um título de build válido
      if (title && title.includes('Build') && title.match(/\d+-\d+/)) {
        seenUrls.add(url);
        
        // Pegar thumbnail
        const img = link.querySelector('img') || link.closest('article')?.querySelector('img');
        
        results.push({
          url,
          title,
          thumbnail: img ? img.src : null
        });
      }
    });
    
    return results;
  });
  
  console.log(`   Encontradas: ${builds.length} builds`);
  return builds;
}

async function scrapeBuildPage(page, buildInfo) {
  console.log(`   🔍 Processando: ${buildInfo.title.substring(0, 50)}...`);
  
  try {
    await page.goto(buildInfo.url, { waitUntil: 'networkidle2', timeout: 30000 });
    
    const details = await page.evaluate(() => {
      // Data de publicação
      const timeEl = document.querySelector('time[datetime]');
      const publishedAt = timeEl ? timeEl.getAttribute('datetime') : null;
      
      // Itens (das tags)
      const itemTags = document.querySelectorAll('a[href*="/tag/"]');
      const items = [];
      const seenItems = new Set();
      
      itemTags.forEach(tag => {
        const href = tag.href;
        if (!href.includes('/tag/')) return;
        
        const slug = href.split('/tag/')[1].replace(/\/$/, '');
        const name = tag.textContent.trim();
        
        // Evitar duplicatas
        if (seenItems.has(slug)) return;
        seenItems.add(slug);
        
        // Filtrar tags que não são itens (categorias, etc)
        if (name.length > 2 && !name.includes('Build') && !name.includes('Legend')) {
          items.push({ slug, name });
        }
      });
      
      // Imagem principal - procurar a maior imagem no conteúdo
      let imageUrl = null;
      const contentImages = document.querySelectorAll('.entry-content img, .elementor-widget-image img, article img');
      contentImages.forEach(img => {
        const src = img.src;
        if (src && !src.includes('150x150') && !src.includes('logo') && !imageUrl) {
          imageUrl = src;
        }
      });
      
      // Quote do jogador
      let quote = '';
      const headers = document.querySelectorAll('h2, h3');
      headers.forEach(h => {
        const text = h.textContent.toLowerCase();
        if (text.includes('quote') || text.includes('player')) {
          let nextEl = h.nextElementSibling;
          while (nextEl && nextEl.tagName !== 'H2' && nextEl.tagName !== 'H3') {
            if (nextEl.tagName === 'P' && nextEl.textContent.trim()) {
              quote = nextEl.textContent.trim();
              break;
            }
            nextEl = nextEl.nextElementSibling;
          }
        }
      });
      
      // Categorias
      const categories = [];
      document.querySelectorAll('a[href*="/category/"]').forEach(a => {
        const cat = a.textContent.trim();
        if (cat && !categories.includes(cat) && cat !== 'Builds') {
          categories.push(cat);
        }
      });
      
      return { publishedAt, items, imageUrl, quote, categories };
    });
    
    return details;
  } catch (error) {
    console.error(`   ❌ Erro ao processar: ${error.message}`);
    return null;
  }
}

async function scrapeHero(browser, heroId, heroUrl) {
  console.log(`\n👤 Scraping ${heroId.toUpperCase()}`);
  console.log('─'.repeat(40));
  
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
  
  const builds = [];
  let pageNum = 1;
  let hasMore = true;
  let consecutiveOldBuilds = 0;
  
  while (hasMore && pageNum <= config.maxPages) {
    const pageUrl = pageNum === 1 ? heroUrl : `${heroUrl}page/${pageNum}/`;
    
    try {
      const pageBuilds = await scrapeListPage(page, pageUrl);
      
      if (pageBuilds.length === 0) {
        console.log(`   📭 Nenhuma build encontrada na página ${pageNum}`);
        hasMore = false;
        break;
      }
      
      // Processar cada build
      for (const buildInfo of pageBuilds) {
        const parsed = parseBuildTitle(buildInfo.title);
        if (!parsed) {
          console.log(`   ⚠️ Título não reconhecido: ${buildInfo.title.substring(0, 40)}...`);
          continue;
        }
        
        // Pequeno delay para não sobrecarregar o servidor
        await new Promise(r => setTimeout(r, config.delayMs));
        
        const details = await scrapeBuildPage(page, buildInfo);
        if (!details) continue;
        
        // Verificar se está dentro de 6 meses
        if (config.sixMonthsOnly && details.publishedAt && !isWithinSixMonths(details.publishedAt)) {
          console.log(`   ⏭️ Build antiga (${details.publishedAt?.split('T')[0]})`);
          consecutiveOldBuilds++;
          
          // Se encontrar 3 builds antigas seguidas, provavelmente já passamos do período
          if (consecutiveOldBuilds >= 3) {
            console.log(`   🛑 Muitas builds antigas, parando...`);
            hasMore = false;
            break;
          }
          continue;
        }
        
        consecutiveOldBuilds = 0; // Reset counter
        
        // Construir objeto da build
        const build = {
          id: `bb-${heroId}-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 5)}`,
          sourceUrl: buildInfo.url,
          sourceId: buildInfo.url.split('/').filter(Boolean).pop(),
          title: buildInfo.title,
          thumbnail: buildInfo.thumbnail,
          buildType: parsed.buildType,
          hero: parsed.hero,
          player: parsed.player,
          score: parsed.score,
          wins: parsed.wins,
          losses: parsed.losses,
          legendRank: parsed.legendRank,
          items: details.items.map(i => i.name),
          itemSlugs: details.items.map(i => i.slug),
          skills: [], // TODO: Extrair skills do print via OCR
          imageUrl: details.imageUrl,
          quote: details.quote,
          categories: details.categories,
          publishedAt: details.publishedAt,
          scrapedAt: new Date().toISOString()
        };
        
        builds.push(build);
        console.log(`   ✅ ${build.score} - ${build.buildType} (${build.items.length} itens)`);
      }
      
      pageNum++;
      
    } catch (error) {
      console.error(`   ❌ Erro na página ${pageNum}: ${error.message}`);
      pageNum++; // Tentar próxima página mesmo com erro
    }
  }
  
  await page.close();
  console.log(`   📊 Total para ${heroId}: ${builds.length} builds`);
  
  return builds;
}

async function main() {
  const startTime = Date.now();
  
  console.log('🌐 Iniciando navegador...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const allBuilds = [];
  const heroesToScrape = config.hero 
    ? { [config.hero]: HERO_URLS[config.hero] }
    : HERO_URLS;
  
  if (config.hero && !HERO_URLS[config.hero]) {
    console.error(`❌ Herói não encontrado: ${config.hero}`);
    console.log('Heróis disponíveis:', Object.keys(HERO_URLS).join(', '));
    await browser.close();
    process.exit(1);
  }
  
  for (const [heroId, heroUrl] of Object.entries(heroesToScrape)) {
    const heroBuilds = await scrapeHero(browser, heroId, heroUrl);
    allBuilds.push(...heroBuilds);
  }
  
  await browser.close();
  
  // Estatísticas
  const stats = {
    totalBuilds: allBuilds.length,
    byHero: {},
    byBuildType: {},
    avgLosses: 0
  };
  
  allBuilds.forEach(build => {
    stats.byHero[build.hero] = (stats.byHero[build.hero] || 0) + 1;
    stats.byBuildType[build.buildType] = (stats.byBuildType[build.buildType] || 0) + 1;
    stats.avgLosses += build.losses;
  });
  
  if (allBuilds.length > 0) {
    stats.avgLosses = (stats.avgLosses / allBuilds.length).toFixed(2);
  }
  
  // Salvar resultado
  const output = {
    version: '1.0.0',
    scrapedAt: new Date().toISOString(),
    config: {
      sixMonthsOnly: config.sixMonthsOnly,
      maxPagesPerHero: config.maxPages
    },
    stats,
    builds: allBuilds
  };
  
  // Resolver caminho relativo ao projeto
  const projectRoot = path.resolve(__dirname, '..');
  const outputPath = path.resolve(projectRoot, config.outputFile);
  
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
  
  const duration = ((Date.now() - startTime) / 1000).toFixed(1);
  
  console.log('\n');
  console.log('═'.repeat(50));
  console.log('📊 RESULTADO DO SCRAPING');
  console.log('═'.repeat(50));
  console.log(`Total de builds: ${allBuilds.length}`);
  console.log(`Por herói:`, stats.byHero);
  console.log(`Tipos mais comuns:`, Object.entries(stats.byBuildType).sort((a,b) => b[1]-a[1]).slice(0, 5));
  console.log(`Média de derrotas: ${stats.avgLosses}`);
  console.log(`Tempo total: ${duration}s`);
  console.log(`Arquivo salvo: ${outputPath}`);
  console.log('═'.repeat(50));
}

main().catch(error => {
  console.error('❌ Erro fatal:', error);
  process.exit(1);
});
