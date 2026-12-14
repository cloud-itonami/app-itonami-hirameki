import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace enqueueTokkyoShushuJob {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    autoPublishAllowed: {
      displayName: 'AutoPublishAllowed';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    fullTextBytesHeld: {
      displayName: 'FullTextBytesHeld';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    gensenId: {
      displayName: 'GensenId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    grownAt: {
      displayName: 'GrownAt';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    grownFrom: {
      displayName: 'GrownFrom';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    kankatsuCode: {
      displayName: 'KankatsuCode';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    queryCode: {
      displayName: 'QueryCode';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    reviewStatus: {
      displayName: 'ReviewStatus';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    shushuJobId: {
      displayName: 'ShushuJobId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    shushuStatus: {
      displayName: 'ShushuStatus';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    tickCount: {
      displayName: 'TickCount';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
  };

  /**
   * Enqueue a bounded citation-frontier observation job targeting reviewed primary patent sources (fullTextBytesHeld=0, autoPublishAllowed=false).
   */
  export interface Params {
    readonly autoPublishAllowed?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly fullTextBytesHeld?: ActionParam.PrimitiveType<'integer'> | null;

    readonly gensenId?: ActionParam.PrimitiveType<'string'> | null;

    readonly grownAt?: ActionParam.PrimitiveType<'string'> | null;

    readonly grownFrom?: ActionParam.PrimitiveType<'string'> | null;

    readonly kankatsuCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly queryCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly reviewStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly shushuJobId?: ActionParam.PrimitiveType<'string'> | null;

    readonly shushuStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly tickCount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Enqueue a bounded citation-frontier observation job targeting reviewed primary patent sources (fullTextBytesHeld=0, autoPublishAllowed=false).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: enqueueTokkyoShushuJob.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<enqueueTokkyoShushuJob.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Enqueue a bounded citation-frontier observation job targeting reviewed primary patent sources (fullTextBytesHeld=0, autoPublishAllowed=false).
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"boolean">} [autoPublishAllowed]
 * @param {ActionParam.PrimitiveType<"integer">} [fullTextBytesHeld]
 * @param {ActionParam.PrimitiveType<"string">} [gensenId]
 * @param {ActionParam.PrimitiveType<"string">} [grownAt]
 * @param {ActionParam.PrimitiveType<"string">} [grownFrom]
 * @param {ActionParam.PrimitiveType<"string">} [kankatsuCode]
 * @param {ActionParam.PrimitiveType<"string">} [queryCode]
 * @param {ActionParam.PrimitiveType<"string">} [reviewStatus]
 * @param {ActionParam.PrimitiveType<"string">} [shushuJobId]
 * @param {ActionParam.PrimitiveType<"string">} [shushuStatus]
 * @param {ActionParam.PrimitiveType<"integer">} [tickCount]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface enqueueTokkyoShushuJob extends ActionDefinition<enqueueTokkyoShushuJob.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'enqueueTokkyoShushuJob';
    description: 'Enqueue a bounded citation-frontier observation job targeting reviewed primary patent sources (fullTextBytesHeld=0, autoPublishAllowed=false).';
    displayName: 'Enqueue Tokkyo Shushu Job';
    modifiedEntities: {
      TokkyoShushuJob: {
        created: true;
        modified: false;
      };
    };
    parameters: enqueueTokkyoShushuJob.ParamsDefinition;
    rid: 'ri.action.enqueue-tokkyo-shushu-job';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'enqueue-tokkyo-shushu-job';

    signatures: enqueueTokkyoShushuJob.Signatures;
  };
  apiName: 'enqueueTokkyoShushuJob';
  type: 'action';
  unsanitizedApiName: 'enqueue-tokkyo-shushu-job';
  osdkMetadata: typeof $osdkMetadata;
}

export const enqueueTokkyoShushuJob: enqueueTokkyoShushuJob = {
  apiName: 'enqueueTokkyoShushuJob',
  type: 'action',
  unsanitizedApiName: 'enqueue-tokkyo-shushu-job',
  osdkMetadata: $osdkMetadata,
};
