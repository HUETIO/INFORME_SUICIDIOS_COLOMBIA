import ArticleDocument from "./components/ArticleDocument";
import Hero from "./components/Hero";
import SiteFooter from "./components/SiteFooter";
import SiteHeader from "./components/SiteHeader";
import TableOfContents from "./components/TableOfContents";
import { contentsNavigation } from "./data/navigation";
import { useReadingProgress } from "./hooks/useReadingProgress";
import "./styles.css";

export default function App() {
  const readingProgress = useReadingProgress();

  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al artículo
      </a>
      <div
        className="reading-progress"
        style={{ width: `${readingProgress}%` }}
        aria-hidden="true"
      />
      <SiteHeader />
      <Hero />
      <div className="page-grid">
        <TableOfContents items={contentsNavigation} />
        <main id="contenido">
          <ArticleDocument />
        </main>
      </div>
      <SiteFooter />
    </>
  );
}
