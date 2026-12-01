export interface NavigationItem {
  id: string;
  label: string;
}

export const primaryNavigation: NavigationItem[] = [
  { id: "hallazgos", label: "Hallazgos" },
  { id: "investigacion", label: "Investigación" },
  { id: "fuentes", label: "Fuentes" },
  { id: "autor", label: "Autor" },
  { id: "atencion", label: "Pedir ayuda" },
];

export const contentsNavigation: NavigationItem[] = [
  { id: "resumen", label: "Resumen" },
  { id: "hallazgos", label: "Hallazgos principales" },
  { id: "contexto", label: "Contexto y conceptos" },
  { id: "panorama", label: "Panorama internacional" },
  { id: "mortalidad", label: "Mortalidad en Colombia" },
  { id: "intentos", label: "Intentos notificados" },
  { id: "2025", label: "Corte preliminar de 2025" },
  { id: "determinantes", label: "Determinantes sociales" },
  { id: "analisis", label: "Análisis y explicaciones" },
  { id: "calidad", label: "Calidad de la evidencia" },
  { id: "conclusiones", label: "Conclusiones" },
  { id: "recomendaciones", label: "Recomendaciones" },
  { id: "investigacion-futura", label: "Investigación futura" },
  { id: "fuentes", label: "Fuentes" },
  { id: "autor", label: "Sobre el autor" },
];
