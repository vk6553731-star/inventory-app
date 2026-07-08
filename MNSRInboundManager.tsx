import React, { useState, useEffect } from 'react';
import ExcelJS from 'exceljs';
import { 
  Plus, 
  Search, 
  Trash2, 
  HelpCircle, 
  Truck, 
  User as UserIcon, 
  Calendar, 
  Building,
  CheckCircle,
  FileText,
  Clock,
  Compass,
  AlertCircle,
  CheckCircle2,
  PackageCheck,
  RefreshCw,
  XCircle,
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';

interface MNSRInboundManagerProps {
  products: any[];
  stores: any[];
  inventory: any[];
  onUpdate: () => void;
  setActiveTab?: (tab: string) => void;
  selectedContainerFromReport?: any;
  setSelectedContainerFromReport?: (state: any) => void;
}

export function MNSRInboundManager({ 
  products, 
  stores, 
  inventory, 
  onUpdate,
  setActiveTab,
  selectedContainerFromReport,
  setSelectedContainerFromReport
}: MNSRInboundManagerProps) {
  // Tabs: 'register' or 'report'
  const [activeSubTab, setActiveSubTab] = useState<'register' | 'report'>('register');
  
  const [items, setItems] = useState<any[]>([]); // local draft list
  const [inbounds, setInbounds] = useState<any[]>([]); // persisted dispatch entries
  const [modalImage, setModalImage] = useState<string | null>(null);
  const [activity, setActivity] = useState<any[]>([]); // Manesar activity to get containers
  const [availableContainers, setAvailableContainers] = useState<any[]>([]);
  const [selectedContainer, setSelectedContainer] = useState<any>(null);

  const [loading, setLoading] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form states
  const [typedModel, setTypedModel] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [matchingProducts, setMatchingProducts] = useState<any[]>([]);
  
  const [destType, setDestType] = useState<'warehouse' | 'showroom'>('showroom');
  const [targetStoreId, setTargetStoreId] = useState('');
  
  const [isClientBooking, setIsClientBooking] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [salesPersonName, setSalesPersonName] = useState('');
  const [dispatchDate, setDispatchDate] = useState('');
  const [remarks, setRemarks] = useState('');
  const [quantity, setQuantity] = useState('1');

  // Report Search & Filter states
  const [reportSearch, setReportSearch] = useState('');
  const [dispatchConfirmId, setDispatchConfirmId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  // Automatically import selected container details when back from MNSR Report
  useEffect(() => {
    if (selectedContainerFromReport?.selected) {
      const matchedProd = products.find(p => p.id === selectedContainerFromReport.product_id);
      if (matchedProd) {
        setSelectedProduct(matchedProd);
        setTypedModel(matchedProd.model_no || '');
        
        const mappedCtnr = {
          purchase_id: selectedContainerFromReport.purchase_id,
          ctnr_no: selectedContainerFromReport.container,
          balance: selectedContainerFromReport.balance_qty,
          purchase_date: new Date().toISOString(), // placeholder
          remarks: ''
        };
        
        setAvailableContainers([mappedCtnr]);
        setSelectedContainer(mappedCtnr);
        
        // Reset the selection trigger to prevent loops
        setSelectedContainerFromReport?.(null);
        setError(null);
      }
    }
  }, [selectedContainerFromReport, products, setSelectedContainerFromReport]);
  const [reportStatusFilter, setReportStatusFilter] = useState<'ALL' | 'PENDING' | 'COMPLETED'>('ALL');

  // helper to translate browser image path into base64 binary encoding for ExcelJS with automatic fallback retries
  const getBase64ImageFromURL = (url: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const tryLoad = (useCrossOrigin: boolean) => {
        const img = new Image();
        if (useCrossOrigin) {
          img.setAttribute("crossOrigin", "anonymous");
        }
        img.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext("2d");
            ctx?.drawImage(img, 0, 0);
            const dataURL = canvas.toDataURL("image/png");
            resolve(dataURL);
          } catch (err) {
            if (useCrossOrigin) {
              tryLoad(false);
            } else {
              reject(err);
            }
          }
        };
        img.onerror = (error) => {
          if (useCrossOrigin) {
            tryLoad(false);
          } else {
            reject(error);
          }
        };
        img.src = url;
      };
      tryLoad(true);
    });
  };

  // generate custom excel record with image embedding
  const handleExportExcel = async () => {
    setLoading(true);
    setError(null);
    setSuccess("Preparing Excel Export... Converting images and compiling data.");
    try {
      let workbook;
      try {
        workbook = new ExcelJS.Workbook();
      } catch (err) {
        console.warn("Direct construction of ExcelJS.Workbook failed. Trying fallback...", err);
        const ExcelJSMod = ExcelJS as any;
        const WorkbookClass = ExcelJSMod.Workbook || ExcelJSMod.default?.Workbook || (window as any).ExcelJS?.Workbook;
        if (!WorkbookClass) {
          throw new Error("Unable to locate ExcelJS Workbook class inside imported package.");
        }
        workbook = new WorkbookClass();
      }

      const worksheet = workbook.addWorksheet('Manesar Router Report');

      // Setup clean report sheet columns
      worksheet.columns = [
        { header: 'Product Image', key: 'image', width: 20 },
        { header: 'Model Number', key: 'model_no', width: 24 },
        { header: 'Color / Leather info', key: 'color', width: 24 },
        { header: 'Selected Container No', key: 'container', width: 22 },
        { header: 'Target Store ID', key: 'dest_id', width: 18 },
        { header: 'Target Store Name', key: 'dest_name', width: 26 },
        { header: 'Quantity (pcs)', key: 'qty', width: 16 },
        { header: 'Process Status', key: 'status', width: 18 },
        { header: 'Allocated Customer', key: 'customer', width: 24 },
        { header: 'Sales Representative', key: 'sales_person', width: 24 },
        { header: 'Comments & Remarks', key: 'remarks', width: 36 },
        { header: 'Date Created', key: 'created_at', width: 26 }
      ];

      // Excel sheet header styling (crimson red header matching brand accents)
      const headerRow = worksheet.getRow(1);
      headerRow.height = 30;
      headerRow.eachCell((cell) => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFCC181E' }
        };
        cell.font = {
          color: { argb: 'FFFFFFFF' },
          bold: true,
          size: 11
        };
        cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
      });

      // Insert matching log report rows
      for (let i = 0; i < filteredInbounds.length; i++) {
        const item = filteredInbounds[i];
        const statLabel = item.status === 'PENDING' ? 'PENDING ARRIVAL' : 'COMPLETED';

        const rowData = {
          image: '', // Image placeholder, populated dynamically
          model_no: item.model_no,
          color: item.leather_colour || item.item_colour || 'Color N/A',
          container: item.ctnr_no || 'General Stock',
          dest_id: item.target_store_id,
          dest_name: item.target_store_name || item.target_store_id,
          qty: Number(item.quantity),
          status: statLabel,
          customer: item.customer_name || 'N/A (General)',
          sales_person: item.sales_person_name || 'N/A',
          remarks: item.remarks || '',
          created_at: (() => {
            if (!item.created_at) return 'N/A';
            const cleanStr = String(item.created_at).replace(' ', 'T');
            const d = new Date(cleanStr);
            return isNaN(d.getTime()) ? String(item.created_at) : d.toLocaleString('en-IN');
          })()
        };

        const row = worksheet.addRow(rowData);
        row.height = 55; // room for row image

        // Align all text attributes symmetrically
        row.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
        row.getCell('qty').alignment = { vertical: 'middle', horizontal: 'center' };
        row.getCell('status').alignment = { vertical: 'middle', horizontal: 'center' };
        row.getCell('dest_id').alignment = { vertical: 'middle', horizontal: 'center' };

        // Color highlighting depending on dispatch completion
        const statusCell = row.getCell('status');
        if (item.status === 'PENDING') {
          statusCell.font = { color: { argb: 'FFFFB71C' }, bold: true };
        } else {
          statusCell.font = { color: { argb: 'FF1B5E20' }, bold: true };
        }

        // Dynamically encode and inject product photo binary
        if (item.image_url) {
          try {
            const base64 = await getBase64ImageFromURL(item.image_url);
            const imageId = workbook.addImage({
              base64: base64,
              extension: 'png',
            });
            worksheet.addImage(imageId, {
              tl: { col: 0, row: i + 1 }, // col 0, row offset matching row indexes (i+1 since row 1 is header)
              ext: { width: 120, height: 60 },
              editAs: 'oneCell'
            });
          } catch (imgErr) {
            console.warn('Skipped excel image drawing:', imgErr);
          }
        }
      }

      worksheet.views = [{ showGridLines: true }];

      // Stream generated spreadsheet blob down to the user's local downloads folder
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const downloadURL = window.URL.createObjectURL(blob);
      const hostAnchor = document.createElement('a');
      hostAnchor.href = downloadURL;
      hostAnchor.download = `Manesar_Inbound_Report_${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(hostAnchor);
      hostAnchor.click();
      document.body.removeChild(hostAnchor);
      window.URL.revokeObjectURL(downloadURL);
      
      setSuccess("Excel Report downloaded successfully!");
      setTimeout(() => setSuccess(null), 4500);
    } catch (e: any) {
      console.error('Failed generating spreadsheet:', e);
      setError(`Excel Export Failed: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Load Persisted Inbounds
  const fetchInbounds = async () => {
    setReportLoading(true);
    try {
      const res = await fetch('/api/mnsr-inbounds');
      if (res.ok) {
        const data = await res.json();
        setInbounds(data);
      }
    } catch (err) {
      console.error("Error fetching inbounds:", err);
    } finally {
      setReportLoading(false);
    }
  };

  useEffect(() => {
    fetchInbounds();
  }, []);

  // Handle Model Lookup & Load Available Containers
  const handleModelChange = (modelNo: string) => {
    setTypedModel(modelNo);
    if (!modelNo.trim()) {
      setMatchingProducts([]);
      setSelectedProduct(null);
      setAvailableContainers([]);
      setSelectedContainer(null);
      return;
    }

    const matches = products.filter((p: any) => 
      p.model_no.toLowerCase().includes(modelNo.toLowerCase())
    );
    setMatchingProducts(matches);

    const exactMatches = products.filter((p: any) => p.model_no.toLowerCase() === modelNo.toLowerCase());
    if (exactMatches.length === 1) {
      handleSelectProduct(exactMatches[0]);
    } else {
      setSelectedProduct(null);
      setAvailableContainers([]);
      setSelectedContainer(null);
    }
  };

  const handleSelectProduct = async (product: any) => {
    setSelectedProduct(product);
    setTypedModel(product.model_no);
    setMatchingProducts([]);
    setAvailableContainers([]);
    setSelectedContainer(null);

    // Dynamically retrieve stock containers from MNSR activity
    try {
      const res = await fetch('/api/mnsr/activity');
      if (res.ok) {
        const data = await res.json();
        const containers = data.filter((item: any) => 
          item.product_id === product.id && 
          item.balance_qty > 0 &&
          !item.id.includes('-tx-')
        ).map((item: any) => ({
          purchase_id: item.purchase_id,
          ctnr_no: item.from_store_id || item.supplier,
          balance: item.balance_qty,
          purchase_date: item.purchase_date,
          remarks: item.remarks_2 || item.remarks || ''
        }));
        const uniqueContainers = Array.from(new Map(containers.map((c: any) => [c.purchase_id, c])).values());
        setAvailableContainers(uniqueContainers);
        if (uniqueContainers.length > 0) {
          setSelectedContainer(uniqueContainers[0]);
        }
      }
    } catch (err) {
      console.error("Error pulling containers details:", err);
    }
  };

  // Categorize destination branches
  const warehouseStores = stores.filter((s: any) => s.id.endsWith('GD') && s.id !== 'MNSR GD');
  const showroomStores = stores.filter((s: any) => s.id.endsWith('SR') || s.id === '7/26');

  // Trigger fallback selection on destType change
  useEffect(() => {
    if (destType === 'warehouse' && warehouseStores.length > 0) {
      setTargetStoreId(warehouseStores[0].id);
    } else if (destType === 'showroom' && showroomStores.length > 0) {
      setTargetStoreId(showroomStores[0].id);
    }
  }, [destType, stores]);

  // Retrieve general stock count at Manesar Godown (MNSR GD)
  const getManesarStock = (productId: string | number) => {
    const record = inventory.find((inv: any) => inv.product_id === Number(productId) && inv.store_id === 'MNSR GD');
    return record ? record.quantity : 0;
  };

  // Add Item to Draft Batch List
  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedProduct) {
      setError("Please search and select a valid product model.");
      return;
    }

    if (!targetStoreId) {
      setError("Please select a target store or showroom.");
      return;
    }

    const qtyNum = Number(quantity);
    if (isNaN(qtyNum) || qtyNum <= 0) {
      setError("Please input a positive numeric quantity.");
      return;
    }

    const mnsrStock = getManesarStock(selectedProduct.id);
    if (mnsrStock < qtyNum) {
      setError(`Insufficient stock in Manesar Godown (MNSR GD) overall. Only ${mnsrStock} available.`);
      return;
    }

    // Verify stock at the specific selected container balance level
    if (selectedContainer && selectedContainer.balance < qtyNum) {
      setError(`Insufficient stock in the selected Container (${selectedContainer.ctnr_no}). Available balance in container is ${selectedContainer.balance} pcs.`);
      return;
    }

    if (isClientBooking) {
      if (!customerName.trim()) {
        setError("Please enter Customer Name for the booking.");
        return;
      }
      if (!salesPersonName.trim()) {
        setError("Please enter Sales Person Name.");
        return;
      }
    }

    // Add item to local pre-dispatch draft batch
    const storeObj = stores.find((s: any) => s.id === targetStoreId);
    const storeName = storeObj ? storeObj.name : targetStoreId;

    const newItem = {
      id: Date.now() + Math.random(),
      product_id: selectedProduct.id,
      model_no: selectedProduct.model_no,
      image_url: selectedProduct.image_url,
      leather_colour: selectedProduct.leather_colour,
      product_category: selectedProduct.product_category,
      leather_category: selectedProduct.leather_category,
      leather_type: selectedProduct.leather_type,
      item_colour: selectedProduct.item_colour,
      quantity: qtyNum,
      destType,
      targetStoreId,
      storeName,
      purchase_id: selectedContainer ? selectedContainer.purchase_id : null,
      ctnr_no: selectedContainer ? selectedContainer.ctnr_no : 'N/A',
      isClientBooking,
      customerName: isClientBooking ? customerName : '',
      salesPersonName: isClientBooking ? salesPersonName : '',
      dispatchDate: isClientBooking ? dispatchDate : '',
      remarks
    };

    setItems([...items, newItem]);
    
    // Reset individual form fields
    setTypedModel('');
    setSelectedProduct(null);
    setQuantity('1');
    setIsClientBooking(false);
    setCustomerName('');
    setSalesPersonName('');
    setDispatchDate('');
    setRemarks('');
    setSelectedContainer(null);
    setAvailableContainers([]);
    setSuccess("Item added to dispatch batch draft successfully.");
    setTimeout(() => setSuccess(null), 3000);
  };

  const handleRemoveDraft = (id: number) => {
    setItems(items.filter(item => item.id !== id));
  };

  // Submit the Draft batch to backend database (saved as PENDING status)
  const handleSubmitBatchToDB = async () => {
    if (items.length === 0) {
      setError("Your draft dispatch list is empty. Add items first.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      for (const item of items) {
        const payload = {
          product_id: item.product_id,
          target_store_id: item.targetStoreId,
          quantity: item.quantity,
          purchase_id: item.purchase_id,
          ctnr_no: item.ctnr_no !== 'N/A' ? item.ctnr_no : null,
          is_client_booking: item.isClientBooking ? 1 : 0,
          customer_name: item.customerName || null,
          sales_person_name: item.salesPersonName || null,
          dispatch_date: item.dispatchDate || null,
          remarks: item.remarks || null
        };

        const response = await fetch('/api/mnsr-inbounds', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(`Failed to log inbound entry for ${item.model_no}: ${errData.error || response.statusText}`);
        }
      }

      setItems([]);
      setSuccess("Success! Dispatch list created and saved to the Inbound Report under PENDING status.");
      fetchInbounds();
      setTimeout(() => setSuccess(null), 4000);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong saving the batch. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // Perform actual dispatch transmission & adjust inventories (जब मैं Done Dispatch करूँ)
  const handleDoneDispatch = async (id: number) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await fetch(`/api/mnsr-inbounds/${id}/dispatch`, {
        method: 'POST'
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Execution failed");
      }

      setSuccess("Done Dispatch! Inventory adjusted in reports successfully and booking synchronized.");
      fetchInbounds();
      onUpdate();
      setTimeout(() => setSuccess(null), 4000);
    } catch (err: any) {
      setError(`Error completing dispatch: ${err.message}`);
    } finally {
      setLoading(false);
      setDispatchConfirmId(null);
    }
  };

  // Discard / Delete a pending inbound dispatch entry
  const handleDeleteInbound = async (id: number) => {
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/mnsr-inbounds/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setSuccess("Inbound record discarded.");
        fetchInbounds();
        setTimeout(() => setSuccess(null), 3000);
      } else {
        const err = await res.json();
        throw new Error(err.error || "Unable to delete");
      }
    } catch (err: any) {
      console.error(err);
      setError(`Error deleting inbound: ${err.message}`);
    } finally {
      setDeleteConfirmId(null);
    }
  };

  // Filter report list
  const filteredInbounds = inbounds.filter((item: any) => {
    const query = reportSearch.toLowerCase();
    const matchesSearch = 
      (item.model_no || '').toLowerCase().includes(query) ||
      (item.ctnr_no || '').toLowerCase().includes(query) ||
      (item.customer_name || '').toLowerCase().includes(query) ||
      (item.target_store_name || '').toLowerCase().includes(query) ||
      (item.target_store_id || '').toLowerCase().includes(query) ||
      (item.remarks || '').toLowerCase().includes(query);

    const matchesStatus = 
      reportStatusFilter === 'ALL' || item.status === reportStatusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8 animate-fade-in text-slate-800">
      
      {/* Informational Header */}
      <div className="bg-gradient-to-br from-[#cc181e] to-rose-700 rounded-3xl p-8 text-white shadow-[0_12px_36px_rgba(204,24,30,0.18)] flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden select-none">
        <div className="space-y-2.5 relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
            <Truck size={12} className="stroke-[2.5]" />
            Manesar Logistics Hub
          </div>
          <h3 className="text-3xl font-extrabold uppercase tracking-tight font-sans">Manesar Router & Inbound Tracker</h3>
          <p className="text-sm opacity-90 max-w-2xl leading-relaxed font-medium">
            Draft inbound shipments directly from containers at the Manesar Godown. Approve arrivals below via <span className="font-bold underline">"Done Dispatch"</span> to automatically update stock in the Main Report and Manesar records in real-time.
          </p>
        </div>
        <div className="relative z-10 flex-shrink-0">
          <span className="text-8xl font-sans font-black tracking-tighter text-white/10 select-none block absolute -right-6 -bottom-20">
            MNSR
          </span>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-200 gap-1 select-none">
        <button
          onClick={() => setActiveSubTab('register')}
          className={`px-6 py-3.5 text-xs font-black uppercase tracking-widest border-b-2 transition-all flex items-center gap-2.5 cursor-pointer ${
            activeSubTab === 'register' 
              ? 'border-[#cc181e] text-[#cc181e]' 
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300'
          }`}
        >
          <Plus size={15} />
          Create Inbound Request
        </button>
        <button
          onClick={() => {
            setActiveSubTab('report');
            fetchInbounds();
          }}
          className={`px-6 py-3.5 text-xs font-black uppercase tracking-widest border-b-2 transition-all flex items-center gap-2.5 cursor-pointer relative ${
            activeSubTab === 'report' 
              ? 'border-[#cc181e] text-[#cc181e]' 
              : 'border-transparent text-slate-500 hover:text-slate-900 hover:border-slate-300'
          }`}
        >
          <FileText size={15} />
          Inbound Reports Log
          {inbounds.filter(i => i.status === 'PENDING').length > 0 && (
            <span className="bg-[#cc181e] text-white text-[9px] font-black px-2 py-0.5 rounded-full absolute -top-1 right-2">
              {inbounds.filter(i => i.status === 'PENDING').length} Wait
            </span>
          )}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-extrabold flex items-start gap-2.5 shadow-sm animate-fade-in">
          <AlertCircle size={16} className="flex-shrink-0 mt-0.5 text-rose-500" />
          <div className="flex-1">
            <span className="block font-black uppercase text-[10px] tracking-wider mb-0.5 text-rose-700">Notification Alert</span>
            <span>{error}</span>
          </div>
          <button onClick={() => setError(null)} className="text-rose-400 hover:text-rose-600 font-bold px-1.5 cursor-pointer">×</button>
        </div>
      )}

      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-emerald-600 font-extrabold flex items-start gap-2.5 shadow-sm animate-fade-in">
          <CheckCircle size={16} className="flex-shrink-0 mt-0.5 text-emerald-500" />
          <div className="flex-1">
            <span className="block font-black uppercase text-[10px] tracking-wider mb-0.5 text-emerald-700">Action Successful</span>
            <span>{success}</span>
          </div>
          <button onClick={() => setSuccess(null)} className="text-emerald-400 hover:text-emerald-600 font-bold px-1.5 cursor-pointer">×</button>
        </div>
      )}

      {activeSubTab === 'register' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          
          {/* Left Panel: Inbound Form */}
          <form onSubmit={handleAddItem} className="xl:col-span-4 bg-white p-7 rounded-2xl border border-slate-200/60 shadow-[0_5px_22px_-4px_rgba(0,0,0,0.02)] flex flex-col gap-6">
            <div>
              <h4 className="text-base font-black text-slate-900 uppercase tracking-tight">1. Inbound Dispatch Setup</h4>
              <p className="text-xs text-slate-500 mt-1">Search for the model, select its container, and allocate to a physical store branch.</p>
            </div>

            <div className="space-y-4">
              {/* Connect directly with Manesar Report */}
              <div className="bg-emerald-50/70 border border-emerald-200/50 rounded-xl p-3 flex flex-col gap-2">
                <div className="flex items-center gap-1.5 text-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-[9px] font-black uppercase tracking-wider">Auto-Fill details via Container</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedContainerFromReport?.({ selecting: true });
                    setActiveTab?.('mnsr-report');
                  }}
                  className="w-full py-2 bg-emerald-600 hover:bg-slate-800 text-white rounded-lg text-[10px] font-black uppercase tracking-wider transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <Compass size={13} />
                  Choose from MNSR Report
                </button>
              </div>

              {/* Product Model Search */}
              <div className="relative">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Search Model Number:</label>
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                  <input
                    type="text"
                    placeholder="e.g. KUKA-5111..."
                    value={typedModel}
                    onChange={(e) => handleModelChange(e.target.value)}
                    className="w-full text-xs font-black pl-10 pr-20 py-3 bg-slate-50 border border-slate-200/80 rounded-xl outline-none focus:bg-white focus:border-[#cc181e] focus:ring-4 focus:ring-[#cc181e]/8 uppercase placeholder-slate-400 text-slate-800 transition-all font-mono"
                  />
                  {typedModel && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setTypedModel('');
                        setMatchingProducts([]);
                        setSelectedProduct(null);
                        setAvailableContainers([]);
                        setSelectedContainer(null);
                      }} 
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-[#cc181e] hover:opacity-85 select-none"
                    >
                      CLEAR
                    </button>
                  )}
                </div>

                {/* Search Recommendations */}
                {matchingProducts.length > 0 && (
                  <div className="absolute z-50 w-full mt-1.5 max-h-48 overflow-y-auto bg-white border border-slate-200 shadow-xl rounded-xl divide-y divide-slate-50 custom-scrollbar">
                    {matchingProducts.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectProduct(p)}
                        className="w-full flex items-center justify-between text-left px-4 py-3 text-xs font-bold transition-colors hover:bg-slate-50 font-mono"
                      >
                        <span className="uppercase text-slate-800">{p.model_no}</span>
                        <span className="text-[10px] text-slate-450 uppercase">{p.leather_colour || p.item_colour || 'No Color'}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Selected Product Review Details */}
              {selectedProduct && (
                <div className="bg-slate-50/75 border border-slate-150 rounded-xl p-4 flex gap-4 select-none relative overflow-hidden">
                  {selectedProduct.image_url && (
                    <img 
                      src={selectedProduct.image_url} 
                      alt={selectedProduct.model_no} 
                      onClick={() => setModalImage(selectedProduct.image_url)}
                      className="w-14 h-14 rounded-xl object-cover bg-white border border-slate-200 flex-shrink-0 shadow-sm cursor-zoom-in hover:brightness-95 hover:scale-105 active:scale-95 transition-all duration-200"
                      referrerPolicy="no-referrer"
                      title="Click to view full image"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <h5 className="text-[9px] font-black text-slate-450 uppercase tracking-widest">Selected Item Details</h5>
                    <p className="text-xs font-black text-slate-800 truncate uppercase mt-0.5 font-mono">{selectedProduct.model_no}</p>
                    <p className="text-[10px] text-slate-500 font-bold uppercase mt-0.5">{selectedProduct.leather_colour || 'N/A Colour'} • {selectedProduct.product_category}</p>
                    
                    {/* Manesar Overall stock count */}
                    <div className="mt-2 text-[10px] font-black uppercase text-indigo-650 inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100/60 px-2.5 py-0.5 rounded-lg select-all">
                      Manesar Stock: <span className="font-sans font-black">{getManesarStock(selectedProduct.id)} pcs</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Container Selection (highly requested) */}
              {selectedProduct && (
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Select Container No (MNSR Report):</label>
                  {availableContainers.length === 0 ? (
                    <div className="text-xs text-rose-600 bg-rose-50 border border-rose-100/40 p-3 rounded-xl flex items-center gap-2">
                      <AlertCircle size={14} />
                      No active containers found in Manesar Activity logs.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2 max-h-36 overflow-y-auto custom-scrollbar select-none">
                      {availableContainers.map((c: any) => (
                        <button
                          key={c.purchase_id}
                          type="button"
                          onClick={() => {
                            setSelectedContainer(c);
                            setError(null);
                          }}
                          className={`w-full p-2.5 rounded-xl border text-left flex justify-between items-center transition-all ${
                            selectedContainer?.purchase_id === c.purchase_id
                              ? 'border-[#cc181e] bg-red-50/10'
                              : 'border-slate-200 bg-slate-50 hover:bg-slate-100/50'
                          }`}
                        >
                          <div className="min-w-0">
                            <span className="text-xs font-black text-slate-800 uppercase font-mono">{c.ctnr_no}</span>
                            <p className="text-[9px] text-slate-450 font-bold mt-0.5">Date: {new Date(c.purchase_date).toLocaleDateString('en-IN')}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-black text-[#cc181e] bg-rose-50 border border-rose-100 px-2 py-0.5 rounded-md font-sans">
                              {c.balance} pcs left
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Routing Destination Store Category */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Routing Destination Category:</label>
                <div className="grid grid-cols-2 gap-2 bg-slate-100/80 p-1 rounded-xl select-none">
                  <button
                    type="button"
                    onClick={() => setDestType('showroom')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all select-none ${
                      destType === 'showroom'
                        ? "bg-[#cc181e] text-white shadow-md shadow-rose-200"
                        : "text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
                    }`}
                  >
                    <Building size={14} />
                    KUKA Showroom
                  </button>
                  <button
                    type="button"
                    onClick={() => setDestType('warehouse')}
                    className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-black uppercase tracking-wider transition-all select-none ${
                      destType === 'warehouse'
                        ? "bg-slate-800 text-white shadow-md shadow-slate-300"
                        : "text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
                    }`}
                  >
                    <Building size={14} />
                    Local Godown
                  </button>
                </div>
              </div>

              {/* Destination dropdown */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Select Destination Branch:</label>
                <select
                  value={targetStoreId}
                  onChange={(e) => setTargetStoreId(e.target.value)}
                  className="w-full text-xs font-black px-4 py-3 bg-white border border-slate-200 hover:border-slate-300 rounded-xl outline-none focus:ring-4 focus:ring-[#cc181e]/8 focus:border-[#cc181e] transition-all uppercase text-slate-800"
                >
                  <option value="">-- Choose destination store --</option>
                  {destType === 'showroom' ? (
                    showroomStores.map((s: any) => (
                      <option key={s.id} value={s.id}>{s.name} ({s.id})</option>
                    ))
                  ) : (
                    warehouseStores.map((s: any) => (
                      <option key={s.id} value={s.id}>{s.name} ({s.id})</option>
                    ))
                  )}
                </select>
              </div>

              {/* Client Reservation Section */}
              <div className="bg-[#cc181e]/4 rounded-xl p-4 flex flex-col gap-3.5 border border-red-100">
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input 
                    type="checkbox"
                    checked={isClientBooking}
                    onChange={(e) => setIsClientBooking(e.target.checked)}
                    className="w-4.5 h-4.5 rounded text-[#cc181e] focus:ring-[#cc181e] border-slate-350 transition-colors"
                  />
                  <span className="text-xs font-black uppercase text-[#cc181e] tracking-tight">
                    For Client Booking (Instantly Reserve)
                  </span>
                </label>

                {isClientBooking && (
                  <div className="space-y-3 pt-2 text-left border-t border-red-100">
                    <div className="space-y-1">
                      <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest">Customer Name / Client Name:</label>
                      <div className="relative">
                        <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-405" size={13} />
                        <input 
                          type="text"
                          placeholder="e.g. Mr. S.K. Jhanji"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="w-full text-xs font-bold pl-9 pr-3 py-2.5 bg-white border border-rose-100 hover:border-rose-250 rounded-lg outline-none focus:border-[#cc181e] focus:ring-2 focus:ring-[#cc181e]/8 uppercase text-slate-800 placeholder-slate-400 transition-all font-mono"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[9px] font-black text-slate-355 uppercase tracking-widest">Sales Person Name:</label>
                      <input 
                        type="text"
                        placeholder="Staff Name / Representative"
                        value={salesPersonName}
                        onChange={(e) => setSalesPersonName(e.target.value)}
                        className="w-full text-xs font-bold px-3 py-2.5 bg-white border border-rose-100 hover:border-rose-250 rounded-lg outline-none focus:border-[#cc181e] focus:ring-2 focus:ring-[#cc181e]/8 uppercase text-slate-800 placeholder-slate-400 transition-all font-mono"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Quantity */}
              <div className="space-y-1">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Quantity to Inbound (pcs):</label>
                <input 
                  type="number"
                  min="1"
                  required
                  value={quantity}
                  onChange={(e) => {
                    setQuantity(e.target.value);
                    setError(null);
                  }}
                  className="w-full text-xs font-black px-4 py-3 bg-slate-50 border border-slate-200/80 rounded-xl outline-none focus:bg-white focus:border-[#cc181e] focus:ring-4 focus:ring-[#cc181e]/8 text-slate-800 font-sans"
                />
              </div>

              {/* Inbound Remarks */}
              <div className="space-y-1">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Logistics Comments / Gate Pass Info:</label>
                <textarea 
                  rows={2}
                  placeholder="e.g. Challan No. GP-5022, Loaded in TATA-407..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full text-xs font-semibold p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl outline-none focus:bg-white focus:border-[#cc181e] focus:ring-4 focus:ring-[#cc181e]/8 text-slate-800 placeholder-slate-400"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-slate-950 text-white rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-md hover:bg-[#cc181e] flex items-center justify-center gap-2 cursor-pointer border border-transparent shadow-neutral-100"
              >
                <Plus size={16} />
                Add Item to Inbound Draft
              </button>
            </div>
          </form>

          {/* Right Panel: Active draft batch queue */}
          <div className="xl:col-span-8 bg-white p-7 rounded-2xl border border-slate-200/60 shadow-[0_5px_22px_-4px_rgba(0,0,0,0.02)] flex flex-col gap-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h4 className="text-base font-black text-slate-900 uppercase tracking-tight">2. Dispatch Shipment Batch Draft</h4>
                <p className="text-xs text-slate-500 mt-1">Review the models being sent from Manesar. They will remain pending until received.</p>
              </div>
              <div className="text-xs font-black uppercase text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg select-none">
                Items in Draft: <span className="text-[#cc181e] font-sans font-black">{items.length}</span>
              </div>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-slate-100 rounded-3xl relative">
                <Truck size={38} className="text-slate-300 mb-2 animate-pulse" />
                <p className="text-xs text-slate-400 font-black uppercase tracking-wide">No pending dispatch items added</p>
                <p className="text-[10px] text-slate-400 font-semibold max-w-sm mt-1 leading-relaxed">
                  Fill in the details on left panel, select Container sequence, and compile your batch list here.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                <div className="overflow-hidden border border-slate-100 rounded-xl max-h-[460px] overflow-y-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 select-none text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <th className="px-5 py-3.5">Item Details</th>
                        <th className="px-5 py-3.5">Container</th>
                        <th className="px-5 py-3.5">Destination</th>
                        <th className="px-5 py-3.5">Qty</th>
                        <th className="px-5 py-3.5">Booking Map</th>
                        <th className="px-5 py-3.5 text-center">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {items.map((it: any) => (
                        <tr key={it.id} className="hover:bg-slate-50/40 transition-colors text-xs font-bold text-slate-800">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              {it.image_url && (
                                <img 
                                  src={it.image_url} 
                                  alt={it.model_no} 
                                  onClick={() => setModalImage(it.image_url)}
                                  className="w-10 h-10 rounded-lg object-cover border border-slate-100 shadow-sm cursor-zoom-in hover:brightness-95 hover:scale-105 active:scale-95 transition-all duration-200"
                                  referrerPolicy="no-referrer"
                                  title="Click to zoom photo"
                                />
                              )}
                              <div>
                                <p className="font-extrabold uppercase text-slate-950 font-mono leading-tight">{it.model_no}</p>
                                <div className="mt-1 text-[9px] font-bold text-slate-600 space-y-0.5 leading-tight">
                                  <p className="uppercase"><span className="text-slate-400 font-medium font-sans">Category:</span> {it.product_category || 'N/A'}</p>
                                  <p className="uppercase"><span className="text-slate-400 font-medium font-sans font-sans">Lthr Cat:</span> <span className="text-indigo-600 font-extrabold">{it.leather_category || 'N/A'}</span></p>
                                  <p className="uppercase"><span className="text-slate-400 font-medium font-sans">Lthr Type:</span> {it.leather_type || 'N/A'}</p>
                                  <p className="uppercase"><span className="text-slate-400 font-medium font-sans">Lthr Col:</span> <span className="text-amber-700 font-extrabold">{it.leather_colour || 'N/A'}</span></p>
                                  <p className="uppercase"><span className="text-slate-400 font-medium font-sans">Item Col:</span> {it.item_colour || 'N/A'}</p>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4 font-mono text-slate-700">
                            {it.ctnr_no}
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex flex-col">
                              <span className="text-slate-800 font-black">{it.targetStoreId}</span>
                              <span className="text-[9px] text-slate-400 font-medium">{it.storeName}</span>
                            </div>
                          </td>
                          <td className="px-5 py-4 font-black font-sans text-slate-950 text-sm">
                            {it.quantity} pcs
                          </td>
                          <td className="px-5 py-4">
                            {it.isClientBooking ? (
                              <div className="bg-emerald-50/70 border border-emerald-100 p-2 rounded-lg text-[10px] font-black uppercase leading-tight text-emerald-800 space-y-0.5">
                                <p className="text-emerald-700 font-mono">Client: {it.customerName}</p>
                                <p className="text-slate-450 font-semibold text-[9px]">Staff: {it.salesPersonName}</p>
                              </div>
                            ) : (
                              <span className="text-[10px] text-slate-400 italic font-semibold uppercase">General Stock</span>
                            )}
                          </td>
                          <td className="px-5 py-4 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveDraft(it.id)}
                              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all cursor-pointer"
                            >
                              <Trash2 size={13} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Submitting Trigger to PENDING report */}
                <div className="bg-slate-50 border border-slate-200/50 p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="space-y-1">
                    <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Add To Inbound Dispatch Records</p>
                    <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                      Save this shipment batch as overall <span className="text-[#cc181e] font-black uppercase">Pending</span> records first. You can approve and trigger stock adjustments once goods reach the showroom.
                    </p>
                  </div>
                  
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleSubmitBatchToDB}
                    className="px-8 py-3.5 bg-slate-900 border border-transparent text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-md transition-all hover:bg-[#cc181e] select-none shrink-0"
                  >
                    {loading ? (
                      <span className="animate-spin text-white">●</span>
                    ) : (
                      <>
                        <Clock size={14} className="inline mr-1" />
                        Save Batch as Pending
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        
        /* Persisted Dispatch Reports Log (with search and status filters) */
        <div className="bg-white p-7 rounded-2xl border border-slate-200/60 shadow-[0_5px_22px_-4px_rgba(0,0,0,0.02)] flex flex-col gap-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <h4 className="text-base font-black text-slate-900 uppercase tracking-tight">Manesar Inbound Log Report</h4>
              <p className="text-xs text-slate-500 mt-1">Review, monitor, and finalize active stock handovers with instant live quantities reconciliation.</p>
            </div>
            
            {/* Search + Action Buttons and Filters */}
            <div className="flex flex-wrap items-center gap-2.5">
              
              {/* Search input */}
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
                <input 
                  type="text"
                  placeholder="Filter Model, Container, Client..."
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                  className="pl-9 pr-6 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-black text-slate-800 outline-none focus:bg-white focus:border-[#cc181e] font-mono w-52"
                />
              </div>

              {/* Status query buttons */}
              <div className="inline-flex gap-1 bg-slate-100 p-1 rounded-lg text-[10px] font-black uppercase select-none">
                <button
                  type="button"
                  onClick={() => setReportStatusFilter('ALL')}
                  className={`px-3 py-1.5 rounded-md transition-all ${
                    reportStatusFilter === 'ALL' ? 'bg-white shadow text-[#cc181e]' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  ALL ({inbounds.length})
                </button>
                <button
                  type="button"
                  onClick={() => setReportStatusFilter('PENDING')}
                  className={`px-3 py-1.5 rounded-md transition-all ${
                    reportStatusFilter === 'PENDING' ? 'bg-amber-100 border border-amber-200/50 text-amber-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  PENDING ({inbounds.filter(i => i.status === 'PENDING').length})
                </button>
                <button
                  type="button"
                  onClick={() => setReportStatusFilter('COMPLETED')}
                  className={`px-3 py-1.5 rounded-md transition-all ${
                    reportStatusFilter === 'COMPLETED' ? 'bg-emerald-100 border border-emerald-200/50 text-emerald-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  COMPLETED ({inbounds.filter(i => i.status === 'COMPLETED').length})
                </button>
              </div>

              {/* Excel Sheet Export Action */}
              <button
                type="button"
                onClick={handleExportExcel}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-sm hover:shadow-md hover:shadow-emerald-100 active:scale-95"
                title="Download report with original images"
              >
                <FileSpreadsheet size={13} className="stroke-[2.5]" />
                Export Sheets
              </button>

              {/* Refresh button */}
              <button
                type="button"
                onClick={fetchInbounds}
                className="p-2 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-lg text-slate-500 transition-all cursor-pointer"
              >
                <RefreshCw size={13} className={reportLoading ? "animate-spin" : ""} />
              </button>
            </div>
          </div>

          {reportLoading ? (
            <div className="flex flex-col items-center justify-center py-24">
              <span className="animate-spin text-[#cc181e] text-2xl font-black">●</span>
              <p className="text-xs text-slate-400 font-bold uppercase mt-2">Loading logs from database...</p>
            </div>
          ) : filteredInbounds.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-slate-100 rounded-3xl select-none">
              <Compass size={36} className="text-slate-300 mb-2 animate-bounce" />
              <p className="text-xs text-slate-400 font-bold uppercase">No records found matching criteria</p>
              <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Clear your search query or create high-priority routing requests.</p>
            </div>
          ) : (
            <div className="overflow-hidden border border-slate-150 rounded-xl relative">
              <table className="w-full text-left border-collapse table-auto">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 select-none text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    <th className="px-5 py-4">Item details (Model / Color)</th>
                    <th className="px-5 py-4 text-center">Container No</th>
                    <th className="px-5 py-4">Destination Store</th>
                    <th className="px-5 py-4 text-center">Quantity</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Client Name</th>
                    <th className="px-5 py-4">Sales Representative</th>
                    <th className="px-5 py-4">Remarks</th>
                    <th className="px-5 py-4 text-center">Action Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 text-xs font-bold text-slate-800">
                  {filteredInbounds.map((item: any) => (
                    <tr 
                      key={item.id} 
                      className={`hover:bg-slate-50/50 transition-colors ${
                        item.status === 'PENDING' ? 'border-l-4 border-amber-400' : 'border-l-4 border-emerald-500'
                      }`}
                    >
                      {/* Item Info */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {item.image_url && (
                            <img 
                              src={item.image_url} 
                              alt={item.model_no} 
                              onClick={() => setModalImage(item.image_url)}
                              className="w-10 h-10 rounded-lg object-cover border border-slate-100 shadow-sm cursor-zoom-in hover:brightness-95 hover:scale-105 active:scale-95 transition-all duration-200"
                              referrerPolicy="no-referrer"
                              title="Click to view full image"
                            />
                          )}
                          <div>
                            <p className="font-extrabold text-slate-950 font-mono text-xs uppercase leading-tight">{item.model_no}</p>
                            <div className="mt-1 text-[9px] font-bold text-slate-600 space-y-0.5 leading-tight">
                              <p className="uppercase"><span className="text-slate-400 font-medium font-sans">Category:</span> {item.product_category || 'N/A'}</p>
                              <p className="uppercase"><span className="text-slate-400 font-medium font-sans">Lthr Cat:</span> <span className="text-indigo-600 font-extrabold">{item.leather_category || 'N/A'}</span></p>
                              <p className="uppercase"><span className="text-slate-400 font-medium font-sans">Lthr Type:</span> {item.leather_type || 'N/A'}</p>
                              <p className="uppercase"><span className="text-slate-400 font-medium font-sans">Lthr Col:</span> <span className="text-amber-700 font-extrabold">{item.leather_colour || 'N/A'}</span></p>
                              <p className="uppercase"><span className="text-slate-400 font-medium font-sans">Item Col:</span> {item.item_colour || 'N/A'}</p>
                            </div>
                            <p className="text-[8px] text-slate-400 font-sans tracking-wide mt-1">Created: {new Date(item.created_at).toLocaleString('en-IN')}</p>
                          </div>
                        </div>
                      </td>

                      {/* Container */}
                      <td className="px-5 py-4 text-center font-mono font-black text-slate-900 bg-slate-50/50">
                        {item.ctnr_no || <span className="text-slate-400 font-sans font-medium italic">General Stock</span>}
                      </td>

                      {/* Store */}
                      <td className="px-5 py-4">
                        <div className="flex flex-col">
                          <span className="text-[#cc181e] bg-red-50 border border-rose-100 px-2 py-0.5 rounded-md inline-block max-w-fit text-[9px] font-black uppercase">{item.target_store_id}</span>
                          <span className="text-[10px] text-slate-500 mt-1 font-semibold">{item.target_store_name}</span>
                        </div>
                      </td>

                      {/* Qty */}
                      <td className="px-5 py-4 text-center font-extrabold font-sans text-slate-950 text-sm">
                        {item.quantity} pcs
                      </td>

                      {/* Badge status */}
                      <td className="px-5 py-4">
                        {item.status === 'PENDING' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-black uppercase rounded-lg bg-amber-50 text-amber-700 border border-amber-200 shadow-sm select-none">
                            <Clock size={11} />
                            PENDING ARRIVAL
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-black uppercase rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm select-none">
                            <CheckCircle2 size={11} />
                            COMPLETED
                          </span>
                        )}
                      </td>

                      {/* Booking link details - Client Name */}
                      <td className="px-5 py-4">
                        {item.is_client_booking === 1 ? (
                          <div className="bg-emerald-50/40 border border-emerald-100/50 p-2.5 rounded-lg text-[10px] font-black uppercase tracking-tight text-emerald-800 font-sans truncate max-w-[150px]">
                            {item.customer_name || 'N/A'}
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-400 italic uppercase font-semibold">General Stock</div>
                        )}
                      </td>

                      {/* Booking link details - Sales Representative */}
                      <td className="px-5 py-4 font-mono font-bold text-slate-700">
                        {item.is_client_booking === 1 ? (
                          <div className="bg-blue-50/40 border border-blue-100/50 p-2.5 rounded-lg text-[10px] font-black uppercase tracking-tight text-blue-800 font-sans truncate max-w-[150px]">
                            {item.sales_person_name || 'N/A'}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">N/A</span>
                        )}
                      </td>

                      {/* Remarks */}
                      <td className="px-5 py-4 font-normal text-slate-600 max-w-[150px] truncate">
                        {item.remarks || <span className="text-slate-350 italic">None</span>}
                      </td>

                      {/* Actions Done Dispatch */}
                      <td className="px-5 py-4 text-center select-none">
                        {item.status === 'PENDING' ? (
                          <div className="flex flex-col items-center gap-1 justify-center">
                            {dispatchConfirmId === item.id ? (
                              <div className="bg-amber-50 border border-amber-200 p-2 rounded-xl flex flex-col items-center gap-1.5 max-w-[160px] animate-fade-in shadow-sm">
                                <p className="text-[9px] font-black text-amber-800 uppercase text-center leading-tight">Arrived & adjust stock?</p>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleDoneDispatch(item.id)}
                                    className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[8px] font-black uppercase tracking-wider cursor-pointer font-sans"
                                  >
                                    YES
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDispatchConfirmId(null)}
                                    className="px-2 py-1 bg-slate-500 hover:bg-slate-600 text-white rounded text-[8px] font-black uppercase tracking-wider cursor-pointer font-sans"
                                  >
                                    NO
                                  </button>
                                </div>
                              </div>
                            ) : deleteConfirmId === item.id ? (
                              <div className="bg-rose-50 border border-rose-200 p-2 rounded-xl flex flex-col items-center gap-1.5 max-w-[160px] animate-fade-in shadow-sm">
                                <p className="text-[9px] font-black text-rose-800 uppercase text-center leading-tight">Discard record permanently?</p>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteInbound(item.id)}
                                    className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded text-[8px] font-black uppercase tracking-wider cursor-pointer font-sans"
                                  >
                                    DELETE
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setDeleteConfirmId(null)}
                                    className="px-2 py-1 bg-slate-500 hover:bg-slate-600 text-white rounded text-[8px] font-black uppercase tracking-wider cursor-pointer font-sans"
                                  >
                                    CANCEL
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1.5 justify-center">
                                {/* Done Dispatch trigger */}
                                <button
                                  type="button"
                                  onClick={() => setDispatchConfirmId(item.id)}
                                  className="px-3.5 py-1.5 bg-[#cc181e] hover:bg-emerald-600 duration-150 text-white rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1 cursor-pointer select-none shadow-sm shadow-red-200"
                                >
                                  <PackageCheck size={13} />
                                  Done Dispatch
                                </button>

                                {/* Discard request */}
                                <button
                                  type="button"
                                  onClick={() => setDeleteConfirmId(item.id)}
                                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-150 rounded-lg transition-all cursor-pointer"
                                  title="Discard Inbound"
                                >
                                  <XCircle size={15} />
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-[10px] font-black uppercase text-emerald-600 bg-emerald-50 border border-emerald-100/70 px-2.5 py-1 rounded-lg">
                            Adjusted & Received
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Reusable HD Image Lightbox Modal */}
      {modalImage && (
        <div 
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-4 cursor-zoom-out select-none"
          onClick={() => setModalImage(null)}
        >
          <div 
            className="relative max-w-4xl max-h-[85vh] bg-white p-3 rounded-3xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200" 
            onClick={(e) => e.stopPropagation()}
          >
            <img 
              src={modalImage} 
              alt="High Definition View" 
              className="max-w-full max-h-[72vh] object-contain rounded-2xl cursor-default"
              referrerPolicy="no-referrer"
            />
            <div className="mt-3.5 flex items-center justify-between px-3 select-none">
              <span className="text-[10px] font-extrabold uppercase text-slate-450 tracking-wider">HD Product Material Inspection</span>
              <button 
                onClick={() => setModalImage(null)} 
                className="px-5 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 font-extrabold text-[10px] rounded-full transition-all uppercase cursor-pointer"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
