import { useState } from 'react';
import { Logo } from '../../components/Logo';
import { LOADING_TIPS } from '../../data/tips';

/** Tela de carregamento com barra de progresso acessível e dica aleatória. */
export function LoadingScreen({ progress, label }: { progress: number; label: string }) {
  const [tip] = useState(() => LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)]);
  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100);
  return (
    <div className="screen loading" aria-busy="true">
      <div>
        <Logo compact tagline={false} />
        <p style={{ fontFamily: 'var(--font-hud)', fontSize: '1.4rem' }}>{label}</p>
        <div className="loading-bar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <span style={{ width: `${Math.max(6, pct)}%` }} />
        </div>
        <p className="muted" style={{ maxWidth: 520, margin: '0 auto' }}>
          💡 {tip}
        </p>
      </div>
    </div>
  );
}
