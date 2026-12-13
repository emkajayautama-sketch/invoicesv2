import React from 'react';
import { normalizeLegacyModelId } from '../data/presets';
import { InvoiceDocument } from '../types/invoice';
import { Model1ClassicBoxed } from './templates/Model1ClassicBoxed';
import { Model2DualFaktur } from './templates/Model2DualFaktur';
import { Model2UnboxedTaxed } from './templates/Model2UnboxedTaxed';
import { Model3CourierOrange } from './templates/Model3CourierOrange';
import { Model4ImportOriginal } from './templates/Model4ImportOriginal';
import { Model5KwitansiMeterai } from './templates/Model5KwitansiMeterai';

interface InvoicePreviewProps {
  doc: InvoiceDocument;
  zoom: number;
}

export const InvoicePreview: React.FC<InvoicePreviewProps> = ({ doc, zoom }) => {
  const modelId = normalizeLegacyModelId(doc.templateModel);

  const renderTemplate = () => {
    switch (modelId) {
      case 'classic-boxed':
        return <Model1ClassicBoxed doc={doc} />;
      case 'unboxed-taxed':
        return <Model2UnboxedTaxed doc={doc} />;
      case 'dual-faktur-blue':
      case 'dual-faktur-red':
        return <Model2DualFaktur doc={{ ...doc, templateModel: modelId }} />;
      case 'courier-persada':
      case 'courier-surya':
      case 'courier-centered':
        return <Model3CourierOrange doc={{ ...doc, templateModel: modelId }} />;
      case 'import-original':
        return <Model4ImportOriginal doc={doc} />;
      case 'kwitansi-klasik':
      case 'kwitansi-paperline':
        return <Model5KwitansiMeterai doc={{ ...doc, templateModel: modelId }} />;
      default:
        return <Model1ClassicBoxed doc={doc} />;
    }
  };

  return (
    <div className="print-only-container flex justify-center items-start w-full">
      <div
        className="print-sheet bg-white shadow-sm border border-slate-200 origin-top transition-transform duration-150"
        style={{
          width: '794px',
          transform: `scale(${zoom})`,
          marginBottom: zoom < 1 ? `-${(1 - zoom) * 1050}px` : '0px',
        }}
      >
        {renderTemplate()}
      </div>
    </div>
  );
};
