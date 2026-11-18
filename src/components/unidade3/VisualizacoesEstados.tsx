import { simularEstado } from '../../lib/listasEstados';
import { poly } from '../../lib/estados';
import { raizesVerificadas } from '../../lib/controladores';
import { Grafico } from './GraficoEstados';
import type { Resultado } from './tipos';

export function Visualizacoes({ r, printOnly = false }: { r: Resultado; printOnly?: boolean }) {
  const s = r.solucao;
  const xLabel = r.lista === 3 && !r.exercicio.discretizar ? 'Amostra k' : 'Tempo (s)';
  const roots = [
    { nome: 'Modelo original', p: s.roots },
    ...(s.feedback ? [{ nome: 'Malha fechada', p: raizesVerificadas(s.feedback.actual) }] : []),
    ...(s.observer ? [{ nome: 'Observador', p: raizesVerificadas(poly(s.observer)) }] : []),
  ];

  const sim = simularEstado(s, r.lista, r.horizonte, r.x0, r.referencia, r.t);

  return (
    <section>
      <h2>Visualizações</h2>
      <p>
        Compare a localização dos polos e a evolução temporal. Nos gráficos interativos, clique nas legendas para
        ocultar séries e arraste para ampliar. Os resultados numéricos estão nos passos da resolução.
      </p>
      <Grafico
        printOnly={printOnly}
        title={`Polos no plano ${r.lista === 3 ? 'z' : 's'}`}
        poles
        discrete={r.lista === 3}
        series={roots.map(g => ({ nome: g.nome, x: g.p.map(p => p.re), y: g.p.map(p => p.im) }))}
      />
      {sim ? (
        <>
          <p>
            {r.lista === 2
              ? `Referência constante r = ${r.referencia}; η(0) = 0. O erro exibido é r − y; o integrador usa y − r.`
              : `Resposta livre (sem referência externa), ${sim.eixo.length} amostras. ${s.observer ? 'O controle usa os estados estimados, com x̂₀ = 0.' : ''}`}{' '}
            Condição inicial x₀ = [{r.x0.join(', ')}].
          </p>
          {sim.limitada && (
            <p role="status">
              A simulação foi interrompida porque os estados ultrapassaram 10¹² ou a precisão numérica disponível. O
              modelo pode ser instável; examine os polos.
            </p>
          )}
          <Grafico
            printOnly={printOnly}
            xLabel={xLabel}
            yLabel="Saída / referência / erro"
            discrete={r.lista === 3}
            title={r.lista === 2 ? 'Saída, referência e erro de rastreamento' : 'Saída y(k)'}
            series={sim.series
              .filter(s => ['y', 'r', 'r − y'].includes(s.nome))
              .map(s => ({ ...s, x: sim.eixo, y: s.valores }))}
          />
          <Grafico
            printOnly={printOnly}
            xLabel={xLabel}
            yLabel="Estado / erro"
            discrete={r.lista === 3}
            title="Estados e erro de estimação"
            series={sim.series
              .filter(s => !['y', 'u', 'r', 'r − y'].includes(s.nome))
              .map(s => ({ ...s, x: sim.eixo, y: s.valores }))}
          />
          <Grafico
            printOnly={printOnly}
            xLabel={xLabel}
            yLabel="Controle u"
            discrete={r.lista === 3}
            title="Sinal de controle u"
            series={sim.series.filter(s => s.nome === 'u').map(s => ({ ...s, x: sim.eixo, y: s.valores }))}
          />
        </>
      ) : (
        <p>O seguidor não pôde ser projetado; a simulação de rastreamento está indisponível.</p>
      )}
    </section>
  );
}
