import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  ChevronRight,
  Download,
  FileEdit,
  FilePlus2,
  FolderOpen,
  Layers,
  LayoutDashboard,
  Menu,
  Package,
  Printer,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CatalogView } from './components/CatalogView';
import { DashboardView } from './components/DashboardView';
import { GalleryView } from './components/GalleryView';
import { InvoiceEditor } from './components/InvoiceEditor';
import { InvoicePreview } from './components/InvoicePreview';
import { SavedInvoicesView } from './components/SavedInvoicesView';
import {
  createPresetInvoice,
  EQUIPMENT_CATALOG,
  normalizeLegacyModelId,
  TEMPLATE_MODELS,
} from './data/presets';
import {
  EquipmentCatalogItem,
  InvoiceDocument,
  TemplateModelId,
} from './types/invoice';
import {
  calculateInvoiceTotals,
  createId,
  formatIdNumber,
} from './utils/formatters';

type AppPage = 'dashboard' | 'editor' | 'gallery' | 'catalog' | 'saved';

const STORAGE_KEYS = {
  ACTIVE_DRAFT: 'fakturstudio_active_draft_v1',
  SAVED_LIST: 'fakturstudio_saved_list_v1',
  CUSTOM_CATALOG: 'fakturstudio_custom_catalog_v1',
};

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [zoom, setZoom] = useState<number>(0.82);
  const [toastMessage, setToastMessage] = useState<string>('');
  const importJsonRef = useRef<HTMLInputElement | null>(null);

  const [doc, setDoc] = useState<InvoiceDocument>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_DRAFT);
      if (raw) {
        const parsed = JSON.parse(raw) as InvoiceDocument;
        return {
          ...parsed,
          templateModel: normalizeLegacyModelId(parsed.templateModel),
        };
      }
    } catch {
      // Fallback
    }
    return createPresetInvoice('dual-faktur-blue');
  });

  const [savedList, setSavedList] = useState<InvoiceDocument[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SAVED_LIST);
      if (raw) {
        return JSON.parse(raw) as InvoiceDocument[];
      }
    } catch {
      // Fallback
    }
    return [];
  });

  const [customCatalog, setCustomCatalog] = useState<EquipmentCatalogItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_CATALOG);
      if (raw) {
        return JSON.parse(raw) as EquipmentCatalogItem[];
      }
    } catch {
      // Fallback
    }
    return [];
  });

  const fullCatalog = useMemo(
    () => [...customCatalog, ...EQUIPMENT_CATALOG],
    [customCatalog]
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_DRAFT, JSON.stringify(doc));
    } catch {
      // Ignore
    }
  }, [doc]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SAVED_LIST, JSON.stringify(savedList));
    } catch {
      // Ignore
    }
  }, [savedList]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_CATALOG, JSON.stringify(customCatalog));
    } catch {
      // Ignore
    }
  }, [customCatalog]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? '' : curr));
    }, 2600);
  };

  const totals = useMemo(
    () => calculateInvoiceTotals(doc.items, doc.taxRate, doc.otherFee),
    [doc.items, doc.taxRate, doc.otherFee]
  );

  const navigateTo = (page: AppPage) => {
    setActivePage(page);
    setMobileMenuOpen(false);
  };

  const handleSwitchModel = (modelId: TemplateModelId, loadSampleData: boolean) => {
    if (loadSampleData) {
      const fresh = createPresetInvoice(modelId);
      setDoc(fresh);
      showToast('Contoh data PDF berhasil dimuat.');
    } else {
      const meta = TEMPLATE_MODELS.find((m) => m.id === modelId);
      setDoc((prev) => ({
        ...prev,
        templateModel: modelId,
        accentColor: meta?.defaultAccent || prev.accentColor,
        documentTitle:
          modelId === 'import-original'
            ? 'FAKTUR ORIGINAL'
            : modelId === 'kwitansi-klasik' || modelId === 'kwitansi-paperline'
              ? 'KWITANSI'
              : modelId === 'dual-faktur-blue' || modelId === 'dual-faktur-red'
                ? 'FAKTUR INVOICE'
                : 'INVOICE',
        kwitansiTheme: modelId === 'kwitansi-paperline' ? 'slate' : 'emerald',
        updatedAt: new Date().toISOString(),
      }));
    }
    navigateTo('editor');
  };

  const handleSaveDraft = () => {
    const newEntry: InvoiceDocument = {
      ...doc,
      id: createId('inv'),
      updatedAt: new Date().toISOString(),
    };
    setSavedList((prev) => [newEntry, ...prev]);
    showToast(`Draft ${doc.invoiceNumber || 'baru'} disimpan.`);
  };

  const handleLoadDraft = (target: InvoiceDocument) => {
    setDoc({
      ...target,
      templateModel: normalizeLegacyModelId(target.templateModel),
      updatedAt: new Date().toISOString(),
    });
    navigateTo('editor');
    showToast(`Membuka ${target.invoiceNumber || 'draft'}.`);
  };

  const handleDuplicateDraft = (target: InvoiceDocument) => {
    const cloned: InvoiceDocument = {
      ...target,
      id: createId('inv'),
      invoiceNumber: target.invoiceNumber ? `${target.invoiceNumber}-COPY` : 'COPY',
      updatedAt: new Date().toISOString(),
    };
    setSavedList((prev) => [cloned, ...prev]);
    showToast('Draft berhasil diduplikat.');
  };

  const handleDeleteDraft = (id: string) => {
    setSavedList((prev) => prev.filter((item) => item.id !== id));
    showToast('Draft dihapus.');
  };

  const handleAddCatalogToInvoice = (item: EquipmentCatalogItem) => {
    setDoc((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      items: [
        ...prev.items,
        {
          id: createId('item'),
          name: item.name,
          specs: item.specs,
          manufacturer: item.manufacturer,
          modelType: item.modelType,
          serialNumber: '',
          deliveryCondition: 'Ready Stock',
          qty: 1,
          unit: item.unit,
          unitPrice: item.defaultPrice,
          taxed: prev.taxRate > 0,
        },
      ],
    }));
    navigateTo('editor');
    showToast(`${item.name} ditambahkan ke invoice.`);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `faktur-${(doc.invoiceNumber || 'draft').replace(/[^a-zA-Z0-9-_]/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as InvoiceDocument;
        if (parsed && Array.isArray(parsed.items)) {
          setDoc({
            ...parsed,
            templateModel: normalizeLegacyModelId(parsed.templateModel),
          });
          navigateTo('editor');
          showToast('File JSON invoice berhasil dimuat.');
        }
      } catch {
        showToast('Format file JSON tidak valid.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePrintPdf = () => {
    if (activePage !== 'editor') {
      setActivePage('editor');
      window.setTimeout(() => window.print(), 140);
    } else {
      window.print();
    }
  };

  const activeModelMeta = TEMPLATE_MODELS.find(
    (m) => m.id === normalizeLegacyModelId(doc.templateModel)
  );

  const pageLabels: Record<AppPage, string> = {
    dashboard: 'Dashboard',
    editor: 'Editor Dokumen',
    gallery: 'Galeri Template',
    catalog: 'Katalog Mesin',
    saved: 'Riwayat Tersimpan',
  };

  const navPrimary = [
    {
      id: 'dashboard' as AppPage,
      label: 'Dashboard',
      icon: LayoutDashboard,
      iconColor: 'text-sky-400',
      activeBg: 'bg-gradient-to-r from-blue-600 to-indigo-600',
    },
    {
      id: 'editor' as AppPage,
      label: 'Editor Dokumen',
      icon: FileEdit,
      iconColor: 'text-emerald-400',
      activeBg: 'bg-gradient-to-r from-emerald-600 to-teal-600',
    },
  ];

  const navLibrary = [
    {
      id: 'gallery' as AppPage,
      label: 'Galeri Template',
      icon: Layers,
      count: TEMPLATE_MODELS.length,
      iconColor: 'text-amber-400',
      activeBg: 'bg-gradient-to-r from-amber-500 to-orange-600',
    },
    {
      id: 'catalog' as AppPage,
      label: 'Katalog Mesin',
      icon: Package,
      count: fullCatalog.length,
      iconColor: 'text-violet-400',
      activeBg: 'bg-gradient-to-r from-violet-600 to-purple-600',
    },
    {
      id: 'saved' as AppPage,
      label: 'Riwayat Tersimpan',
      icon: FolderOpen,
      count: savedList.length,
      iconColor: 'text-rose-400',
      activeBg: 'bg-gradient-to-r from-rose-500 to-pink-600',
    },
  ];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-slate-100">
      <div>
        {/* Brand Header */}
        <div className="h-14 px-5 flex items-center justify-between border-b border-white/10">
          <button
            type="button"
            onClick={() => navigateTo('dashboard')}
            className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            FakturStudio
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 text-slate-300 hover:text-white rounded-md"
            aria-label="Tutup menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="p-4 space-y-6">
          <div className="space-y-1.5">
            <div className="px-3 pb-1 text-[11px] font-semibold text-indigo-300/80 tracking-wide">
              Menu Utama
            </div>
            {navPrimary.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? `${item.activeBg} text-white font-semibold shadow-sm`
                      : 'text-slate-300 hover:bg-white/10 hover:text-white font-medium'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : item.iconColor}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-1.5">
            <div className="px-3 pb-1 text-[11px] font-semibold text-indigo-300/80 tracking-wide">
              Template & Arsip
            </div>
            {navLibrary.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? `${item.activeBg} text-white font-semibold shadow-sm`
                      : 'text-slate-300 hover:bg-white/10 hover:text-white font-medium'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${active ? 'text-white' : item.iconColor}`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span
                    className={`text-xs font-mono-tabular ${
                      active ? 'text-white/90' : 'text-slate-400'
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sidebar Footer CTA */}
      <div className="p-4 border-t border-white/10 space-y-3">
        <button
          type="button"
          onClick={() => navigateTo('gallery')}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-300 to-orange-400 rounded-lg hover:from-amber-200 hover:to-orange-300 transition-colors whitespace-nowrap shrink-0"
        >
          <FilePlus2 className="w-4 h-4" />
          Buat Dokumen Baru
        </button>
        <p className="text-[11px] text-indigo-200/70 text-center">
          Perubahan tersimpan otomatis
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-100 text-slate-900">
      {/* Desktop Left Sidebar */}
      <aside className="no-print hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="no-print lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Right Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Contextual Top Header */}
        <header className="no-print sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm min-w-0">
              <button
                type="button"
                onClick={() => navigateTo('dashboard')}
                className="text-indigo-600 font-semibold hover:text-indigo-800 transition-colors whitespace-nowrap shrink-0"
              >
                FakturStudio
              </button>
              <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="font-semibold text-slate-900 whitespace-nowrap shrink-0">
                {pageLabels[activePage]}
              </span>
              {activePage === 'editor' && activeModelMeta && (
                <>
                  <ChevronRight className="hidden sm:block w-4 h-4 text-slate-400 shrink-0" />
                  <span className="hidden sm:inline text-slate-500 truncate max-w-[260px]">
                    {activeModelMeta.shortLabel}
                  </span>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activePage === 'editor' && (
              <button
                type="button"
                onClick={handleSaveDraft}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0"
              >
                <BookmarkPlus className="w-4 h-4" />
                Simpan Draft
              </button>
            )}
            <button
              type="button"
              onClick={handlePrintPdf}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" />
              Cetak / Simpan PDF
            </button>
          </div>
        </header>

        {/* Page Viewport */}
        {activePage === 'dashboard' && (
          <main className="flex-1 no-print">
            <DashboardView
              activeDoc={doc}
              savedList={savedList}
              catalogCount={fullCatalog.length}
              onOpenEditor={() => navigateTo('editor')}
              onSelectModel={handleSwitchModel}
              onOpenGallery={() => navigateTo('gallery')}
              onOpenCatalog={() => navigateTo('catalog')}
              onOpenSaved={() => navigateTo('saved')}
              onLoadDraft={handleLoadDraft}
              onPrintActive={handlePrintPdf}
            />
          </main>
        )}

        {activePage === 'editor' && (
          <main className="flex-1 flex flex-col xl:flex-row min-h-0">
            <div className="no-print w-full xl:w-[430px] shrink-0 xl:h-[calc(100vh-56px)] xl:sticky xl:top-14">
              <InvoiceEditor
                doc={doc}
                onChange={setDoc}
                onSwitchModel={handleSwitchModel}
                catalogItems={fullCatalog}
                subtotal={totals.subtotal}
                taxDue={totals.taxDue}
                totalDue={totals.totalDue}
              />
            </div>

            <section className="flex-1 flex flex-col min-w-0">
              {/* Paper Canvas Toolbar */}
              <div className="no-print bg-white border-b border-slate-200 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-600 flex items-center gap-2 min-w-0">
                  <span className="font-semibold text-slate-900 truncate">
                    {activeModelMeta?.name}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular font-bold text-emerald-700 whitespace-nowrap">
                    Total: Rp {formatIdNumber(totals.totalDue)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center border border-slate-200 rounded-lg bg-slate-50">
                    <button
                      type="button"
                      onClick={() =>
                        setZoom((z) => Math.max(0.55, Number((z - 0.1).toFixed(2))))
                      }
                      title="Perkecil"
                      className="p-1.5 text-slate-600 hover:text-slate-900"
                    >
                      <ZoomOut className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2 text-xs font-mono-tabular font-medium text-slate-700 w-12 text-center">
                      {Math.round(zoom * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setZoom((z) => Math.min(1.15, Number((z + 0.1).toFixed(2))))
                      }
                      title="Perbesar"
                      className="p-1.5 text-slate-600 hover:text-slate-900"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportJson}
                    title="Unduh Backup JSON"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Ekspor JSON
                  </button>

                  <button
                    type="button"
                    onClick={() => importJsonRef.current?.click()}
                    title="Muat Backup JSON"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Impor JSON
                  </button>
                  <input
                    ref={importJsonRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportJson}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Paper Viewport */}
              <div className="flex-1 overflow-auto p-6 lg:p-10 print-only-container bg-slate-200/50">
                <InvoicePreview doc={doc} zoom={zoom} />
              </div>
            </section>
          </main>
        )}

        {activePage === 'gallery' && (
          <main className="flex-1 no-print">
            <GalleryView
              activeModel={doc.templateModel}
              onSelectModel={handleSwitchModel}
            />
          </main>
        )}

        {activePage === 'catalog' && (
          <main className="flex-1 no-print">
            <CatalogView
              items={fullCatalog}
              onAddToInvoice={handleAddCatalogToInvoice}
              onSaveCatalogItem={(item) => {
                setCustomCatalog((prev) => [item, ...prev]);
                showToast(`${item.name} disimpan ke katalog.`);
              }}
              onDeleteCatalogItem={(id) => {
                setCustomCatalog((prev) => prev.filter((i) => i.id !== id));
                showToast('Item dihapus dari katalog.');
              }}
            />
          </main>
        )}

        {activePage === 'saved' && (
          <main className="flex-1 no-print">
            <SavedInvoicesView
              savedList={savedList}
              onLoadDraft={handleLoadDraft}
              onDuplicateDraft={handleDuplicateDraft}
              onDeleteDraft={handleDeleteDraft}
              onGoToEditor={() => navigateTo('editor')}
            />
          </main>
        )}
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 bg-indigo-950 text-white text-xs font-medium rounded-lg shadow-lg border border-indigo-700">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
