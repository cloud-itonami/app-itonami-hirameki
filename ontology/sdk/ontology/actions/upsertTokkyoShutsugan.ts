import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace upsertTokkyoShutsugan {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    bunyaCode: {
      displayName: 'BunyaCode';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    daiMei: {
      displayName: 'DaiMei';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    essentiality: {
      displayName: 'Essentiality';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    fullTextBytesHeld: {
      displayName: 'FullTextBytesHeld';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    fullTextCid: {
      displayName: 'FullTextCid';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    fullTextSha256: {
      displayName: 'FullTextSha256';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    gensenId: {
      displayName: 'GensenId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    joutai: {
      displayName: 'Joutai';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    kaihoYoteiYear: {
      displayName: 'KaihoYoteiYear';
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
    openLicenseKind: {
      displayName: 'OpenLicenseKind';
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
    shutsuganId: {
      displayName: 'ShutsuganId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    shutsuganninOrg: {
      displayName: 'ShutsuganninOrg';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    shutsuganYear: {
      displayName: 'ShutsuganYear';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    sonzokuYears: {
      displayName: 'SonzokuYears';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    sourcing: {
      displayName: 'Sourcing';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    torokuYear: {
      displayName: 'TorokuYear';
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
   * Record a public patent bibliographic observation with SHA-256/CIDv1 raw locator only (fullTextBytesHeld=0, org-only per G6, G1 release-clock only).
   */
  export interface Params {
    readonly bunyaCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly daiMei?: ActionParam.PrimitiveType<'string'> | null;

    readonly essentiality?: ActionParam.PrimitiveType<'double'> | null;

    readonly fullTextBytesHeld?: ActionParam.PrimitiveType<'integer'> | null;

    readonly fullTextCid?: ActionParam.PrimitiveType<'string'> | null;

    readonly fullTextSha256?: ActionParam.PrimitiveType<'string'> | null;

    readonly gensenId?: ActionParam.PrimitiveType<'string'> | null;

    readonly joutai?: ActionParam.PrimitiveType<'string'> | null;

    readonly kaihoYoteiYear?: ActionParam.PrimitiveType<'integer'> | null;

    readonly kankatsuCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly openLicenseKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly reviewStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly shutsuganId?: ActionParam.PrimitiveType<'string'> | null;

    readonly shutsuganninOrg?: ActionParam.PrimitiveType<'string'> | null;

    readonly shutsuganYear?: ActionParam.PrimitiveType<'integer'> | null;

    readonly sonzokuYears?: ActionParam.PrimitiveType<'integer'> | null;

    readonly sourcing?: ActionParam.PrimitiveType<'string'> | null;

    readonly torokuYear?: ActionParam.PrimitiveType<'integer'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record a public patent bibliographic observation with SHA-256/CIDv1 raw locator only (fullTextBytesHeld=0, org-only per G6, G1 release-clock only).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: upsertTokkyoShutsugan.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<upsertTokkyoShutsugan.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a public patent bibliographic observation with SHA-256/CIDv1 raw locator only (fullTextBytesHeld=0, org-only per G6, G1 release-clock only).
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [bunyaCode]
 * @param {ActionParam.PrimitiveType<"string">} [daiMei]
 * @param {ActionParam.PrimitiveType<"double">} [essentiality]
 * @param {ActionParam.PrimitiveType<"integer">} [fullTextBytesHeld]
 * @param {ActionParam.PrimitiveType<"string">} [fullTextCid]
 * @param {ActionParam.PrimitiveType<"string">} [fullTextSha256]
 * @param {ActionParam.PrimitiveType<"string">} [gensenId]
 * @param {ActionParam.PrimitiveType<"string">} [joutai]
 * @param {ActionParam.PrimitiveType<"integer">} [kaihoYoteiYear]
 * @param {ActionParam.PrimitiveType<"string">} [kankatsuCode]
 * @param {ActionParam.PrimitiveType<"string">} [openLicenseKind]
 * @param {ActionParam.PrimitiveType<"string">} [reviewStatus]
 * @param {ActionParam.PrimitiveType<"string">} [shutsuganId]
 * @param {ActionParam.PrimitiveType<"string">} [shutsuganninOrg]
 * @param {ActionParam.PrimitiveType<"integer">} [shutsuganYear]
 * @param {ActionParam.PrimitiveType<"integer">} [sonzokuYears]
 * @param {ActionParam.PrimitiveType<"string">} [sourcing]
 * @param {ActionParam.PrimitiveType<"integer">} [torokuYear]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface upsertTokkyoShutsugan extends ActionDefinition<upsertTokkyoShutsugan.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'upsertTokkyoShutsugan';
    description: 'Record a public patent bibliographic observation with SHA-256/CIDv1 raw locator only (fullTextBytesHeld=0, org-only per G6, G1 release-clock only).';
    displayName: 'Upsert Tokkyo Shutsugan';
    modifiedEntities: {
      TokkyoShutsugan: {
        created: true;
        modified: false;
      };
    };
    parameters: upsertTokkyoShutsugan.ParamsDefinition;
    rid: 'ri.action.upsert-tokkyo-shutsugan';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'upsert-tokkyo-shutsugan';

    signatures: upsertTokkyoShutsugan.Signatures;
  };
  apiName: 'upsertTokkyoShutsugan';
  type: 'action';
  unsanitizedApiName: 'upsert-tokkyo-shutsugan';
  osdkMetadata: typeof $osdkMetadata;
}

export const upsertTokkyoShutsugan: upsertTokkyoShutsugan = {
  apiName: 'upsertTokkyoShutsugan',
  type: 'action',
  unsanitizedApiName: 'upsert-tokkyo-shutsugan',
  osdkMetadata: $osdkMetadata,
};
