import articleMarkup from "../content/article.html?raw";

export default function ArticleDocument() {
  const markup = articleMarkup.replace(
    'src="/Figura_Conducta_Suicida_Colombia.png"',
    `src="${import.meta.env.BASE_URL}Figura_Conducta_Suicida_Colombia.png"`,
  );

  return (
    <article
      className="article"
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}
