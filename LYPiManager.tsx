import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Save, 
  X, 
  Calendar, 
  RefreshCw, 
  Tags, 
  FolderPlus, 
  CheckCircle,
  Truck,
  Layers,
  HelpCircle
} from 'lucide-react';

interface LYColumn {
  id: number;
  name: string;
  column_type: 'CONTAINER' | 'PI';
  loading_date?: string;
  expected_date?: string;
  dng_date?: string;
}

export function LYPiManager() {
  const [columns, setColumns] = useState<LYColumn[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form States for creating/editing a column
  const [name, setName] = useState('');
  const [columnType, setColumnType] = useState<'CONTAINER' | 'PI'>('CONTAINER');
  const [loadingDate, setLoadingDate] = useState('');
  const [expectedDate, setExpectedDate] = useState('');
  const [dngDate, setDngDate] = useState('');
  
  // Edit mode
  const [editingColumn, setEditingColumn] = useState<LYColumn | null>(null);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [columnToDelete, setColumnToDelete] = useState<{ id: number; name: string } | null>(null);

  useEffect(() => {
    fetchColumns();
  }, []);

  const fetchColumns = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ly-columns');
      if (!res.ok) {
        throw new Error("Failed to load columns from database.");
      }
      const data = await res.json();
      setColumns(data);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setName('');
    setColumnType('CONTAINER');
    setLoadingDate('');
    setExpectedDate('');
    setDngDate('');
    setEditingColumn(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert("Column name is required.");
      return;
    }

    const payload = {
      name: name.trim(),
      column_type: columnType,
      loading_date: loadingDate,
      expected_date: expectedDate,
      dng_date: dngDate
    };

    try {
      let res;
      if (editingColumn) {
        // Edit mode
        res = await fetch(`/api/ly-columns/${editingColumn.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        // Add mode
        res = await fetch('/api/ly-columns', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to save column.");
      }

      setSuccessMsg(editingColumn ? "Column updated successfully!" : "New container/PI column created successfully!");
      resetForm();
      fetchColumns();

      setTimeout(() => {
        setSuccessMsg(null);
      }, 3000);

    } catch (err: any) {
      alert(err.message || "Something went wrong.");
    }
  };

  const startEdit = (col: LYColumn) => {
    setEditingColumn(col);
    setName(col.name);
    setColumnType(col.column_type);
    setLoadingDate(col.loading_date || '');
    setExpectedDate(col.expected_date || '');
    setDngDate(col.dng_date || '');
  };

  const confirmDeleteColumn = (col: LYColumn) => {
    setColumnToDelete({ id: col.id, name: col.name });
    setDeleteModalOpen(true);
  };

  const executeDeleteColumn = async () => {
    if (!columnToDelete) return;
    const { id, name: colName } = columnToDelete;

    try {
      const res = await fetch(`/api/ly-columns/${id}`, {
        method: 'DELETE'
      });

      if (!res.ok) {
        throw new Error("Failed to delete column.");
      }

      setSuccessMsg(`Column "${colName}" deleted successfully.`);
      fetchColumns();

      setTimeout(() => {
        setSuccessMsg(null);
      }, 3000);
    } catch (err: any) {
      alert(err.message || "Failed to delete column");
    } finally {
      setDeleteModalOpen(false);
      setColumnToDelete(null);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 font-sans pb-12">
      {/* Top Header */}
      <div className="bg-white border-b border-slate-200/80 px-6 py-5 shadow-sm rounded-2xl mb-6">
        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-2 tracking-tight">
          <Tags className="text-[#cc181e]" size={26} />
          ADD CONTAINER / PI (COLUMN MANAGER)
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Create, edit, or delete dynamic columns (Containers from China, or Stock Order PIs) for the LY Continuation Report sheet.
        </p>
      </div>

      {successMsg && (
        <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fade-in shadow-sm">
          <CheckCircle size={16} className="text-emerald-500" />
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT PANEL: CREATE OR EDIT COLUMN */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col h-fit">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-800 mb-5 flex items-center gap-2 border-b border-slate-100 pb-3">
            <FolderPlus className="text-red-500 font-bold" size={16} />
            {editingColumn ? 'Edit Column Settings' : 'Create New Column'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Column Label */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Column Header Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., 21T or SEPT 26 PI"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-500 font-semibold text-slate-800"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>

            {/* Column Classification */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                Column Classification
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setColumnType('CONTAINER')}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    columnType === 'CONTAINER'
                      ? 'bg-amber-100 border-amber-300 text-amber-900 shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Container Line
                </button>
                <button
                  type="button"
                  onClick={() => setColumnType('PI')}
                  className={`px-4 py-2.5 rounded-xl border text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    columnType === 'PI'
                      ? 'bg-emerald-100 border-emerald-300 text-emerald-950 shadow-sm'
                      : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Stock Order PI
                </button>
              </div>
            </div>

            {/* Dates (Visible only for Containers, matching Excel layout) */}
            {columnType === 'CONTAINER' && (
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Loading Date from Kuka
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 10-May"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-500 font-medium"
                    value={loadingDate}
                    onChange={e => setLoadingDate(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    Kuka Expected Date
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 20-May"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-500 font-medium"
                    value={expectedDate}
                    onChange={e => setExpectedDate(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">
                    DNG Date (Final Delivery Date)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 15-May"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/10 focus:border-red-500 font-medium"
                    value={dngDate}
                    onChange={e => setDngDate(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="flex gap-2.5 pt-4">
              {editingColumn && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="flex-[2] px-4 py-2.5 bg-[#cc181e] hover:bg-[#b01318] text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all"
              >
                {editingColumn ? 'Save Changes' : 'Create Column'}
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT PANEL: LIST OF RECONCILED ACTIVE COLUMNS */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-5">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <Layers className="text-[#cc181e]" size={16} />
              Active Continuation Sheet Columns
            </h2>
            <button
              onClick={fetchColumns}
              className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              title="Reload columns"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center">
              <div className="w-8 h-8 border-3 border-red-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-400 text-xs mt-3">Loading active columns list...</p>
            </div>
          ) : columns.length === 0 ? (
            <div className="py-20 text-center text-slate-450 text-xs flex flex-col items-center gap-3">
              <Layers size={36} className="text-slate-200 animate-pulse" />
              <p>No active column lines defined in database yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {columns.map(col => {
                const isContainer = col.column_type === 'CONTAINER';
                return (
                  <div 
                    key={col.id}
                    className={`p-4 rounded-2xl border transition-all shadow-sm ${
                      isContainer 
                        ? 'bg-amber-50/20 border-amber-200 hover:border-amber-400' 
                        : 'bg-emerald-50/15 border-emerald-200 hover:border-emerald-400'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider shadow-sm mr-2 ${
                          isContainer 
                            ? 'bg-amber-100 text-amber-900 border border-amber-300' 
                            : 'bg-emerald-100 text-emerald-950 border border-emerald-300'
                        }`}>
                          {col.column_type}
                        </span>
                        <strong className="text-slate-900 font-extrabold text-sm tracking-tight">{col.name}</strong>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => startEdit(col)}
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-705 hover:text-slate-900 rounded-lg transition-all cursor-pointer flex items-center justify-center shadow-sm"
                          title="Edit settings"
                        >
                          <Edit3 size={13} />
                        </button>
                        <button
                          onClick={() => confirmDeleteColumn(col)}
                          className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-800 rounded-lg transition-all cursor-pointer flex items-center justify-center shadow-sm"
                          title="Delete column"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {isContainer ? (
                      <div className="space-y-1 mt-3 pt-2.5 border-t border-amber-100/40 text-[11px] text-slate-500 font-medium">
                        {col.loading_date && (
                          <p className="flex justify-between">
                            <span>Loading Date:</span>
                            <strong className="text-slate-700 font-bold">{col.loading_date}</strong>
                          </p>
                        )}
                        {col.expected_date && (
                          <p className="flex justify-between">
                            <span>Expected Date:</span>
                            <strong className="text-slate-700 font-bold">{col.expected_date}</strong>
                          </p>
                        )}
                        {col.dng_date && (
                          <p className="flex justify-between bg-amber-100/30 p-1 rounded">
                            <span className="text-amber-800">DNG (Final delivery):</span>
                            <strong className="text-amber-900 font-extrabold">{col.dng_date}</strong>
                          </p>
                        )}
                        {!col.loading_date && !col.expected_date && !col.dng_date && (
                          <p className="text-slate-400 italic">No operational dates entered yet.</p>
                        )}
                      </div>
                    ) : (
                      <div className="mt-3 text-[11px] text-emerald-800 font-semibold bg-emerald-50/60 p-2 rounded-xl border border-emerald-100/40 flex items-center gap-1.5 leading-tight">
                        <CheckCircle size={12} />
                        Operational PI Order Tracking active. Column quantities are fully tracked in reports.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Dynamic React Delete Confirmation Modal */}
      {deleteModalOpen && columnToDelete && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 overflow-hidden animate-scale-up">
            <div className="flex items-center gap-3 text-rose-600 mb-4 pb-3 border-b border-rose-50">
              <Trash2 size={22} className="stroke-[2.5]" />
              <h3 className="text-base font-black uppercase tracking-tight">Delete Column Confirmation</h3>
            </div>
            
            <p className="text-sm text-slate-600 font-medium leading-relaxed mb-6">
              Are you sure you want to delete column <strong className="text-slate-900 font-extrabold">"{columnToDelete.name}"</strong>? 
              <br /><br />
              <span className="text-rose-600 font-bold">WARNING:</span> ALL saved item quantities under this column inside the LY Continuation Report will be <strong className="text-rose-700 font-bold underline">PERMANENTLY deleted and lost!</strong> This action cannot be undone.
            </p>

            <div className="flex gap-3 justify-end pt-2 border-t border-slate-50">
              <button
                type="button"
                onClick={() => {
                  setDeleteModalOpen(false);
                  setColumnToDelete(null);
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executeDeleteColumn}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer"
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
