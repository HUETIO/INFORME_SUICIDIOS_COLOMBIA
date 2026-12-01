import fs from 'node:fs/promises';
import { FileBlob, PresentationFile } from 'file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-1169-0_26.1130.1169.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';

const path = 'presentaciones/Conducta_suicida_Colombia_presentacion_mejorada.pptx';
const presentation = await PresentationFile.importPptx(await FileBlob.load(path));
for (const index of [1, 6, 11]) {
  const slide = presentation.slides.getItem(index);
  const layout = await slide.export({ format: 'layout' });
  await fs.writeFile(`presentaciones/followup-slide-${index + 1}.json`, await layout.text());
}
const tree = await presentation.inspect({
  select: '$.slides[*]',
  include: ['id', 'index', 'elements.id', 'elements.kind', 'elements.name', 'elements.text', 'elements.position', 'elements.style', 'notes.text'],
});
await fs.writeFile('presentaciones/followup-inspection.json', JSON.stringify(tree.records, null, 2));
const montage = await presentation.export({ format: 'webp', montage: true, scale: 0.5 });
await fs.writeFile('presentaciones/followup-montage.webp', new Uint8Array(await montage.arrayBuffer()));
console.log(`Slides: ${presentation.slides.items.length}`);
