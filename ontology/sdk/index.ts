export {
  enqueueTokkyoShushuJob,
  recordTokkyoInyoHen,
  recordTokkyoKaihoTokei,
  recordTokkyoKenshoReceipt,
  registerTokkyoGensen,
  registerTokkyoKankatsu,
  updateTokkyoGensenGate,
  updateTokkyoShushuJobStatus,
  upsertTokkyoShutsugan,
} from './ontology/actions.js';
export * as $Actions from './ontology/actions.js';
export {} from './ontology/agents.js';
export * as $Agents from './ontology/agents.js';
export {} from './ontology/interfaces.js';
export * as $Interfaces from './ontology/interfaces.js';
export {
  TokkyoGensen,
  TokkyoInyoHen,
  TokkyoKaihoTokei,
  TokkyoKankatsu,
  TokkyoKenshoReceipt,
  TokkyoShushuJob,
  TokkyoShutsugan,
} from './ontology/objects.js';
export * as $Objects from './ontology/objects.js';
export {} from './ontology/queries.js';
export * as $Queries from './ontology/queries.js';
export { $osdkMetadata } from './OntologyMetadata.js';
export { $branch, $ontologyRid } from './OntologyMetadata.js';
