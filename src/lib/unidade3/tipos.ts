export interface ExercicioEstados {
  titulo: string;
  enunciado: string;
  a: string;
  b: string;
  c: string;
  num?: string;
  den?: string;
  canonica?: 'controlavel' | 'observavel';
  p?: string;
  o?: string;
  discretizar?: boolean;
}
