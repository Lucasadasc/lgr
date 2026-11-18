import { matrix, type SolucaoEstado } from '../../lib/listasEstados';
import { f, num, polynomial } from './formatacao';
import type { Passo } from './tipos';
import { ctrl, poly, tr } from '../../lib/estados';

export function passosProjeto(s: SolucaoEstado, lista: 2 | 3): Passo[] {
  const discrete = lista === 3;
  const steps: Passo[] = [];
  const push = (title: string, content: React.ReactNode) => steps.push({ title, content });
  if (lista === 2)
    push(
      'b) Modelo aumentado para seguir degraus',
      <>
        <p>
          Como na seção 7.10, equações (7.25)–(7.27), integramos e = y − r. Definimos η̇ = Cx − r e u = Kₓx + Kᵢη. Esse
          estado adicional implementa o modelo interno do degrau. O sinal do ganho integral acompanha essa definição do
          erro.
        </p>
        {f(
          `\\xi=\\begin{bmatrix}x\\\\\\eta\\end{bmatrix},\\quad A_a=\\begin{bmatrix}A&0\\\\C&0\\end{bmatrix}=${matrix(s.augmented)},\\quad B_a=${matrix(s.input)}`,
        )}
        {f('\\dot\\xi=(A_a+B_aK_a)\\xi+\\begin{bmatrix}0\\\\-1\\end{bmatrix}r')}
        {f(`U_a=${matrix(ctrl(s.augmented, s.input))},\\quad\\operatorname{posto}(U_a)=${s.rankAug}`)}
        <p>
          {s.rankAug === s.n + 1
            ? 'O sistema aumentado é controlável: podemos alocar os n + 1 polos do seguidor.'
            : 'O sistema aumentado não é controlável: não é possível alocar arbitrariamente todos os polos do seguidor por Ackermann.'}
        </p>
      </>,
    );
  const feedback = s.feedback;
  if (s.target)
    push(
      lista === 2 ? 'Calcular os ganhos do seguidor' : 'a/b) Realimentação de estados',
      feedback ? (
        <>
          <p>
            Adotamos a convenção do enunciado, u = Kx. Por isso o sinal é negativo na fórmula de Ackermann. O polinômio
            desejado é o produto dos fatores associados aos polos solicitados.
          </p>
          {f(`q_c(${discrete ? 'z' : 's'})=${polynomial(s.target, discrete)}`)}
          {f('K=-e_m^TU^{-1}q_c(M),\\quad e_m^T=[0\\ \\cdots\\ 0\\ 1]')}
          <p>
            M é {lista === 2 ? 'Aₐ e U é Uₐ' : discrete ? 'G e U é a matriz de controlabilidade discreta' : 'A'}.
            Avaliamos q(M) por Horner, começando com Q₀ = I:
          </p>
          {feedback.horner.map((m, i) => (
            <div key={i}>{f(`Q_{${i + 1}}=Q_{${i}}M+(${num(s.target![i + 1])})I=${matrix(m)}`)}</div>
          ))}
          {f(`U^{-1}=${matrix(feedback.inverse)},\\quad q_c(M)=${matrix(feedback.q)}`)}
          {f(`${lista === 2 ? 'K_a=[K_x\\ K_i]' : 'K'}=${matrix(feedback.k)}`)}
          {f(`${lista === 2 ? 'A_a+B_aK_a' : 'G+HK'}=${matrix(feedback.closed)}`)}
          {f(`\\det(${discrete ? 'z' : 's'}I-M_{mf})=${polynomial(feedback.actual, discrete)}`)}
          <p>
            Erro máximo escalonado entre os coeficientes obtidos e desejados: {feedback.residual.toExponential(3)}{' '}
            (tolerância 10⁻⁶).{' '}
            {lista === 2
              ? 'Com polos estritamente no semiplano esquerdo, a referência constante é seguida com erro assintótico nulo.'
              : 'Os polos de malha fechada são as raízes do polinômio verificado; para estabilidade discreta, seus módulos devem ser menores que 1.'}
          </p>
        </>
      ) : (
        <p>
          Projeto indisponível: o posto da matriz de controlabilidade é insuficiente para alocar livremente os polos
          desejados. A análise do modelo permanece válida.
        </p>
      ),
    );
  if (s.observerTarget)
    push(
      'b/c) Observador e realimentação de estados estimados',
      s.dual && s.l && s.observer ? (
        <>
          <p>Aplicamos a dualidade e a seção 7.17. O erro eₖ = xₖ − x̂ₖ evolui com G − LC.</p>
          {f(`q_o(z)=${polynomial(s.observerTarget, true)}`)}
          {f('L=q_o(G)V^{-1}e_n')}
          {s.dual.horner.map((m, i) => (
            <div key={i}>{f(`Q_{${i + 1}}^T=${matrix(tr(m))}`)}</div>
          ))}
          {f(`V^{-1}=${matrix(tr(s.dual.inverse))},\\quad q_o(G)=${matrix(tr(s.dual.q))}`)}
          {f(`L=${matrix(s.l)},\\quad G-LC=${matrix(s.observer)}`)}
          {f(`\\det(zI-(G-LC))=${polynomial(poly(s.observer), true)}`)}
          <p>Erro máximo escalonado: {s.dual.residual.toExponential(3)}.</p>
          {f('\\hat x_{k+1}=G\\hat x_k+Hu_k+L(y_k-C\\hat x_k),\\quad u_k=K\\hat x_k')}
          {s.feedback ? (
            <>
              {f(
                `\\begin{bmatrix}x_{k+1}\\\\e_{k+1}\\end{bmatrix}=\\begin{bmatrix}G+HK&-HK\\\\0&G-LC\\end{bmatrix}\\begin{bmatrix}x_k\\\\e_k\\end{bmatrix}`,
              )}
              <p>
                Pelo princípio da separação, os polos do conjunto são a união dos polos da realimentação e do
                observador. Ambos devem estar dentro do círculo unitário. Na simulação, x̂₀ = 0 e e₀ = x₀.
              </p>
            </>
          ) : (
            <p>
              O observador pode ser projetado, mas o posto insuficiente impede a realimentação completa por Ackermann.
            </p>
          )}
        </>
      ) : (
        <p>
          O sistema não é observável: não é possível alocar todos os polos de um observador completo. Verifique o posto
          de V.
        </p>
      ),
    );
  return steps;
}
