import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { TokkyoGensen } from './TokkyoGensen.js';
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

export namespace TokkyoKankatsu {
  export type PropertyKeys =
    'coverageStatus' | 'kankatsuCode' | 'meisho' | 'officeName' | 'shutsuganCount' | 'statutoryTermYears' | 'updatedAt';

  export interface Links {
    readonly gensenList: TokkyoGensen.ObjectSet;
    readonly shushuJobs: TokkyoShushuJob.ObjectSet;
    readonly shutsuganList: TokkyoShutsugan.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CoverageStatus'
     */
    readonly coverageStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'KankatsuCode'
     */
    readonly kankatsuCode: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'Meisho'
     */
    readonly meisho: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'OfficeName'
     */
    readonly officeName: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShutsuganCount'
     */
    readonly shutsuganCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'StatutoryTermYears'
     */
    readonly statutoryTermYears: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<TokkyoKankatsu, TokkyoKankatsu.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TokkyoKankatsu.Props = keyof TokkyoKankatsu.Props,
  > = $Osdk.Instance<TokkyoKankatsu, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TokkyoKankatsu.Props = keyof TokkyoKankatsu.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface TokkyoKankatsu extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'TokkyoKankatsu';
  primaryKeyApiName: 'kankatsuCode';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: TokkyoKankatsu.ObjectSet;
    props: TokkyoKankatsu.Props;
    linksType: TokkyoKankatsu.Links;
    strictProps: TokkyoKankatsu.StrictProps;
    requiredProps: 'kankatsuCode';
    apiName: 'TokkyoKankatsu';
    description: undefined;
    displayName: 'Tokkyo Kankatsu';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      gensenList: $ObjectMetadata.Link<TokkyoGensen, true>;
      shushuJobs: $ObjectMetadata.Link<TokkyoShushuJob, true>;
      shutsuganList: $ObjectMetadata.Link<TokkyoShutsugan, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'kankatsuCode';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CoverageStatus'
       */
      coverageStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KankatsuCode'
       */
      kankatsuCode: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Meisho'
       */
      meisho: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'OfficeName'
       */
      officeName: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShutsuganCount'
       */
      shutsuganCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'StatutoryTermYears'
       */
      statutoryTermYears: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.TokkyoKankatsu';
    status: 'ACTIVE';
    titleProperty: 'meisho';
    type: 'object';
    visibility: undefined;
  };
}

export const TokkyoKankatsu = {
  type: 'object',
  apiName: 'TokkyoKankatsu',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'kankatsuCode',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.TokkyoKankatsu',
  },
} satisfies TokkyoKankatsu & { internalDoNotUseMetadata: { rid: string } } as TokkyoKankatsu;
