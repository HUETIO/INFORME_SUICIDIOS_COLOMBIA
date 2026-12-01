import fs from 'node:fs/promises';
import { FileBlob, PresentationFile } from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-1169-0_26.1130.1169.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const input='ENTREGA_FINAL/02_Presentaciones/Conducta_suicida_Colombia_DASH.pptx';
const out='ARCHIVO_DE_TRABAJO/Borradores_Presentaciones/.presentation-draft';
await fs.mkdir(out,{recursive:true});
const p=await PresentationFile.importPptx(await FileBlob.load(input));
const rec=(await p.inspect({select:'$.slides[*]',include:['id','index','layout','elements.id','elements.name','elements.kind','elements.text','elements.position','elements.style','notes.text']})).records;
await fs.writeFile(`${out}/department-source-inspect.json`,JSON.stringify(rec,null,2));
for(const n of [3,9]){
 const slide=p.slides.getItem(n);
 const png=await p.export({slide,format:'png',scale:1});
 await fs.writeFile(`${out}/department-before-${n+1}.png`,new Uint8Array(await png.arrayBuffer()));
 const layout=await slide.export({format:'layout',detail:'full'});
 await fs.writeFile(`${out}/department-before-${n+1}-layout.json`,await layout.text());
}
console.log(JSON.stringify(rec.filter(x=>[3,9].includes(x.index)),null,2));
