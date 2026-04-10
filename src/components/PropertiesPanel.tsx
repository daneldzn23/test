import { X, Plus } from 'lucide-react';
import { type Block, uid } from './Canvas';

interface Props {
  block: Block | null;
  onChange: (updated: Block) => void;
}

export default function PropertiesPanel({ block, onChange }: Props) {
  if (!block) {
    return (
      <div className="right-panel">
        <div className="panel-empty-hint">
          Clique em um bloco no canvas para editar suas propriedades
        </div>
      </div>
    );
  }

  // ── input-params ──────────────────────────────────────────────────────────
  if (block.kind === 'input-params') {
    const params = block.params ?? [];
    const update = (id: string, field: 'name' | 'value', val: string) =>
      onChange({ ...block, params: params.map(p => p.id === id ? { ...p, [field]: val } : p) });
    const remove = (id: string) =>
      onChange({ ...block, params: params.filter(p => p.id !== id) });
    const add = () =>
      onChange({ ...block, params: [...params, { id: uid(), name: '', value: '' }] });

    return (
      <div className="right-panel">
        <div className="panel-card">
          <div className="panel-card-header">
            <span className="panel-card-title">Parâmetros de entrada</span>
          </div>
          <div className="panel-card-body">
            <div className="panel-row-labels">
              <span className="panel-row-label">Nome</span>
              <span className="panel-row-label">Valor padrão</span>
              <span className="panel-row-label-spacer" />
            </div>
            {params.map(p => (
              <div key={p.id} className="panel-param-row">
                <input className="panel-param-input" value={p.name} placeholder="nome"
                  onChange={e => update(p.id, 'name', e.target.value)} />
                <input className="panel-param-input" value={p.value} placeholder="valor"
                  onChange={e => update(p.id, 'value', e.target.value)} />
                <button className="panel-rm-btn" onClick={() => remove(p.id)}><X size={12} /></button>
              </div>
            ))}
            <button className="panel-add-btn" onClick={add}>
              <Plus size={13} /> Adicionar parâmetro
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── variables ─────────────────────────────────────────────────────────────
  if (block.kind === 'variables') {
    const vars = block.vars ?? [];
    const update = (id: string, field: 'name' | 'type', val: string) =>
      onChange({ ...block, vars: vars.map(v => v.id === id ? { ...v, [field]: val } : v) });
    const remove = (id: string) =>
      onChange({ ...block, vars: vars.filter(v => v.id !== id) });
    const add = () =>
      onChange({ ...block, vars: [...vars, { id: uid(), name: '', type: 'Float' }] });

    return (
      <div className="right-panel">
        <div className="panel-card">
          <div className="panel-card-header">
            <span className="panel-card-title">Variáveis</span>
          </div>
          <div className="panel-card-body">
            <div className="panel-row-labels">
              <span className="panel-row-label">Nome</span>
              <span className="panel-row-label">Tipo</span>
              <span className="panel-row-label-spacer" />
            </div>
            {vars.map(v => (
              <div key={v.id} className="panel-param-row">
                <input className="panel-param-input" value={v.name} placeholder="nome"
                  onChange={e => update(v.id, 'name', e.target.value)} />
                <select className="panel-param-input panel-param-select" value={v.type}
                  onChange={e => update(v.id, 'type', e.target.value)}>
                  <option>Float</option>
                  <option>Integer</option>
                  <option>Boolean</option>
                  <option>String</option>
                </select>
                <button className="panel-rm-btn" onClick={() => remove(v.id)}><X size={12} /></button>
              </div>
            ))}
            <button className="panel-add-btn" onClick={add}>
              <Plus size={13} /> Adicionar variável
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── assign / plot ─────────────────────────────────────────────────────────
  if (block.kind === 'assign' || block.kind === 'plot') {
    const title = block.kind === 'assign' ? 'Atribuir valor' : 'Plotar no Gráfico';
    return (
      <div className="right-panel">
        <div className="panel-card">
          <div className="panel-card-header">
            <span className="panel-card-title">{title}</span>
          </div>
          <div className="panel-card-body">
            <div className="panel-row-labels">
              <span className="panel-row-label">Expressão</span>
            </div>
            <div className="panel-param-row">
              <input
                className="panel-param-input"
                value={block.expression ?? ''}
                placeholder={block.kind === 'assign' ? 'var := valor' : 'Plot(expressão)'}
                onChange={e => onChange({ ...block, expression: e.target.value })}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── if ────────────────────────────────────────────────────────────────────
  if (block.kind === 'if') {
    return (
      <div className="right-panel">
        <div className="panel-card">
          <div className="panel-card-header">
            <span className="panel-card-title">Condição (if)</span>
          </div>
          <div className="panel-card-body">
            <div className="panel-row-labels">
              <span className="panel-row-label">Condição</span>
            </div>
            <div className="panel-param-row">
              <input
                className="panel-param-input"
                value={block.expression ?? ''}
                placeholder="condição booleana"
                onChange={e => onChange({ ...block, expression: e.target.value })}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
