import React from 'react';
import { ReceiptData } from '../types';

interface ReceiptPreviewProps {
  data: ReceiptData;
}

const ReceiptPreview: React.FC<ReceiptPreviewProps> = ({ data }) => {
  const total = data.items.reduce((sum, item) => sum + (item.cost * item.quantity), 0);

  return (
    <div 
      id="receipt-preview"
      className="bg-white p-8 md:p-12 shadow-2xl rounded-xl w-full max-w-2xl mx-auto min-h-[800px] relative overflow-hidden flex flex-col justify-between"
    >
      {/* Brand Background Texture (Abstract CSS shape) */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500 opacity-5 rounded-bl-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-500 opacity-5 rounded-tr-full pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 mb-8">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
             {/* Logo */}
             <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-sm border border-gray-100 overflow-hidden">
                <img src="https://res.cloudinary.com/dsmezexhc/image/upload/v1770728678/bblogo_gra_upachd.png" alt="BallotBase Logo" className="w-full h-full object-contain" />
             </div>
             <div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight">BallotBase</h1>
                <p className="text-brand-600 text-sm font-medium">Secure Voting Platforms</p>
             </div>
          </div>
          <div className="text-right">
            <h2 className="text-4xl font-light text-gray-300 uppercase tracking-widest">{data.documentType}</h2>
            <p className="text-gray-500 mt-1">#{data.invoiceNumber}</p>
            <p className="text-gray-500 text-sm">{data.date}</p>
          </div>
        </div>
      </div>

      {/* Bill To & From */}
      <div className="grid grid-cols-2 gap-8 mb-8 relative z-10">
        <div>
          <h3 className="text-xs font-bold text-gray-400 uppercase mb-2">From</h3>
          <p className="font-bold text-gray-800">BallotBase Inc.</p>
          <p className="text-gray-600 text-sm">Ho, Ghana</p>
          <p className="text-brand-600 text-sm mt-1">support@ballotbase.site</p>
        </div>
        <div className="text-right">
          <h3 className="text-xs font-bold text-gray-400 uppercase mb-2">Bill To</h3>
          {data.client.name ? (
            <>
              <p className="font-bold text-gray-800">{data.client.name}</p>
              <p className="text-gray-600 text-sm">{data.client.email}</p>
              <p className="text-gray-600 text-sm">{data.client.address}</p>
              <p className="text-gray-600 text-sm">{data.client.city} {data.client.zip}</p>
            </>
          ) : (
            <p className="text-gray-400 italic">No client selected</p>
          )}
        </div>
      </div>

      {/* Items Table */}
      <div className="mb-8 relative z-10 flex-grow">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-brand-100">
              <th className="text-left py-3 text-xs font-bold text-gray-500 uppercase">Service / Description</th>
              <th className="text-center py-3 text-xs font-bold text-gray-500 uppercase w-16">Qty</th>
              <th className="text-right py-3 text-xs font-bold text-gray-500 uppercase w-24">Price</th>
              <th className="text-right py-3 text-xs font-bold text-gray-500 uppercase w-24">Total</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {data.items.length > 0 ? (
              data.items.map((item) => (
                <tr key={item.id} className="border-b border-gray-100 last:border-0">
                  <td className="py-4 text-gray-700">
                    <span className="block font-medium">{item.description || 'Item description'}</span>
                  </td>
                  <td className="py-4 text-center text-gray-600">{item.quantity}</td>
                  <td className="py-4 text-right text-gray-600">₵{item.cost.toFixed(2)}</td>
                  <td className="py-4 text-right font-medium text-gray-800">₵{(item.quantity * item.cost).toFixed(2)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="py-8 text-center text-gray-400 italic">
                  No services added yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex justify-end mb-12 relative z-10">
        <div className="w-1/2 md:w-1/3">
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-600 text-sm">Subtotal</span>
            <span className="text-gray-800 font-medium">₵{total.toFixed(2)}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
             <span className="text-gray-600 text-sm">Tax (0%)</span>
             <span className="text-gray-800 font-medium">₵0.00</span>
          </div>
          <div className="flex justify-between py-4">
             <span className="text-brand-800 font-bold text-lg">Total</span>
             <span className="text-brand-600 font-bold text-2xl">₵{total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Footer / Signature */}
      <div className="relative z-10 mt-auto">
        <div className="flex justify-between items-end">
          <div className="text-xs text-gray-400 max-w-xs">
            {data.notes && (
                <div className="mb-4">
                    <p className="font-bold uppercase mb-1">Notes</p>
                    <p>{data.notes}</p>
                </div>
            )}
            <p>Thank you for choosing BallotBase for your election needs.</p>
          </div>
          
          <div className="text-center">
            {data.signatureDataUrl ? (
              <img src={data.signatureDataUrl} alt="Signature" className="h-16 mb-2 mx-auto" />
            ) : (
              <div className="h-16 w-32 mb-2"></div>
            )}
            <div className="border-t border-gray-300 w-48 mx-auto pt-1">
              <p className="text-xs text-gray-400 uppercase tracking-wider">Authorized Signature</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReceiptPreview;