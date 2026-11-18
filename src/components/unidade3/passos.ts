import type { ExercicioEstados, SolucaoEstado } from '../../lib/listasEstados';
import { passosModelo } from './passosModelo';
import { passosProjeto } from './passosProjeto';
export function passos(e: ExercicioEstados, s: SolucaoEstado, lista: 2 | 3, t: number) {
  return [...passosModelo(e, s, lista, t), ...passosProjeto(s, lista)];
}
