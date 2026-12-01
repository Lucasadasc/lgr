import { useState } from 'react';
import { flushSync } from 'react-dom';
import { listasEstados, resolverEstado, simularEstado, valores, type ExercicioEstados } from '../../lib/listasEstados';
import type { Resultado, RascunhoEstado, CampoSimulacao } from './tipos';

export function useExerciciosEstados(lista: 2 | 3 | 4) {
  const exercicios = listasEstados[lista];
  const padrao = (exercicio: ExercicioEstados) => ({
    e: { ...exercicio },
    t: '1',
    h: lista === 2 ? '15' : '40',
    x0: '',
    ref: '1',
  });
  const [selected, setSelected] = useState(0);
  const [drafts, setDrafts] = useState(() => exercicios.map(padrao));
  const draft = drafts[selected];
  const [result, setResult] = useState<Resultado | null>(null),
    [error, setError] = useState(''),
    [current, setCurrent] = useState(0),
    [all, setAll] = useState(false);
  const [numeroQuestao, setNumeroQuestao] = useState<number>();
  const [report, setReport] = useState<Resultado[]>([]);

  function invalidate() {
    setResult(null);
    setError('');
    setReport([]);
  }

  function select(i: number) {
    setSelected(i);
    invalidate();
  }

  function setDraft(key: CampoSimulacao, value: string) {
    setDrafts(ds => ds.map((d, i) => (i === selected ? { ...d, [key]: value } : d)));
    invalidate();
  }

  function update(key: keyof ExercicioEstados, value: string) {
    setDrafts(ds => ds.map((d, i) => (i === selected ? { ...d, e: { ...d.e, [key]: value } } : d)));
    invalidate();
  }

  function restore() {
    setDrafts(ds => ds.map((d, i) => (i === selected ? padrao(exercicios[i]) : d)));
    invalidate();
  }

  function calculate(d: RascunhoEstado): Resultado {
    const periodo = Number(d.t),
      solucao = resolverEstado(d.e, lista, periodo);
    const initial = d.x0.trim() ? valores(d.x0) : Array(solucao.n).fill(lista !== 3 ? 0 : 1);
    const r = {
      exercicio: d.e,
      solucao,
      lista,
      t: periodo,
      horizonte: Number(d.h),
      x0: initial,
      referencia: Number(d.ref),
    };
    simularEstado(solucao, lista, r.horizonte, initial, r.referencia, periodo);
    return r;
  }

  function solve() {
    try {
      setResult(calculate(draft));
      setCurrent(0);
      setError('');
    } catch (err) {
      setError((err as Error).message);
      setResult(null);
    }
  }

  function print(whole: boolean, numero?: number) {
    try {
      const reports = whole ? drafts.map(calculate) : [calculate(draft)];
      flushSync(() => {
        setNumeroQuestao(whole ? undefined : numero);
        setReport(reports);
        setError('');
      });
      requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return {
    exercicios,
    selected,
    draft,
    result,
    error,
    current,
    all,
    report,
    numeroQuestao,
    select,
    setDraft,
    update,
    restore,
    solve,
    print,
    setCurrent,
    setAll,
  };
}
