import { useEffect, useRef, type ReactNode } from 'react';

/** Moldura padrão das telas secundárias: título, botão Voltar (Esc) e foco inicial. */
export function ScreenFrame({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('[aria-modal="true"]')) onBack();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onBack]);
  return (
    <main className="screen" id="conteudo">
      <div className="screen-inner">
        <div className="screen-header">
          <h1 className="screen-title" ref={headingRef} tabIndex={-1}>
            {title}
          </h1>
          <button type="button" className="btn" onClick={onBack}>
            ← Voltar (Esc)
          </button>
        </div>
        {children}
      </div>
    </main>
  );
}
