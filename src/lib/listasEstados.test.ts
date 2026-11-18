import { describe, it, expect } from 'vitest';
import { listasEstados, modelo, resolverEstado, simularEstado, zoh } from './listasEstados';
import { poly } from './estados';

describe('Unidade 3 · listas 2 e 3', () => {
  for (const lista of [2, 3] as const) {
    for (const exercicio of listasEstados[lista]) {
      it(`lista ${lista}, ${exercicio.titulo}: confere alocação e simulação`, () => {
        const s = resolverEstado(exercicio, lista);
        expect(s.rankU).toBe(s.n);
        expect(s.rankV).toBe(s.n);
        if (s.target) {
          expect(s.feedback).not.toBeNull();
          poly(s.feedback!.closed).forEach((x, i) => expect(x).toBeCloseTo(s.target![i], 7));
        }
        if (s.observerTarget) {
          expect(s.observer).not.toBeNull();
          poly(s.observer!).forEach((x, i) => expect(x).toBeCloseTo(s.observerTarget![i], 7));
        }
        const sim = simularEstado(s, lista, lista === 2 ? 30 : 200, Array(s.n).fill(lista === 2 ? 0 : 1), 1, 1)!;
        expect(sim.limitada).toBe(false);
        expect(sim.series.every(serie => serie.valores.length === sim.eixo.length)).toBe(true);
        if (lista === 2) {
          expect(sim.series.find(s => s.nome === 'y')!.valores.slice(-1)[0]).toBeCloseTo(1, 4);
          expect(sim.series.find(s => s.nome === 'r − y')!.valores.slice(-1)[0]).toBeCloseTo(0, 4);
        } else if (s.feedback) {
          expect(sim.series.find(s => s.nome === 'y')!.valores.slice(-1)[0]).toBeCloseTo(0, 3);
          for (const serie of sim.series.filter(s => s.nome.startsWith('e')))
            expect(serie.valores.slice(-1)[0]).toBeCloseTo(0, 3);
        }
      });
    }
  }
  it('usa a convenção canônica observável da tabela da lista', () => {
    const m = modelo(listasEstados[2][3]);
    expect(m).toEqual({
      a: [
        [0, 4],
        [1, -2],
      ],
      b: [[3], [0]],
      c: [[0, 1]],
    });
    expect(poly(m.a)).toEqual([1, 2, -4]);
  });
  it('confere ganhos conhecidos do seguidor com polos repetidos', () => {
    const s = resolverEstado(listasEstados[2][2], 2);
    s.feedback!.k[0].forEach((x, i) => expect(x).toBeCloseTo([-1, 0, -1][i], 10));
  });
  it('confere ZOH e ganhos independentes da questão 3 discreta', () => {
    const s = resolverEstado(listasEstados[3][2], 3);
    expect(s.a).toEqual([
      [1, 1],
      [0, 1],
    ]);
    expect(s.b).toEqual([[0.5], [1]]);
    s.feedback!.k[0].forEach((x, i) => expect(x).toBeCloseTo([-0.8125, -1.09375][i], 10));
    s.l!.forEach((r, i) => expect(r[0]).toBeCloseTo([1.25, 0.75][i], 10));
    expect(
      zoh(
        [
          [0, 1],
          [0, 0],
        ],
        [[0], [1]],
        0.2,
      ),
    ).toEqual({
      a: [
        [1, 0.2],
        [0, 1],
      ],
      b: [[0.020000000000000004], [0.2]],
    });
  });
  it('aplica as condições iniciais e usa u = K(x − e) com observador', () => {
    const s = resolverEstado(listasEstados[3][2], 3);
    const sim = simularEstado(s, 3, 3, [2, -1], 1, 1)!;
    expect(sim.series.find(s => s.nome === 'y')!.valores[0]).toBe(1);
    expect(sim.series.find(s => s.nome === 'u')!.valores[0]).toBe(0);
    expect(sim.series.find(s => s.nome === 'e1 = x1 − x̂1')!.valores[1]).toBeCloseTo(-0.25, 10);
    expect(sim.series.find(s => s.nome === 'e2 = x2 − x̂2')!.valores[1]).toBeCloseTo(-1.75, 10);
  });
  it('permite alterar o modelo, o período, os polos e a referência', () => {
    const s = resolverEstado({ ...listasEstados[3][2], p: '1 -0.8 0.16', o: '1 0 0' }, 3, 0.5);
    expect(s.a[0][1]).toBe(0.5);
    expect(s.feedback!.actual[1]).toBeCloseTo(-0.8, 8);
    const tracking = resolverEstado({ ...listasEstados[2][2], num: '1' }, 2);
    const sim = simularEstado(tracking, 2, 30, [0, 0], 2.5, 1)!;
    expect(sim.series[0].valores.slice(-1)[0]).toBeCloseTo(2.5, 4);
  });
  it('sinaliza perda de controlabilidade / observabilidade sem inventar ganhos', () => {
    const s = resolverEstado({ ...listasEstados[3][2], b: '0;0', c: '0 0' }, 3);
    expect(s.feedback).toBeNull();
    expect(s.l).toBeNull();
    expect(s.rankU).toBe(0);
    expect(s.rankV).toBe(0);
    const indisponivel = resolverEstado({ ...listasEstados[2][2], num: '1 0' }, 2);
    expect(indisponivel.feedback).toBeNull();
    expect(simularEstado(indisponivel, 2, 15, [0, 0], 1, 1)).toBeNull();
  });
  it('rejeita entradas incompletas, graus errados e amostragem inválida', () => {
    for (const patch of [{ a: '1 2;3' }, { b: 'NaN;1' }, { p: '1 2' }, { c: '' }]) {
      expect(() => resolverEstado({ ...listasEstados[3][2], ...patch }, 3)).toThrow();
    }
    expect(() => resolverEstado(listasEstados[3][2], 3, 0)).toThrow();
    expect(() => resolverEstado({ ...listasEstados[2][0], den: '0 1 2' }, 2)).toThrow();
    expect(() => simularEstado(resolverEstado(listasEstados[3][0], 3), 3, 0, [1, 1], 1, 1)).toThrow();
  });
});
