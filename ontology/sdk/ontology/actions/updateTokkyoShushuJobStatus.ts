import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { TokkyoShushuJob } from '../objects/TokkyoShushuJob.js';

export namespace updateTokkyoShushuJobStatus {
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
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<TokkyoShushuJob>;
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
   * Update tick count and status of a TokkyoShushuJob while preserving fullTextBytesHeld=0 and autoPublishAllowed=false.
   */
  export interface Params {
    readonly autoPublishAllowed?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly fullTextBytesHeld?: ActionParam.PrimitiveType<'integer'> | null;

    readonly gensenId?: ActionParam.PrimitiveType<'string'> | null;

    readonly grownAt?: ActionParam.PrimitiveType<'string'> | null;

    readonly grownFrom?: ActionParam.PrimitiveType<'string'> | null;

    readonly kankatsuCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<TokkyoShushuJob>;

    readonly queryCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly reviewStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly shushuStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly tickCount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Update tick count and status of a TokkyoShushuJob while preserving fullTextBytesHeld=0 and autoPublishAllowed=false.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateTokkyoShushuJobStatus.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateTokkyoShushuJobStatus.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Update tick count and status of a TokkyoShushuJob while preserving fullTextBytesHeld=0 and autoPublishAllowed=false.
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
 * @param {ActionParam.ObjectType<TokkyoShushuJob>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} [queryCode]
 * @param {ActionParam.PrimitiveType<"string">} [reviewStatus]
 * @param {ActionParam.PrimitiveType<"string">} [shushuStatus]
 * @param {ActionParam.PrimitiveType<"integer">} [tickCount]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface updateTokkyoShushuJobStatus extends ActionDefinition<updateTokkyoShushuJobStatus.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateTokkyoShushuJobStatus';
    description: 'Update tick count and status of a TokkyoShushuJob while preserving fullTextBytesHeld=0 and autoPublishAllowed=false.';
    displayName: 'Update Tokkyo Shushu Job Status';
    modifiedEntities: {
      TokkyoShushuJob: {
        created: false;
        modified: true;
      };
    };
    parameters: updateTokkyoShushuJobStatus.ParamsDefinition;
    rid: 'ri.action.update-tokkyo-shushu-job-status';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-tokkyo-shushu-job-status';

    signatures: updateTokkyoShushuJobStatus.Signatures;
  };
  apiName: 'updateTokkyoShushuJobStatus';
  type: 'action';
  unsanitizedApiName: 'update-tokkyo-shushu-job-status';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateTokkyoShushuJobStatus: updateTokkyoShushuJobStatus = {
  apiName: 'updateTokkyoShushuJobStatus',
  type: 'action',
  unsanitizedApiName: 'update-tokkyo-shushu-job-status',
  osdkMetadata: $osdkMetadata,
};
