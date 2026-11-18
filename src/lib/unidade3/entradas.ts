import { eye, type M } from '../estados';
import type { ExercicioEstados } from './tipos';
export function valores(s: string) {
  if (!s.trim()) throw Error('Preencha todos os coeficientes.');
  const result = s
    .trim()
    .split(/[\s,;]+/)
    .map(Number);
  if (result.some(x => !Number.isFinite(x)))
    throw Error('Use somente números finitos, com ponto como separador decimal.');
  return result;
}
export function lerMatriz(s: string): M {
  const rows = s
    .trim()
    .split(/\n|;/)
    .map(r => valores(r));
  if (rows.some(r => r.length !== rows[0].length))
    throw Error('Todas as linhas da matriz devem ter o mesmo comprimento.');
  return rows;
}
export function modelo(e: ExercicioEstados) {
  if (e.canonica) {
    const den = valores(e.den!),
      num = valores(e.num!);
    const n = den.length - 1;
    if (n < 1 || n > 5 || den[0] === 0 || num.length > n)
      throw Error('Use uma função estritamente própria de ordem 1 a 5 e denominador com coeficiente líder não nulo.');
    const d = den.map(x => x / den[0]);
    const beta = [...Array(n - num.length).fill(0), ...num.map(x => x / den[0])].reverse();
    let a = eye(n).map((r, i) => r.map((_, j) => (i === n - 1 ? -d[n - j] : +(j === i + 1))));
    let b = eye(n).map(r => [r[n - 1]]),
      c = [beta];
    if (e.canonica === 'observavel') {
      // Convenção da tabela da lista: diagonal inferior e última coluna −a_n,…,−a_1.
      a = a.map((_, i) => a.map((_, j) => (j === n - 1 ? -d[n - i] : +(i === j + 1))));
      b = beta.map(x => [x]);
      c = [eye(n)[n - 1]];
    }
    return { a, b, c };
  }
  const a = lerMatriz(e.a),
    b = lerMatriz(e.b),
    c = lerMatriz(e.c),
    n = a.length;
  if (
    n < 1 ||
    n > 5 ||
    a.some(r => r.length !== n) ||
    b.length !== n ||
    b.some(r => r.length !== 1) ||
    c.length !== 1 ||
    c[0].length !== n
  )
    throw Error('Confira as dimensões: A quadrada (1 a 5 estados), B coluna e C linha.');
  return { a, b, c };
}
export function coeficientes(s: string, n: number) {
  const p = valores(s);
  if (p.length !== n + 1 || p[0] !== 1)
    throw Error(`O polinômio desejado deve ter ${n + 1} coeficientes e começar por 1.`);
  return p;
}
