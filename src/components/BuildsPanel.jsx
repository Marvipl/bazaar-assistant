/**
 * BuildsPanel.jsx - Painel de Builds do Bazaar Assistant
 * Gerencia builds da comunidade e meta
 * @version 4.1.0 - UI melhorada, tooltips, sugestões movidas para assistente
 */

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import BuildCard from './BuildCard';
import { META_BUILDS } from '../data/builds';
import { HERO_LIST } from '../data/heroes';
import { analyzeBuilds } from '../services/buildScraper';
import { 
  getCommunityBuilds, 
  saveCommunityBuilds, 
  addCommunityBuilds,
  clearCommunityBuilds,
  getSetting,
  saveSetting
} from '../services/database';

console.log('[BUILDS-PANEL] Componente carregado v4.1.0');

// Estilos do tooltip
const tooltipStyles = {
  container: {
    position: 'relative',
    display: 'inline-flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  tooltip: {
    position: 'absolute',
    bottom: '100%',
    left: '50%',
    transform: 'translateX(-50%)',
    marginBottom: '8px',
    padding: '8px 12px',
    background: 'rgba(0, 0, 0, 0.95)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)',
    zIndex: 1000,
    minWidth: '180px',
    maxWidth: '280px',
    pointerEvents: 'none'
  },
  tooltipName: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--color-accent-gold)',
    marginBottom: '4px'
  },
  tooltipDesc: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.75rem',
    color: 'var(--color-text-secondary)',
    lineHeight: 1.4
  },
  tooltipTier: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.65rem',
    color: 'var(--color-text-muted)',
    marginTop: '4px'
  }
};

// Componente de imagem de item com tooltip
function ItemImage({ name, size = 48, showName = false, itemsMap = {} }) {
  const [hasError, setHasError] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  
  // Buscar item no mapa pelo nome (case insensitive)
  const normalizedName = name?.toLowerCase().trim();
  const itemData = itemsMap[normalizedName];
  const imageUrl = itemData?.imageUrl || itemData?.imageData;
  const description = itemData?.description || itemData?.tooltipText || '';
  const tier = itemData?.tier || itemData?.InternalName?.match(/Tier(\d)/)?.[1] || '';
  
  return (
    <div 
      style={tooltipStyles.container}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {showTooltip && (
        <div style={tooltipStyles.tooltip}>
          <div style={tooltipStyles.tooltipName}>{name}</div>
          {description && <div style={tooltipStyles.tooltipDesc}>{description}</div>}
          {tier && <div style={tooltipStyles.tooltipTier}>Tier {tier}</div>}
        </div>
      )}
      
      {!imageUrl || hasError ? (
        <div style={{
          width: size,
          height: size,
          borderRadius: 'var(--radius-md)',
          background: 'var(--color-bg-tertiary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: size * 0.4,
          color: 'var(--color-text-muted)',
          cursor: 'pointer'
        }}>
          📦
        </div>
      ) : (
        <img
          src={imageUrl}
          alt={name}
          style={{
            width: size,
            height: size,
            borderRadius: 'var(--radius-md)',
            objectFit: 'cover',
            background: 'var(--color-bg-tertiary)',
            cursor: 'pointer',
            transition: 'transform 0.15s ease',
            transform: showTooltip ? 'scale(1.1)' : 'scale(1)'
          }}
          onError={() => setHasError(true)}
        />
      )}
      {showName && (
        <span style={{
          fontSize: '0.65rem',
          color: 'var(--color-text-muted)',
          textAlign: 'center',
          maxWidth: size + 20,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          marginTop: '4px'
        }}>
          {name}
        </span>
      )}
    </div>
  );
}

