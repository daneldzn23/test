import { useState, useEffect, useRef } from 'react';
import { Trash2, Plus, GitBranch, BarChart2, Equal } from 'lucide-react';

export type CanvasView = 'empty' | 'full';

// ─── Block types ─────────────────────────────────────────────────────────────
export type BlockKind = 'assign' | 'plot' | 'if' | 'input-params' | 'variables';

export interface Block {
  id: string;
  kind: BlockKind;
  value: string;
}

let idSeq = 0;
const uid = () => `b${++idSeq}`;

// ─── Shared components ────────────────────────────────────────────────────────
function Connector({ height = 36 }: { height?: number }) {
  return <div className="canvas-connector" style={{ height }} />;
}

function AddBtn({ onClick }: { onClick: () => void }) {
  return (
    <button className="canvas-add-btn" title="Adicionar bloco" onClick={onClick}>
      <Plus size={13} />
    </button>
  );
}

function DelBtn({ onClick }: { onClick: () => void }) {
  return (
    <button className="block-del" title="Excluir bloco" onClick={onClick}>
      <Trash2 size={13} />
    </button>
  );
}

// ─── SubBlock (used inside if branches) ──────────────────────────────────────
interface SubBlockProps {
  color: string;
  icon: React.ReactNode;
  title: string;
  value: string;
  onDelete: () => void;
}

function SubBlock({ color, icon, title, value, onDelete }: SubBlockProps) {
  const [val, setVal] = useState(value);
  return (
    <div className="sub-block">
      <div className="sub-block-header">
        <span className="sub-block-icon">{icon}</span>
        <span className="sub-block-title" style={{ color }}>{title}</span>
        <button className="sub-block-del" onClick={onDelete}><Trash2 size={12} /></button>
      </div>
      <div className="sub-block-input-row">
        <input className="sub-block-input" value={val} onChange={e => setVal(e.target.value)} />
      </div>
    </div>
  );
}

// ─── Assign / Plot block ──────────────────────────────────────────────────────
interface SimpleBlockProps {
  block: Block;
  onDelete: () => void;
}

function SimpleBlock({ block, onDelete }: SimpleBlockProps) {
  const [val, setVal] = useState(block.value);

  const isPlot = block.kind === 'plot';
  const color = isPlot ? 'var(--accent-blue, #1da9fb)' : 'var(--accent-yellow, #f7db81)';
  const title = isPlot ? 'Plotar no Gráfico' : 'Atribuir valor';
  const icon = isPlot ? <BarChart2 size={13} color="#1da9fb" /> : <Equal size={13} color="#f7db81" />;

  return (
    <div className="block">
      <div className="block-header">
        <span className="block-icon">{icon}</span>
        <span className="block-title" style={{ color }}>{title}</span>
        <DelBtn onClick={onDelete} />
      </div>
      <div className="block-input-row">
        <input className="block-input" value={val} onChange={e => setVal(e.target.value)} />
      </div>
    </div>
  );
}

// ─── If block ─────────────────────────────────────────────────────────────────
interface IfBlockProps {
  block: Block;
  onDelete: () => void;
}

interface BranchItem { id: string; color: string; title: string; icon: React.ReactNode; value: string; }

