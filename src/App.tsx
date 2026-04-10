import { useState } from 'react';
import { IcLupa, IcCompartilhar, IcCode, IcAbrirEsquerda, IcAbrirAbaixo, IcAbrirDireita } from './components/Icons';
import './App.css';
import TopHeader from './components/TopHeader';
import EditorToolbar from './components/EditorToolbar';
import LeftSidebar from './components/LeftSidebar';
import Canvas from './components/Canvas';
import PropertiesPanel from './components/PropertiesPanel';
import CodePanel from './components/CodePanel';

// 6 Figma views:
// 1. editor — full canvas, no right panel
// 2. editor + properties panel (split)
// 3. editor + properties panel (split, alt)
// 4. editor — empty canvas
// 5. editor — empty canvas (alt)
// 6. editor + code panel (split)
type ViewId = '1' | '2' | '3' | '4' | '5' | '6';

const VIEW_LABELS: Record<ViewId, string> = {
  '1': 'Visual (full)',
  '2': 'Visual + Props',
  '3': 'Visual + Props (alt)',
  '4': 'Empty canvas',
  '5': 'Empty (alt)',
  '6': 'Visual + Code',
};

interface StrategyTab {
  id: string;
  name: string;
  isNew: boolean; // true = empty canvas (new strategy)
  isDirty: boolean;
  code: string;
}

let tabSeq = 1;

interface InnerHeaderProps {
  tabs: StrategyTab[];
  activeTabId: string;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  onAddTab: () => void;
  view: ViewId;
  onSetView: (v: ViewId) => void;
}

function InnerHeader({ tabs, activeTabId, onSelectTab, onCloseTab, onAddTab, view, onSetView }: InnerHeaderProps) {
  const hasCode = view === '6';
  const hasProps = view === '2' || view === '3';
  return (
    <div className="inner-header">
      <div className="inner-tabs">
        {tabs.map(tab => (
          <div
            key={tab.id}
            className={`inner-tab${tab.id === activeTabId ? ' active' : ''}`}
            onClick={() => onSelectTab(tab.id)}
          >
            {tab.name}{tab.isDirty ? '*' : ''}
            <button
              className="inner-tab-close"
              title="Fechar"
              onClick={e => { e.stopPropagation(); onCloseTab(tab.id); }}
            >✕</button>
          </div>
        ))}
        <button className="inner-add-tab" title="Nova estratégia" onClick={onAddTab}>+</button>
      </div>
      <div className="inner-actions">
        <button className="inner-action-btn" title="Buscar"><IcLupa width={14} height={14} /></button>
        <button className="inner-action-btn" title="Compartilhar"><IcCompartilhar width={14} height={14} /></button>
        <button
          className={`inner-action-btn${hasCode ? ' active' : ''}`}
          title="Painel de código"
          onClick={() => onSetView(hasCode ? '1' : '6')}
        ><IcCode width={14} height={14} /></button>
        <button
          className={`inner-action-btn${hasProps ? ' active' : ''}`}
          title="Painel esquerdo"
          onClick={() => onSetView(hasProps ? '1' : '2')}
        ><IcAbrirEsquerda width={14} height={14} /></button>
        <button className="inner-action-btn" title="Painel inferior"><IcAbrirAbaixo width={14} height={14} /></button>
        <button className="inner-action-btn" title="Painel direito"><IcAbrirDireita width={14} height={14} /></button>
      </div>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState<ViewId>('1');
  const [addItem, setAddItem] = useState<string | null>(null);
  const [tabs, setTabs] = useState<StrategyTab[]>([
    { id: 'macd', name: 'MACD', isNew: false, isDirty: false, code: '' },
  ]);
  const [activeTabId, setActiveTabId] = useState('macd');

  const activeTab = tabs.find(t => t.id === activeTabId) ?? tabs[0];

  const handleAddTab = () => {
    const id = `new-${++tabSeq}`;
    const newTab: StrategyTab = { id, name: 'Nova', isNew: true, isDirty: true, code: '' };
    setTabs(ts => [...ts, newTab]);
    setActiveTabId(id);
  };

  const handleCloseTab = (id: string) => {
    setTabs(ts => {
      const next = ts.filter(t => t.id !== id);
      if (next.length === 0) return ts;
      return next;
    });
    setActiveTabId(prev => {
      if (prev !== id) return prev;
      const idx = tabs.findIndex(t => t.id === id);
      const remaining = tabs.filter(t => t.id !== id);
      return remaining[Math.max(0, idx - 1)]?.id ?? remaining[0].id;
    });
  };

  const markDirty = () => {
    setTabs(ts => ts.map(t => t.id === activeTabId ? { ...t, isDirty: true } : t));
  };

  const updateCode = (code: string) => {
    setTabs(ts => ts.map(t => t.id === activeTabId ? { ...t, code } : t));
  };

  const showProps = view === '2' || view === '3';
  const showCode = view === '6';

  const canvasView = activeTab?.isNew ? 'empty' : (view === '4' || view === '5' ? 'empty' : 'full');

  return (
    <div className="app">
      <TopHeader />
      <EditorToolbar />
      <div className="content">
        <LeftSidebar onAddBlock={item => setAddItem(item)} />
        <div className="main-pane">
          <InnerHeader
            tabs={tabs}
            activeTabId={activeTabId}
            onSelectTab={setActiveTabId}
            onCloseTab={handleCloseTab}
            onAddTab={handleAddTab}
            view={view}
            onSetView={setView}
          />
          <div className="canvas-area">
            <Canvas
              key={activeTabId}
              view={canvasView}
              addItem={addItem}
              onAddConsumed={() => setAddItem(null)}
              onDirty={markDirty}
              onCodeChange={updateCode}
            />
            {showProps && <PropertiesPanel />}
            {showCode && <CodePanel code={activeTab?.code ?? ''} />}
          </div>
        </div>
      </div>

      {/* Prototype view switcher */}
      <div className="view-switcher">
        {(Object.keys(VIEW_LABELS) as ViewId[]).map(id => (
          <button
            key={id}
            className={view === id ? 'active' : ''}
            onClick={() => setView(id)}
            title={VIEW_LABELS[id]}
          >
            {id}. {VIEW_LABELS[id]}
          </button>
        ))}
      </div>
    </div>
  );
}