// Componente de imagem de skill com tooltip
function SkillImage({ name, size = 48, showName = false, skillsMap = {} }) {
  const [hasError, setHasError] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  
  // Buscar skill no mapa pelo nome (case insensitive)
  const normalizedName = name?.toLowerCase().trim();
  const skillData = skillsMap[normalizedName];
  const imageUrl = skillData?.imageUrl || skillData?.imageData;
  const description = skillData?.description || skillData?.tooltipText || '';
  
  return (
    <div 
      style={tooltipStyles.container}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {showTooltip && (
        <div style={tooltipStyles.tooltip}>
          <div style={tooltipStyles.tooltipName}>{name}</div>
          {description && <div style={tooltipStyles.tooltipDesc}>{description}</div>}
        </div>
      )}
      
      {!imageUrl || hasError ? (
        <div style={{
          width: size,
          height: size,
          borderRadius: 'var(--radius-full)',
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.3), rgba(59, 130, 246, 0.3))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: size * 0.4,
          color: 'var(--color-text-muted)',
          cursor: 'pointer'
        }}>
          ⚡
        </div>
      ) : (
        <img
          src={imageUrl}
          alt={name}
          style={{
            width: size,
            height: size,
            borderRadius: 'var(--radius-full)',
            objectFit: 'cover',
            background: 'var(--color-bg-tertiary)',
            cursor: 'pointer',
            transition: 'transform 0.15s ease',
            transform: showTooltip ? 'scale(1.1)' : 'scale(1)'
          }}
          onError={() => setHasError(true)}
        />
      )}
      {showName && (
        <span style={{
          fontSize: '0.65rem',
          color: 'var(--color-text-muted)',
          textAlign: 'center',
          maxWidth: size + 20,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          marginTop: '4px'
        }}>
          {name}
        </span>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: 'var(--space-xl)',
    maxWidth: '1400px',
    margin: '0 auto'
  },
  header: {
    marginBottom: 'var(--space-xl)'
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '2rem',
    fontWeight: 800,
    color: 'var(--color-text-primary)',
    marginBottom: 'var(--space-sm)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)'
  },
  subtitle: {
    fontFamily: 'var(--font-body)',
    fontSize: '1rem',
    color: 'var(--color-text-secondary)'
  },
  
  // Tabs principais
  mainTabs: {
    display: 'flex',
    gap: 'var(--space-xs)',
    marginBottom: 'var(--space-xl)',
    padding: 'var(--space-xs)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-lg)',
    width: 'fit-content'
  },
  mainTab: {
    padding: 'var(--space-sm) var(--space-lg)',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    fontFamily: 'var(--font-display)',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)'
  },
  mainTabActive: {
    background: 'var(--gradient-gold)',
    color: 'var(--color-bg-primary)'
  },
  mainTabInactive: {
    background: 'transparent',
    color: 'var(--color-text-muted)'
  },
  
  // Stats
  stats: {
    display: 'flex',
    gap: 'var(--space-xl)',
    marginBottom: 'var(--space-xl)',
    padding: 'var(--space-lg)',
    background: 'var(--color-bg-card)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--color-border)',
    flexWrap: 'wrap'
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-xs)'
  },
  statValue: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.5rem',
    fontWeight: 700,
    color: 'var(--color-accent-gold)'
  },
  statLabel: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em'
  },
  
  // Filters
  filters: {
    display: 'flex',
    gap: 'var(--space-md)',
    marginBottom: 'var(--space-xl)',
    flexWrap: 'wrap'
  },
  filterGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-xs)'
  },
  filterLabel: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em'
  },
  filterButtons: {
    display: 'flex',
    gap: 'var(--space-xs)',
    flexWrap: 'wrap'
  },
  filterButton: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem',
    fontWeight: 500,
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--color-text-secondary)',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  filterButtonActive: {
    background: 'rgba(245, 158, 11, 0.1)',
    borderColor: 'var(--color-accent-gold)',
    color: 'var(--color-accent-gold)'
  },
  searchInput: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.9rem',
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--color-text-primary)',
    width: '250px'
  },
  
  // Grid
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(450px, 1fr))',
    gap: 'var(--space-lg)'
  },
  
  // Community builds section
  communitySection: {
    marginBottom: 'var(--space-xl)'
  },
  sectionTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.2rem',
    fontWeight: 700,
    color: 'var(--color-text-primary)',
    marginBottom: 'var(--space-md)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)'
  },
  
  // Import area
  importArea: {
    padding: 'var(--space-xl)',
    background: 'var(--color-bg-card)',
    border: '2px dashed var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    textAlign: 'center',
    marginBottom: 'var(--space-xl)',
    transition: 'all 0.2s ease'
  },
  importAreaDragging: {
    borderColor: 'var(--color-accent-gold)',
    background: 'rgba(245, 158, 11, 0.05)'
  },
  importIcon: {
    fontSize: '3rem',
    marginBottom: 'var(--space-md)'
  },
  importText: {
    fontFamily: 'var(--font-body)',
    fontSize: '1rem',
    color: 'var(--color-text-secondary)',
    marginBottom: 'var(--space-md)'
  },
  importHint: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
    background: 'var(--color-bg-secondary)',
    padding: 'var(--space-sm) var(--space-md)',
    borderRadius: 'var(--radius-md)',
    display: 'inline-block'
  },
  
  // Buttons
  actionButton: {
    padding: 'var(--space-sm) var(--space-lg)',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    fontFamily: 'var(--font-display)',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)'
  },
  primaryButton: {
    background: 'var(--gradient-gold)',
    color: 'var(--color-bg-primary)'
  },
  secondaryButton: {
    background: 'var(--color-bg-secondary)',
    color: 'var(--color-text-primary)',
    border: '1px solid var(--color-border)'
  },
  dangerButton: {
    background: 'rgba(239, 68, 68, 0.1)',
    color: '#ef4444',
    border: '1px solid rgba(239, 68, 68, 0.3)'
  },
  
  // Suggestions grid
  suggestionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: 'var(--space-lg)'
  },
  suggestionCard: {
    padding: 'var(--space-lg)',
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)'
  },
  suggestionTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.9rem',
    fontWeight: 600,
    color: 'var(--color-accent-gold)',
    marginBottom: 'var(--space-md)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)'
  },
  itemsRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'var(--space-sm)',
    justifyContent: 'flex-start'
  },
  
  // Empty state
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 'var(--space-2xl)',
    background: 'var(--color-bg-card)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--color-border)',
    textAlign: 'center'
  },
  emptyIcon: {
    fontSize: '3rem',
    marginBottom: 'var(--space-md)',
    opacity: 0.5
  },
  emptyText: {
    fontFamily: 'var(--font-body)',
    fontSize: '1rem',
    color: 'var(--color-text-muted)'
  },
  
  // Badge
  badge: {
    padding: '2px 8px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.75rem',
    fontWeight: 600,
    background: 'rgba(34, 197, 94, 0.1)',
    color: '#22c55e',
    border: '1px solid rgba(34, 197, 94, 0.3)'
  },
  
  // Build card community
  buildCardCommunity: {
    padding: 'var(--space-md)',
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    transition: 'all 0.2s ease'
  },
  buildCardHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 'var(--space-sm)'
  },
  buildCardTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: '0.9rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)'
  },
  buildCardScore: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    fontWeight: 700,
    color: '#22c55e'
  },
  buildCardMeta: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    marginBottom: 'var(--space-sm)'
  },
  buildCardItems: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'var(--space-xs)'
  },
  
  // Top items section
  topItemsSection: {
    padding: 'var(--space-lg)',
    background: 'var(--color-bg-card)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    marginBottom: 'var(--space-lg)'
  },
  topItemsGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'var(--space-md)',
    justifyContent: 'flex-start'
  },
  topItemCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: 'var(--space-sm)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)',
    minWidth: '80px'
  },
  topItemRank: {
    position: 'absolute',
    top: '-8px',
    left: '-8px',
    width: '20px',
    height: '20px',
    borderRadius: 'var(--radius-full)',
    background: 'var(--gradient-gold)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'var(--font-display)',
    fontSize: '0.65rem',
    fontWeight: 700,
    color: 'var(--color-bg-primary)'
  },
  topItemPercent: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.7rem',
    color: 'var(--color-accent-gold)',
    marginTop: '4px'
  },
  
  // Update status
  updateStatus: {
    padding: 'var(--space-md)',
    background: 'rgba(59, 130, 246, 0.1)',
    border: '1px solid rgba(59, 130, 246, 0.3)',
    borderRadius: 'var(--radius-md)',
    marginBottom: 'var(--space-lg)'
  },
  updateStatusText: {
    fontFamily: 'var(--font-body)',
    fontSize: '0.85rem',
    color: '#60a5fa'
  }
};

