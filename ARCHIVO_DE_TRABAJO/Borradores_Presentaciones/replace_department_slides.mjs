import fs from 'node:fs/promises';
import { FileBlob, PresentationFile } from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-1169-0_26.1130.1169.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const input='ENTREGA_FINAL/02_Presentaciones/Conducta_suicida_Colombia_DASH.pptx';
const draftDir='ARCHIVO_DE_TRABAJO/Borradores_Presentaciones/.presentation-draft';
const output=`${draftDir}/Conducta_suicida_Colombia_DASH_departamentos.pptx`;
await fs.mkdir(draftDir,{recursive:true});
const presentation=await PresentationFile.importPptx(await FileBlob.load(input));
const before=(await presentation.inspect({select:'$.slides[*]',include:['id','index','elements.id','elements.kind','elements.text','elements.position','notes.text']})).records;

const mortality=[
  ['Vaupés',50.69],['Amazonas',13.27],['Caldas',10.53],['Caquetá',10.09],
  ['Arauca',9.38],['Tolima',8.46],['Risaralda',8.36],['Nariño',8.24],
];
const attempts=[
  ['Vaupés',198.8],['Risaralda',133.3],['Caldas',124.0],['Quindío',92.7],
  ['Boyacá',92.3],['Guaviare',91.2],['Antioquia',86.5],['Amazonas',85.8],
];

function addShape(slide,name,geometry,position,fill,line={style:'solid',fill:'none',width:0}){
  return slide.shapes.add({name,geometry,position,fill,line});
}
function addText(slide,name,text,position,{font='Heebo',size='16pt',color='#DCD7E5',bold=false,align='left'}={}){
  const shape=addShape(slide,name,'textbox',position,'none');
  shape.text=text;
  shape.text.style={fontSize:size,typeface:font,color,bold,alignment:align};
  shape.text.insets=0;
  return shape;
}
function addBarChart(slide,{rows,maxValue,nationalValue,measure,decimals}){
  const labelX=76,labelW=260,plotX=365,plotW=800,valueX=1186,valueW=250;
  const headerY=171,rowTop=218,rowGap=65,barH=25;
  addText(slide,'Department chart column label','Departamento',{left:labelX,top:headerY,width:labelW,height:28},
    {font:'Montserrat',size:'13pt',color:'#C3A7EE',bold:true});
  addText(slide,'Department chart measure label',measure,{left:plotX,top:headerY,width:plotW,height:28},
    {font:'Montserrat',size:'13pt',color:'#C3A7EE',bold:true});
  rows.forEach(([dept,value],i)=>{
    const y=rowTop+i*rowGap;
    addText(slide,`Department ${i+1}`,dept,{left:labelX,top:y-5,width:labelW,height:36},
      {font:'Heebo',size:'17pt',color:'#F2F0F4',bold:i===0});
    addShape(slide,`Department ${i+1} bar track`,'roundRect',
      {left:plotX,top:y,width:plotW,height:barH},'#21183D');
    const w=Math.max(8,plotW*value/maxValue);
    addShape(slide,`Department ${i+1} rate bar`,'roundRect',
      {left:plotX,top:y,width:w,height:barH},i===0?'#C3A7EE':'#68409E');
    addText(slide,`Department ${i+1} rate`,value.toLocaleString('es-CO',{minimumFractionDigits:decimals,maximumFractionDigits:decimals}),
      {left:valueX,top:y-6,width:valueW,height:37},
      {font:'Montserrat',size:'16pt',color:i===0?'#C3A7EE':'#F2F0F4',bold:true,align:'right'});
    if(i<rows.length-1) addShape(slide,`Department ${i+1} separator`,'rect',
      {left:labelX,top:y+42,width:valueX+valueW-labelX,height:1},'#30264C');
  });
  const x=plotX+plotW*nationalValue/maxValue;
  addShape(slide,'National benchmark line','rect',{left:x-1,top:208,width:2,height:rowGap*8-8},'#F1B85B');
  addShape(slide,'National benchmark label background','roundRect',
    {left:plotX+4,top:760,width:255,height:42},'#3B2B55');
  addShape(slide,'National benchmark key','rect',{left:plotX+18,top:776,width:22,height:4},'#F1B85B');
  addText(slide,'National benchmark label',`Tasa nacional: ${nationalValue.toLocaleString('es-CO',{minimumFractionDigits:decimals,maximumFractionDigits:decimals})}`,
    {left:plotX+50,top:764,width:204,height:31},
    {font:'Heebo',size:'12pt',color:'#F2F0F4',bold:true});
  addText(slide,'Chart note','Tasa por 100.000 habitantes · 2023',
    {left:valueX-10,top:764,width:valueW+10,height:30},
    {font:'Heebo',size:'11pt',color:'#DCD7E5',align:'right'});
}
function rebuildSlide(index,{title,subtitle,measure,rows,maxValue,nationalValue,decimals,source,note}){
  const slide=presentation.slides.getItem(index);
  const record=before[index];
  // Remove all slide-owned content, including the prior chart and page furniture.
  for(const element of record.elements??[]) presentation.delete(element.id);
  addText(slide,'Slide title',title,{left:72,top:36.48,width:1392,height:63.36},
    {font:'Montserrat',size:'34pt',color:'#F2F0F4',bold:true});
  addText(slide,'Slide subtitle',subtitle,{left:74.88,top:103.68,width:1344,height:36.48},
    {font:'Heebo Light',size:'14pt',color:'#DCD7E5'});
  addBarChart(slide,{rows,maxValue,nationalValue,measure,decimals});
  addShape(slide,'Footer bar','rect',{left:0,top:837.12,width:1536,height:26.88},'#4A2C85');
  addText(slide,'Source footer',source,{left:52.8,top:840.96,width:1363.2,height:15.36},
    {font:'Heebo Light',size:'8pt',color:'#DCD7E5'});
  addText(slide,'Page number',String(index+1).padStart(2,'0'),
    {left:1454.4,top:837.12,width:33.6,height:19.2},
    {font:'Montserrat',size:'9pt',color:'#F2F0F4',bold:true,align:'right'});
  slide.speakerNotes.append(`\n${note}`);
}

