import React, { useRef, useState } from 'react';
import {
  Copy,
  PackagePlus,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { normalizeLegacyModelId, TEMPLATE_MODELS } from '../data/presets';
import {
  EquipmentCatalogItem,
  InvoiceDocument,
  InvoiceLineItem,
  LogoPresetId,
  MeteraiOption,
  StampShape,
  TemplateCategory,
  TemplateModelId,
} from '../types/invoice';
import { createId, formatIdNumber, toTerbilangRupiah } from '../utils/formatters';
import { SignaturePad } from './SignaturePad';

type EditorTab = 'company' | 'client' | 'items' | 'finish';

interface InvoiceEditorProps {
  doc: InvoiceDocument;
  onChange: (updater: (prev: InvoiceDocument) => InvoiceDocument) => void;
  onSwitchModel: (modelId: TemplateModelId, loadSampleData: boolean) => void;
  catalogItems: EquipmentCatalogItem[];
  subtotal: number;
  taxDue: number;
  totalDue: number;
}

const ACCENT_SWATCHES = [
  { label: 'Merah Industri', value: '#dc2626' },
  { label: 'Biru Teknis', value: '#1d4ed8' },
  { label: 'Oranye Komersial', value: '#ea580c' },
  { label: 'Hijau Kwitansi', value: '#0f766e' },
  { label: 'Ungu Royal', value: '#7c3aed' },
  { label: 'Pink Magenta', value: '#db2777' },
  { label: 'Hitam Korporat', value: '#111827' },
];

export const InvoiceEditor: React.FC<InvoiceEditorProps> = ({
  doc,
  onChange,
  onSwitchModel,
  catalogItems,
  subtotal,
  taxDue,
  totalDue,
}) => {
  const [activeTab, setActiveTab] = useState<EditorTab>('company');
  const [modelFilter, setModelFilter] = useState<'all' | TemplateCategory>('all');
  const [showCatalogPicker, setShowCatalogPicker] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState('');
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const normalizedModel = normalizeLegacyModelId(doc.templateModel);
  const isBoxedOrUnboxed =
    normalizedModel === 'classic-boxed' || normalizedModel === 'unboxed-taxed';
  const isDualFaktur =
    normalizedModel === 'dual-faktur-blue' || normalizedModel === 'dual-faktur-red';
  const isCourier =
    normalizedModel === 'courier-persada' ||
    normalizedModel === 'courier-surya' ||
    normalizedModel === 'courier-centered';
  const isImport = normalizedModel === 'import-original';
  const isKwitansi =
    normalizedModel === 'kwitansi-klasik' || normalizedModel === 'kwitansi-paperline';

  const updateField = <K extends keyof InvoiceDocument>(key: K, value: InvoiceDocument[K]) => {
    onChange((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      [key]: value,
    }));
  };

  const updateItem = (itemId: string, patch: Partial<InvoiceLineItem>) => {
    onChange((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      items: prev.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)),
    }));
  };

  const addEmptyItem = () => {
    const newItem: InvoiceLineItem = {
      id: createId('item'),
      name: 'Peralatan / Mesin Baru',
      specs: 'Merk : \nModel / Tipe : \nSpesifikasi :',
      manufacturer: '',
      modelType: '',
      serialNumber: '',
      deliveryCondition: 'Ready Stock',
      qty: 1,
      unit: 'UNIT',
      unitPrice: 1000000,
      taxed: doc.taxRate > 0,
    };
    updateField('items', [...doc.items, newItem]);
  };

  const addCatalogItem = (preset: EquipmentCatalogItem) => {
    const newItem: InvoiceLineItem = {
      id: createId('item'),
      name: preset.name,
      specs: preset.specs,
      manufacturer: preset.manufacturer,
      modelType: preset.modelType,
      serialNumber: '',
      deliveryCondition: 'Ready Stock',
      qty: 1,
      unit: preset.unit,
      unitPrice: preset.defaultPrice,
      taxed: doc.taxRate > 0,
    };
    updateField('items', [...doc.items, newItem]);
    setShowCatalogPicker(false);
  };

  const duplicateItem = (item: InvoiceLineItem) => {
    const cloned: InvoiceLineItem = { ...item, id: createId('item') };
    updateField('items', [...doc.items, cloned]);
  };

  const removeItem = (itemId: string) => {
    if (doc.items.length <= 1) return;
    updateField(
      'items',
      doc.items.filter((i) => i.id !== itemId)
    );
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange((prev) => ({
          ...prev,
          updatedAt: new Date().toISOString(),
          logoPreset: 'custom',
          customLogoUrl: reader.result as string,
        }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const filteredCatalog = catalogItems.filter(
    (c) =>
      c.name.toLowerCase().includes(catalogSearch.toLowerCase()) ||
      c.category.toLowerCase().includes(catalogSearch.toLowerCase()) ||
      c.manufacturer.toLowerCase().includes(catalogSearch.toLowerCase())
  );

  const filteredModels =
    modelFilter === 'all'
      ? TEMPLATE_MODELS
      : TEMPLATE_MODELS.filter((m) => m.category === modelFilter);

  const inputClass =
    'w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors';
  const labelClass = 'block text-xs font-semibold text-slate-700 mb-1';

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Editor Segmented Navigation with colorful active tabs */}
      <div className="px-4 pt-4 pb-3 border-b border-slate-200 bg-gradient-to-r from-indigo-50/70 via-blue-50/70 to-emerald-50/70">
        <div className="grid grid-cols-4 gap-1 p-1 bg-white/80 border border-slate-200 rounded-lg">
          {[
            { id: 'company' as EditorTab, label: '1. Model', active: 'bg-blue-600 text-white' },
            { id: 'client' as EditorTab, label: '2. Klien', active: 'bg-indigo-600 text-white' },
            { id: 'items' as EditorTab, label: '3. Item', active: 'bg-emerald-600 text-white' },
            { id: 'finish' as EditorTab, label: '4. TTD', active: 'bg-amber-500 text-white' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-2 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? `${tab.active} shadow-xs`
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Editor Form Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {activeTab === 'company' && (
          <>
            {/* Template Selector (10 Models) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">
                  Pilih Model ({TEMPLATE_MODELS.length} Template PDF)
                </h2>
                <button
                  type="button"
                  onClick={() => onSwitchModel(normalizedModel, true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
                  title="Muat ulang contoh data asli dari PDF untuk model ini"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Muat Contoh PDF
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg">
                {[
                  { id: 'all' as const, label: 'Semua' },
                  { id: 'invoice' as const, label: 'Invoice' },
                  { id: 'faktur' as const, label: 'Faktur' },
                  { id: 'kwitansi' as const, label: 'Kwitansi' },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setModelFilter(cat.id)}
                    className={`py-1.5 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                      modelFilter === cat.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                {filteredModels.map((model) => {
                  const isActive = normalizedModel === model.id;
                  return (
                    <div
                      key={model.id}
                      onClick={() => onSwitchModel(model.id, false)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSwitchModel(model.id, false);
                        }
                      }}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        isActive
                          ? 'border-blue-600 bg-blue-50/60'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-xs shrink-0"
                            style={{ backgroundColor: model.defaultAccent }}
                            aria-hidden="true"
                          />
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {model.name}
                          </span>
                        </span>
                        <span className="text-[11px] font-semibold text-blue-700 whitespace-nowrap shrink-0">
                          {isActive ? 'Aktif' : 'Pilih'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{model.referenceSource}</p>
                      <p className="text-[11.5px] text-slate-600 mt-1 leading-snug">
                        {model.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Accent Color & Logo */}
            <section className="pt-4 border-t border-slate-200 space-y-4">
              <div>
                <span className={labelClass}>Warna Aksen Kop / Judul</span>
                <div className="flex items-center gap-2 mt-1.5">
                  {ACCENT_SWATCHES.map((swatch) => (
                    <button
                      key={swatch.value}
                      type="button"
                      onClick={() => updateField('accentColor', swatch.value)}
                      title={swatch.label}
                      className={`w-7 h-7 rounded-md border transition-transform ${
                        doc.accentColor === swatch.value
                          ? 'ring-2 ring-offset-2 ring-slate-900 scale-105'
                          : 'border-slate-300 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.value }}
                    />
                  ))}
                  <input
                    type="color"
                    value={doc.accentColor}
                    onChange={(e) => updateField('accentColor', e.target.value)}
                    className="w-8 h-7 p-0 border border-slate-200 rounded cursor-pointer"
                    aria-label="Pilih warna kustom"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-slate-700">Logo Perusahaan</span>
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Unggah Logo
                  </button>
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </div>

                <select
                  value={doc.logoPreset}
                  onChange={(e) => updateField('logoPreset', e.target.value as LogoPresetId)}
                  className={inputClass}
                >
                  <option value="none">Tanpa Logo</option>
                  <option value="red-hex-g">Logo Heksagon Merah (Ala Changdong)</option>
                  <option value="blue-shield">Logo Perisai Biru (Ala TB. Persada)</option>
                  <option value="sri-crest">Logo Lambang SRI Kuning-Hitam</option>
                  <option value="usp-blue">Logo Bulat USP Biru</option>
                  {doc.customLogoUrl && <option value="custom">Logo Unggahan Sendiri</option>}
                </select>
              </div>
            </section>

            {/* Seller Details */}
            <section className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Identitas Perusahaan Pengirim</h3>

              <div>
                <label className={labelClass}>Nama Perusahaan</label>
                <input
                  type="text"
                  value={doc.sellerName}
                  onChange={(e) => updateField('sellerName', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Tagline / Bidang Usaha (Opsional)</label>
                <input
                  type="text"
                  value={doc.sellerTagline}
                  onChange={(e) => updateField('sellerTagline', e.target.value)}
                  placeholder="Contoh: GEOSURVEYING INSTRUMENTS SOLUTION"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Alamat Perusahaan</label>
                <textarea
                  rows={2}
                  value={doc.sellerAddress}
                  onChange={(e) => updateField('sellerAddress', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Telepon / HP</label>
                  <input
                    type="text"
                    value={doc.sellerPhone}
                    onChange={(e) => updateField('sellerPhone', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Fax</label>
                  <input
                    type="text"
                    value={doc.sellerFax}
                    onChange={(e) => updateField('sellerFax', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'client' && (
          <>
            <section className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Nomor & Tanggal Dokumen</h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Judul Dokumen</label>
                  <input
                    type="text"
                    value={doc.documentTitle}
                    onChange={(e) => updateField('documentTitle', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Kota Penerbitan</label>
                  <input
                    type="text"
                    value={doc.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Nomor Invoice / Faktur</label>
                  <input
                    type="text"
                    value={doc.invoiceNumber}
                    onChange={(e) => updateField('invoiceNumber', e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Tanggal Dokumen</label>
                  <input
                    type="text"
                    value={doc.invoiceDate}
                    onChange={(e) => updateField('invoiceDate', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              {isBoxedOrUnboxed && (
                <div>
                  <label className={labelClass}>Customer ID</label>
                  <input
                    type="text"
                    value={doc.customerId}
                    onChange={(e) => updateField('customerId', e.target.value)}
                    className={inputClass}
                  />
                </div>
              )}

              {isDualFaktur && (
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className={labelClass}>No. Kontrak</label>
                    <input
                      type="text"
                      value={doc.contractNumber}
                      onChange={(e) => updateField('contractNumber', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Tgl. Kontrak</label>
                    <input
                      type="text"
                      value={doc.contractDate}
                      onChange={(e) => updateField('contractDate', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Pembayaran</label>
                    <input
                      type="text"
                      value={doc.paymentTermsLabel}
                      onChange={(e) => updateField('paymentTermsLabel', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {isCourier && (
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className={labelClass}>Tanggal P.O.</label>
                    <input
                      type="text"
                      value={doc.poDate}
                      onChange={(e) => updateField('poDate', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Nomor P.O.#</label>
                    <input
                      type="text"
                      value={doc.poNumber}
                      onChange={(e) => updateField('poNumber', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Jatuh Tempo</label>
                    <input
                      type="text"
                      value={doc.dueDate}
                      onChange={(e) => updateField('dueDate', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              )}

              {isImport && (
                <div className="space-y-3 pt-1">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Country of Origin</label>
                      <input
                        type="text"
                        value={doc.countryOfOrigin}
                        onChange={(e) => updateField('countryOfOrigin', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>No. PIB</label>
                      <input
                        type="text"
                        value={doc.pibNumber}
                        onChange={(e) => updateField('pibNumber', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={doc.showPriceInImportModel}
                      onChange={(e) => updateField('showPriceInImportModel', e.target.checked)}
                      className="rounded border-slate-300 text-blue-600"
                    />
                    Tampilkan kolom Qty & Harga pada tabel Faktur Original
                  </label>
                </div>
              )}

              {isKwitansi && (
                <div className="space-y-3 pt-1">
                  <div>
                    <label className={labelClass}>Untuk Pembayaran (Keterangan Kwitansi)</label>
                    <input
                      type="text"
                      value={doc.kwitansiPurposeOverride}
                      onChange={(e) => updateField('kwitansiPurposeOverride', e.target.value)}
                      placeholder="Kosongkan untuk otomatis dari daftar item"
                      className={inputClass}
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Client Details */}
            <section className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Data Klien / Pembeli</h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Label Tujuan</label>
                  <input
                    type="text"
                    value={doc.billToLabel}
                    onChange={(e) => updateField('billToLabel', e.target.value)}
                    placeholder="BILL TO : / KEPADA YTH"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Negara</label>
                  <input
                    type="text"
                    value={doc.clientCountry}
                    onChange={(e) => updateField('clientCountry', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Nama Perusahaan / Pembeli</label>
                <input
                  type="text"
                  value={doc.clientCompany}
                  onChange={(e) => updateField('clientCompany', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>UP / Penerima / Sub-label (Opsional)</label>
                <input
                  type="text"
                  value={doc.clientRecipient}
                  onChange={(e) => updateField('clientRecipient', e.target.value)}
                  placeholder="Contoh: (Sold To) atau Nama PIC"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Alamat Klien</label>
                <textarea
                  rows={3}
                  value={doc.clientAddress}
                  onChange={(e) => updateField('clientAddress', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Telepon Klien (Opsional)</label>
                <input
                  type="text"
                  value={doc.clientPhone}
                  onChange={(e) => updateField('clientPhone', e.target.value)}
                  className={inputClass}
                />
              </div>
            </section>

            {/* Ship To Section */}
            <section className="pt-4 border-t border-slate-200 space-y-3">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={doc.showShipTo}
                  onChange={(e) => updateField('showShipTo', e.target.checked)}
                  className="rounded border-slate-300 text-blue-600"
                />
                Sertakan Alamat Pengiriman (Ship To) — Model Oranye
              </label>

              {doc.showShipTo && (
                <div className="space-y-3 pl-2">
                  <div>
                    <label className={labelClass}>Nama Penerima Barang</label>
                    <input
                      type="text"
                      value={doc.shipToName}
                      onChange={(e) => updateField('shipToName', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Alamat Pengiriman</label>
                    <textarea
                      rows={2}
                      value={doc.shipToAddress}
                      onChange={(e) => updateField('shipToAddress', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === 'items' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Daftar Item ({doc.items.length})
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCatalogPicker((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0"
                >
                  <PackagePlus className="w-3.5 h-3.5" />
                  Katalog Alat
                </button>
                <button
                  type="button"
                  onClick={addEmptyItem}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah
                </button>
              </div>
            </div>

            {showCatalogPicker && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Pilih Mesin & Peralatan dari Katalog PDF
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCatalogPicker(false)}
                    className="text-xs text-slate-500 hover:text-slate-800"
                  >
                    Tutup
                  </button>
                </div>
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Cari Concrete Mixer, Stamper, Genset..."
                  className={inputClass}
                />
                <div className="max-h-52 overflow-y-auto divide-y divide-slate-200 border border-slate-200 rounded-md bg-white">
                  {filteredCatalog.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => addCatalogItem(preset)}
                      className="w-full text-left px-3 py-2 hover:bg-blue-50/70 transition-colors flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {preset.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {preset.category} · {preset.modelType}
                        </div>
                      </div>
                      <span className="text-xs font-mono-tabular font-semibold text-slate-800 shrink-0">
                        Rp {formatIdNumber(preset.defaultPrice)}
                      </span>
                    </button>
                  ))}
                  {filteredCatalog.length === 0 && (
                    <div className="p-3 text-xs text-slate-500 text-center">
                      Tidak ada mesin yang cocok.
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-4">
              {doc.items.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3.5 border border-slate-200 rounded-lg bg-slate-50/50 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">Item #{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => duplicateItem(item)}
                        title="Duplikat item"
                        className="p-1.5 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-200/60"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        disabled={doc.items.length <= 1}
                        title="Hapus item"
                        className="p-1.5 text-slate-500 hover:text-red-600 disabled:opacity-30 rounded hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Nama Barang / Mesin</label>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => updateItem(item.id, { name: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Spesifikasi Teknis (Multibaris)</label>
                    <textarea
                      rows={4}
                      value={item.specs}
                      onChange={(e) => updateItem(item.id, { specs: e.target.value })}
                      className={`${inputClass} font-mono text-xs`}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className={labelClass}>Qty</label>
                      <input
                        type="number"
                        min={0}
                        value={item.qty}
                        onChange={(e) =>
                          updateItem(item.id, { qty: Math.max(0, Number(e.target.value) || 0) })
                        }
                        className={`${inputClass} font-mono-tabular`}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Satuan</label>
                      <input
                        type="text"
                        value={item.unit}
                        onChange={(e) => updateItem(item.id, { unit: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Harga Satuan</label>
                      <input
                        type="number"
                        min={0}
                        step={50000}
                        value={item.unitPrice}
                        onChange={(e) =>
                          updateItem(item.id, {
                            unitPrice: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className={`${inputClass} font-mono-tabular`}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div>
                      <label className={labelClass}>Merk / Manufacturer</label>
                      <input
                        type="text"
                        value={item.manufacturer || ''}
                        onChange={(e) => updateItem(item.id, { manufacturer: e.target.value })}
                        placeholder="Komatsu / Sakai / Honda"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Model / Type</label>
                      <input
                        type="text"
                        value={item.modelType || ''}
                        onChange={(e) => updateItem(item.id, { modelType: e.target.value })}
                        placeholder="SV70D / GD405A-1"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={labelClass}>Serial Number</label>
                      <input
                        type="text"
                        value={item.serialNumber || ''}
                        onChange={(e) => updateItem(item.id, { serialNumber: e.target.value })}
                        placeholder="SV70D30214"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Syarat Penyelesaian</label>
                      <input
                        type="text"
                        value={item.deliveryCondition || ''}
                        onChange={(e) => updateItem(item.id, { deliveryCondition: e.target.value })}
                        placeholder="Lunas / Ready Stock"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.taxed}
                        onChange={(e) => updateItem(item.id, { taxed: e.target.checked })}
                        className="rounded border-slate-300 text-blue-600"
                      />
                      Kena PPN
                    </label>
                    <span className="font-mono-tabular font-bold text-slate-900">
                      Subtotal: Rp {formatIdNumber(item.qty * item.unitPrice)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'finish' && (
          <>
            <section className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Pajak, Mata Uang & Catatan</h3>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className={labelClass}>Awalan Harga</label>
                  <select
                    value={doc.currencyPrefix}
                    onChange={(e) => updateField('currencyPrefix', e.target.value)}
                    className={inputClass}
                  >
                    <option value="Rp. ">Rp. </option>
                    <option value="Rp ">Rp </option>
                    <option value="">Tanpa Awalan</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>PPN (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={doc.taxRate}
                    onChange={(e) => {
                      const nextRate = Math.max(0, Number(e.target.value) || 0);
                      onChange((prev) => ({
                        ...prev,
                        taxRate: nextRate,
                        items: prev.items.map((i) => ({
                          ...i,
                          taxed: nextRate > 0 ? true : i.taxed,
                        })),
                      }));
                    }}
                    className={`${inputClass} font-mono-tabular`}
                  />
                </div>
                <div>
                  <label className={labelClass}>Biaya Lain / Ongkir</label>
                  <input
                    type="number"
                    value={doc.otherFee}
                    onChange={(e) => updateField('otherFee', Number(e.target.value) || 0)}
                    className={`${inputClass} font-mono-tabular`}
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span className="font-mono-tabular">Rp {formatIdNumber(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>PPN ({doc.taxRate}%)</span>
                  <span className="font-mono-tabular">Rp {formatIdNumber(taxDue)}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 pt-1 border-t border-slate-200">
                  <span>Total Akhir</span>
                  <span className="font-mono-tabular">Rp {formatIdNumber(totalDue)}</span>
                </div>
                <div className="text-[11px] italic text-slate-600 pt-1">
                  Terbilang: {toTerbilangRupiah(totalDue)}
                </div>
              </div>

              <div>
                <label className={labelClass}>Judul Kotak Catatan / Syarat</label>
                <input
                  type="text"
                  value={doc.notesTitle}
                  onChange={(e) => updateField('notesTitle', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Isi Catatan</label>
                <textarea
                  rows={2}
                  value={doc.notesBody}
                  onChange={(e) => updateField('notesBody', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Syarat & Ketentuan / Terms (Model Oranye)</label>
                <textarea
                  rows={2}
                  value={doc.termsText}
                  onChange={(e) => updateField('termsText', e.target.value)}
                  className={inputClass}
                />
              </div>
            </section>

            <section className="pt-4 border-t border-slate-200 space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Tanda Tangan, Stempel & Meterai</h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Jabatan / Salam Penutup</label>
                  <input
                    type="text"
                    value={doc.signatoryTitle}
                    onChange={(e) => updateField('signatoryTitle', e.target.value)}
                    placeholder="Hormat Kami, / Sales Manager"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Nama Penandatangan</label>
                  <input
                    type="text"
                    value={doc.signatoryName}
                    onChange={(e) => updateField('signatoryName', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <SignaturePad
                value={doc.signatureDataUrl}
                onChange={(url) => updateField('signatureDataUrl', url)}
              />

              <div className="space-y-2.5 pt-2">
                <label className={labelClass}>Bentuk Stempel Perusahaan</label>
                <select
                  value={doc.stampShape}
                  onChange={(e) => updateField('stampShape', e.target.value as StampShape)}
                  className={inputClass}
                >
                  <option value="none">Tanpa Stempel</option>
                  <option value="rect-blue">Stempel Kotak Biru (Ala Surya Masa Mandiri)</option>
                  <option value="oval-blue">Stempel Oval Biru (Ala Changdong / USP)</option>
                  <option value="oval-purple">Stempel Oval Ungu (Ala SRI Surabaya)</option>
                  <option value="circle-red">Stempel Bulat Merah (LUNAS)</option>
                </select>

                {doc.stampShape !== 'none' && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={labelClass}>Teks Atas Stempel</label>
                      <input
                        type="text"
                        value={doc.stampTopText}
                        onChange={(e) => updateField('stampTopText', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Teks Bawah Stempel</label>
                      <input
                        type="text"
                        value={doc.stampBottomText}
                        onChange={(e) => updateField('stampBottomText', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className={labelClass}>Meterai Tempel</label>
                  <select
                    value={doc.meterai}
                    onChange={(e) => updateField('meterai', e.target.value as MeteraiOption)}
                    className={inputClass}
                  >
                    <option value="none">Tanpa Meterai</option>
                    <option value="10000">Meterai Rp 10.000</option>
                    <option value="6000">Meterai Rp 6.000</option>
                  </select>
                </div>
                {doc.meterai !== 'none' && (
                  <div>
                    <label className={labelClass}>Nomor Seri Meterai</label>
                    <input
                      type="text"
                      value={doc.meteraiSerial}
                      onChange={(e) => updateField('meteraiSerial', e.target.value)}
                      className={`${inputClass} font-mono-tabular`}
                    />
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
};
