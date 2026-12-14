import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace registerTokkyoKankatsu {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    coverageStatus: {
      displayName: 'CoverageStatus';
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
    meisho: {
      displayName: 'Meisho';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    officeName: {
      displayName: 'OfficeName';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    shutsuganCount: {
      displayName: 'ShutsuganCount';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    statutoryTermYears: {
      displayName: 'StatutoryTermYears';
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
   * Register a public patent jurisdiction catalog entry (release-clock observation only; G1 non-adjudicating).
   */
  export interface Params {
    readonly coverageStatus?: ActionParam.PrimitiveType<'string'> | null;

    readonly kankatsuCode?: ActionParam.PrimitiveType<'string'> | null;

    readonly meisho?: ActionParam.PrimitiveType<'string'> | null;

    readonly officeName?: ActionParam.PrimitiveType<'string'> | null;

    readonly shutsuganCount?: ActionParam.PrimitiveType<'integer'> | null;

    readonly statutoryTermYears?: ActionParam.PrimitiveType<'integer'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Register a public patent jurisdiction catalog entry (release-clock observation only; G1 non-adjudicating).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: registerTokkyoKankatsu.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<registerTokkyoKankatsu.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Register a public patent jurisdiction catalog entry (release-clock observation only; G1 non-adjudicating).
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [coverageStatus]
 * @param {ActionParam.PrimitiveType<"string">} [kankatsuCode]
 * @param {ActionParam.PrimitiveType<"string">} [meisho]
 * @param {ActionParam.PrimitiveType<"string">} [officeName]
 * @param {ActionParam.PrimitiveType<"integer">} [shutsuganCount]
 * @param {ActionParam.PrimitiveType<"integer">} [statutoryTermYears]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface registerTokkyoKankatsu extends ActionDefinition<registerTokkyoKankatsu.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'registerTokkyoKankatsu';
    description: 'Register a public patent jurisdiction catalog entry (release-clock observation only; G1 non-adjudicating).';
    displayName: 'Register Tokkyo Kankatsu';
    modifiedEntities: {
      TokkyoKankatsu: {
        created: true;
        modified: false;
      };
    };
    parameters: registerTokkyoKankatsu.ParamsDefinition;
    rid: 'ri.action.register-tokkyo-kankatsu';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'register-tokkyo-kankatsu';

    signatures: registerTokkyoKankatsu.Signatures;
  };
  apiName: 'registerTokkyoKankatsu';
  type: 'action';
  unsanitizedApiName: 'register-tokkyo-kankatsu';
  osdkMetadata: typeof $osdkMetadata;
}

export const registerTokkyoKankatsu: registerTokkyoKankatsu = {
  apiName: 'registerTokkyoKankatsu',
  type: 'action',
  unsanitizedApiName: 'register-tokkyo-kankatsu',
  osdkMetadata: $osdkMetadata,
};
