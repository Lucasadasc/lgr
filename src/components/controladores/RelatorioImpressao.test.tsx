import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import RelatorioImpressao from './RelatorioImpressao';
import { resolverListaParaEntrega } from '../../lib/controladores/impressao';
import { LISTAS_CONTROLADORES } from '../../lib/controladores/exemplos';

describe('Identificação das questões no PDF', () => {
  it('oculta número e lista em todas as páginas de uma questão e preserva na lista completa', () => {
    const resolucoes = resolverListaParaEntrega();
    const unica = renderToStaticMarkup(<RelatorioImpressao resolucoes={[resolucoes[0]]} />);
    expect(unica).not.toContain('Questão 1');
    expect(unica).not.toContain(LISTAS_CONTROLADORES[0].titulo);
    expect(unica).not.toContain('Projeto de controlador ·');
    expect(unica).toContain('<h2>PD</h2>');
    const numerada = renderToStaticMarkup(<RelatorioImpressao resolucoes={[resolucoes[0]]} numeroQuestao={7} />);
    expect(numerada).not.toContain('Questão 1');
    expect(numerada).not.toContain(LISTAS_CONTROLADORES[0].titulo);
    expect(numerada).not.toContain('Projeto de controlador ·');
    expect(numerada.match(/<h2>Questão 7 · PD<\/h2>/g)).toHaveLength(2);
    const completa = renderToStaticMarkup(<RelatorioImpressao resolucoes={resolucoes} />);
    expect(completa).toContain(resolucoes[0].titulo);
    expect(completa).toContain(LISTAS_CONTROLADORES[0].titulo);
  });
});
