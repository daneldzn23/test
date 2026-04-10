import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { IcLupa, IcList, IcControleAlgoritmos, IcRestart, IcIndicadores, IcNegociacao } from './Icons';
import type { BlockKind } from './Canvas';

// Map sidebar item labels to BlockKind
const ITEM_KIND_MAP: Record<string, BlockKind> = {
  'Parâmetros de entrada': 'input-params',
  'Variáveis':             'variables',
  'Atribuir valor (:=)':   'assign',
  'Condição (Se/Então)':   'if',
  'Plotar no Gráfico':     'plot',
};

interface SidebarItem {
  label: string;
  color?: string;
}

interface SidebarGroup {
  id: string;
  label: string;
  icon?: React.ReactNode;
  items: SidebarItem[];
  open: boolean;
}

const INITIAL_GROUPS: SidebarGroup[] = [
  {
    id: 'estrutura',
    label: 'Estrutura',
    open: true,
    icon: <IcList width={14} height={14} />,
    items: [
      { label: 'Parâmetros de entrada' },
      { label: 'Variáveis' },
      { label: 'Constantes' },
      { label: 'Atribuir valor (:=)' },
    ],
  },
  {
    id: 'fluxo',
    label: 'Controle de Fluxo',
    open: true,
    icon: <IcControleAlgoritmos width={14} height={14} />,
    items: [
      { label: 'Condição (Se/Então)' },
      { label: 'Para (For)' },
      { label: 'Enquanto (While)' },
      { label: 'Repetir (Repeat)' },
    ],
  },
  {
    id: 'subrotinas',
    label: 'Sub-rotinas',
    open: false,
    icon: <IcRestart width={14} height={14} />,
    items: [
      { label: 'Função' },
      { label: 'Procedimento' },
    ],
  },
  {
    id: 'graficos',
    label: 'Gráficos e alertas',
    open: false,
    icon: <IcIndicadores width={14} height={14} />,
    items: [
      { label: 'Plotar no Gráfico' },
      { label: 'Alerta verde', color: '#52ea94' },
      { label: 'Alerta vermelho', color: '#ff7373' },
      { label: 'Colorir candle (Verde)', color: '#52ea94' },
      { label: 'Colorir candle (Vermelho)', color: '#ff7373' },
    ],
  },
  {
    id: 'ordens',
    label: 'Ordens',
    open: false,
    icon: <IcNegociacao width={14} height={14} />,
    items: [
      { label: 'Comprar a Mercado' },
      { label: 'Vender a Mercado' },
      { label: 'Vender a descoberto' },
      { label: 'Recomprar (Cobrir short)' },
      { label: 'Encerrar Posição' },
    ],
  },
];

const SIDEBAR_TABS = ['Estratégias', 'Ações'];

interface LeftSidebarProps {
  onAddBlock?: (kind: BlockKind) => void;
}

export default function LeftSidebar({ onAddBlock }: LeftSidebarProps) {
  const [activeTab, setActiveTab] = useState(1);
  const [search, setSearch] = useState('');
  const [groups, setGroups] = useState(INITIAL_GROUPS);

  const toggle = (id: string) =>
    setGroups(g => g.map(gr => gr.id === id ? { ...gr, open: !gr.open } : gr));

  const filterFn = (label: string) =>
    !search || label.toLowerCase().includes(search.toLowerCase());

  const kindFor = (item: string): BlockKind | null =>
    ITEM_KIND_MAP[item] ?? null;

  return (
    <div className="left-sidebar">
      {/* Tabs */}
      <div className="sidebar-tabs">
        {SIDEBAR_TABS.map((t, i) => (
          <div
            key={`${t}-${i}`}
            className={`sidebar-tab${activeTab === i ? ' active' : ''}`}
            onClick={() => setActiveTab(i)}
          >
            {t}
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="sidebar-search">
        <div className="sidebar-search-wrap">
          <div className="sidebar-search-icon">
            <IcLupa width={12} height={12} />
          </div>
          <input
            className="sidebar-search-input"
            type="text"
            placeholder="Buscar"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* List */}
      <div className="sidebar-list">
        {groups.map(g => {
          const filtered = g.items.filter(item => filterFn(item.label));
          if (search && filtered.length === 0) return null;
          return (
            <div key={g.id} className="sidebar-group">
              <div className="sidebar-group-header" onClick={() => toggle(g.id)}>
                {g.icon && <span className="sidebar-group-icon">{g.icon}</span>}
                <span className="sidebar-group-label">{g.label}</span>
                {g.open
                  ? <ChevronUp size={12} color="#777" />
                  : <ChevronDown size={12} color="#777" />
                }
              </div>
              {g.open && filtered.map(item => {
                const kind = kindFor(item.label);
                return (
                  <div
                    key={item.label}
                    className="sidebar-item"
                    draggable={!!kind}
                    onDragStart={e => {
                      if (kind) e.dataTransfer.setData('block-kind', kind);
                    }}
                    onClick={() => { if (kind) onAddBlock?.(kind); }}
                    title={kind ? `Clique ou arraste para adicionar: ${item.label}` : item.label}
                  >
                    <div className="sidebar-drag-icon">
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                        <circle cx="3" cy="4" r="1.5" fill="#555" />
                        <circle cx="9" cy="4" r="1.5" fill="#555" />
                        <circle cx="3" cy="8" r="1.5" fill="#555" />
                        <circle cx="9" cy="8" r="1.5" fill="#555" />
                        <circle cx="3" cy="12" r="1.5" fill="#555" />
                        <circle cx="9" cy="12" r="1.5" fill="#555" />
                      </svg>
                    </div>
                    <span
                      className="sidebar-item-label"
                      style={item.color ? { color: item.color } : undefined}
                    >
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
