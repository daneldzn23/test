import { useState } from 'react';
import { ChevronDown, BarChart2, TrendingUp, FlaskConical, Minus, Square, X, MoreHorizontal } from 'lucide-react';
import { IcEditorEstrategias, IcHome } from './Icons';

const TABS = [
  { id: 'home', icon: <IcHome width={16} height={16} />, label: null },
  { id: 'editor', label: 'Editor' },
  { id: 'grafico', label: 'Gráfico' },
  { id: 'misto', label: 'Misto' },
  { id: 'desempenho', label: 'Desempenho', icon: <TrendingUp size={13} /> },
  { id: 'backtest', label: 'Backtest', icon: <BarChart2 size={13} /> },
  { id: 'dev', label: '(DEV) DeveloperTab', icon: <FlaskConical size={13} /> },
];

export default function TopHeader() {
  const [active, setActive] = useState('editor');

  return (
    <div className="top-header">
      <button className="logo-btn" title="Editor de Estratégias">
        <IcEditorEstrategias width={16} height={16} />
        <ChevronDown size={10} color="#777" />
      </button>

      <div className="tabs">
        {TABS.map((tab, i) => {
          const isActive = active === tab.id;
          const prevActive = i > 0 && TABS[i - 1].id === active;
          const nextActive = i < TABS.length - 1 && TABS[i + 1].id === active;
          return (
            <>
              {i > 0 && !isActive && !prevActive && (
                <div key={`div-${tab.id}`} className="tab-divider" />
              )}
              <div
                key={tab.id}
                className={`tab${isActive ? ' active' : ''}`}
                onClick={() => setActive(tab.id)}
              >
                {tab.icon && tab.icon}
                {tab.label && <span>{tab.label}</span>}
              </div>
              {/* suppress unused var warning */}
              {nextActive && <span key={`spacer-${tab.id}`} />}
            </>
          );
        })}
      </div>

      <div className="win-controls">
        <button className="win-btn" title="Mais opções"><MoreHorizontal size={13} /></button>
        <button className="win-btn" title="Minimizar"><Minus size={13} /></button>
        <button className="win-btn" title="Maximizar"><Square size={12} /></button>
        <button className="win-btn close" title="Fechar"><X size={13} /></button>
      </div>
    </div>
  );
}
