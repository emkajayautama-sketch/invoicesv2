import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  createPresetInvoice,
  normalizeLegacyModelId,
  TEMPLATE_MODELS,
} from '../data/presets';
import { TemplateCategory, TemplateModelId } from '../types/invoice';
import { InvoicePreview } from './InvoicePreview';

interface GalleryViewProps {
  activeModel: TemplateModelId;
  onSelectModel: (modelId: TemplateModelId, loadSample: boolean) => void;
}

export const GalleryView: React.FC<GalleryViewProps> = ({
  activeModel,
  onSelectModel,
}) => {
  const [filter, setFilter] = useState<'all' | TemplateCategory>('all');
  const normalizedActive = normalizeLegacyModelId(activeModel);

  const visibleModels =
    filter === 'all'
      ? TEMPLATE_MODELS
      : TEMPLATE_MODELS.filter((m) => m.category === filter);

  const categoryColors: Record<TemplateCategory, string> = {
    invoice: 'text-orange-700',
    faktur: 'text-blue-700',
    kwitansi: 'text-teal-700',
  };

  const categoryLabels: Record<TemplateCategory, string> = {
    invoice: 'Invoice Komersial',
    faktur: 'Faktur Alat Berat / Impor',
    kwitansi: 'Kwitansi Resmi',
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
      {/* Colorful Header Banner */}
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Galeri {TEMPLATE_MODELS.length} Model Template Invoice, Faktur & Kwitansi
          </h1>
          <p className="text-sm text-amber-50 mt-1 max-w-2xl">
            Pilih gaya dokumen warna-warni sesuai kebutuhan Anda dari 6 file PDF referensi.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white/20 backdrop-blur-xs rounded-lg">
          {[
            { id: 'all' as const, label: `Semua (${TEMPLATE_MODELS.length})` },
            { id: 'invoice' as const, label: 'Invoice (4)' },
            { id: 'faktur' as const, label: 'Faktur (4)' },
            { id: 'kwitansi' as const, label: 'Kwitansi (2)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-white hover:bg-white/15'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {visibleModels.map((model) => {
          const sampleDoc = createPresetInvoice(model.id);
          const isCurrent = normalizedActive === model.id;

          return (
            <div
              key={model.id}
              className={`bg-white border rounded-xl overflow-hidden flex flex-col justify-between transition-colors ${
                isCurrent ? 'border-blue-600 ring-2 ring-blue-600/30' : 'border-slate-200'
              }`}
            >
              {/* Colored Top Strip matching model accent */}
              <div
                className="h-2 w-full"
                style={{ backgroundColor: model.defaultAccent }}
              />

              {/* Scaled Live Thumbnail */}
              <div className="h-[320px] bg-slate-100 border-b border-slate-200 overflow-hidden relative p-4 flex justify-center">
                <div
                  className="pointer-events-none select-none origin-top"
                  style={{ transform: 'scale(0.36)' }}
                >
                  <InvoicePreview doc={sampleDoc} zoom={1} />
                </div>
              </div>

              <div className="p-5 space-y-3">
                <div>
                  <div className="text-xs flex items-center gap-1.5">
                    <span className={`font-semibold ${categoryColors[model.category]}`}>
                      {categoryLabels[model.category]}
                    </span>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="text-slate-500 truncate">{model.referenceSource}</span>
                  </div>
                  <h2 className="text-base font-bold text-slate-900 mt-1">{model.name}</h2>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {model.description}
                  </p>
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectModel(model.id, true)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white rounded-lg transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                    style={{ backgroundColor: model.defaultAccent }}
                  >
                    Buka Contoh PDF
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectModel(model.id, false)}
                    className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                  >
                    Pakai Data Saya
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
