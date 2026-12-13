import React from 'react';
import { InvoiceDocument } from '../../types/invoice';
import { calculateInvoiceTotals, formatCurrency } from '../../utils/formatters';
import { CompanyLogoMark, MeteraiBadge, StampOverlay } from './InvoiceVisuals';

export const Model1ClassicBoxed: React.FC<{ doc: InvoiceDocument }> = ({ doc }) => {
  const totals = calculateInvoiceTotals(doc.items, doc.taxRate, doc.otherFee);
  const prefix = doc.currencyPrefix;

  return (
    <div className="bg-white text-slate-900 p-10 min-h-[1040px] flex flex-col justify-between font-typewriter text-[12px] leading-relaxed">
      <div>
        {/* Top Two-Column Boxed Header */}
        <div className="grid grid-cols-12 border-[1.5px] border-black">
          <div className="col-span-8 border-r-[1.5px] border-black px-5 py-3 flex flex-col items-center justify-center text-center">
            <CompanyLogoMark preset={doc.logoPreset} customUrl={doc.customLogoUrl} size={62} />
            <div className="mt-2 font-sans font-extrabold text-[17px] tracking-wide text-slate-900">
              {doc.sellerName || 'NAMA PERUSAHAAN'}
            </div>
            {doc.sellerTagline && (
              <div className="font-sans text-[10px] font-semibold tracking-widest text-slate-600 mt-0.5">
                {doc.sellerTagline}
              </div>
            )}
          </div>

          <div className="col-span-4 flex flex-col">
            <div className="border-b-[1.5px] border-black bg-slate-100 py-2 text-center font-sans font-extrabold text-[19px] tracking-widest">
              {doc.documentTitle || 'INVOICE'}
            </div>
            <div className="px-3 py-2 space-y-1 text-[11.5px] flex-1 flex flex-col justify-center">
              <div className="grid grid-cols-12 gap-1">
                <span className="col-span-5">Date:</span>
                <span className="col-span-7 font-mono-tabular">{doc.invoiceDate}</span>
              </div>
              <div className="grid grid-cols-12 gap-1">
                <span className="col-span-5">Invoice #</span>
                <span className="col-span-7 font-mono-tabular font-semibold">{doc.invoiceNumber}</span>
              </div>
              {doc.customerId && (
                <div className="grid grid-cols-12 gap-1">
                  <span className="col-span-5">Customer ID</span>
                  <span className="col-span-7 font-mono-tabular">{doc.customerId}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Seller Address & Bill To */}
        <div className="mt-5 space-y-1 text-[12px] whitespace-pre-line">
          <div className="font-semibold text-slate-800">Office Address</div>
          <div>{doc.sellerAddress}</div>
          {doc.sellerPhone && <div>Phone : {doc.sellerPhone}</div>}
          {doc.sellerFax && <div>Fax. : {doc.sellerFax}</div>}
        </div>

        <div className="mt-6 space-y-1 text-[12px]">
          <div className="font-sans font-bold uppercase tracking-wide">{doc.billToLabel || 'BILL TO :'}</div>
          <div className="font-semibold">{doc.clientCompany}</div>
          {doc.clientRecipient && <div>{doc.clientRecipient}</div>}
          <div className="whitespace-pre-line">{doc.clientAddress}</div>
          {doc.clientPhone && <div>Phone: {doc.clientPhone}</div>}
        </div>

        {/* Main Item Table */}
        <div className="mt-7 border-[1.5px] border-black">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b-[1.5px] border-black bg-slate-50 font-sans text-[11px] font-bold uppercase">
                <th className="border-r-[1.5px] border-black px-3 py-2 text-center">DESCRIPTION</th>
                <th className="border-r-[1.5px] border-black px-2 py-2 text-center w-[88px]">QUANTITY</th>
                <th className="border-r-[1.5px] border-black px-3 py-2 text-center w-[125px]">UNIT PRICE</th>
                <th className="px-3 py-2 text-center w-[135px]">AMOUNT</th>
              </tr>
            </thead>
            <tbody>
              {doc.items.map((item, idx) => {
                const lineAmount = (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
                return (
                  <tr
                    key={item.id}
                    className={idx < doc.items.length - 1 ? 'border-b border-black/30' : ''}
                  >
                    <td className="border-r-[1.5px] border-black px-3.5 py-4 align-top">
                      <div className="font-sans font-bold text-[12.5px] text-slate-900">
                        {item.name}
                      </div>
                      {item.specs && (
                        <div className="mt-1.5 whitespace-pre-line text-[11.5px] leading-snug text-slate-800">
                          {item.specs}
                        </div>
                      )}
                    </td>
                    <td className="border-r-[1.5px] border-black px-2 py-4 align-top text-center font-mono-tabular">
                      {item.qty} {item.unit ? <span className="block text-[10px] text-slate-500">{item.unit}</span> : null}
                    </td>
                    <td className="border-r-[1.5px] border-black px-3 py-4 align-top text-right font-mono-tabular">
                      {formatCurrency(item.unitPrice, prefix)}
                    </td>
                    <td className="px-3 py-4 align-top text-right font-mono-tabular font-medium">
                      {formatCurrency(lineAmount, prefix)}
                    </td>
                  </tr>
                );
              })}
              {/* Breathing space row matching original PDF layout */}
              <tr>
                <td className="border-r-[1.5px] border-black h-12" />
                <td className="border-r-[1.5px] border-black h-12" />
                <td className="border-r-[1.5px] border-black h-12" />
                <td className="h-12" />
              </tr>
            </tbody>
          </table>
        </div>

        {/* Comments + Financial Summary */}
        <div className="mt-6 grid grid-cols-12 gap-8 items-start">
          <div className="col-span-7 border-[1.5px] border-black min-h-[96px]">
            <div className="border-b-[1.5px] border-black bg-slate-50 px-3 py-1 font-sans text-[11px] font-bold uppercase">
              {doc.notesTitle || 'OTHER COMMENT'}
            </div>
            <div className="p-3 text-[11.5px] whitespace-pre-line">
              {doc.notesBody || '-'}
            </div>
          </div>

          <div className="col-span-5 space-y-1.5 text-[12px]">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-mono-tabular">{formatCurrency(totals.subtotal, prefix)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Taxable</span>
              <span className="font-mono-tabular">
                {totals.taxableBase > 0 ? formatCurrency(totals.taxableBase, prefix) : '-'}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax rate</span>
              <span className="font-mono-tabular">{doc.taxRate ? `${doc.taxRate}%` : '-'}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax due</span>
              <span className="font-mono-tabular">
                {totals.taxDue > 0 ? formatCurrency(totals.taxDue, prefix) : '-'}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Other</span>
              <span className="font-mono-tabular">
                {totals.otherFee !== 0 ? formatCurrency(totals.otherFee, prefix) : '-'}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-black font-sans font-extrabold text-[13px]">
              <span>TOTAL DUE</span>
              <span className="font-mono-tabular">{formatCurrency(totals.totalDue, prefix)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Signature & Stamp Footer */}
      <div className="mt-10 pt-4 flex items-end justify-between">
        <div className="relative pl-2 pb-2">
          <div className="text-[12px]">{doc.signatoryTitle || 'Hormat Kami,'}</div>
          <div className="font-sans font-bold text-[12.5px]">{doc.sellerName}</div>

          <div className="relative h-24 w-64 mt-2 flex items-center">
            {doc.meterai !== 'none' && (
              <div className="mr-3 z-10">
                <MeteraiBadge value={doc.meterai} serial={doc.meteraiSerial} />
              </div>
            )}
            {doc.signatureDataUrl && (
              <img
                src={doc.signatureDataUrl}
                alt="Tanda tangan"
                referrerPolicy="no-referrer"
                className="max-h-20 max-w-[160px] object-contain z-20 relative"
              />
            )}
            <div className="absolute left-12 top-2 z-10">
              <StampOverlay
                shape={doc.stampShape}
                topText={doc.stampTopText}
                bottomText={doc.stampBottomText}
              />
            </div>
          </div>

          <div className="font-sans font-bold text-[12px] border-t border-slate-400 pt-1 inline-block min-w-[180px]">
            {doc.signatoryName || doc.sellerName}
          </div>
        </div>
      </div>
    </div>
  );
};
