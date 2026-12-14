import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordTokkyoKenshoReceipt {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    bytes: {
      displayName: 'Bytes';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    cid: {
      displayName: 'Cid';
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
    receiptId: {
      displayName: 'ReceiptId';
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
    sha256: {
      displayName: 'Sha256';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    targetId: {
      displayName: 'TargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    targetKind: {
      displayName: 'TargetKind';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    verificationState: {
      displayName: 'VerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    verifiedAt: {
      displayName: 'VerifiedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    yataverseEndpoint: {
      displayName: 'YataverseEndpoint';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
  };

  /**
   * Record a verified SHA-256 -> CIDv1 raw sha2-256 verification receipt for a hirameki shard or snapshot/v2 artifact (fullTextBytesHeld=0).
   */
  export interface Params {
    readonly bytes?: ActionParam.PrimitiveType<'integer'> | null;

    readonly cid?: ActionParam.PrimitiveType<'string'> | null;

    readonly fullTextBytesHeld?: ActionParam.PrimitiveType<'integer'> | null;

    readonly receiptId?: ActionParam.PrimitiveType<'string'> | null;

    readonly reviewStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly sha256?: ActionParam.PrimitiveType<'string'> | null;

    readonly targetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly targetKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly verificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly verifiedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly yataverseEndpoint?: ActionParam.PrimitiveType<'string'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record a verified SHA-256 -> CIDv1 raw sha2-256 verification receipt for a hirameki shard or snapshot/v2 artifact (fullTextBytesHeld=0).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordTokkyoKenshoReceipt.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordTokkyoKenshoReceipt.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a verified SHA-256 -> CIDv1 raw sha2-256 verification receipt for a hirameki shard or snapshot/v2 artifact (fullTextBytesHeld=0).
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} [bytes]
 * @param {ActionParam.PrimitiveType<"string">} [cid]
 * @param {ActionParam.PrimitiveType<"integer">} [fullTextBytesHeld]
 * @param {ActionParam.PrimitiveType<"string">} [receiptId]
 * @param {ActionParam.PrimitiveType<"string">} [reviewStatus]
 * @param {ActionParam.PrimitiveType<"string">} [sha256]
 * @param {ActionParam.PrimitiveType<"string">} [targetId]
 * @param {ActionParam.PrimitiveType<"string">} [targetKind]
 * @param {ActionParam.PrimitiveType<"string">} [verificationState]
 * @param {ActionParam.PrimitiveType<"timestamp">} [verifiedAt]
 * @param {ActionParam.PrimitiveType<"string">} [yataverseEndpoint]
 */
export interface recordTokkyoKenshoReceipt extends ActionDefinition<recordTokkyoKenshoReceipt.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordTokkyoKenshoReceipt';
    description: 'Record a verified SHA-256 -> CIDv1 raw sha2-256 verification receipt for a hirameki shard or snapshot/v2 artifact (fullTextBytesHeld=0).';
    displayName: 'Record Tokkyo Kensho Receipt';
    modifiedEntities: {
      TokkyoKenshoReceipt: {
        created: true;
        modified: false;
      };
    };
    parameters: recordTokkyoKenshoReceipt.ParamsDefinition;
    rid: 'ri.action.record-tokkyo-kensho-receipt';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-tokkyo-kensho-receipt';

    signatures: recordTokkyoKenshoReceipt.Signatures;
  };
  apiName: 'recordTokkyoKenshoReceipt';
  type: 'action';
  unsanitizedApiName: 'record-tokkyo-kensho-receipt';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordTokkyoKenshoReceipt: recordTokkyoKenshoReceipt = {
  apiName: 'recordTokkyoKenshoReceipt',
  type: 'action',
  unsanitizedApiName: 'record-tokkyo-kensho-receipt',
  osdkMetadata: $osdkMetadata,
};
