import { useId, useRef, type ReactNode } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface ModalProps {
  title: string;
  children: ReactNode;
  /** Se fornecido, ESC fecha o diálogo. */
  onClose?: () => void;
  tone?: 'cyan' | 'pink';
  describedBy?: string;
  role?: 'dialog' | 'alertdialog';
}

/** Diálogo modal acessível: rótulo, foco preso, ESC, foco devolvido ao fechar. */
export function Modal({ title, children, onClose, tone = 'cyan', describedBy, role = 'dialog' }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useFocusTrap(ref, onClose);
  return (
    <div className="modal-backdrop">
      <div
        ref={ref}
        className={`modal ${tone === 'pink' ? 'pink' : ''}`}
        role={role}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={describedBy}
        tabIndex={-1}
      >
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </div>
  );
}

interface ConfirmProps {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Confirmação para ações destrutivas (prevenção de erros — heurística 5). */
export function ConfirmDialog({ title, message, confirmLabel, danger, onConfirm, onCancel }: ConfirmProps) {
  const msgId = useId();
  return (
    <Modal title={title} onClose={onCancel} tone="pink" describedBy={msgId} role="alertdialog">
      <p id={msgId}>{message}</p>
      <div className="modal-actions">
        <button type="button" className="btn" onClick={onCancel} data-autofocus>
          Cancelar
        </button>
        <button type="button" className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
