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

export namespace TokkyoInyoHen {
  export type PropertyKeys =
    | 'gensenId'
    | 'inyoHenId'
    | 'kankeiKind'
    | 'kansokuAt'
    | 'motoShutsuganId'
    | 'resolvedInCorpus'
    | 'sakiShutsuganId'
    | 'updatedAt';

  export interface Links {
    readonly motoShutsugan: $SingleLinkAccessor<TokkyoShutsugan>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'GensenId'
     */
    readonly gensenId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'InyoHenId'
     */
    readonly inyoHenId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'KankeiKind'
     */
    readonly kankeiKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'KansokuAt'
     */
    readonly kansokuAt: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'MotoShutsuganId'
     */
    readonly motoShutsuganId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ResolvedInCorpus'
     */
    readonly resolvedInCorpus: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SakiShutsuganId'
     */
    readonly sakiShutsuganId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'UpdatedAt'
     */
    readonly updatedAt: $PropType['timestamp'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<TokkyoInyoHen, TokkyoInyoHen.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TokkyoInyoHen.Props = keyof TokkyoInyoHen.Props,
  > = $Osdk.Instance<TokkyoInyoHen, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TokkyoInyoHen.Props = keyof TokkyoInyoHen.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface TokkyoInyoHen extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'TokkyoInyoHen';
  primaryKeyApiName: 'inyoHenId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: TokkyoInyoHen.ObjectSet;
    props: TokkyoInyoHen.Props;
    linksType: TokkyoInyoHen.Links;
    strictProps: TokkyoInyoHen.StrictProps;
    requiredProps: 'inyoHenId';
    apiName: 'TokkyoInyoHen';
    description: undefined;
    displayName: 'Tokkyo Inyo Hen';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {
      motoShutsugan: $ObjectMetadata.Link<TokkyoShutsugan, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'inyoHenId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'GensenId'
       */
      gensenId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'InyoHenId'
       */
      inyoHenId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KankeiKind'
       */
      kankeiKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'KansokuAt'
       */
      kansokuAt: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'MotoShutsuganId'
       */
      motoShutsuganId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ResolvedInCorpus'
       */
      resolvedInCorpus: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SakiShutsuganId'
       */
      sakiShutsuganId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'UpdatedAt'
       */
      updatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
    };
    rid: 'ri.TokkyoInyoHen';
    status: 'ACTIVE';
    titleProperty: 'kankeiKind';
    type: 'object';
    visibility: undefined;
  };
}

export const TokkyoInyoHen = {
  type: 'object',
  apiName: 'TokkyoInyoHen',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'inyoHenId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.TokkyoInyoHen',
  },
} satisfies TokkyoInyoHen & { internalDoNotUseMetadata: { rid: string } } as TokkyoInyoHen;
