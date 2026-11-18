import { StepNavigator } from '../StepNavigator';
import { passos } from './passos';
import { Visualizacoes } from './VisualizacoesEstados';
import type { Resultado } from './tipos';
interface Props {
  result: Resultado;
  current: number;
  all: boolean;
  onSelect: (i: number) => void;
  onToggle: () => void;
}

export function ResolucaoEstados({ result, current, all, onSelect, onToggle }: Props) {
  const steps = passos(result.exercicio, result.solucao, result.lista, result.t);
  return (
    <div className="u3-resolution">
      <h2>{result.exercicio.titulo} · Resolução</h2>
      <div className="no-print">
        <StepNavigator
          steps={steps.map((s, i) => ({ title: s.title, stepNumber: i + 1, hasChart: false }))}
          currentStepIndex={current}
          onSelectStep={onSelect}
          viewAllMode={all}
          onToggleViewAll={onToggle}
        />
      </div>
      <div aria-live="polite" className="u3-sr-only">
        {all ? 'Todos os passos' : `Passo ${current + 1}: ${steps[current].title}`}
      </div>
      {steps.map((s, i) => (
        <section key={i} className="u3-step" data-inactive={!all && current !== i ? 'true' : undefined}>
          <p className="u3-step-count">
            Passo {i + 1} de {steps.length}
          </p>
          <h2>{s.title}</h2>
          {s.content}
        </section>
      ))}
      <Visualizacoes r={result} />
    </div>
  );
}
