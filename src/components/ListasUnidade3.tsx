import './unidade3/espacamento.css';
import { useListaEstados } from './unidade3/useListaEstados';
import { CamposEstados } from './unidade3/CamposEstados';
import { ResolucaoEstados } from './unidade3/ResolucaoEstados';
import { Relatorio } from './unidade3/RelatorioEstados';
export default function ListasUnidade3({ lista }: { lista: 2 | 3 }) {
  const {
    exercicios,
    selected,
    draft,
    result,
    error,
    current,
    all,
    report,
    select,
    setDraft,
    update,
    restore,
    solve,
    print,
    setCurrent,
    setAll,
  } = useListaEstados(lista);
  const { e } = draft;
  return (
    <article className={`u3 u3-listas ${report.length ? 'u3-has-report' : ''}`}>
      <div className="u3-workspace">
        <h1>{lista === 2 ? 'Seguidores de referência (Lista 2)' : 'Sistemas discretos (Lista 3)'}</h1>
        <label className="no-print">
          Exercício
          <select value={selected} onChange={ev => select(Number(ev.target.value))}>
            {exercicios.map((ex, i) => (
              <option key={i} value={i}>
                {ex.titulo}
              </option>
            ))}
          </select>
        </label>
        <p>{e.enunciado}</p>
        <CamposEstados lista={lista} draft={draft} update={update} setDraft={setDraft} />
        <div className="u3-actions no-print">
          <button className="btn btn-primary" onClick={solve}>
            Calcular resolução
          </button>
          <button className="btn btn-secondary" onClick={restore}>
            Restaurar enunciado
          </button>
          <button className="btn btn-secondary" onClick={() => print(false)}>
            Gerar PDF desta questão
          </button>
          <button className="btn btn-secondary" onClick={() => print(true)}>
            Gerar PDF de todas as questões
          </button>
        </div>
        <p className="no-print">
          No diálogo de impressão, escolha “Salvar como PDF”. A exportação de todas as questões usa os dados
          personalizados e inclui os passos e gráficos. As edições são mantidas ao alternar as questões deste conteúdo.
        </p>
        {error && <p role="alert">{error}</p>}
        {result && (
          <ResolucaoEstados
            result={result}
            current={current}
            all={all}
            onSelect={setCurrent}
            onToggle={() => setAll(v => !v)}
          />
        )}
      </div>
      <div className="u3-report">
        {report.map((r, i) => (
          <Relatorio key={i} r={r} />
        ))}
      </div>
    </article>
  );
}
