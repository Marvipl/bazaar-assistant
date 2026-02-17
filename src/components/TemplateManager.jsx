/**
 * TemplateManager Component
 * UI para cadastrar e gerenciar templates de itens
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  initTemplateMatching,
  saveTemplate,
  deleteTemplate,
  getAllTemplates,
  createTemplateFromRegion,
  detectClickedRegion,
  getStatus
} from '../services/templateMatching';
import {
  SCRAPER_SCRIPT,
  SCRAPER_SCRIPT_V2,
  importTemplatesFromJSON
} from '../services/templateImport';

const styles = {
  container: {
    padding: 'var(--space-md)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 'var(--space-md)'
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.2rem',
    color: 'var(--color-text-primary)',
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)'
  },
  badge: {
    fontSize: '0.7rem',
    padding: '2px 8px',
    borderRadius: '10px',
    background: 'var(--color-accent)',
    color: 'white'
  },
  tabs: {
    display: 'flex',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-md)',
    borderBottom: '1px solid var(--color-border)',
    paddingBottom: 'var(--space-sm)'
  },
  tab: {
    padding: 'var(--space-sm) var(--space-md)',
    background: 'transparent',
    border: 'none',
    color: 'var(--color-text-secondary)',
    cursor: 'pointer',
    borderRadius: 'var(--radius-sm)',
    transition: 'all 0.2s'
  },
  tabActive: {
    background: 'var(--color-bg-tertiary)',
    color: 'var(--color-text-primary)'
  },
  card: {
    background: 'var(--color-bg-card)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--color-border)',
    padding: 'var(--space-md)',
    marginBottom: 'var(--space-md)'
  },
  captureArea: {
    position: 'relative',
    width: '100%',
    aspectRatio: '16/9',
    background: 'var(--color-bg-primary)',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    cursor: 'crosshair',
    border: '2px dashed var(--color-border)'
  },
  captureImage: {
    width: '100%',
    height: '100%',
    objectFit: 'contain'
  },
  selectionBox: {
    position: 'absolute',
    border: '2px solid var(--color-accent)',
    background: 'rgba(245, 158, 11, 0.2)',
    pointerEvents: 'none'
  },
  instructions: {
    textAlign: 'center',
    padding: 'var(--space-xl)',
    color: 'var(--color-text-muted)'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-md)'
  },
  formRow: {
    display: 'flex',
    gap: 'var(--space-md)',
    alignItems: 'center'
  },
  label: {
    fontSize: '0.85rem',
    color: 'var(--color-text-secondary)',
    minWidth: '80px'
  },
  input: {
    flex: 1,
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--color-text-primary)',
    fontSize: '0.9rem'
  },
  select: {
    flex: 1,
    padding: 'var(--space-sm) var(--space-md)',
    background: 'var(--color-bg-secondary)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--color-text-primary)',
    fontSize: '0.9rem'
  },
  button: {
    padding: 'var(--space-sm) var(--space-lg)',
    borderRadius: 'var(--radius-md)',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 500,
    transition: 'all 0.2s'
  },
  buttonPrimary: {
    background: 'var(--gradient-gold)',
    color: 'white'
  },
  buttonSecondary: {
    background: 'var(--color-bg-tertiary)',
    color: 'var(--color-text-primary)',
    border: '1px solid var(--color-border)'
  },
  buttonDanger: {
    background: 'rgba(239, 68, 68, 0.2)',
    color: '#ef4444',
    border: '1px solid rgba(239, 68, 68, 0.3)'
  },
  templateGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
    gap: 'var(--space-md)'
  },
  templateCard: {
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)',
    padding: 'var(--space-sm)',
    border: '1px solid var(--color-border)',
    textAlign: 'center',
    position: 'relative'
  },
  templateImage: {
    width: '80px',
    height: '100px',
    objectFit: 'cover',
    borderRadius: 'var(--radius-sm)',
    marginBottom: 'var(--space-xs)'
  },
  templateName: {
    fontSize: '0.75rem',
    color: 'var(--color-text-primary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  templateMeta: {
    fontSize: '0.65rem',
    color: 'var(--color-text-muted)'
  },
  deleteButton: {
    position: 'absolute',
    top: '4px',
    right: '4px',
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    background: 'rgba(239, 68, 68, 0.8)',
    color: 'white',
    border: 'none',
    cursor: 'pointer',
    fontSize: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  preview: {
    display: 'flex',
    gap: 'var(--space-md)',
    alignItems: 'flex-start',
    marginTop: 'var(--space-md)'
  },
  previewImage: {
    width: '80px',
    height: '100px',
    objectFit: 'cover',
    borderRadius: 'var(--radius-sm)',
    border: '2px solid var(--color-accent)'
  },
  previewInfo: {
    flex: 1
  },
  emptyState: {
    textAlign: 'center',
    padding: 'var(--space-xl)',
    color: 'var(--color-text-muted)'
  },
  stats: {
    display: 'flex',
    gap: 'var(--space-lg)',
    padding: 'var(--space-md)',
    background: 'var(--color-bg-secondary)',
    borderRadius: 'var(--radius-md)',
    marginBottom: 'var(--space-md)'
  },
  stat: {
    textAlign: 'center'
  },
  statValue: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: 'var(--color-accent)'
  },
  statLabel: {
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)'
  }
};

const HEROES = [
  { id: 'all', name: 'Todos' },
  { id: 'vanessa', name: 'Vanessa' },
  { id: 'dooley', name: 'Dooley' },
  { id: 'jules', name: 'Jules' },
  { id: 'pygmalien', name: 'Pygmalien' },
  { id: 'mak', name: 'Mak' },
  { id: 'stelle', name: 'Stelle' }
];

const CATEGORIES = [
  { id: 'weapon', name: 'Arma' },
  { id: 'armor', name: 'Armadura' },
  { id: 'accessory', name: 'Acessorio' },
  { id: 'consumable', name: 'Consumivel' },
  { id: 'skill', name: 'Skill' },
  { id: 'other', name: 'Outro' }
];

function TemplateManager({ capturedFrame, onClose }) {
  const [activeTab, setActiveTab] = useState('add'); // 'add' | 'manage' | 'import'
  const [templates, setTemplates] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);
  
  // Estados para adicionar template
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [templateName, setTemplateName] = useState('');
  const [templateHero, setTemplateHero] = useState('all');
  const [templateCategory, setTemplateCategory] = useState('weapon');
  const [isSaving, setIsSaving] = useState(false);
  
  // Estados para importação
  const [importProgress, setImportProgress] = useState(null);
  const [importResult, setImportResult] = useState(null);
  const [isImporting, setIsImporting] = useState(false);
  const [showScraperScript, setShowScraperScript] = useState(false);
  
  const imageRef = useRef(null);
  const fileInputRef = useRef(null);
  
  console.log('[TEMPLATE-MANAGER] Renderizando - Frame:', capturedFrame ? 'Presente' : 'Ausente');
  
  // Inicializar serviço e carregar templates
  useEffect(() => {
    const init = async () => {
      console.log('[TEMPLATE-MANAGER] Inicializando...');
      await initTemplateMatching();
      const loadedTemplates = getAllTemplates();
      setTemplates(loadedTemplates);
      setIsInitialized(true);
      console.log('[TEMPLATE-MANAGER] Templates carregados:', loadedTemplates.length);
    };
    
    init();
  }, []);
  
  // Handler para clique na imagem
  const handleImageClick = useCallback(async (e) => {
    if (!capturedFrame || !imageRef.current) return;
    
    const rect = imageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const width = rect.width;
    const height = rect.height;
    
    console.log('[TEMPLATE-MANAGER] Clique em:', { x, y, width, height });
    
    // Detectar região do slot clicado
    const region = detectClickedRegion(capturedFrame, x, y, width, height);
    setSelectedRegion({
      ...region,
      // Converter para pixels para exibição
      displayX: region.x * width,
      displayY: region.y * height,
      displayWidth: region.width * width,
      displayHeight: region.height * height
    });
    
    // Criar preview do template
    try {
      const template = await createTemplateFromRegion(capturedFrame, region);
      setPreviewImage(template.imageData);
      console.log('[TEMPLATE-MANAGER] Preview criado');
    } catch (error) {
      console.error('[TEMPLATE-MANAGER] Erro ao criar preview:', error);
    }
  }, [capturedFrame]);
  
  // Salvar template
  const handleSaveTemplate = async () => {
    if (!previewImage || !templateName.trim()) {
      alert('Selecione uma regiao e de um nome ao template');
      return;
    }
    
    setIsSaving(true);
    console.log('[TEMPLATE-MANAGER] Salvando template:', templateName);
    
    try {
      const template = await createTemplateFromRegion(capturedFrame, selectedRegion, {
        originalName: templateName
      });
      
      template.name = templateName.trim();
      template.hero = templateHero;
      template.category = templateCategory;
      
      await saveTemplate(template);
      
      // Atualizar lista
      setTemplates(getAllTemplates());
      
      // Limpar formulário
      setSelectedRegion(null);
      setPreviewImage(null);
      setTemplateName('');
      
      console.log('[TEMPLATE-MANAGER] Template salvo com sucesso');
    } catch (error) {
      console.error('[TEMPLATE-MANAGER] Erro ao salvar:', error);
      alert('Erro ao salvar template: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };
  
  // Deletar template
  const handleDeleteTemplate = async (templateId) => {
    if (!confirm('Tem certeza que deseja remover este template?')) return;
    
    try {
      await deleteTemplate(templateId);
      setTemplates(getAllTemplates());
      console.log('[TEMPLATE-MANAGER] Template removido:', templateId);
    } catch (error) {
      console.error('[TEMPLATE-MANAGER] Erro ao remover:', error);
    }
  };
  
  // Importar arquivo JSON
  const handleFileImport = async (event) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;
    
    console.log('[TEMPLATE-MANAGER] Importando arquivos:', files.map(f => f.name));
    setIsImporting(true);
    setImportProgress(null);
    setImportResult(null);
    
    try {
      // Combinar todos os JSONs
      let allItems = [];
      
      for (const file of files) {
        console.log('[TEMPLATE-MANAGER] Processando:', file.name);
        const text = await file.text();
        const data = JSON.parse(text);
        
        if (Array.isArray(data)) {
          allItems = allItems.concat(data);
          console.log('[TEMPLATE-MANAGER]', file.name, ':', data.length, 'itens');
        }
      }
      
      console.log('[TEMPLATE-MANAGER] Total de itens combinados:', allItems.length);
      
      const result = await importTemplatesFromJSON(allItems, {
        skipExisting: true,
        onProgress: setImportProgress
      });
      
      setImportResult(result);
      
      if (result.success) {
        setTemplates(getAllTemplates());
      }
      
      console.log('[TEMPLATE-MANAGER] Importação concluída:', result);
    } catch (error) {
      console.error('[TEMPLATE-MANAGER] Erro na importação:', error);
      setImportResult({ success: false, error: error.message });
    } finally {
      setIsImporting(false);
      // Limpar input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };
  
  // Copiar script para clipboard
  const handleCopyScript = (script) => {
    navigator.clipboard.writeText(script).then(() => {
      alert('Script copiado! Cole no console (F12) do site howbazaar.gg');
    }).catch(err => {
      console.error('Erro ao copiar:', err);
    });
  };
  
  const status = getStatus();
  
  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.title}>
          <span>🎨</span>
          <span>Gerenciador de Templates</span>
          <span style={styles.badge}>{templates.length} templates</span>
        </div>
        {onClose && (
          <button 
            style={{...styles.button, ...styles.buttonSecondary}}
            onClick={onClose}
          >
            Fechar
          </button>
        )}
      </div>
      
      {/* Stats */}
      <div style={styles.stats}>
        <div style={styles.stat}>
          <div style={styles.statValue}>{templates.length}</div>
          <div style={styles.statLabel}>Templates</div>
        </div>
        <div style={styles.stat}>
          <div style={styles.statValue}>
            {templates.filter(t => t.hero === 'all').length}
          </div>
          <div style={styles.statLabel}>Universais</div>
        </div>
        <div style={styles.stat}>
          <div style={styles.statValue}>
            {new Set(templates.map(t => t.category)).size}
          </div>
          <div style={styles.statLabel}>Categorias</div>
        </div>
      </div>
      
      {/* Tabs */}
      <div style={styles.tabs}>
        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'add' ? styles.tabActive : {})
          }}
          onClick={() => setActiveTab('add')}
        >
          + Adicionar Manual
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'import' ? styles.tabActive : {})
          }}
          onClick={() => setActiveTab('import')}
        >
          📥 Importar
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'manage' ? styles.tabActive : {})
          }}
          onClick={() => setActiveTab('manage')}
        >
          Gerenciar ({templates.length})
        </button>
      </div>
      
      {/* Input file oculto */}
      <input
        type="file"
        ref={fileInputRef}
        accept=".json"
        multiple
        style={{ display: 'none' }}
        onChange={handleFileImport}
      />
      
      {/* Tab Content - Import */}
      {activeTab === 'import' && (
        <div style={styles.card}>
          <h3 style={{ marginBottom: 'var(--space-md)', color: 'var(--color-text-primary)' }}>
            Importar Templates Automaticamente
          </h3>
          
          <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-md)' }}>
            Importe templates de itens do site howbazaar.gg para detectar automaticamente os itens do jogo.
          </p>
          
          {/* Passo 1: Baixar JSON */}
          <div style={{
            background: 'var(--color-bg-secondary)',
            padding: 'var(--space-md)',
            borderRadius: 'var(--radius-md)',
            marginBottom: 'var(--space-md)'
          }}>
            <h4 style={{ color: 'var(--color-text-primary)', marginBottom: 'var(--space-sm)' }}>
              Passo 1: Baixar dados do jogo
            </h4>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: 'var(--space-sm)' }}>
              Salve o HTML, abra no navegador e baixe items, skills, merchants e skins (~1380 templates):
            </p>
            
            <div style={{ marginTop: 'var(--space-md)', display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
              <button
                style={{...styles.button, ...styles.buttonPrimary}}
                onClick={() => {
                  const blob = new Blob([`<!DOCTYPE html>
<html>
<head><title>Download Bazaar Data</title></head>
<body style="font-family: Arial; padding: 20px; background: #1a1a2e; color: white;">
<h1>Baixar dados do Bazaar</h1>
<p>Items + Skills + Merchants + Skins</p>
<button onclick="baixarTudo()" style="padding: 15px 30px; font-size: 18px; cursor: pointer; background: #f59e0b; border: none; border-radius: 8px; color: black; font-weight: bold;">
  Baixar TUDO (~1380 templates)
</button>
<p id="status"></p>
<div id="monsters-info" style="display:none; margin-top: 20px; padding: 15px; background: #2a2a4e; border-radius: 8px;">
  <h3 style="color: #f59e0b;">Para baixar Monsters (+105):</h3>
  <ol style="font-size: 14px;">
    <li>Va para <a href="https://www.howbazaar.gg/monsters" target="_blank" style="color: #60a5fa;">howbazaar.gg/monsters</a></li>
    <li>Abra o console (F12 > Console)</li>
    <li>Cole o script abaixo e pressione Enter</li>
  </ol>
  <textarea id="monster-script" style="width:100%;height:60px;margin-top:10px;font-size:9px;background:#1a1a2e;color:#fff;border:1px solid #444;padding:8px;" readonly></textarea>
  <button onclick="navigator.clipboard.writeText(document.getElementById('monster-script').value);this.innerText='Copiado!'" style="margin-top:8px;padding:8px 16px;cursor:pointer;">Copiar Script</button>
</div>
<script>
const monsterScript = 'const m=Array.from(document.querySelectorAll("img")).filter(i=>i.src.includes("monsters")).map(i=>{const id=i.src.match(/([a-f0-9-]{36})/)?.[1];const n=i.alt||"Unknown";return{id,name:n,type:"monster",imageUrl:i.src}}).filter(m=>m.id);const u=[...new Map(m.map(x=>[x.name,x])).values()];const b=new Blob([JSON.stringify(u,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="bazaar-monsters.json";a.click();console.log(u.length+" monsters!")';

// Skins pre-definidas (69 skins encontradas)
const SKINS = [
  {id:'skin_van_01a',name:'Vanessa Skin 01a',hero:'Vanessa',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_van_01a_portrait.webp'},
  {id:'skin_van_01b',name:'Vanessa Skin 01b',hero:'Vanessa',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_van_01b_portrait.webp'},
  {id:'skin_van_02a',name:'Vanessa Skin 02a',hero:'Vanessa',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_van_02a_portrait.webp'},
  {id:'skin_van_02b',name:'Vanessa Skin 02b',hero:'Vanessa',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_van_02b_portrait.webp'},
  {id:'skin_van_03a',name:'Vanessa Skin 03a',hero:'Vanessa',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_van_03a_portrait.webp'},
  {id:'skin_van_03b',name:'Vanessa Skin 03b',hero:'Vanessa',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_van_03b_portrait.webp'},
  {id:'skin_van_03c',name:'Vanessa Skin 03c',hero:'Vanessa',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_van_03c_portrait.webp'},
  {id:'skin_van_05a',name:'Vanessa Skin 05a',hero:'Vanessa',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_van_05a_portrait.webp'},
  {id:'skin_van_06a',name:'Vanessa Skin 06a',hero:'Vanessa',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_van_06a_portrait.webp'},
  {id:'skin_van_07a',name:'Vanessa Skin 07a',hero:'Vanessa',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_van_07a_portrait.webp'},
  {id:'skin_van_08a',name:'Vanessa Skin 08a',hero:'Vanessa',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_van_08a_portrait.webp'},
  {id:'skin_van_10a',name:'Vanessa Skin 10a',hero:'Vanessa',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_van_10a_portrait.webp'},
  {id:'skin_van_11a',name:'Vanessa Skin 11a',hero:'Vanessa',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_van_11a_portrait.webp'},
  {id:'skin_van_12a',name:'Vanessa Skin 12a',hero:'Vanessa',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_van_12a_portrait.webp'},
  {id:'skin_doo_01a',name:'Dooley Skin 01a',hero:'Dooley',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_doo_01a_portrait.webp'},
  {id:'skin_doo_02a',name:'Dooley Skin 02a',hero:'Dooley',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_doo_02a_portrait.webp'},
  {id:'skin_doo_02b',name:'Dooley Skin 02b',hero:'Dooley',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_doo_02b_portrait.webp'},
  {id:'skin_doo_03a',name:'Dooley Skin 03a',hero:'Dooley',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_doo_03a_portrait.webp'},
  {id:'skin_doo_04a',name:'Dooley Skin 04a',hero:'Dooley',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_doo_04a_portrait.webp'},
  {id:'skin_doo_04b',name:'Dooley Skin 04b',hero:'Dooley',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_doo_04b_portrait.webp'},
  {id:'skin_doo_05a',name:'Dooley Skin 05a',hero:'Dooley',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_doo_05a_portrait.webp'},
  {id:'skin_doo_06a',name:'Dooley Skin 06a',hero:'Dooley',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_doo_06a_portrait.webp'},
  {id:'skin_pyg_01a',name:'Pygmalien Skin 01a',hero:'Pygmalien',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_pyg_01a_portrait.webp'},
  {id:'skin_pyg_01b',name:'Pygmalien Skin 01b',hero:'Pygmalien',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_pyg_01b_portrait.webp'},
  {id:'skin_pyg_02a',name:'Pygmalien Skin 02a',hero:'Pygmalien',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_pyg_02a_portrait.webp'},
  {id:'skin_pyg_02b',name:'Pygmalien Skin 02b',hero:'Pygmalien',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_pyg_02b_portrait.webp'},
  {id:'skin_pyg_03a',name:'Pygmalien Skin 03a',hero:'Pygmalien',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_pyg_03a_portrait.webp'},
  {id:'skin_pyg_04b',name:'Pygmalien Skin 04b',hero:'Pygmalien',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_pyg_04b_portrait.webp'},
  {id:'skin_pyg_05a',name:'Pygmalien Skin 05a',hero:'Pygmalien',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_pyg_05a_portrait.webp'},
  {id:'skin_pyg_05b',name:'Pygmalien Skin 05b',hero:'Pygmalien',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_pyg_05b_portrait.webp'},
  {id:'skin_pyg_06a',name:'Pygmalien Skin 06a',hero:'Pygmalien',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_pyg_06a_portrait.webp'},
  {id:'skin_pyg_06b',name:'Pygmalien Skin 06b',hero:'Pygmalien',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_pyg_06b_portrait.webp'},
  {id:'skin_pyg_09a',name:'Pygmalien Skin 09a',hero:'Pygmalien',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_pyg_09a_portrait.webp'},
  {id:'skin_pyg_10a',name:'Pygmalien Skin 10a',hero:'Pygmalien',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_pyg_10a_portrait.webp'},
  {id:'skin_mak_01a',name:'Mak Skin 01a',hero:'Mak',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_mak_01a_portrait.webp'},
  {id:'skin_mak_02a',name:'Mak Skin 02a',hero:'Mak',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_mak_02a_portrait.webp'},
  {id:'skin_mak_03a',name:'Mak Skin 03a',hero:'Mak',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_mak_03a_portrait.webp'},
  {id:'skin_mak_04a',name:'Mak Skin 04a',hero:'Mak',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_mak_04a_portrait.webp'},
  {id:'skin_mak_05a',name:'Mak Skin 05a',hero:'Mak',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_mak_05a_portrait.webp'},
  {id:'skin_mak_06a',name:'Mak Skin 06a',hero:'Mak',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_mak_06a_portrait.webp'},
  {id:'skin_mak_07a',name:'Mak Skin 07a',hero:'Mak',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_mak_07a_portrait.webp'},
  {id:'skin_mak_08a',name:'Mak Skin 08a',hero:'Mak',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_mak_08a_portrait.webp'},
  {id:'skin_mak_09a',name:'Mak Skin 09a',hero:'Mak',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_mak_09a_portrait.webp'},
  {id:'skin_mak_10a',name:'Mak Skin 10a',hero:'Mak',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_mak_10a_portrait.webp'},
  {id:'skin_mak_12a',name:'Mak Skin 12a',hero:'Mak',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_mak_12a_portrait.webp'},
  {id:'skin_mak_13a',name:'Mak Skin 13a',hero:'Mak',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_mak_13a_portrait.webp'},
  {id:'skin_ste_01a',name:'Stelle Skin 01a',hero:'Stelle',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_ste_01a_portrait.webp'},
  {id:'skin_ste_01b',name:'Stelle Skin 01b',hero:'Stelle',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_ste_01b_portrait.webp'},
  {id:'skin_ste_02a',name:'Stelle Skin 02a',hero:'Stelle',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_ste_02a_portrait.webp'},
  {id:'skin_ste_02b',name:'Stelle Skin 02b',hero:'Stelle',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_ste_02b_portrait.webp'},
  {id:'skin_ste_03a',name:'Stelle Skin 03a',hero:'Stelle',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_ste_03a_portrait.webp'},
  {id:'skin_ste_04a',name:'Stelle Skin 04a',hero:'Stelle',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_ste_04a_portrait.webp'},
  {id:'skin_ste_05a',name:'Stelle Skin 05a',hero:'Stelle',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_ste_05a_portrait.webp'},
  {id:'skin_ste_06a',name:'Stelle Skin 06a',hero:'Stelle',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_ste_06a_portrait.webp'},
  {id:'skin_ste_07a',name:'Stelle Skin 07a',hero:'Stelle',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_ste_07a_portrait.webp'},
  {id:'skin_ste_08a',name:'Stelle Skin 08a',hero:'Stelle',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_ste_08a_portrait.webp'},
  {id:'skin_ste_09a',name:'Stelle Skin 09a',hero:'Stelle',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_ste_09a_portrait.webp'},
  {id:'skin_ste_10a',name:'Stelle Skin 10a',hero:'Stelle',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_ste_10a_portrait.webp'},
  {id:'skin_ste_12a',name:'Stelle Skin 12a',hero:'Stelle',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_ste_12a_portrait.webp'},
  {id:'skin_jul_01a',name:'Jules Skin 01a',hero:'Jules',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_jul_01a_portrait.webp'},
  {id:'skin_jul_02a',name:'Jules Skin 02a',hero:'Jules',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_jul_02a_portrait.webp'},
  {id:'skin_jul_02b',name:'Jules Skin 02b',hero:'Jules',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_jul_02b_portrait.webp'},
  {id:'skin_jul_03a',name:'Jules Skin 03a',hero:'Jules',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_jul_03a_portrait.webp'},
  {id:'skin_jul_03b',name:'Jules Skin 03b',hero:'Jules',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_jul_03b_portrait.webp'},
  {id:'skin_jul_04a',name:'Jules Skin 04a',hero:'Jules',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_jul_04a_portrait.webp'},
  {id:'skin_jul_05a',name:'Jules Skin 05a',hero:'Jules',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_jul_05a_portrait.webp'},
  {id:'skin_jul_06a',name:'Jules Skin 06a',hero:'Jules',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_jul_06a_portrait.webp'},
  {id:'skin_jul_08a',name:'Jules Skin 08a',hero:'Jules',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_jul_08a_portrait.webp'},
  {id:'skin_jul_09a',name:'Jules Skin 09a',hero:'Jules',type:'skin',imageUrl:'https://static.dotgg.gg/thebazaar/skins/skin_jul_09a_portrait.webp'}
];

async function baixarTudo() {
  const status = document.getElementById('status');
  status.innerText = 'Baixando...';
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
    
    const all = [...items, ...skills, ...merchants, ...SKINS];
    const blob = new Blob([JSON.stringify(all, null, 2)], {type: 'application/json'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'bazaar-all-data.json';
    a.click();
    
    status.innerHTML = '<span style="color:#22c55e">✓ Baixado! ' + items.length + ' items + ' + skills.length + ' skills + ' + merchants.length + ' merchants + ' + SKINS.length + ' skins = ' + all.length + ' total</span>';
    
    document.getElementById('monsters-info').style.display = 'block';
    document.getElementById('monster-script').value = monsterScript;
  } catch(e) {
    status.innerText = 'Erro: ' + e.message;
  }
}
<\/script>
</body>
</html>`], { type: 'text/html' });
                  const a = document.createElement('a');
                  a.href = URL.createObjectURL(blob);
                  a.download = 'download-bazaar-data.html';
                  a.click();
                }}
              >
                📥 Baixar HTML
              </button>
              <button
                style={{...styles.button, ...styles.buttonSecondary}}
                onClick={() => setShowScraperScript(!showScraperScript)}
              >
                {showScraperScript ? 'Ocultar Script' : 'Ver Script (avancado)'}
              </button>
            </div>
            
            {showScraperScript && (
              <div style={{ marginTop: 'var(--space-md)' }}>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', marginBottom: 'var(--space-xs)' }}>
                  Alternativa: Cole no console (F12) do howbazaar.gg (digite "allow pasting" primeiro):
                </p>
                <pre style={{
                  padding: 'var(--space-sm)',
                  background: 'var(--color-bg-primary)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.6rem',
                  overflow: 'auto',
                  maxHeight: '100px',
                  color: 'var(--color-text-muted)'
                }}>
                  {SCRAPER_SCRIPT}
                </pre>
                <button
                  style={{...styles.button, ...styles.buttonSecondary, marginTop: 'var(--space-xs)'}}
                  onClick={() => handleCopyScript(SCRAPER_SCRIPT)}
                >
                  📋 Copiar Script
                </button>
              </div>
            )}
          </div>
          
          {/* Passo 2: Import */}
          <div style={{
            background: 'var(--color-bg-secondary)',
            padding: 'var(--space-md)',
            borderRadius: 'var(--radius-md)',
            marginBottom: 'var(--space-md)'
          }}>
            <h4 style={{ color: 'var(--color-text-primary)', marginBottom: 'var(--space-sm)' }}>
              Passo 2: Importar arquivos JSON
            </h4>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: 'var(--space-md)' }}>
              Selecione os arquivos baixados (pode selecionar varios de uma vez):
            </p>
            
            <button
              style={{...styles.button, ...styles.buttonPrimary}}
              onClick={() => fileInputRef.current?.click()}
              disabled={isImporting}
            >
              {isImporting ? 'Importando...' : '📂 Selecionar arquivo(s) JSON'}
            </button>
            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginLeft: '8px' }}>
              (bazaar-all-data.json + bazaar-monsters.json)
            </span>
            
            {/* Progress */}
            {importProgress && (
              <div style={{ marginTop: 'var(--space-md)' }}>
                {/* Current item */}
                {importProgress.currentItem && (
                  <div style={{ 
                    fontSize: '0.8rem', 
                    color: 'var(--color-text-primary)',
                    marginBottom: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-xs)'
                  }}>
                    {importProgress.status === 'downloading' && '⬇️'}
                    {importProgress.status === 'imported' && '✓'}
                    {importProgress.status === 'skipped' && '⏭️'}
                    <span>{importProgress.currentItem}</span>
                  </div>
                )}
                
                {/* Progress bar */}
                <div style={{
                  background: 'var(--color-bg-primary)',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  height: '8px'
                }}>
                  <div style={{
                    width: `${(importProgress.current / importProgress.total) * 100}%`,
                    height: '100%',
                    background: 'var(--gradient-gold)',
                    transition: 'width 0.3s'
                  }} />
                </div>
                
                {/* Stats */}
                <div style={{ 
                  fontSize: '0.75rem', 
                  color: 'var(--color-text-muted)', 
                  marginTop: '4px',
                  display: 'flex',
                  justifyContent: 'space-between'
                }}>
                  <span>{importProgress.current}/{importProgress.total}</span>
                  <span>
                    ✓ {importProgress.imported} | 
                    ⏭️ {importProgress.skipped} | 
                    ❌ {importProgress.errors}
                  </span>
                </div>
                
                {/* Estimated time */}
                {importProgress.current > 10 && (
                  <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                    Tempo estimado restante: ~{Math.ceil((importProgress.total - importProgress.current) * 0.3 / 60)} min
                  </div>
                )}
              </div>
            )}
            
            {/* Result */}
            {importResult && (
              <div style={{
                marginTop: 'var(--space-md)',
                padding: 'var(--space-sm)',
                borderRadius: 'var(--radius-sm)',
                background: importResult.success 
                  ? 'rgba(34, 197, 94, 0.1)' 
                  : 'rgba(239, 68, 68, 0.1)',
                border: `1px solid ${importResult.success ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                color: importResult.success ? '#22c55e' : '#ef4444'
              }}>
                {importResult.success 
                  ? `✓ Importacao concluida! ${importResult.imported} templates importados, ${importResult.skipped} pulados, ${importResult.errors} erros.`
                  : `✗ Erro: ${importResult.error}`
                }
              </div>
            )}
          </div>
          
          {/* Info sobre processo */}
          <div style={{
            padding: 'var(--space-sm)',
            background: 'rgba(59, 130, 246, 0.1)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            fontSize: '0.75rem',
            color: '#60a5fa'
          }}>
            <strong>ℹ️ Info:</strong> A importacao baixa cada imagem individualmente. 
            Para ~1300 itens (894 items + 371 skills + 39 merchants) pode levar 5-10 minutos.
            As imagens sao armazenadas localmente no navegador (IndexedDB).
          </div>
        </div>
      )}
      
      {/* Tab Content */}
      {activeTab === 'add' && (
        <div style={styles.card}>
          <h3 style={{ marginBottom: 'var(--space-md)', color: 'var(--color-text-primary)' }}>
            Adicionar Novo Template
          </h3>
          
          {!capturedFrame ? (
            <div style={styles.instructions}>
              <p>Para adicionar um template:</p>
              <ol style={{ textAlign: 'left', maxWidth: '400px', margin: '0 auto' }}>
                <li>Inicie a captura de tela no painel principal</li>
                <li>Pause a captura quando o item desejado estiver visivel</li>
                <li>Volte aqui e clique no item para seleciona-lo</li>
              </ol>
            </div>
          ) : (
            <>
              <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-sm)' }}>
                Clique no item que deseja cadastrar:
              </p>
              
              {/* Area de captura clicavel */}
              <div style={styles.captureArea} onClick={handleImageClick}>
                <img
                  ref={imageRef}
                  src={capturedFrame}
                  alt="Captured frame"
                  style={styles.captureImage}
                />
                
                {/* Box de selecao */}
                {selectedRegion && (
                  <div style={{
                    ...styles.selectionBox,
                    left: selectedRegion.displayX + 'px',
                    top: selectedRegion.displayY + 'px',
                    width: selectedRegion.displayWidth + 'px',
                    height: selectedRegion.displayHeight + 'px'
                  }} />
                )}
              </div>
              
              {/* Preview e formulario */}
              {previewImage && (
                <div style={styles.preview}>
                  <img src={previewImage} alt="Preview" style={styles.previewImage} />
                  
                  <div style={styles.previewInfo}>
                    <div style={styles.form}>
                      <div style={styles.formRow}>
                        <label style={styles.label}>Nome:</label>
                        <input
                          type="text"
                          style={styles.input}
                          value={templateName}
                          onChange={(e) => setTemplateName(e.target.value)}
                          placeholder="Ex: Oni Mask, Flamethrower..."
                        />
                      </div>
                      
                      <div style={styles.formRow}>
                        <label style={styles.label}>Heroi:</label>
                        <select
                          style={styles.select}
                          value={templateHero}
                          onChange={(e) => setTemplateHero(e.target.value)}
                        >
                          {HEROES.map(hero => (
                            <option key={hero.id} value={hero.id}>{hero.name}</option>
                          ))}
                        </select>
                      </div>
                      
                      <div style={styles.formRow}>
                        <label style={styles.label}>Categoria:</label>
                        <select
                          style={styles.select}
                          value={templateCategory}
                          onChange={(e) => setTemplateCategory(e.target.value)}
                        >
                          {CATEGORIES.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                          ))}
                        </select>
                      </div>
                      
                      <div style={styles.formRow}>
                        <button
                          style={{...styles.button, ...styles.buttonPrimary}}
                          onClick={handleSaveTemplate}
                          disabled={isSaving || !templateName.trim()}
                        >
                          {isSaving ? 'Salvando...' : 'Salvar Template'}
                        </button>
                        
                        <button
                          style={{...styles.button, ...styles.buttonSecondary}}
                          onClick={() => {
                            setSelectedRegion(null);
                            setPreviewImage(null);
                            setTemplateName('');
                          }}
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
      
      {activeTab === 'manage' && (
        <div style={styles.card}>
          <h3 style={{ marginBottom: 'var(--space-md)', color: 'var(--color-text-primary)' }}>
            Templates Cadastrados
          </h3>
          
          {templates.length === 0 ? (
            <div style={styles.emptyState}>
              <p>Nenhum template cadastrado ainda.</p>
              <p>Use a aba "Adicionar Template" para comecar.</p>
            </div>
          ) : (
            <div style={styles.templateGrid}>
              {templates.map(template => (
                <div key={template.id} style={styles.templateCard}>
                  <button
                    style={styles.deleteButton}
                    onClick={() => handleDeleteTemplate(template.id)}
                    title="Remover template"
                  >
                    x
                  </button>
                  
                  <img
                    src={template.imageData}
                    alt={template.name}
                    style={styles.templateImage}
                  />
                  
                  <div style={styles.templateName} title={template.name}>
                    {template.name}
                  </div>
                  
                  <div style={styles.templateMeta}>
                    {HEROES.find(h => h.id === template.hero)?.name || template.hero}
                    {' | '}
                    {CATEGORIES.find(c => c.id === template.category)?.name || template.category}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default TemplateManager;
