import React, { useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { EquipmentCatalogItem } from '../types/invoice';
import { createId, formatIdNumber } from '../utils/formatters';

interface CatalogViewProps {
  items: EquipmentCatalogItem[];
  onAddToInvoice: (item: EquipmentCatalogItem) => void;
  onSaveCatalogItem: (item: EquipmentCatalogItem) => void;
  onDeleteCatalogItem: (id: string) => void;
}

const CATEGORY_TOP_COLORS: Record<string, string> = {
  'Concrete & Batching': 'bg-orange-500',
  'Concrete & Compaction': 'bg-amber-500',
  'Power Generation': 'bg-emerald-600',
  'Alat Berat': 'bg-blue-600',
  'Pneumatic Tools': 'bg-violet-600',
};

export const CatalogView: React.FC<CatalogViewProps> = ({
  items,
  onAddToInvoice,
  onSaveCatalogItem,
  onDeleteCatalogItem,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Alat Berat');
  const [newManufacturer, setNewManufacturer] = useState('');
  const [newModel, setNewModel] = useState('');
  const [newPrice, setNewPrice] = useState(10000000);
  const [newUnit, setNewUnit] = useState('UNIT');
  const [newSpecs, setNewSpecs] = useState('');

  const categories = ['Semua', ...Array.from(new Set(items.map((i) => i.category)))];

  const filtered = items.filter((item) => {
    const matchesCat = selectedCategory === 'Semua' || item.category === selectedCategory;
    const q = search.toLowerCase();
    const matchesQuery =
      item.name.toLowerCase().includes(q) ||
      item.manufacturer.toLowerCase().includes(q) ||
      item.modelType.toLowerCase().includes(q) ||
      item.specs.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onSaveCatalogItem({
      id: createId('cat'),
      category: newCategory.trim() || 'Peralatan',
      name: newName.trim(),
      manufacturer: newManufacturer.trim(),
      modelType: newModel.trim(),
      specs: newSpecs.trim(),
      defaultPrice: Math.max(0, Number(newPrice) || 0),
      unit: newUnit.trim() || 'UNIT',
    });
    setNewName('');
    setNewManufacturer('');
    setNewModel('');
    setNewSpecs('');
    setShowAddForm(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">
      <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Katalog Mesin & Peralatan</h1>
          <p className="text-sm text-violet-100 mt-1">
            Data spesifikasi alat berat dan mesin konstruksi siap pakai ke dalam invoice Anda.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-violet-950 bg-amber-300 rounded-lg hover:bg-amber-200 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Tambah Item Katalog
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="p-5 bg-white border border-violet-200 rounded-xl space-y-4"
        >
          <h2 className="text-sm font-bold text-slate-900">Simpan Peralatan Baru ke Katalog</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Peralatan</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Contoh: Concrete Cutter Honda"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori</label>
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Harga Satuan (Rp)</label>
              <input
                type="number"
                min={0}
                value={newPrice}
                onChange={(e) => setNewPrice(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono-tabular"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Merk / Manufacturer</label>
              <input
                type="text"
                value={newManufacturer}
                onChange={(e) => setNewManufacturer(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Model / Tipe</label>
              <input
                type="text"
                value={newModel}
                onChange={(e) => setNewModel(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Satuan</label>
              <input
                type="text"
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Spesifikasi Teknis</label>
            <textarea
              rows={3}
              value={newSpecs}
              onChange={(e) => setNewSpecs(e.target.value)}
              placeholder="Dimensi, daya mesin, kapasitas..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg font-mono text-xs"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-violet-700 rounded-lg hover:bg-violet-800"
            >
              Simpan ke Katalog
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg overflow-x-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-violet-700 text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari mesin, tipe, atau spesifikasi..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
          />
        </div>
      </div>

      {/* Catalog Grid */}
      {filtered.length === 0 ? (
        <div className="p-10 bg-white border border-slate-200 rounded-xl text-center">
          <p className="text-sm font-medium text-slate-700">
            Belum ada peralatan yang cocok dengan pencarian Anda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const topColor = CATEGORY_TOP_COLORS[item.category] || 'bg-indigo-600';
            return (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div className={`h-1.5 w-full ${topColor}`} />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="text-xs text-slate-500 flex items-center gap-1.5">
                      <span className="font-semibold text-violet-700">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.manufacturer || 'Umum'}</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1">{item.name}</h3>
                    <p className="mt-2 text-xs text-slate-700 whitespace-pre-line font-mono bg-slate-50 p-2.5 rounded-lg border border-slate-200/70 leading-relaxed max-h-36 overflow-y-auto">
                      {item.specs}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] text-slate-500">Harga Default / {item.unit}</div>
                      <div className="text-sm font-bold font-mono-tabular text-emerald-700">
                        Rp {formatIdNumber(item.defaultPrice)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.id.startsWith('cat_') && (
                        <button
                          type="button"
                          onClick={() => onDeleteCatalogItem(item.id)}
                          title="Hapus dari katalog"
                          className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onAddToInvoice(item)}
                        className="px-3 py-2 text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 rounded-lg hover:from-violet-700 hover:to-indigo-700 transition-colors whitespace-nowrap shrink-0"
                      >
                        Masukkan ke Invoice
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
