import type { ExercicioEstados } from './tipos';
export const listasEstados: Record<2 | 3 | 4, ExercicioEstados[]> = {
  2: [
    {
      titulo: 'Questão 1 · Forma controlável e seguidor',
      enunciado:
        'Obtenha a forma canônica controlável de G(s) = (3s² + 4s − 2)/(s³ + 3s² + 7s + 5) e, se possível, projete um seguidor de degrau com polos −1 ± 0,1i, −5 e −12.',
      a: '',
      b: '',
      c: '',
      num: '3 4 -2',
      den: '1 3 7 5',
      canonica: 'controlavel',
      p: '1 19 95.01 137.17 60.6',
    },
    {
      titulo: 'Questão 2 · Seguidor de referência',
      enunciado: 'Projete um seguidor de degrau para o modelo fornecido, com polos −1 ± 0,1i, −5 e −12.',
      a: '-6 1 0\n-11 0 1\n-6 0 0',
      b: '2\n6\n2',
      c: '1 0 0',
      p: '1 19 95.01 137.17 60.6',
    },
    {
      titulo: 'Questão 3 · Seguidor com polos repetidos',
      enunciado:
        'Obtenha a forma canônica controlável de G(s) = (2s + 1)/[s(s + 3)] e projete um seguidor de degrau com todos os polos em −1.',
      a: '',
      b: '',
      c: '',
      num: '2 1',
      den: '1 3 0',
      canonica: 'controlavel',
      p: '1 3 3 1',
    },
    {
      titulo: 'Questão 4 · Forma observável e seguidor',
      enunciado:
        'Obtenha a forma canônica observável de G(s) = 3/(s² + 2s − 4) e projete um seguidor com polos −2, −2 e −3.',
      a: '',
      b: '',
      c: '',
      num: '3',
      den: '1 2 -4',
      canonica: 'observavel',
      p: '1 7 16 12',
    },
  ],
  4: [
    {
      titulo: 'Questão 1 · Discretização e seguidor de degrau',
      enunciado:
        'Para G(s) = (3s − 2)/(s² + s), obtenha a forma canônica controlável, discretize com T = 1 s e projete um seguidor de degrau com polos 0,5 ± 0,2i e −0,1.',
      a: '',
      b: '',
      c: '',
      num: '3 -2',
      den: '1 1 0',
      canonica: 'controlavel',
      discretizar: true,
      p: '1 -0.9 0.19 0.029',
    },
    {
      titulo: 'Questão 2 · Viabilidade do seguidor discreto',
      enunciado:
        'Para G = [[1, 0, 2], [0, 1, 0], [2, 3, −1]], H = [−1, 2, 0]ᵀ e C = [1, 0, 1], verifique se é possível projetar um seguidor de degrau com polos ±0,5 ± 0,5i (quatro combinações).',
      a: '1 0 2\n0 1 0\n2 3 -1',
      b: '-1\n2\n0',
      c: '1 0 1',
      p: '1 0 0 0 0.25',
    },
  ],
  3: [
    {
      titulo: 'Questão 1 · Análise discreta',
      enunciado:
        'Determine os polos, a estabilidade, a controlabilidade e a observabilidade do sistema discreto fornecido.',
      a: '1 0.1\n0.5 0.1',
      b: '1\n0.1',
      c: '1 1',
    },
    {
      titulo: 'Questão 2 · Realimentação e observador discretos',
      enunciado:
        'Projete uₖ = Kxₖ com polos −0,5 ± 0,5i e 0,5. Projete um observador com polos 0,9 ± 0,1i e 0,1. Use os coeficientes arredondados do enunciado.',
      a: '0.0877 0.1786 -0.0691\n-0.0595 0.0877 -0.1056\n0 0 0.3679',
      b: '-0.0561\n-0.1438\n0.9482',
      c: '1 0 0',
      p: '1 0.5 0 -0.25',
      o: '1 -1.9 1 -0.082',
    },
    {
      titulo: 'Questão 3 · Discretização e estados estimados',
      enunciado:
        'Discretize o modelo contínuo com T = 1 s. Se possível, projete u(k) = Kx(k) com polos 0,25 ± 0,5i e um observador para u(k) = Kx̂(k), com polos −0,5 e 0,5.',
      a: '0 1\n0 0',
      b: '0\n1',
      c: '1 1',
      discretizar: true,
      p: '1 -0.5 0.3125',
      o: '1 0 -0.25',
    },
  ],
};