// Mapeamento de buildType para skills recomendadas
const BUILD_TYPE_SKILLS = {
  'burn': ['Tracer Fire', 'Firestarter', 'Pyromaniac', 'Heated Rounds'],
  'burst': ['Critical Eye', 'Shatter', 'Heavy Hitter', 'Executioner'],
  'self-poison': ['Toxic Resilience', 'Vampirism', 'Pain Threshold', 'Regeneration'],
  'selfpoison': ['Toxic Resilience', 'Vampirism', 'Pain Threshold', 'Regeneration'],
  'dooltron': ['Core Fusion', 'Machine Mind', 'Overcharge', 'Power Core'],
  'poison': ['Toxic Brew', 'Venomous', 'Festering', 'Contagion'],
  'shield': ['Fortify', 'Stone Skin', 'Barrier', 'Iron Will'],
  'crit': ['Critical Eye', 'Shatter', 'Deadly Precision', 'Executioner'],
  'food': ['Master Chef', 'Excellent Vintage', 'Hearty Meal', 'Sous Chef'],
  'freeze': ['Deep Freeze', 'Ice Cold', 'Frostbite', 'Brain Freeze'],
  'weapon': ["Pirate's Code", 'Full Ammo', 'Sharpshooter', 'Heavy Hitter'],
  'potion': ['Strength Potion', 'Alchemical Mastery', 'Brew Master', 'Potent Mix'],
  'fly': ['Aerial Assault', 'Air Superiority', 'Momentum', 'Velocity'],
  'gold': ['Lucky', 'Fortune', 'Golden Touch', 'Treasure Hunter']
};

// Metadata é salva via getSetting/saveSetting do database.js
const COMMUNITY_BUILDS_META_KEY = 'community_builds_meta';

