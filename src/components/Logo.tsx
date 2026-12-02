interface LogoProps {
  compact?: boolean;
  tagline?: boolean;
}

/** Logo em HTML/CSS (texto real = legível por leitores de tela). */
export function Logo({ compact, tagline = true }: LogoProps) {
  return (
    <div className="logo">
      <h1 className="logo-title" style={compact ? { fontSize: 'clamp(1.2rem, 5vw, 2rem)' } : undefined}>
        <span className="flicker">PLANTÃO</span> <span className="clock">03:17</span>
      </h1>
      <p className="logo-sub">FECHA ESSA LOJA!</p>
      {tagline && <p className="logo-tagline">“Você só precisa terminar seu turno. O problema é que os clientes não são normais.”</p>}
    </div>
  );
}
