import { add, mul } from '../estados';
import { zoh } from './discretizacao';
import type { SolucaoEstado } from './projeto';
export interface SerieEstado {
  nome: string;
  valores: number[];
}
export function simularEstado(
  s: SolucaoEstado,
  lista: 2 | 3 | 4,
  horizonte: number,
  x0: number[],
  referencia: number,
  t: number,
) {
  if (!Number.isFinite(horizonte) || horizonte <= 0 || horizonte > 500)
    throw Error('Use um horizonte maior que zero e de no máximo 500.');
  if (x0.some(x => !Number.isFinite(x))) throw Error('As condições iniciais devem ser finitas.');
  if (lista !== 2 && !Number.isInteger(horizonte)) throw Error('Use um número inteiro de intervalos de amostragem.');
  if (x0.length !== s.n) throw Error(`Informe ${s.n} condições iniciais.`);
  if (!Number.isFinite(referencia)) throw Error('A referência deve ser finita.');
  // Estado combinado [x; erro x−x̂]. O observador inicia em zero.
  const n = s.n,
    tracking = lista !== 3,
    size = tracking ? n + 1 : s.observer ? 2 * n : n;
  if (tracking && !s.feedback) return null;
  const a = Array.from({ length: size }, () => Array(size).fill(0)),
    b = Array.from({ length: size }, () => [0]);
  const closed = s.feedback?.closed ?? s.a;
  for (let i = 0; i < (tracking ? n + 1 : n); i++)
    for (let j = 0; j < (tracking ? n + 1 : n); j++) a[i][j] = closed[i][j];
  if (tracking) {
    if (!s.feedback) return null;
    b[n][0] = -referencia;
  }
  if (s.observer) {
    const bk = s.feedback ? mul(s.b, s.feedback.k) : Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        a[i][n + j] = -bk[i][j];
        a[n + i][n + j] = s.observer[i][j];
      }
  }
  const steps = lista !== 2 ? Math.floor(horizonte) : 500,
    dt = lista !== 2 ? 1 : horizonte / steps;
  const transition = lista !== 2 ? { a, b } : zoh(a, b, dt);
  let x = [...x0, ...(tracking ? [0] : s.observer ? x0 : [])].map(v => [v]);
  const eixo: number[] = [],
    series: SerieEstado[] = [
      { nome: 'y', valores: [] },
      { nome: 'u', valores: [] },
      ...x0.map((_, i) => ({ nome: `x${i + 1}`, valores: [] })),
      ...(tracking
        ? [
            { nome: 'r', valores: [] },
            { nome: 'r − y', valores: [] },
          ]
        : s.observer
          ? x0.map((_, i) => ({ nome: `e${i + 1} = x${i + 1} − x̂${i + 1}`, valores: [] }))
          : []),
    ];
  let limitada = false;
  for (let k = 0; k <= steps; k++) {
    if (x.flat().some(v => !Number.isFinite(v) || Math.abs(v) > 1e12)) {
      limitada = true;
      break;
    }
    eixo.push(k * dt * (lista !== 2 ? t : 1));
    const y = mul(s.c, x.slice(0, n))[0][0];
    const feedbackState = tracking ? x : x.slice(0, n).map((r, i) => [r[0] - (s.observer ? x[n + i][0] : 0)]);
    const values = [
      y,
      s.feedback ? mul(s.feedback.k, feedbackState)[0][0] : 0,
      ...x.slice(0, n).flat(),
      ...(tracking ? [referencia, referencia - y] : s.observer ? x.slice(n).flat() : []),
    ];
    series.forEach((serie, i) => serie.valores.push(values[i]));
    x = add(mul(transition.a, x), transition.b);
  }
  return { eixo, series, limitada };
}

