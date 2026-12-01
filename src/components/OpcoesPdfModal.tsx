import { useEffect, useId, useRef, useState } from 'react';
import './opcoes-pdf.css';

export function tituloQuestaoPdf(titulo: string, questaoUnica: boolean, numero?: number) {
  if (!questaoUnica) return titulo;
  const assunto = titulo.replace(/^Questão\s+\d+\s*·\s*/, '');
  return numero === undefined ? assunto : `Questão ${numero} · ${assunto}`;
}

export default function OpcoesPdfModal({
  onCancel,
  onConfirm,
}: {
  onCancel: () => void;
  onConfirm: (numero?: number) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const tituloId = useId();
  const numeroId = useId();
  const [numero, setNumero] = useState('');
  useEffect(() => {
    const focoAnterior = document.activeElement;
    dialog.current?.showModal();
    return () => {
      if (focoAnterior instanceof HTMLElement) focoAnterior.focus();
    };
  }, []);
  return (
    <dialog ref={dialog} className="pdf-options no-print" aria-labelledby={tituloId} onCancel={onCancel}>
      <form
        onSubmit={event => {
          event.preventDefault();
          const incluir = numero.trim() !== '';
          const valor = Number(numero);
          if (incluir && (!Number.isSafeInteger(valor) || valor < 1)) return;
          onConfirm(incluir ? valor : undefined);
        }}
      >
        <h2 id={tituloId}>Gerar PDF desta questão</h2>
        <p>Deixe o campo vazio para gerar o PDF sem número da questão. A identificação da lista não será exibida.</p>
        <label className="pdf-options-number" htmlFor={numeroId}>
          Número da questão (opcional)
          <input
            id={numeroId}
            type="number"
            min="1"
            max={Number.MAX_SAFE_INTEGER}
            step="1"
            autoFocus
            value={numero}
            onChange={event => setNumero(event.target.value)}
            placeholder="Ex.: 5"
          />
        </label>
        <div className="pdf-options-actions">
          <button className="btn btn-secondary" type="button" onClick={onCancel}>
            Cancelar
          </button>
          <button className="btn btn-primary" type="submit">
            Gerar PDF
          </button>
        </div>
      </form>
    </dialog>
  );
}

