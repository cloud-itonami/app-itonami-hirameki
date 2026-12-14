import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordTokkyoKaihoTokei {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    biko: {
      displayName: 'Biko';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    bunyaMeisho: {
      displayName: 'BunyaMeisho';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    cpcSection: {
      displayName: 'CpcSection';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    cpcSubclass: {
      displayName: 'CpcSubclass';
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
    expiredShare: {
      displayName: 'ExpiredShare';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    expiringSoonShare: {
      displayName: 'ExpiringSoonShare';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    kijunYear: {
      displayName: 'KijunYear';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    namedHhiLowerBound: {
      displayName: 'NamedHhiLowerBound';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    openLicenseShare: {
      displayName: 'OpenLicenseShare';
      multiplicity: false;
      nullable: true;
      type: 'double';
    };
    routeKind: {
      displayName: 'RouteKind';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    sourcing: {
      displayName: 'Sourcing';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    tokeiId: {
      displayName: 'TokeiId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    tokkyoSuEst: {
      displayName: 'TokkyoSuEst';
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
   * Record a CPC subclass release-clock and assignee concentration lower-bound observation (G1 release map only).
   */
  export interface Params {
    readonly biko?: ActionParam.PrimitiveType<'string'> | null;

    readonly bunyaMeisho?: ActionParam.PrimitiveType<'string'> | null;

    readonly cpcSection?: ActionParam.PrimitiveType<'string'> | null;

    readonly cpcSubclass?: ActionParam.PrimitiveType<'string'> | null;

    readonly essentiality?: ActionParam.PrimitiveType<'double'> | null;

    readonly expiredShare?: ActionParam.PrimitiveType<'double'> | null;

    readonly expiringSoonShare?: ActionParam.PrimitiveType<'double'> | null;

    readonly kijunYear?: ActionParam.PrimitiveType<'integer'> | null;

    readonly namedHhiLowerBound?: ActionParam.PrimitiveType<'double'> | null;

    readonly openLicenseShare?: ActionParam.PrimitiveType<'double'> | null;

    readonly routeKind?: ActionParam.PrimitiveType<'string'> | null;

    readonly sourcing?: ActionParam.PrimitiveType<'string'> | null;

    readonly tokeiId?: ActionParam.PrimitiveType<'string'> | null;

    readonly tokkyoSuEst?: ActionParam.PrimitiveType<'integer'> | null;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Record a CPC subclass release-clock and assignee concentration lower-bound observation (G1 release map only).
     */
    applyAction<OP extends ApplyActionOptions>(
      args: recordTokkyoKaihoTokei.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordTokkyoKaihoTokei.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Record a CPC subclass release-clock and assignee concentration lower-bound observation (G1 release map only).
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [biko]
 * @param {ActionParam.PrimitiveType<"string">} [bunyaMeisho]
 * @param {ActionParam.PrimitiveType<"string">} [cpcSection]
 * @param {ActionParam.PrimitiveType<"string">} [cpcSubclass]
 * @param {ActionParam.PrimitiveType<"double">} [essentiality]
 * @param {ActionParam.PrimitiveType<"double">} [expiredShare]
 * @param {ActionParam.PrimitiveType<"double">} [expiringSoonShare]
 * @param {ActionParam.PrimitiveType<"integer">} [kijunYear]
 * @param {ActionParam.PrimitiveType<"double">} [namedHhiLowerBound]
 * @param {ActionParam.PrimitiveType<"double">} [openLicenseShare]
 * @param {ActionParam.PrimitiveType<"string">} [routeKind]
 * @param {ActionParam.PrimitiveType<"string">} [sourcing]
 * @param {ActionParam.PrimitiveType<"string">} [tokeiId]
 * @param {ActionParam.PrimitiveType<"integer">} [tokkyoSuEst]
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 */
export interface recordTokkyoKaihoTokei extends ActionDefinition<recordTokkyoKaihoTokei.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordTokkyoKaihoTokei';
    description: 'Record a CPC subclass release-clock and assignee concentration lower-bound observation (G1 release map only).';
    displayName: 'Record Tokkyo Kaiho Tokei';
    modifiedEntities: {
      TokkyoKaihoTokei: {
        created: true;
        modified: false;
      };
    };
    parameters: recordTokkyoKaihoTokei.ParamsDefinition;
    rid: 'ri.action.record-tokkyo-kaiho-tokei';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-tokkyo-kaiho-tokei';

    signatures: recordTokkyoKaihoTokei.Signatures;
  };
  apiName: 'recordTokkyoKaihoTokei';
  type: 'action';
  unsanitizedApiName: 'record-tokkyo-kaiho-tokei';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordTokkyoKaihoTokei: recordTokkyoKaihoTokei = {
  apiName: 'recordTokkyoKaihoTokei',
  type: 'action',
  unsanitizedApiName: 'record-tokkyo-kaiho-tokei',
  osdkMetadata: $osdkMetadata,
};
