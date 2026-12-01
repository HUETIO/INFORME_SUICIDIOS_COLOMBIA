import { primaryNavigation } from "../data/navigation";

export default function SiteHeader() {
  return (
    <header className="topbar">
      <a className="brand" href="#inicio">
        DASH.IO · Investigación
      </a>
      <nav aria-label="Navegación principal">
        {primaryNavigation.map((item) => (
          <a
            className={item.id === "atencion" ? "help-link" : undefined}
            href={`#${item.id}`}
            key={item.id}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
