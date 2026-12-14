import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { TokkyoShutsugan } from './TokkyoShutsugan.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace TokkyoKaihoTokei {
  export type PropertyKeys =
    | 'biko'
    | 'bunyaMeisho'
    | 'cpcSection'
    | 'cpcSubclass'
    | 'essentiality'
    | 'expiredShare'
    | 'expiringSoonShare'
    | 'kijunYear'
    | 'namedHhiLowerBound'
    | 'openLicenseShare'
    | 'routeKind'
    | 'sourcing'
    | 'tokeiId'
    | 'tokkyoSuEst'
    | 'updatedAt';

  export interface Links {
    readonly shutsuganList: TokkyoShutsugan.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'Biko'
     */
    readonly biko: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BunyaMeisho'
     */
    readonly bunyaMeisho: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CpcSection'
     */
    readonly cpcSection: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CpcSubclass'
     */
    readonly cpcSubclass: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Essentiality'
     */
    readonly essentiality: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExpiredShare'
     */
    readonly expiredShare: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExpiringSoonShare'
     */
    readonly expiringSoonShare: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'KijunYear'
     */
    readonly kijunYear: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'NamedHhiLowerBound'
     */
    readonly namedHhiLowerBound: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OpenLicenseShare'
     */
    readonly openLicenseShare: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RouteKind'
     */
    readonly routeKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Sourcing'
     */
    readonly sourcing: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TokeiId'
     */
    readonly tokeiId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'TokkyoSuEst'
     */
    readonly tokkyoSuEst: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<TokkyoKaihoTokei, TokkyoKaihoTokei.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TokkyoKaihoTokei.Props = keyof TokkyoKaihoTokei.Props,
  > = $Osdk.Instance<TokkyoKaihoTokei, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TokkyoKaihoTokei.Props = keyof TokkyoKaihoTokei.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface TokkyoKaihoTokei extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'TokkyoKaihoTokei';
  primaryKeyApiName: 'tokeiId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: TokkyoKaihoTokei.ObjectSet;
    props: TokkyoKaihoTokei.Props;
    linksType: TokkyoKaihoTokei.Links;
    strictProps: TokkyoKaihoTokei.StrictProps;
    requiredProps: 'tokeiId';
    apiName: 'TokkyoKaihoTokei';
    description: undefined;
    displayName: 'Tokkyo Kaiho Tokei';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      shutsuganList: $ObjectMetadata.Link<TokkyoShutsugan, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'tokeiId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'Biko'
       */
      biko: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BunyaMeisho'
       */
      bunyaMeisho: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CpcSection'
       */
      cpcSection: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CpcSubclass'
       */
      cpcSubclass: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Essentiality'
       */
      essentiality: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExpiredShare'
       */
      expiredShare: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExpiringSoonShare'
       */
      expiringSoonShare: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KijunYear'
       */
      kijunYear: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'NamedHhiLowerBound'
       */
      namedHhiLowerBound: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OpenLicenseShare'
       */
      openLicenseShare: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RouteKind'
       */
      routeKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Sourcing'
       */
      sourcing: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TokeiId'
       */
      tokeiId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TokkyoSuEst'
       */
      tokkyoSuEst: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.TokkyoKaihoTokei';
    status: 'ACTIVE';
    titleProperty: 'bunyaMeisho';
    type: 'object';
    visibility: undefined;
  };
}

export const TokkyoKaihoTokei = {
  type: 'object',
  apiName: 'TokkyoKaihoTokei',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'tokeiId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.TokkyoKaihoTokei',
  },
} satisfies TokkyoKaihoTokei & { internalDoNotUseMetadata: { rid: string } } as TokkyoKaihoTokei;
