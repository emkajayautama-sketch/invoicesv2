import React from 'react';
import { InvoiceDocument } from '../../types/invoice';
import {
  calculateInvoiceTotals,
  formatIdNumber,
  toTerbilangRupiah,
} from '../../utils/formatters';
import { MeteraiBadge, StampOverlay } from './InvoiceVisuals';

export const Model5KwitansiMeterai: React.FC<{ doc: InvoiceDocument }> = ({ doc }) => {
  const totals = calculateInvoiceTotals(doc.items, doc.taxRate, doc.otherFee);
  const terbilangText = toTerbilangRupiah(totals.totalDue);
  const purposeText =
    doc.kwitansiPurposeOverride?.trim() ||
    doc.items.map((item) => `${item.qty} ${item.unit || 'Unit'} ${item.name}`).join(', ');

  const isPaperline =
    doc.templateModel === 'kwitansi-paperline' || doc.kwitansiTheme === 'slate';

  // Paperline Formal Minimalist Receipt (PDF Page 17)
  if (isPaperline) {
    return (
      <div className="bg-white text-slate-900 p-10 min-h-[540px] flex flex-col justify-center font-sans">
        <div className="border-[2px] border-slate-500 p-1 bg-slate-50">
          <div className="border border-slate-400 bg-white flex">
            {/* Left subtle hatched/double-rule strip */}
            <div className="w-14 shrink-0 border-r border-slate-400 bg-slate-100 flex flex-col items-center justify-between py-5 select-none text-slate-500">
              <span className="text-[9px] font-bold tracking-[0.25em] uppercase [writing-mode:vertical-rl] rotate-180">
                KWITANSI
              </span>
              <div className="w-7 h-7 rounded-full border border-slate-400 flex items-center justify-center text-[10px] font-bold">
                Rp
              </div>
            </div>

            <div className="flex-1 p-7">
              <div className="space-y-3 text-[13px]">
                <div className="flex items-baseline gap-3">
                  <span className="w-36 text-slate-600 font-medium">No.</span>
                  <span className="font-mono-tabular font-bold text-slate-900 border-b border-slate-300 flex-1 pb-0.5">
                    {doc.invoiceNumber}
                  </span>
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="w-36 text-slate-600 font-medium">Telah terima dari</span>
                  <span className="font-bold uppercase text-slate-900 border-b border-slate-300 flex-1 pb-0.5">
                    {doc.clientCompany}
                  </span>
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="w-36 text-slate-600 font-medium">Uang sejumlah</span>
                  <div className="flex-1 bg-slate-100 border border-slate-300 px-3 py-1.5 font-semibold text-slate-900">
                    {terbilangText}
                  </div>
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="w-36 text-slate-600 font-medium">Untuk pembayaran</span>
                  <span className="font-medium text-slate-900 border-b border-slate-300 flex-1 pb-0.5">
                    {purposeText}
                  </span>
                </div>
              </div>

              <div className="mt-8 flex items-end justify-between gap-6">
                <div className="flex items-center gap-3 pb-2">
                  <span className="text-[14px] font-semibold text-slate-700">Rp.</span>
                  <div className="bg-slate-200/80 border border-slate-400 px-5 py-2 font-mono-tabular font-extrabold text-[16px] text-slate-900">
                    # {formatIdNumber(totals.totalDue)},- #
                  </div>
                </div>

                <div className="text-center min-w-[230px] relative">
                  <div className="text-[12px] text-slate-800 border-b border-slate-300 pb-0.5 inline-block px-4">
                    {doc.city || 'Ende'}, {doc.invoiceDate}
                  </div>

                  <div className="relative h-20 flex items-center justify-center my-1">
                    {doc.meterai !== 'none' && (
                      <div className="z-10">
                        <MeteraiBadge value={doc.meterai} serial={doc.meteraiSerial} />
                      </div>
                    )}
                    {doc.signatureDataUrl && (
                      <img
                        src={doc.signatureDataUrl}
                        alt="Tanda tangan"
                        referrerPolicy="no-referrer"
                        className="max-h-20 max-w-[140px] object-contain z-20 absolute"
                      />
                    )}
                    <div className="absolute right-0 top-1 z-10">
                      <StampOverlay
                        shape={doc.stampShape}
                        topText={doc.stampTopText}
                        bottomText={doc.stampBottomText}
                      />
                    </div>
                  </div>

                  <div className="font-bold text-[12.5px] text-slate-900">
                    {doc.signatoryName || doc.sellerName}
                  </div>
                  <div className="text-[9px] tracking-widest uppercase text-slate-400 mt-1 text-right">
                    PAPERLINE
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Klasik Silver Horse Green Guilloche Receipt (PDF Page 14)
  const primaryHex = '#0f766e';
  const lightTint = '#ecfdf5';
  const borderTint = '#14b8a6';

  return (
    <div className="bg-white text-slate-900 p-10 min-h-[540px] flex flex-col justify-center font-sans">
      <div
        className="border-[3px] p-1.5 relative"
        style={{ borderColor: primaryHex, backgroundColor: lightTint }}
      >
        <div className="border-[1.5px] bg-white/95 flex" style={{ borderColor: borderTint }}>
          {/* Left Vertical Decorative Strip (Silver Horse style) */}
          <div
            className="w-16 shrink-0 border-r-[1.5px] flex flex-col items-center justify-between py-5 px-1 select-none"
            style={{
              borderColor: borderTint,
              backgroundColor: lightTint,
              color: primaryHex,
            }}
          >
            <span className="text-[9px] font-bold tracking-[0.25em] uppercase [writing-mode:vertical-rl] rotate-180">
              KWITANSI RESMI
            </span>
            <div
              className="w-9 h-9 rounded-full border-2 flex items-center justify-center font-extrabold text-[11px]"
              style={{ borderColor: primaryHex }}
            >
              RP
            </div>
            <span className="text-[8px] font-semibold tracking-widest uppercase [writing-mode:vertical-rl] rotate-180">
              SILVER HORSE
            </span>
          </div>

          {/* Main Receipt Body */}
          <div className="flex-1 p-7">
            <div
              className="flex items-start justify-between border-b pb-3"
              style={{ borderColor: borderTint }}
            >
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {doc.sellerName}
                </div>
                <div className="text-[10.5px] text-slate-500">
                  {doc.sellerAddress.replace(/\n/g, ', ')}
                </div>
              </div>
              <div className="text-right">
                <span
                  className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 border"
                  style={{ borderColor: primaryHex, color: primaryHex, backgroundColor: lightTint }}
                >
                  Kwitansi No. {doc.invoiceNumber}
                </span>
              </div>
            </div>

            <div className="mt-5 space-y-3.5 text-[13px]">
              <div className="grid grid-cols-12 items-baseline gap-2">
                <span className="col-span-4 italic font-medium" style={{ color: primaryHex }}>
                  Sudah terima dari :
                </span>
                <span className="col-span-8 border-b border-dotted border-slate-400 pb-0.5 font-bold uppercase text-slate-900">
                  {doc.clientCompany}
                </span>
              </div>

              <div className="grid grid-cols-12 items-baseline gap-2">
                <span className="col-span-4 italic font-medium" style={{ color: primaryHex }}>
                  Banyaknya uang :
                </span>
                <div
                  className="col-span-8 px-3 py-1.5 font-semibold italic text-slate-900 border"
                  style={{ backgroundColor: lightTint, borderColor: borderTint }}
                >
                  # {terbilangText} #
                </div>
              </div>

              <div className="grid grid-cols-12 items-baseline gap-2">
                <span className="col-span-4 italic font-medium" style={{ color: primaryHex }}>
                  Untuk pembayaran :
                </span>
                <span className="col-span-8 border-b border-dotted border-slate-400 pb-0.5 font-medium text-slate-900">
                  {purposeText}
                </span>
              </div>
            </div>

            <div className="mt-8 flex items-end justify-between gap-6">
              <div className="flex items-center gap-3 pb-2">
                <span className="italic font-bold text-[14px]" style={{ color: primaryHex }}>
                  Terbilang Rp.
                </span>
                <div
                  className="px-4 py-2 border-2 font-mono-tabular font-extrabold text-[17px] tracking-wide"
                  style={{
                    borderColor: primaryHex,
                    backgroundColor: lightTint,
                    color: '#0f172a',
                  }}
                >
                  {formatIdNumber(totals.totalDue)},-
                </div>
              </div>

              <div className="text-center min-w-[230px] relative">
                <div className="text-[12px] font-medium text-slate-800">
                  {doc.city || 'Ende'}, {doc.invoiceDate}
                </div>
                <div className="text-[11.5px] text-slate-600">
                  {doc.signatoryTitle || 'Penerima,'}
                </div>

                <div className="relative h-20 flex items-center justify-center my-1">
                  {doc.meterai !== 'none' && (
                    <div className="z-10">
                      <MeteraiBadge value={doc.meterai} serial={doc.meteraiSerial} />
                    </div>
                  )}
                  {doc.signatureDataUrl && (
                    <img
                      src={doc.signatureDataUrl}
                      alt="Tanda tangan"
                      referrerPolicy="no-referrer"
                      className="max-h-20 max-w-[140px] object-contain z-20 absolute"
                    />
                  )}
                  <div className="absolute right-0 top-1 z-10">
                    <StampOverlay
                      shape={doc.stampShape}
                      topText={doc.stampTopText}
                      bottomText={doc.stampBottomText}
                    />
                  </div>
                </div>

                <div className="font-bold text-[12.5px] border-t border-slate-400 pt-1 inline-block min-w-[180px]">
                  {doc.signatoryName || doc.sellerName}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
