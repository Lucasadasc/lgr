export type M = number[][];
export const mul = (a: M, b: M): M => a.map(r => b[0].map((_, j) => r.reduce((v, x, k) => v + x * b[k][j], 0)));
export const eye = (n: number): M =>
  Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));
export const add = (a: M, b: M, k = 1): M => a.map((r, i) => r.map((x, j) => x + k * b[i][j]));
export const tr = (a: M): M => a[0].map((_, i) => a.map(r => r[i]));
export function reduce(a: M) {
  const b = a.map(r => [...r]);
  let rank = 0;
  for (let j = 0; j < b[0].length && rank < b.length; j++) {
    let p = rank;
    for (let i = rank; i < b.length; i++) if (Math.abs(b[i][j]) > Math.abs(b[p][j])) p = i;
    if (Math.abs(b[p][j]) < 1e-10) continue;
    [b[p], b[rank]] = [b[rank], b[p]];
    const d = b[rank][j];
    b[rank] = b[rank].map(x => x / d);
    for (let i = 0; i < b.length; i++)
      if (i !== rank) {
        const k = b[i][j];
        b[i] = b[i].map((x, c) => x - k * b[rank][c]);
      }
    rank++;
  }
  return { b, rank };
}
export function inv(a: M) {
  const n = a.length;
  if (reduce(a).rank < n) throw Error('Matriz singular: projeto indisponível.');
  return reduce(a.map((r, i) => [...r, ...eye(n)[i]])).b.map(r => r.slice(n));
}
export function poly(a: M) {
  const n = a.length;
  let b = eye(n);
  const c = [1];
  for (let k = 1; k <= n; k++) {
    b = mul(a, b);
    const v = -b.reduce((s, r, i) => s + r[i], 0) / k;
    c.push(v);
    b = add(b, eye(n), v);
  }
  return c;
}
export const ctrl = (a: M, b: M) => {
  const cols = [b];
  for (let i = 1; i < a.length; i++) cols.push(mul(a, cols[i - 1]));
  return a.map((_, i) => cols.flatMap(c => c[i]));
};
export function gain(a: M, b: M, ps: number[]) {
  let q = eye(a.length);
  for (const c of ps.slice(1)) q = add(mul(q, a), eye(a.length), c);
  return mul(mul([eye(a.length)[a.length - 1]], inv(ctrl(a, b))), q);
}
export const matrix = (m: M) =>
  '\\begin{bmatrix}' +
  m.map(r => r.map(x => (Math.abs(x) < 1e-9 ? '0' : Number(x.toPrecision(7)))).join('&')).join('\\\\') +
  '\\end{bmatrix}';
