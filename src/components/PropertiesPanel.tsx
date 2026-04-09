import { useState } from 'react';
import { ChevronUp, ChevronDown, X, Plus } from 'lucide-react';

interface Param { id: number; name: string; value: string; }

let paramId = 0;
const uid = () => ++paramId;

const DEFAULT_PARAMS: Param[] = [
  { id: uid(), name: 'FastPeriod', value: '12' },
  { id: uid(), name: 'SlowPeriod', value: '26' },
  { id: uid(), name: 'TriggerPeriod', value: '9' },
];

function computeCode(params: Param[]) {
  if (params.length === 0) return 'input\n  // sem parâmetros';
  return 'input\n' + params.map(p => `  ${p.name}(${p.value});`).join('\n');
}

export default function PropertiesPanel() {
  const [params, setParams] = useState<Param[]>(DEFAULT_PARAMS);
  const [paramsOpen, setParamsOpen] = useState(true);
  const [codeOpen, setCodeOpen] = useState(true);

  const updateParam = (id: number, field: 'name' | 'value', val: string) =>
    setParams(ps => ps.map(p => p.id === id ? { ...p, [field]: val } : p));
  const removeParam = (id: number) =>
    setParams(ps => ps.filter(p => p.id !== id));
  const addParam = () =>
    setParams(ps => [...ps, { id: uid(), name: '', value: '' }]);

  return (
    <div className="right-panel">
      {/* Params card */}
      <div className="panel-card">
        <div className="panel-card-header" onClick={() => setParamsOpen(o => !o)}>
          <span className="panel-card-title">Parâmetros de entrada</span>
          {paramsOpen ? <ChevronUp size={14} color="#777" /> : <ChevronDown size={14} color="#777" />}
        </div>
        {paramsOpen && (
          <div className="panel-card-body">
            <div className="panel-row-labels">
              <span className="panel-row-label">Nome</span>
              <span className="panel-row-label">Valor padrão</span>
              <span className="panel-row-label-spacer" />
            </div>
            {params.map(p => (
              <div key={p.id} className="panel-param-row">
                <input
                  className="panel-param-input"
                  value={p.name}
                  placeholder="nome"
                  onChange={e => updateParam(p.id, 'name', e.target.value)}
                />
                <input
                  className="panel-param-input"
                  value={p.value}
                  placeholder="valor"
                  onChange={e => updateParam(p.id, 'value', e.target.value)}
                />
                <button className="panel-rm-btn" title="Remover" onClick={() => removeParam(p.id)}>
                  <X size={12} />
                </button>
              </div>
            ))}
            <button className="panel-add-btn" onClick={addParam}>
              <Plus size={13} />
              Adicionar parâmetro
            </button>
          </div>
        )}
      </div>

      {/* Code preview card */}
      <div className="panel-card">
        <div className="panel-card-header" onClick={() => setCodeOpen(o => !o)}>
          <span className="panel-card-title">Código exibido</span>
          {codeOpen ? <ChevronUp size={14} color="#777" /> : <ChevronDown size={14} color="#777" />}
        </div>
        {codeOpen && (
          <div className="panel-card-body">
            <pre className="panel-code-preview">{computeCode(params)}</pre>
          </div>
        )}
      </div>
    </div>
  );
}
