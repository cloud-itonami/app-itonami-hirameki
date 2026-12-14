import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { TokkyoKankatsu } from './TokkyoKankatsu.js';
import type { TokkyoGensen } from './TokkyoGensen.js';
import type { TokkyoInyoHen } from './TokkyoInyoHen.js';
import type { TokkyoKaihoTokei } from './TokkyoKaihoTokei.js';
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

export namespace TokkyoShutsugan {
  export type PropertyKeys =
    | 'bunyaCode'
    | 'daiMei'
    | 'essentiality'
    | 'fullTextBytesHeld'
    | 'fullTextCid'
    | 'fullTextSha256'
    | 'gensenId'
    | 'joutai'
    | 'kaihoYoteiYear'
    | 'kankatsuCode'
    | 'openLicenseKind'
    | 'reviewStatus'
    | 'shutsuganId'
    | 'shutsuganninOrg'
    | 'shutsuganYear'
    | 'sonzokuYears'
    | 'sourcing'
    | 'torokuYear'
    | 'updatedAt';

  export interface Links {
    readonly gensen: $SingleLinkAccessor<TokkyoGensen>;
    readonly kaihoTokei: $SingleLinkAccessor<TokkyoKaihoTokei>;
    readonly kankatsu: $SingleLinkAccessor<TokkyoKankatsu>;
    readonly outgoingInyo: TokkyoInyoHen.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'BunyaCode'
     */
    readonly bunyaCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DaiMei'
     */
    readonly daiMei: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Essentiality'
     */
    readonly essentiality: $PropType['double'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FullTextBytesHeld'
     */
    readonly fullTextBytesHeld: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FullTextCid'
     */
    readonly fullTextCid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FullTextSha256'
     */
    readonly fullTextSha256: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GensenId'
     */
    readonly gensenId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Joutai'
     */
    readonly joutai: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'KaihoYoteiYear'
     */
    readonly kaihoYoteiYear: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'KankatsuCode'
     */
    readonly kankatsuCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OpenLicenseKind'
     */
    readonly openLicenseKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReviewStatus'
     */
    readonly reviewStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShutsuganId'
     */
    readonly shutsuganId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ShutsuganninOrg'
     */
    readonly shutsuganninOrg: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShutsuganYear'
     */
    readonly shutsuganYear: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SonzokuYears'
     */
    readonly sonzokuYears: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Sourcing'
     */
    readonly sourcing: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TorokuYear'
     */
    readonly torokuYear: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<TokkyoShutsugan, TokkyoShutsugan.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TokkyoShutsugan.Props = keyof TokkyoShutsugan.Props,
  > = $Osdk.Instance<TokkyoShutsugan, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TokkyoShutsugan.Props = keyof TokkyoShutsugan.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface TokkyoShutsugan extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'TokkyoShutsugan';
  primaryKeyApiName: 'shutsuganId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: TokkyoShutsugan.ObjectSet;
    props: TokkyoShutsugan.Props;
    linksType: TokkyoShutsugan.Links;
    strictProps: TokkyoShutsugan.StrictProps;
    requiredProps: 'shutsuganId';
    apiName: 'TokkyoShutsugan';
    description: undefined;
    displayName: 'Tokkyo Shutsugan';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      gensen: $ObjectMetadata.Link<TokkyoGensen, false>;
      kaihoTokei: $ObjectMetadata.Link<TokkyoKaihoTokei, false>;
      kankatsu: $ObjectMetadata.Link<TokkyoKankatsu, false>;
      outgoingInyo: $ObjectMetadata.Link<TokkyoInyoHen, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'shutsuganId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'BunyaCode'
       */
      bunyaCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DaiMei'
       */
      daiMei: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Essentiality'
       */
      essentiality: $PropertyDef<'double', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FullTextBytesHeld'
       */
      fullTextBytesHeld: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FullTextCid'
       */
      fullTextCid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FullTextSha256'
       */
      fullTextSha256: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GensenId'
       */
      gensenId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Joutai'
       */
      joutai: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KaihoYoteiYear'
       */
      kaihoYoteiYear: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KankatsuCode'
       */
      kankatsuCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OpenLicenseKind'
       */
      openLicenseKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReviewStatus'
       */
      reviewStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShutsuganId'
       */
      shutsuganId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShutsuganninOrg'
       */
      shutsuganninOrg: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShutsuganYear'
       */
      shutsuganYear: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SonzokuYears'
       */
      sonzokuYears: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Sourcing'
       */
      sourcing: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TorokuYear'
       */
      torokuYear: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.TokkyoShutsugan';
    status: 'ACTIVE';
    titleProperty: 'daiMei';
    type: 'object';
    visibility: undefined;
  };
}

export const TokkyoShutsugan = {
  type: 'object',
  apiName: 'TokkyoShutsugan',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'shutsuganId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.TokkyoShutsugan',
  },
} satisfies TokkyoShutsugan & { internalDoNotUseMetadata: { rid: string } } as TokkyoShutsugan;
