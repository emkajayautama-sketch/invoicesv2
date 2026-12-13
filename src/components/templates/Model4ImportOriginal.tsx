import React from 'react';
import { InvoiceDocument } from '../../types/invoice';
import { calculateInvoiceTotals, formatCurrency } from '../../utils/formatters';
import { CompanyLogoMark, MeteraiBadge, StampOverlay } from './InvoiceVisuals';

export const Model4ImportOriginal: React.FC<{ doc: InvoiceDocument }> = ({ doc }) => {
  const totals = calculateInvoiceTotals(doc.items, doc.taxRate, doc.otherFee);
  const prefix = doc.currencyPrefix || 'Rp. ';

  return (
    <div className="bg-white text-slate-900 p-12 min-h-[1040px] flex flex-col justify-between font-sans text-[12.5px]">
      <div>
        {/* Centered Top Emblem & Bold Black Uppercase Company Name */}
        <div className="flex flex-col items-center text-center">
          <CompanyLogoMark preset={doc.logoPreset} customUrl={doc.customLogoUrl} size={56} />
          <h1 className="mt-3 text-[21px] font-extrabold tracking-wide uppercase text-black">
            {doc.sellerName}
          </h1>
        </div>

        {/* Two-column Address & Tel/Fax */}
        <div className="mt-5 flex justify-between items-start text-[12px] leading-snug">
          <div className="whitespace-pre-line">{doc.sellerAddress}</div>
          <div className="text-right space-y-0.5">
            {doc.sellerPhone && <div>Tel : {doc.sellerPhone}</div>}
            {doc.sellerFax && <div>Fax : {doc.sellerFax}</div>}
          </div>
        </div>

        {/* Faktur No & City/Date */}
        <div className="mt-6 flex justify-between items-center text-[12px]">
          <div>
            Faktur No : <span className="font-mono-tabular font-semibold">{doc.invoiceNumber}</span>
          </div>
          <div>
            {doc.city || 'Surabaya'},{' '}
            <span className="inline-block border-b border-black min-w-[160px] text-center pb-0.5 font-mono-tabular">
              {doc.invoiceDate}
            </span>
          </div>
        </div>

        {/* Framed Center Box: FAKTUR ORIGINAL */}
        <div className="mt-6 flex justify-center">
          <div className="border-[2px] border-black px-10 py-1.5 font-extrabold text-[15px] tracking-wider uppercase">
            {doc.documentTitle || 'FAKTUR ORIGINAL'}
          </div>
        </div>

        {/* Underlined Messrs / Address / Country */}
        <div className="mt-8 space-y-3 text-[12px] max-w-[460px]">
          <div className="flex items-end gap-2">
            <span className="w-24 font-bold shrink-0">{doc.billToLabel || 'Messrs :'}</span>
            <span className="flex-1 border-b border-black pb-0.5 font-bold uppercase">
              {doc.clientCompany}
            </span>
          </div>

          <div className="flex items-start gap-2">
            <span className="w-24 font-bold shrink-0 pt-0.5">Address :</span>
            <div className="flex-1 space-y-2">
              {(doc.clientAddress || '').split('\n').map((line, i) => (
                <div key={i} className="border-b border-black pb-0.5 font-semibold min-h-[20px]">
                  {line}
                </div>
              ))}
              {(doc.clientAddress || '').split('\n').length < 2 && (
                <div className="border-b border-black min-h-[20px]" />
              )}
            </div>
          </div>

          <div className="flex items-end gap-2">
            <span className="w-24 font-bold shrink-0">Country :</span>
            <span className="flex-1 border-b border-black pb-0.5 font-bold uppercase">
              {doc.clientCountry || 'INDONESIA'}
            </span>
          </div>
        </div>

        {/* Equipment Specification Table */}
        <div className="mt-9">
          <table className="w-full border-collapse text-[12px]">
            <thead>
              <tr className="border-t-[1.5px] border-b-[1.5px] border-black font-serif font-bold text-left">
                <th className="py-2 pr-3">Manufacturer / Item</th>
                <th className="py-2 px-3">Type</th>
                <th className="py-2 px-3">Model</th>
                <th className="py-2 px-3">Serial Number</th>
                {doc.showPriceInImportModel && (
                  <>
                    <th className="py-2 px-2 text-center">Qty</th>
                    <th className="py-2 pl-3 text-right">Amount</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {doc.items.map((item) => {
                const lineAmount = (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
                return (
                  <tr key={item.id} className="border-b border-slate-200">
                    <td className="py-5 pr-3 align-top font-medium">{item.name}</td>
                    <td className="py-5 px-3 align-top">{item.manufacturer || '-'}</td>
                    <td className="py-5 px-3 align-top font-mono-tabular">{item.modelType || '-'}</td>
                    <td className="py-5 px-3 align-top font-mono-tabular">{item.serialNumber || '-'}</td>
                    {doc.showPriceInImportModel && (
                      <>
                        <td className="py-5 px-2 align-top text-center font-mono-tabular">
                          {item.qty}
                        </td>
                        <td className="py-5 pl-3 align-top text-right font-mono-tabular">
                          {formatCurrency(lineAmount, prefix)}
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {doc.showPriceInImportModel && (
            <div className="mt-3 flex justify-end font-bold text-[13px]">
              <span>TOTAL: </span>
              <span className="ml-4 font-mono-tabular">{formatCurrency(totals.totalDue, prefix)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Rule: Country of Origin + PIB No. on Left, Stamp & E & O.E on Right */}
      <div className="mt-12">
        <div className="border-t-[1.5px] border-black pt-3 flex justify-between items-start">
          <div className="space-y-1">
            <div className="font-bold text-[12.5px]">
              Country Of Origin : {doc.countryOfOrigin || 'Japan'}
            </div>
            {doc.pibNumber && (
              <div className="font-bold text-[11.5px] font-mono-tabular">
                No. PIB : {doc.pibNumber}
              </div>
            )}
            {doc.notesBody && (
              <div className="text-[11px] text-slate-600 pt-2 max-w-sm">{doc.notesBody}</div>
            )}
          </div>

          <div className="w-60 text-right relative pt-2">
            <div className="relative h-24 flex items-center justify-end">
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
                  className="max-h-20 max-w-[140px] object-contain z-20 relative"
                />
              )}
              <div className="absolute right-4 top-2 z-10">
                <StampOverlay
                  shape={doc.stampShape}
                  topText={doc.stampTopText}
                  bottomText={doc.stampBottomText}
                />
              </div>
            </div>
            <div className="border-t border-black pt-1 font-serif font-bold text-[12px] text-center">
              {doc.signatoryTitle || 'E & O.E'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
