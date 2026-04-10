import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { IcLupa, IcList, IcControleAlgoritmos } from './Icons';
import type { BlockKind } from './Canvas';

// Map sidebar item labels to BlockKind
const ITEM_KIND_MAP: Record<string, BlockKind> = {
  'Parâmetros de entrada': 'input-params',
  'Variáveis':             'variables',
  'Atribuir valor (:=)':   'assign',
  'Condição (Se/Então)':   'if',
  'Plotar no Gráfico':     'plot',
};

type SidebarGroup = {
  id: string;
  label: string;
  icon: React.ReactNode;
  items: string[];
  open: boolean;
};

const INITIAL_GROUPS: SidebarGroup[] = [
  {
    id: 'estrutura',
    label: 'Estrutura',
    open: true,
    icon: <IcList width={14} height={14} />,
    items: ['Parâmetros de entrada', 'Variáveis', 'Atribuir valor (:=)', 'Plotar no Gráfico'],
  },
  {
    id: 'fluxo',
    label: 'Controle de Fluxo',
    open: true,
    icon: <IcControleAlgoritmos width={14} height={14} />,
    items: ['Condição (Se/Então)', 'Para (For)', 'Enquanto (While)', 'Repetir (Repeat)'],
  },
];

const COLLAPSED_GROUPS = [
  { id: 'subrotinas', label: 'Sub-rotinas' },
  { id: 'graficos', label: 'Gráficos e alertas' },
  { id: 'ordens', label: 'Ordens' },
];

const SIDEBAR_TABS = ['Estratégias', 'Ações', 'Label'];

interface LeftSidebarProps {
  onAddBlock?: (kind: BlockKind) => void;
}

export default function LeftSidebar({ onAddBlock }: LeftSidebarProps) {
  const [activeTab, setActiveTab] = useState(1);
  const [search, setSearch] = useState('');
  const [groups, setGroups] = useState(INITIAL_GROUPS);
  const [collapsedStates, setCollapsedStates] = useState<Record<string, boolean>>({
    subrotinas: false,
    graficos: false,
    ordens: false,
  });

  const toggle = (id: string) =>
    setGroups(g => g.map(gr => gr.id === id ? { ...gr, open: !gr.open } : gr));

  const toggleCollapsed = (id: string) =>
    setCollapsedStates(s => ({ ...s, [id]: !s[id] }));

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
            key={t}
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
        {/* Open groups */}
        {groups.map(g => {
          const filtered = g.items.filter(filterFn);
          if (search && filtered.length === 0) return null;
          return (
            <div key={g.id} className="sidebar-group">
              <div className="sidebar-group-header" onClick={() => toggle(g.id)}>
                {g.icon}
                <span className="sidebar-group-label">{g.label}</span>
                {g.open ? <ChevronDown size={12} color="#777" /> : <ChevronRight size={12} color="#777" />}
              </div>
              {g.open && filtered.map(item => {
                const kind = kindFor(item);
                return (
                  <div
                    key={item}
                    className="sidebar-item"
                    draggable={!!kind}
                    onDragStart={e => {
                      if (kind) e.dataTransfer.setData('block-kind', kind);
                    }}
                    onClick={() => { if (kind) onAddBlock?.(kind); }}
                    title={`Clique ou arraste para adicionar: ${item}`}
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
                    <span className="sidebar-item-label">{item}</span>
                  </div>
                );
              })}
            </div>
          );
        })}

        {/* Collapsed groups */}
        {COLLAPSED_GROUPS.filter(g => filterFn(g.label)).map(g => (
          <div key={g.id} className="sidebar-collapsed" onClick={() => toggleCollapsed(g.id)}>
            {collapsedStates[g.id] ? <ChevronDown size={12} color="#777" /> : <ChevronRight size={12} color="#777" />}
            <span className="sidebar-collapsed-label">{g.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
