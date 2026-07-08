import React, { useState } from 'react';
import { LayoutGrid, Search, ChevronRight, FileSpreadsheet, Box, X } from 'lucide-react';
import { motion } from 'motion/react';
import ExcelJS from 'exceljs';

interface ColumnerReportProps {
  products: any[];
  inventory: any[];
  bookings: any[];
  stores: any[];
  onRefresh: () => void;
}

const ImagePreview = ({ src, onClose }: { src: string | null, onClose: () => void }) => {
  if (!src) return null;
  return (
    <div 
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm cursor-zoom-out" 
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }} 
        animate={{ scale: 1, opacity: 1 }} 
        className="relative bg-white p-2 rounded-xl shadow-2xl max-w-[95vw] max-h-[95vh] flex items-center justify-center"
      >
        <img 
          src={src} 
          alt="Preview" 
          className="max-w-full max-h-[90vh] object-contain rounded-lg" 
          referrerPolicy="no-referrer" 
        />
        <button 
          className="absolute -top-3 -right-3 w-8 h-8 bg-white text-gray-900 rounded-full flex items-center justify-center shadow-lg border border-gray-100 hover:bg-gray-50 transition-colors"
          onClick={(e) => { e.stopPropagation(); onClose(); }}
        >
          <X size={18} />
        </button>
      </motion.div>
    </div>
  );
};

