import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerTokkyoGensen {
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
    gensenId: {
      displayName: 'GensenId';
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
   * Register a reviewed primary patent source (allowlist-only api.uspto.gov/ops.epo.org/patentscope.wipo.int; hard-blocks commercial vendors).
   */
  export interface Params {
    readonly allowedHost?: ActionParam.PrimitiveType<'string'> | null;

    readonly autoPublishAllowed?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly distributionGate?: ActionParam.PrimitiveType<'string'> | null;

    readonly fullTextBytesHeld?: ActionParam.PrimitiveType<'integer'> | null;

    readonly gensenId?: ActionParam.PrimitiveType<'string'> | null;

    readonly kankatsuCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly licenseBasis?: ActionParam.PrimitiveType<'string'> | null;

    readonly licenseTier?: ActionParam.PrimitiveType<'string'> | null;

    readonly meisho?: ActionParam.PrimitiveType<'string'> | null;

    readonly officialUrl?: ActionParam.PrimitiveType<'string'> | null;

    readonly reviewStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Register a reviewed primary patent source (allowlist-only api.uspto.gov/ops.epo.org/patentscope.wipo.int; hard-blocks commercial vendors).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: registerTokkyoGensen.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerTokkyoGensen.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Register a reviewed primary patent source (allowlist-only api.uspto.gov/ops.epo.org/patentscope.wipo.int; hard-blocks commercial vendors).
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [allowedHost]
 * @param {ActionParam.PrimitiveType<"boolean">} [autoPublishAllowed]
 * @param {ActionParam.PrimitiveType<"string">} [distributionGate]
 * @param {ActionParam.PrimitiveType<"integer">} [fullTextBytesHeld]
 * @param {ActionParam.PrimitiveType<"string">} [gensenId]
 * @param {ActionParam.PrimitiveType<"string">} [kankatsuCode]
 * @param {ActionParam.PrimitiveType<"string">} [licenseBasis]
 * @param {ActionParam.PrimitiveType<"string">} [licenseTier]
 * @param {ActionParam.PrimitiveType<"string">} [meisho]
 * @param {ActionParam.PrimitiveType<"string">} [officialUrl]
 * @param {ActionParam.PrimitiveType<"string">} [reviewStatus]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface registerTokkyoGensen extends ActionDefinition<registerTokkyoGensen.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerTokkyoGensen';
    description: 'Register a reviewed primary patent source (allowlist-only api.uspto.gov/ops.epo.org/patentscope.wipo.int; hard-blocks commercial vendors).';
    displayName: 'Register Tokkyo Gensen';
    modifiedEntities: {
      TokkyoGensen: {
        created: true;
        modified: false;
      };
    };
    parameters: registerTokkyoGensen.ParamsDefinition;
    rid: 'ri.action.register-tokkyo-gensen';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-tokkyo-gensen';

    signatures: registerTokkyoGensen.Signatures;
  };
  apiName: 'registerTokkyoGensen';
  type: 'action';
  unsanitizedApiName: 'register-tokkyo-gensen';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerTokkyoGensen: registerTokkyoGensen = {
  apiName: 'registerTokkyoGensen',
  type: 'action',
  unsanitizedApiName: 'register-tokkyo-gensen',
  osdkMetadata: $osdkMetadata,
};
