import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import ExerciciosEstados from '../ExerciciosEstados';
import { Relatorio } from './RelatorioEstados';
import { listasEstados, resolverEstado } from '../../lib/listasEstados';

describe('Listas da unidade 3 · conteúdo e relatório', () => {
  for (const lista of [2, 3, 4] as const) {
    it(`lista ${lista}: oferece todos os exercícios, campos e opções de PDF`, () => {
      const html = renderToStaticMarkup(<ExerciciosEstados lista={lista} />);
      for (const e of listasEstados[lista]) expect(html).toContain(e.titulo);
      expect(html).toContain('Gerar PDF desta questão');
      expect(html).toContain('Gerar PDF de todas as questões');
      expect(html).not.toContain('Referência teórica:');
      expect(html).not.toContain('Apostila, capítulo 7');
      expect(html).toContain(`(Lista ${lista})`);
      expect(html).toContain('Condições iniciais');
      expect(html).toContain('Restaurar enunciado');
    });
    for (const exercicio of listasEstados[lista]) {
      it(`lista ${lista}, ${exercicio.titulo}: relatório contém resolução e gráficos imprimíveis`, () => {
        const solucao = resolverEstado(exercicio, lista);
        const html = renderToStaticMarkup(
          <Relatorio
            r={{
              exercicio,
              solucao,
              lista,
              t: 1,
              horizonte: 30,
              x0: Array(solucao.n).fill(lista !== 3 ? 0 : 1),
              referencia: 1,
            }}
          />,
        );
        expect(html).not.toContain('katex-error');
        expect(html).not.toContain('Referência teórica:');
        expect(html).not.toContain('NaN');
        expect(html).not.toContain('Infinity');
        expect(html).toContain(exercicio.titulo);
        expect(html).toContain(`(Lista ${lista})`);
        expect(html).toContain('<h1>Unidade 3');
        const unica = renderToStaticMarkup(
          <Relatorio questaoUnica r={{ exercicio, solucao, lista, t: 1, horizonte: 30, x0: Array(solucao.n).fill(0), referencia: 1 }} />,
        );
        const numerada = renderToStaticMarkup(
          <Relatorio questaoUnica numeroQuestao={12} r={{ exercicio, solucao, lista, t: 1, horizonte: 30, x0: Array(solucao.n).fill(0), referencia: 1 }} />,
        );
        expect(numerada).toContain(`<h2>Questão 12 · ${exercicio.titulo.replace(/^Questão\s+\d+\s*·\s*/, '')}</h2>`);
        expect(numerada).not.toContain(`(Lista ${lista})`);
        expect(numerada).not.toContain('<h1>');
        expect(unica).not.toContain('<h1>');
        expect(unica).not.toContain(`(Lista ${lista})`);
        expect(unica).not.toContain('Questão ');
        expect(unica).toContain(exercicio.titulo.replace(/^Questão\s+\d+\s*·\s*/, ''));
        expect(html.match(/class="u3-print-chart"/g)).toHaveLength(lista === 4 && !solucao.feedback ? 1 : 4);
        expect(html).toContain('Controlabilidade e observabilidade');
        if (solucao.feedback) expect(html).toContain('Erro máximo escalonado');
        if (solucao.observer) expect(html).toContain('princípio da separação');
      });
    }
  }
  it('registra entradas personalizadas e sinaliza impossibilidade de projeto', () => {
    const exercicio = { ...listasEstados[3][2], b: '0;0', c: '0 0' };
    const solucao = resolverEstado(exercicio, 3, 0.25);
    const html = renderToStaticMarkup(
      <Relatorio r={{ exercicio, solucao, lista: 3, t: 0.25, horizonte: 10, x0: [1, 1], referencia: 1 }} />,
    );
    expect(html).toContain('Projeto indisponível');
    expect(html).toContain('O sistema não é observável');
    expect(html).not.toContain('katex-error');
        expect(html).not.toContain('Referência teórica:');
  });
});
