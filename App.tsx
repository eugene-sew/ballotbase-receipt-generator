import React, { useState, useCallback } from 'react';
import { Plus, Trash2, Download, Send, Sparkles, Loader2 } from 'lucide-react';
import { ReceiptData, ReceiptItem, ClientInfo, SendingStatus } from './types';
import ReceiptPreview from './components/ReceiptPreview';
import SignatureCanvas from './components/SignatureCanvas';
import { sendReceiptEmail } from './services/emailService';
import { expandDescription } from './services/geminiService';

const initialData: ReceiptData = {
  invoiceNumber: `INV-${Math.floor(Math.random() * 10000)}`,
  documentType: 'RECEIPT',
  date: new Date().toISOString().split('T')[0],
  client: {
    name: '',
    email: '',
    address: '',
    city: '',
    zip: ''
  },
  items: [
    { id: '1', description: 'Annual License Fee', quantity: 1, cost: 500 }
  ],
  signatureDataUrl: null,
  notes: 'Payment due within 30 days.'
};

const App: React.FC = () => {
  const [data, setData] = useState<ReceiptData>(initialData);
  const [status, setStatus] = useState<SendingStatus>(SendingStatus.IDLE);
  const [aiLoading, setAiLoading] = useState<string | null>(null);

  const updateClient = (field: keyof ClientInfo, value: string) => {
    setData(prev => ({ ...prev, client: { ...prev.client, [field]: value } }));
  };

  const addItem = () => {
    const newItem: ReceiptItem = {
      id: Date.now().toString(),
      description: '',
      quantity: 1,
      cost: 0
    };
    setData(prev => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const updateItem = (id: string, field: keyof ReceiptItem, value: any) => {
    setData(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const deleteItem = (id: string) => {
    setData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }));
  };

  const enhanceItemDescription = async (id: string, currentText: string) => {
    if(!currentText) return;
    setAiLoading(id);
    const newText = await expandDescription(currentText);
    updateItem(id, 'description', newText);
    setAiLoading(null);
  };

  const handleDownload = () => {
    // Uses the print dialog but we frame it as "Download PDF"
    window.print();
  };

  const handleSendEmail = async () => {
    if (!data.client.email) {
      alert("Please enter a client email address.");
      return;
    }

    setStatus(SendingStatus.SENDING);
    try {
      await sendReceiptEmail(data);
      setStatus(SendingStatus.SUCCESS);
      setTimeout(() => setStatus(SendingStatus.IDLE), 3000);
    } catch (e: any) {
      console.error(e);
      alert(`Error sending email: ${e.message}`);
      setStatus(SendingStatus.ERROR);
      setTimeout(() => setStatus(SendingStatus.IDLE), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row text-gray-800">
      
      {/* LEFT: Editor Panel (Hidden on Print) */}
      <div className="w-full md:w-5/12 lg:w-4/12 bg-white border-r border-gray-200 h-auto md:h-screen overflow-y-auto p-6 no-print shadow-xl z-20">
        <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded flex items-center justify-center overflow-hidden">
                <img src="https://res.cloudinary.com/dsmezexhc/image/upload/v1770728678/bblogo_gra_upachd.png" alt="B" className="w-full h-full object-contain" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">Receipt Gen</h2>
        </div>



        <div className="space-y-8">
          
          {/* Section: Metadata */}
          <div className="space-y-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
            {/* Document Type Toggle */}
            <div className="flex bg-gray-200 p-1 rounded-lg">
              {(['RECEIPT', 'INVOICE', 'QUOTE'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setData(prev => ({ ...prev, documentType: type }))}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
                    data.documentType === type 
                      ? 'bg-white text-brand-600 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Invoice #</label>
              <input 
                type="text" 
                value={data.invoiceNumber}
                onChange={(e) => setData(prev => ({ ...prev, invoiceNumber: e.target.value }))}
                className="w-full text-sm bg-transparent border-b border-gray-300 focus:border-brand-500 focus:outline-none py-1"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase mb-1">Date</label>
              <input 
                type="date" 
                value={data.date}
                onChange={(e) => setData(prev => ({ ...prev, date: e.target.value }))}
                className="w-full text-sm bg-transparent border-b border-gray-300 focus:border-brand-500 focus:outline-none py-1"
              />
            </div>
          </div>
          </div>

          {/* Section: Client Info */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-900 border-l-4 border-brand-500 pl-2">Client Details</h3>
            <div className="grid grid-cols-1 gap-4">
              <input 
                placeholder="Client Name" 
                className="input-field"
                value={data.client.name}
                onChange={(e) => updateClient('name', e.target.value)}
              />
              <input 
                placeholder="Email Address" 
                type="email"
                className="input-field"
                value={data.client.email}
                onChange={(e) => updateClient('email', e.target.value)}
              />
              <input 
                placeholder="Street Address" 
                className="input-field"
                value={data.client.address}
                onChange={(e) => updateClient('address', e.target.value)}
              />
              <div className="grid grid-cols-2 gap-2">
                <input 
                  placeholder="City" 
                  className="input-field"
                  value={data.client.city}
                  onChange={(e) => updateClient('city', e.target.value)}
                />
                <input 
                  placeholder="ZIP / Postal" 
                  className="input-field"
                  value={data.client.zip}
                  onChange={(e) => updateClient('zip', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section: Services */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-gray-900 border-l-4 border-brand-500 pl-2">Services & Costs (Cedis)</h3>
                <button onClick={addItem} className="text-brand-600 hover:text-brand-800 text-xs font-bold flex items-center gap-1">
                    <Plus size={14} /> Add Item
                </button>
            </div>
            
            <div className="space-y-3">
              {data.items.map((item) => (
                <div key={item.id} className="bg-gray-50 p-3 rounded-lg border border-gray-100 group">
                    <div className="flex gap-2 mb-2">
                        <div className="relative flex-grow">
                            <input 
                                placeholder="Service description..." 
                                className="w-full text-sm bg-white border border-gray-200 rounded p-2 focus:ring-1 focus:ring-brand-500 outline-none pr-8"
                                value={item.description}
                                onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                            />
                            <button 
                                onClick={() => enhanceItemDescription(item.id, item.description)}
                                disabled={aiLoading === item.id}
                                className="absolute right-2 top-2 text-brand-400 hover:text-brand-600 transition-colors"
                                title="Use AI to improve description"
                            >
                                {aiLoading === item.id ? <Loader2 size={14} className="animate-spin"/> : <Sparkles size={14} />}
                            </button>
                        </div>
                    </div>
                    <div className="flex gap-2 items-center">
                        <div className="w-20">
                            <label className="text-[10px] text-gray-400 uppercase">Qty</label>
                            <input 
                                type="number" 
                                className="w-full text-sm bg-white border border-gray-200 rounded p-1"
                                value={item.quantity}
                                onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                            />
                        </div>
                        <div className="w-24">
                            <label className="text-[10px] text-gray-400 uppercase">Cost (₵)</label>
                            <input 
                                type="number" 
                                className="w-full text-sm bg-white border border-gray-200 rounded p-1"
                                value={item.cost}
                                onChange={(e) => updateItem(item.id, 'cost', parseFloat(e.target.value) || 0)}
                            />
                        </div>
                        <div className="flex-grow text-right pt-4 text-sm font-semibold text-gray-600">
                            ₵{(item.quantity * item.cost).toFixed(2)}
                        </div>
                        <button 
                            onClick={() => deleteItem(item.id)}
                            className="text-red-400 hover:text-red-600 mt-4 p-1"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section: Signature */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-gray-900 border-l-4 border-brand-500 pl-2">Authorization</h3>
            <SignatureCanvas 
                onSave={(url) => setData(prev => ({ ...prev, signatureDataUrl: url }))} 
            />
          </div>

          {/* Actions */}
          <div className="pt-6 border-t border-gray-200 sticky bottom-0 bg-white pb-6">
            <div className="grid grid-cols-2 gap-3">
                <button 
                    onClick={handleDownload}
                    className="flex items-center justify-center gap-2 py-3 px-4 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium transition-all"
                >
                    <Download size={18} /> Download PDF
                </button>
                <button 
                    onClick={handleSendEmail}
                    disabled={status === SendingStatus.SENDING || status === SendingStatus.SUCCESS}
                    className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-white font-medium transition-all ${
                        status === SendingStatus.SUCCESS ? 'bg-green-600' :
                        status === SendingStatus.ERROR ? 'bg-red-600' :
                        'bg-brand-600 hover:bg-brand-700'
                    }`}
                >
                    {status === SendingStatus.SENDING ? (
                        <Loader2 size={18} className="animate-spin" />
                    ) : status === SendingStatus.SUCCESS ? (
                        <>Sent!</>
                    ) : (
                        <><Send size={18} /> Email {data.documentType === 'RECEIPT' ? 'Receipt' : data.documentType === 'INVOICE' ? 'Invoice' : 'Quote'}</>
                    )}
                </button>
            </div>
            {status === SendingStatus.SUCCESS && (
                <p className="text-center text-xs text-green-600 mt-2">{data.documentType === 'RECEIPT' ? 'Receipt' : data.documentType === 'INVOICE' ? 'Invoice' : 'Quote'} emailed to {data.client.email}</p>
            )}
          </div>
          
        </div>
      </div>

      {/* RIGHT: Live Preview */}
      <div className="w-full md:w-7/12 lg:w-8/12 bg-gray-200 p-8 overflow-y-auto flex items-center justify-center min-h-screen">
         <div className="scale-[0.8] lg:scale-[0.9] origin-top md:origin-center transform transition-all w-full">
            <ReceiptPreview data={data} />
         </div>
      </div>

      {/* Global Styles for Inputs */}
      <style>{`
        .input-field {
            width: 100%;
            font-size: 0.875rem;
            padding: 0.5rem;
            border: 1px solid #e5e7eb;
            border-radius: 0.375rem;
            transition: all 0.2s;
        }
        .input-field:focus {
            outline: none;
            border-color: #0d9488;
            box-shadow: 0 0 0 1px #0d9488;
        }
      `}</style>
    </div>
  );
};

export default App;