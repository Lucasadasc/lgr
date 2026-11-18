import { MathView } from '../MathView';
import { polinomioLatex } from '../../lib/controladores/formatacao';
export const f = (math: string) => (
  <div className="u3-formula" tabIndex={0}>
    <MathView math={math} block />
  </div>
);
export const num = (x: number) => String(Number(x.toPrecision(7)));
export const polynomial = (p: number[], discrete = false) => polinomioLatex(p, discrete ? 'z' : 's');
