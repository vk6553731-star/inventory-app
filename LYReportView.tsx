import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  HelpCircle, 
  Download, 
  RefreshCw, 
  CheckSquare, 
  PlusCircle, 
  Tags, 
  Info, 
  FileSpreadsheet, 
  Search,
  Upload,
  ShoppingCart,
  PackagePlus
} from 'lucide-react';

interface LYColumn {
  id: number;
  name: string;
  column_type: 'CONTAINER' | 'PI';
  loading_date?: string;
  expected_date?: string;
  dng_date?: string;
}

interface LYItem {
  id: number;
  sto: string;
  pic_url: string;
  status: string;
  model_no: string;
  colour: string;
  spec: string;
  avl: number;
  remarks: string;
  columns: Record<number, number>; // col_id -> quantity
  avl_qty_1?: number;
  avl_qty_2?: number;
  ctnr_receive_qty?: number;
}

export function LYReportView() {
  const [items, setItems] = useState<LYItem[]>([]);
  const [columns, setColumns] = useState<LYColumn[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Editing single AVL stock cell state
  const [editingAvlId, setEditingAvlId] = useState<number | null>(null);
  const [editingAvlVal, setEditingAvlVal] = useState<string>('');

  // Editing state for dynamic columns inline (name or dates)
  const [editingColId, setEditingColId] = useState<number | null>(null);
  const [editingColField, setEditingColField] = useState<'name' | 'loading_date' | 'expected_date' | 'dng_date' | null>(null);
  const [editingColVal, setEditingColVal] = useState<string>('');

  const startColEdit = (col: LYColumn, field: 'name' | 'loading_date' | 'expected_date' | 'dng_date') => {
    setEditingColId(col.id);
    setEditingColField(field);
    setEditingColVal(col[field] || '');
  };

  const cancelColEdit = () => {
    setEditingColId(null);
    setEditingColField(null);
    setEditingColVal('');
  };

  const saveColEdit = async (col: LYColumn) => {
    if (!editingColField) return;
    const newVal = editingColVal.trim();
    if (editingColField === 'name' && !newVal) {
      alert("Column name cannot be empty.");
      return;
    }

    const updatedCol = {
      ...col,
      [editingColField]: newVal
    };

    try {
      const res = await fetch(`/api/ly-columns/${col.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: updatedCol.name,
          column_type: updatedCol.column_type,
          loading_date: updatedCol.loading_date || '',
          expected_date: updatedCol.expected_date || '',
          dng_date: updatedCol.dng_date || ''
        })
      });

      if (!res.ok) {
        throw new Error("Failed to save column changes.");
      }

      setColumns(prev => prev.map(c => c.id === col.id ? updatedCol : c));
      setEditingColId(null);
      setEditingColField(null);
      setEditingColVal('');
    } catch (err: any) {
      alert(err.message || "Failed to update column");
    }
  };

  // Receiving Container States
  const [receivingColumnId, setReceivingColumnId] = useState<string>('');
  const [receiveModalOpen, setReceiveModalOpen] = useState(false);
  const [receiveSuccessMsg, setReceiveSuccessMsg] = useState<string | null>(null);

  const [masterProducts, setMasterProducts] = useState<any[]>([]);
  const [previewImageInfo, setPreviewImageInfo] = useState<{ url: string; title: string } | null>(null);

  // LY Column Purchases States
  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);
  const [selectedVariationId, setSelectedVariationId] = useState<string>('');
  const [purchaseForm, setPurchaseForm] = useState({
    column_id: '',
    item_id: 'new',
    model_no: '',
    colour: '',
    spec: '',
    sto: '',
    status: '',
    pic_url: '',
    remarks: '',
    avl: '0',
    purchase_qty: ''
  });

  // Custom confirmation modal states
  const [deleteRowModalOpen, setDeleteRowModalOpen] = useState(false);
  const [rowToDeleteId, setRowToDeleteId] = useState<number | null>(null);

  // Row Modal States (Add/Edit LY Row)
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<LYItem | null>(null);
  const [modalFormData, setModalFormData] = useState({
    sto: '',
    pic_url: '',
    status: '',
    model_no: '',
    colour: '',
    spec: '',
    avl: '0',
    remarks: '',
    colValues: {} as Record<number, string> // col_id_string -> quantity_string
  });

  const [uploadingPurchasePic, setUploadingPurchasePic] = useState(false);
  const [uploadingItemPic, setUploadingItemPic] = useState(false);

  // Helper to find a matching product image from products tab or existing sheet
  const findImageForProduct = (model: string, colour: string): string => {
    if (!model) return '';
    const activeModelNo = model.trim().toLowerCase();
    const activeColour = (colour || '').trim().toLowerCase();

    // 1. Exact match in masterProducts (model and colour)
    const exactMaster = masterProducts.find(p => {
      if (!p.model_no || p.model_no.trim().toLowerCase() !== activeModelNo) return false;
      const pColour = (p.item_colour || p.leather_colour || '').trim().toLowerCase();
      return pColour === activeColour;
    });
    if (exactMaster && exactMaster.image_url) return exactMaster.image_url;

    // 2. Exact match in existing LY sheet items (model and colour)
    const exactLy = items.find(it => {
      if (!it.model_no || it.model_no.trim().toLowerCase() !== activeModelNo) return false;
      return (it.colour || '').trim().toLowerCase() === activeColour;
    });
    if (exactLy && exactLy.pic_url) return exactLy.pic_url;

    // 3. Fallback to model-only match in masterProducts
    const modelMaster = masterProducts.find(p => 
      p.model_no && 
      p.model_no.trim().toLowerCase() === activeModelNo && 
      p.image_url
    );
    if (modelMaster && modelMaster.image_url) return modelMaster.image_url;

    // 4. Fallback to model-only match in LY items
    const modelLy = items.find(it => 
      it.model_no && 
      it.model_no.trim().toLowerCase() === activeModelNo && 
      it.pic_url
    );
    if (modelLy && modelLy.pic_url) return modelLy.pic_url;

    return '';
  };

  // Image Upload handler for Purchase dialog
  const handlePurchaseImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPurchasePic(true);
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setPurchaseForm(prev => ({ ...prev, pic_url: data.imageUrl }));
    } catch (error) {
      console.error("Upload failed:", error);
      alert("Image upload failed. Please try again.");
    } finally {
      setUploadingPurchasePic(false);
    }
  };

  // Image Upload handler for direct Add/Edit dialog
  const handleItemImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingItemPic(true);
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      setModalFormData(prev => ({ ...prev, pic_url: data.imageUrl }));
    } catch (error) {
      console.error("Upload failed:", error);
      alert("Image upload failed. Please try again.");
    } finally {
      setUploadingItemPic(false);
    }
  };

  // 1. Auto-fill Pic URL in Purchase Form (Modal 4) when Model or Colour changes
  useEffect(() => {
    if (purchaseForm.item_id === 'new' && purchaseForm.model_no) {
      const foundPicUrl = findImageForProduct(purchaseForm.model_no, purchaseForm.colour);
      if (foundPicUrl) {
        setPurchaseForm(prev => {
          if (!prev.pic_url || prev.pic_url === '' || (prev.colour && prev.pic_url !== foundPicUrl)) {
            return { ...prev, pic_url: foundPicUrl };
          }
          return prev;
        });
      }
    }
  }, [purchaseForm.model_no, purchaseForm.colour, purchaseForm.item_id, masterProducts, items]);

  // 2. Auto-fill Pic URL in Add Row Form (Modal 2) when Model or Colour changes
  useEffect(() => {
    if (!editingItem && itemModalOpen && modalFormData.model_no) {
      const foundPicUrl = findImageForProduct(modalFormData.model_no, modalFormData.colour);
      if (foundPicUrl) {
        setModalFormData(prev => {
          if (!prev.pic_url || prev.pic_url === '' || (prev.colour && prev.pic_url !== foundPicUrl)) {
            return { ...prev, pic_url: foundPicUrl };
          }
          return prev;
        });
      }
    }
  }, [modalFormData.model_no, modalFormData.colour, editingItem, itemModalOpen, masterProducts, items]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [itemsRes, colsRes, productsRes] = await Promise.all([
        fetch('/api/ly-items'),
        fetch('/api/ly-columns'),
        fetch('/api/products')
      ]);

      if (!itemsRes.ok || !colsRes.ok) {
        throw new Error("Failed to fetch LY Continuation sheet metadata");
      }

      const itemsData = await itemsRes.json();
      const colsData = await colsRes.json();

      setItems(itemsData);
      setColumns(colsData);

      if (productsRes && productsRes.ok) {
        const productsData = await productsRes.json();
        setMasterProducts(productsData);
      }
    } catch (err: any) {
      setError(err?.message || "An error occurred while loading LY Continuation Report");
    } finally {
      setLoading(false);
    }
  };

  // Inline editing for AVL column
  const startAvlEdit = (item: LYItem) => {
    setEditingAvlId(item.id);
    setEditingAvlVal(String(item.ctnr_receive_qty ?? 0));
  };

  const cancelAvlEdit = () => {
    setEditingAvlId(null);
    setEditingAvlVal('');
  };

  const saveAvlEdit = async (id: number) => {
    const val = parseInt(editingAvlVal, 10);
    if (isNaN(val)) {
      alert("Please enter a valid number for CTNR Receive Qty.");
      return;
    }

    const item = items.find(it => it.id === id);
    if (!item) return;

    try {
      const res = await fetch(`/api/ly-items/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sto: item.sto,
          pic_url: item.pic_url,
          status: item.status,
          model_no: item.model_no,
          colour: item.colour,
          spec: item.spec,
          avl: val, // updates DB 'avl' column (representing CTNR Receive Qty)
          remarks: item.remarks,
          columns: item.columns
        })
      });

      if (!res.ok) {
        throw new Error("Failed to save stock quantity.");
      }

      // Update in local state
      setItems(prev => prev.map(it => {
        if (it.id === id) {
          const avl_qty_1 = it.avl_qty_1 ?? 0;
          const ctnr_receive_qty = val;
          const avl_qty_2 = avl_qty_1 + ctnr_receive_qty;
          return {
            ...it,
            ctnr_receive_qty,
            avl_qty_2,
            avl: avl_qty_2
          };
        }
        return it;
      }));
      setEditingAvlId(null);
    } catch (err: any) {
      alert(err.message || "Failed to update quantity");
    }
  };

  // Receive Container integration
  const handleReceiveContainerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receivingColumnId) return;

    const column = columns.find(c => c.id === Number(receivingColumnId));
    if (!column) return;

    try {
      const res = await fetch('/api/ly-columns/receive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ column_id: Number(receivingColumnId) })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to receive container.");
      }

      setReceiveSuccessMsg(`Success! Container "${column.name}" received successfully. Quantities added to AVL columns and column has been archived.`);
      setReceivingColumnId('');
      fetchData();
      
      setTimeout(() => {
        setReceiveSuccessMsg(null);
        setReceiveModalOpen(false);
      }, 4000);

    } catch (err: any) {
      alert(err.message || "An error occurred during container receipt");
    }
  };

  // Unique Models computed from both products list and active continuation items
  const uniqueModels = React.useMemo(() => {
    const modelSet = new Set<string>();
    items.forEach(it => {
      if (it.model_no) modelSet.add(it.model_no.trim());
    });
    masterProducts.forEach(p => {
      if (p.model_no) modelSet.add(p.model_no.trim());
    });
    return Array.from(modelSet).sort();
  }, [items, masterProducts]);

  // Compute variations dynamically for currently selected purchaseForm.model_no
  const activeModelVariations = React.useMemo(() => {
    if (!purchaseForm.model_no) return [];
    const activeModelNo = purchaseForm.model_no.trim().toLowerCase();
    const vars: any[] = [];

    // Add existing items matching selection
    items.forEach(it => {
      if (it.model_no.trim().toLowerCase() === activeModelNo) {
        const isDup = vars.some(v => 
          v.colour.trim().toLowerCase() === (it.colour || '').trim().toLowerCase() &&
          v.spec.trim().toLowerCase() === (it.spec || '').trim().toLowerCase()
        );
        if (!isDup) {
          vars.push({
            source: 'existing_ly',
            id: `ly_${it.id}`,
            db_id: it.id,
            colour: it.colour || '',
            spec: it.spec || '',
            sto: it.sto || '',
            status: it.status || '',
            pic_url: it.pic_url || '',
            avl: it.avl || 0
          });
        }
      }
    });

    // Add master catalog products matching selection
    masterProducts.forEach(p => {
      if (p.model_no && p.model_no.trim().toLowerCase() === activeModelNo) {
        const itemColour = p.item_colour || p.leather_colour || '';
        let specText = p.spec_2 || p.product_category || '';
        if (p.leather_type) {
          specText += ` (${p.leather_type})`;
        }
        const isDup = vars.some(v => 
          v.colour.trim().toLowerCase() === itemColour.trim().toLowerCase() &&
          v.spec.trim().toLowerCase() === specText.trim().toLowerCase()
        );
        if (!isDup) {
          vars.push({
            source: 'master_product',
            id: `prod_${p.id}`,
            db_id: p.id,
            colour: itemColour,
            spec: specText,
            sto: 'MNSR GD',
            status: '',
            pic_url: p.image_url || '',
            avl: 0
          });
        }
      }
    });

    return vars;
  }, [purchaseForm.model_no, items, masterProducts]);

  const handlePurchaseModelChange = (selectedModel: string) => {
    setSelectedVariationId('');
    if (selectedModel === 'new') {
      setPurchaseForm(prev => ({
        ...prev,
        item_id: 'new',
        model_no: '',
        colour: '',
        spec: '',
        sto: '',
        status: '',
        pic_url: '',
        remarks: '',
        avl: '0'
      }));
    } else {
      const activeModelNo = selectedModel.trim().toLowerCase();
      const vars: any[] = [];

      items.forEach(it => {
        if (it.model_no.trim().toLowerCase() === activeModelNo) {
          const isDup = vars.some(v => 
            v.colour.trim().toLowerCase() === (it.colour || '').trim().toLowerCase() &&
            v.spec.trim().toLowerCase() === (it.spec || '').trim().toLowerCase()
          );
          if (!isDup) {
            vars.push({
              source: 'existing_ly',
              id: `ly_${it.id}`,
              db_id: it.id,
              colour: it.colour || '',
              spec: it.spec || '',
              sto: it.sto || '',
              status: it.status || '',
              pic_url: it.pic_url || '',
              avl: it.avl || 0,
              remarks: it.remarks || ''
            });
          }
        }
      });

      masterProducts.forEach(p => {
        if (p.model_no && p.model_no.trim().toLowerCase() === activeModelNo) {
          const itemColour = p.item_colour || p.leather_colour || '';
          let specText = p.spec_2 || p.product_category || '';
          if (p.leather_type) {
            specText += ` (${p.leather_type})`;
          }
          const isDup = vars.some(v => 
            v.colour.trim().toLowerCase() === itemColour.trim().toLowerCase() &&
            v.spec.trim().toLowerCase() === specText.trim().toLowerCase()
          );
          if (!isDup) {
            vars.push({
              source: 'master_product',
              id: `prod_${p.id}`,
              db_id: p.id,
              colour: itemColour,
              spec: specText,
              sto: 'MNSR GD',
              status: '',
              pic_url: p.image_url || '',
              avl: 0
            });
          }
        }
      });

      if (vars.length >= 1) {
        const firstVar = vars[0];
        setSelectedVariationId(firstVar.id);
        setPurchaseForm(prev => ({
          ...prev,
          item_id: firstVar.source === 'existing_ly' ? String(firstVar.db_id) : 'new',
          model_no: selectedModel,
          colour: firstVar.colour,
          spec: firstVar.spec,
          sto: firstVar.sto || 'MNSR GD',
          status: firstVar.status,
          pic_url: firstVar.pic_url,
          avl: String(firstVar.avl),
          remarks: firstVar.remarks || ''
        }));
      } else {
        // Clear children but set model_no so they must choose a variation
        setPurchaseForm(prev => ({
          ...prev,
          item_id: 'new',
          model_no: selectedModel,
          colour: '',
          spec: '',
          sto: '',
          status: '',
          pic_url: '',
          avl: '0'
        }));
      }
    }
  };

  const handleVariationChange = (varIdStr: string) => {
    setSelectedVariationId(varIdStr);
    const variation = activeModelVariations.find(v => String(v.id) === varIdStr);
    if (variation) {
      setPurchaseForm(prev => ({
        ...prev,
        item_id: variation.source === 'existing_ly' ? String(variation.db_id) : 'new',
        colour: variation.colour,
        spec: variation.spec,
        sto: variation.sto,
        status: variation.status,
        pic_url: variation.pic_url,
        avl: String(variation.avl),
        remarks: variation.remarks || ''
      }));
    } else {
      setPurchaseForm(prev => ({
        ...prev,
        item_id: 'new',
        colour: '',
        spec: '',
        sto: '',
        status: '',
        pic_url: '',
        avl: '0'
      }));
    }
  };

  const handlePurchaseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!purchaseForm.column_id) {
      alert("Please select a target Container or PI.");
      return;
    }
    const q = parseInt(purchaseForm.purchase_qty, 10);
    if (isNaN(q) || q <= 0) {
      alert("Please enter a valid Purchase Quantity greater than 0.");
      return;
    }
    if (purchaseForm.item_id === 'new' && !purchaseForm.model_no) {
      alert("Model Number is required for new items.");
      return;
    }

    try {
      const res = await fetch('/api/ly-items/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          column_id: Number(purchaseForm.column_id),
          item_id: purchaseForm.item_id === 'new' ? 'new' : Number(purchaseForm.item_id),
          model_no: purchaseForm.model_no,
          colour: purchaseForm.colour,
          spec: purchaseForm.spec,
          sto: purchaseForm.sto,
          status: purchaseForm.status,
          pic_url: purchaseForm.pic_url,
          remarks: purchaseForm.remarks,
          avl: Number(purchaseForm.avl) || 0,
          purchase_qty: q
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to submit purchase.");
      }

      setPurchaseModalOpen(false);
      
      // Reset form
      setPurchaseForm({
        column_id: '',
        item_id: 'new',
        model_no: '',
        colour: '',
        spec: '',
        sto: '',
        status: '',
        pic_url: '',
        remarks: '',
        avl: '0',
        purchase_qty: ''
      });

      // Refresh quantities and rows
      fetchData();
      alert("Success! Purchase registered in the chosen shipment column.");
    } catch (err: any) {
      alert(err.message || "An error occurred during submission.");
    }
  };

  // Delete row handler
  const confirmDeleteRow = (id: number) => {
    setRowToDeleteId(id);
    setDeleteRowModalOpen(true);
  };

  const executeDeleteRow = async () => {
    if (!rowToDeleteId) return;
    try {
      const res = await fetch(`/api/ly-items/${rowToDeleteId}`, {
        method: 'DELETE'
      });
      if (!res.ok) {
        throw new Error("Failed to delete LY item row.");
      }
      setItems(prev => prev.filter(it => it.id !== rowToDeleteId));
    } catch (err: any) {
      alert(err.message || "An error occurred.");
    } finally {
      setDeleteRowModalOpen(false);
      setRowToDeleteId(null);
    }
  };

  // Add / Edit Row Modal setup
  const openAddModal = () => {
    setEditingItem(null);
    const initialCols: Record<number, string> = {};
    columns.forEach(c => {
      initialCols[c.id] = '';
    });
    setModalFormData({
      sto: '',
      pic_url: '',
      status: '',
      model_no: '',
      colour: '',
      spec: '',
      avl: '0',
      remarks: '',
      colValues: initialCols
    });
    setItemModalOpen(true);
  };

  const openEditModal = (item: LYItem) => {
    setEditingItem(item);
    const colVals: Record<number, string> = {};
    columns.forEach(c => {
      colVals[c.id] = item.columns[c.id] !== undefined ? String(item.columns[c.id]) : '';
    });
    setModalFormData({
      sto: item.sto || '',
      pic_url: item.pic_url || '',
      status: item.status || '',
      model_no: item.model_no || '',
      colour: item.colour || '',
      spec: item.spec || '',
      avl: String(item.avl || 0),
      remarks: item.remarks || '',
      colValues: colVals
    });
    setItemModalOpen(true);
  };

  const handleModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalFormData.model_no) {
      alert("Model Number is required.");
      return;
    }

    // Format quantities map
    const colsPayload: Record<number, number> = {};
    Object.entries(modalFormData.colValues).forEach(([colIdStr, valStr]) => {
      const q = parseInt(valStr as string, 10);
      if (!isNaN(q) && q >= 0) {
        colsPayload[Number(colIdStr)] = q;
      }
    });

    const payload = {
      sto: modalFormData.sto,
      pic_url: modalFormData.pic_url,
      status: modalFormData.status,
      model_no: modalFormData.model_no,
      colour: modalFormData.colour,
      spec: modalFormData.spec,
      avl: parseInt(modalFormData.avl, 10) || 0,
      remarks: modalFormData.remarks,
      columns: colsPayload
    };

    try {
      let res;
      if (editingItem) {
        // Edit mode
        res = await fetch(`/api/ly-items/${editingItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        // Add mode
        res = await fetch('/api/ly-items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to persist LY item row.");
      }

      setItemModalOpen(false);
      fetchData();
    } catch (err: any) {
      alert(err.message || "Failed to submit row.");
    }
  };

  const handleModalColQtyChange = (colId: number, val: string) => {
    setModalFormData(prev => ({
      ...prev,
      colValues: {
        ...prev.colValues,
        [colId]: val
      }
    }));
  };

  // Filter items
  const filteredItems = items.filter(item => {
    const q = searchQuery.toLowerCase();
    return (
      (item.model_no || '').toLowerCase().includes(q) ||
      (item.colour || '').toLowerCase().includes(q) ||
      (item.spec || '').toLowerCase().includes(q) ||
      (item.sto || '').toLowerCase().includes(q) ||
      (item.status || '').toLowerCase().includes(q) ||
      (item.remarks || '').toLowerCase().includes(q)
    );
  });

  // Render headers
  const containerCols = columns.filter(c => c.column_type === 'CONTAINER');
  const piCols = columns.filter(c => c.column_type === 'PI');

  return (
    <div className="space-y-6 animate-fade-in text-slate-800 font-sans">
      {/* Top Banner / Breadcrumb */}
      <div className="bg-white border border-[#e2edf9] shadow-sm px-6 py-5 rounded-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2 tracking-tight">
              <FileSpreadsheet className="text-[#cc181e]" size={26} />
              LY CONTINUATION REPORT
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Real-time interactive tracker for stock orders and China containers. Red highlights represents pending supply lines.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={fetchData}
              className="px-3.5 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all flex items-center gap-1.5 text-xs font-bold font-sans uppercase tracking-wider cursor-pointer"
              title="Refresh sheet data"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>

            <button
              onClick={() => setReceiveModalOpen(true)}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl shadow-[0_3px_10px_rgba(245,158,11,0.25)] hover:shadow-lg transition-all flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              <CheckSquare size={14} />
              Receive Container
            </button>

            <button
              onClick={() => {
                // Pre-fill model selection
                setPurchaseForm({
                  column_id: '',
                  item_id: 'new',
                  model_no: '',
                  colour: '',
                  spec: '',
                  sto: '',
                  status: '',
                  pic_url: '',
                  remarks: '',
                  avl: '0',
                  purchase_qty: ''
                });
                setPurchaseModalOpen(true);
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-[0_3px_10px_rgba(16,185,129,0.25)] hover:shadow-lg transition-all flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
              title="Add a purchase log directly into a specific Container or PI column"
            >
              <ShoppingCart size={14} />
              Add PI/CTNR Purchase
            </button>

            <button
              onClick={openAddModal}
              className="px-4 py-2 bg-[#cc181e] hover:bg-[#b01318] text-white rounded-xl shadow-[0_3px_10px_rgba(204,24,30,0.25)] hover:shadow-lg transition-all flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              <Plus size={14} />
              Add Row
            </button>
          </div>
        </div>

        {/* Filters and search info */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="Search by Model, Color, Spec, Sto, Status, or Remarks..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-500 transition-all font-sans"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-amber-100 border border-amber-300"></span>
              Containers (China arrivals)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-emerald-100 border border-emerald-300"></span>
              Stock PIs (Orders placed)
            </span>
            <span className="text-slate-400">
              Total Rows: <strong className="text-slate-700 font-bold">{filteredItems.length}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Main Continuation Grid */}
      {loading ? (
        <div className="bg-white p-24 rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-center">
          <div className="w-12 h-12 border-4 border-[#cc181e] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 text-sm font-semibold mt-4">Loading Continuation Sheet data...</p>
        </div>
      ) : error ? (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-6 text-rose-800 text-sm">
          <strong>Error loading report:</strong> {error}
        </div>
      ) : (
        <div className="overflow-hidden border border-[#e2edf9] shadow-sm bg-white rounded-xl">
          <div className="overflow-x-auto max-h-[calc(100vh-225px)] overflow-y-auto custom-scrollbar">
            <table className="w-full text-[11px] border-collapse bg-white">
              
              {/* Category Super Header */}
              <thead>
                <tr className="bg-[#f4f7fb] text-[10px] font-black uppercase tracking-wider text-slate-800 border-b border-slate-200 sticky top-0 z-30 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  {/* Left non-dynamic items spacing */}
                  <th colSpan={8} className="px-4 py-3 bg-[#f4f7fb] text-slate-800 font-extrabold border-r border-[#e2edf9]/60">
                    Product Specification Details
                  </th>
                  
                  {/* Yellow CONTAINER Category Header */}
                  {containerCols.length > 0 && (
                    <th colSpan={containerCols.length} className="px-4 py-3 bg-amber-500/10 text-amber-950 font-black border-r border-[#e2edf9]/60 text-center">
                      LOADING & EXPECTED FROM CHINA (CONTAINER LINES)
                    </th>
                  )}
                  
                  {/* Green PI Category Header */}
                  {piCols.length > 0 && (
                    <th colSpan={piCols.length} className="px-4 py-3 bg-emerald-500/10 text-emerald-950 font-black border-r border-[#e2edf9]/60 text-center">
                      PENDING ORDER PIs (STOCK ORDER)
                    </th>
                  )}

                  {/* Actions & Remarks spacing */}
                  <th colSpan={2} className="px-4 py-3 bg-[#f4f7fb] text-slate-800 font-extrabold text-right">
                    Operational Controls
                  </th>
                </tr>

                {/* Date Row 1: LOADING DATE */}
                <tr className="bg-white text-[10px] font-bold border-b border-slate-100">
                  <th colSpan={8} className="px-3 py-2 text-right bg-[#f4f7fb]/20 text-slate-500 border-r border-[#e2edf9]/60 uppercase font-black tracking-wider">
                    LOADING DATE FROM KUKA
                  </th>
                  {containerCols.map(col => {
                    const isEditing = editingColId === col.id && editingColField === 'loading_date';
                    return (
                      <th key={`ld-${col.id}`} className="px-2 py-1 bg-amber-500/5 text-amber-950 border-r border-[#e2edf9]/40 font-mono text-center text-[11px] align-middle">
                        {isEditing ? (
                          <input
                            type="text"
                            className="w-full text-center bg-white border border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-500 rounded px-1 py-0.5 text-[11px] font-black font-mono text-slate-850"
                            value={editingColVal}
                            onChange={e => setEditingColVal(e.target.value)}
                            autoFocus
                            onKeyDown={e => {
                              if (e.key === 'Enter') saveColEdit(col);
                              if (e.key === 'Escape') cancelColEdit();
                            }}
                            onBlur={() => saveColEdit(col)}
                          />
                        ) : (
                          <div 
                            onClick={() => startColEdit(col, 'loading_date')}
                            className="cursor-pointer hover:bg-amber-100/70 rounded px-1 py-1 font-black text-amber-900 inline-block w-full text-center min-h-[22px] leading-relaxed transition-colors"
                            title="Click to edit loading date"
                          >
                            {col.loading_date || '-'}
                          </div>
                        )}
                      </th>
                    );
                  })}
                  {piCols.map(col => (
                    <th key={`ld-pi-${col.id}`} className="px-2 py-1 bg-emerald-500/5 border-r border-[#e2edf9]/40"></th>
                  ))}
                  <th colSpan={2} className="px-3 py-1 bg-slate-50/10 border-l border-slate-200"></th>
                </tr>

                {/* Date Row 2: EXPECTED DATE */}
                <tr className="bg-white text-[10px] font-bold border-b border-slate-100">
                  <th colSpan={8} className="px-3 py-2 text-right bg-[#f4f7fb]/20 text-slate-500 border-r border-[#e2edf9]/60 uppercase font-black tracking-wider">
                    KUKA EXPECTED DATE
                  </th>
                  {containerCols.map(col => {
                    const isEditing = editingColId === col.id && editingColField === 'expected_date';
                    return (
                      <th key={`ed-${col.id}`} className="px-2 py-1 bg-amber-500/5 text-amber-950 border-r border-[#e2edf9]/40 font-mono text-center text-[11px] align-middle">
                        {isEditing ? (
                          <input
                            type="text"
                            className="w-full text-center bg-white border border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-500 rounded px-1 py-0.5 text-[11px] font-black font-mono text-slate-850"
                            value={editingColVal}
                            onChange={e => setEditingColVal(e.target.value)}
                            autoFocus
                            onKeyDown={e => {
                              if (e.key === 'Enter') saveColEdit(col);
                              if (e.key === 'Escape') cancelColEdit();
                            }}
                            onBlur={() => saveColEdit(col)}
                          />
                        ) : (
                          <div 
                            onClick={() => startColEdit(col, 'expected_date')}
                            className="cursor-pointer hover:bg-amber-100/70 rounded px-1 py-1 font-black text-amber-900 inline-block w-full text-center min-h-[22px] leading-relaxed transition-colors"
                            title="Click to edit expected date"
                          >
                            {col.expected_date || '-'}
                          </div>
                        )}
                      </th>
                    );
                  })}
                  {piCols.map(col => (
                    <th key={`ed-pi-${col.id}`} className="px-2 py-1 bg-emerald-500/5 border-r border-[#e2edf9]/40"></th>
                  ))}
                  <th colSpan={2} className="px-3 py-1 bg-slate-50/10 border-l border-slate-200"></th>
                </tr>

                {/* Date Row 3: DNG DATE */}
                <tr className="bg-white text-[10px] font-bold border-b border-slate-200/80 shadow-sm">
                  <th colSpan={8} className="px-3 py-2 text-right bg-[#f4f7fb]/40 text-slate-600 border-r border-[#e2edf9]/60 uppercase font-black tracking-wider">
                    DNG DATE
                  </th>
                  {containerCols.map(col => {
                    const isEditing = editingColId === col.id && editingColField === 'dng_date';
                    return (
                      <th key={`dng-${col.id}`} className="px-2 py-1 bg-amber-500/10 text-amber-950 border-r border-[#e2edf9]/40 font-mono text-center text-[11px] font-black align-middle">
                        {isEditing ? (
                          <input
                            type="text"
                            className="w-full text-center bg-white border border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 rounded px-1 py-0.5 text-[11px] font-black font-mono text-slate-900"
                            value={editingColVal}
                            onChange={e => setEditingColVal(e.target.value)}
                            autoFocus
                            onKeyDown={e => {
                              if (e.key === 'Enter') saveColEdit(col);
                              if (e.key === 'Escape') cancelColEdit();
                            }}
                            onBlur={() => saveColEdit(col)}
                          />
                        ) : (
                          <div 
                            onClick={() => startColEdit(col, 'dng_date')}
                            className="cursor-pointer hover:bg-amber-200/80 bg-amber-100/50 border border-amber-200 rounded px-1.5 py-1 text-amber-950 inline-block w-full text-center min-h-[22px] leading-relaxed font-black transition-all shadow-sm hover:scale-105"
                            title="Click to edit DNG date"
                          >
                            {col.dng_date || '-'}
                          </div>
                        )}
                      </th>
                    );
                  })}
                  {piCols.map(col => (
                    <th key={`dng-pi-${col.id}`} className="px-2 py-1 bg-emerald-500/5 border-r border-[#e2edf9]/40"></th>
                  ))}
                  <th colSpan={2} className="px-3 py-1 bg-slate-50/10 border-l border-slate-200"></th>
                </tr>

                {/* Column Name Header Row */}
                <tr className="bg-[#f4f7fb] text-[10px] font-black uppercase tracking-wider text-slate-800 border-b border-slate-250/80 shadow-sm select-none">
                  {/* STO */}
                  <th className="w-[55px] px-4 py-3.5 font-bold text-center border-r border-[#e2edf9]/60">STO</th>
                  {/* PIC */}
                  <th className="w-[110px] px-4 py-3.5 text-center border-r border-[#e2edf9]/60 pl-5">Image</th>
                  {/* STATUS */}
                  <th className="w-[110px] px-4 py-3.5 border-r border-[#e2edf9]/60">STATUS</th>
                  {/* MODEL */}
                  <th className="w-[110px] px-4 py-3.5 border-r border-[#e2edf9]/60 text-left">MODEL</th>
                  {/* COLOUR */}
                  <th className="w-[120px] px-4 py-3.5 border-r border-[#e2edf9]/60 text-left">COLOUR</th>
                  {/* SPEC */}
                  <th className="w-[160px] px-4 py-3.5 border-r border-[#e2edf9]/60 text-left">SPEC (SOFA LAYOUT)</th>
                  {/* AVL QTY 1 */}
                  <th className="w-[100px] px-1 py-3.5 border-r border-[#e2edf9]/60 text-center bg-[#edf4fc]/15 text-sky-950 font-black text-[10px] leading-tight select-none" title="Main Report Total - Booking quantity">
                    AVL QTY 1<br/><span className="text-[8px] font-bold text-sky-800">(TOTAL - BOOKING)</span>
                  </th>
                  {/* AVL QTY 2 */}
                  <th className="w-[115px] px-1 py-3.5 border-r border-[#e2edf9]/60 text-center bg-[#edf4fc]/30 text-sky-950 font-black text-[10px] leading-tight select-none" title="AVL Qty 1 + Received Container (CTNR Receive)">
                    AVL QTY 2<br/><span className="text-[8px] font-bold text-sky-850">(AVL 1 + CTNR REC)</span>
                  </th>

                  {/* Container dynamic columns */}
                  {containerCols.map(col => {
                    const isEditing = editingColId === col.id && editingColField === 'name';
                    return (
                      <th key={col.id} className="w-[100px] px-2 py-3.5 text-center border-r border-amber-200/50 bg-amber-500/10 text-amber-950 font-sans font-black text-xs select-none align-middle">
                        {isEditing ? (
                          <input
                            type="text"
                            className="w-full text-center bg-white border border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 rounded px-1 py-0.5 text-xs text-slate-950 font-bold"
                            value={editingColVal}
                            onChange={e => setEditingColVal(e.target.value)}
                            autoFocus
                            onKeyDown={e => {
                              if (e.key === 'Enter') saveColEdit(col);
                              if (e.key === 'Escape') cancelColEdit();
                            }}
                            onBlur={() => saveColEdit(col)}
                          />
                        ) : (
                          <div 
                            onClick={() => startColEdit(col, 'name')}
                            className="cursor-pointer hover:bg-amber-100 rounded px-1 py-1 flex items-center justify-center gap-1 font-black text-amber-950"
                            title="Click to edit column name"
                          >
                            <span>{col.name}</span>
                          </div>
                        )}
                      </th>
                    );
                  })}

                  {/* PI dynamic columns */}
                  {piCols.map(col => {
                    const isEditing = editingColId === col.id && editingColField === 'name';
                    return (
                      <th key={col.id} className="w-[105px] px-2 py-3.5 text-center border-r border-emerald-250 bg-emerald-100 text-emerald-950 font-sans font-bold text-xs select-none align-middle">
                        {isEditing ? (
                          <input
                            type="text"
                            className="w-full text-center bg-white border border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 rounded px-1 py-0.5 text-xs text-slate-950 font-bold"
                            value={editingColVal}
                            onChange={e => setEditingColVal(e.target.value)}
                            autoFocus
                            onKeyDown={e => {
                              if (e.key === 'Enter') saveColEdit(col);
                              if (e.key === 'Escape') cancelColEdit();
                            }}
                            onBlur={() => saveColEdit(col)}
                          />
                        ) : (
                          <div 
                            onClick={() => startColEdit(col, 'name')}
                            className="cursor-pointer hover:bg-emerald-200 rounded px-1 py-1 flex items-center justify-center gap-1 font-bold text-emerald-950"
                            title="Click to edit column name"
                          >
                            <span>{col.name}</span>
                          </div>
                        )}
                      </th>
                    );
                  })}

                  {/* Remarks */}
                  <th className="w-[200px] px-4 py-3.5 border-r border-[#e2edf9]/60">REMARKS</th>
                  {/* Actions */}
                  <th className="w-[90px] px-4 py-3.5 text-right">ACTION</th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-[#e2edf9]/60">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={10 + columns.length} className="px-6 py-20 text-center text-slate-400 text-sm">
                      No matching records found in LY Continuation sheet.
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item, idx) => {
                    const isEven = idx % 2 === 0;
                    const rowBg = isEven ? "bg-[#f4f7fb]/60" : "bg-white";
                    return (
                      <tr key={item.id} className={`${rowBg} hover:bg-[#edf5fc]/40 transition-colors text-[11px] font-sans text-slate-800`}>
                        {/* STO */}
                        <td className="px-4 py-4 text-center border-r border-[#e2edf9]/60 font-mono font-bold text-slate-500">
                          {item.sto || '-'}
                        </td>

                        {/* PIC */}
                        <td className="px-4 py-4 pl-5 border-r border-[#e2edf9]/60">
                          {item.pic_url ? (
                            <div 
                              className="w-[110px] h-16 bg-white border border-[#e2eaf4] rounded p-1 flex items-center justify-center overflow-hidden hover:shadow-md cursor-pointer transition-all shrink-0 mx-auto"
                              onClick={() => {
                                setPreviewImageInfo({
                                  url: item.pic_url,
                                  title: `${item.model_no || 'Model'} ${item.colour ? `(${item.colour})` : ''} - Spec: ${item.spec || 'NA'}`
                                });
                              }}
                              title="Click to view full image"
                            >
                              <img 
                                src={item.pic_url} 
                                alt={item.model_no} 
                                className="w-full h-full object-contain" 
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  (e.target as any).style.display = 'none';
                                }}
                              />
                            </div>
                          ) : (
                            <div className="w-[110px] h-16 bg-white border border-[#e2eaf4] rounded flex items-center justify-center text-slate-300 mx-auto">
                              <span className="text-[9px] font-black text-slate-400">NO PIC</span>
                            </div>
                          )}
                        </td>

                        {/* STATUS */}
                        <td className="px-4 py-4 border-r border-[#e2edf9]/60 text-slate-600 font-semibold tracking-tight uppercase">
                          {item.status ? (
                            <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded-md font-bold text-[10px]">
                              {item.status}
                            </span>
                          ) : (
                            <span className="text-slate-300 italic">none</span>
                          )}
                        </td>

                        {/* MODEL */}
                        <td className="px-4 py-4 border-r border-[#e2edf9]/60 font-bold text-slate-800 uppercase tracking-tight text-left">
                          {item.model_no}
                        </td>

                        {/* COLOUR */}
                        <td className="px-4 py-4 border-r border-[#e2edf9]/60 text-slate-600 font-semibold uppercase tracking-tight text-left">
                          {item.colour || '-'}
                        </td>

                        {/* SPEC */}
                        <td className="px-4 py-4 border-r border-[#e2edf9]/60 text-slate-600 font-medium tracking-tight text-left leading-normal whitespace-normal overflow-wrap-break">
                          {item.spec || '-'}
                        </td>

                        {/* AVL QTY 1 */}
                        <td className="px-4 py-4 border-r border-[#e2edf9]/60 text-center font-mono bg-[#edfec0]/5 text-sky-950 font-bold text-xs select-none">
                          <span title="Main Report Total Qty - Booking Qty">
                            {item.avl_qty_1 ?? 0}
                          </span>
                        </td>

                        {/* AVL QTY 2 (IN-LINE EDITABLE CELL FOR CTNR RECEIVE) */}
                        <td className="px-4 py-4 border-r border-[#e2edf9]/80 text-center font-mono bg-[#edf4fc]/30 text-sky-950 font-bold text-sm">
                          {editingAvlId === item.id ? (
                            <div className="flex items-center justify-center gap-1">
                              <span className="text-[10px] text-slate-500 font-sans mr-0.5">Rec:</span>
                              <input
                                type="text"
                                className="w-12 text-center bg-white border border-sky-450 focus:outline-none focus:ring-1 focus:ring-sky-500 rounded px-1 py-0.5 text-xs text-slate-850 font-mono font-bold"
                                value={editingAvlVal}
                                onChange={e => setEditingAvlVal(e.target.value)}
                                autoFocus
                                onKeyDown={e => {
                                  if (e.key === 'Enter') saveAvlEdit(item.id);
                                  if (e.key === 'Escape') cancelAvlEdit();
                                }}
                              />
                              <button 
                                onClick={() => saveAvlEdit(item.id)}
                                className="p-0.5 text-emerald-600 hover:bg-emerald-50 rounded"
                              >
                                <Check size={12} />
                              </button>
                              <button 
                                onClick={cancelAvlEdit}
                                className="p-0.5 text-rose-500 hover:bg-rose-50 rounded"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ) : (
                            <div 
                              onClick={() => startAvlEdit(item)}
                              className="cursor-pointer hover:bg-sky-100/60 rounded px-1.5 py-1 flex flex-col items-center justify-center gap-0.5 group transition-colors"
                              title="Double click or tap to edit CTNR received quantity inline"
                            >
                              <div className="flex items-center gap-1">
                                <span className="text-sm font-black text-slate-950">{item.avl_qty_2 ?? 0}</span>
                                <Edit3 size={10} className="opacity-0 group-hover:opacity-60 text-sky-600 transition-opacity" />
                              </div>
                              <div className="text-[9px] font-normal text-slate-400 tracking-tight leading-none uppercase">
                                CTNR Rec: <span className="font-bold text-sky-805 bg-sky-100/80 px-1 py-0.2 rounded-md">{item.ctnr_receive_qty ?? 0}</span>
                              </div>
                            </div>
                          )}
                        </td>

                        {/* Quantities in containers (Yellow) */}
                        {containerCols.map(col => {
                          const qty = item.columns[col.id];
                          return (
                            <td key={col.id} className="px-2 py-4 text-center border-r border-[#e2edf9]/40 bg-amber-500/5 font-mono text-amber-950 font-black text-sm">
                              {qty !== undefined && qty !== 0 ? (
                                <span className="bg-amber-100 text-amber-950 font-black px-1.5 py-0.5 rounded-md min-w-8 inline-block select-none shadow-sm text-[11px]">
                                  {qty}
                                </span>
                              ) : (
                                <span className="text-slate-200 font-light">-</span>
                              )}
                            </td>
                          );
                        })}

                        {/* Quantities in PIs (Green) */}
                        {piCols.map(col => {
                          const qty = item.columns[col.id];
                          return (
                            <td key={col.id} className="px-2 py-4 text-center border-r border-[#e2edf9]/40 bg-emerald-500/5 font-mono text-emerald-950 font-bold">
                              {qty !== undefined && qty !== 0 ? (
                                <span className="bg-emerald-100 text-emerald-950 font-extrabold px-1.5 py-0.5 rounded-md min-w-8 inline-block shadow-sm text-[11px]">
                                  {qty}
                                </span>
                              ) : (
                                <span className="text-slate-200 font-light">-</span>
                              )}
                            </td>
                          );
                        })}

                        {/* Remarks */}
                        <td className="px-4 py-4 border-r border-[#e2edf9]/60 text-slate-650 leading-normal">
                          {item.remarks ? (
                            <div className="whitespace-pre-line font-medium text-[11px]">
                              {item.remarks}
                            </div>
                          ) : (
                            <span className="text-slate-250 font-light italic text-[10px]">No remarks</span>
                          )}
                        </td>

                        {/* Action buttons (Edit & Trash) */}
                        <td className="px-4 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditModal(item);
                              }}
                              className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 rounded-lg transition-all cursor-pointer flex items-center justify-center shadow-sm"
                              title="Edit item information"
                            >
                              <Edit3 size={14} className="pointer-events-none" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                confirmDeleteRow(item.id);
                              }}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-800 rounded-lg transition-all cursor-pointer flex items-center justify-center shadow-sm"
                              title="Delete row"
                            >
                              <Trash2 size={14} className="pointer-events-none" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>

            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: RECEIVE CONTAINER */}
      {receiveModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-100 shadow-2xl overflow-hidden p-6 animate-scale-up">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5 text-slate-800">
              <h3 className="text-base font-black uppercase tracking-tight flex items-center gap-2">
                <CheckSquare className="text-amber-500" size={18} />
                Receive Container (Arrived)
              </h3>
              <button 
                onClick={() => setReceiveModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {receiveSuccessMsg && (
              <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-xl text-xs font-semibold">
                {receiveSuccessMsg}
              </div>
            )}

            <form onSubmit={handleReceiveContainerSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Select Container Line / Col to Receive
                  </label>
                  <p className="text-[11px] text-slate-400 mb-3 leading-tight">
                    Receiving a container will take the quantities from that column, ADD them to the corresponding item AVL (Available) stock column, and then permanently DELETE that column.
                  </p>
                  
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/15 focus:border-amber-500 font-medium text-slate-700"
                    value={receivingColumnId}
                    onChange={e => setReceivingColumnId(e.target.value)}
                    required
                  >
                    <option value="">-- Choose Container --</option>
                    {columns.map(col => (
                      <option key={col.id} value={col.id}>
                        {col.name} {col.column_type === 'PI' ? '(PI Order)' : `(Container ${col.dng_date ? `- DNG: ${col.dng_date}` : ''})`}
                      </option>
                    ))}
                  </select>
                  
                  {receivingColumnId && (() => {
                    const col = columns.find(c => c.id === Number(receivingColumnId));
                    if (!col) return null;
                    return (
                      <div className="mt-4 p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-xs font-semibold leading-relaxed animate-fade-in shadow-sm">
                        ⚠️ <strong className="text-amber-955 font-black">CRITICAL CONFIRMATION:</strong>
                        <br />
                        Are you sure container <strong className="text-[#cc181e] font-extrabold">"{col.name}"</strong> has been received?
                        This will merge its quantities directly into respective item AVL stock values and <strong className="text-[#cc181e] underline">permanently delete</strong> this container column.
                      </div>
                    );
                  })()}
                </div>

                <div className="flex gap-3 pt-4 border-t border-slate-100 mt-6">
                  <button
                    type="button"
                    onClick={() => setReceiveModalOpen(false)}
                    className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-[0_3px_10px_rgba(245,158,11,0.2)] transition-all flex items-center justify-center gap-1"
                    disabled={!receivingColumnId}
                  >
                    Confirm & Add to Stock
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD / EDIT ROW MODAL */}
      {itemModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-100 shadow-2xl overflow-hidden p-6 animate-scale-up max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4 text-slate-800 flex-shrink-0">
              <h3 className="text-base font-black uppercase tracking-tight flex items-center gap-2">
                <PlusCircle className="text-[#cc181e]" size={18} />
                {editingItem ? 'Edit LY Continuation Row' : 'Add New Continuation Row'}
              </h3>
              <button 
                onClick={() => setItemModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="flex-1 overflow-y-auto pr-1 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* MODEL NO */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Model No *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., 9615"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-500 font-medium"
                    value={modalFormData.model_no}
                    onChange={e => setModalFormData(p => ({ ...p, model_no: e.target.value }))}
                  />
                </div>

                {/* COLOUR */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Leather/Item Colour
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., W758098"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-500 font-medium"
                    value={modalFormData.colour}
                    onChange={e => setModalFormData(p => ({ ...p, colour: e.target.value }))}
                  />
                </div>

                {/* STO */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    STO (Store Code)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., ART"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-500 font-medium"
                    value={modalFormData.sto}
                    onChange={e => setModalFormData(p => ({ ...p, sto: e.target.value }))}
                  />
                </div>

                {/* STATUS */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Status
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., C IN KBSP"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-500 font-medium"
                    value={modalFormData.status}
                    onChange={e => setModalFormData(p => ({ ...p, status: e.target.value }))}
                  />
                </div>

                {/* SPEC */}
                <div className="col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Spec (Sofa Configurations)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 2LAF E+2RAF+KP+P"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-500 font-medium"
                    value={modalFormData.spec}
                    onChange={e => setModalFormData(p => ({ ...p, spec: e.target.value }))}
                  />
                </div>

                {/* AVL QTY */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Container Received Qty (CTNR Receive / Manual Addition)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="0"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-500 font-mono font-bold"
                    value={modalFormData.avl}
                    onChange={e => setModalFormData(p => ({ ...p, avl: e.target.value }))}
                  />
                </div>

                {/* PIC URL */}
                <div className="col-span-2 md:col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Product Pic URL / Image Upload
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="https://..."
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-500 font-medium"
                      value={modalFormData.pic_url}
                      onChange={e => setModalFormData(p => ({ ...p, pic_url: e.target.value }))}
                    />
                    <div className="relative">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleItemImageUpload}
                        className="hidden"
                        id="item-img-upload"
                      />
                      <label
                        htmlFor="item-img-upload"
                        className="h-full px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl flex items-center justify-center cursor-pointer transition-colors text-xs font-bold gap-1 shadow-sm select-none"
                        title="Upload local image"
                      >
                        <Upload size={14} />
                        {uploadingItemPic ? '...' : 'Browse'}
                      </label>
                    </div>
                  </div>
                  {modalFormData.pic_url && (
                    <div className="mt-2 flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl p-1.5 w-max">
                      <img
                        src={modalFormData.pic_url}
                        alt="Preview"
                        className="w-10 h-10 object-contain rounded border bg-white"
                        referrerPolicy="no-referrer"
                      />
                      <span className="text-[10px] font-mono text-slate-400 overflow-hidden text-ellipsis max-w-[150px] whitespace-nowrap">
                        {modalFormData.pic_url}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* DYNAMIC PIPELINE COLUMNS QUANTITIES */}
              <div className="border-t border-slate-100 pt-4 mt-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 mb-3 flex items-center gap-1.5">
                  <Info size={14} className="text-amber-500" />
                  Supply Pipeline Quantities (China Containers & PIs)
                </h4>
                
                {columns.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">No custom Container or PI columns have been added yet in the system. Use the "Add Container / PI" tab to create columns first.</p>
                ) : (
                  <div className="grid grid-cols-3 gap-3">
                    {columns.map(col => (
                      <div 
                        key={col.id} 
                        className={`p-2.5 rounded-xl border flex flex-col justify-between ${
                          col.column_type === 'CONTAINER' 
                            ? 'bg-amber-50/40 border-amber-200/60' 
                            : 'bg-emerald-50/40 border-emerald-200/60'
                        }`}
                      >
                        <span className="text-[10px] font-bold text-slate-600 block line-clamp-1 mb-1" title={col.name}>
                          {col.name}
                        </span>
                        <input
                          type="number"
                          placeholder="qty"
                          min="0"
                          className="w-full bg-white border border-slate-200 focus:outline-none focus:ring-1 focus:ring-red-500 rounded-lg px-2.5 py-1.5 text-xs text-center font-mono font-bold"
                          value={modalFormData.colValues[col.id] || ''}
                          onChange={e => handleModalColQtyChange(col.id, e.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* REMARKS */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Remarks / Client Bookings
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g., 2 YSG CIENT&#10;6 CP NRJG"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-500 font-medium text-slate-700 whitespace-pre-line"
                  value={modalFormData.remarks}
                  onChange={e => setModalFormData(p => ({ ...p, remarks: e.target.value }))}
                />
              </div>

              {/* SUBMIT */}
              <div className="flex gap-3 pt-5 border-t border-slate-100 mt-6 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setItemModalOpen(false)}
                  className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-[#cc181e] hover:bg-[#b01318] text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-[0_3px_10px_rgba(204,24,30,0.2)] transition-all"
                >
                  {editingItem ? 'Save Changes' : 'Add Row'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* MODAL 3: DELETE ROW CONFIRMATION MODAL */}
      {deleteRowModalOpen && rowToDeleteId && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 overflow-hidden animate-scale-up">
            <div className="flex items-center gap-3 text-rose-600 mb-4 pb-3 border-b border-rose-50">
              <Trash2 size={22} className="stroke-[2.5]" />
              <h3 className="text-base font-black uppercase tracking-tight">Delete Row Confirmation</h3>
            </div>
            
            <p className="text-sm text-slate-600 font-medium leading-relaxed mb-6">
              Are you sure you want to delete this row entirely from the LY continuation sheet?
              <br /><br />
              <span className="text-rose-600 font-bold">WARNING:</span> This row and all its recorded container quantities will be <strong className="text-rose-700 font-bold underline">permanently deleted.</strong> This operation cannot be undone.
            </p>

            <div className="flex gap-3 justify-end pt-2 border-t border-slate-50">
              <button
                type="button"
                onClick={() => {
                  setDeleteRowModalOpen(false);
                  setRowToDeleteId(null);
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-705 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeDeleteRow}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NEW MODAL 4: LOG COLUMNS / PI PURCHASE MODAL */}
      {purchaseModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-100 shadow-2xl overflow-hidden p-6 animate-scale-up max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4 text-slate-800 flex-shrink-0">
              <h3 className="text-base font-black uppercase tracking-tight flex items-center gap-2 text-emerald-600">
                <ShoppingCart size={20} className="stroke-[2.5]" />
                Log Container / PI Purchase Row
              </h3>
              <button 
                onClick={() => setPurchaseModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handlePurchaseSubmit} className="flex-1 overflow-y-auto pr-1 space-y-4">
              <div className="bg-emerald-50/40 border border-emerald-200/50 rounded-2xl p-4 space-y-3.5">
                <p className="text-[11px] text-emerald-800 font-semibold leading-relaxed">
                  💡 <strong>Tip:</strong> If the model already exists on the continuation sheet, select it below and we will automatically append the quantity to your selected Container/PI shipment. If it is new, select the first option to input fresh product details.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* SELECT CORRESPONDING CONTAINER/PI */}
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                      Target Container / PI Column *
                    </label>
                    <select
                      required
                      className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-slate-700 shadow-sm"
                      value={purchaseForm.column_id}
                      onChange={e => setPurchaseForm(p => ({ ...p, column_id: e.target.value }))}
                    >
                      <option value="">-- Choose Shipment Column --</option>
                      {columns.map(col => (
                        <option key={col.id} value={col.id}>
                          {col.name} {col.column_type === 'PI' ? '(PI Shipment Order)' : '(Container)'}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* CHOOSE SOFA MODEL NO */}
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                      Choose Sofa Model *
                    </label>
                    <select
                      required
                      className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-slate-700 shadow-sm"
                      value={purchaseForm.model_no || 'new'}
                      onChange={e => {
                        const val = e.target.value;
                        handlePurchaseModelChange(val);
                      }}
                    >
                      <option value="new">🆕 [Create Brand New / Custom Model]</option>
                      {uniqueModels.map(m => (
                        <option key={m} value={m}>
                          🛋️ Model {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* DYNAMIC VARIATION / CATEGORY SELECTOR FROM SEED/CATALOG */}
                {purchaseForm.model_no && activeModelVariations.length > 0 && (
                  <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-2xl p-4 mt-2 shadow-sm">
                    <label className="block text-[10px] font-black uppercase tracking-wider text-emerald-800 mb-1 flex items-center gap-1">
                      <PlusCircle size={14} className="text-emerald-600 animate-pulse" />
                      Select Model Configuration (Colour / Leather Variant) *
                    </label>
                    <p className="text-[10px] text-emerald-700 mb-2 leading-tight font-medium">
                      We detected <strong>{activeModelVariations.length} preset configurations</strong>. Select one below to auto-populate specifications & details:
                    </p>
                    <select
                      className="w-full bg-white border-2 border-emerald-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-slate-800 shadow-sm"
                      value={selectedVariationId}
                      onChange={e => handleVariationChange(e.target.value)}
                    >
                      <option value="">-- Choose variation to autofill --</option>
                      {activeModelVariations.map((v) => (
                        <option key={v.id} value={v.id}>
                          🎨 Color: {v.colour || 'none'} | Spec: {v.spec || 'none'} {v.source === 'existing_ly' ? '(Active on LY Sheet)' : '(Product catalog)'}
                        </option>
                      ))}
                      <option value="custom">✨ [Manual entry / Custom configuration]</option>
                    </select>
                  </div>
                )}

                {/* PURCHASE QTY */}
                <div className="pt-2 border-t border-emerald-100 flex items-center gap-4">
                  <div className="flex-1">
                    <label className="block text-xs font-black uppercase tracking-wider text-emerald-800 mb-1">
                      Purchase / Load Quantity *
                    </label>
                    <p className="text-[10px] text-slate-400 mb-1 leading-none">Enter the number of units ordered under this shipment</p>
                  </div>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="e.g., 5"
                    className="w-32 bg-white border-2 border-emerald-500 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono font-black text-center text-emerald-950 shadow-md"
                    value={purchaseForm.purchase_qty}
                    onChange={e => setPurchaseForm(p => ({ ...p, purchase_qty: e.target.value }))}
                  />
                </div>
              </div>

              {/* SOFA PRODUCT DETAILS */}
              <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/50 space-y-3">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-700 flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <PackagePlus size={14} className="text-slate-500" />
                  Sofa Line Item Details
                </h4>

                <div className="grid grid-cols-2 gap-3.5">
                  {/* MODEL NO */}
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                      Model No *
                    </label>
                    <input
                      type="text"
                      required
                      disabled={purchaseForm.item_id !== 'new'}
                      placeholder="e.g., 9615"
                      className="w-full bg-white disabled:bg-slate-100/80 border border-slate-200/80 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 shadow-sm"
                      value={purchaseForm.model_no}
                      onChange={e => {
                        const val = e.target.value;
                        setPurchaseForm(p => ({ ...p, model_no: val }));
                        const matchedModel = uniqueModels.find(m => m.trim().toLowerCase() === val.trim().toLowerCase());
                        if (matchedModel) {
                          handlePurchaseModelChange(matchedModel);
                        }
                      }}
                    />
                  </div>

                  {/* COLOUR */}
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                      Leather / Item Colour
                    </label>
                    <input
                      type="text"
                      disabled={purchaseForm.item_id !== 'new'}
                      placeholder="e.g., W75"
                      className="w-full bg-white disabled:bg-slate-100/80 border border-slate-200/80 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 shadow-sm"
                      value={purchaseForm.colour}
                      onChange={e => setPurchaseForm(p => ({ ...p, colour: e.target.value }))}
                    />
                  </div>

                  {/* SPEC */}
                  <div className="col-span-2">
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                      Spec (Sofa Configuration Configuration)
                    </label>
                    <input
                      type="text"
                      disabled={purchaseForm.item_id !== 'new'}
                      placeholder="e.g., 2LAF E+2RAF+KP+P"
                      className="w-full bg-white disabled:bg-slate-100/80 border border-slate-200/80 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 shadow-sm"
                      value={purchaseForm.spec}
                      onChange={e => setPurchaseForm(p => ({ ...p, spec: e.target.value }))}
                    />
                  </div>

                  {/* STO */}
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                      STO (Store Code)
                    </label>
                    <input
                      type="text"
                      disabled={purchaseForm.item_id !== 'new'}
                      placeholder="e.g., ART"
                      className="w-full bg-white disabled:bg-slate-100/80 border border-slate-200/80 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 shadow-sm"
                      value={purchaseForm.sto}
                      onChange={e => setPurchaseForm(p => ({ ...p, sto: e.target.value }))}
                    />
                  </div>

                  {/* STATUS */}
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                      Status
                    </label>
                    <input
                      type="text"
                      disabled={purchaseForm.item_id !== 'new'}
                      placeholder="e.g., C IN KBSP"
                      className="w-full bg-white disabled:bg-slate-100/80 border border-slate-200/80 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 shadow-sm"
                      value={purchaseForm.status}
                      onChange={e => setPurchaseForm(p => ({ ...p, status: e.target.value }))}
                    />
                  </div>

                  {/* AVL STOCK */}
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                      Available Stock (AVL)
                    </label>
                    <input
                      type="number"
                      min="0"
                      disabled={purchaseForm.item_id !== 'new'}
                      placeholder="0"
                      className="w-full bg-white disabled:bg-slate-100/80 border border-slate-200/80 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono font-bold text-slate-700 shadow-sm"
                      value={purchaseForm.avl}
                      onChange={e => setPurchaseForm(p => ({ ...p, avl: e.target.value }))}
                    />
                  </div>

                  {/* PIC URL */}
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                      Pic URL / Image Upload
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        disabled={purchaseForm.item_id !== 'new'}
                        placeholder="https://..."
                        className="flex-1 bg-white disabled:bg-slate-100/80 border border-slate-200/80 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-750 shadow-sm"
                        value={purchaseForm.pic_url}
                        onChange={e => setPurchaseForm(p => ({ ...p, pic_url: e.target.value }))}
                      />
                      {purchaseForm.item_id === 'new' && (
                        <div className="relative">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePurchaseImageUpload}
                            className="hidden"
                            id="purchase-img-upload"
                          />
                          <label
                            htmlFor="purchase-img-upload"
                            className="h-full px-3.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl flex items-center justify-center cursor-pointer transition-colors text-xs font-bold gap-1 shadow-sm select-none"
                            title="Upload local image"
                          >
                            <Upload size={14} className="text-emerald-600" />
                            {uploadingPurchasePic ? '...' : 'Browse'}
                          </label>
                        </div>
                      )}
                    </div>
                    {purchaseForm.pic_url && (
                      <div className="mt-2 flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-xl p-1.5 w-max">
                        <img
                          src={purchaseForm.pic_url}
                          alt="Preview"
                          className="w-10 h-10 object-contain rounded border bg-white"
                          referrerPolicy="no-referrer"
                        />
                        <span className="text-[10px] font-mono text-slate-400 overflow-hidden text-ellipsis max-w-[150px] whitespace-nowrap">
                          {purchaseForm.pic_url}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* REMARKS */}
                  <div className="col-span-2">
                    <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                      Remarks / Client Bookings
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Client configuration & remarks..."
                      className="w-full bg-white border border-slate-200/80 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-slate-700 shadow-sm whitespace-pre-line"
                      value={purchaseForm.remarks}
                      onChange={e => setPurchaseForm(p => ({ ...p, remarks: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex gap-3 pt-5 border-t border-slate-100 mt-6 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setPurchaseModalOpen(false)}
                  className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/30 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5"
                >
                  <ShoppingCart size={14} />
                  Log Purchase Quantities
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* IMAGE PREVIEW LIGHTBOX */}
      {previewImageInfo && (
        <div 
          className="fixed inset-0 z-[9999] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewImageInfo(null)}
        >
          <div 
            className="relative bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 p-3.5 flex flex-col gap-3.5 max-h-[90vh] animate-in fade-in zoom-in-95 duration-200"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-700 font-sans tracking-wide truncate max-w-[80%]">
                {previewImageInfo.title}
              </span>
              <button 
                onClick={() => setPreviewImageInfo(null)}
                className="p-1.5 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors text-xs font-bold tracking-wider uppercase cursor-pointer"
              >
                Close
              </button>
            </div>
            {/* Image body */}
            <div className="w-full flex justify-center items-center bg-slate-50 rounded-xl overflow-hidden max-h-[70vh] border border-slate-100">
              <img 
                src={previewImageInfo.url} 
                alt="Full preview" 
                className="max-h-[65vh] max-w-full object-contain pointer-events-auto rounded shadow-sm"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
