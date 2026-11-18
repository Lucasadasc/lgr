import type { ReactNode } from 'react';
import type { ExercicioEstados, SolucaoEstado } from '../../lib/listasEstados';

export interface Passo {
  title: string;
  content: ReactNode;
}

export interface Resultado {
  exercicio: ExercicioEstados;
  solucao: SolucaoEstado;
  lista: 2 | 3;
  t: number;
  horizonte: number;
  x0: number[];
  referencia: number;
}

export interface RascunhoEstado {
  e: ExercicioEstados;
  t: string;
  h: string;
  x0: string;
  ref: string;
}
export type CampoSimulacao = 't' | 'h' | 'x0' | 'ref';
