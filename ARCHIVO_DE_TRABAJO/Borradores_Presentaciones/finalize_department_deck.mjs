import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { finalizePresentation } from 'file:///C:/Users/Local%20Account/.codex/plugins/cache/openai-primary-runtime/presentations/26.1130.11929/skills/presentations/container_tools/artifact_tool_utils.mjs';

const workspaceDir='C:/Users/Local Account/Desktop/Cascasio';
const draftDir=path.join(workspaceDir,'ARCHIVO_DE_TRABAJO/Borradores_Presentaciones/.presentation-draft');
const sourcePresentationPath=path.join(workspaceDir,'ENTREGA_FINAL/02_Presentaciones/Conducta_suicida_Colombia_DASH.pptx');
const candidatePath=path.join(draftDir,'Conducta_suicida_Colombia_DASH_departamentos.pptx');
const finalPath=path.join(draftDir,'Conducta_suicida_Colombia_DASH_departamentos_validado.pptx');
const pythonExecutable='C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1130-1169-0_26.1130.1169.0_x64__3k8sg7r9htsxt/dependencies/python/python.exe';
const skillDir='C:/Users/Local Account/.codex/plugins/cache/openai-primary-runtime/presentations/26.1130.11929/skills/presentations';

const result=await finalizePresentation({
  workspaceDir,candidatePath,finalPath,pythonExecutable,
  sourcePresentationPath,
  requestedSlideCount:13,
  fontPolicy:{
    basis:'reference',
    families:['Montserrat','Heebo','Heebo Light'],
    referencePath:sourcePresentationPath,
    referenceSha256:'33b0de6e73eb0d08d143f18398b80cd91c6990bc600f6b99462c262d5d0a841e',
  },
  integrityValidatorPath:path.join(skillDir,'container_tools/inspect_presentation_package_integrity.py'),
  layoutValidatorPath:path.join(skillDir,'container_tools/inspect_presentation_layout_geometry.py'),
  layoutArgs:['--expected-slide-size-emu','14630400,8229600','--cover-role','preserve','--validate-bullet-geometry'],
  verifyArtifactToolImport:true,
  receiptPath:path.join(workspaceDir,'ARCHIVO_DE_TRABAJO/Borradores_Presentaciones/department-deck-validation.json'),
});
console.log(JSON.stringify(result,null,2));
