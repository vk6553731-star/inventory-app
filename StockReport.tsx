import React, { useState } from 'react';
import { ClipboardList, Search, FileSpreadsheet, Box, X } from 'lucide-react';
import { motion } from 'motion/react';
import ExcelJS from 'exceljs';

interface StockReportProps {
  products: any[];
  inventory: any[];
  bookings: any[];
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

export function StockReport({ products, inventory, bookings, onRefresh }: StockReportProps) {
  const [searchBy, setSearchBy] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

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

  // Filter products by searching
  const filteredProducts = products.filter((p: any) => {
    const term = searchBy.toLowerCase();
    return !searchBy ? true : (
      p.model_no.toLowerCase().includes(term) ||
      (p.leather_colour || '').toLowerCase().includes(term) ||
      (p.product_category || '').toLowerCase().includes(term) ||
      (p.spec_2 || '').toLowerCase().includes(term)
    );
  });

  // Calculate available Qty = Physical quantity (bookings are already deducted in the database)
  const calculateAvailableQty = (product: any) => {
    let physical = 0;

    inventory.forEach((inv: any) => {
      if (inv.product_id === product.id) {
        if (inv.store_id !== 'BOOKING') {
          physical += inv.quantity;
        }
      }
    });

    return physical;
  };

  const handleExportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Stock Product Report');

    worksheet.addRow([
      'Sl. No.', 'Image', 'Model No.', 'Product Category', 'Leather Category', 'Leather Type', 'Colour Code', 'Item Colour', 'RDP', 'QTY'
    ]);

    for (let i = 0; i < filteredProducts.length; i++) {
      const p = filteredProducts[i];
      const qty = calculateAvailableQty(p);

      const row = worksheet.addRow([
        i + 1,
        '', // Image placeholder
        p.model_no,
        p.product_category || 'NA',
        p.leather_category || 'NA',
        p.leather_type || 'NA',
        p.leather_colour || 'NA',
        p.item_colour || 'NA',
        parseFloat(p.rdp || '0'),
        qty
      ]);
      row.height = 60;

      // Add image if available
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
          console.error("Excel image export inside stock report error:", err);
        }
      }
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `Stock_Product_Report.xlsx`;
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-in animate-duration-300">
      {/* Top Filter & Action Card in EXACT MainReport style */}
      <div className="bg-white rounded-xl border border-[#e2edf9] shadow-sm relative z-35">
        <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h2 className="text-xl font-black text-[#cc181e] uppercase tracking-tight font-sans">
            STOCK PRODUCT REPORT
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
            {/* Search Input in EXACT MainReport style */}
            <div className="flex-1 min-w-0">
              <input 
                type="text" 
                placeholder="search by model, category, leather type, color..." 
                className="w-full px-4 py-2.5 bg-[#f8fafc] border border-gray-200 rounded outline-none text-xs font-semibold text-gray-700 placeholder-gray-400 focus:bg-white focus:border-[#116298] focus:ring-2 focus:ring-[#116298]/10 transition-all font-sans"
                value={searchBy}
                onChange={e => setSearchBy(e.target.value)}
              />
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setSearchBy('')}
                className="px-6 py-2.5 bg-[#ff8a8a] hover:bg-[#ff7575] text-white rounded text-xs font-black uppercase tracking-wider transition-all shadow-sm cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Table in EXACT MainReport style */}
      <div className="overflow-hidden border border-[#e2edf9] shadow-sm bg-white rounded-xl">
        <div className="overflow-x-auto max-h-[calc(100vh-320px)] overflow-y-auto custom-scrollbar">
          <table className="w-full text-[11px] border-collapse bg-white">
            <thead className="sticky top-0 z-20 shadow-[0_1px_2px_rgba(0,0,0,0.03)] bg-[#f4f7fb]">
              <tr className="text-left select-none">
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-center w-[40px]">#</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left pl-5">Image</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left">Model No.</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left">Product Category</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left">Leather Category</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left">Leather Type</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left">Colour Code</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left">Item Colour</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-right">RDP</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-[#cc181e] uppercase bg-[#f4f7fb] z-20 text-center border-l border-[#e2edf9] w-[80px]">QTY</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2edf9]/60">
              {filteredProducts.map((p: any, idx: number) => {
                const isEven = idx % 2 === 0;
                const rowBg = isEven ? "bg-[#f4f7fb]/60" : "bg-white";
                const qtyVal = calculateAvailableQty(p);

                return (
                  <tr key={idx} className={`${rowBg} hover:bg-[#edf5fc]/40 transition-colors`}>
                    <td className="px-4 py-4 text-xs font-bold text-slate-700 text-center">{idx + 1}</td>
                    <td className="px-4 py-4 pl-5">
                      {p.image_url ? (
                        <div 
                          className="w-[110px] h-16 bg-white border border-[#e2eaf4] rounded p-1 flex items-center justify-center overflow-hidden hover:shadow-md cursor-pointer transition-all shrink-0"
                          onClick={() => setSelectedImage(p.image_url)}
                          title="Click to zoom"
                        >
                          <img 
                            src={p.image_url} 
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
                    <td className="px-4 py-4 text-xs font-bold text-slate-800 uppercase tracking-tight text-left">
                      {p.model_no}
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-655 uppercase tracking-tight text-left">
                      {p.product_category || 'NA'}
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-500 uppercase tracking-tight text-left">
                      {p.leather_category || 'NA'}
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-500 uppercase tracking-tight text-left">
                      {p.leather_type || 'NA'}
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-500 uppercase tracking-tight text-left">
                      {p.leather_colour || 'NA'}
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-500 uppercase tracking-tight text-left">
                      {p.item_colour || 'NA'}
                    </td>
                    <td className="px-4 py-4 text-xs font-bold text-slate-800 text-right whitespace-nowrap">
                      ₹{parseFloat(p.rdp || '0').toLocaleString()}
                    </td>
                    <td className="px-4 py-4 text-center text-xs font-black text-red-600 bg-[#edf4fc]/30 border-l border-[#e2edf9]/70 font-sans">
                      {qtyVal}
                    </td>
                  </tr>
                );
              })}
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-6 py-12 text-center text-gray-500 font-semibold uppercase tracking-wider">
                    No records found matching search filters.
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
