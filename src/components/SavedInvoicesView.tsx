import React, { useState } from 'react';
import { Copy, FileText, Search, Trash2 } from 'lucide-react';
import { normalizeLegacyModelId, TEMPLATE_MODELS } from '../data/presets';
import { InvoiceDocument } from '../types/invoice';
import { calculateInvoiceTotals, formatIdNumber } from '../utils/formatters';

interface SavedInvoicesViewProps {
  savedList: InvoiceDocument[];
  onLoadDraft: (doc: InvoiceDocument) => void;
  onDuplicateDraft: (doc: InvoiceDocument) => void;
  onDeleteDraft: (id: string) => void;
  onGoToEditor: () => void;
}

export const SavedInvoicesView: React.FC<SavedInvoicesViewProps> = ({
  savedList,
  onLoadDraft,
  onDuplicateDraft,
  onDeleteDraft,
  onGoToEditor,
}) => {
  const [search, setSearch] = useState('');

  const filtered = savedList.filter((doc) => {
    const q = search.toLowerCase();
    return (
      doc.invoiceNumber.toLowerCase().includes(q) ||
      doc.clientCompany.toLowerCase().includes(q) ||
      doc.sellerName.toLowerCase().includes(q)
    );
  });

  const getModelMeta = (id: string) => {
    const norm = normalizeLegacyModelId(id);
    return TEMPLATE_MODELS.find((m) => m.id === norm);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
      <div className="bg-gradient-to-r from-rose-500 via-pink-600 to-purple-600 text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Riwayat Invoice Tersimpan</h1>
          <p className="text-sm text-rose-100 mt-1">
            Daftar faktur dan kwitansi yang tersimpan di peramban ini untuk dibuka atau diduplikat kembali.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor faktur atau klien..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white text-slate-900 border border-white/30 rounded-lg"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 bg-white border border-slate-200 rounded-xl text-center space-y-3">
          <FileText className="w-9 h-9 text-rose-500 mx-auto" />
          <div className="text-sm font-semibold text-slate-800">
            {savedList.length === 0
              ? 'Belum ada invoice tersimpan.'
              : 'Tidak ada invoice yang cocok dengan pencarian Anda.'}
          </div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Klik tombol &ldquo;Simpan Draft&rdquo; di ruang editor kapan saja untuk menyimpan salinan faktur atau kwitansi Anda.
          </p>
          <button
            type="button"
            onClick={onGoToEditor}
            className="mt-2 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-rose-500 to-pink-600 rounded-lg hover:from-rose-600 hover:to-pink-700 transition-colors"
          >
            Kembali ke Editor
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs font-semibold text-slate-600">
                <th className="px-4 py-3">No. Dokumen & Tanggal</th>
                <th className="px-4 py-3">Klien / Pembeli</th>
                <th className="px-4 py-3">Model Template</th>
                <th className="px-4 py-3 text-right">Total Nilai</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.map((item) => {
                const totals = calculateInvoiceTotals(item.items, item.taxRate, item.otherFee);
                const meta = getModelMeta(item.templateModel);
                return (
                  <tr key={item.id} className="hover:bg-rose-50/30 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="font-mono-tabular font-bold text-slate-900">
                        {item.invoiceNumber || '(Tanpa Nomor)'}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{item.invoiceDate}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">{item.clientCompany}</div>
                      <div className="text-xs text-slate-500 truncate max-w-[220px]">
                        Dari: {item.sellerName}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                      <span className="inline-flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: meta?.defaultAccent || '#1d4ed8' }}
                        />
                        {meta?.shortLabel || item.templateModel}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono-tabular font-bold text-emerald-700">
                      Rp {formatIdNumber(totals.totalDue)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLoadDraft(item)}
                          className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                        >
                          Buka
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateDraft(item)}
                          title="Duplikat"
                          className="p-1.5 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-md hover:bg-slate-100"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteDraft(item.id)}
                          title="Hapus"
                          className="p-1.5 text-slate-500 hover:text-red-600 border border-slate-200 rounded-md hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
