import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { TokkyoGensen } from '../objects/TokkyoGensen.js';

export namespace updateTokkyoGensenGate {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    allowedHost: {
      displayName: 'AllowedHost';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    autoPublishAllowed: {
      displayName: 'AutoPublishAllowed';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    distributionGate: {
      displayName: 'DistributionGate';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    fullTextBytesHeld: {
      displayName: 'FullTextBytesHeld';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    kankatsuCode: {
      displayName: 'KankatsuCode';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    licenseBasis: {
      displayName: 'LicenseBasis';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    licenseTier: {
      displayName: 'LicenseTier';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    meisho: {
      displayName: 'Meisho';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    objectToModifyParameter: {
      displayName: 'Modify object';
      multiplicity: false;
      nullable: false;
      type: ActionMetadata.DataType.Object<TokkyoGensen>;
    };
    officialUrl: {
      displayName: 'OfficialUrl';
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
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
  };

  /**
   * Update license tier, reviewStatus, and distribution gate on a TokkyoGensen (fail-closed if unreviewed or autoPublishAllowed=true).
   */
  export interface Params {
    readonly allowedHost?: ActionParam.PrimitiveType<'string'> | null;

    readonly autoPublishAllowed?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly distributionGate?: ActionParam.PrimitiveType<'string'> | null;

    readonly fullTextBytesHeld?: ActionParam.PrimitiveType<'integer'> | null;

    readonly kankatsuCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly licenseBasis?: ActionParam.PrimitiveType<'string'> | null;

    readonly licenseTier?: ActionParam.PrimitiveType<'string'> | null;

    readonly meisho?: ActionParam.PrimitiveType<'string'> | null;

    readonly objectToModifyParameter: ActionParam.ObjectType<TokkyoGensen>;

    readonly officialUrl?: ActionParam.PrimitiveType<'string'> | null;

    readonly reviewStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Update license tier, reviewStatus, and distribution gate on a TokkyoGensen (fail-closed if unreviewed or autoPublishAllowed=true).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: updateTokkyoGensenGate.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<updateTokkyoGensenGate.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Update license tier, reviewStatus, and distribution gate on a TokkyoGensen (fail-closed if unreviewed or autoPublishAllowed=true).
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [allowedHost]
 * @param {ActionParam.PrimitiveType<"boolean">} [autoPublishAllowed]
 * @param {ActionParam.PrimitiveType<"string">} [distributionGate]
 * @param {ActionParam.PrimitiveType<"integer">} [fullTextBytesHeld]
 * @param {ActionParam.PrimitiveType<"string">} [kankatsuCode]
 * @param {ActionParam.PrimitiveType<"string">} [licenseBasis]
 * @param {ActionParam.PrimitiveType<"string">} [licenseTier]
 * @param {ActionParam.PrimitiveType<"string">} [meisho]
 * @param {ActionParam.ObjectType<TokkyoGensen>} objectToModifyParameter
 * @param {ActionParam.PrimitiveType<"string">} [officialUrl]
 * @param {ActionParam.PrimitiveType<"string">} [reviewStatus]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface updateTokkyoGensenGate extends ActionDefinition<updateTokkyoGensenGate.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'updateTokkyoGensenGate';
    description: 'Update license tier, reviewStatus, and distribution gate on a TokkyoGensen (fail-closed if unreviewed or autoPublishAllowed=true).';
    displayName: 'Update Tokkyo Gensen Gate';
    modifiedEntities: {
      TokkyoGensen: {
        created: false;
        modified: true;
      };
    };
    parameters: updateTokkyoGensenGate.ParamsDefinition;
    rid: 'ri.action.update-tokkyo-gensen-gate';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'update-tokkyo-gensen-gate';

    signatures: updateTokkyoGensenGate.Signatures;
  };
  apiName: 'updateTokkyoGensenGate';
  type: 'action';
  unsanitizedApiName: 'update-tokkyo-gensen-gate';
  osdkMetadata: typeof $osdkMetadata;
}

export const updateTokkyoGensenGate: updateTokkyoGensenGate = {
  apiName: 'updateTokkyoGensenGate',
  type: 'action',
  unsanitizedApiName: 'update-tokkyo-gensen-gate',
  osdkMetadata: $osdkMetadata,
};
