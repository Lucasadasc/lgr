import { useState } from 'react';
import OpcoesPdfModal from './OpcoesPdfModal';
import './espaco-estados/espacamento.css';
import { useExerciciosEstados } from './espaco-estados/useExerciciosEstados';
import { CamposEstados } from './espaco-estados/CamposEstados';
import { ResolucaoEstados } from './espaco-estados/ResolucaoEstados';
import { Relatorio } from './espaco-estados/RelatorioEstados';
export default function ExerciciosEstados({ lista }: { lista: 2 | 3 | 4 }) {
  const [opcoesPdf, setOpcoesPdf] = useState(false);
  const {
    exercicios,
    selected,
    draft,
    result,
    error,
    current,
    all,
    report,
    numeroQuestao,
    select,
    setDraft,
    update,
    restore,
    solve,
    print,
    setCurrent,
    setAll,
  } = useExerciciosEstados(lista);
  const { e } = draft;
  return (
    <article className={`u3 u3-listas ${report.length ? 'u3-has-report' : ''}`}>
      <div className="u3-workspace">
        <h1>
          {lista === 2
            ? 'Seguidores de referência (Lista 2)'
            : lista === 4
              ? 'Seguidores discretos (Lista 4)'
              : 'Sistemas discretos (Lista 3)'}
        </h1>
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
          <button className="btn btn-secondary" onClick={() => setOpcoesPdf(true)}>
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
      {opcoesPdf && (
        <OpcoesPdfModal
          onCancel={() => setOpcoesPdf(false)}
          onConfirm={numero => {
            setOpcoesPdf(false);
            print(false, numero);
          }}
        />
      )}
      <div className="u3-report">
        {report.map((r, i) => (
          <Relatorio key={i} r={r} questaoUnica={report.length === 1} numeroQuestao={numeroQuestao} />
        ))}
      </div>
    </article>
  );
}

