import { tituloQuestaoPdf } from '../OpcoesPdfModal';
import { passos } from './passos';
import { Visualizacoes } from './VisualizacoesEstados';
import type { Resultado } from './tipos';

export function Relatorio({ r, questaoUnica = false, numeroQuestao }: { r: Resultado; questaoUnica?: boolean; numeroQuestao?: number }) {
  const steps = passos(r.exercicio, r.solucao, r.lista, r.t);
  return (
    <article className="u3-report-question">
      {!questaoUnica && <h1>Unidade 3 · {r.lista === 2 ? 'Seguidores de referência' : r.lista === 4 ? 'Seguidores discretos' : 'Sistemas discretos'} (Lista {r.lista})</h1>}
      <h2>{tituloQuestaoPdf(r.exercicio.titulo, questaoUnica, numeroQuestao)}</h2>
      <p>{r.exercicio.enunciado}</p>
      <p>Resolução calculada com os dados abaixo. Entradas personalizadas podem diferir do enunciado original.</p>
      {steps.map((step, i) => (
        <section key={i}>
          <h2>
            {i + 1}. {step.title}
          </h2>
          {step.content}
        </section>
      ))}
      <Visualizacoes r={r} printOnly />
    </article>
  );
}
