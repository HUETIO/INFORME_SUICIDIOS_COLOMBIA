import fs from 'node:fs/promises';
import { FileBlob, PresentationFile } from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-1169-0_26.1130.1169.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const source = 'presentaciones/Conducta_suicida_Colombia_presentacion_mejorada.pptx';
const draftDir = 'presentaciones/.presentation-draft';
const output = `${draftDir}/Conducta_suicida_Colombia_presentacion_mejorada_v2.pptx`;
await fs.mkdir(draftDir, { recursive: true });
const presentation = await PresentationFile.importPptx(await FileBlob.load(source));

const inspectSlides = async () => (await presentation.inspect({
  select: '$.slides[*]',
  include: ['id', 'index', 'elements.id', 'elements.kind', 'elements.text', 'elements.position'],
})).records;
let records = await inspectSlides();
function findElement(slideIndex, predicate, label) {
  const slide = records.find((record) => record.index === slideIndex);
  const matches = (slide?.elements ?? []).filter(predicate);
  if (matches.length !== 1) throw new Error(`Expected one ${label} on slide ${slideIndex + 1}; found ${matches.length}`);
  return matches[0];
}
function setText(slideIndex, current, next, label) {
  const element = findElement(slideIndex, (item) => item.kind === 'textbox' && item.text === current, label);
  presentation.resolve(element.id).text = next;
  return element.id;
}

// Explain how prevention works instead of pairing two contradictory-sounding labels.
setText(1, 'PREVENIBLE', '¿POR QUÉ ES PREVENIBLE?', 'prevention heading');
const preventionCopy = findElement(1, (item) => item.kind === 'textbox' && item.text === 'No es inevitable ni lineal.', 'prevention explanation');
const preventionText = presentation.resolve(preventionCopy.id);
preventionText.text = 'Porque detectar señales y ofrecer ayuda a tiempo reduce el riesgo.';
preventionText.position = { left: 72, top: 549.12, width: 412.8, height: 86.4 };
const slide2 = presentation.slides.getItem(1);
const communityPhoto = findElement(1, (item) => item.kind === 'image' && Math.abs(item.position.left - 72) < 1, 'community reference photo');
presentation.resolve(communityPhoto.id).position = { left: 72, top: 650, width: 370, height: 144 };
slide2.speakerNotes.append('\nLa prevención es posible porque reconocer señales de riesgo permite acercarse, ofrecer apoyo y conectar con atención oportuna. Referencia: Ministerio de Salud y Protección Social, Prevención del Suicidio (2026), https://www.minsalud.gov.co/salud/publica/salud-mental/Paginas/prevencion-suicidio.aspx.');

