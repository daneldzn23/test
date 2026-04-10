import { useState } from 'react';
import { IcLupa, IcCompartilhar, IcCode, IcAbrirEsquerda, IcAbrirAbaixo, IcAbrirDireita } from './components/Icons';
import './App.css';
import TopHeader from './components/TopHeader';
import EditorToolbar from './components/EditorToolbar';
import LeftSidebar from './components/LeftSidebar';
import Canvas, { type Block, type BlockKind, DEFAULT_BLOCKS, generateCode, uid } from './components/Canvas';
import PropertiesPanel from './components/PropertiesPanel';
import CodePanel from './components/CodePanel';

type ViewId = '1' | '2' | '6';

interface StrategyTab {
  id: string;
  name: string;
  isDirty: boolean;
  blocks: Block[];
  code: string;
}

let tabSeq = 1;

// ─── Inner header ─────────────────────────────────────────────────────────────
interface InnerHeaderProps {
  tabs: StrategyTab[];
  activeTabId: string;
  onSelectTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  onAddTab: () => void;
  view: ViewId;
  onSetView: (v: ViewId) => void;
  showSidebar: boolean;
  onToggleSidebar: () => void;
}

function InnerHeader({ tabs, activeTabId, onSelectTab, onCloseTab, onAddTab, view, onSetView, showSidebar, onToggleSidebar }: InnerHeaderProps) {
  const hasCode  = view === '6';
  const hasProps = view === '2';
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
        <button className="inner-action-btn" title="Painel inferior"><IcAbrirAbaixo width={14} height={14} /></button>
        <button
          className={`inner-action-btn${hasProps ? ' active' : ''}`}
          title="Painel de propriedades"
          onClick={() => onSetView(hasProps ? '1' : '2')}
        ><IcAbrirDireita width={14} height={14} /></button>
        <button
          className={`inner-action-btn${showSidebar ? ' active' : ''}`}
          title="Painel lateral"
          onClick={onToggleSidebar}
        ><IcAbrirEsquerda width={14} height={14} /></button>
      </div>
    </div>
  );
}

// ─── Block helpers ────────────────────────────────────────────────────────────
function makeBlock(kind: BlockKind): Block {
  switch (kind) {
    case 'input-params': return { id: uid(), kind, params: [] };
    case 'variables':    return { id: uid(), kind, vars: [] };
    case 'assign':       return { id: uid(), kind, expression: '' };
    case 'plot':         return { id: uid(), kind, expression: 'Plot()' };
    case 'if':           return { id: uid(), kind, expression: 'true', thenBlocks: [], elseBlocks: [] };
  }
}

function insertAfter(blocks: Block[], afterId: string, newBlock: Block): Block[] {
  if (afterId === 'top') return [newBlock, ...blocks];
  const idx = blocks.findIndex(b => b.id === afterId);
  if (idx === -1) return [...blocks, newBlock];
  const next = [...blocks];
  next.splice(idx + 1, 0, newBlock);
  return next;
}

function findBlock(blocks: Block[], id: string): Block | null {
  for (const b of blocks) {
    if (b.id === id) return b;
    if (b.thenBlocks) { const f = findBlock(b.thenBlocks, id); if (f) return f; }
    if (b.elseBlocks) { const f = findBlock(b.elseBlocks, id); if (f) return f; }
  }
  return null;
}

function updateBlock(blocks: Block[], updated: Block): Block[] {
  return blocks.map(b => {
    if (b.id === updated.id) return updated;
    return {
      ...b,
      thenBlocks: b.thenBlocks ? updateBlock(b.thenBlocks, updated) : undefined,
      elseBlocks: b.elseBlocks ? updateBlock(b.elseBlocks, updated) : undefined,
    };
  });
}

