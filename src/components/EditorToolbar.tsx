import {
  IcAbrirDireita,
  IcAdicionarEstratGia, IcEstratGiaAbrir, IcSalvar, IcSalvarComo, IcLixeira, IcEstratGiaFechar, IcImportarExportar,
  IcArquivoVerificado, IcProximo, IcEntrar, IcFormatar, IcRequisicaoHistorico,
  IcAutomaO20, IcOtimizaO, IcRaioxDaAutomaO,
  IcLojaDeEstratGias, IcConfiguraO, IcManualDeEstratGias,
  IcExecutar,
  IcParar,
} from './Icons';

interface TBtnProps {
  icon?: React.ReactNode;
  label?: string;
  title?: string;
  disabled?: boolean;
  onClick?: () => void;
}

function TBtn({ icon, label, title, disabled, onClick }: TBtnProps) {
  return (
    <button
      className={`toolbar-btn${label && !icon ? ' text-label' : ''}${disabled ? ' disabled' : ''}`}
      title={title}
      onClick={onClick}
    >
      {icon}
      {label && <span>{label}</span>}
    </button>
  );
}

const Sep = () => <div className="toolbar-sep" />;

export default function EditorToolbar() {
  return (
    <div className="editor-toolbar">
      {/* File group */}
      <TBtn label="Arquivo" title="Menu Arquivo" />
      <TBtn icon={<IcAdicionarEstratGia width={14} height={14} />} title="Nova estratégia" />
      <TBtn icon={<IcEstratGiaAbrir width={14} height={14} />} title="Abrir estratégia" />
      <TBtn icon={<IcSalvar width={14} height={14} />} title="Salvar (Ctrl+S)" />
      <TBtn icon={<IcSalvarComo width={14} height={14} />} title="Salvar como" />
      <TBtn icon={<IcLixeira width={14} height={14} />} title="Excluir estratégia" />
      <TBtn icon={<IcEstratGiaFechar width={14} height={14} />} title="Fechar estratégia" />
      <TBtn icon={<IcImportarExportar width={14} height={14} />} title="Importar / Exportar" />
      <Sep />

      {/* Code group */}
      <TBtn label="Estratégia" title="Menu Estratégia" />
      <TBtn icon={<IcArquivoVerificado width={14} height={14} />} title="Verificar código" />
      <TBtn icon={<IcProximo width={14} height={14} />} title="Próximo" />
      <TBtn icon={<IcEntrar width={14} height={14} />} title="Entrar" />
      <TBtn icon={<div style={{ color: '#1da9fb' }}><IcExecutar width={14} height={14} /></div>} title="Executar" />
      <TBtn icon={<div style={{ color: '#ff6d63', opacity: 0.7 }}><IcParar width={14} height={14} /></div>} title="Parar" disabled />
      <TBtn icon={<IcFormatar width={14} height={14} />} title="Formatar código" />
      <TBtn icon={<IcRequisicaoHistorico width={14} height={14} />} title="Requisição de histórico" />
      <Sep />

      {/* Automation group */}
      <TBtn label="Automação" title="Menu Automação" />
      <TBtn icon={<IcAutomaO20 width={14} height={14} />} title="Automação de estratégias" />
      <TBtn icon={<IcOtimizaO width={14} height={14} />} title="Otimização" />
      <TBtn icon={<IcRaioxDaAutomaO width={14} height={14} />} title="RaioX da automação" />
      <Sep />

      {/* Extras */}
      <TBtn icon={<IcLojaDeEstratGias width={14} height={14} />} title="Loja de estratégias" />
      <TBtn icon={<IcConfiguraO width={14} height={14} />} title="Configurações" />
      <TBtn icon={<IcManualDeEstratGias width={14} height={14} />} title="Manual de estratégias" />
      <Sep />

      {/* Execução - pushes to right */}
      <button className="toolbar-execarea" title="Painel de execução">
        <IcAbrirDireita width={14} height={14} />
        <span>Execução</span>
      </button>
    </div>
  );
}
