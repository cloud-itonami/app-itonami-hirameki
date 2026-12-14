import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { TokkyoKankatsu } from './TokkyoKankatsu.js';
import type { TokkyoGensen } from './TokkyoGensen.js';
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

export namespace TokkyoShushuJob {
  export type PropertyKeys =
    | 'autoPublishAllowed'
    | 'fullTextBytesHeld'
    | 'gensenId'
    | 'grownAt'
    | 'grownFrom'
    | 'kankatsuCode'
    | 'queryCode'
    | 'reviewStatus'
    | 'shushuJobId'
    | 'shushuStatus'
    | 'tickCount'
    | 'updatedAt';

  export interface Links {
    readonly gensen: $SingleLinkAccessor<TokkyoGensen>;
    readonly kankatsu: $SingleLinkAccessor<TokkyoKankatsu>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AutoPublishAllowed'
     */
    readonly autoPublishAllowed: $PropType['boolean'] | undefined;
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
    readonly gensenId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GrownAt'
     */
    readonly grownAt: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GrownFrom'
     */
    readonly grownFrom: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'KankatsuCode'
     */
    readonly kankatsuCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'QueryCode'
     */
    readonly queryCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReviewStatus'
     */
    readonly reviewStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ShushuJobId'
     */
    readonly shushuJobId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ShushuStatus'
     */
    readonly shushuStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TickCount'
     */
    readonly tickCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<TokkyoShushuJob, TokkyoShushuJob.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TokkyoShushuJob.Props = keyof TokkyoShushuJob.Props,
  > = $Osdk.Instance<TokkyoShushuJob, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TokkyoShushuJob.Props = keyof TokkyoShushuJob.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface TokkyoShushuJob extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'TokkyoShushuJob';
  primaryKeyApiName: 'shushuJobId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: TokkyoShushuJob.ObjectSet;
    props: TokkyoShushuJob.Props;
    linksType: TokkyoShushuJob.Links;
    strictProps: TokkyoShushuJob.StrictProps;
    requiredProps: 'shushuJobId';
    apiName: 'TokkyoShushuJob';
    description: undefined;
    displayName: 'Tokkyo Shushu Job';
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
      kankatsu: $ObjectMetadata.Link<TokkyoKankatsu, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'shushuJobId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AutoPublishAllowed'
       */
      autoPublishAllowed: $PropertyDef<'boolean', 'nullable', 'single'>;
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
      gensenId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GrownAt'
       */
      grownAt: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GrownFrom'
       */
      grownFrom: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KankatsuCode'
       */
      kankatsuCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'QueryCode'
       */
      queryCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReviewStatus'
       */
      reviewStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShushuJobId'
       */
      shushuJobId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ShushuStatus'
       */
      shushuStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TickCount'
       */
      tickCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.TokkyoShushuJob';
    status: 'ACTIVE';
    titleProperty: 'queryCode';
    type: 'object';
    visibility: undefined;
  };
}

export const TokkyoShushuJob = {
  type: 'object',
  apiName: 'TokkyoShushuJob',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'shushuJobId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.TokkyoShushuJob',
  },
} satisfies TokkyoShushuJob & { internalDoNotUseMetadata: { rid: string } } as TokkyoShushuJob;
