import React from 'react';
import { InvoiceDocument } from '../../types/invoice';
import { calculateInvoiceTotals, formatCurrency } from '../../utils/formatters';
import { CompanyLogoMark, MeteraiBadge, StampOverlay } from './InvoiceVisuals';

export const Model3CourierOrange: React.FC<{ doc: InvoiceDocument }> = ({ doc }) => {
  const totals = calculateInvoiceTotals(doc.items, doc.taxRate, doc.otherFee);
  const orangeAccent = doc.accentColor || '#ea580c';
  const prefix = doc.currencyPrefix || 'Rp. ';

  const isPersada = doc.templateModel === 'courier-persada';
  const isCentered = doc.templateModel === 'courier-centered';
  const showSignatureArea =
    doc.templateModel === 'courier-surya' ||
    Boolean(doc.signatureDataUrl) ||
    doc.stampShape !== 'none' ||
    doc.meterai !== 'none';

  return (
    <div className="bg-white text-slate-900 p-10 min-h-[1040px] flex flex-col justify-between font-typewriter text-[12px]">
      <div>
        {/* Top Header Variations from PDF Pages 1, 2-8, and 9 */}
        {isCentered ? (
          <div className="text-center py-3">
            <h1
              className="font-sans font-extrabold text-[26px] tracking-tight uppercase leading-none"
              style={{ color: orangeAccent }}
            >
              {doc.sellerName}
            </h1>
            {doc.sellerAddress && (
              <div className="mt-2 font-sans text-[11px] text-slate-700 whitespace-pre-line">
                {doc.sellerAddress}
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-start justify-between gap-6">
            <div>
              <h1
                className="font-sans font-extrabold text-[26px] tracking-tight uppercase leading-none"
                style={{ color: orangeAccent }}
              >
                {doc.sellerName}
              </h1>
              <div className="mt-2 font-sans text-[11px] text-slate-800 whitespace-pre-line leading-snug">
                {doc.sellerAddress}
              </div>
              {doc.sellerPhone && (
                <div className="font-sans text-[11px] text-slate-800">
                  Telp/HP : {doc.sellerPhone}
                </div>
              )}
            </div>

            {isPersada || doc.logoPreset !== 'none' ? (
              <div className="shrink-0">
                <CompanyLogoMark preset={doc.logoPreset} customUrl={doc.customLogoUrl} size={74} />
              </div>
            ) : null}
          </div>
        )}

        {/* Blue Horizontal Rule */}
        <div className="mt-5 border-t-[1.5px] border-blue-700" />

        {/* 3-Column Metadata: Bill To | Ship To | Invoice # & PO */}
        <div className="mt-3 grid grid-cols-12 gap-4 text-[12px] leading-snug">
          <div className="col-span-4">
            <div className="font-semibold">{doc.billToLabel || 'Bill To'}</div>
            <div className="font-bold mt-0.5">{doc.clientCompany}</div>
            <div className="whitespace-pre-line">{doc.clientAddress}</div>
          </div>

          <div className="col-span-4 flex flex-col justify-between">
            {doc.showShipTo ? (
              <div>
                <div className="font-semibold">Ship To</div>
                {doc.shipToName && <div className="font-bold mt-0.5">{doc.shipToName}</div>}
                <div className="whitespace-pre-line mt-0.5">{doc.shipToAddress}</div>
              </div>
            ) : (
              <div />
            )}
            <div className="mt-3">
              <span className="font-semibold">Due Date</span>{' '}
              <span className="ml-2 font-mono-tabular">{doc.dueDate}</span>
            </div>
          </div>

          <div className="col-span-4 space-y-1">
            <div className="grid grid-cols-12">
              <span className="col-span-6 font-semibold">Invoice #</span>
              <span className="col-span-6 font-mono-tabular">{doc.invoiceNumber}</span>
            </div>
            <div className="grid grid-cols-12">
              <span className="col-span-6 font-semibold">Invoice Date</span>
              <span className="col-span-6 font-mono-tabular">{doc.invoiceDate}</span>
            </div>
            <div className="grid grid-cols-12">
              <span className="col-span-6 font-semibold">P.O.</span>
              <span className="col-span-6 font-mono-tabular">{doc.poDate}</span>
            </div>
            <div className="grid grid-cols-12 pt-2">
              <span className="col-span-6 font-semibold">P.O.#</span>
              <span className="col-span-6 font-mono-tabular">{doc.poNumber}</span>
            </div>
          </div>
        </div>

        {/* Blue Rule Above Table */}
        <div className="mt-6 border-t-[1.5px] border-blue-700" />

        {/* Table Header */}
        <div className="grid grid-cols-12 py-2 font-bold text-[12px] border-b-[1.5px] border-blue-700">
          <div className="col-span-1">QTY</div>
          <div className="col-span-6">DESCRIPTION</div>
          <div className="col-span-3 text-right pr-4">UNIT PRICE</div>
          <div className="col-span-2 text-right">AMOUNT</div>
        </div>

        {/* Line Items */}
        <div className="mt-3 space-y-4">
          {doc.items.map((item) => {
            const lineAmount = (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);
            return (
              <div key={item.id} className="grid grid-cols-12 items-start text-[12px]">
                <div className="col-span-1 font-mono-tabular">{item.qty}</div>
                <div className="col-span-6 pr-3">
                  <div className="font-bold">{item.name}</div>
                  {item.specs && (
                    <div className="mt-1 pl-3 whitespace-pre-line text-[11px] leading-snug">
                      {item.specs}
                    </div>
                  )}
                </div>
                <div className="col-span-3 text-right pr-4 font-mono-tabular">
                  {formatCurrency(item.unitPrice, prefix)}
                </div>
                <div className="col-span-2 text-right font-mono-tabular">
                  {formatCurrency(lineAmount, prefix)}
                </div>
              </div>
            );
          })}
        </div>

        {/* Sub Total, Sales Tax, Invoice Total */}
        <div className="mt-12 flex justify-end">
          <div className="w-[340px] space-y-1.5 text-[12.5px]">
            <div className="flex justify-between">
              <span className="font-bold">Sub Total</span>
              <span className="font-mono-tabular">{formatCurrency(totals.subtotal, prefix)}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-bold">Sales Tax {doc.taxRate ? `(${doc.taxRate}%)` : ''}</span>
              <span className="font-mono-tabular">
                {totals.taxDue > 0 ? formatCurrency(totals.taxDue, prefix) : ''}
              </span>
            </div>
            {totals.otherFee !== 0 && (
              <div className="flex justify-between">
                <span className="font-bold">Other</span>
                <span className="font-mono-tabular">{formatCurrency(totals.otherFee, prefix)}</span>
              </div>
            )}
            <div className="flex justify-between pt-1 font-bold text-[13px]">
              <span>Invoice Total</span>
              <span className="font-mono-tabular">{formatCurrency(totals.totalDue, prefix)}</span>
            </div>
          </div>
        </div>

        {/* Stamp & Sales Manager Signature (Shown on Surya Masa Mandiri & when user adds stamp/TTD) */}
        {showSignatureArea && (
          <div className="mt-12 flex justify-end pr-6">
            <div className="w-64 text-right relative">
              <div className="relative h-24 flex items-center justify-end">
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
                    className="max-h-20 max-w-[150px] object-contain z-20 relative"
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
              <div className="border-t border-black pt-1 font-serif text-[12px] text-slate-800">
                {doc.signatoryTitle || 'Sales Manager'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Blue Rule & Terms */}
      <div className="mt-8">
        <div className="border-t-[1.5px] border-blue-700 mb-3" />
        <div className="pl-12 text-[12px] leading-relaxed">
          <div className="font-bold">{doc.notesTitle || 'Terms & Conditions'}</div>
          <div className="whitespace-pre-line mt-0.5">
            {doc.termsText ||
              `Payment is due within 15 days\nPlease make checks payable to : ${doc.sellerName}`}
          </div>
        </div>
      </div>
    </div>
  );
};
