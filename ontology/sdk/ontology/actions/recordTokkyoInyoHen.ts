import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordTokkyoInyoHen {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    gensenId: {
      displayName: 'GensenId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    inyoHenId: {
      displayName: 'InyoHenId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    kankeiKind: {
      displayName: 'KankeiKind';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    kansokuAt: {
      displayName: 'KansokuAt';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    motoShutsuganId: {
      displayName: 'MotoShutsuganId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    resolvedInCorpus: {
      displayName: 'ResolvedInCorpus';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    sakiShutsuganId: {
      displayName: 'SakiShutsuganId';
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
   * Record a directed public patent citation graph observation edge without validity or infringement assertions (G1).
   */
  export interface Params {
    readonly gensenId?: ActionParam.PrimitiveType<'string'> | null;

    readonly inyoHenId?: ActionParam.PrimitiveType<'string'> | null;

    readonly kankeiKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly kansokuAt?: ActionParam.PrimitiveType<'string'> | null;

    readonly motoShutsuganId?: ActionParam.PrimitiveType<'string'> | null;

    readonly resolvedInCorpus?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly sakiShutsuganId?: ActionParam.PrimitiveType<'string'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record a directed public patent citation graph observation edge without validity or infringement assertions (G1).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordTokkyoInyoHen.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordTokkyoInyoHen.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a directed public patent citation graph observation edge without validity or infringement assertions (G1).
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [gensenId]
 * @param {ActionParam.PrimitiveType<"string">} [inyoHenId]
 * @param {ActionParam.PrimitiveType<"string">} [kankeiKind]
 * @param {ActionParam.PrimitiveType<"string">} [kansokuAt]
 * @param {ActionParam.PrimitiveType<"string">} [motoShutsuganId]
 * @param {ActionParam.PrimitiveType<"boolean">} [resolvedInCorpus]
 * @param {ActionParam.PrimitiveType<"string">} [sakiShutsuganId]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface recordTokkyoInyoHen extends ActionDefinition<recordTokkyoInyoHen.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordTokkyoInyoHen';
    description: 'Record a directed public patent citation graph observation edge without validity or infringement assertions (G1).';
    displayName: 'Record Tokkyo Inyo Hen';
    modifiedEntities: {
      TokkyoInyoHen: {
        created: true;
        modified: false;
      };
    };
    parameters: recordTokkyoInyoHen.ParamsDefinition;
    rid: 'ri.action.record-tokkyo-inyo-hen';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-tokkyo-inyo-hen';

    signatures: recordTokkyoInyoHen.Signatures;
  };
  apiName: 'recordTokkyoInyoHen';
  type: 'action';
  unsanitizedApiName: 'record-tokkyo-inyo-hen';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordTokkyoInyoHen: recordTokkyoInyoHen = {
  apiName: 'recordTokkyoInyoHen',
  type: 'action',
  unsanitizedApiName: 'record-tokkyo-inyo-hen',
  osdkMetadata: $osdkMetadata,
};
