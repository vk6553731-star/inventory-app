import React, { useState } from 'react';
import { Trash2, Plus, Search, HelpCircle, AlertTriangle, ShieldAlert, Tag, Layers, CheckCircle } from 'lucide-react';

interface DiscontinuedModelManagerProps {
  products: any[];
  discontinuedModels: any[];
  onUpdate: () => void;
}

export function DiscontinuedModelManager({ products, discontinuedModels, onUpdate }: DiscontinuedModelManagerProps) {
  const [typedModel, setTypedModel] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  
  // Two modes: 'discontinued' or 'custom' status
  const [mode, setMode] = useState<'discontinued' | 'custom'>('discontinued');
  const [customLabel, setCustomLabel] = useState('');

  // Get all unique model numbers from existing products
  const availableModels = Array.from(new Set(products.map((p: any) => p.model_no)))
    .filter(Boolean)
    .sort() as string[];

  // Filter models for selection dropdown based on typed input
  const suggModels = typedModel.trim() 
    ? availableModels.filter(m => m.toLowerCase().includes(typedModel.toLowerCase()))
    : [];

  const handleAddModelStatus = async (modelName: string) => {
    const finalModel = modelName.trim().toUpperCase();
    if (!finalModel) {
      setError("Please select or type a valid model code");
      return;
    }

    const label = mode === 'discontinued' ? 'DISCONTINUED' : customLabel.trim().toUpperCase();
    if (mode === 'custom' && !label) {
      setError("Please write down what you want to mention on this model");
      return;
    }

    try {
      setError(null);
      setSuccess(false);
      const res = await fetch('/api/discontinued-models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model_no: finalModel, status_label: label })
      });

      if (res.ok) {
        setTypedModel('');
        setCustomLabel('');
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
        onUpdate();
      } else {
        const errData = await res.json();
        setError(errData.error || "Failed to update model status.");
      }
    } catch (e: any) {
      console.error(e);
      setError("An error occurred. Please try again.");
    }
  };

  const handleRemoveDiscontinued = async (id: number) => {
    try {
      const res = await fetch(`/api/discontinued-models/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        onUpdate();
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to remove discontinued status.");
      }
    } catch (e) {
      console.error(e);
      alert("An error occurred while deleting.");
    }
  };

  const filteredDiscontinued = discontinuedModels.filter((item: any) => 
    item.model_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.status_label || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left panel: Add Discontinued/Custom Status Model */}
      <div className="lg:col-span-1 bg-white p-7 rounded-2xl border border-slate-200/80 shadow-[0_4px_24px_-10px_rgba(0,0,0,0.04)] flex flex-col gap-6">
        <div>
          <h4 className="text-base font-black text-slate-900 uppercase tracking-tight">Model Highlight Status Manager</h4>
          <p className="text-xs text-slate-500 mt-1">Configure status mentions across all product category listings and tables instantly.</p>
        </div>

        {/* Dual Mode Selectors */}
        <div className="grid grid-cols-2 gap-2 bg-slate-100/80 p-1.5 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setMode('discontinued');
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all select-none ${
              mode === 'discontinued'
                ? "bg-rose-600 text-white shadow-md shadow-rose-200"
                : "text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
            }`}
          >
            <ShieldAlert size={14} />
            Discontinued
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('custom');
              setError(null);
            }}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all select-none ${
              mode === 'custom'
                ? "bg-[#116298] text-white shadow-md shadow-[#116298]/20"
                : "text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
            }`}
          >
            <Tag size={14} />
            Custom Text
          </button>
        </div>

        <div className="space-y-4">
          {/* Model selection/type input */}
          <div className="relative">
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Model Number:</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Type or select model number..."
                value={typedModel}
                onChange={(e) => {
                  setTypedModel(e.target.value);
                  setError(null);
                }}
                className={`w-full text-xs font-bold px-4 py-3 border rounded-xl outline-none transition-all uppercase ${
                  mode === 'discontinued'
                    ? "bg-rose-50/40 border-rose-100 text-rose-950 placeholder-rose-300 focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500"
                    : "bg-indigo-50/40 border-indigo-100 text-slate-900 placeholder-indigo-300 focus:ring-2 focus:ring-[#116298]/10 focus:border-[#116298]"
                }`}
              />
              {typedModel && (
                <button 
                  onClick={() => setTypedModel('')}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black ${
                    mode === 'discontinued' ? 'text-rose-400 hover:text-rose-600' : 'text-[#116298] hover:text-[#0f5482]'
                  }`}
                >
                  CLEAR
                </button>
              )}
            </div>

            {/* Suggestions Box */}
            {suggModels.length > 0 && (
              <div className="absolute z-30 w-full mt-1.5 max-h-48 overflow-y-auto bg-white border border-slate-200 shadow-xl rounded-xl divide-y divide-slate-50 custom-scrollbar">
                {suggModels.map((model) => (
                  <button
                    key={model}
                    type="button"
                    onClick={() => {
                      setTypedModel(model);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-xs font-bold transition-colors uppercase ${
                      mode === 'discontinued' 
                        ? 'text-rose-900 hover:bg-rose-55 hover:text-rose-700' 
                        : 'text-slate-700 hover:bg-indigo-50 hover:text-[#116298]'
                    }`}
                  >
                    {model}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Custom Status Input field (Only when mode is Custom Highlight) */}
          {mode === 'custom' && (
            <div className="space-y-1">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Custom Status/Mention Text:</label>
              <input
                type="text"
                placeholder="e.g. LIMITED RUN, OUT OF STOCK, ON REQUEST"
                value={customLabel}
                onChange={(e) => {
                  setCustomLabel(e.target.value);
                  setError(null);
                }}
                className="w-full text-xs font-bold px-4 py-3 bg-white border border-slate-200 hover:border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-[#116298]/10 focus:border-[#116298] transition-all uppercase placeholder-slate-400 text-slate-800"
              />
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-100/60 rounded-xl text-xs text-rose-600 font-bold">
              <AlertTriangle size={15} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-center justify-center gap-1.5 p-3 bg-emerald-50 border border-emerald-100/60 rounded-xl text-xs text-emerald-600 font-bold">
              <CheckCircle size={15} />
              <span>Model status saved successfully!</span>
            </div>
          )}

          <button
            onClick={() => handleAddModelStatus(typedModel)}
            className={`w-full py-3 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md flex items-center justify-center gap-2 ${
              mode === 'discontinued'
                ? "bg-rose-600 hover:bg-rose-700 shadow-rose-100"
                : "bg-[#116298] hover:bg-[#0f5482] shadow-[#116298]/10"
            }`}
          >
            <Plus size={16} />
            {mode === 'discontinued' ? 'Set Discontinued' : 'Set Custom Status'}
          </button>
        </div>

        {/* Informative Banner */}
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex gap-3">
          <Layers size={18} className="text-slate-400 flex-shrink-0 mt-0.5" />
          <div className="text-[11px] leading-relaxed text-slate-600 font-medium">
            <p className="font-black uppercase tracking-wider mb-1 text-slate-800">Dynamic UI Mentions</p>
            When matching models are shown, their status banner will automatically display in live reports, stock checks, and form planners to safeguard inventory tracking.
          </div>
        </div>
      </div>

      {/* Right panel: Active Models Highlighting Board */}
      <div className="lg:col-span-2 bg-white p-7 rounded-2xl border border-slate-200/80 shadow-[0_4px_24px_-10px_rgba(0,0,0,0.04)] flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-base font-black text-slate-900 uppercase tracking-tight">Active Models Highlighting Board</h4>
            <p className="text-xs text-slate-500 mt-1">Currently customized model status and highlight labels.</p>
          </div>
          
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search status directory..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs font-bold pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200/60 text-slate-800 placeholder-slate-400 rounded-xl outline-none focus:bg-white focus:border-[#116298] focus:ring-4 focus:ring-[#116298]/5 transition-all"
            />
          </div>
        </div>

        {filteredDiscontinued.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-slate-100 rounded-2xl">
            <Tag className="text-slate-300 w-10 h-10 mb-2" />
            <p className="text-xs text-slate-400 font-semibold italic">No active model highlight tags found</p>
          </div>
        ) : (
          <div className="overflow-hidden border border-slate-200/65 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Model Link</th>
                  <th className="px-6 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Applied Mention Badge</th>
                  <th className="px-6 py-3.5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDiscontinued.map((item: any) => {
                  const label = (item.status_label || "DISCONTINUED").toUpperCase();
                  const isDisc = label === "DISCONTINUED";
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="text-xs font-black text-slate-900 uppercase tracking-wide">{item.model_no}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-2.5 py-1 text-[9px] font-black rounded-lg uppercase border shadow-[2px_2px_8px_rgba(0,0,0,0.01)] ${
                          isDisc 
                            ? 'bg-rose-50 text-rose-600 border-rose-100/65' 
                            : 'bg-indigo-50 text-[#116298] border-indigo-100/65'
                        }`}>
                          {label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleRemoveDiscontinued(item.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                          title="Remove custom status highlight"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
