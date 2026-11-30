import { matrix, type SolucaoEstado } from '../../lib/listasEstados';
import { f, num, polynomial } from './formatacao';
import type { Passo } from './tipos';
import { ctrl, poly, tr } from '../../lib/estados';

export function passosProjeto(s: SolucaoEstado, lista: 2 | 3 | 4): Passo[] {
  const discrete = lista !== 2;
  const steps: Passo[] = [];
  const push = (title: string, content: React.ReactNode) => steps.push({ title, content });
  if (lista !== 3)
    push(
      'Modelo aumentado para seguir degraus',
      <>
        <p>Acrescentamos um estado integral do erro y − r e adotamos u = Kₓx + Kᵢη. O modelo interno do degrau exige um polo em {discrete ? 'z = 1' : 's = 0'} antes da realimentação.</p>
        {discrete ? <>
          {f('\\eta_{k+1}=\\eta_k+Cx_k-r_k,\\qquad u_k=K_xx_k+K_i\\eta_k')}
          {f(`G_a=\\begin{bmatrix}G&0\\\\C&1\\end{bmatrix}=${matrix(s.augmented)},\\quad H_a=${matrix(s.input)}`)}
          {f('\\xi_{k+1}=(G_a+H_aK_a)\\xi_k+\\begin{bmatrix}0\\\\-1\\end{bmatrix}r_k')}
        </> : <>
          <p>Como na seção 7.10, definimos η̇ = Cx − r.</p>
          {f(`A_a=\\begin{bmatrix}A&0\\\\C&0\\end{bmatrix}=${matrix(s.augmented)},\\quad B_a=${matrix(s.input)}`)}
          {f('\\dot\\xi=(A_a+B_aK_a)\\xi+\\begin{bmatrix}0\\\\-1\\end{bmatrix}r')}
        </>}
        {f(`U_a=${matrix(ctrl(s.augmented, s.input))},\\quad\\operatorname{posto}(U_a)=${s.rankAug}`)}
        <p>{s.rankAug === s.n + 1 ? 'O modelo aumentado é controlável: podemos alocar os n + 1 polos do seguidor.' : 'O modelo aumentado não é controlável: não é possível alocar arbitrariamente todos os polos solicitados. A existência de um modo fixo deve ser confrontada com o polinômio desejado.'}</p>
      </>,
    );
  if (lista === 4 && s.servoTest) {
    push('Viabilidade do seguidor em z = 1', <>
      <p>Além da controlabilidade da planta, o seguidor exige posto n + 1 no teste abaixo. Caso contrário, z = 1 é um modo não controlável do modelo integral.</p>
      {f(`R(1)=\\begin{bmatrix}G-I&H\\\\C&0\\end{bmatrix}=${matrix(s.servoTest)},\\quad\\operatorname{posto}R(1)=${s.servoRank}`)}
      {s.servoRank! < s.n + 1 && s.target ? <>
        {f(`q_c(z)=${polynomial(s.target, true)},\\quad q_c(1)=${num(s.target.reduce((a, b) => a + b, 0))}`)}
        <p>{Math.abs(s.target.reduce((a, b) => a + b, 0)) > 1e-8 ? 'O polinômio desejado não contém o polo fixo z = 1. Portanto, o seguidor solicitado é impossível; esse modo também impede estabilidade assintótica do modelo aumentado.' : 'O polinômio contém o polo fixo z = 1. O método de Ackermann completo permanece indisponível; é necessária uma análise dos modos controláveis.'}</p>
      </> : <p>O teste em z = 1 tem posto completo. A alocação também exige a controlabilidade do modelo aumentado, verificada no passo anterior.</p>}
    </>);
    push('Formulação incremental do enunciado', <>
      <p>O enunciado também usa desvios em relação ao equilíbrio e uma entrada auxiliar w. A formulação abaixo permite comparar os ganhos dessa convenção com os ganhos integrais usados na simulação.</p>
      {f(`\\widehat G=\\begin{bmatrix}G&H\\\\0&0\\end{bmatrix}=${matrix(s.incremental!)},\\quad\\widehat H=${matrix(s.incrementalInput)}`)}
      {f('\\begin{bmatrix}x_e(k+1)\\\\u_e(k+1)\\end{bmatrix}=\\widehat G\\begin{bmatrix}x_e(k)\\\\u_e(k)\\end{bmatrix}+\\widehat H w(k)')}
      {s.incrementalFeedback && s.incrementalGains ? <>
        {f(`\\widehat K=-e_{n+1}^TU_c^{-1}q_c(\\widehat G)=${matrix(s.incrementalFeedback.k)}`)}
        {f(`S=\\begin{bmatrix}G-I&H\\\\CG&CH\\end{bmatrix}=${matrix(s.conversion!)}`)}
        {f(`[k_2\\ k_1]=(\\widehat K+[0\\ \\cdots\\ 0\\ 1])S^{-1}=${matrix(s.incrementalGains)}`)}
        <p>k₂ multiplica a variação dos estados e k₁ multiplica y − r. Estes ganhos pertencem à realização incremental; Kₓ e Kᵢ pertencem à realização integral.</p>
        {f('u_k=u_{k-1}+k_2(x_k-x_{k-1})+k_1(y_k-r_k)')}
      </> : <p>A formulação incremental também não permite a alocação completa dos polos. Não invertemos matrizes singulares nem apresentamos ganhos fictícios.</p>}
    </>);
  }
  const feedback = s.feedback;
  if (s.target)
    push(
      lista !== 3 ? 'Calcular os ganhos do seguidor' : 'a/b) Realimentação de estados',
      feedback ? (
        <>
          <p>
            Adotamos a convenção do enunciado, u = Kx. Por isso o sinal é negativo na fórmula de Ackermann. O polinômio
            desejado é o produto dos fatores associados aos polos solicitados.
          </p>
          {f(`q_c(${discrete ? 'z' : 's'})=${polynomial(s.target, discrete)}`)}
          {f('K=-e_m^TU^{-1}q_c(M),\\quad e_m^T=[0\\ \\cdots\\ 0\\ 1]')}
          <p>
            M é {lista !== 3 ? (discrete ? 'Gₐ e U é Uₐ' : 'Aₐ e U é Uₐ') : discrete ? 'G e U é a matriz de controlabilidade discreta' : 'A'}.
            Avaliamos q(M) por Horner, começando com Q₀ = I:
          </p>
          {feedback.horner.map((m, i) => (
            <div key={i}>{f(`Q_{${i + 1}}=Q_{${i}}M+(${num(s.target![i + 1])})I=${matrix(m)}`)}</div>
          ))}
          {f(`U^{-1}=${matrix(feedback.inverse)},\\quad q_c(M)=${matrix(feedback.q)}`)}
          {f(`${lista !== 3 ? 'K_a=[K_x\\ K_i]' : 'K'}=${matrix(feedback.k)}`)}
          {f(`${lista !== 3 ? (discrete ? 'G_a+H_aK_a' : 'A_a+B_aK_a') : 'G+HK'}=${matrix(feedback.closed)}`)}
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
