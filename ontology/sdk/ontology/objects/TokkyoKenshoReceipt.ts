import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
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

export namespace TokkyoKenshoReceipt {
  export type PropertyKeys =
    | 'bytes'
    | 'cid'
    | 'fullTextBytesHeld'
    | 'receiptId'
    | 'reviewStatus'
    | 'sha256'
    | 'targetId'
    | 'targetKind'
    | 'verificationState'
    | 'verifiedAt'
    | 'yataverseEndpoint';

  export type Links = {};

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'Bytes'
     */
    readonly bytes: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Cid'
     */
    readonly cid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FullTextBytesHeld'
     */
    readonly fullTextBytesHeld: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ReceiptId'
     */
    readonly receiptId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ReviewStatus'
     */
    readonly reviewStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Sha256'
     */
    readonly sha256: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TargetId'
     */
    readonly targetId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'TargetKind'
     */
    readonly targetKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'VerificationState'
     */
    readonly verificationState: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'VerifiedAt'
     */
    readonly verifiedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'YataverseEndpoint'
     */
    readonly yataverseEndpoint: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<TokkyoKenshoReceipt, TokkyoKenshoReceipt.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TokkyoKenshoReceipt.Props = keyof TokkyoKenshoReceipt.Props,
  > = $Osdk.Instance<TokkyoKenshoReceipt, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof TokkyoKenshoReceipt.Props = keyof TokkyoKenshoReceipt.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface TokkyoKenshoReceipt extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'TokkyoKenshoReceipt';
  primaryKeyApiName: 'receiptId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: TokkyoKenshoReceipt.ObjectSet;
    props: TokkyoKenshoReceipt.Props;
    linksType: TokkyoKenshoReceipt.Links;
    strictProps: TokkyoKenshoReceipt.StrictProps;
    requiredProps: 'receiptId';
    apiName: 'TokkyoKenshoReceipt';
    description: undefined;
    displayName: 'Tokkyo Kensho Receipt';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {};
    pluralDisplayName: '';
    primaryKeyApiName: 'receiptId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'Bytes'
       */
      bytes: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Cid'
       */
      cid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FullTextBytesHeld'
       */
      fullTextBytesHeld: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReceiptId'
       */
      receiptId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ReviewStatus'
       */
      reviewStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Sha256'
       */
      sha256: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TargetId'
       */
      targetId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'TargetKind'
       */
      targetKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'VerificationState'
       */
      verificationState: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'VerifiedAt'
       */
      verifiedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'YataverseEndpoint'
       */
      yataverseEndpoint: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.TokkyoKenshoReceipt';
    status: 'ACTIVE';
    titleProperty: 'cid';
    type: 'object';
    visibility: undefined;
  };
}

export const TokkyoKenshoReceipt = {
  type: 'object',
  apiName: 'TokkyoKenshoReceipt',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'receiptId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.TokkyoKenshoReceipt',
  },
} satisfies TokkyoKenshoReceipt & { internalDoNotUseMetadata: { rid: string } } as TokkyoKenshoReceipt;
