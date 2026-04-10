import { useState } from 'react';
import { Trash2, Plus, GitBranch, BarChart2, Equal, List, ChevronUp, ChevronDown } from 'lucide-react';

export type CanvasView = 'empty' | 'full';
export type BlockKind = 'input-params' | 'variables' | 'assign' | 'plot' | 'if';

export interface Block {
  id: string;
  kind: BlockKind;
  // kind-specific data
  params?: { id: string; name: string; value: string }[];   // input-params
  vars?: { id: string; name: string; type: string }[];      // variables
  expression?: string;                                       // assign / plot / if condition
  thenBlocks?: Block[];                                      // if → then branch
  elseBlocks?: Block[];                                      // if → else branch
}

// ─── Code generation ──────────────────────────────────────────────────────────
function blockToCode(b: Block, indent = 0): string {
  const pad = '  '.repeat(indent);
  switch (b.kind) {
    case 'input-params':
      if (!b.params?.length) return `${pad}input\n${pad}  // sem parâmetros`;
      return `${pad}input\n` + b.params.map(p => `${pad}  ${p.name}(${p.value});`).join('\n');
    case 'variables':
      if (!b.vars?.length) return `${pad}var\n${pad}  // sem variáveis`;
      return `${pad}var\n` + b.vars.map(v => `${pad}  ${v.name}: ${v.type};`).join('\n');
    case 'assign':
      return `${pad}${b.expression ?? ''};`;
    case 'plot':
      return `${pad}${b.expression ?? ''};`;
    case 'if': {
      const thenCode = (b.thenBlocks ?? []).map(tb => blockToCode(tb, indent + 1)).join('\n');
      const elseCode = (b.elseBlocks ?? []).map(eb => blockToCode(eb, indent + 1)).join('\n');
      let out = `${pad}if ${b.expression ?? 'true'} then\n${pad}begin\n${thenCode}\n${pad}end`;
      if (elseCode) out += `\n${pad}else\n${pad}begin\n${elseCode}\n${pad}end`;
      out += ';';
      return out;
    }
    default: return '';
  }
}

export function generateCode(blocks: Block[]): string {
  const inputBlocks = blocks.filter(b => b.kind === 'input-params');
  const varBlocks = blocks.filter(b => b.kind === 'variables');
  const codeBlocks = blocks.filter(b => b.kind !== 'input-params' && b.kind !== 'variables');
  const lines: string[] = [];
  inputBlocks.forEach(b => lines.push(blockToCode(b)));
  if (inputBlocks.length) lines.push('');
  varBlocks.forEach(b => lines.push(blockToCode(b)));
  if (varBlocks.length) lines.push('');
  lines.push('begin');
  codeBlocks.forEach(b => lines.push(blockToCode(b, 1)));
  lines.push('end;');
  return lines.join('\n');
}

// ─── Default MACD blocks ──────────────────────────────────────────────────────
let _seq = 0;
export const uid = () => `b${++_seq}`;

export const DEFAULT_BLOCKS: Block[] = [
  {
    id: uid(), kind: 'input-params',
    params: [
      { id: uid(), name: 'FastPeriod', value: '12' },
      { id: uid(), name: 'SlowPeriod', value: '26' },
      { id: uid(), name: 'TriggerPeriod', value: '9' },
    ],
  },
  {
    id: uid(), kind: 'variables',
    vars: [
      { id: uid(), name: 'sFast', type: 'Float' },
      { id: uid(), name: 'sSlow', type: 'Float' },
      { id: uid(), name: 'sTrigger', type: 'Float' },
    ],
  },
  {
    id: uid(), kind: 'if',
    expression: '(CurrentBar > SlowPeriod)',
    thenBlocks: [
      { id: uid(), kind: 'assign', expression: 'sFast := MediaExp(FastPeriod, Close)' },
      { id: uid(), kind: 'assign', expression: 'sSlow := MediaExp(SlowPeriod, Close)' },
      { id: uid(), kind: 'assign', expression: 'sTrigger := MediaExp(TriggerPeriod, sFast - sSlow)' },
      { id: uid(), kind: 'plot', expression: 'Plot(sFast - sSlow)' },
      { id: uid(), kind: 'plot', expression: 'Plot2(sTrigger)' },
    ],
    elseBlocks: [],
  },
];

// ─── Block display helpers ────────────────────────────────────────────────────
function blockLabel(b: Block): string {
  switch (b.kind) {
    case 'input-params': return 'Parâmetros';
    case 'variables':    return 'Variáveis';
    case 'assign':       return 'Atribuir valor';
    case 'plot':         return 'Plotar no Gráfico';
    case 'if':           return 'Condição (if)';
  }
}

function blockColor(b: Block): string {
  switch (b.kind) {
    case 'input-params': return '#f7db81';
    case 'variables':    return '#f7db81';
    case 'assign':       return '#f7db81';
    case 'plot':         return '#1da9fb';
    case 'if':           return '#ff9300';
  }
}

