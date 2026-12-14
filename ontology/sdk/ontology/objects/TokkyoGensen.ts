import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { TokkyoKankatsu } from './TokkyoKankatsu.js';
import type { TokkyoShutsugan } from './TokkyoShutsugan.js';
import type { TokkyoShushuJob } from './TokkyoShushuJob.js';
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

export namespace TokkyoGensen {
  export type PropertyKeys =
    | 'allowedHost'
    | 'autoPublishAllowed'
    | 'distributionGate'
    | 'fullTextBytesHeld'
    | 'gensenId'
    | 'kankatsuCode'
    | 'licenseBasis'
    | 'licenseTier'
    | 'meisho'
    | 'officialUrl'
    | 'reviewStatus'
    | 'updatedAt';

  export interface Links {
    readonly kankatsu: $SingleLinkAccessor<TokkyoKankatsu>;
    readonly shushuJobs: TokkyoShushuJob.ObjectSet;
    readonly shutsuganList: TokkyoShutsugan.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AllowedHost'
     */
    readonly allowedHost: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'AutoPublishAllowed'
     */
    readonly autoPublishAllowed: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DistributionGate'
     */
    readonly distributionGate: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FullTextBytesHeld'
     */
    readonly fullTextBytesHeld: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GensenId'
     */
    readonly gensenId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'KankatsuCode'
     */
    readonly kankatsuCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LicenseBasis'
     */
    readonly licenseBasis: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LicenseTier'
     */
    readonly licenseTier: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Meisho'
     */
    readonly meisho: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OfficialUrl'
     */
    readonly officialUrl: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReviewStatus'
     */
    readonly reviewStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<TokkyoGensen, TokkyoGensen.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TokkyoGensen.Props = keyof TokkyoGensen.Props,
  > = $Osdk.Instance<TokkyoGensen, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TokkyoGensen.Props = keyof TokkyoGensen.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface TokkyoGensen extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'TokkyoGensen';
  primaryKeyApiName: 'gensenId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: TokkyoGensen.ObjectSet;
    props: TokkyoGensen.Props;
    linksType: TokkyoGensen.Links;
    strictProps: TokkyoGensen.StrictProps;
    requiredProps: 'gensenId';
    apiName: 'TokkyoGensen';
    description: undefined;
    displayName: 'Tokkyo Gensen';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      kankatsu: $ObjectMetadata.Link<TokkyoKankatsu, false>;
      shushuJobs: $ObjectMetadata.Link<TokkyoShushuJob, true>;
      shutsuganList: $ObjectMetadata.Link<TokkyoShutsugan, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'gensenId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AllowedHost'
       */
      allowedHost: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'AutoPublishAllowed'
       */
      autoPublishAllowed: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DistributionGate'
       */
      distributionGate: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FullTextBytesHeld'
       */
      fullTextBytesHeld: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GensenId'
       */
      gensenId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KankatsuCode'
       */
      kankatsuCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LicenseBasis'
       */
      licenseBasis: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LicenseTier'
       */
      licenseTier: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Meisho'
       */
      meisho: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OfficialUrl'
       */
      officialUrl: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReviewStatus'
       */
      reviewStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.TokkyoGensen';
    status: 'ACTIVE';
    titleProperty: 'meisho';
    type: 'object';
    visibility: undefined;
  };
}

export const TokkyoGensen = {
  type: 'object',
  apiName: 'TokkyoGensen',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'gensenId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.TokkyoGensen',
  },
} satisfies TokkyoGensen & { internalDoNotUseMetadata: { rid: string } } as TokkyoGensen;
