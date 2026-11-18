import type { ReactNode } from 'react';
import { valores, matrix, type ExercicioEstados, type SolucaoEstado } from '../../lib/listasEstados';
import { f, num, polynomial } from './formatacao';
import type { Passo } from './tipos';
import { reduce } from '../../lib/estados';

export function passosModelo(e: ExercicioEstados, s: SolucaoEstado, lista: 2 | 3, t: number): Passo[] {
  const discrete = lista === 3;
  const steps: Passo[] = [];
  const push = (title: string, content: ReactNode) => steps.push({ title, content });
  if (e.canonica)
    push(
      `a) Forma canônica ${e.canonica === 'controlavel' ? 'controlável' : 'observável'}`,
      <>
        <p>
          Normalizamos numerador e denominador pelo coeficiente líder do denominador. Mantemos a ordem original, sem
          cancelamento de polos e zeros.
        </p>
        {f(`G(s)=\\frac{${polynomial(valores(e.num!))}}{${polynomial(valores(e.den!))}}`)}
        <p>
          {e.canonica === 'controlavel'
            ? 'A última linha de A contém os coeficientes do denominador, em ordem crescente e com sinais invertidos. B seleciona o último estado e C contém os coeficientes do numerador em ordem crescente.'
            : 'Usamos a convenção da tabela do enunciado: A tem subdiagonal unitária e última coluna com os coeficientes do denominador em ordem crescente, com sinal invertido. B contém os coeficientes do numerador em ordem crescente e C seleciona o último estado.'}{' '}
          D = 0.
        </p>
        {f(`A=${matrix(s.original.a)},\\quad B=${matrix(s.original.b)},\\quad C=${matrix(s.c)}`)}
      </>,
    );
  if (e.discretizar)
    push(
      'a) Discretização exata por ZOH',
      <>
        <p>
          Com entrada constante entre amostras, aplicamos a seção 7.11.1 da apostila. O cálculo pela exponencial em
          blocos também funciona para A singular, como neste enunciado.
        </p>
        {f(`A=${matrix(s.original.a)},\\quad B=${matrix(s.original.b)},\\quad T=${num(t)}\\,s`)}
        {f('G=e^{AT},\\qquad H=\\int_0^T e^{A\\tau}B\\,d\\tau')}
        {f('\\exp\\left(T\\begin{bmatrix}A&B\\\\0&0\\end{bmatrix}\\right)=\\begin{bmatrix}G&H\\\\0&1\\end{bmatrix}')}
        {f(`G=${matrix(s.a)},\\quad H=${matrix(s.b)}`)}
        <p>
          Para A² = 0, a série termina: G = I + AT e H = BT + ABT²/2. Isso fornece G = [[1, T], [0, 1]] e H = [T²/2, T]ᵀ
          para o modelo original.
        </p>
        {f('x_{k+1}=Gx_k+Hu_k,\\qquad y_k=Cx_k')}
      </>,
    );
  push(
    'Polos e estabilidade do modelo',
    <>
      {f(
        `${discrete ? 'G' : 'A'}=${matrix(s.a)},\\quad ${discrete ? 'H' : 'B'}=${matrix(s.b)},\\quad C=${matrix(s.c)}`,
      )}
      {f(`\\Delta(${discrete ? 'z' : 's'})=\\det(${discrete ? 'zI-G' : 'sI-A'})=${polynomial(s.pol, discrete)}`)}
      <ul>
        {s.roots.map((p, i) => (
          <li key={i}>
            Polo {i + 1}: {num(p.re)} {p.im < 0 ? '−' : '+'} {num(Math.abs(p.im))}i
            {discrete ? `; módulo ${num(Math.hypot(p.re, p.im))}` : ''}.
          </li>
        ))}
      </ul>
      <p>
        {discrete
          ? 'No tempo discreto, a estabilidade assintótica exige |zᵢ| < 1 (seção 7.13).'
          : 'No tempo contínuo, a estabilidade assintótica exige Re(sᵢ) < 0.'}{' '}
        <strong>
          {s.roots.every(p => (discrete ? Math.hypot(p.re, p.im) < 1 - 1e-8 : p.re < -1e-8))
            ? 'O sistema é assintoticamente estável.'
            : s.roots.some(p => (discrete ? Math.hypot(p.re, p.im) > 1 + 1e-8 : p.re > 1e-8))
              ? 'O sistema é instável.'
              : 'O sistema não é assintoticamente estável; polos na fronteira exigem análise de multiplicidade e dos blocos de Jordan para classificar estabilidade marginal.'}
        </strong>
      </p>
    </>,
  );
  push(
    'Controlabilidade e observabilidade',
    <>
      <p>
        Construímos as matrizes com potências sucessivas da matriz dinâmica. O sistema tem {s.n} estados; cada teste
        exige posto {s.n}. As matrizes à direita mostram a forma reduzida por operações elementares (pivôs menores que
        10⁻¹⁰ tratados como zero).
      </p>
      {f(
        `U=\\begin{bmatrix}${Array.from({ length: s.n }, (_, i) => `${i ? `${discrete ? 'G' : 'A'}^{${i}}` : ''}${discrete ? 'H' : 'B'}`).join('&')}\\end{bmatrix}=${matrix(s.u)}\\sim${matrix(reduce(s.u).b)}`,
      )}
      {f(
        `V=\\begin{bmatrix}C\\\\C${discrete ? 'G' : 'A'}\\\\\\vdots\\\\C${discrete ? 'G' : 'A'}^{${s.n - 1}}\\end{bmatrix}=${matrix(s.v)}\\sim${matrix(reduce(s.v).b)}`,
      )}
      <p>
        <strong>
          posto(U) = {s.rankU}: {s.rankU === s.n ? 'controlável' : 'não controlável'}. posto(V) = {s.rankV}:{' '}
          {s.rankV === s.n ? 'observável' : 'não observável'}.
        </strong>
      </p>
    </>,
  );
  return steps;
}