rebuildSlide(3,{
  title:'Vaupés registra la mayor tasa de mortalidad',
  subtitle:'Departamentos con más muertes por suicidio en 2023 · tasas por 100.000 habitantes',
  measure:'Muertes por 100.000 habitantes',rows:mortality,maxValue:55,nationalValue:5.99,decimals:2,
  source:'Fuente: EVV/SISPRO · Minsalud, ASIS 2024 · tasas departamentales de 2023',
  note:'Las barras muestran las ocho tasas departamentales más altas de mortalidad por suicidio en 2023. Vaupés registró 50,69 muertes por 100.000 habitantes y Colombia 5,99. La comparación usa EVV/SISPRO y conserva la tasa nacional de esa misma fuente. Fuente: Ministerio de Salud y Protección Social, Análisis de situación de la salud mental con énfasis en determinantes sociales (ASIS, 2024), tabla 3 del informe “Informe_Suicidio_Colombia_ordenado.docx”.'
});
rebuildSlide(9,{
  title:'Vaupés también encabeza los intentos notificados',
  subtitle:'Departamentos con mayor incidencia de intentos en 2023 · tasas por 100.000 habitantes',
  measure:'Intentos analizados por 100.000 habitantes',rows:attempts,maxValue:210,nationalValue:78.3,decimals:1,
  source:'Fuente: SIVIGILA/INS · intentos analizados en 2023 · Minsalud, ASIS 2024',
  note:'Las barras muestran los ocho departamentos con tasas de intentos analizados más altas en 2023. Vaupés registró 198,8 intentos por 100.000 habitantes y Colombia 78,3. Son intentos notificados/analizados por vigilancia epidemiológica y no deben confundirse con mortalidad. Fuente: Ministerio de Salud y Protección Social, ASIS 2024; SIVIGILA/INS, datos 2023, según “Informe_Suicidio_Colombia_ordenado.docx”.'
});

const after=await presentation.inspect({select:'$.slides[*]',include:['id','index','elements.id','elements.kind','elements.name','elements.text','elements.position','notes.text']});
await fs.writeFile(`${draftDir}/department-after-inspect.json`,JSON.stringify(after.records,null,2));
for(const n of [3,9]){
  const slide=presentation.slides.getItem(n);
  const png=await presentation.export({slide,format:'png',scale:1});
  await fs.writeFile(`${draftDir}/department-after-${n+1}.png`,new Uint8Array(await png.arrayBuffer()));
  const layout=await slide.export({format:'layout',detail:'full'});
  await fs.writeFile(`${draftDir}/department-after-${n+1}-layout.json`,await layout.text());
}
for(const [i,slide] of presentation.slides.items.entries()){
  const png=await presentation.export({slide,format:'png',scale:1});
  await fs.writeFile(`${draftDir}/department-final-${String(i+1).padStart(2,'0')}.png`,new Uint8Array(await png.arrayBuffer()));
}
const montage=await presentation.export({format:'webp',montage:true,scale:0.5});
await fs.writeFile(`${draftDir}/department-final-montage.webp`,new Uint8Array(await montage.arrayBuffer()));
const pptx=await PresentationFile.exportPptx(presentation);
await pptx.save(output);
console.log(`Created ${presentation.slides.items.length} slide deck at ${output}`);