export function ColumnerReport({ products, inventory, bookings, stores, onRefresh }: ColumnerReportProps) {
  const [searchBy, setSearchBy] = useState('');
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [showBranchSelector, setShowBranchSelector] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const COLUMNER_STORES = [
    { id: 'ART GD', label: 'ART GD' },
    { id: 'ART SR', label: 'ART SR' },
    { id: 'AMB SR', label: 'AMB SR' },
    { id: 'AMB GD', label: 'AMB GD' },
    { id: 'AKT GD', label: 'AKT GD' },
    { id: 'AKT SR', label: 'AKT SR' },
    { id: 'IND GD', label: 'IND GD' },
    { id: 'IND SR', label: 'IND SR' },
    { id: 'BOOKING', label: 'BOOKED' },
    { id: '7/26', label: 'AMB M12' },
    { id: 'MNSR GD', label: 'M1112' }
  ];

  const normalizeStoreId = (rawId: string) => {
    if (rawId === 'AMB M12') return '7/26';
    if (rawId === 'M1112') return 'MNSR GD';
    return rawId;
  };

  // Convert image URL to base64 for Excel export using utility
  const getBase64ImageFromURL = (url: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.setAttribute("crossOrigin", "anonymous");
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0);
        const dataURL = canvas.toDataURL("image/png");
        resolve(dataURL.replace(/^data:image\/(png|jpg|jpeg);base64,/, ""));
      };
      img.onerror = (error) => {
        reject(error);
      };
      img.src = url;
    });
  };

  // Pivot data for store-wise report
  const productPivot: Record<string, any> = {};

  products.forEach((p: any) => {
    productPivot[p.id] = {
      product: p,
      stock: {}
    };
    COLUMNER_STORES.forEach(s => {
      productPivot[p.id].stock[s.id] = 0;
    });
  });

  inventory.forEach((item: any) => {
    const normStoreId = normalizeStoreId(item.store_id);
    const key = `${item.product_id}`;
    if (productPivot[key]) {
      productPivot[key].stock[normStoreId] = (productPivot[key].stock[normStoreId] || 0) + item.quantity;
    }
  });

  const pivotedData = Object.values(productPivot);

  // Filter pivoted data
  const filteredData = pivotedData.filter(({ product, stock }: any) => {
    const term = searchBy.toLowerCase();
    const matchesSearch = !searchBy ? true : (
      product.model_no.toLowerCase().includes(term) ||
      (product.leather_colour || '').toLowerCase().includes(term) ||
      (product.product_category || '').toLowerCase().includes(term) ||
      (product.spec_2 || '').toLowerCase().includes(term)
    );

    const matchesBranch = selectedBranches.length === 0 ? true : (
      selectedBranches.some(b => (stock[b] || 0) > 0)
    );

    return matchesSearch && matchesBranch;
  });

  const visibleStores = selectedBranches.length === 0 
    ? COLUMNER_STORES 
    : COLUMNER_STORES.filter(s => selectedBranches.includes(s.id));

  const handleExportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Columner Report');

    // Header structure
    const headers = ['#', 'Image', 'Model No', 'Colour Code', 'Category', 'Spec'];
    visibleStores.forEach(s => {
      headers.push(s.label);
      headers.push(`${s.label}(Amount)`);
    });
    headers.push('Total Stock');
    headers.push('Total Amount');

    const headerRow = worksheet.addRow(headers);
    headerRow.font = { bold: true };
    headerRow.height = 26;

    for (let i = 0; i < filteredData.length; i++) {
      const rowItem: any = filteredData[i];
      const p = rowItem.product;
      const rdpVal = parseFloat(p.rdp || '0');

      let physicalSum = 0;
      COLUMNER_STORES.forEach(st => {
        if (st.id !== 'BOOKING') {
          physicalSum += (rowItem.stock[st.id] || 0);
        }
      });
      const totalStock = physicalSum;
      const totalAmt = totalStock * rdpVal;

      const rowVals: any[] = [
        i + 1,
        '', // Image placeholder
        p.model_no,
        p.leather_colour || 'NA',
        p.product_category || 'NA',
        p.spec_2 || p.model_no
      ];

      visibleStores.forEach(s => {
        const q = rowItem.stock[s.id] || 0;
        rowVals.push(q);
        rowVals.push(q * rdpVal);
      });

      rowVals.push(totalStock);
      rowVals.push(totalAmt);

      const addedRow = worksheet.addRow(rowVals);
      addedRow.height = 60;

      // Add image to Excel if possible
      if (p.image_url) {
        try {
          const rawBase64 = await getBase64ImageFromURL(p.image_url);
          const imageId = workbook.addImage({
            base64: rawBase64,
            extension: 'png'
          });
          worksheet.addImage(imageId, {
            tl: { col: 1, row: i + 1 },
            ext: { width: 70, height: 50 }
          });
        } catch (err) {
          console.error("Excel export image render error:", err);
        }
      }
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `Columner_Report.xlsx`;
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  const toggleBranch = (id: string) => {
    if (selectedBranches.includes(id)) {
      setSelectedBranches(selectedBranches.filter(b => b !== id));
    } else {
      setSelectedBranches([...selectedBranches, id]);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in animate-duration-300">
      {/* Search & Filter card in EXACT MainReport style */}
      <div className="bg-white rounded-xl border border-[#e2edf9] shadow-sm relative z-35">
        <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h2 className="text-xl font-black text-[#cc181e] uppercase tracking-tight font-sans flex items-center gap-2">
            <LayoutGrid size={24} className="text-[#cc181e]" />
            COLUMNER REPORT
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <button 
              onClick={handleExportExcel}
              className="flex items-center gap-2 px-4 py-2 bg-[#2d3748] hover:bg-gray-800 text-white rounded text-xs font-black uppercase transition-all shadow-sm cursor-pointer select-none"
            >
              <FileSpreadsheet size={14} />
              Export To Excel
            </button>
          </div>
        </div>

        <div className="p-6 bg-white rounded-b-xl">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
            {/* Branch Selector Dropdown */}
            <div className="flex-1 min-w-0 relative z-[25]">
              <button 
                onClick={() => setShowBranchSelector(!showBranchSelector)}
                className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded outline-none text-left flex items-center justify-between text-gray-700 text-xs font-bold transition-all hover:bg-gray-50/50"
              >
                <span className="truncate flex items-center gap-1.5">
                  {selectedBranches.length === 0 ? (
                    <span className="inline-flex items-center bg-gray-100 hover:bg-gray-200 text-gray-650 px-2 py-0.5 rounded text-[10px] font-black tracking-tight border border-gray-200 gap-1">
                      <span className="text-gray-400 font-bold">×</span> Branch - All
                    </span>
                  ) : (
                    <span className="inline-flex items-center bg-[#116298] text-white px-2 py-0.5 rounded text-[10px] font-black">
                      {selectedBranches.length} Branches Selected
                    </span>
                  )}
                </span>
                <ChevronRight size={14} className={`text-gray-400 transition-transform flex-shrink-0 ${showBranchSelector ? 'rotate-90' : ''}`} />
              </button>
              
              {showBranchSelector && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-50 p-2.5 max-h-64 overflow-y-auto">
                  <div className="grid grid-cols-2 gap-1">
                    <button 
                      onClick={() => setSelectedBranches([])}
                      className="col-span-2 text-left px-3 py-1.5 text-[10px] font-black text-blue-600 hover:bg-blue-50 rounded uppercase tracking-wider"
                    >
                      Clear All Filter (Branch - All)
                    </button>
                    {COLUMNER_STORES.map(s => (
                      <label key={s.id} className="flex items-center gap-2 px-2.5 py-1.5 hover:bg-gray-50 rounded cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={selectedBranches.includes(s.id)}
                          onChange={() => toggleBranch(s.id)}
                          className="w-3.5 h-3.5 rounded border-gray-300 text-[#116298] focus:ring-[#116298]"
                        />
                        <span className="text-[11px] font-bold text-gray-600">{s.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Model keyword search in EXACT MainReport style */}
            <div className="flex-1 min-w-0">
              <input 
                type="text" 
                placeholder="search by model, category, colour, specification..."
                className="w-full px-4 py-2.5 bg-[#f8fafc] border border-gray-200 rounded outline-none text-xs font-semibold text-gray-700 placeholder-gray-400 focus:bg-white focus:border-[#116298] focus:ring-2 focus:ring-[#116298]/10 transition-all font-sans"
                value={searchBy}
                onChange={e => setSearchBy(e.target.value)}
              />
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2">
              <button 
                onClick={() => { setSearchBy(''); setSelectedBranches([]); setShowBranchSelector(false); }}
                className="px-6 py-2.5 bg-[#ff8a8a] hover:bg-[#ff7575] text-white rounded text-xs font-black uppercase tracking-wider transition-all shadow-sm cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Table Container in EXACT MainReport style */}
      <div className="overflow-hidden border border-[#e2edf9] shadow-sm bg-white rounded-xl">
        <div className="overflow-x-auto max-h-[calc(100vh-320px)] overflow-y-auto custom-scrollbar">
          <table className="w-full text-[11px] border-collapse bg-white">
            <thead className="sticky top-0 z-20 shadow-[0_1px_2px_rgba(0,0,0,0.03)] bg-[#f4f7fb]">
              <tr className="text-left select-none text-slate-800 uppercase text-[10px] font-black tracking-wider">
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-center w-[40px]">#</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left pl-5 w-[110px]">Image</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left">Model No</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left">Colour Code</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left">Category</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left">Spec</th>
                {visibleStores.map(s => (
                  <React.Fragment key={s.id}>
                    <th className="sticky top-0 px-2 py-3.5 text-xs font-bold text-slate-850 text-center uppercase bg-[#f4f7fb] z-20 border-l border-[#e2edf9]">{s.label}</th>
                    <th className="sticky top-0 px-2 py-3.5 text-xs font-bold text-slate-650 text-center uppercase bg-slate-50/50 z-20">{s.label}(Amt)</th>
                  </React.Fragment>
                ))}
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-900 text-center uppercase bg-[#f4f7fb] z-20 border-l-2 border-[#e2edf9] w-[80px]">Total Stock</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-900 text-right uppercase bg-[#f4f7fb] z-20">Total Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2edf9]/60">
              {filteredData.map(({ product, stock }: any, idx: number) => {
                const isEven = idx % 2 === 0;
                const rowBg = isEven ? "bg-[#f4f7fb]/60" : "bg-white";

                // Calculate Totals
                let physicalSum = 0;
                COLUMNER_STORES.forEach(st => {
                  if (st.id !== 'BOOKING') {
                    physicalSum += (stock[st.id] || 0);
                  }
                });
                const totalStock = physicalSum;
                const rdpNum = parseFloat(product.rdp || '0');
                const totalAmt = totalStock * rdpNum;

                return (
                  <tr key={idx} className={`${rowBg} hover:bg-[#edf5fc]/40 transition-colors`}>
                    <td className="px-4 py-4 text-xs font-bold text-slate-700 text-center">{idx + 1}</td>
                    <td className="px-4 py-4 pl-5">
                      {product.image_url ? (
                        <div 
                          className="w-[110px] h-16 bg-white border border-[#e2eaf4] rounded p-1 flex items-center justify-center overflow-hidden hover:shadow-md cursor-pointer transition-all shrink-0"
                          onClick={() => setSelectedImage(product.image_url)}
                          title="Click to view"
                        >
                          <img 
                            src={product.image_url} 
                            alt="" 
                            className="w-full h-full object-contain" 
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      ) : (
                        <div className="w-[110px] h-16 bg-white border border-[#e2eaf4] rounded flex items-center justify-center text-slate-300">
                          <Box size={24} />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs font-bold text-slate-800 uppercase tracking-tight text-left whitespace-nowrap">{product.model_no}</td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-600 uppercase tracking-tight text-left truncate max-w-[100px]">{product.leather_colour || 'NA'}</td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-500 uppercase tracking-tight text-left">{product.product_category || 'NA'}</td>
                    <td className="px-4 py-4 text-xs font-medium text-slate-500 uppercase tracking-tight text-left max-w-[180px] truncate">{product.spec_2 || product.model_no}</td>
                    {visibleStores.map(s => {
                      const qStatus = stock[s.id] || 0;
                      return (
                        <React.Fragment key={s.id}>
                          <td className="px-1 py-4 text-center text-xs font-bold text-slate-800 border-l border-[#e2edf9]/70">{qStatus || '-'}</td>
                          <td className="px-1 py-4 text-center text-xs font-medium text-slate-500 bg-slate-50/10">
                            {qStatus > 0 ? `₹${(qStatus * rdpNum).toLocaleString()}` : '-'}
                          </td>
                        </React.Fragment>
                      );
                    })}
                    <td className="px-4 py-4 text-center text-xs font-black text-slate-900 bg-[#edf4fc]/30 border-l-2 border-[#e2edf9]/80 font-sans">{totalStock}</td>
                    <td className="px-4 py-4 text-right text-xs font-black text-red-600 whitespace-nowrap">₹{totalAmt.toLocaleString()}</td>
                  </tr>
                );
              })}
              {filteredData.length === 0 && (
                <tr>
                  <td colSpan={6 + visibleStores.length * 2 + 2} className="px-6 py-12 text-center text-gray-500 font-semibold uppercase tracking-wider">
                    No matching records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Image Preview Overlay */}
      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
}
