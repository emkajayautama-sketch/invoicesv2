import React from 'react';
import { InvoiceDocument } from '../../types/invoice';
import { calculateInvoiceTotals, formatCurrency } from '../../utils/formatters';
import { MeteraiBadge, StampOverlay } from './InvoiceVisuals';

export const Model2DualFaktur: React.FC<{ doc: InvoiceDocument }> = ({ doc }) => {
  const totals = calculateInvoiceTotals(doc.items, doc.taxRate, doc.otherFee);
  const isRedVariant = doc.templateModel === 'dual-faktur-red';
  const accent = doc.accentColor || (isRedVariant ? '#b91c1c' : '#1d4ed8');
  const prefix = doc.currencyPrefix;
  const withDecimals = isRedVariant;

  return (
    <div className="bg-white text-slate-900 p-10 min-h-[1040px] flex flex-col justify-between font-sans text-[12px]">
      <div>
        {/* Top Dual-Header Box */}
        <div className="grid grid-cols-12 border-[1.5px] border-black">
          <div className="col-span-7 border-r-[1.5px] border-black p-3.5 flex flex-col justify-between min-h-[136px]">
            <div>
              <div
                className="font-extrabold text-[15px] tracking-tight uppercase"
                style={{ color: accent }}
              >
                {doc.sellerName}
              </div>
              <div className="mt-1 text-[11.5px] leading-snug whitespace-pre-line text-slate-800">
                {doc.sellerAddress}
              </div>
              {doc.sellerPhone && (
                <div className="text-[11.5px] text-slate-800">Phone : {doc.sellerPhone}</div>
              )}
              {doc.sellerFax && (
                <div className="text-[11.5px] text-slate-800">Fax. : {doc.sellerFax}</div>
              )}
            </div>
            <div className="mt-3 font-extrabold text-[14.5px] uppercase tracking-wide text-black">
              {doc.documentTitle || 'FAKTUR INVOICE'}
            </div>
          </div>

          <div className="col-span-5 p-3.5 flex flex-col justify-start">
            <div className="font-bold text-[12.5px] uppercase text-black">
              {doc.billToLabel || 'KEPADA YTH'}
            </div>
            {doc.clientRecipient && (
              <div className="mt-2 text-[11.5px] text-slate-700">{doc.clientRecipient}</div>
            )}
            <div className="mt-1 pl-4">
              <div className="font-bold text-[12px] text-slate-900">{doc.clientCompany}</div>
              <div className="text-[11.5px] whitespace-pre-line leading-snug text-slate-800 mt-0.5">
                {doc.clientAddress}
              </div>
            </div>
          </div>
        </div>

        {/* 5-Column Metadata Strip */}
        <div className="mt-4 border-[1.5px] border-black grid grid-cols-12 text-center text-[11px]">
          <div className="col-span-2 border-r-[1.5px] border-black p-2 flex flex-col justify-between">
            <div className="font-bold uppercase leading-tight">
              FAKTUR
              <br />
              INVOICE NO.
            </div>
            <div className="mt-2 font-mono-tabular font-semibold text-slate-900 break-words">
              {doc.invoiceNumber || ''}
            </div>
          </div>
          <div className="col-span-2 border-r-[1.5px] border-black p-2 flex flex-col justify-between">
            <div className="font-bold uppercase leading-tight">
              TANGGAL
              <br />
              (DATE)
            </div>
            <div className="mt-2 font-mono-tabular text-slate-900">{doc.invoiceDate || ''}</div>
          </div>
          <div className="col-span-3 border-r-[1.5px] border-black p-2 flex flex-col justify-between">
            <div className="font-bold uppercase leading-tight">
              NOMOR KONTRAK
              <br />
              (CONTRACT NUMBER)
            </div>
            <div className="mt-2 font-mono-tabular text-slate-900 break-words">
              {doc.contractNumber || ''}
            </div>
          </div>
          <div className="col-span-2 border-r-[1.5px] border-black p-2 flex flex-col justify-between">
            <div className="font-bold uppercase leading-tight">
              TANGGAL
              <br />
              (DATE)
            </div>
            <div className="mt-2 font-mono-tabular text-slate-900">{doc.contractDate || ''}</div>
          </div>
          <div className="col-span-3 p-2 flex flex-col justify-between">
            <div className="font-bold uppercase leading-tight">
              PEMBAYARAN
              <br />
              (PAYMENT)
            </div>
            <div className="mt-2 text-slate-900">{doc.paymentTermsLabel || ''}</div>
          </div>
        </div>

        {/* 5-Column Item Table */}
        <div className="mt-4">
          <table className="w-full border-collapse border-[1.5px] border-black text-[11.5px]">
            <thead>
              <tr className="border-b-[1.5px] border-black text-center font-bold uppercase text-[10.5px]">
                <th className="border-r-[1.5px] border-black px-2 py-2 w-[44px]">NO.</th>
                <th className="border-r-[1.5px] border-black px-3.5 py-2">
                  PENJELASAN
                  <br />
                  (DESCRIPTION)
                </th>
                <th className="border-r-[1.5px] border-black px-2 py-2 w-[82px]">
                  BANYAK
                  <br />
                  (Q)
                </th>
                <th className="border-r-[1.5px] border-black px-3 py-2 w-[150px]">
                  HARGA SATUAN
                  <br />
                  (UNIT PRICE)
                </th>
                <th className="px-3 py-2 w-[155px]">
                  JUMLAH
                  <br />
                  (AMOUNT)
                </th>
              </tr>
            </thead>
            <tbody>
              {doc.items.map((item, idx) => {
                const lineAmount = (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
                return (
                  <tr
                    key={item.id}
                    className={idx < doc.items.length - 1 ? 'border-b border-black/25' : ''}
                  >
                    <td className="border-r-[1.5px] border-black px-2 py-4 text-center align-top font-mono-tabular">
                      {idx + 1}
                    </td>
                    <td className="border-r-[1.5px] border-black px-3.5 py-4 align-top">
                      <div className="font-bold text-[12px] text-black">{item.name}</div>
                      {item.specs && (
                        <div className="mt-1 whitespace-pre-line leading-snug text-slate-800">
                          {item.specs}
                        </div>
                      )}
                    </td>
                    <td className="border-r-[1.5px] border-black px-2 py-4 text-center align-top font-mono-tabular">
                      <div>{item.qty}</div>
                      {item.unit && isRedVariant === false && (
                        <div className="text-[10px] text-slate-600">{item.unit}</div>
                      )}
                    </td>
                    <td className="border-r-[1.5px] border-black px-3 py-4 text-right align-top font-mono-tabular">
                      {formatCurrency(item.unitPrice, prefix, withDecimals)}
                    </td>
                    <td className="px-3 py-4 text-right align-top font-mono-tabular">
                      {formatCurrency(lineAmount, prefix, withDecimals)}
                    </td>
                  </tr>
                );
              })}

              <tr>
                <td className="border-r-[1.5px] border-black h-28" />
                <td className="border-r-[1.5px] border-black h-28" />
                <td className="border-r-[1.5px] border-black h-28" />
                <td className="border-r-[1.5px] border-black h-28" />
                <td className="h-28" />
              </tr>

              {totals.taxDue > 0 && (
                <tr className="border-t-[1.5px] border-black">
                  <td colSpan={3} className="border-r-[1.5px] border-black bg-white" />
                  <td className="border-r-[1.5px] border-black px-3 py-1.5 font-semibold text-left">
                    PPN ({doc.taxRate}%)
                  </td>
                  <td className="px-3 py-1.5 text-right font-mono-tabular">
                    {formatCurrency(totals.taxDue, prefix, withDecimals)}
                  </td>
                </tr>
              )}
              {totals.otherFee !== 0 && (
                <tr className="border-t border-black">
                  <td colSpan={3} className="border-r-[1.5px] border-black bg-white" />
                  <td className="border-r-[1.5px] border-black px-3 py-1.5 font-semibold text-left">
                    BIAYA LAINNYA
                  </td>
                  <td className="px-3 py-1.5 text-right font-mono-tabular">
                    {formatCurrency(totals.otherFee, prefix, withDecimals)}
                  </td>
                </tr>
              )}

              {/* JUMLAH Row */}
              <tr className="border-t-[1.5px] border-black">
                <td
                  colSpan={3}
                  className="border-r-[1.5px] border-black bg-white px-3 py-2 text-[11px] text-slate-600"
                >
                  {doc.notesBody ? `Catatan: ${doc.notesBody}` : ''}
                </td>
                <td className="border-r-[1.5px] border-black px-3 py-2 font-extrabold uppercase text-left">
                  JUMLAH
                </td>
                <td className="px-3 py-2 text-right font-mono-tabular font-extrabold text-[12.5px]">
                  {formatCurrency(totals.totalDue, prefix, withDecimals)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Right-aligned Signatory Section */}
      <div className="mt-10 flex justify-end pr-8">
        <div className="w-64 text-left relative">
          <div className="text-[12px]">
            {doc.city || 'Jakarta'}, {doc.invoiceDate}
          </div>
          {isRedVariant ? (
            <>
              <div className="text-[12px] mt-0.5">{doc.signatoryTitle || 'Hormat kami,'}</div>
              <div className="text-[12px] font-semibold uppercase">{doc.sellerName}</div>
            </>
          ) : (
            doc.signatoryTitle && <div className="text-[12px] mt-0.5">{doc.signatoryTitle}</div>
          )}

          <div className="relative h-24 flex items-center mt-1">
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
            <div className="absolute left-2 top-1 z-10">
              <StampOverlay
                shape={doc.stampShape}
                topText={doc.stampTopText}
                bottomText={doc.stampBottomText}
              />
            </div>
          </div>

          <div
            className={`text-[12.5px] ${
              isRedVariant
                ? 'font-normal border-t border-black pt-1 inline-block min-w-[160px]'
                : 'font-bold uppercase tracking-wide'
            }`}
          >
            {doc.signatoryName || (isRedVariant ? 'Manager Pemasaran' : 'HERU IRWAN')}
          </div>
        </div>
      </div>
    </div>
  );
};
