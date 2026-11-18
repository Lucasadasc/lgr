import { add, eye, mul, type M } from '../estados';
export function exponencial(a: M): M {
  const norm = Math.max(...a.map(r => r.reduce((s, x) => s + Math.abs(x), 0)));
  if (!Number.isFinite(norm) || norm > 1e6)
    throw Error('Escala excessiva para a exponencial de matriz. Reduza os coeficientes ou o intervalo.');
  const squarings = Math.max(0, Math.ceil(Math.log2(norm || 1)));
  const scaled = a.map(r => r.map(x => x / 2 ** squarings));
  let sum = eye(a.length),
    term = eye(a.length);
  for (let k = 1; k <= 40; k++) {
    term = mul(term, scaled).map(r => r.map(x => x / k));
    sum = add(sum, term);
    if (Math.max(...term.flat().map(Math.abs)) < 1e-16) break;
  }
  for (let k = 0; k < squarings; k++) sum = mul(sum, sum);
  return sum;
}
export function zoh(a: M, b: M, t: number) {
  if (!Number.isFinite(t) || t <= 0 || t > 1000) throw Error('Informe T entre 0 e 1000 segundos, maior que zero.');
  const n = a.length;
  const augmented = [...a.map((r, i) => [...r, b[i][0]]), Array(n + 1).fill(0)];
  const exp = exponencial(augmented.map(r => r.map(x => x * t)));
  return { a: exp.slice(0, n).map(r => r.slice(0, n)), b: exp.slice(0, n).map(r => [r[n]]) };
}
