import { useEffect, useState } from "react";
import type { NavigationItem } from "../data/navigation";

interface TableOfContentsProps {
  items: NavigationItem[];
}

export default function TableOfContents({ items }: TableOfContentsProps) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const sections = items
      .map(({ id }) => document.getElementById(id))
      .filter((section): section is HTMLElement => section instanceof HTMLElement);

    const observer = new IntersectionObserver(
      (entries) => {
        const currentSection = entries
          .filter((entry) => entry.isIntersecting)
          .sort((left, right) => left.boundingClientRect.top - right.boundingClientRect.top)[0];

        if (currentSection) {
          setActiveId(currentSection.target.id);
        }
      },
      { rootMargin: "-10% 0px -75% 0px" },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav className="toc" aria-label="Contenido del artículo">
      <h2>En este artículo</h2>
      <ol>
        {items.map((item) => (
          <li key={item.id}>
            <a
              className={activeId === item.id ? "active" : undefined}
              href={`#${item.id}`}
              aria-current={activeId === item.id ? "location" : undefined}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