function deleteBlock(blocks: Block[], id: string): Block[] {
  return blocks
    .filter(b => b.id !== id)
    .map(b => ({
      ...b,
      thenBlocks: b.thenBlocks ? deleteBlock(b.thenBlocks, id) : undefined,
      elseBlocks: b.elseBlocks ? deleteBlock(b.elseBlocks, id) : undefined,
    }));
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState<ViewId>('1');
  const [showSidebar, setShowSidebar] = useState(true);
  const [tabs, setTabs] = useState<StrategyTab[]>([{
    id: 'macd',
    name: 'MACD',
    isDirty: false,
    blocks: DEFAULT_BLOCKS,
    code: generateCode(DEFAULT_BLOCKS),
  }]);
  const [activeTabId, setActiveTabId] = useState('macd');
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  // afterId of the pending + button click (waiting for sidebar item)
  const [pendingInsertAfter, setPendingInsertAfter] = useState<string | null>(null);

  const activeTab = tabs.find(t => t.id === activeTabId) ?? tabs[0];
  const blocks = activeTab.blocks;
  const selectedBlock = selectedBlockId ? findBlock(blocks, selectedBlockId) : null;

  // ── tab operations ──────────────────────────────────────────────────────
  const handleAddTab = () => {
    const id = `new-${++tabSeq}`;
    setTabs(ts => [...ts, { id, name: 'Nova', isDirty: true, blocks: [], code: '' }]);
    setActiveTabId(id);
    setSelectedBlockId(null);
    setPendingInsertAfter(null);
  };

  const handleCloseTab = (id: string) => {
    setTabs(ts => {
      const next = ts.filter(t => t.id !== id);
      return next.length === 0 ? ts : next;
    });
    setActiveTabId(prev => {
      if (prev !== id) return prev;
      const remaining = tabs.filter(t => t.id !== id);
      const idx = tabs.findIndex(t => t.id === id);
      return remaining[Math.max(0, idx - 1)]?.id ?? remaining[0].id;
    });
  };

  // ── block state helpers ─────────────────────────────────────────────────
  const setBlocks = (next: Block[]) => {
    const code = generateCode(next);
    setTabs(ts => ts.map(t =>
      t.id === activeTabId ? { ...t, blocks: next, code, isDirty: true } : t
    ));
  };

  // ── insert ──────────────────────────────────────────────────────────────
  const doInsert = (kind: BlockKind, afterId: string) => {
    // Special case: inserting into a then/else branch of an if block
    const thenMatch = afterId.match(/^then-end-(.+)$/);
    const elseMatch = afterId.match(/^else-end-(.+)$/);
    if (thenMatch || elseMatch) {
      const parentId = (thenMatch ?? elseMatch)![1];
      const branch = thenMatch ? 'then' : 'else';
      const newBlock = makeBlock(kind);
      const next = blocks.map(b => {
        if (b.id !== parentId) return b;
        return branch === 'then'
          ? { ...b, thenBlocks: [...(b.thenBlocks ?? []), newBlock] }
          : { ...b, elseBlocks: [...(b.elseBlocks ?? []), newBlock] };
      });
      setBlocks(next);
      setSelectedBlockId(newBlock.id);
    } else {
      const newBlock = makeBlock(kind);
      setBlocks(insertAfter(blocks, afterId, newBlock));
      setSelectedBlockId(newBlock.id);
    }
    setPendingInsertAfter(null);
  };

  // Called when sidebar item is clicked (with a pending insert position)
  const handleSidebarAdd = (kind: BlockKind) => {
    if (pendingInsertAfter !== null) {
      doInsert(kind, pendingInsertAfter);
    } else {
      // No pending position — append at end
      const newBlock = makeBlock(kind);
      setBlocks([...blocks, newBlock]);
      setSelectedBlockId(newBlock.id);
    }
  };

  const handleAddBtnClick = (afterId: string) => {
    // Toggle pending: clicking the same btn again cancels
    setPendingInsertAfter(prev => prev === afterId ? null : afterId);
    setSelectedBlockId(null);
  };

  const handleDropItem = (kind: BlockKind, afterId: string) => {
    doInsert(kind, afterId);
  };

  const handleDeleteBlock = (id: string) => {
    setBlocks(deleteBlock(blocks, id));
    if (selectedBlockId === id) setSelectedBlockId(null);
  };

  const handleDeleteSubBlock = (parentId: string, branch: 'then' | 'else', subId: string) => {
    const next = blocks.map(b => {
      if (b.id !== parentId) return b;
      return branch === 'then'
        ? { ...b, thenBlocks: (b.thenBlocks ?? []).filter(s => s.id !== subId) }
        : { ...b, elseBlocks: (b.elseBlocks ?? []).filter(s => s.id !== subId) };
    });
    setBlocks(next);
    if (selectedBlockId === subId) setSelectedBlockId(null);
  };

  const handleBlockChange = (updated: Block) => {
    setBlocks(updateBlock(blocks, updated));
  };

  const handleSelectBlock = (id: string | null) => {
    setSelectedBlockId(id);
    if (id) setPendingInsertAfter(null);
    // Auto-open properties panel when a block is selected
    if (id && view === '1') setView('2');
  };

  const showProps = view === '2';
  const showCode  = view === '6';
  const isEmpty   = blocks.length === 0;

  return (
    <div className="app">
      <TopHeader />
      <EditorToolbar />
      <div className="content">
        {showSidebar && <LeftSidebar onAddBlock={handleSidebarAdd} />}
        <div className="main-pane">
          <InnerHeader
            tabs={tabs}
            activeTabId={activeTabId}
            onSelectTab={id => { setActiveTabId(id); setSelectedBlockId(null); setPendingInsertAfter(null); }}
            onCloseTab={handleCloseTab}
            onAddTab={handleAddTab}
            view={view}
            onSetView={setView}
            showSidebar={showSidebar}
            onToggleSidebar={() => setShowSidebar(s => !s)}
          />
          <div className="canvas-area">
            <Canvas
              key={activeTabId}
              view={isEmpty ? 'empty' : 'full'}
              blocks={blocks}
              selectedId={selectedBlockId}
              pendingInsertAfter={pendingInsertAfter}
              onSelectBlock={handleSelectBlock}
              onDeleteBlock={handleDeleteBlock}
              onDeleteSubBlock={handleDeleteSubBlock}
              onAddBtnClick={handleAddBtnClick}
              onDropItem={handleDropItem}
            />
            {showProps && (
              <PropertiesPanel
                block={selectedBlock}
                onChange={handleBlockChange}
              />
            )}
            {showCode && <CodePanel code={activeTab.code} />}
          </div>
        </div>
      </div>
    </div>
  );
}
