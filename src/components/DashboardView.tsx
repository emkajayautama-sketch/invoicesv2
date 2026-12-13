import React from 'react';
import {
  ArrowRight,
  FilePlus2,
  FileText,
  FolderOpen,
  Layers,
  Package,
  Printer,
} from 'lucide-react';
import { normalizeLegacyModelId, TEMPLATE_MODELS } from '../data/presets';
import { InvoiceDocument, TemplateModelId } from '../types/invoice';
import { calculateInvoiceTotals, formatIdNumber } from '../utils/formatters';

interface DashboardViewProps {
  activeDoc: InvoiceDocument;
  savedList: InvoiceDocument[];
  catalogCount: number;
  onOpenEditor: () => void;
  onSelectModel: (modelId: TemplateModelId, loadSample: boolean) => void;
  onOpenGallery: () => void;
  onOpenCatalog: () => void;
  onOpenSaved: () => void;
  onLoadDraft: (doc: InvoiceDocument) => void;
  onPrintActive: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  activeDoc,
  savedList,
  catalogCount,
  onOpenEditor,
  onSelectModel,
  onOpenGallery,
  onOpenCatalog,
  onOpenSaved,
  onLoadDraft,
  onPrintActive,
}) => {
  const activeTotals = calculateInvoiceTotals(
    activeDoc.items,
    activeDoc.taxRate,
    activeDoc.otherFee
  );

  const totalSavedValue = savedList.reduce((acc, item) => {
    const t = calculateInvoiceTotals(item.items, item.taxRate, item.otherFee);
    return acc + t.totalDue;
  }, 0);

  const activeModelMeta = TEMPLATE_MODELS.find(
    (m) => m.id === normalizeLegacyModelId(activeDoc.templateModel)
  );

  const featuredModels = TEMPLATE_MODELS.filter((m) =>
    [
      'classic-boxed',
      'unboxed-taxed',
      'dual-faktur-blue',
      'dual-faktur-red',
      'courier-surya',
      'import-original',
      'kwitansi-klasik',
    ].includes(m.id)
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-7 space-y-7">
      {/* Colorful Hero Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 text-white rounded-2xl p-6 sm:p-7 shadow-sm flex flex-wrap items-center justify-between gap-6">
        <div className="max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-balance">
            Ringkasan Dokumen & Studio Faktur
          </h1>
          <p className="text-sm text-blue-50 mt-1.5 leading-relaxed">
            Kelola invoice penjualan, faktur alat berat, dokumen impor PIB, dan kwitansi bermeterai dengan 10 pilihan template PDF siap cetak.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onSelectModel('dual-faktur-blue', true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-indigo-950 bg-amber-300 rounded-lg hover:bg-amber-200 transition-colors whitespace-nowrap shrink-0"
          >
            <FilePlus2 className="w-4 h-4" />
            Buat Faktur Alat Berat
          </button>
          <button
            type="button"
            onClick={() => onSelectModel('kwitansi-klasik', true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-500 rounded-lg hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
          >
            <FilePlus2 className="w-4 h-4" />
            Buat Kwitansi
          </button>
          <button
            type="button"
            onClick={onOpenEditor}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-blue-700 bg-white rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0"
          >
            Buka Editor
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4-Column Vibrant Color-Coded KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-900">Dokumen Tersimpan</span>
            <span className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <FolderOpen className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-extrabold font-mono-tabular text-slate-900">
            {savedList.length}
          </div>
          <div className="mt-1 text-xs text-blue-800">
            {savedList.length > 0
              ? `Terakhir: ${savedList[0].invoiceNumber || 'Tanpa Nomor'}`
              : 'Belum ada arsip tersimpan'}
          </div>
        </div>

        <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-900">Akumulasi Nilai Arsip</span>
            <span className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-extrabold font-mono-tabular text-slate-900 truncate">
            Rp {formatIdNumber(savedList.length > 0 ? totalSavedValue : activeTotals.totalDue)}
          </div>
          <div className="mt-1 text-xs text-emerald-800">
            {savedList.length > 0
              ? `Dari ${savedList.length} dokumen tersimpan`
              : 'Nilai dari draft aktif saat ini'}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenGallery}
          className="bg-amber-50/70 border border-amber-200 rounded-xl p-5 text-left hover:bg-amber-50 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-900">Model Template PDF</span>
            <span className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-extrabold font-mono-tabular text-slate-900">
            {TEMPLATE_MODELS.length}
          </div>
          <div className="mt-1 text-xs text-amber-800 font-medium">
            4 Invoice · 4 Faktur · 2 Kwitansi
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenCatalog}
          className="bg-violet-50/70 border border-violet-200 rounded-xl p-5 text-left hover:bg-violet-50 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-violet-900">Katalog Mesin & Alat</span>
            <span className="w-8 h-8 rounded-lg bg-violet-600 text-white flex items-center justify-center">
              <Package className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3 text-2xl font-extrabold font-mono-tabular text-slate-900">
            {catalogCount}
          </div>
          <div className="mt-1 text-xs text-violet-800 font-medium">
            Kelola spesifikasi & harga unit
          </div>
        </button>
      </div>

      {/* Main Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Active Draft + Recent Saved Documents */}
        <div className="lg:col-span-7 space-y-6">
          {/* Active Draft Summary */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 bg-gradient-to-r from-indigo-50 via-blue-50 to-cyan-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-indigo-700">
                  Draft Aktif Saat Ini · {activeModelMeta?.shortLabel}
                </div>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">
                  {activeDoc.invoiceNumber || 'Tanpa Nomor'} — {activeDoc.clientCompany}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onPrintActive}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Printer className="w-3.5 h-3.5 text-indigo-600" />
                  Cetak
                </button>
                <button
                  type="button"
                  onClick={onOpenEditor}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-colors whitespace-nowrap shrink-0"
                >
                  Edit Dokumen
                </button>
              </div>
            </div>

            <div className="p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <div className="text-slate-500">Penerbit</div>
                <div className="font-semibold text-slate-900 mt-0.5 truncate">
                  {activeDoc.sellerName}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Tanggal</div>
                <div className="font-mono-tabular font-semibold text-slate-900 mt-0.5">
                  {activeDoc.invoiceDate}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Jumlah Baris</div>
                <div className="font-mono-tabular font-semibold text-slate-900 mt-0.5">
                  {activeDoc.items.length} item
                </div>
              </div>
              <div>
                <div className="text-slate-500">Total Tagihan</div>
                <div className="font-mono-tabular font-bold text-emerald-700 mt-0.5">
                  Rp {formatIdNumber(activeTotals.totalDue)}
                </div>
              </div>
            </div>
          </div>

          {/* Recent Saved List Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-slate-900">Riwayat Dokumen Terbaru</h2>
              <button
                type="button"
                onClick={onOpenSaved}
                className="text-xs font-semibold text-indigo-700 hover:text-indigo-800 whitespace-nowrap shrink-0"
              >
                Lihat Semua
              </button>
            </div>

            {savedList.length === 0 ? (
              <div className="p-8 text-center space-y-2.5">
                <p className="text-sm font-semibold text-slate-800">
                  Belum ada riwayat invoice tersimpan
                </p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Buka Editor dan klik &ldquo;Simpan Draft&rdquo; agar faktur atau kwitansi yang telah Anda buat tersimpan di daftar ini.
                </p>
                <button
                  type="button"
                  onClick={onOpenEditor}
                  className="mt-1 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-blue-600 rounded-lg hover:from-indigo-700 hover:to-blue-700 transition-colors"
                >
                  Buka Editor Sekarang
                </button>
              </div>
            ) : (
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs font-semibold text-slate-600">
                    <th className="px-5 py-2.5">No. Dokumen</th>
                    <th className="px-4 py-2.5">Klien</th>
                    <th className="px-4 py-2.5 text-right">Nilai</th>
                    <th className="px-5 py-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {savedList.slice(0, 5).map((item) => {
                    const t = calculateInvoiceTotals(item.items, item.taxRate, item.otherFee);
                    return (
                      <tr key={item.id} className="hover:bg-blue-50/40 transition-colors">
                        <td className="px-5 py-3">
                          <div className="font-mono-tabular font-semibold text-slate-900 text-xs">
                            {item.invoiceNumber || '(Tanpa Nomor)'}
                          </div>
                          <div className="text-[11px] text-slate-500">{item.invoiceDate}</div>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-slate-800 truncate max-w-[180px]">
                          {item.clientCompany}
                        </td>
                        <td className="px-4 py-3 text-right font-mono-tabular font-semibold text-emerald-700 text-xs">
                          Rp {formatIdNumber(t.totalDue)}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => onLoadDraft(item)}
                            className="text-xs font-semibold text-blue-700 hover:text-blue-800"
                          >
                            Buka
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right Column: Color-Coded Quick Access to PDF Models */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Pilih Cepat Model Template</h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Buka langsung format PDF dengan warna khasnya
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenGallery}
              className="text-xs font-semibold text-orange-700 hover:text-orange-800 whitespace-nowrap shrink-0"
            >
              Semua 10 Model
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {featuredModels.map((model) => (
              <div
                key={model.id}
                className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-3 h-8 rounded-sm shrink-0"
                    style={{ backgroundColor: model.defaultAccent }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">{model.name}</div>
                    <div className="text-[11px] text-slate-500 truncate mt-0.5">
                      {model.referenceSource}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectModel(model.id, true)}
                  className="px-3 py-1.5 text-xs font-semibold text-white rounded-lg transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                  style={{ backgroundColor: model.defaultAccent }}
                >
                  Pakai
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
