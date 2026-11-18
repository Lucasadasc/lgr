import { add, ctrl, eye, gain, inv, mul, poly, reduce, tr, type M } from '../estados';
import { raizesVerificadas } from '../controladores';
import { modelo, coeficientes } from './entradas';
import { zoh } from './discretizacao';
import type { ExercicioEstados } from './tipos';
export function projeto(a: M, b: M, p: number[]) {
  const u = ctrl(a, b);
  if (reduce(u).rank < a.length) return null;
  let q = eye(a.length);
  const horner: M[] = [];
  for (const v of p.slice(1)) {
    q = add(mul(q, a), eye(a.length), v);
    horner.push(q);
  }
  const k = gain(a, b, p).map(r => r.map(x => -x));
  const closed = add(a, mul(b, k));
  const actual = poly(closed);
  const residual = Math.max(...actual.map((x, i) => Math.abs(x - p[i]) / Math.max(1, Math.abs(p[i]))));
  if (!Number.isFinite(residual) || residual > 1e-6)
    throw Error('O projeto não atingiu a tolerância numérica de 10⁻⁶. Reveja a escala das matrizes e dos polos.');
  return { k, closed, actual, residual, q, horner, inverse: inv(u) };
}
export function resolverEstado(e: ExercicioEstados, lista: 2 | 3, t = 1) {
  const original = modelo(e);
  const { a, b } = e.discretizar ? zoh(original.a, original.b, t) : original;
  const c = original.c,
    n = a.length;
  const u = ctrl(a, b),
    v = tr(ctrl(tr(a), tr(c))),
    pol = poly(a),
    roots = raizesVerificadas(pol);
  const augmented = lista === 2 ? [...a.map(r => [...r, 0]), [...c[0], 0]] : a;
  const input = lista === 2 ? [...b, [0]] : b;
  const target = e.p ? coeficientes(e.p, augmented.length) : undefined;
  const feedback = target ? projeto(augmented, input, target) : null;
  const observerTarget = e.o ? coeficientes(e.o, n) : undefined;
  const dual = observerTarget ? projeto(tr(a), tr(c), observerTarget) : null;
  const l = dual ? tr(dual.k).map(r => r.map(x => -x)) : null;
  const observer = l ? add(a, mul(l, c), -1) : null;
  return {
    original,
    a,
    b,
    c,
    n,
    u,
    v,
    pol,
    roots,
    augmented,
    input,
    target,
    feedback,
    observerTarget,
    dual,
    l,
    observer,
    rankU: reduce(u).rank,
    rankV: reduce(v).rank,
    rankAug: reduce(ctrl(augmented, input)).rank,
  };
}
export type SolucaoEstado = ReturnType<typeof resolverEstado>;
