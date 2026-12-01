import { describe, expect, it } from 'vitest';
import { listasEstados } from './exercicios';
import { resolverEstado } from './projeto';
import { simularEstado } from './simulacao';
import { poly } from '../estados';

describe('Seguidor discreto de degrau', () => {
  it('discretiza a forma controlável com a solução analítica e aloca os três polos', () => {
    const s = resolverEstado(listasEstados[4][0], 4);
    const e = Math.exp(-1);
    const expected = [
      [1, 1 - e],
      [0, e],
    ];
    s.a.forEach((r, i) => r.forEach((v, j) => expect(v).toBeCloseTo(expected[i][j], 12)));
    s.b.flat().forEach((v, i) => expect(v).toBeCloseTo([e, 1 - e][i], 12));
    expect(s.c).toEqual([[-2, 3]]);
    expect(s.rankAug).toBe(3);
    poly(s.feedback!.closed).forEach((v, i) => expect(v).toBeCloseTo([1, -0.9, 0.19, 0.029][i], 10));
    expect(s.incrementalFeedback).not.toBeNull();
    expect(s.incrementalGains).not.toBeNull();
    poly(s.incrementalFeedback!.closed).forEach((v, i) => expect(v).toBeCloseTo(s.target![i], 10));
  });
  it.each([1, -2, 0])('segue uma referência %s com erro assintótico nulo', referencia => {
    const s = resolverEstado(listasEstados[4][0], 4);
    const sim = simularEstado(s, 4, 80, [2, -1], referencia, 1)!;
    expect(sim.limitada).toBe(false);
    expect(sim.series.find(s => s.nome === 'y')!.valores.slice(-1)[0]).toBeCloseTo(referencia, 9);
    expect(sim.series.find(s => s.nome === 'r − y')!.valores.slice(-1)[0]).toBeCloseTo(0, 9);
    const y0 = -7;
    const x1 = s.a.map((row, i) => row[0] * 2 - row[1] + s.b[i][0] * sim.series[1].valores[0]);
    const u1 =
      s.feedback!.k[0].slice(0, 2).reduce((sum, k, i) => sum + k * x1[i], 0) + s.feedback!.k[0][2] * (y0 - referencia);
    expect(sim.series[1].valores[1]).toBeCloseTo(u1, 10);
  });
  it('projeta os quatro polos da segunda questão e segue o degrau', () => {
    const s = resolverEstado(listasEstados[4][1], 4);
    expect(s.servoRank).toBe(4);
    expect(s.rankAug).toBe(4);
    poly(s.feedback!.closed).forEach((v, i) => expect(v).toBeCloseTo([1, 0, 0, 0, 0.25][i], 10));
    s.feedback!.k[0].forEach((v, i) => expect(v).toBeCloseTo([-283 / 192, -667 / 384, -293 / 192, -5 / 48][i], 10));
    const sim = simularEstado(s, 4, 100, [1, -2, 3], 2, 1)!;
    expect(sim.limitada).toBe(false);
    expect(sim.series[0].valores.slice(-1)[0]).toBeCloseTo(2, 9);
  });
  it('recusa ganhos fictícios quando o modelo aumentado não é controlável', () => {
    const s = resolverEstado({ ...listasEstados[4][1], b: '0;0;0' }, 4);
    expect(s.rankAug).toBeLessThan(4);
    expect(s.feedback).toBeNull();
    expect(s.incrementalGains).toBeNull();
    expect(simularEstado(s, 4, 40, [0, 0, 0], 1, 1)).toBeNull();
  });
});