function IfBlock({ block, onDelete }: IfBlockProps) {
  const [cond, setCond] = useState(block.value);

  const [thenItems, setThenItems] = useState<BranchItem[]>([
    { id: uid(), color: '#f7db81', title: 'Atribuir valor', icon: <Equal size={13} color="#f7db81" />, value: 'sFast := MediaExp(FastPeriod, Close)' },
    { id: uid(), color: '#f7db81', title: 'Atribuir valor', icon: <Equal size={13} color="#f7db81" />, value: 'sSlow := MediaExp(SlowPeriod, Close)' },
    { id: uid(), color: '#f7db81', title: 'Atribuir valor', icon: <Equal size={13} color="#f7db81" />, value: 'sTrigger := MediaExp(TriggerPeriod, sFast - sSlow)' },
    { id: uid(), color: '#1da9fb', title: 'Plotar no Gráfico', icon: <BarChart2 size={13} color="#1da9fb" />, value: 'Plot(sFast - sSlow)' },
    { id: uid(), color: '#1da9fb', title: 'Plotar no Gráfico', icon: <BarChart2 size={13} color="#1da9fb" />, value: 'Plot2(sTrigger)' },
  ]);
  const [elseItems, setElseItems] = useState<BranchItem[]>([]);

  const addToThen = () => setThenItems(items => [...items, {
    id: uid(), color: '#f7db81', title: 'Atribuir valor',
    icon: <Equal size={13} color="#f7db81" />, value: '',
  }]);
  const addToElse = () => setElseItems(items => [...items, {
    id: uid(), color: '#f7db81', title: 'Atribuir valor',
    icon: <Equal size={13} color="#f7db81" />, value: '',
  }]);

  return (
    <div className="block if-block">
      <div className="block-header">
        <span className="block-icon"><GitBranch size={13} color="#ff9300" /></span>
        <span className="block-title" style={{ color: '#ff9300' }}>Condição (if)</span>
        <DelBtn onClick={onDelete} />
      </div>
      <div className="block-input-row">
        <span className="block-inline-label" style={{ color: '#ff9300' }}>if</span>
        <input className="block-input" value={cond} onChange={e => setCond(e.target.value)} />
      </div>
      <div className="if-body">
        {/* Then */}
        <div className="if-branch">
          <div className="if-branch-header">
            <span className="if-branch-label" style={{ color: '#bff7d8' }}>Then</span>
          </div>
          <div className="if-branch-body">
            {thenItems.map(item => (
              <SubBlock
                key={item.id}
                color={item.color}
                icon={item.icon}
                title={item.title}
                value={item.value}
                onDelete={() => setThenItems(items => items.filter(i => i.id !== item.id))}
              />
            ))}
            <AddBtn onClick={addToThen} />
          </div>
        </div>
        {/* Else */}
        <div className="if-branch">
          <div className="if-branch-header">
            <span className="if-branch-label" style={{ color: '#ff6d63' }}>Else</span>
          </div>
          <div className="if-branch-body">
            {elseItems.map(item => (
              <SubBlock
                key={item.id}
                color={item.color}
                icon={item.icon}
                title={item.title}
                value={item.value}
                onDelete={() => setElseItems(items => items.filter(i => i.id !== item.id))}
              />
            ))}
            <AddBtn onClick={addToElse} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Input Params block ───────────────────────────────────────────────────────
function InputParamsBlock({ block, onDelete }: SimpleBlockProps) {
  const [val, setVal] = useState(block.value);
  return (
    <div className="block">
      <div className="block-header">
        <span className="block-icon"><Plus size={13} color="#c2c2c2" /></span>
        <span className="block-title" style={{ color: '#c2c2c2' }}>Parâmetros de entrada</span>
        <DelBtn onClick={onDelete} />
      </div>
      <div className="block-input-row">
        <input className="block-input" value={val} onChange={e => setVal(e.target.value)} />
      </div>
    </div>
  );
}

// ─── Code generation ─────────────────────────────────────────────────────────
export function generateCode(blocks: Block[]): string {
  const inputBlocks = blocks.filter(b => b.kind === 'input-params');
  const varBlocks = blocks.filter(b => b.kind === 'variables');
  const codeBlocks = blocks.filter(b => b.kind !== 'input-params' && b.kind !== 'variables');

  const lines: string[] = [];

  if (inputBlocks.length > 0) {
    lines.push('input');
    inputBlocks.forEach(b => {
      b.value.split(';').map(s => s.trim()).filter(Boolean).forEach(p => {
        lines.push(`  ${p};`);
      });
    });
    lines.push('');
  }

  if (varBlocks.length > 0) {
    lines.push('var');
    varBlocks.forEach(b => {
      b.value.split(';').map(s => s.trim()).filter(Boolean).forEach(v => {
        const clean = v.replace(/^var\s+/i, '').trim();
        if (clean) lines.push(`  ${clean};`);
      });
    });
    lines.push('');
  }

  lines.push('begin');
  codeBlocks.forEach(b => {
    if (b.kind === 'if') {
      lines.push(`  if ${b.value} then`);
      lines.push('  begin');
      lines.push('    // then branch');
      lines.push('  end;');
    } else if (b.kind === 'assign') {
      lines.push(`  ${b.value};`);
    } else if (b.kind === 'plot') {
      lines.push(`  ${b.value};`);
    }
  });
  lines.push('end;');

  return lines.join('\n');
}

// ─── Canvas ───────────────────────────────────────────────────────────────────
const DEFAULT_BLOCKS: Block[] = [
  { id: uid(), kind: 'input-params', value: 'FastPeriod(12); SlowPeriod(26); TriggerPeriod(9)' },
  { id: uid(), kind: 'variables', value: 'sFast: Float; sSlow: Float; sTrigger: Float' },
  { id: uid(), kind: 'if', value: '(CurrentBar > SlowPeriod)' },
];

interface CanvasProps {
  view: CanvasView;
  addItem?: string | null;
  onAddConsumed?: () => void;
  onDirty?: () => void;
  onCodeChange?: (code: string) => void;
}

const BLOCK_MENU = [
  { kind: 'assign' as BlockKind, label: 'Atribuir valor (:=)', value: '' },
  { kind: 'plot' as BlockKind, label: 'Plotar no Gráfico', value: 'Plot()' },
  { kind: 'if' as BlockKind, label: 'Condição (Se/Então)', value: 'true' },
  { kind: 'input-params' as BlockKind, label: 'Parâmetros de entrada', value: '' },
];

export default function Canvas({ view, addItem, onAddConsumed, onDirty, onCodeChange }: CanvasProps) {
  const [blocks, setBlocks] = useState<Block[]>(view === 'full' ? DEFAULT_BLOCKS : []);
  const [showMenu, setShowMenu] = useState<string | null>(null);
  const isFirstRender = useRef(true);

  // Notify parent when blocks change (skip initial mount)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      // Emit initial code without marking dirty
      onCodeChange?.(generateCode(blocks));
      return;
    }
    onDirty?.();
    onCodeChange?.(generateCode(blocks));
  }, [blocks]); // eslint-disable-line react-hooks/exhaustive-deps

  // Consume addItem from sidebar double-click
  useEffect(() => {
    if (addItem) {
      const match = BLOCK_MENU.find(b => b.label === addItem);
      if (match) {
        setBlocks(bs => [...bs, { id: uid(), kind: match.kind, value: match.value }]);
      } else {
        setBlocks(bs => [...bs, { id: uid(), kind: 'assign', value: addItem }]);
      }
      onAddConsumed?.();
    }
  }, [addItem, onAddConsumed]);

  const deleteBlock = (id: string) => setBlocks(bs => bs.filter(b => b.id !== id));

  const insertAfter = (afterId: string | null, kind: BlockKind) => {
    const newBlock: Block = { id: uid(), kind, value: kind === 'plot' ? 'Plot()' : kind === 'if' ? 'true' : '' };
    if (afterId === null) {
      setBlocks(bs => [newBlock, ...bs]);
    } else {
      setBlocks(bs => {
        const idx = bs.findIndex(b => b.id === afterId);
        const next = [...bs];
        next.splice(idx + 1, 0, newBlock);
        return next;
      });
    }
    setShowMenu(null);
  };

  const renderBlock = (b: Block) => {
    const del = () => deleteBlock(b.id);
    switch (b.kind) {
      case 'if': return <IfBlock key={b.id} block={b} onDelete={del} />;
      case 'input-params': case 'variables': return <InputParamsBlock key={b.id} block={b} onDelete={del} />;
      default: return <SimpleBlock key={b.id} block={b} onDelete={del} />;
    }
  };

  return (
    <div className="canvas" onClick={() => setShowMenu(null)}>
      {/* Start */}
      <div className="canvas-label canvas-label--start">Início</div>
      <Connector />

      {/* Insert-before menu */}
      <AddBtn onClick={() => setShowMenu('top')} />
      {showMenu === 'top' && (
        <AddMenu onSelect={kind => insertAfter(null, kind)} />
      )}

      {blocks.length === 0 && (
        <div className="canvas-empty-hint">
          Clique em <strong>+</strong> ou arraste blocos<br />da barra lateral para começar
        </div>
      )}

      {blocks.map((b) => (
        <div key={b.id} style={{ display: 'contents' }}>
          <Connector />
          {renderBlock(b)}
          <Connector />
          <div style={{ position: 'relative' }}>
            <AddBtn onClick={() => setShowMenu(b.id)} />
            {showMenu === b.id && (
              <AddMenu onSelect={kind => insertAfter(b.id, kind)} />
            )}
          </div>
        </div>
      ))}

      {/* End */}
      <Connector />
      <div className="canvas-label canvas-label--end">Fim do fluxo</div>
    </div>
  );
}

// ─── Dropdown add menu ────────────────────────────────────────────────────────
function AddMenu({ onSelect }: { onSelect: (kind: BlockKind) => void }) {
  return (
    <div
      style={{
        position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)',
        background: '#2a2a2a', border: '1px solid #505050', borderRadius: 4,
        zIndex: 50, minWidth: 180, marginTop: 4,
        boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
      }}
      onClick={e => e.stopPropagation()}
    >
      {BLOCK_MENU.map(item => (
        <button
          key={item.kind}
          onClick={() => onSelect(item.kind)}
          style={{
            display: 'block', width: '100%', textAlign: 'left',
            padding: '5px 10px', fontSize: 11, color: '#c2c2c2',
            background: 'none', border: 'none', cursor: 'pointer',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(29,169,251,0.15)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'none')}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
