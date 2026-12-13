export type TemplateModelId =
  | 'classic-boxed'
  | 'unboxed-taxed'
  | 'dual-faktur-blue'
  | 'dual-faktur-red'
  | 'courier-persada'
  | 'courier-surya'
  | 'courier-centered'
  | 'import-original'
  | 'kwitansi-klasik'
  | 'kwitansi-paperline';

export type TemplateCategory = 'invoice' | 'faktur' | 'kwitansi';

export type LogoPresetId =
  | 'none'
  | 'custom'
  | 'red-hex-g'
  | 'blue-shield'
  | 'sri-crest'
  | 'usp-blue';

export type StampShape = 'none' | 'rect-blue' | 'oval-blue' | 'oval-purple' | 'circle-red';

export type MeteraiOption = 'none' | '10000' | '6000';

export interface InvoiceLineItem {
  id: string;
  name: string;
  specs: string;
  manufacturer?: string;
  modelType?: string;
  serialNumber?: string;
  deliveryCondition?: string;
  qty: number;
  unit: string;
  unitPrice: number;
  taxed: boolean;
}

export interface InvoiceDocument {
  id: string;
  updatedAt: string;
  templateModel: TemplateModelId;
  accentColor: string;
  currencyPrefix: string;

  // Seller
  sellerName: string;
  sellerTagline: string;
  sellerAddress: string;
  sellerPhone: string;
  sellerFax: string;
  logoPreset: LogoPresetId;
  customLogoUrl: string;

  // Client
  billToLabel: string;
  clientCompany: string;
  clientRecipient: string;
  clientAddress: string;
  clientPhone: string;
  clientCountry: string;

  // Ship To (used in Courier models)
  showShipTo: boolean;
  shipToName: string;
  shipToAddress: string;

  // Document Metadata
  documentTitle: string;
  invoiceNumber: string;
  invoiceDate: string;
  city: string;
  customerId: string;
  contractNumber: string;
  contractDate: string;
  paymentTermsLabel: string;
  poDate: string;
  poNumber: string;
  dueDate: string;

  // Import / PIB fields (Model Import Original)
  countryOfOrigin: string;
  pibNumber: string;
  showPriceInImportModel: boolean;

  // Items
  items: InvoiceLineItem[];

  // Totals & Notes
  taxRate: number;
  otherFee: number;
  notesTitle: string;
  notesBody: string;
  termsText: string;

  // Kwitansi specific
  kwitansiPurposeOverride: string;
  kwitansiTheme: 'emerald' | 'slate';

  // Signature, Stamp & Meterai
  signatoryTitle: string;
  signatoryName: string;
  signatureDataUrl: string;
  stampShape: StampShape;
  stampTopText: string;
  stampBottomText: string;
  meterai: MeteraiOption;
  meteraiSerial: string;
}

export interface EquipmentCatalogItem {
  id: string;
  category: string;
  name: string;
  manufacturer: string;
  modelType: string;
  specs: string;
  defaultPrice: number;
  unit: string;
}

export interface TemplateModelMeta {
  id: TemplateModelId;
  category: TemplateCategory;
  name: string;
  shortLabel: string;
  referenceSource: string;
  description: string;
  defaultAccent: string;
}