function blockIcon(b: Block) {
  const color = blockColor(b);
  switch (b.kind) {
    case 'input-params': return <List size={13} color={color} />;
    case 'variables':    return <span style={{ fontFamily: 'monospace', fontSize: 11, color }}>(x)</span>;
    case 'assign':       return <Equal size={13} color={color} />;
    case 'plot':         return <BarChart2 size={13} color={color} />;
    case 'if':           return <GitBranch size={13} color={color} />;
  }
}

function blockDisplayValue(b: Block): string {
  switch (b.kind) {
    case 'input-params':
      return b.params?.map(p => `${p.name}(${p.value});`).join(' ') ?? '';
    case 'variables':
      return b.vars?.map(v => `${v.name} : ${v.type};`).join(' ') ?? '';
    case 'assign':
    case 'plot':
      return b.expression ?? '';
    case 'if':
      return b.expression ?? '';
  }
}

// ─── Sub-block (inside if branches) ──────────────────────────────────────────
interface SubStepProps {
  block: Block;
  selected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

function SubStep({ block, selected, onSelect, onDelete }: SubStepProps) {
  const [expanded, setExpanded] = useState(true);
  const color = blockColor(block);
  return (
    <div
      className={`step${selected ? ' step--selected' : ''}`}
      onClick={e => { e.stopPropagation(); onSelect(); }}
    >
      <div className="step-header">
        <span className="step-icon">{blockIcon(block)}</span>
        <span className="step-title" style={{ color }}>{blockLabel(block)}</span>
        <button className="step-collapse" title={expanded ? 'Recolher' : 'Expandir'} onClick={e => { e.stopPropagation(); setExpanded(v => !v); }}>
          {expanded ? <ChevronUp size={12} color="#777" /> : <ChevronDown size={12} color="#777" />}
        </button>
        <button className="step-del" title="Excluir" onClick={e => { e.stopPropagation(); onDelete(); }}>
          <Trash2 size={12} />
        </button>
      </div>
      {expanded && (
        <div className="step-body">
          <span className="step-value">{blockDisplayValue(block)}</span>
        </div>
      )}
    </div>
  );
}

// ─── If step ──────────────────────────────────────────────────────────────────
interface IfStepProps {
  block: Block;
  selected: boolean;
  selectedId: string | null;
  pendingInsertAfter: string | null;
  onSelect: (id: string) => void;
  onDelete: () => void;
  onDeleteSub: (branch: 'then' | 'else', id: string) => void;
  onAddBtnClick: (afterId: string) => void;
}

function IfStep({ block, selected, selectedId, pendingInsertAfter, onSelect, onDelete, onDeleteSub, onAddBtnClick }: IfStepProps) {
  const [expanded, setExpanded] = useState(true);
  return (
    <div
      className={`step step--if${selected ? ' step--selected' : ''}`}
      onClick={e => { e.stopPropagation(); onSelect(block.id); }}
    >
      <div className="step-header">
        <span className="step-icon"><GitBranch size={13} color="#ff9300" /></span>
        <span className="step-title" style={{ color: '#ff9300' }}>Condição (if)</span>
        <button className="step-collapse" title={expanded ? 'Recolher' : 'Expandir'} onClick={e => { e.stopPropagation(); setExpanded(v => !v); }}>
          {expanded ? <ChevronUp size={12} color="#777" /> : <ChevronDown size={12} color="#777" />}
        </button>
        <button className="step-del" title="Excluir" onClick={e => { e.stopPropagation(); onDelete(); }}>
          <Trash2 size={12} />
        </button>
      </div>
      {expanded && (
        <div className="step-if-condition">
          <span className="step-if-kw">if</span>
          <span className="step-value">{block.expression}</span>
        </div>
      )}
      {expanded && (
        <div className="step-branches">
          {/* Then */}
          <div className="step-branch">
            <div className="step-branch-header" style={{ color: '#bff7d8' }}>Then</div>
            <div className="step-branch-body">
              {(block.thenBlocks ?? []).map(sub => (
                <SubStep
                  key={sub.id}
                  block={sub}
                  selected={selectedId === sub.id}
                  onSelect={() => onSelect(sub.id)}
                  onDelete={() => onDeleteSub('then', sub.id)}
                />
              ))}
              <AddBetweenBtn
                id={`then-end-${block.id}`}
                pending={pendingInsertAfter === `then-end-${block.id}`}
                onClick={() => onAddBtnClick(`then-end-${block.id}`)}
              />
            </div>
          </div>
          {/* Else */}
          <div className="step-branch">
            <div className="step-branch-header" style={{ color: '#ff6d63' }}>Else</div>
            <div className="step-branch-body">
              {(block.elseBlocks ?? []).map(sub => (
                <SubStep
                  key={sub.id}
                  block={sub}
                  selected={selectedId === sub.id}
                  onSelect={() => onSelect(sub.id)}
                  onDelete={() => onDeleteSub('else', sub.id)}
                />
              ))}
              <AddBetweenBtn
                id={`else-end-${block.id}`}
                pending={pendingInsertAfter === `else-end-${block.id}`}
                onClick={() => onAddBtnClick(`else-end-${block.id}`)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Add-between button ───────────────────────────────────────────────────────
interface AddBetweenBtnProps {
  id: string;
  pending: boolean;
  onClick: () => void;
}

function AddBetweenBtn({ pending, onClick }: AddBetweenBtnProps) {
  return (
    <div className="add-between">
      <button
        className={`canvas-add-btn${pending ? ' canvas-add-btn--pending' : ''}`}
        title="Adicionar bloco"
        onClick={e => { e.stopPropagation(); onClick(); }}
      >
        <Plus size={13} />
      </button>
      {pending && (
        <div className="add-between-hint">
          Clique em um item na barra lateral
        </div>
      )}
    </div>
  );
}

// ─── Connector ────────────────────────────────────────────────────────────────
function Connector() {
  return <div className="canvas-connector" style={{ height: 32 }} />;
}

// ─── Regular step ─────────────────────────────────────────────────────────────
interface RegularStepProps {
  block: Block;
  selected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

function RegularStep({ block, selected, onSelect, onDelete }: RegularStepProps) {
  const [expanded, setExpanded] = useState(true);
  const color = blockColor(block);
  return (
    <div
      className={`step${selected ? ' step--selected' : ''}`}
      onClick={e => { e.stopPropagation(); onSelect(); }}
    >
      <div className="step-header">
        <span className="step-icon">{blockIcon(block)}</span>
        <span className="step-title" style={{ color }}>{blockLabel(block)}</span>
        <button className="step-collapse" title={expanded ? 'Recolher' : 'Expandir'} onClick={e => { e.stopPropagation(); setExpanded(v => !v); }}>
          {expanded ? <ChevronUp size={12} color="#777" /> : <ChevronDown size={12} color="#777" />}
        </button>
        <button className="step-del" title="Excluir" onClick={e => { e.stopPropagation(); onDelete(); }}>
          <Trash2 size={12} />
        </button>
      </div>
      {expanded && (
        <div className="step-body">
          <span className="step-value">{blockDisplayValue(block)}</span>
        </div>
      )}
    </div>
  );
}

// ─── Canvas ───────────────────────────────────────────────────────────────────
export interface CanvasProps {
  view: CanvasView;
  blocks: Block[];
  selectedId: string | null;
  pendingInsertAfter: string | null;
  onSelectBlock: (id: string | null) => void;
  onDeleteBlock: (id: string) => void;
  onDeleteSubBlock: (parentId: string, branch: 'then' | 'else', subId: string) => void;
  onAddBtnClick: (afterId: string) => void;
  onDropItem: (kind: BlockKind, afterId: string) => void;
}

export default function Canvas({
  view,
  blocks,
  selectedId,
  pendingInsertAfter,
  onSelectBlock,
  onDeleteBlock,
  onDeleteSubBlock,
  onAddBtnClick,
  onDropItem,
}: CanvasProps) {
  const isEmpty = view === 'empty' || blocks.length === 0;

  // Handle drag-over / drop on add-between zones
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent, afterId: string) => {
    e.preventDefault();
    const kind = e.dataTransfer.getData('block-kind') as BlockKind;
    if (kind) onDropItem(kind, afterId);
  };

  return (
    <div className="canvas" onClick={() => onSelectBlock(null)}>
      <div className="canvas-label canvas-label--start">Início</div>
      <Connector />

      {/* First add zone */}
      <div
        className="add-between-zone"
        onDragOver={handleDragOver}
        onDrop={e => handleDrop(e, 'top')}
      >
        <AddBetweenBtn
          id="top"
          pending={pendingInsertAfter === 'top'}
          onClick={() => onAddBtnClick('top')}
        />
      </div>

      {isEmpty && blocks.length === 0 && (
        <div className="canvas-empty-hint">
          Arraste ou clique em um item<br />da barra lateral para adicionar
        </div>
      )}

      {blocks.map((b) => (
        <div key={b.id} style={{ display: 'contents' }}>
          <Connector />
          {b.kind === 'if' ? (
            <IfStep
              block={b}
              selected={selectedId === b.id}
              selectedId={selectedId}
              pendingInsertAfter={pendingInsertAfter}
              onSelect={onSelectBlock}
              onDelete={() => onDeleteBlock(b.id)}
              onDeleteSub={(branch, subId) => onDeleteSubBlock(b.id, branch, subId)}
              onAddBtnClick={onAddBtnClick}
            />
          ) : (
            <RegularStep
              block={b}
              selected={selectedId === b.id}
              onSelect={() => onSelectBlock(b.id)}
              onDelete={() => onDeleteBlock(b.id)}
            />
          )}
          <Connector />
          <div
            className="add-between-zone"
            onDragOver={handleDragOver}
            onDrop={e => handleDrop(e, b.id)}
          >
            <AddBetweenBtn
              id={b.id}
              pending={pendingInsertAfter === b.id}
              onClick={() => onAddBtnClick(b.id)}
            />
          </div>
        </div>
      ))}

      <Connector />
      <div className="canvas-label canvas-label--end">Fim do fluxo</div>
    </div>
  );
}
