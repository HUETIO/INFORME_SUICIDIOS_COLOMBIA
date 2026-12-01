export default function Hero() {
  return (
    <header className="hero" id="inicio">
      <div className="hero-inner">
        <p className="eyebrow">Informe documental · Colombia · Salud pública</p>
        <h1>Conducta suicida en Colombia: causas, magnitud y evidencia disponible</h1>
        <p className="hero-deck">
          Una lectura basada en datos oficiales sobre mortalidad, intentos,
          diferencias territoriales y sociales, límites de la información y
          respuestas de prevención.
        </p>
        <div className="hero-meta">
          <span>
            Por <strong>Diego Alejandro Sepulveda Huetio</strong>
          </span>
          <span>Bogotá, Colombia</span>
          <span>Corte documental: 23 de noviembre de 2026</span>
        </div>
        <div className="hero-actions">
          <a className="button primary" href="#resumen">
            Leer el informe
          </a>
          <a className="button" href="#atencion">
            Ver líneas de atención
          </a>
        </div>
      </div>
    </header>
  );
}
