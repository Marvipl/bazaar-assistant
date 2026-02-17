/**
 * buildScraper.js - Serviço de Scraping de Builds do bazaar-builds.net
 * Coleta builds de 10 vitórias para alimentar o sistema de recomendações
 * @version 1.0.0
 * 
 * NOTA: Este scraper deve ser executado via Node.js localmente ou
 * os dados podem ser importados manualmente via JSON
 */

// URLs base do site
const BASE_URL = 'https://bazaar-builds.net';
const CATEGORY_URLS = {
  vanessa: `${BASE_URL}/category/builds/vanessa-builds/`,
  dooley: `${BASE_URL}/category/builds/dooley-builds/`,
  pygmalien: `${BASE_URL}/category/builds/pygmalien-builds/`,
  mak: `${BASE_URL}/category/builds/mak-builds/`,
  stelle: `${BASE_URL}/category/builds/stelle-builds/`,
  jules: `${BASE_URL}/category/builds/jules-builds/`
};

// Regex para extrair informações do título
// Exemplo: "Burn Stelle 10-0 Build – Enzth" ou "Poison Mak 10-2 Build #3200 Legend - coolfrostyone"
const TITLE_REGEX = /^(.+?)\s+(Vanessa|Dooley|Pygmalien|Mak|Stelle|Jules)\s+(\d+-\d+)\s+Build(?:\s+#(\d+)\s+Legend)?\s*[-–]\s*(.+)$/i;

/**
 * Parseia o título da build para extrair informações
 */
export function parseBuildTitle(title) {
  console.log('[BUILD-SCRAPER] Parseando título:', title);
  
  const match = title.match(TITLE_REGEX);
  if (!match) {
    console.warn('[BUILD-SCRAPER] Título não reconhecido:', title);
    return null;
  }
  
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

/**
 * Extrai itens das tags da página
 */
export function extractItemsFromTags(tagsHtml) {
  console.log('[BUILD-SCRAPER] Extraindo itens das tags');
  
  // Regex para encontrar links de tags de itens
  const tagRegex = /<a[^>]*href="[^"]*\/tag\/([^"\/]+)\/"[^>]*>([^<]+)<\/a>/gi;
  const items = [];
  let match;
  
  while ((match = tagRegex.exec(tagsHtml)) !== null) {
    const [, slug, name] = match;
    items.push({
      slug,
      name: name.trim()
    });
  }
  
  console.log('[BUILD-SCRAPER] Itens encontrados:', items.length);
  return items;
}

/**
 * Parseia uma data no formato "January 1, 2026"
 */
export function parseDate(dateStr) {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    console.warn('[BUILD-SCRAPER] Data inválida:', dateStr);
    return null;
  }
  return date.toISOString();
}

/**
 * Verifica se a build está dentro do período de 6 meses
 */
export function isWithinSixMonths(dateStr) {
  const buildDate = new Date(dateStr);
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  
  return buildDate >= sixMonthsAgo;
}

/**
 * Gera um ID único para a build
 */
export function generateBuildId(build) {
  const slug = `${build.hero}-${build.buildType}-${build.player}-${build.score}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  
  return `bb-${slug}-${Date.now().toString(36)}`;
}

/**
 * Estrutura de uma build parseada
 */
export const BUILD_SCHEMA = {
  id: '',              // ID único gerado
  sourceUrl: '',       // URL original no bazaar-builds.net
  sourceId: '',        // Slug da URL
  title: '',           // Título completo
  buildType: '',       // Tipo da build (Burn, Poison, Shield, etc.)
  hero: '',            // Herói (vanessa, dooley, etc.)
  player: '',          // Nome do jogador
  score: '',           // Score (10-0, 10-2, etc.)
  wins: 10,            // Número de vitórias
  losses: 0,           // Número de derrotas
  legendRank: null,    // Rank na legend (se disponível)
  items: [],           // Lista de itens usados
  skills: [],          // Lista de skills (se disponível)
  imageUrl: '',        // URL do print da build
  quote: '',           // Quote do jogador explicando a build
  publishedAt: '',     // Data de publicação
  scrapedAt: '',       // Data do scraping
  isRecent: true,      // Se está dentro dos últimos 6 meses
  tags: []             // Tags adicionais
};

/**
 * Classe principal do scraper
 * NOTA: Esta classe é para uso em Node.js com puppeteer ou similar
 */
export class BuildScraper {
  constructor(options = {}) {
    this.options = {
      maxPages: options.maxPages || 50,
      delayMs: options.delayMs || 1000,
      sixMonthsOnly: options.sixMonthsOnly !== false,
      ...options
    };
    
    this.builds = [];
    this.errors = [];
    this.stats = {
      pagesProcessed: 0,
      buildsFound: 0,
      buildsFiltered: 0,
      errors: 0
    };
    
    console.log('[BUILD-SCRAPER] Scraper inicializado com opções:', this.options);
  }
  
  /**
   * Processa uma página de listagem de builds
   * @param {string} html - HTML da página
   * @param {string} heroId - ID do herói
   */
  processListPage(html, heroId) {
    console.log('[BUILD-SCRAPER] Processando página de listagem para:', heroId);
    
    // Regex para encontrar links de builds
    const buildLinkRegex = /<a[^>]*href="(https:\/\/bazaar-builds\.net\/[^"]+)"[^>]*>\s*<img[^>]*>\s*<\/a>\s*[\s\S]*?<h3[^>]*>[\s\S]*?<a[^>]*>([^<]+)<\/a>/gi;
    
    const builds = [];
    let match;
    
    while ((match = buildLinkRegex.exec(html)) !== null) {
      const [, url, title] = match;
      
      // Ignorar links que não são de builds
      if (url.includes('/category/') || url.includes('/tag/')) continue;
      
      const parsed = parseBuildTitle(title);
      if (parsed) {
        builds.push({
          url,
          title,
          ...parsed
        });
      }
    }
    
    console.log('[BUILD-SCRAPER] Builds encontradas na página:', builds.length);
    return builds;
  }
  
  /**
   * Processa uma página individual de build
   * @param {string} html - HTML da página da build
   * @param {object} basicInfo - Informações básicas já extraídas
   */
  processBuildPage(html, basicInfo) {
    console.log('[BUILD-SCRAPER] Processando página de build:', basicInfo.title);
    
    // Extrair data
    const dateMatch = html.match(/<time[^>]*datetime="([^"]+)"[^>]*>/);
    const publishedAt = dateMatch ? dateMatch[1] : null;
    
    // Verificar se está dentro de 6 meses
    if (this.options.sixMonthsOnly && publishedAt && !isWithinSixMonths(publishedAt)) {
      console.log('[BUILD-SCRAPER] Build fora do período de 6 meses, ignorando');
      this.stats.buildsFiltered++;
      return null;
    }
    
    // Extrair itens das tags
    const tagsMatch = html.match(/Items:[\s\S]*?(<a[^>]*href="[^"]*\/tag\/[\s\S]*?)<\/li>/i);
    const items = tagsMatch ? extractItemsFromTags(tagsMatch[1]) : [];
    
    // Extrair imagem principal
    const imageMatch = html.match(/<img[^>]*src="([^"]+)"[^>]*alt="[^"]*10[^"]*"[^>]*>/i);
    const imageUrl = imageMatch ? imageMatch[1] : null;
    
    // Extrair quote do jogador
    const quoteMatch = html.match(/<h2[^>]*>Player['']s Quote<\/h2>[\s\S]*?<p>([^<]+)<\/p>/i);
    const quote = quoteMatch ? quoteMatch[1].trim() : '';
    
    // Construir objeto da build
    const build = {
      id: generateBuildId(basicInfo),
      sourceUrl: basicInfo.url,
      sourceId: basicInfo.url.split('/').filter(Boolean).pop(),
      title: basicInfo.title,
      buildType: basicInfo.buildType,
      hero: basicInfo.hero,
      player: basicInfo.player,
      score: basicInfo.score,
      wins: basicInfo.wins,
      losses: basicInfo.losses,
      legendRank: basicInfo.legendRank,
      items: items.map(i => i.name),
      itemSlugs: items.map(i => i.slug),
      skills: [], // Skills precisam de OCR ou extração mais avançada
      imageUrl,
      quote,
      publishedAt,
      scrapedAt: new Date().toISOString(),
      isRecent: true,
      tags: [basicInfo.buildType.toLowerCase(), basicInfo.hero]
    };
    
    this.builds.push(build);
    this.stats.buildsFound++;
    
    console.log('[BUILD-SCRAPER] Build processada:', build.id);
    return build;
  }
  
  /**
   * Retorna estatísticas do scraping
   */
  getStats() {
    return {
      ...this.stats,
      totalBuilds: this.builds.length,
      buildsByHero: this.builds.reduce((acc, b) => {
        acc[b.hero] = (acc[b.hero] || 0) + 1;
        return acc;
      }, {}),
      buildsByType: this.builds.reduce((acc, b) => {
        acc[b.buildType] = (acc[b.buildType] || 0) + 1;
        return acc;
      }, {})
    };
  }
  
  /**
   * Exporta as builds coletadas como JSON
   */
  exportJSON() {
    return JSON.stringify({
      version: '1.0.0',
      scrapedAt: new Date().toISOString(),
      stats: this.getStats(),
      builds: this.builds
    }, null, 2);
  }
}

/**
 * Função para importar builds de um JSON
 * Usada no app para carregar dados exportados pelo scraper
 */
export async function importBuildsFromJSON(jsonData) {
  console.log('[BUILD-SCRAPER] Importando builds do JSON');
  
  try {
    const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
    
    if (!data.builds || !Array.isArray(data.builds)) {
      throw new Error('Formato de dados inválido: builds não encontrado');
    }
    
    // Filtrar builds dos últimos 6 meses
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const recentBuilds = data.builds.filter(build => {
      if (!build.publishedAt) return true; // Manter se não tiver data
      return new Date(build.publishedAt) >= sixMonthsAgo;
    });
    
    console.log('[BUILD-SCRAPER] Builds importadas:', recentBuilds.length, 'de', data.builds.length);
    
    return {
      success: true,
      builds: recentBuilds,
      stats: {
        total: data.builds.length,
        imported: recentBuilds.length,
        filtered: data.builds.length - recentBuilds.length,
        scrapedAt: data.scrapedAt
      }
    };
  } catch (error) {
    console.error('[BUILD-SCRAPER] Erro ao importar JSON:', error);
    return {
      success: false,
      error: error.message,
      builds: []
    };
  }
}

/**
 * Analisa as builds para encontrar padrões de itens por herói
 */
export function analyzeBuilds(builds) {
  console.log('[BUILD-SCRAPER] Analisando', builds.length, 'builds');
  
  const analysis = {
    byHero: {},
    itemPopularity: {},
    buildTypes: {},
    winRates: {}
  };
  
  // Agrupar por herói
  builds.forEach(build => {
    const hero = build.hero;
    
    if (!analysis.byHero[hero]) {
      analysis.byHero[hero] = {
        builds: [],
        itemCounts: {},
        buildTypes: {},
        avgLosses: 0
      };
    }
    
    const heroData = analysis.byHero[hero];
    heroData.builds.push(build);
    
    // Contar itens
    build.items.forEach(item => {
      heroData.itemCounts[item] = (heroData.itemCounts[item] || 0) + 1;
      analysis.itemPopularity[item] = (analysis.itemPopularity[item] || 0) + 1;
    });
    
    // Contar tipos de build
    const type = build.buildType;
    heroData.buildTypes[type] = (heroData.buildTypes[type] || 0) + 1;
    analysis.buildTypes[type] = (analysis.buildTypes[type] || 0) + 1;
  });
  
  // Calcular estatísticas por herói
  Object.keys(analysis.byHero).forEach(hero => {
    const heroData = analysis.byHero[hero];
    const totalBuilds = heroData.builds.length;
    
    // Média de derrotas
    heroData.avgLosses = heroData.builds.reduce((sum, b) => sum + b.losses, 0) / totalBuilds;
    
    // Top itens (ordenados por frequência)
    heroData.topItems = Object.entries(heroData.itemCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 20)
      .map(([item, count]) => ({
        item,
        count,
        percentage: Math.round(count / totalBuilds * 100)
      }));
    
    // Top tipos de build
    heroData.topBuildTypes = Object.entries(heroData.buildTypes)
      .sort((a, b) => b[1] - a[1])
      .map(([type, count]) => ({
        type,
        count,
        percentage: Math.round(count / totalBuilds * 100)
      }));
  });
  
  console.log('[BUILD-SCRAPER] Análise completa');
  return analysis;
}

/**
 * Encontra builds similares aos itens atuais do jogador
 */
export function findSimilarBuilds(playerItems, builds, options = {}) {
  const {
    hero = null,
    minMatchingItems = 2,
    maxResults = 10
  } = options;
  
  console.log('[BUILD-SCRAPER] Buscando builds similares para', playerItems.length, 'itens');
  
  // Normalizar nomes dos itens do jogador
  const playerItemNames = playerItems.map(item => 
    (typeof item === 'string' ? item : item.name).toLowerCase().trim()
  );
  
  // Filtrar por herói se especificado (hero pode ser string ou undefined)
  let filteredBuilds = builds;
  if (hero && typeof hero === 'string') {
    const heroLower = hero.toLowerCase();
    filteredBuilds = builds.filter(b => b.hero === heroLower || b.hero === hero);
  }
  
  // Calcular similaridade
  const similarities = filteredBuilds.map(build => {
    const buildItemNames = build.items.map(i => i.toLowerCase().trim());
    
    // Contar itens em comum
    const matchingItems = playerItemNames.filter(item => 
      buildItemNames.some(buildItem => 
        buildItem.includes(item) || item.includes(buildItem)
      )
    );
    
    // Calcular score
    const matchCount = matchingItems.length;
    const playerCoverage = matchCount / playerItemNames.length;
    const buildCoverage = matchCount / buildItemNames.length;
    const similarity = (playerCoverage + buildCoverage) / 2;
    
    // Bonus por melhor score (menos derrotas)
    const winBonus = (10 - build.losses) / 10;
    
    // Score final
    const score = similarity * 0.7 + winBonus * 0.3;
    
    return {
      build,
      matchingItems,
      matchCount,
      similarity,
      score
    };
  });
  
  // Filtrar e ordenar
  const results = similarities
    .filter(s => s.matchCount >= minMatchingItems)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults);
  
  console.log('[BUILD-SCRAPER] Builds similares encontradas:', results.length);
  
  return results;
}

/**
 * Sugere próximos itens baseado nas builds similares
 */
export function suggestNextItems(playerItems, builds, hero, options = {}) {
  const { maxSuggestions = 5 } = options;
  
  console.log('[BUILD-SCRAPER] Gerando sugestões de próximos itens');
  
  // Encontrar builds similares
  const similarBuilds = findSimilarBuilds(playerItems, builds, {
    hero,
    minMatchingItems: 1,
    maxResults: 20
  });
  
  if (similarBuilds.length === 0) {
    console.log('[BUILD-SCRAPER] Nenhuma build similar encontrada');
    return [];
  }
  
  // Normalizar itens do jogador
  const playerItemNames = new Set(
    playerItems.map(item => 
      (typeof item === 'string' ? item : item.name).toLowerCase().trim()
    )
  );
  
  // Contar itens das builds que o jogador não tem
  const itemScores = {};
  
  similarBuilds.forEach(({ build, score }) => {
    build.items.forEach(item => {
      const itemLower = item.toLowerCase().trim();
      
      // Ignorar se jogador já tem
      if (playerItemNames.has(itemLower)) return;
      
      if (!itemScores[item]) {
        itemScores[item] = {
          item,
          totalScore: 0,
          count: 0,
          builds: []
        };
      }
      
      itemScores[item].totalScore += score;
      itemScores[item].count++;
      itemScores[item].builds.push(build.title);
    });
  });
  
  // Ordenar por score e retornar sugestões
  const suggestions = Object.values(itemScores)
    .map(s => ({
      ...s,
      avgScore: s.totalScore / s.count,
      confidence: Math.min(100, Math.round(s.count / similarBuilds.length * 100))
    }))
    .sort((a, b) => b.avgScore - a.avgScore)
    .slice(0, maxSuggestions);
  
  console.log('[BUILD-SCRAPER] Sugestões geradas:', suggestions.length);
  
  return suggestions;
}

export default {
  BuildScraper,
  parseBuildTitle,
  extractItemsFromTags,
  parseDate,
  isWithinSixMonths,
  generateBuildId,
  importBuildsFromJSON,
  analyzeBuilds,
  findSimilarBuilds,
  suggestNextItems,
  CATEGORY_URLS,
  BUILD_SCHEMA
};