// Make the territorial slide explain the arrow, units, comparison groups, and national benchmarks.
setText(6, 'El territorio amplifica el riesgo', 'Tasas mayores en grupos con más exposición social', 'territorial headline');
setText(6, 'Las cifras muestran asociaciones, no prueban causalidad.', 'Cada flecha compara tasas por 100.000 entre grupos con exposición baja y alta. Es una asociación, no causalidad.', 'territorial explanation');
setText(6, 'Desempleo largo', 'Desempleo de larga duración', 'unemployment determinant');
const alcoholId = setText(6, 'Consumo de alcohol', 'Trastornos por consumo de alcohol', 'alcohol determinant');
for (const label of ['menor → mayor']) {
  const matches = records[6].elements.filter((item) => item.kind === 'textbox' && item.text === label);
  if (matches.length !== 3) throw new Error(`Expected three exposure labels; found ${matches.length}`);
  for (const element of matches) presentation.resolve(element.id).text = 'exposición menor → mayor';
}
setText(6, 'VAUPÉS', 'VAUPÉS · 2023', 'Vaupés card heading');
setText(6, 'muertes por 100.000\n(2023)', 'Muertes por 100.000\nNacional: 5,99', 'Vaupés mortality comparison');
setText(6, 'intentos por 100.000\n(2023)', 'Intentos por 100.000\nNacional: 78,3', 'Vaupés attempt comparison');
const oldNational = findElement(6, (item) => item.kind === 'textbox' && item.text === 'Colombia nacional: 5,99', 'old national mortality label');
presentation.resolve(oldNational.id).text = '';
const priorities = findElement(6, (item) => item.kind === 'textbox' && item.text === 'Prioridades territoriales:', 'territory list label');
presentation.resolve(priorities.id).text = 'Ambas tasas superan el promedio en:';
presentation.resolve(priorities.id).position = { left: 595.2, top: 196.8, width: 410, height: 33.6 };
presentation.resolve(alcoholId).position = { left: 72, top: 494.4, width: 410, height: 33.6 };
const sourceLine = findElement(6, (item) => item.kind === 'textbox' && item.text === 'Fuente: Minsalud, ASIS (2024) · Tasas EVV/SISPRO', 'territorial source line');
presentation.resolve(sourceLine.id).text = 'Fuentes: Minsalud, ASIS (2024); EVV/SISPRO (muertes); SIVIGILA/INS (intentos), 2023';
const oldResponse = findElement(6, (item) => item.kind === 'textbox' && item.text === 'Acceso a servicios\ny redes comunitarias', 'territorial response callout');
const responseHeading = presentation.resolve(oldResponse.id);
responseHeading.text = 'Respuesta territorial';
responseHeading.position = { left: 595.2, top: 646, width: 380, height: 36 };
const responseDetail = presentation.slides.getItem(6).shapes.add({
  name: 'Territorial response detail',
  geometry: 'textbox',
  position: { left: 595.2, top: 688, width: 380, height: 66 },
  fill: 'none',
  line: { style: 'solid', fill: 'none', width: 0 },
});
responseDetail.text = 'Ampliar el acceso a salud mental y redes comunitarias.';
responseDetail.text.style = { fontSize: '16pt', typeface: 'Heebo Light', color: '#DCD7E5' };
responseDetail.text.insets = 0;
presentation.slides.getItem(6).speakerNotes.append('\nLas flechas comparan la tasa de suicidio entre departamentos con menor y mayor nivel de exposición a cada determinante social. Son gradientes ecológicos descriptivos y no prueban causalidad. En Vaupés, 50,69 corresponde a muertes y 198,8 a intentos por 100.000 habitantes en 2023; 5,99 y 78,3 son las tasas nacionales respectivas. Referencia del informe: “Informe_Suicidio_Colombia.md”, sección 5, con datos del ASIS (2024), EVV/SISPRO y SIVIGILA/INS.');

// Add a practical, sourced slide before the conclusion.
const { slide: advice } = presentation.slides.insert({ after: 10 });
advice.background.fill = '#31136C';
function addShape(name, geometry, position, fill, line = { style: 'solid', fill: 'none', width: 0 }) {
  return advice.shapes.add({ name, geometry, position, fill, line });
}
function addText(name, text, position, style) {
  const shape = addShape(name, 'textbox', position, 'none');
  shape.text = text;
  shape.text.style = style;
  shape.text.insets = 0;
  return shape;
}
addText('Advice title', '¿Cómo apoyar a alguien que puede estar en riesgo?',
  { left: 72, top: 36.48, width: 1392, height: 63.36 },
  { fontSize: '34pt', typeface: 'Montserrat', color: '#F2F0F4', bold: true });
addText('Advice subtitle', 'Escucha, pregunta con respeto y acompaña a buscar ayuda.',
  { left: 74.88, top: 103.68, width: 1344, height: 36.48 },
  { fontSize: '14pt', typeface: 'Heebo Light', color: '#DCD7E5' });

