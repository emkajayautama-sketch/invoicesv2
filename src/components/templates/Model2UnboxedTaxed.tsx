import React from 'react';
import { InvoiceDocument } from '../../types/invoice';
import { calculateInvoiceTotals, formatCurrency } from '../../utils/formatters';
import { MeteraiBadge, StampOverlay } from './InvoiceVisuals';

export const Model2UnboxedTaxed: React.FC<{ doc: InvoiceDocument }> = ({ doc }) => {
  const totals = calculateInvoiceTotals(doc.items, doc.taxRate, doc.otherFee);
  const prefix = doc.currencyPrefix;
  const accent = doc.accentColor || '#334155';

  return (
    <div className="bg-white text-slate-900 p-11 min-h-[1040px] flex flex-col justify-between font-sans text-[12px] leading-relaxed">
      <div>
        {/* Unboxed Top Header: Company Name + Tagline Left, Big Serif INVOICE + Meta Right */}
        <div className="flex items-start justify-between gap-8">
          <div className="pt-2">
            <h1
              className="text-[20px] font-extrabold tracking-tight uppercase"
              style={{ color: accent }}
            >
              {doc.sellerName}
            </h1>
            {doc.sellerTagline && (
              <div className="text-[11px] font-bold tracking-wider uppercase text-slate-700 mt-0.5">
                {doc.sellerTagline}
              </div>
            )}

            <div className="mt-4 text-[11.5px] text-slate-800 space-y-0.5 leading-snug">
              <div className="text-slate-600">Office Address</div>
              <div className="whitespace-pre-line">{doc.sellerAddress}</div>
              {doc.sellerPhone && <div>Phone : {doc.sellerPhone}</div>}
              {doc.sellerFax && <div>Fax. : {doc.sellerFax}</div>}
            </div>
          </div>

          <div className="w-[235px] shrink-0">
            <div className="font-serif font-extrabold text-[29px] tracking-wider text-slate-700 leading-none">
              {doc.documentTitle || 'INVOICE'}
            </div>
            <div className="mt-3 space-y-1 text-[11.5px]">
              <div className="grid grid-cols-12">
                <span className="col-span-5 text-slate-600">Date:</span>
                <span className="col-span-7 font-mono-tabular text-slate-900">
                  {doc.invoiceDate}
                </span>
              </div>
              <div className="grid grid-cols-12">
                <span className="col-span-5 text-slate-600">Invoice #</span>
                <span className="col-span-7 font-mono-tabular font-semibold text-slate-900">
                  {doc.invoiceNumber}
                </span>
              </div>
              {doc.customerId && (
                <div className="grid grid-cols-12">
                  <span className="col-span-5 text-slate-600">Customer ID</span>
                  <span className="col-span-7 font-mono-tabular text-slate-900">
                    {doc.customerId}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* BILL TO Section */}
        <div className="mt-7 space-y-0.5 text-[12px] text-slate-800 leading-snug">
          <div className="text-slate-600 font-semibold">{doc.billToLabel || 'BILL TO :'}</div>
          {doc.clientRecipient && <div className="font-semibold">{doc.clientRecipient}</div>}
          <div className="font-semibold">{doc.clientCompany}</div>
          <div className="whitespace-pre-line">{doc.clientAddress}</div>
          {doc.clientPhone && <div>Phone: {doc.clientPhone}</div>}
        </div>

        {/* 3-Column Table: DESCRIPTION | TAXED | AMOUNT */}
        <div className="mt-6 border-[1.5px] border-slate-800">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b-[1.5px] border-slate-800 bg-slate-100 text-[11px] font-bold uppercase text-slate-800">
                <th className="border-r-[1.5px] border-slate-800 px-3.5 py-2 text-center">
                  DESCRIPTION
                </th>
                <th className="border-r-[1.5px] border-slate-800 px-3 py-2 text-center w-[95px]">
                  TAXED
                </th>
                <th className="px-3.5 py-2 text-center w-[150px]">AMOUNT</th>
              </tr>
            </thead>
            <tbody>
              {doc.items.map((item, idx) => {
                const lineAmount = (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
                return (
                  <tr
                    key={item.id}
                    className={idx < doc.items.length - 1 ? 'border-b border-slate-300' : ''}
                  >
                    <td className="border-r-[1.5px] border-slate-800 px-3.5 py-4 align-top">
                      <div className="font-bold text-[12.5px] text-slate-900">
                        {item.name}
                        {item.qty > 1 ? ` (${item.qty} ${item.unit || 'Unit'})` : ''}
                      </div>
                      {item.specs && (
                        <div className="mt-1.5 whitespace-pre-line text-[11.5px] leading-snug text-slate-800">
                          {item.specs}
                        </div>
                      )}
                    </td>
                    <td className="border-r-[1.5px] border-slate-800 px-3 py-4 align-top text-center font-mono-tabular">
                      {item.taxed ? 'X' : '-'}
                    </td>
                    <td className="px-3.5 py-4 align-top text-right font-mono-tabular font-medium">
                      {formatCurrency(lineAmount, prefix)}
                    </td>
                  </tr>
                );
              })}
              <tr>
                <td className="border-r-[1.5px] border-slate-800 h-14" />
                <td className="border-r-[1.5px] border-slate-800 h-14" />
                <td className="h-14" />
              </tr>
            </tbody>
          </table>
        </div>

        {/* Lower Section: OTHER COMMENT Box Left + Summary Right */}
        <div className="mt-7 grid grid-cols-12 gap-8 items-start">
          <div className="col-span-7 border-[1.5px] border-slate-800 min-h-[96px]">
            <div className="border-b-[1.5px] border-slate-800 bg-slate-100 px-3 py-1 text-[11px] font-bold uppercase text-slate-800">
              {doc.notesTitle || 'OTHER COMMENT'}
            </div>
            <div className="p-3 text-[11.5px] whitespace-pre-line text-slate-800">
              {doc.notesBody || ''}
            </div>
          </div>

          <div className="col-span-5 space-y-1 text-[12px]">
            <div className="flex justify-between">
              <span className="text-slate-700">Subtotal</span>
              <span className="font-mono-tabular">{formatCurrency(totals.subtotal, prefix)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Taxable</span>
              <span className="font-mono-tabular">
                {totals.taxableBase > 0 ? formatCurrency(totals.taxableBase, prefix) : ''}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax rate</span>
              <span className="font-mono-tabular">{doc.taxRate ? `${doc.taxRate}%` : ''}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax due</span>
              <span className="font-mono-tabular">
                {totals.taxDue > 0 ? formatCurrency(totals.taxDue, prefix) : ''}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Other</span>
              <span className="font-mono-tabular">
                {totals.otherFee !== 0 ? formatCurrency(totals.otherFee, prefix) : ''}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-800 font-extrabold text-[13px] text-slate-900">
              <span>TOTAL DUE</span>
              <span className="font-mono-tabular">{formatCurrency(totals.totalDue, prefix)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stamp & Signature Centered Right */}
      <div className="mt-10 flex justify-end pr-16 pb-4">
        <div className="text-center relative w-52">
          <div className="relative h-24 flex items-center justify-center">
            {doc.meterai !== 'none' && (
              <div className="mr-2 z-10">
                <MeteraiBadge value={doc.meterai} serial={doc.meteraiSerial} />
              </div>
            )}
            {doc.signatureDataUrl && (
              <img
                src={doc.signatureDataUrl}
                alt="Tanda tangan"
                referrerPolicy="no-referrer"
                className="max-h-20 max-w-[150px] object-contain z-20 relative"
              />
            )}
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <StampOverlay
                shape={doc.stampShape}
                topText={doc.stampTopText}
                bottomText={doc.stampBottomText}
              />
            </div>
          </div>
          <div className="font-bold text-[12px] tracking-wide uppercase">
            {doc.signatoryName || 'DIREKTUR'}
          </div>
        </div>
      </div>
    </div>
  );
};
