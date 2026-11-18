import type { ExercicioEstados } from '../../lib/listasEstados';
import type { RascunhoEstado, CampoSimulacao } from './tipos';
interface Props {
  lista: 2 | 3;
  draft: RascunhoEstado;
  update: (key: keyof ExercicioEstados, value: string) => void;
  setDraft: (key: CampoSimulacao, value: string) => void;
}
export function CamposEstados({ lista, draft, update, setDraft }: Props) {
  const { e, t, h, x0, ref } = draft;
  const field = (label: string, key: keyof ExercicioEstados) => (
    <label>
      {label}
      {key === 'a' || key === 'b' ? (
        <textarea rows={3} value={String(e[key] ?? '')} onChange={ev => update(key, ev.target.value)} />
      ) : (
        <input value={String(e[key] ?? '')} onChange={ev => update(key, ev.target.value)} />
      )}
    </label>
  );

  return (
    <>
      <fieldset className="u3-input-group no-print">
        <legend>Modelo e polos desejados</legend>
        <p>
          Personalize os dados e recalcule para explorar o resultado. Use ponto decimal, espaços entre valores e quebras
          de linha entre linhas de matrizes.
        </p>
        <div className="u3-inputs no-print">
          {e.canonica ? (
            <>
              {field('Numerador · coeficientes decrescentes', 'num')}
              {field('Denominador · coeficientes decrescentes', 'den')}
            </>
          ) : (
            <>
              {field(e.discretizar ? 'Matriz A contínua' : lista === 3 ? 'Matriz G discreta' : 'Matriz A', 'a')}
              {field(e.discretizar ? 'Vetor B contínuo' : lista === 3 ? 'Vetor H discreto' : 'Vetor B', 'b')}
              {field('Vetor C', 'c')}
            </>
          )}
          {e.p !== undefined && field('Polinômio desejado · realimentação / seguidor', 'p')}
          {e.o !== undefined && field('Polinômio desejado · observador', 'o')}
        </div>
        {(e.p || e.o) && (
          <p className="no-print">
            Polinômios mônicos: informe os coeficientes em ordem decrescente, começando por 1. Para personalizar polos,
            multiplique seus fatores (s − p) ou (z − p). Exemplo: (z − 0,5)(z + 0,5) → 1 0 -0.25.
          </p>
        )}
      </fieldset>
      <fieldset className="u3-input-group no-print">
        <legend>Simulação</legend>
        <div className="u3-inputs no-print">
          {e.discretizar && (
            <label>
              Período T (s)
              <input
                type="number"
                min="0.001"
                step="any"
                value={t}
                onChange={ev => {
                  setDraft('t', ev.target.value);
                }}
              />
            </label>
          )}
          <label>
            Horizonte ({lista === 2 ? 'segundos' : 'intervalos de amostragem'})
            <input
              type="number"
              min="1"
              max="500"
              value={h}
              onChange={ev => {
                setDraft('h', ev.target.value);
              }}
            />
          </label>
          <label>
            Condições iniciais x₀
            <input
              placeholder={lista === 2 ? 'Padrão: todos zero' : 'Padrão: todos um'}
              value={x0}
              onChange={ev => {
                setDraft('x0', ev.target.value);
              }}
            />
          </label>
          {lista === 2 && (
            <label>
              Amplitude do degrau de referência
              <input
                type="number"
                step="any"
                value={ref}
                onChange={ev => {
                  setDraft('ref', ev.target.value);
                }}
              />
            </label>
          )}
        </div>
      </fieldset>
    </>
  );
}
