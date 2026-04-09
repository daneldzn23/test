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

interface InnerHeaderProps {
  view: ViewId;
  onSetView: (v: ViewId) => void;
}

function InnerHeader({ view, onSetView }: InnerHeaderProps) {
  const hasCode = view === '6';
  const hasProps = view === '2' || view === '3';
  return (
    <div className="inner-header">
      <div className="inner-tabs">
        <div className="inner-tab active">
          MACD*
          <button style={{ background: 'none', border: 'none', color: '#999', fontSize: 11, cursor: 'pointer', marginLeft: 2 }}>✕</button>
        </div>
        <button className="inner-tab-add" title="Nova aba">+</button>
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

  const isEmpty = view === '4' || view === '5';
  const showProps = view === '2' || view === '3';
  const showCode = view === '6';

  return (
    <div className="app">
      <TopHeader />
      <EditorToolbar />
      <div className="content">
        <LeftSidebar onAddBlock={item => setAddItem(item)} />
        <div className="main-pane">
          <InnerHeader view={view} onSetView={setView} />
          <div className="canvas-area">
            <Canvas
              view={isEmpty ? 'empty' : 'full'}
              addItem={addItem}
              onAddConsumed={() => setAddItem(null)}
            />
            {showProps && <PropertiesPanel />}
            {showCode && <CodePanel />}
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