function BuildsPanel({ 
  selectedHero: propSelectedHero,
  onHeroSelect,
  builds: propBuilds = [], 
  heroes: propHeroes = [],
  items: propItems = []
}) {
  // Use props ou fallback para dados estáticos
  const allMetaBuilds = propBuilds.length > 0 ? propBuilds : META_BUILDS;
  const heroList = propHeroes.length > 0 ? propHeroes : HERO_LIST;
  
  // Estados
  const [mainTab, setMainTab] = useState('community'); // 'community' ou 'meta'
  const [heroFilter, setHeroFilter] = useState(propSelectedHero || 'all');
  const [tierFilter, setTierFilter] = useState('all');
  const [buildTypeFilter, setBuildTypeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [communityBuilds, setCommunityBuilds] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [importStatus, setImportStatus] = useState(null);
  const [lastImport, setLastImport] = useState(null);

  console.log('[BUILDS-PANEL] Renderizando - Tab:', mainTab, 'Builds comunidade:', communityBuilds.length);

  // Criar mapa de nome -> item para busca rápida de imagens
  const itemsMap = useMemo(() => {
    const map = {};
    propItems.forEach(item => {
      if (item.name) {
        map[item.name.toLowerCase().trim()] = item;
      }
    });
    console.log('[BUILDS-PANEL] ItemsMap criado com', Object.keys(map).length, 'itens');
    return map;
  }, [propItems]);

  // Criar mapa de skills do database
  const skillsMap = useMemo(() => {
    const map = {};
    // Skills vêm junto com items no database (type === 'Skill')
    propItems.forEach(item => {
      if (item.type === 'Skill' && item.name) {
        map[item.name.toLowerCase().trim()] = item;
      }
    });
    console.log('[BUILDS-PANEL] SkillsMap criado com', Object.keys(map).length, 'skills');
    return map;
  }, [propItems]);

  // Carregar builds salvas do BazaarAssistantDB
  useEffect(() => {
    console.log('[BUILDS-PANEL] Carregando builds do BazaarAssistantDB...');
    
    const loadData = async () => {
      try {
        const builds = await getCommunityBuilds();
        if (builds && builds.length > 0) {
          setCommunityBuilds(builds);
          console.log('[BUILDS-PANEL] ✓ Carregadas', builds.length, 'builds');
        }
        
        // Carregar metadata
        const meta = await getSetting(COMMUNITY_BUILDS_META_KEY);
        if (meta?.lastImport) {
          setLastImport(meta.lastImport);
        }
      } catch (err) {
        console.error('[BUILDS-PANEL] Erro ao carregar builds:', err);
      }
    };
    
    loadData();
  }, []);

  // Salvar builds no BazaarAssistantDB
  const saveBuilds = useCallback(async (builds) => {
    console.log('[BUILDS-PANEL] Salvando', builds.length, 'builds...');
    
    try {
      await saveCommunityBuilds(builds);
      
      const meta = {
        key: COMMUNITY_BUILDS_META_KEY,
        lastImport: new Date().toISOString(),
        totalBuilds: builds.length,
        version: '1.0.0'
      };
      await saveSetting(COMMUNITY_BUILDS_META_KEY, meta);
      setLastImport(meta.lastImport);
      console.log('[BUILDS-PANEL] ✓ Builds salvas');
    } catch (err) {
      console.error('[BUILDS-PANEL] Erro ao salvar builds:', err);
    }
  }, []);

  // Importar builds de arquivo JSON
  const handleImportFile = useCallback((file) => {
    console.log('[BUILDS-PANEL] Importando arquivo:', file.name);
    setImportStatus({ type: 'loading', message: 'Processando...' });
    
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target.result);
        const newBuilds = data.builds || [];
        
        // Merge com builds existentes (evitar duplicatas)
        const existingIds = new Set(communityBuilds.map(b => b.id || b.sourceUrl));
        const uniqueNewBuilds = newBuilds.filter(b => !existingIds.has(b.id || b.sourceUrl));
        
        const mergedBuilds = [...communityBuilds, ...uniqueNewBuilds];
        setCommunityBuilds(mergedBuilds);
        await saveBuilds(mergedBuilds);
        
        setImportStatus({
          type: 'success',
          message: `✓ ${uniqueNewBuilds.length} novas builds importadas (${newBuilds.length - uniqueNewBuilds.length} duplicadas)`
        });
        
        console.log('[BUILDS-PANEL] ✓ Importação concluída:', uniqueNewBuilds.length, 'novas builds');
        
        setTimeout(() => setImportStatus(null), 5000);
      } catch (err) {
        console.error('[BUILDS-PANEL] Erro ao importar:', err);
        setImportStatus({ type: 'error', message: 'Erro ao processar arquivo: ' + err.message });
      }
    };
    reader.readAsText(file);
  }, [communityBuilds, saveBuilds]);

  // Handlers de drag & drop
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.json')) {
      handleImportFile(file);
    }
  };

  // Limpar todas as builds
  const handleClearBuilds = async () => {
    if (window.confirm('Tem certeza que deseja remover todas as builds da comunidade?')) {
      try {
        await clearCommunityBuilds();
        setCommunityBuilds([]);
        setLastImport(null);
        console.log('[BUILDS-PANEL] Builds removidas');
      } catch (err) {
        console.error('[BUILDS-PANEL] Erro ao limpar builds:', err);
      }
    }
  };

  // Análise das builds da comunidade
  const communityAnalysis = useMemo(() => {
    if (communityBuilds.length === 0) return null;
    return analyzeBuilds(communityBuilds);
  }, [communityBuilds]);

  // Filtrar builds da comunidade
  const filteredCommunityBuilds = useMemo(() => {
    let builds = [...communityBuilds];

    if (heroFilter !== 'all') {
      builds = builds.filter(b => b.hero === heroFilter);
    }

    if (buildTypeFilter !== 'all') {
      builds = builds.filter(b => 
        b.buildType?.toLowerCase().includes(buildTypeFilter.toLowerCase())
      );
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      builds = builds.filter(b =>
        b.title?.toLowerCase().includes(query) ||
        b.buildType?.toLowerCase().includes(query) ||
        b.items?.some(item => item.toLowerCase().includes(query)) ||
        b.player?.toLowerCase().includes(query)
      );
    }

    // Ordenar por score (menos derrotas primeiro)
    builds.sort((a, b) => (a.losses || 0) - (b.losses || 0));

    return builds;
  }, [communityBuilds, heroFilter, buildTypeFilter, searchQuery]);

  // Top itens por herói
  const topItemsForHero = useMemo(() => {
    if (!communityAnalysis || heroFilter === 'all') return [];
    
    const heroData = communityAnalysis.byHero[heroFilter];
    if (!heroData) return [];
    
    return heroData.topItems?.slice(0, 12) || [];
  }, [communityAnalysis, heroFilter]);

  // Top tipos de build por herói
  const topBuildTypes = useMemo(() => {
    if (!communityAnalysis || heroFilter === 'all') {
      // Retornar tipos globais
      const typeCount = {};
      communityBuilds.forEach(b => {
        if (b.buildType) {
          typeCount[b.buildType] = (typeCount[b.buildType] || 0) + 1;
        }
      });
      return Object.entries(typeCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([type, count]) => ({ type, count, percentage: Math.round(count / communityBuilds.length * 100) }));
    }
    
    const heroData = communityAnalysis.byHero[heroFilter];
    if (!heroData) return [];
    
    return heroData.topBuildTypes?.slice(0, 8) || [];
  }, [communityAnalysis, heroFilter, communityBuilds]);

  // Skills recomendadas baseadas no tipo de build selecionado
  const recommendedSkills = useMemo(() => {
    if (buildTypeFilter === 'all') return [];
    
    const typeKey = buildTypeFilter.toLowerCase().replace(/[^a-z]/g, '');
    return BUILD_TYPE_SKILLS[typeKey] || [];
  }, [buildTypeFilter]);

  // Filtrar builds do meta
  const filteredMetaBuilds = useMemo(() => {
    let builds = [...allMetaBuilds];

    if (heroFilter !== 'all') {
      builds = builds.filter(b => b.heroId === heroFilter || b.hero === heroFilter);
    }

    if (tierFilter !== 'all') {
      builds = builds.filter(b => b.tier === tierFilter);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      builds = builds.filter(b =>
        b.name.toLowerCase().includes(query) ||
        (b.description || '').toLowerCase().includes(query) ||
        (b.coreItems || []).some(item => item.toLowerCase().includes(query))
      );
    }

    return builds;
  }, [heroFilter, tierFilter, searchQuery, allMetaBuilds]);

  const getHeroById = (id) => heroList.find(h => h.id === id);
  
  const handleHeroFilter = (heroId) => {
    console.log('[BUILDS-PANEL] Filtro herói:', heroId);
    setHeroFilter(heroId);
    if (onHeroSelect && heroId !== 'all') {
      onHeroSelect(heroId);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>
          📋 Builds
          {communityBuilds.length > 0 && (
            <span style={styles.badge}>{communityBuilds.length} da comunidade</span>
          )}
        </h1>
        <p style={styles.subtitle}>
          Builds da comunidade e meta para alcançar 10 vitórias
        </p>
      </div>

      {/* Main Tabs */}
      <div style={styles.mainTabs}>
        <button
          style={{
            ...styles.mainTab,
            ...(mainTab === 'community' ? styles.mainTabActive : styles.mainTabInactive)
          }}
          onClick={() => setMainTab('community')}
        >
          🏆 Comunidade {communityBuilds.length > 0 && `(${communityBuilds.length})`}
        </button>
        <button
          style={{
            ...styles.mainTab,
            ...(mainTab === 'meta' ? styles.mainTabActive : styles.mainTabInactive)
          }}
          onClick={() => setMainTab('meta')}
        >
          📊 Meta Builds
        </button>
        <button
          style={{
            ...styles.mainTab,
            ...(mainTab === 'import' ? styles.mainTabActive : styles.mainTabInactive)
          }}
          onClick={() => setMainTab('import')}
        >
          📥 Importar
        </button>
      </div>

      {/* Tab: Comunidade */}
      {mainTab === 'community' && (
        <div>
          {/* Stats da comunidade */}
          {communityBuilds.length > 0 ? (
            <>
              <div style={styles.stats}>
                <div style={styles.statItem}>
                  <span style={styles.statValue}>{communityBuilds.length}</span>
                  <span style={styles.statLabel}>Total Builds</span>
                </div>
                <div style={styles.statItem}>
                  <span style={{ ...styles.statValue, color: '#22c55e' }}>
                    {communityBuilds.filter(b => b.losses <= 1).length}
                  </span>
                  <span style={styles.statLabel}>10-0/10-1</span>
                </div>
                <div style={styles.statItem}>
                  <span style={{ ...styles.statValue, color: '#a78bfa' }}>
                    {Object.keys(communityAnalysis?.byHero || {}).length}
                  </span>
                  <span style={styles.statLabel}>Heróis</span>
                </div>
                <div style={styles.statItem}>
                  <span style={{ ...styles.statValue, color: '#06b6d4' }}>
                    {communityAnalysis?.avgLosses?.toFixed(1) || '0'}
                  </span>
                  <span style={styles.statLabel}>Média Derrotas</span>
                </div>
                {lastImport && (
                  <div style={styles.statItem}>
                    <span style={{ ...styles.statValue, fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                      {new Date(lastImport).toLocaleDateString('pt-BR')}
                    </span>
                    <span style={styles.statLabel}>Última Atualização</span>
                  </div>
                )}
              </div>

              {/* Filtros */}
              <div style={styles.filters}>
                <div style={styles.filterGroup}>
                  <span style={styles.filterLabel}>Herói</span>
                  <div style={styles.filterButtons}>
                    <button
                      style={{
                        ...styles.filterButton,
                        ...(heroFilter === 'all' ? styles.filterButtonActive : {})
                      }}
                      onClick={() => handleHeroFilter('all')}
                    >
                      Todos
                    </button>
                    {heroList.map(hero => {
                      const count = communityBuilds.filter(b => b.hero === hero.id).length;
                      if (count === 0) return null;
                      return (
                        <button
                          key={hero.id}
                          style={{
                            ...styles.filterButton,
                            ...(heroFilter === hero.id ? styles.filterButtonActive : {})
                          }}
                          onClick={() => handleHeroFilter(hero.id)}
                        >
                          {hero.icon} {hero.name} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={styles.filterGroup}>
                  <span style={styles.filterLabel}>Tipo de Build</span>
                  <div style={styles.filterButtons}>
                    <button
                      style={{
                        ...styles.filterButton,
                        ...(buildTypeFilter === 'all' ? styles.filterButtonActive : {})
                      }}
                      onClick={() => setBuildTypeFilter('all')}
                    >
                      Todos
                    </button>
                    {topBuildTypes.slice(0, 6).map(({ type }) => (
                      <button
                        key={type}
                        style={{
                          ...styles.filterButton,
                          ...(buildTypeFilter === type ? styles.filterButtonActive : {})
                        }}
                        onClick={() => setBuildTypeFilter(type)}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={styles.filterGroup}>
                  <span style={styles.filterLabel}>Buscar</span>
                  <input
                    type="text"
                    placeholder="Item, tipo ou jogador..."
                    style={styles.searchInput}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              {/* Top itens do herói selecionado */}
              {heroFilter !== 'all' && topItemsForHero.length > 0 && (
                <div style={styles.topItemsSection}>
                  <div style={styles.sectionTitle}>
                    <span>⭐</span>
                    <span>Itens Mais Usados - {heroList.find(h => h.id === heroFilter)?.name}</span>
                  </div>
                  <div style={styles.topItemsGrid}>
                    {topItemsForHero.map(({ item, percentage }, index) => (
                      <div key={item} style={{ ...styles.topItemCard, position: 'relative' }}>
                        {index < 3 && <div style={styles.topItemRank}>{index + 1}</div>}
                        <ItemImage name={item} size={56} showName={true} itemsMap={itemsMap} />
                        <span style={styles.topItemPercent}>{percentage}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Grid de builds */}
              <div style={{ marginBottom: 'var(--space-md)', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                Exibindo {filteredCommunityBuilds.length} de {communityBuilds.length} builds
              </div>
              
              <div style={styles.grid}>
                {filteredCommunityBuilds.slice(0, 50).map((build, index) => (
                  <div key={build.id || index} style={styles.buildCardCommunity}>
                    <div style={styles.buildCardHeader}>
                      <div>
                        <div style={styles.buildCardTitle}>
                          {build.buildType || 'Build'} {heroList.find(h => h.id === build.hero)?.icon}
                        </div>
                        <div style={styles.buildCardMeta}>
                          por {build.player || 'Anônimo'} • {build.legendRank ? `#${build.legendRank}` : ''}
                        </div>
                      </div>
                      <div style={styles.buildCardScore}>{build.score || '10-?'}</div>
                    </div>
                    
                    <div style={styles.buildCardItems}>
                      {(build.items || []).slice(0, 10).map((item, i) => (
                        <ItemImage key={i} name={item} size={48} showName={false} itemsMap={itemsMap} />
                      ))}
                      {(build.items?.length || 0) > 10 && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', alignSelf: 'center' }}>
                          +{build.items.length - 10}
                        </span>
                      )}
                    </div>
                    
                    {build.sourceUrl && (
                      <a 
                        href={build.sourceUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={{
                          display: 'block',
                          marginTop: 'var(--space-sm)',
                          fontSize: '0.7rem',
                          color: '#60a5fa',
                          textDecoration: 'none'
                        }}
                      >
                        Ver no site →
                      </a>
                    )}
                  </div>
                ))}
              </div>
              
              {filteredCommunityBuilds.length > 50 && (
                <div style={{ textAlign: 'center', padding: 'var(--space-lg)', color: 'var(--color-text-muted)' }}>
                  Mostrando 50 de {filteredCommunityBuilds.length} builds. Use os filtros para refinar.
                </div>
              )}
            </>
          ) : (
            <div style={styles.emptyState}>
              <span style={styles.emptyIcon}>📊</span>
              <p style={styles.emptyText}>
                Nenhuma build da comunidade importada ainda
              </p>
              <button
                style={{ ...styles.actionButton, ...styles.primaryButton, marginTop: 'var(--space-md)' }}
                onClick={() => setMainTab('import')}
              >
                📥 Importar Builds
              </button>
            </div>
          )}
        </div>
      )}

      {/* Tab: Meta Builds */}
      {mainTab === 'meta' && (
        <div>
          <div style={styles.stats}>
            <div style={styles.statItem}>
              <span style={styles.statValue}>{allMetaBuilds.length}</span>
              <span style={styles.statLabel}>Total Builds</span>
            </div>
            <div style={styles.statItem}>
              <span style={{ ...styles.statValue, color: '#fbbf24' }}>
                {allMetaBuilds.filter(b => b.tier === 'S').length}
              </span>
              <span style={styles.statLabel}>Tier S</span>
            </div>
            <div style={styles.statItem}>
              <span style={{ ...styles.statValue, color: '#a78bfa' }}>
                {allMetaBuilds.filter(b => b.tier === 'A').length}
              </span>
              <span style={styles.statLabel}>Tier A</span>
            </div>
          </div>

          <div style={styles.filters}>
            <div style={styles.filterGroup}>
              <span style={styles.filterLabel}>Herói</span>
              <div style={styles.filterButtons}>
                <button
                  style={{
                    ...styles.filterButton,
                    ...(heroFilter === 'all' ? styles.filterButtonActive : {})
                  }}
                  onClick={() => handleHeroFilter('all')}
                >
                  Todos
                </button>
                {heroList.map(hero => (
                  <button
                    key={hero.id}
                    style={{
                      ...styles.filterButton,
                      ...(heroFilter === hero.id ? styles.filterButtonActive : {})
                    }}
                    onClick={() => handleHeroFilter(hero.id)}
                  >
                    {hero.icon} {hero.name}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.filterGroup}>
              <span style={styles.filterLabel}>Tier</span>
              <div style={styles.filterButtons}>
                <button
                  style={{
                    ...styles.filterButton,
                    ...(tierFilter === 'all' ? styles.filterButtonActive : {})
                  }}
                  onClick={() => setTierFilter('all')}
                >
                  Todos
                </button>
                {['S', 'A', 'B'].map(tier => (
                  <button
                    key={tier}
                    style={{
                      ...styles.filterButton,
                      ...(tierFilter === tier ? styles.filterButtonActive : {})
                    }}
                    onClick={() => setTierFilter(tier)}
                  >
                    Tier {tier}
                  </button>
                ))}
              </div>
            </div>

            <div style={styles.filterGroup}>
              <span style={styles.filterLabel}>Buscar</span>
              <input
                type="text"
                placeholder="Nome, item ou descrição..."
                style={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div style={styles.grid}>
            {filteredMetaBuilds.length > 0 ? (
              filteredMetaBuilds.map(build => {
                const hero = getHeroById(build.heroId || build.hero);
                return (
                  <BuildCard
                    key={build.id}
                    build={build}
                    heroColor={hero?.color || '#f59e0b'}
                  />
                );
              })
            ) : (
              <div style={styles.emptyState}>
                <span style={styles.emptyIcon}>🔍</span>
                <p style={styles.emptyText}>
                  Nenhuma build encontrada com os filtros selecionados
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Importar */}
      {mainTab === 'import' && (
        <div>
          <div style={{
            padding: 'var(--space-xl)',
            background: 'var(--color-bg-card)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.2rem',
              fontWeight: 700,
              color: 'var(--color-text-primary)',
              marginBottom: 'var(--space-lg)',
              textAlign: 'center'
            }}>
              📥 Importar Builds da Comunidade
            </h3>
            
            {/* Área de drag & drop */}
            <div
              style={{
                padding: 'var(--space-xl)',
                background: isDragging ? 'rgba(245, 158, 11, 0.05)' : 'var(--color-bg-secondary)',
                border: `2px dashed ${isDragging ? 'var(--color-accent-gold)' : 'var(--color-border)'}`,
                borderRadius: 'var(--radius-lg)',
                textAlign: 'center',
                marginBottom: 'var(--space-lg)',
                transition: 'all 0.2s ease'
              }}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div style={{ fontSize: '2rem', marginBottom: 'var(--space-sm)' }}>📄</div>
              <p style={{
                fontFamily: 'var(--font-body)',
                fontSize: '0.9rem',
                color: 'var(--color-text-secondary)',
                marginBottom: 'var(--space-sm)'
              }}>
                Arraste <strong>scraped-builds.json</strong> aqui
              </p>
              <p style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.75rem',
                color: 'var(--color-text-muted)'
              }}>
                ou clique para selecionar
              </p>
              <input
                type="file"
                accept=".json"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImportFile(file);
                }}
                style={{
                  position: 'absolute',
                  opacity: 0,
                  width: '100%',
                  height: '100%',
                  cursor: 'pointer'
                }}
              />
            </div>
            
            {/* Status da importação */}
            {importStatus && (
              <div style={{
                padding: 'var(--space-md)',
                borderRadius: 'var(--radius-md)',
                marginBottom: 'var(--space-lg)',
                background: importStatus.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : 
                           importStatus.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 
                           'rgba(59, 130, 246, 0.1)',
                color: importStatus.type === 'success' ? '#22c55e' : 
                       importStatus.type === 'error' ? '#ef4444' : '#60a5fa',
                textAlign: 'center'
              }}>
                {importStatus.message}
              </div>
            )}
            
            {/* Info atual */}
            {communityBuilds.length > 0 && (
              <div style={{
                padding: 'var(--space-md)',
                background: 'rgba(34, 197, 94, 0.1)',
                border: '1px solid rgba(34, 197, 94, 0.2)',
                borderRadius: 'var(--radius-md)',
                marginBottom: 'var(--space-lg)'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  color: '#22c55e'
                }}>
                  <span style={{ fontWeight: 600 }}>✓ {communityBuilds.length} builds carregadas</span>
                  {lastImport && (
                    <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                      {new Date(lastImport).toLocaleDateString('pt-BR')}
                    </span>
                  )}
                </div>
              </div>
            )}
            
            {/* Como gerar o arquivo */}
            <div style={{
              padding: 'var(--space-md)',
              background: 'rgba(59, 130, 246, 0.1)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              borderRadius: 'var(--radius-md)',
              marginBottom: 'var(--space-lg)'
            }}>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: '#60a5fa',
                marginBottom: 'var(--space-sm)'
              }}>
                💡 Como gerar o arquivo
              </div>
              <p style={{
                fontFamily: 'var(--font-body)',
                fontSize: '0.8rem',
                color: 'var(--color-text-secondary)',
                marginBottom: 'var(--space-sm)'
              }}>
                Execute no terminal do projeto:
              </p>
              <code style={{
                display: 'block',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.75rem',
                background: 'var(--color-bg-primary)',
                padding: 'var(--space-sm)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--color-accent-gold)'
              }}>
                node scripts/scrape-builds.js --pages=50
              </code>
            </div>
            
            {/* Botão limpar */}
            {communityBuilds.length > 0 && (
              <button
                style={{
                  ...styles.actionButton,
                  ...styles.dangerButton,
                  width: '100%',
                  justifyContent: 'center'
                }}
                onClick={handleClearBuilds}
              >
                🗑️ Limpar Todas as Builds
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default BuildsPanel;