const cards = [
  { n: '1', title: 'Escucha sin juzgar', body: 'Mantén la calma. Deja que hable y valida lo que siente, sin minimizarlo ni compararlo.' },
  { n: '2', title: 'Pregunta directamente', body: 'Con respeto, pregunta: “¿Has pensado en hacerte daño o en quitarte la vida?”' },
  { n: '3', title: 'Acompaña a buscar ayuda', body: 'Conéctala con un profesional o acompáñala a llamar a la Línea 106.' },
  { n: '4', title: 'Si hay peligro inmediato', body: 'No la dejes sola. Avisa a alguien de confianza y llama al 123. No prometas guardar el secreto.' },
];
const cardPositions = [
  { left: 72, top: 188, width: 684, height: 228 },
  { left: 780, top: 188, width: 684, height: 228 },
  { left: 72, top: 436, width: 684, height: 228 },
  { left: 780, top: 436, width: 684, height: 228 },
];
cards.forEach((card, i) => {
  const frame = cardPositions[i];
  const bg = addShape(`Advice card ${card.n}`, 'roundRect', frame, '#4A2C85');
  bg.borderRadius = 18;
  addText(`Advice number ${card.n}`, card.n,
    { left: frame.left + 28, top: frame.top + 22, width: 42, height: 36 },
    { fontSize: '22pt', typeface: 'Montserrat', color: '#C3A7EE', bold: true });
  addText(`Advice heading ${card.n}`, card.title,
    { left: frame.left + 80, top: frame.top + 24, width: frame.width - 112, height: 38 },
    { fontSize: '20pt', typeface: 'Montserrat', color: '#F2F0F4', bold: true });
  addText(`Advice copy ${card.n}`, card.body,
    { left: frame.left + 32, top: frame.top + 88, width: frame.width - 64, height: 116 },
    { fontSize: '17pt', typeface: 'Heebo Light', color: '#DCD7E5' });
});
addShape('Advice footer bar', 'rect', { left: 0, top: 837.12, width: 1536, height: 26.88 }, '#4A2C85');
addText('Advice footer source', 'Fuente: Minsalud, recomendaciones de primeros auxilios psicológicos para personas con riesgo suicida (2025).',
  { left: 52.8, top: 840.96, width: 1363.2, height: 15.36 },
  { fontSize: '8pt', typeface: 'Heebo Light', color: '#DCD7E5' });
addText('Advice page number', '12',
  { left: 1454.4, top: 837.12, width: 33.6, height: 19.2 },
  { fontSize: '9pt', typeface: 'Montserrat', color: '#F2F0F4', bold: true, alignment: 'right' });
advice.speakerNotes.append('Fuente: Ministerio de Salud y Protección Social, Tabla 7, recomendaciones para aplicar primeros auxilios psicológicos a personas con riesgo suicida, pp. 31–32 (2025): https://www.minsalud.gov.co/sites/rid/Lists/BibliotecaDigital/RIDE/VS/PP/orientaciones-tecnicas-fortalecimiento-pap-herramienta-salud-mental.pdf#page=32. Línea 106, apoyo en salud mental: https://minsalud.gov.co/salud/publica/salud-mental/Paginas/linea-106.aspx. Línea 123, emergencias: https://www1.funcionpublica.gov.co/preguntas-frecuentes/-/asset_publisher/sqxafjubsrEu/content/linea-unica-de-emergencias-nacional-123/28585938.');

// Renumber the former closing slide after inserting the advice page.
records = await inspectSlides();
const newConclusionNumber = findElement(12, (item) => item.kind === 'textbox' && item.text === '12', 'closing slide number');
presentation.resolve(newConclusionNumber.id).text = '13';

const finalInspect = await presentation.inspect({
  select: '$.slides[*]',
  include: ['id', 'index', 'elements.id', 'elements.kind', 'elements.name', 'elements.text', 'elements.position', 'notes.text'],
});
await fs.writeFile(`${draftDir}/improved-v2-inspection.json`, JSON.stringify(finalInspect.records, null, 2));
for (const [index, renderedSlide] of presentation.slides.items.entries()) {
  const png = await presentation.export({ slide: renderedSlide, format: 'png', scale: 1 });
  await fs.writeFile(`${draftDir}/v2-slide-${String(index + 1).padStart(2, '0')}.png`, new Uint8Array(await png.arrayBuffer()));
}
const montage = await presentation.export({ format: 'webp', montage: true, scale: 0.5 });
await fs.writeFile(`${draftDir}/v2-montage.webp`, new Uint8Array(await montage.arrayBuffer()));
const pptx = await PresentationFile.exportPptx(presentation);
await pptx.save(output);
console.log(`Prepared ${presentation.slides.items.length} slides in ${output}`);
