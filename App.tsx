import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  ArrowLeftRight, 
  Calendar, 
  FileText, 
  Plus, 
  Search, 
  TrendingUp, 
  Users, 
  User as UserIcon,
  Settings,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
  FileSpreadsheet,
  ChevronLeft,
  ArrowUpRight,
  ArrowDownRight,
  DollarSign,
  Box,
  ClipboardList,
  Store,
  Trash2,
  Edit2,
  Upload,
  Save,
  RefreshCw,
  BarChart3,
  History,
  Info,
  Zap,
  Monitor,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogOut,
  Star,
  Check,
  FileUp,
  Download,
  AlertTriangle,
  Banknote,
  Copy,
  Languages,
  Globe,
  Gamepad2,
  Trophy,
  Target,
  PieChart,
  Lightbulb,
  Coffee,
  LayoutGrid,
  Truck,
  Tags
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import ExcelJS from 'exceljs';
import { DiscontinuedModelManager } from './components/DiscontinuedModelManager';
import { MNSRInboundManager } from './components/MNSRInboundManager';
import { LYReportView } from './components/LYReportView';
import { LYPiManager } from './components/LYPiManager';
import { ColumnerReport } from './components/ColumnerReport';
import { BranchWiseReport } from './components/BranchWiseReport';
import { StockReport } from './components/StockReport';
import CPReportDashboard from './components/CPReportDashboard';
import AIImageEditor from './components/AIImageEditor';

// Types
interface DashboardStats {
  totalProducts: number;
  totalStock: number;
  totalRevenue: number;
  pendingBookings: number;
}

interface Product {
  id: number;
  model_no: string;
  product_category: string;
  leather_category: string;
  leather_type: string;
  leather_colour: string;
  item_colour: string;
  rdp: string;
  spec_2: string;
  total_stock: number;
  image_url?: string;
}

interface Store {
  id: string;
  name: string;
}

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
      resolve(dataURL);
    };
    img.onerror = (error) => {
      reject(error);
    };
    img.src = url;
  });
};

// UI Components
const Card = ({ children, className = "", ...props }: { children: React.ReactNode, className?: string, [key: string]: any }) => (
  <div className={`bg-white rounded-2xl border border-slate-200/70 shadow-[0_4px_18px_-4px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_36px_-6px_rgba(204,24,30,0.04)] hover:border-slate-300/80 transition-all duration-300 ${className}`} {...props}>
    {children}
  </div>
);

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = "Confirm", cancelText = "Cancel", type = "danger" }: any) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className={`px-6 py-4 flex items-center gap-3 text-white ${type === 'danger' ? 'bg-red-600' : 'bg-blue-600'}`}>
          {type === 'danger' ? <Trash2 size={24} /> : <Info size={24} />}
          <h3 className="text-lg font-bold uppercase tracking-tight">{title}</h3>
        </div>
        <div className="p-6">
          <p className="text-gray-600 font-medium">{message}</p>
        </div>
        <div className="bg-gray-50 px-6 py-4 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-bold hover:bg-gray-300 transition-colors text-xs uppercase">{cancelText}</button>
          <button onClick={() => { onConfirm(); onClose(); }} className={`px-4 py-2 text-white rounded-lg font-bold transition-colors text-xs uppercase ${type === 'danger' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}>{confirmText}</button>
        </div>
      </motion.div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, trend, color, description }: { title: string, value: string | number, icon: any, trend?: string, color: string, description?: string }) => {
  let iconBg = "bg-slate-50 text-slate-600 border border-slate-100";
  let borderHover = "hover:border-slate-350";
  let glowColor = "rgba(100, 116, 139, 0.05)";

  if (color === "red") {
    iconBg = "bg-rose-50/80 text-[#cc181e] border border-rose-100/50";
    borderHover = "hover:border-[#cc181e]/30 hover:shadow-[0_15px_35px_-8px_rgba(204,24,30,0.06)]";
    glowColor = "rgba(204, 24, 30, 0.02)";
  } else if (color === "green") {
    iconBg = "bg-emerald-50/80 text-emerald-600 border border-emerald-100/50";
    borderHover = "hover:border-emerald-500/30 hover:shadow-[0_15px_35px_-8px_rgba(16,185,129,0.06)]";
    glowColor = "rgba(16, 185, 129, 0.02)";
  } else if (color === "blue") {
    iconBg = "bg-blue-50 text-blue-600 border border-blue-100";
    borderHover = "hover:border-blue-500/30 hover:shadow-[0_15px_35px_-8px_rgba(59,130,246,0.06)]";
    glowColor = "rgba(59, 130, 246, 0.02)";
  } else if (color === "amber") {
    iconBg = "bg-amber-50 text-amber-600 border border-amber-100";
    borderHover = "hover:border-amber-500/30 hover:shadow-[0_15px_35px_-8px_rgba(245,158,11,0.06)]";
    glowColor = "rgba(245, 158, 11, 0.02)";
  } else if (color === "purple") {
    iconBg = "bg-purple-50 text-purple-600 border border-purple-100";
    borderHover = "hover:border-purple-500/30 hover:shadow-[0_15px_35px_-8px_rgba(147,51,234,0.06)]";
    glowColor = "rgba(147, 51, 234, 0.02)";
  }

  return (
    <Card 
      className={`p-5 bg-white border border-slate-200/50 shadow-[0_4px_16px_-4px_rgba(0,0,0,0.01),0_8px_24px_-8px_rgba(0,0,0,0.02)] rounded-2xl transition-all duration-300 hover:-translate-y-0.5 ${borderHover} flex flex-col justify-between h-full`}
      style={{ boxShadow: `0, 10px, 30px, -10px, ${glowColor}` }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
          <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-none mt-1">{value}</h3>
        </div>
        <div className={`p-2.5 rounded-xl ${iconBg} shadow-sm shrink-0 flex items-center justify-center`}>
          <Icon size={18} className="stroke-[2.2]" />
        </div>
      </div>
      {(trend || description) && (
        <div className="pt-3 border-t border-slate-50 mt-4 flex items-center justify-between text-[10px] font-bold text-slate-400">
          <span className="truncate max-w-[140px]">{description || "Status: Active"}</span>
          {trend && (
            <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md font-black uppercase tracking-wide text-[8px] ${
              trend.startsWith('+') || trend.includes('Normal') || trend.includes('Optimal')
                ? 'bg-emerald-50 text-emerald-650 border border-emerald-100/50' 
                : 'bg-rose-50 text-[#cc181e] border border-rose-100/50'
            }`}>
              {trend.startsWith('+') && <ArrowUpRight size={8} className="stroke-[3]" />}
              {trend.startsWith('-') && <ArrowDownRight size={8} className="stroke-[3]" />}
              {trend}
            </span>
          )}
        </div>
      )}
    </Card>
  );
};

const SidebarItem = ({ active, onClick, icon: Icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3.5 px-5 py-3.5 text-xs font-bold transition-all duration-200 rounded-xl group text-left relative overflow-hidden cursor-pointer ${
      active 
        ? "bg-gradient-to-r from-rose-50/90 to-rose-50/10 text-[#cc181e] font-extrabold border-l-3 border-l-[#cc181e]" 
        : "text-slate-600 hover:bg-slate-50 hover:text-slate-950 font-semibold"
    }`}
  >
    <Icon size={16} className={active ? "text-[#cc181e] stroke-[2.5]" : "text-slate-400 group-hover:text-slate-700 transition-colors"} />
    <span className="uppercase tracking-wider text-[10.5px] font-sans">{label}</span>
    {active && (
      <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#cc181e] mr-3 animate-pulse" />
    )}
  </button>
);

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

// Auth Types
interface User {
  id: string;
  email: string;
  role: 'admin' | 'reports' | 'purchase_report' | 'booking_report' | 'gmat_report' | 'sfd_report' | 'stock_query';
  name: string;
}

const ROLE_TABS: Record<User['role'], string[]> = {
  'admin': [
    'inventory', 
    'main-report', 
    'purchases', 
    'mnsr-purchase', 
    'mnsr-inbound',
    'bookings', 
    'booking-sale-trf', 
    'sales', 
    'mnsr-sale',
    'internal-transfer', 
    'sfd-report', 
    'gmat-report',
    'purchase-report', 
    'booking-report', 
    'reports', 
    'mnsr-report', 
    'columner',
    'stock-query',
    'analytics',
    'branch-wise',
    'stock-report',
    'dashboard', 
    'settings',
    'ly-report',
    'ly-pi-manager',
    'cp-report-dashboard'
  ],
  'reports': ['gmat-report', 'sfd-report', 'ly-report', 'ly-pi-manager', 'cp-report-dashboard'],
  'purchase_report': ['purchase-report'],
  'booking_report': ['booking-report'],
  'gmat_report': ['gmat-report'],
  'sfd_report': ['sfd-report'],
  'stock_query': ['stock-query'],
};

const LOGIN_IMAGES = [
  "https://storage.googleapis.com/generativeai-downloads/images/antigravity/f223328c-fd22-43f3-9192-046f7fa2f19f/1.png",
  "https://storage.googleapis.com/generativeai-downloads/images/antigravity/f223328c-fd22-43f3-9192-046f7fa2f19f/2.png",
  "https://storage.googleapis.com/generativeai-downloads/images/antigravity/f223328c-fd22-43f3-9192-046f7fa2f19f/3.png",
  "https://storage.googleapis.com/generativeai-downloads/images/antigravity/f223328c-fd22-43f3-9192-046f7fa2f19f/4.png"
];

const LoginPage = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % LOGIN_IMAGES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      if (response.ok) {
        const user = await response.json();
        onLogin(user);
      } else {
        const data = await response.json();
        setError(data.error || 'Invalid email or password');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-neutral-950">
      {/* Background Slider */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentImageIndex}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 2, ease: "easeInOut" }}
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ 
              backgroundImage: `url("${LOGIN_IMAGES[currentImageIndex]}")`,
            }}
          />
        </AnimatePresence>
        {/* Gradient Overlay for better contrast */}
        <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/40 to-black/70 z-[2] backdrop-blur-[1px]"></div>
      </div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md px-4"
      >
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-10 text-white">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="relative mb-6"
          >
            <div className="w-36 h-36 border-[6px] border-red-600 rounded-full flex items-center justify-center p-4 bg-white/10 backdrop-blur-md shadow-[0_0_50px_rgba(220,38,38,0.3)]">
              <div className="text-center">
                <span className="block text-4xl font-black leading-none tracking-tighter">KUKA</span>
                <span className="block text-sm font-bold tracking-[0.3em] mt-2 border-t-2 border-white/30 pt-2">HOME</span>
              </div>
            </div>
            <div className="absolute -inset-4 border-2 border-white/10 rounded-full animate-pulse"></div>
          </motion.div>
          <h1 className="text-3xl font-black tracking-[0.3em] uppercase mt-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">KUKA HOME</h1>
          <p className="text-[10px] font-bold text-white/60 uppercase tracking-[0.4em] mt-2">Inventory Management</p>
        </div>

        {/* Login Card */}
        <Card className="bg-white/95 backdrop-blur-xl border-none shadow-[0_20px_50px_rgba(0,0,0,0.25)] rounded-[2rem] overflow-hidden">
          <form onSubmit={handleLogin} className="p-10 space-y-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Email Address</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-600 transition-colors">
                    <Mail size={20} />
                  </div>
                  <input 
                    type="text" 
                    placeholder="name@company.com"
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:border-red-600/20 focus:bg-white transition-all font-bold text-slate-700 placeholder:text-slate-350"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Password</label>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-red-600 transition-colors">
                    <Lock size={20} />
                  </div>
                  <input 
                    type={showPassword ? "text" : "password"} 
                    placeholder="••••••••"
                    className="w-full pl-12 pr-12 py-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none focus:border-red-600/20 focus:bg-white transition-all font-bold text-slate-700 placeholder:text-slate-350"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-4 bg-red-50 rounded-2xl flex items-center gap-3 text-red-600"
              >
                <Info size={18} />
                <p className="text-xs font-bold">{error}</p>
              </motion.div>
            )}

            <div className="flex items-center justify-between gap-4 pt-2">
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="flex-1 bg-gradient-to-r from-[#005a9c] to-[#2b6cb0] text-white py-4 rounded-full font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-600/20 transition-all flex items-center justify-center gap-3"
              >
                LOGIN
                <div className="bg-white/20 p-1 rounded-sm">
                  <Star size={14} fill="currentColor" />
                </div>
              </motion.button>
              
              <div className="text-right">
                <p className="text-[10px] text-gray-500 font-bold">Forgot password?</p>
                <button type="button" className="text-xs font-black text-red-700 hover:text-red-800 underline decoration-2 underline-offset-4">Click Here!</button>
              </div>
            </div>

            {/* Quick Access section for shared users */}
            <div className="border-t border-slate-100 pt-6 mt-4 space-y-4">
              <div className="text-center">
                <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em] inline-block bg-slate-100 px-3 py-1 rounded-full">
                  ✨ Instant Guest Access ✨
                </p>
                <p className="text-[10px] text-slate-400 font-semibold mt-1">
                  Click any profile below to auto-fill credentials, or use Auto-Login
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEmail('kukabyarterio@');
                    setPassword('kuka@1234');
                  }}
                  className="p-3 bg-slate-50 hover:bg-red-50 hover:text-red-700 rounded-2xl font-black text-[10px] uppercase tracking-wider text-slate-600 border border-slate-100 hover:border-red-200 transition-all text-center flex flex-col items-center justify-center gap-1 group"
                >
                  <span className="font-extrabold text-xs text-slate-800 group-hover:text-red-700">Super Admin</span>
                  <span className="text-[9px] text-slate-400 font-bold">Full Access</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => {
                    setEmail('kukareports@');
                    setPassword('reports@1234');
                  }}
                  className="p-3 bg-slate-50 hover:bg-blue-50 hover:text-blue-700 rounded-2xl font-black text-[10px] uppercase tracking-wider text-slate-600 border border-slate-100 hover:border-blue-200 transition-all text-center flex flex-col items-center justify-center gap-1 group"
                >
                  <span className="font-extrabold text-xs text-slate-800 group-hover:text-blue-700">Reports</span>
                  <span className="text-[9px] text-slate-400 font-bold">Reports Mgr</span>
                </button>
              </div>

              <button
                type="button"
                onClick={async () => {
                  try {
                    setError('');
                    const response = await fetch('/api/login', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ email: 'kukabyarterio@', password: 'kuka@1234' })
                    });
                    if (response.ok) {
                      const user = await response.json();
                      onLogin(user);
                    } else {
                      setError('Unable to bypass login automatically. Please select a profile above.');
                    }
                  } catch (err) {
                    setError('Connection error. Please try again.');
                  }
                }}
                className="w-full py-3.5 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-full font-black text-xs uppercase tracking-widest hover:shadow-lg hover:shadow-red-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                ⚡ GUEST AUTO-LOGIN (ADMIN)
              </button>
            </div>
          </form>
          
          <div className="bg-gray-50/50 p-6 border-t border-gray-100 text-center">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              &copy; 2026 Kuka Home India. All Rights Reserved.
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

// Main App
const STORES = [
  "ART GD", "ART SR", "AMB SR", "AMB GD", "AKT GD", "AKT SR", 
  "IND GD", "IND SR", "7/26", "MNSR GD", "BOOKING"
];

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('kuka_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [bookings, setBookings] = useState<any[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [productCategories, setProductCategories] = useState<any[]>([]);
  const [leatherCategories, setLeatherCategories] = useState<any[]>([]);
  const [leatherTypes, setLeatherTypes] = useState<any[]>([]);
  const [leatherColours, setLeatherColours] = useState<any[]>([]);
  const [itemColours, setItemColours] = useState<any[]>([]);
  const [discontinuedModels, setDiscontinuedModels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [reportsExpanded, setReportsExpanded] = useState(() => {
    const saved = localStorage.getItem('kuka_reports_expanded');
    return saved !== 'false';
  });
  const [selectedContainerFromReport, setSelectedContainerFromReport] = useState<any>(null);
  const [dashboardActivity, setDashboardActivity] = useState<any[]>([]);

  // Set up reactive global checkers on window
  (window as any).isDiscontinued = (modelNo: string) => {
    if (!modelNo) return false;
    const clean = modelNo.trim().toUpperCase();
    return discontinuedModels.some((m: any) => m.model_no.toUpperCase() === clean && (m.status_label || '').toUpperCase() === 'DISCONTINUED');
  };

  (window as any).getModelStatusObj = (modelNo: string) => {
    if (!modelNo) return null;
    const clean = modelNo.trim().toUpperCase();
    return discontinuedModels.find((m: any) => m.model_no.toUpperCase() === clean) || null;
  };

  (window as any).formatModelBadge = (modelNo: string) => {
    if (!modelNo) return null;
    const clean = modelNo.trim().toUpperCase();
    const statuses = discontinuedModels.filter((m: any) => m.model_no.toUpperCase() === clean);
    if (statuses.length === 0) {
      return <span className="uppercase font-semibold tracking-wide text-slate-800">{modelNo}</span>;
    }
    return (
      <span className="inline-flex items-center gap-1.5 flex-wrap font-sans">
        <span className="uppercase font-bold text-slate-800">{modelNo}</span>
        {statuses.map((statusObj: any, index: number) => {
          const label = (statusObj.status_label || "DISCONTINUED").toUpperCase();
          const isDisc = label === "DISCONTINUED";
          return (
            <span 
              key={statusObj.id || index}
              className={`px-2.5 py-0.5 text-[8px] sm:text-[9px] font-black uppercase tracking-wider rounded-md border shadow-[0_1px_4px_rgba(0,0,0,0.01)] inline-block ${
                isDisc 
                  ? "bg-rose-50 border-rose-150/50 text-rose-600" 
                  : "bg-slate-100/90 border-slate-200/80 text-slate-650"
              }`}
            >
              {label}
            </span>
          );
        })}
      </span>
    );
  };

  useEffect(() => {
    if (user) {
      fetchInitialData();
      // Set default tab based on role if current tab is not allowed
      const allowed = ROLE_TABS[user.role];
      if (!allowed.includes(activeTab)) {
        setActiveTab(allowed[0]);
      }
    }
  }, [user]);

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    localStorage.setItem('kuka_user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('kuka_user');
  };

  const fetchInitialData = async () => {
    try {
      const responses = await Promise.all([
        fetch('/api/dashboard-stats'),
        fetch('/api/products'),
        fetch('/api/stores'),
        fetch('/api/inventory'),
        fetch('/api/purchases'),
        fetch('/api/product-categories'),
        fetch('/api/leather-categories'),
        fetch('/api/leather-types'),
        fetch('/api/leather-colours'),
        fetch('/api/item-colours'),
        fetch('/api/bookings'),
        fetch('/api/discontinued-models'),
        fetch('/api/mnsr/activity')
      ]);
      
      const results = await Promise.all(responses.map(async (res, i) => {
        if (!res.ok) {
          const text = await res.text();
          throw new Error(`API error on endpoint ${i}: ${res.status} ${res.statusText} - ${text}`);
        }
        return res.json();
      }));
      
      setStats(results[0]);
      setProducts(results[1]);
      setStores(results[2]);
      setInventory(results[3]);
      setPurchases(results[4]);
      setProductCategories(results[5]);
      setLeatherCategories(results[6]);
      setLeatherTypes(results[7]);
      setLeatherColours(results[8]);
      setItemColours(results[9]);
      setBookings(results[10]);
      setDiscontinuedModels(results[11]);
      setDashboardActivity(results[12]);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'stock-query':
        return <StockQuery products={products} inventory={inventory} />;
      case 'dashboard': {
        const categoryStockData = productCategories.map(cat => {
          const catProducts = products.filter(p => p.product_category === cat.name);
          const totalCatStock = catProducts.reduce((sum, p) => sum + (p.total_stock || 0), 0);
          return { name: cat.name, stock: totalCatStock };
        }).filter(c => c.stock > 0).slice(0, 5);

        const recentEvents: any[] = [];
        if (dashboardActivity && dashboardActivity.length > 0) {
          dashboardActivity.forEach(batch => {
            const hasArrival = batch.purchase_date || batch.transfer_date;
            if (hasArrival) {
              recentEvents.push({
                id: `arr-${batch.id}`,
                type: 'ARRIVAL',
                date: batch.purchase_date || batch.transfer_date,
                modelNo: batch.model_no,
                qty: batch.quantity || batch.purchase_qty || 0,
                label: batch.store_id === 'MNSR GD' ? 'MNSR GD Arrival' : `Arrived - ${batch.store_id || 'GD'}`,
                description: batch.remarks || batch.supplier || `Premium leather stock arrived`
              });
            }
            if (batch.transactions && Array.isArray(batch.transactions)) {
              batch.transactions.forEach((tx: any, idx: number) => {
                recentEvents.push({
                  id: `tx-${batch.id}-${idx}`,
                  type: tx.txType,
                  date: tx.txDate,
                  modelNo: batch.model_no,
                  qty: tx.quantity,
                  label: tx.txType === 'SALE' ? `Sale Confirmed` : `Stock Transfer`,
                  description: tx.txType === 'SALE' ? `Client: ${tx.customer_name || 'N/A'}` : `To Store: ${tx.to_store_id || 'N/A'}`
                });
              });
            }
          });
        }
        
        const sortedEvents = recentEvents
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
          .slice(0, 6);

        const availableItems = Math.max(0, (stats?.totalStock || 0) - (stats?.bookedItems || 0));

        return (
          <div className="space-y-8 animate-fade-in">
            {/* Elegant Top Banner */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#090d16] rounded-3xl p-8 text-white shadow-xl relative overflow-hidden border border-slate-800/20">
              <div className="absolute top-0 right-0 w-96 h-96 bg-[#cc181e]/10 rounded-full blur-[100px] pointer-events-none" />
              <div className="space-y-1 z-10">
                <span className="px-3 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-full text-[9px] font-extrabold uppercase tracking-widest inline-block">Enterprise Environment</span>
                <h2 className="text-2xl font-black tracking-tight mt-2.5">Welcome back, {user?.name || "Premium User"} 👋</h2>
                <p className="text-xs text-slate-300 font-medium">Real-time status monitor of your luxury furniture stock and branches.</p>
              </div>
              <div className="flex flex-col md:items-end justify-center z-10 shrink-0">
                <span className="text-xl font-black text-[#cc181e] tracking-tight">KUKA SYSTEM</span>
                <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
            </div>

            {/* Premium 5-Grid Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
              <StatCard 
                title="Total Stock" 
                value={(stats?.totalStock || 0).toLocaleString()} 
                icon={Package} 
                trend="+3.4%" 
                color="purple" 
                description="Items across all caches"
              />
              <StatCard 
                title="Available Items" 
                value={availableItems.toLocaleString()} 
                icon={Check} 
                trend="Optimal" 
                color="green" 
                description="Unreserved live stock"
              />
              <StatCard 
                title="Low Stock Warning" 
                value={stats?.lowStock || 0} 
                icon={AlertTriangle} 
                trend={stats?.lowStock && stats.lowStock > 0 ? "Replenish" : "Optimal"} 
                color="red" 
                description="Needs urgent sourcing"
              />
              <StatCard 
                title="Booked Items" 
                value={stats?.bookedItems || 0} 
                icon={Calendar} 
                trend="+8.5%" 
                color="amber" 
                description="Reserved customer sales"
              />
              <StatCard 
                title="Transfers Count" 
                value={stats?.totalTransfers || 0} 
                icon={ArrowLeftRight} 
                trend="Realtime" 
                color="blue" 
                description="Inter-branch log entries"
              />
            </div>

            {/* Central Dashboard Matrix */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Chart and Recent Products */}
              <div className="lg:col-span-2 space-y-8">
                {/* Stock distribution by category */}
                <Card className="p-6 border border-slate-200/50 shadow-sm rounded-2xl bg-white">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                        <span className="w-1.5 h-4 bg-[#cc181e] rounded-full inline-block"></span>
                        Stock Overview by Category
                      </h3>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Category holdings across primary hub</p>
                    </div>
                  </div>
                  {categoryStockData.length === 0 ? (
                    <div className="h-64 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-100 rounded-xl">
                      <BarChart3 className="text-slate-350 mb-3 animate-pulse" size={32} />
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">No Category Distribution Available</p>
                    </div>
                  ) : (
                    <div className="h-72 w-full mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={categoryStockData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                          <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} fontWeight="bold" tickLine={false} axisLine={false} />
                          <YAxis stroke="#94a3b8" fontSize={9} fontWeight="bold" tickLine={false} axisLine={false} />
                          <Tooltip 
                            contentStyle={{ background: '#090d16', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '10px', fontWeight: 'bold' }} 
                            cursor={{ fill: 'rgba(204, 24, 30, 0.02)' }}
                          />
                          <Bar dataKey="stock" fill="#cc181e" radius={[6, 6, 0, 0]} maxBarSize={32}>
                            {categoryStockData.map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
                                fill={index === 0 ? '#cc181e' : index % 2 === 1 ? '#090d16' : '#64748b'} 
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </Card>

                {/* Recent Products Alert Monitor */}
                <Card className="p-6 border border-slate-200/50 shadow-sm rounded-2xl bg-white">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                        <span className="w-1.5 h-4 bg-[#cc181e] rounded-full inline-block"></span>
                        Recent Product Additions
                      </h3>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Incoming models validated inside database</p>
                    </div>
                    <button 
                      onClick={() => setActiveTab('inventory')} 
                      className="px-3 py-1.5 bg-slate-50 hover:bg-rose-50 hover:text-[#cc181e] border border-slate-100 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer"
                    >
                      Browse Catalog
                    </button>
                  </div>
                  {products.length === 0 ? (
                    <div className="h-48 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-100 rounded-xl">
                      <Package className="text-slate-350 mb-3 animate-pulse" size={32} />
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">No models in database yet</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-slate-50">
                      <table className="w-full text-left text-xs align-middle">
                        <thead>
                          <tr className="bg-slate-50 text-slate-400 border-b border-slate-100 uppercase tracking-widest text-[9px] font-extrabold">
                            <th className="px-4 py-3">Model No / Spec</th>
                            <th className="px-4 py-3">Product Category</th>
                            <th className="px-4 py-3 text-center">In Stock</th>
                            <th className="px-4 py-3 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100/60 font-semibold text-slate-700">
                          {products.slice(0, 5).map((product) => (
                            <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="px-4 py-3.5">
                                <div className="font-extrabold text-[#090d16] uppercase">
                                  {(window as any).formatModelBadge ? (window as any).formatModelBadge(product.model_no) : product.model_no}
                                </div>
                                <div className="text-[9px] text-slate-400 font-medium tracking-wide mt-0.5">Leather: {product.leather_colour || "N/A"}</div>
                              </td>
                              <td className="px-4 py-3.5 text-slate-500 font-medium uppercase text-[10px]">{product.product_category || 'Uncategorized'}</td>
                              <td className="px-4 py-3.5 text-center font-bold font-mono text-slate-800">{product.total_stock}</td>
                              <td className="px-4 py-3.5 text-right">
                                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide border inline-block ${
                                  product.total_stock > 10 
                                    ? 'bg-emerald-50 border-emerald-100 text-emerald-600' 
                                    : 'bg-rose-50 border-rose-100 text-[#cc181e]'
                                }`}>
                                  {product.total_stock > 10 ? 'Available' : 'Low Stock'}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
              </div>

              {/* Right Column: Mini Controls & Event Timeline */}
              <div className="space-y-8">
                {/* Navigation Quick Actions */}
                <Card className="p-6 border border-slate-200/50 shadow-sm rounded-2xl bg-white">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2 mb-4">
                    <span className="w-1.5 h-4 bg-[#cc181e] rounded-full inline-block"></span>
                    Workflow shortcuts
                  </h3>
                  <div className="space-y-2.5">
                    <button onClick={() => setActiveTab('purchases')} className="w-full flex items-center gap-3.5 p-3.5 rounded-xl border border-slate-100 hover:border-rose-150/50 hover:bg-rose-50/20 transition-all text-left group cursor-pointer">
                      <div className="p-2 bg-rose-50 border border-rose-100 text-[#cc181e] group-hover:bg-[#cc181e] group-hover:text-white rounded-lg transition-colors">
                        <Plus size={16} className="stroke-[2.5]" />
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-800 leading-none">Suppliers Purchase</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">Book incoming container stock</p>
                      </div>
                    </button>
                    
                    <button onClick={() => setActiveTab('sales')} className="w-full flex items-center gap-3.5 p-3.5 rounded-xl border border-slate-100 hover:border-rose-150/50 hover:bg-rose-50/20 transition-all text-left group cursor-pointer">
                      <div className="p-2 bg-rose-50 border border-rose-100 text-[#cc181e] group-hover:bg-[#cc181e] group-hover:text-white rounded-lg transition-colors">
                        <ShoppingCart size={16} className="stroke-[2.5]" />
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-800 leading-none">Execute Sale</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">Dispatch immediately to premium branches</p>
                      </div>
                    </button>

                    <button onClick={() => setActiveTab('bookings')} className="w-full flex items-center gap-3.5 p-3.5 rounded-xl border border-slate-100 hover:border-rose-150/50 hover:bg-rose-50/20 transition-all text-left group cursor-pointer">
                      <div className="p-2 bg-rose-50 border border-rose-100 text-[#cc181e] group-hover:bg-[#cc181e] group-hover:text-white rounded-lg transition-colors">
                        <Calendar size={16} className="stroke-[2.5]" />
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-800 leading-none">Reserve/Book Piece</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">Assign custom model tags to client</p>
                      </div>
                    </button>
                  </div>
                </Card>

                {/* Warehouse Activity Timeline */}
                <Card className="p-6 border border-slate-200/50 shadow-sm rounded-2xl bg-white flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
                      <span className="w-1.5 h-4 bg-[#cc181e] rounded-full inline-block"></span>
                      Activity Timeline
                    </h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Live stock updates & clearances</p>
                  </div>

                  {sortedEvents.length === 0 ? (
                    <div className="py-12 flex flex-col items-center justify-center text-center text-slate-400 italic">
                      <History size={24} className="mb-2 text-slate-350" />
                      <p className="text-[10px] font-bold uppercase tracking-wider">No activities recorded yet</p>
                    </div>
                  ) : (
                    <div className="relative pl-4 space-y-5 border-l border-slate-100 mt-6 ml-2.5">
                      {sortedEvents.map((evt) => {
                        let dotColor = "bg-indigo-500 ring-indigo-100";
                        if (evt.type === 'SALE') dotColor = "bg-emerald-500 ring-emerald-100";
                        if (evt.type === 'TRANSFER') dotColor = "bg-blue-500 ring-blue-100";
                        if (evt.type === 'ARRIVAL') dotColor = "bg-[#cc181e] ring-rose-100";

                        return (
                          <div key={evt.id} className="relative group pl-3.5">
                            {/* Marker dot */}
                            <div className={`absolute -left-[23.5px] top-1 w-3 h-3 rounded-full ${dotColor} ring-4 ring-offset-1 transition-transform group-hover:scale-125`} />
                            
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2.5">
                                <span className="text-[11px] font-black tracking-wide text-slate-800 font-sans group-hover:text-[#cc181e] transition-colors">{evt.label}</span>
                                <span className="text-[9px] font-bold text-slate-400 font-mono shrink-0 whitespace-nowrap">
                                  {evt.date ? new Date(evt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'N/A'}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-500 leading-snug">
                                Model: <span className="font-extrabold uppercase text-slate-800">{evt.modelNo}</span> (Qty: <span className="font-bold text-[#cc181e]">{evt.qty}</span>)
                              </p>
                              {evt.description && (
                                <p className="text-[9px] text-slate-400 italic font-medium truncate max-w-[200px]">{evt.description}</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Card>
              </div>
            </div>
          </div>
        );
      }
      case 'inventory':
        return (
          <InventoryManager 
            products={products} 
            stores={stores} 
            onUpdate={fetchInitialData}
            productCategories={productCategories}
            leatherCategories={leatherCategories}
            leatherTypes={leatherTypes}
            leatherColours={leatherColours}
            itemColours={itemColours}
            discontinuedModels={discontinuedModels}
            setActiveTab={setActiveTab}
          />
        );
      case 'purchases':
        return <PurchaseManager products={products} stores={stores} onUpdate={fetchInitialData} setActiveTab={setActiveTab} />;
      case 'mnsr-purchase':
        return <MNSRPurchaseManager products={products} stores={stores} onUpdate={fetchInitialData} setActiveTab={setActiveTab} />;
      case 'mnsr-inbound':
        return (
          <MNSRInboundManager 
            products={products} 
            stores={stores} 
            inventory={inventory} 
            onUpdate={fetchInitialData} 
            setActiveTab={setActiveTab}
            selectedContainerFromReport={selectedContainerFromReport}
            setSelectedContainerFromReport={setSelectedContainerFromReport}
          />
        );
      case 'mnsr-sale':
        return <MNSRSaleManager products={products} stores={stores} onUpdate={fetchInitialData} setActiveTab={setActiveTab} />;
      case 'purchase-report':
        return <PurchaseReport purchases={purchases} stores={stores} onUpdate={fetchInitialData} />;
      case 'mnsr-report':
        return (
          <MNSRReport 
            purchases={purchases} 
            stores={stores} 
            products={products} 
            onUpdate={fetchInitialData} 
            setActiveTab={setActiveTab}
            selectedContainerFromReport={selectedContainerFromReport}
            setSelectedContainerFromReport={setSelectedContainerFromReport}
          />
        );
      case 'sales':
        return <SaleManager products={products} stores={stores} onUpdate={fetchInitialData} inventory={inventory} />;
      case 'bookings':
        return <BookingManager products={products} stores={stores} inventory={inventory} onUpdate={fetchInitialData} />;
      case 'booking-sale-trf':
        return <BookingSaleTrfManager products={products} stores={stores} bookings={bookings} onUpdate={fetchInitialData} />;
      case 'booking-report':
        return <BookingReport products={products} stores={stores} onUpdate={fetchInitialData} />;
      case 'internal-transfer':
        return <InternalTransferManager products={products} stores={stores} onUpdate={fetchInitialData} inventory={inventory} />;
      case 'gmat-report':
        return <GMATReport onUpdate={fetchInitialData} />;
      case 'sfd-report':
        return <SoldFromDisplayReport bookings={bookings} onUpdate={fetchInitialData} />;

      case 'columner':
        return <ColumnerReport products={products} inventory={inventory} bookings={bookings} stores={stores} onRefresh={fetchInitialData} />;
      case 'challan':
        return <ExtractedDataManager type="Challan" />;
      case '360-bill':
        return <ExtractedDataManager type="360 Bill" />;
      case 'pocho-bill':
        return <ExtractedDataManager type="Pocho Bill" />;
      case 'excel-comparison':
        return <ExcelComparator />;
      case 'main-report':
        return <MainReport inventory={inventory} purchases={purchases} stores={stores} bookings={bookings} setActiveTab={setActiveTab} onRefresh={fetchInitialData} />;
      case 'reports':
        return <ReportsManager stores={stores} onUpdate={fetchInitialData} />;
      case 'settings':
        return <SettingsManager onUpdate={fetchInitialData} />;
      case 'analytics':
        return (
          <AdvancedAnalytics 
            inventory={inventory} 
            bookings={bookings} 
            products={products} 
            stores={stores} 
            purchases={purchases} 
            discontinuedModels={discontinuedModels}
          />
        );
      case 'branch-wise':
        return <BranchWiseReport products={products} inventory={inventory} bookings={bookings} stores={stores} onRefresh={fetchInitialData} />;
      case 'stock-report':
        return <StockReport products={products} inventory={inventory} bookings={bookings} onRefresh={fetchInitialData} />;
      case 'ly-report':
        return <LYReportView />;
      case 'ly-pi-manager':
        return <LYPiManager />;
      case 'cp-report-dashboard':
        return <CPReportDashboard />;
      default:
        return <div>Coming Soon</div>;
    }
  };

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium font-sans">Loading KUKA Inventory...</p>
        </div>
      </div>
    );
  }

  const isSingleTabRole = ['gmat_report', 'sfd_report', 'stock_query', 'purchase_report', 'booking_report'].includes(user?.role || '');
  const userAllowedTabs = ROLE_TABS[user?.role || 'admin'] || [];
  const hasReports = [
    'main-report', 'ly-report', 'mnsr-report', 'sfd-report', 'gmat-report', 
    'purchase-report', 'reports', 'booking-report'
  ].some(tab => userAllowedTabs.includes(tab));

  const hasStockOperations = [
    'purchases', 'mnsr-purchase', 'mnsr-inbound', 'bookings', 'sales', 
    'booking-sale-trf', 'mnsr-sale', 'internal-transfer', 'ly-pi-manager'
  ].some(tab => userAllowedTabs.includes(tab));

  const hasUtilityTools = [
    'stock-report', 'columner', 'branch-wise'
  ].some(tab => userAllowedTabs.includes(tab));

  const hasCoreNavigation = [
    'inventory', 'dashboard', 'analytics', 'stock-query'
  ].some(tab => userAllowedTabs.includes(tab));

  return (
    <div className="min-h-screen bg-slate-50/40 bg-designer-grid flex text-slate-700 leading-relaxed">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200/60 shadow-[4px_0_24px_-8px_rgba(0,0,0,0.02)] transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="h-full flex flex-col p-6 pr-0 bg-white">
          <div className="mb-6 -mx-6 -mt-6">
            <div className="bg-gradient-to-r from-[#cc181e] to-rose-600 p-6 py-5.5 flex items-center justify-between shadow-[0_4px_20px_-3px_rgba(204,24,30,0.2)] rounded-b-2xl">
              <div className="flex flex-col text-white select-none">
                <span className="text-2xl font-black uppercase tracking-tighter leading-none font-sans drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]">KUKA</span>
                <span className="text-[9px] font-bold tracking-[0.3em] leading-none mt-1.5 pl-0.5 font-sans opacity-95 uppercase">ENTERPRISE</span>
              </div>
              <button onClick={() => setSidebarOpen(false)} className="p-1.5 bg-white/15 hover:bg-white/25 rounded-xl text-white transition-all cursor-pointer" title="Hide Sidebar">
                <X size={18} />
              </button>
            </div>
          </div>
          
            <nav className="flex-1 space-y-1 overflow-y-auto pr-2 custom-scrollbar">
              {isSingleTabRole ? (
                <div className="space-y-0.5 animate-fade-in">
                  {userAllowedTabs.includes('gmat-report') && <SidebarItem active={activeTab === 'gmat-report'} onClick={() => setActiveTab('gmat-report')} icon={ClipboardList} label="GMAT Report" />}
                  {userAllowedTabs.includes('sfd-report') && <SidebarItem active={activeTab === 'sfd-report'} onClick={() => setActiveTab('sfd-report')} icon={Monitor} label="SFD Report" />}
                  {userAllowedTabs.includes('purchase-report') && <SidebarItem active={activeTab === 'purchase-report'} onClick={() => setActiveTab('purchase-report')} icon={ClipboardList} label="Purchase Report" />}
                  {userAllowedTabs.includes('booking-report') && <SidebarItem active={activeTab === 'booking-report'} onClick={() => setActiveTab('booking-report')} icon={ClipboardList} label="Booking Report" />}
                  {userAllowedTabs.includes('stock-query') && <SidebarItem active={activeTab === 'stock-query'} onClick={() => setActiveTab('stock-query')} icon={Search} label="Stock Query" />}
                </div>
              ) : (
                <>
                  {/* Reports & Stats (Collapse/Expand) */}
                  {hasReports && (
                    <div className="animate-fade-in">
                      <button
                        key="reports-collapsible-btn"
                        onClick={() => {
                          const nw = !reportsExpanded;
                          setReportsExpanded(nw);
                          localStorage.setItem('kuka_reports_expanded', String(nw));
                        }}
                        className="w-full flex items-center justify-between px-4 py-2 text-[10px] font-extrabold text-slate-450 hover:text-slate-800 uppercase tracking-widest select-none cursor-pointer group"
                      >
                        <span className="flex items-center gap-2">
                          <FileSpreadsheet size={13} className="text-[#cc181e]" />
                          Reports & Stats
                        </span>
                        {reportsExpanded ? <ChevronDown size={13} className="text-slate-400" /> : <ChevronRight size={13} className="text-slate-400" />}
                      </button>
                      {reportsExpanded && (
                        <div className="pl-3 border-l border-slate-100 ml-5.5 mt-1.5 space-y-0.5 animate-fade-in">
                          {ROLE_TABS[user.role].includes('main-report') && <SidebarItem active={activeTab === 'main-report'} onClick={() => setActiveTab('main-report')} icon={BarChart3} label="Main Report" />}
                          {ROLE_TABS[user.role].includes('ly-report') && <SidebarItem active={activeTab === 'ly-report'} onClick={() => setActiveTab('ly-report')} icon={FileSpreadsheet} label="LY Report" />}
                          {ROLE_TABS[user.role].includes('mnsr-report') && <SidebarItem active={activeTab === 'mnsr-report'} onClick={() => setActiveTab('mnsr-report')} icon={ClipboardList} label="MNSR Report" />}
                          {ROLE_TABS[user.role].includes('sfd-report') && <SidebarItem active={activeTab === 'sfd-report'} onClick={() => setActiveTab('sfd-report')} icon={Monitor} label="SFD Report" />}
                          {ROLE_TABS[user.role].includes('gmat-report') && <SidebarItem active={activeTab === 'gmat-report'} onClick={() => setActiveTab('gmat-report')} icon={ClipboardList} label="GMAT Report" />}
                          {ROLE_TABS[user.role].includes('purchase-report') && <SidebarItem active={activeTab === 'purchase-report'} onClick={() => setActiveTab('purchase-report')} icon={ClipboardList} label="Purchase Report" />}
                          {ROLE_TABS[user.role].includes('reports') && <SidebarItem active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} icon={FileText} label="Sale Report" />}
                          {ROLE_TABS[user.role].includes('booking-report') && <SidebarItem active={activeTab === 'booking-report'} onClick={() => setActiveTab('booking-report')} icon={ClipboardList} label="Booking Report" />}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Stock Operations */}
                  {hasStockOperations && (
                    <>
                      <div className="pt-3 pb-1 px-4 uppercase text-[9px] font-extrabold text-slate-405 tracking-wider">Stock operations</div>
                      {ROLE_TABS[user.role].includes('purchases') && <SidebarItem active={activeTab === 'purchases'} onClick={() => setActiveTab('purchases')} icon={Plus} label="Purchases" />}
                      {ROLE_TABS[user.role].includes('mnsr-purchase') && <SidebarItem active={activeTab === 'mnsr-purchase'} onClick={() => setActiveTab('mnsr-purchase')} icon={Plus} label="MNSR Purchase" />}
                      {ROLE_TABS[user.role].includes('mnsr-inbound') && <SidebarItem active={activeTab === 'mnsr-inbound'} onClick={() => setActiveTab('mnsr-inbound')} icon={Truck} label="Manesar Inbound" />}
                      {ROLE_TABS[user.role].includes('bookings') && <SidebarItem active={activeTab === 'bookings'} onClick={() => setActiveTab('bookings')} icon={Calendar} label="Bookings" />}
                      {ROLE_TABS[user.role].includes('sales') && <SidebarItem active={activeTab === 'sales'} onClick={() => setActiveTab('sales')} icon={ShoppingCart} label="Sales" />}
                      {ROLE_TABS[user.role].includes('booking-sale-trf') && <SidebarItem active={activeTab === 'booking-sale-trf'} onClick={() => setActiveTab('booking-sale-trf')} icon={ArrowLeftRight} label="Booking Sale/TRF" />}
                      {ROLE_TABS[user.role].includes('mnsr-sale') && <SidebarItem active={activeTab === 'mnsr-sale'} onClick={() => setActiveTab('mnsr-sale')} icon={ShoppingCart} label="MNSR Sale/TRF" />}
                      {ROLE_TABS[user.role].includes('internal-transfer') && <SidebarItem active={activeTab === 'internal-transfer'} onClick={() => setActiveTab('internal-transfer')} icon={ArrowLeftRight} label="Internal Transfer" />}
                      {ROLE_TABS[user.role].includes('ly-pi-manager') && <SidebarItem active={activeTab === 'ly-pi-manager'} onClick={() => setActiveTab('ly-pi-manager')} icon={Tags} label="Add Container / PI" />}
                    </>
                  )}

                  {/* Channel Partner Space */}
                  {ROLE_TABS[user.role].includes('cp-report-dashboard') && (
                    <>
                      <div className="pt-3 pb-1 px-4 uppercase text-[9px] font-extrabold text-slate-405 tracking-wider font-mono">CP Workspace</div>
                      <SidebarItem active={activeTab === 'cp-report-dashboard'} onClick={() => setActiveTab('cp-report-dashboard')} icon={BarChart3} label="CP Report Dashboard" />
                    </>
                  )}

                  {/* Utility Tools */}
                  {hasUtilityTools && (
                    <>
                      <div className="pt-3 pb-1 px-4 uppercase text-[9px] font-extrabold text-slate-405 tracking-wider">Utility tools</div>
                      {ROLE_TABS[user.role].includes('stock-report') && <SidebarItem active={activeTab === 'stock-report'} onClick={() => setActiveTab('stock-report')} icon={ClipboardList} label="Stock Report" />}
                      {ROLE_TABS[user.role].includes('columner') && <SidebarItem active={activeTab === 'columner'} onClick={() => setActiveTab('columner')} icon={LayoutGrid} label="Columner" />}
                      {ROLE_TABS[user.role].includes('branch-wise') && <SidebarItem active={activeTab === 'branch-wise'} onClick={() => setActiveTab('branch-wise')} icon={Store} label="Branch" />}
                    </>
                  )}

                  {/* Core Navigation */}
                  {hasCoreNavigation && (
                    <>
                      <div className="pt-3 pb-1 px-4 uppercase text-[9px] font-extrabold text-slate-405 tracking-wider">Core Navigation</div>
                      {ROLE_TABS[user.role].includes('inventory') && <SidebarItem active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} icon={Package} label="Product" />}
                      {ROLE_TABS[user.role].includes('dashboard') && <SidebarItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={LayoutDashboard} label="Dashboard" />}
                      {ROLE_TABS[user.role].includes('analytics') && <SidebarItem active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} icon={PieChart} label="Advanced Analytics" />}
                      {ROLE_TABS[user.role].includes('stock-query') && <SidebarItem active={activeTab === 'stock-query'} onClick={() => setActiveTab('stock-query')} icon={Search} label="Stock Query" />}
                    </>
                  )}
                </>
              )}
            </nav>
 
            <div className="mt-auto pt-6 border-t border-slate-100 mr-2 space-y-2">
              {ROLE_TABS[user.role].includes('settings') && <SidebarItem active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={Settings} label="Settings" />}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold transition-all rounded-xl text-rose-500 hover:bg-rose-50/70 hover:text-rose-600 group"
              >
                <LogOut size={18} className="text-rose-400 group-hover:text-rose-600 transition-colors" />
                <span className="uppercase tracking-wider text-[11px]">LOGOUT</span>
              </button>
            </div>
        </div>
      </aside>
 
      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64 ml-0' : 'ml-0'}`}>
        <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/50 px-8 py-4 flex items-center justify-between shadow-[0_4px_30px_-10px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)} 
              className="p-2.5 hover:bg-slate-100 hover:text-[#cc181e] rounded-xl text-slate-600 transition-all cursor-pointer flex items-center justify-center relative shadow-sm border border-slate-200/60"
              title={sidebarOpen ? "Hide Sidebar (Full Screen Mode)" : "Show Sidebar"}
            >
              <Menu size={18} />
            </button>
            <div className="flex flex-col select-none">
              <span className="text-sm font-black text-[#cc181e] uppercase tracking-wider leading-none">SAP PANEL</span>
              <span className="text-[10px] font-bold text-slate-400 mt-1.5 leading-none uppercase tracking-widest font-sans">Inventory Suite</span>
            </div>
          </div>
          
          <div className="flex items-center gap-5">
            <div className="relative hidden md:block">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
              <input 
                type="text" 
                placeholder="Search anything..." 
                className="pl-9.5 pr-4 py-2 bg-slate-50 border border-slate-200/80 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:border-[#cc181e] focus:ring-4 focus:ring-[#cc181e]/8 w-60 transition-all placeholder:text-slate-400"
              />
            </div>
            <div className="flex items-center gap-4.5 pl-4.5 border-l border-slate-200">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-black text-slate-800 leading-none">{user.name}</p>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">{user.role.replace('_', ' ')}</p>
              </div>
              <div className="w-9 h-9 bg-gradient-to-tr from-[#cc181e] to-rose-500 rounded-xl border border-white shadow-[0_2px_10px_rgba(204,24,30,0.2)] flex items-center justify-center text-white font-black text-sm relative select-none">
                {user.name.charAt(0)}
                <button 
                  onClick={handleLogout}
                  className="absolute -bottom-1 -right-1 w-5 h-5 bg-slate-900 hover:bg-[#cc181e] text-white rounded-lg flex items-center justify-center border-2 border-white transition-colors shadow-md cursor-pointer"
                  title="Logout"
                >
                  <LogOut size={9} />
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className={`p-4 md:p-8 ${['main-report', 'inventory', 'booking-report', 'reports', 'gmat-report', 'sfd-report', 'purchase-report', 'mnsr-report', 'stock-query', 'mnsr-inbound', 'ly-report', 'ly-pi-manager', 'columner', 'branch-wise', 'stock-report', 'analytics', 'cp-sales-entry', 'cp-booking-entry', 'cp-report-dashboard'].includes(activeTab) ? 'max-w-none' : 'max-w-7xl mx-auto'}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

// Sub-components
function StockQuery({ products, inventory }: { products: Product[], inventory: any[] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleSearch = () => {
    if (!searchTerm.trim()) {
      setResults([]);
      return;
    }
    const filtered = products.filter(p => 
      p.model_no.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setResults(filtered);
  };

  const handleReset = () => {
    setSearchTerm('');
    setResults([]);
  };

  const openStockModal = (product: Product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <Card className="p-0 overflow-hidden border border-slate-200/70 shadow-lg bg-slate-50/10 rounded-2xl">
        <div className="p-6 border-b border-slate-100 bg-white">
          <h2 className="text-xl font-black text-[#cc181e] uppercase tracking-tight font-sans flex items-center gap-2">
            <span className="w-1.5 h-6 bg-[#cc181e] rounded-full inline-block"></span>
            Stock Query
          </h2>
        </div>
        
        <div className="p-6 space-y-5 bg-white">
          <div className="space-y-2">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest block pl-1">Search Product</label>
            <input 
              type="text" 
              placeholder="Enter model number..."
              className="w-full px-4.5 py-3 bg-slate-50/65 border border-slate-200 rounded-xl outline-none text-sm font-semibold text-slate-700 focus:bg-white focus:ring-4 focus:ring-[#cc181e]/10 focus:border-[#cc181e]/80 transition-all placeholder:text-slate-400"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
            />
          </div>
          
          <div className="flex gap-3 pt-1">
            <button 
              onClick={handleSearch}
              className="px-6 py-2.5 bg-[#cc181e] hover:bg-red-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all hover:shadow-[0_4px_15px_-3px_rgba(204,24,30,0.3)] cursor-pointer"
            >
              Search
            </button>
            <button 
              onClick={handleReset}
              className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer border border-slate-200"
            >
              Reset
            </button>
          </div>
        </div>
      </Card>

      {results.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {results.map(product => {
            const isDisc = (window as any).isDiscontinued ? (window as any).isDiscontinued(product.model_no) : false;
            return (
              <div 
                key={product.id} 
                className="bg-[#edf4fc]/30 border border-[#e1ecf8] hover:bg-white hover:border-[#10629a]/50 transition-all rounded-lg p-5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col justify-between relative group"
              >
                <div>
                  <div className="flex gap-5">
                    {/* Left Product Image container */}
                    <div 
                      title="Click to view full image"
                      className="w-24 h-20 sm:w-28 sm:h-24 bg-white rounded border border-[#e2eaf4] flex items-center justify-center overflow-hidden p-1 cursor-pointer hover:shadow-md transition-all flex-shrink-0"
                      onClick={() => product.image_url && setSelectedImage(product.image_url)}
                    >
                      {product.image_url ? (
                        <img src={product.image_url} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                      ) : (
                        <Box size={32} className="text-gray-205" />
                      )}
                    </div>
                    
                    {/* Right text layout details */}
                    <div className="flex-1 min-w-0 pr-8">
                      <div className="flex items-start flex-col gap-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-black text-red-600 uppercase tracking-tight leading-tight">
                            {(window as any).formatModelBadge ? (window as any).formatModelBadge(product.model_no) : product.model_no}
                          </h3>
                        </div>
                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">
                          {product.spec_2 || 'COUCH SOFA'}
                        </p>
                      </div>
                      
                      {/* Badge pills container */}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {product.leather_colour && (
                          <span className="px-2 py-0.5 bg-[#10629a] text-white text-[9px] font-black rounded uppercase tracking-tight">
                            {product.leather_colour}
                          </span>
                        )}
                        {product.item_colour && (
                          <span className="px-2 py-0.5 bg-[#10629a] text-white text-[9px] font-black rounded uppercase tracking-tight">
                            {product.item_colour}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Technical eye button upper right */}
                <button 
                  onClick={() => openStockModal(product)}
                  className="absolute top-5 right-5 p-1.5 bg-[#116298] hover:bg-[#0c538a] text-white rounded transition-all flex-shrink-0 shadow-sm"
                  title="View Stock Details"
                >
                  <Eye size={13} />
                </button>

                {/* Divider Line & Footer matching SAP style */}
                <div className="mt-5 pt-3 border-t border-[#e2edf9]/80 flex justify-between items-center text-[10px] font-black text-gray-400 uppercase tracking-wider">
                  <span>
                    {product.leather_type || 'TECHNICAL FABRIC'}
                  </span>
                  <span>
                    {product.leather_category || 'TECHNICAL FABRIC'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Stock Modal */}
      <AnimatePresence>
        {showModal && selectedProduct && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-lg font-black text-red-600 uppercase tracking-tight">
                  {selectedProduct.model_no}
                </h3>
                <button 
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X size={20} className="text-gray-400" />
                </button>
              </div>
              
              <div className="p-8">
                <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-white border-b border-gray-100">
                        <th className="px-8 py-5 text-[11px] font-black text-gray-900 uppercase tracking-widest">Sl. No.</th>
                        <th className="px-8 py-5 text-[11px] font-black text-gray-900 uppercase tracking-widest">Branch Name</th>
                        <th className="px-8 py-5 text-[11px] font-black text-gray-900 uppercase tracking-widest text-right">Qty</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {STORES.map((store, index) => {
                        const stock = inventory.find(inv => inv.product_id === selectedProduct.id && inv.store_id === store);
                        return (
                          <tr key={store} className={index % 2 === 0 ? "bg-[#f0f3f9]" : "bg-white"}>
                            <td className="px-8 py-4 text-xs font-bold text-gray-900">{index + 1}</td>
                            <td className="px-8 py-4 text-xs font-bold text-gray-900">{store}</td>
                            <td className="px-8 py-4 text-xs font-bold text-gray-900 text-right">{stock?.quantity || 0}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
}

function InventoryManager({ 
  products, 
  stores, 
  onUpdate,
  productCategories,
  leatherCategories,
  leatherTypes,
  leatherColours,
  itemColours,
  discontinuedModels,
  setActiveTab
}: any) {
  const [activeSubTab, setActiveSubTab] = useState('products');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showChart, setShowChart] = useState(false);
  const [formData, setFormData] = useState({ 
    id: null as number | null,
    model_no: '', 
    product_category: '', 
    leather_category: '', 
    leather_type: '', 
    leather_colour: '', 
    item_colour: '', 
    rdp: '', 
    spec_2: '', 
    image_url: '' 
  });
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ id: number | null, type: 'product' | 'entity' }>({ id: null, type: 'product' });

  const chartData = products.slice(0, 15).map((p: any) => ({
    name: p.model_no,
    stock: p.total_stock
  }));

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append('image', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formDataUpload });
      const data = await res.json();
      setFormData({ ...formData, image_url: data.imageUrl });
      setPreviewUrl(data.imageUrl);
    } catch (error) {
      console.error("Upload failed:", error);
      alert("Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = isEditing ? `/api/products/${formData.id}` : '/api/products';
      const method = isEditing ? 'PUT' : 'POST';
      
      // Ensure rdp is a string and handle empty values
      const submissionData = {
        ...formData,
        rdp: formData.rdp ? formData.rdp.toString() : '0'
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submissionData)
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to save product");
      }
      
      setFormData({ id: null, model_no: '', product_category: '', leather_category: '', leather_type: '', leather_colour: '', item_colour: '', rdp: '', spec_2: '', image_url: '' });
      setPreviewUrl(null);
      setIsEditing(false);
      setShowAddForm(false); // Close form after success
      onUpdate();
      alert(isEditing ? "Product updated successfully!" : "Product added successfully!");
    } catch (error: any) {
      console.error("Submit failed:", error);
      alert("Error: " + error.message);
    }
  };

  const handleEdit = (product: any) => {
    setFormData({ ...product });
    setPreviewUrl(product.image_url);
    setIsEditing(true);
    setShowAddForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProduct = async () => {
    if (!confirmDelete.id) return;
    try {
      const res = await fetch(`/api/products/${confirmDelete.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error("Failed to delete product");
      onUpdate();
      alert("Product deleted successfully!");
    } catch (error: any) {
      alert(error.message);
    }
  };

  const filteredProducts = products.filter((p: any) => 
    p.model_no.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderSubTabContent = () => {
    switch (activeSubTab) {
      case 'products':
        return (
          <div className="flex flex-col gap-8">
            <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowChart(!showChart)}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${showChart ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  <BarChart3 size={16} />
                  {showChart ? 'Show List' : 'Show Chart'}
                </button>
                <button 
                  onClick={() => setShowAddForm(!showAddForm)}
                  className={`px-6 py-2 rounded-lg font-bold transition-all shadow-md uppercase text-xs tracking-widest flex items-center gap-2 ${showAddForm ? 'bg-red-500 hover:bg-red-600' : 'bg-emerald-500 hover:bg-emerald-600'} text-white`}
                >
                  {showAddForm ? <X size={16} /> : <Plus size={16} />}
                  {showAddForm ? 'Close Form' : 'Add New Product'}
                </button>
              </div>
              <h3 className="text-lg font-bold text-red-600 uppercase tracking-wider">Product Management</h3>
            </div>

            {/* Chart View */}
            {showChart && (
              <Card className="p-6 border-t-4 border-t-blue-600 shadow-lg">
                <h3 className="text-lg font-bold text-blue-600 uppercase mb-6 border-b pb-2">Stock Levels Analysis Chart</h3>
                <div className="h-[450px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" fontSize={10} angle={-45} textAnchor="end" height={80} stroke="#64748b" />
                      <YAxis fontSize={10} stroke="#64748b" />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                        cursor={{ fill: '#f8fafc' }}
                      />
                      <Bar dataKey="stock" radius={[6, 6, 0, 0]}>
                        {chartData.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'][index % 5]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            )}

            {/* Add Product Form */}
            {showAddForm && (
              <div className="w-full">
                <Card className="p-6 border-t-4 border-t-red-600 shadow-lg">
                <div className="flex items-center justify-between mb-6 border-b pb-2">
                  <h3 className="text-lg font-bold text-red-600 uppercase">
                    {isEditing ? 'Edit Product' : 'Add New Product'}
                  </h3>
                  <Package className="text-red-600" size={20} />
                </div>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">Model No.:</label>
                    <input required type="text" className="w-full px-3 py-2 bg-[#f8fafc] border border-gray-200 rounded-lg outline-none focus:ring-2 ring-red-500/20 focus:border-red-500 transition-all text-sm font-medium" 
                      value={formData.model_no} onChange={e => setFormData({...formData, model_no: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">Product Category:</label>
                    <select className="w-full px-3 py-2 bg-[#f8fafc] border border-gray-200 rounded-lg outline-none focus:ring-2 ring-red-500/20 focus:border-red-500 transition-all text-sm font-medium"
                      value={formData.product_category} onChange={e => setFormData({...formData, product_category: e.target.value})}>
                      <option value="">Select</option>
                      {productCategories.map((c: any) => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">Leather Category:</label>
                    <select className="w-full px-3 py-2 bg-[#f8fafc] border border-gray-200 rounded-lg outline-none focus:ring-2 ring-red-500/20 focus:border-red-500 transition-all text-sm font-medium"
                      value={formData.leather_category} onChange={e => setFormData({...formData, leather_category: e.target.value})}>
                      <option value="">Select</option>
                      {leatherCategories.map((c: any) => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">Leather Type:</label>
                    <select className="w-full px-3 py-2 bg-[#f8fafc] border border-gray-200 rounded-lg outline-none focus:ring-2 ring-red-500/20 focus:border-red-500 transition-all text-sm font-medium"
                      value={formData.leather_type} onChange={e => setFormData({...formData, leather_type: e.target.value})}>
                      <option value="">Select</option>
                      {leatherTypes.map((c: any) => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">Leather Colour:</label>
                    <select className="w-full px-3 py-2 bg-[#f8fafc] border border-gray-200 rounded-lg outline-none focus:ring-2 ring-red-500/20 focus:border-red-500 transition-all text-sm font-medium"
                      value={formData.leather_colour} onChange={e => setFormData({...formData, leather_colour: e.target.value})}>
                      <option value="">Select</option>
                      {leatherColours.map((c: any) => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">Item Colour:</label>
                    <select className="w-full px-3 py-2 bg-[#f8fafc] border border-gray-200 rounded-lg outline-none focus:ring-2 ring-red-500/20 focus:border-red-500 transition-all text-sm font-medium"
                      value={formData.item_colour} onChange={e => setFormData({...formData, item_colour: e.target.value})}>
                      <option value="">Select</option>
                      {itemColours.map((c: any) => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">RDP</label>
                    <input type="number" step="0.01" className="w-full px-3 py-2 bg-[#f8fafc] border border-gray-200 rounded-lg outline-none focus:ring-2 ring-red-500/20 focus:border-red-500 transition-all text-sm font-medium" 
                      value={formData.rdp} onChange={e => setFormData({...formData, rdp: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">SPEC 2</label>
                    <input type="text" className="w-full px-3 py-2 bg-[#f8fafc] border border-gray-200 rounded-lg outline-none focus:ring-2 ring-red-500/20 focus:border-red-500 transition-all text-sm font-medium" 
                      value={formData.spec_2} onChange={e => setFormData({...formData, spec_2: e.target.value})} />
                  </div>
                  <div className="lg:col-span-2 xl:col-span-1 space-y-1">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider">Product Image:</label>
                    <div className="flex items-center gap-4">
                      <div className="relative group">
                        <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="image-upload" />
                        <label htmlFor="image-upload" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg cursor-pointer hover:bg-gray-200 transition-colors text-[10px] font-bold border border-gray-300 uppercase tracking-wider">
                          Browse...
                        </label>
                      </div>
                      {previewUrl && (
                        <div className="w-12 h-12 border border-gray-300 rounded-lg overflow-hidden bg-gray-50 shadow-inner flex items-center justify-center cursor-pointer group relative"
                          onClick={() => setSelectedImage(previewUrl)}>
                          <img src={previewUrl} alt="Preview" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="lg:col-span-2 xl:col-span-1 flex gap-3 items-end">
                    <button type="submit" disabled={uploading} className="flex-1 py-2.5 bg-emerald-500 text-white rounded-lg font-bold hover:bg-emerald-600 transition-all disabled:opacity-50 shadow-md uppercase text-[10px] tracking-widest">
                      {isEditing ? 'Update' : 'Submit'}
                    </button>
                    <button type="button" onClick={() => {setFormData({id: null, model_no: '', product_category: '', leather_category: '', leather_type: '', leather_colour: '', item_colour: '', rdp: '', spec_2: '', image_url: ''}); setPreviewUrl(null); setIsEditing(false);}} className="flex-1 py-2.5 bg-red-400 text-white rounded-lg font-bold hover:bg-red-500 transition-all shadow-md uppercase text-[10px] tracking-widest">Reset</button>
                  </div>
                </form>
              </Card>
            </div>
          )}

          {/* Product List */}
            <div className="w-full">
              <Card className="p-6 border-t-4 border-t-red-600 shadow-lg">
                <div className="flex items-center justify-between mb-6 border-b pb-2">
                  <h3 className="text-lg font-bold text-red-600 uppercase">Product List</h3>
                  <div className="flex gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                      <input 
                        type="text" 
                        placeholder="Search Model..." 
                        className="pl-9 pr-4 py-2 bg-[#f8fafc] border border-gray-200 rounded-lg text-sm outline-none w-64 focus:ring-2 ring-red-500/20 focus:border-red-500 transition-all font-medium"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left border-b border-gray-200 bg-[#f1f5f9]">
                        <th className="px-4 py-4 text-xs font-black text-gray-700 uppercase tracking-wider">#</th>
                        <th className="px-4 py-4 text-xs font-black text-gray-700 uppercase tracking-wider">Product Image</th>
                        <th className="px-4 py-4 text-xs font-black text-gray-700 uppercase tracking-wider">Model No.</th>
                        <th className="px-4 py-4 text-xs font-black text-gray-700 uppercase tracking-wider">Product Category</th>
                        <th className="px-4 py-4 text-xs font-black text-gray-700 uppercase tracking-wider">Leather Category</th>
                        <th className="px-4 py-4 text-xs font-black text-gray-700 uppercase tracking-wider">Leather Type</th>
                        <th className="px-4 py-4 text-xs font-black text-gray-700 uppercase tracking-wider">Colour Code</th>
                        <th className="px-4 py-4 text-xs font-black text-gray-700 uppercase tracking-wider">Item Colour</th>
                        <th className="px-4 py-4 text-xs font-black text-gray-700 uppercase tracking-wider">RDP</th>
                        <th className="px-4 py-4 text-xs font-black text-gray-700 uppercase tracking-wider text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredProducts.map((p: any, i: number) => (
                        <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-4 text-sm font-bold text-gray-900">{i + 1}</td>
                          <td className="px-4 py-4">
                            {p.image_url ? (
                              <img 
                                src={p.image_url} 
                                alt={p.model_no} 
                                className="w-32 h-20 rounded-lg object-contain cursor-pointer shadow-md border border-gray-200 hover:scale-105 transition-transform" 
                                onClick={() => setSelectedImage(p.image_url)}
                                referrerPolicy="no-referrer" 
                              />
                            ) : (
                              <div className="w-32 h-20 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 border border-gray-100">
                                <Box size={24} />
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-4 text-sm font-black text-gray-900">{(window as any).formatModelBadge ? (window as any).formatModelBadge(p.model_no) : p.model_no}</td>
                          <td className="px-4 py-4 text-xs font-bold text-gray-600 uppercase">{p.product_category}</td>
                          <td className="px-4 py-4 text-xs font-bold text-gray-600 uppercase">{p.leather_category}</td>
                          <td className="px-4 py-4 text-xs font-bold text-gray-600 uppercase">{p.leather_type}</td>
                          <td className="px-4 py-4 text-xs font-bold text-gray-600 uppercase">{p.leather_colour}</td>
                          <td className="px-4 py-4 text-xs font-bold text-gray-600 uppercase">{p.item_colour}</td>
                          <td className="px-4 py-4 text-sm font-black text-gray-900">₹{p.rdp}</td>
                          <td className="px-4 py-4">
                            <div className="flex gap-2 justify-center">
                              <button onClick={() => handleEdit(p)} className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all shadow-md hover:shadow-lg" title="Edit Product"><FileText size={14} /></button>
                              <button onClick={() => setConfirmDelete({ id: p.id, type: 'product' })} className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all shadow-md hover:shadow-lg" title="Delete Product"><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
            <ConfirmModal 
              isOpen={confirmDelete.id !== null} 
              onClose={() => setConfirmDelete({ id: null, type: 'product' })}
              onConfirm={handleDeleteProduct}
              title="Delete Product"
              message="Are you sure you want to delete this product? This action cannot be undone."
            />
          </div>
        );
      case 'product-category':
        return <GenericEntityManager title="Product Category" endpoint="product-categories" onUpdate={onUpdate} items={productCategories} />;
      case 'leather-category':
        return <GenericEntityManager title="Leather Category" endpoint="leather-categories" onUpdate={onUpdate} items={leatherCategories} />;
      case 'leather-type':
        return <GenericEntityManager title="Leather Type" endpoint="leather-types" onUpdate={onUpdate} items={leatherTypes} />;
      case 'leather-colour':
        return <GenericEntityManager title="Leather Colour" endpoint="leather-colours" onUpdate={onUpdate} items={leatherColours} />;
      case 'item-colour':
        return <GenericEntityManager title="Item Colour" endpoint="item-colours" onUpdate={onUpdate} items={itemColours} />;
      case 'discontinued-model':
        return <DiscontinuedModelManager products={products} discontinuedModels={discontinuedModels} onUpdate={onUpdate} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap bg-white p-1 rounded-xl shadow-sm border border-gray-100 w-fit gap-1 sm:gap-0">
        <button onClick={() => setActiveSubTab('products')} className={`px-4 py-2 rounded-lg text-[10px] sm:text-xs font-bold transition-all ${activeSubTab === 'products' ? 'bg-red-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>PRODUCTS</button>
        <button onClick={() => setActiveSubTab('product-category')} className={`px-4 py-2 rounded-lg text-[10px] sm:text-xs font-bold transition-all ${activeSubTab === 'product-category' ? 'bg-red-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>PROD CATEGORY</button>
        <button onClick={() => setActiveSubTab('leather-category')} className={`px-4 py-2 rounded-lg text-[10px] sm:text-xs font-bold transition-all ${activeSubTab === 'leather-category' ? 'bg-red-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>LEATHER CATEGORY</button>
        <button onClick={() => setActiveSubTab('leather-type')} className={`px-4 py-2 rounded-lg text-[10px] sm:text-xs font-bold transition-all ${activeSubTab === 'leather-type' ? 'bg-red-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>LEATHER TYPE</button>
        <button onClick={() => setActiveSubTab('leather-colour')} className={`px-4 py-2 rounded-lg text-[10px] sm:text-xs font-bold transition-all ${activeSubTab === 'leather-colour' ? 'bg-red-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>LEATHER COLOUR</button>
        <button onClick={() => setActiveSubTab('item-colour')} className={`px-4 py-2 rounded-lg text-[10px] sm:text-xs font-bold transition-all ${activeSubTab === 'item-colour' ? 'bg-red-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>ITEM COLOUR</button>
        <button onClick={() => setActiveSubTab('discontinued-model')} className={`px-4 py-2 rounded-lg text-[10px] sm:text-xs font-bold transition-all ${activeSubTab === 'discontinued-model' ? 'bg-red-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>DISCONTINUED MODEL</button>
      </div>
      
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSubTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          {renderSubTabContent()}
        </motion.div>
      </AnimatePresence>

      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
}

function GenericEntityManager({ title, endpoint, onUpdate, items }: any) {
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `/api/${endpoint}/${editingId}` : `/api/${endpoint}`;
    const method = editingId ? 'PUT' : 'POST';
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    setName('');
    setEditingId(null);
    onUpdate();
  };

  const handleDelete = async () => {
    if (!confirmDeleteId) return;
    try {
      const res = await fetch(`/api/${endpoint}/${confirmDeleteId}`, { method: 'DELETE' });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || `Failed to delete ${title}`);
      }
      onUpdate();
      alert(`${title} deleted successfully!`);
    } catch (error: any) {
      console.error(`Delete ${title} failed:`, error);
      alert("Error: " + error.message);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="w-full lg:w-1/3">
        <Card className="p-6 border-t-4 border-t-blue-600">
          <h3 className="text-lg font-bold text-blue-600 uppercase mb-6 border-b pb-2">{editingId ? 'Edit' : 'Add'} {title}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 uppercase">{title} Name:</label>
              <input required type="text" className="w-full px-3 py-2 bg-[#f8fafc] border border-gray-200 rounded outline-none focus:border-blue-500" 
                value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div className="flex gap-3 pt-4">
              <button type="submit" className="flex-1 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 transition-all shadow-sm uppercase text-xs">{editingId ? 'Update' : 'Add'}</button>
              {editingId && <button type="button" onClick={() => {setName(''); setEditingId(null);}} className="flex-1 py-2 bg-gray-400 text-white rounded font-bold hover:bg-gray-500 transition-all shadow-sm uppercase text-xs">Cancel</button>}
            </div>
          </form>
        </Card>
      </div>
      <div className="w-full lg:w-2/3">
        <Card className="p-6 border-t-4 border-t-blue-600">
          <h3 className="text-lg font-bold text-blue-600 uppercase mb-6 border-b pb-2">{title} List</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-gray-200 bg-[#f1f5f9]">
                  <th className="px-4 py-3 font-bold text-gray-700 uppercase">Sl. No.</th>
                  <th className="px-4 py-3 font-bold text-gray-700 uppercase">Name</th>
                  <th className="px-4 py-3 font-bold text-gray-700 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {items.map((item: any, i: number) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-900">{i + 1}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{item.name}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => {setName(item.name); setEditingId(item.id);}} className="p-1.5 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors" title="Edit"><FileText size={14} /></button>
                        <button onClick={() => setConfirmDeleteId(item.id)} className="p-1.5 bg-red-500 text-white rounded hover:bg-red-600 transition-colors" title="Delete"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
      <ConfirmModal 
        isOpen={confirmDeleteId !== null} 
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={handleDelete}
        title={`Delete ${title}`}
        message={`Are you sure you want to delete this ${title}? This action cannot be undone.`}
      />
    </div>
  );
}

function MainReport({ inventory, purchases, stores, bookings, setActiveTab, onRefresh }: any) {
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [searchModel, setSearchModel] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showBranchSelector, setShowBranchSelector] = useState(false);
  const [viewingBookingDetails, setViewingBookingDetails] = useState<any>(null);
  const [showChart, setShowChart] = useState(false);
  const [showLowStockModal, setShowLowStockModal] = useState(false);

  const mapStoreId = (id: string) => {
    if (id === 'AMB M12') return '7/26';
    if (id === 'M1112') return 'MNSR GD';
    return id;
  };

  const storeColumns = STORES.map(s => {
    let label = s;
    if (s === '7/26') label = 'AMB M12';
    if (s === 'MNSR GD') label = 'M1112';
    return { id: s, label };
  });

  // Pivot data for stock report
  const productPivot: any = {};
  inventory.forEach((item: any) => {
    const key = `${item.product_id}`;
    const mappedStoreId = mapStoreId(item.store_id);
    if (!productPivot[key]) {
      productPivot[key] = {
        ...item,
        stock: {}
      };
    }
    productPivot[key].stock[mappedStoreId] = (productPivot[key].stock[mappedStoreId] || 0) + item.quantity;
  });

  const pivotedData = Object.values(productPivot);

  const filteredStock = pivotedData.filter((item: any) => {
    const matchesModel = searchModel ? item.model_no.toLowerCase().includes(searchModel.toLowerCase()) : true;
    const matchesBranch = selectedBranches.length === 0 ? true : selectedBranches.some(b => (item.stock[b] || 0) > 0);
    return matchesModel && matchesBranch;
  });

  const toggleBranch = (id: string) => {
    if (selectedBranches.includes(id)) {
      setSelectedBranches(selectedBranches.filter(b => b !== id));
    } else {
      setSelectedBranches([...selectedBranches, id]);
    }
  };

  const visibleColumns = selectedBranches.length === 0 ? storeColumns : storeColumns.filter(col => selectedBranches.includes(col.id));

  const chartData = filteredStock.slice(0, 20).map((item: any) => {
    const available = Object.entries(item.stock)
      .filter(([storeId]) => STORES.includes(storeId) && storeId !== 'BOOKING')
      .reduce((sum: number, [_, q]: any) => sum + (q || 0), 0);
    const booking = item.stock['BOOKING'] || 0;
    
    // Get booking details for tooltip
    const itemBookings = bookings.filter((b: any) => b.model_no === item.model_no && b.status === 'PENDING');
    const bookingDetails = itemBookings.map((b: any) => `${b.customer_name} (${b.sales_person_name || 'NA'}) - ${b.quantity}`).join(', ');

    return {
      name: item.model_no,
      available,
      booking,
      total: available + booking,
      bookingDetails
    };
  });

  const handleExportPDF = async () => {
    const doc = new jsPDF('l', 'mm', 'a4');
    doc.setFontSize(18);
    doc.text('KUKA HOME - BRANCH STOCK REPORT', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

    const tableData = await Promise.all(filteredStock.map(async (item: any) => {
      let base64 = '';
      if (item.image_url) {
        try {
          base64 = await getBase64ImageFromURL(item.image_url);
        } catch (e) {
          console.error('Failed to load image for PDF:', e);
        }
      }

      const row = [
        '', // Placeholder for image
        item.model_no,
        item.product_category,
        item.leather_category,
        item.leather_type,
        item.leather_colour,
        item.item_colour,
      ];

      visibleColumns.forEach(col => {
        row.push(item.stock[col.id] || 0);
      });

      row.push(item.total_stock);
      return { row, base64 };
    }));

    autoTable(doc, {
      startY: 35,
      head: [[
        'Image', 'Model No.', 'Prod Cat', 'Lth Cat', 'Lth Type', 'Lth Col', 'Item Col',
        ...visibleColumns.map(c => c.label),
        'Total'
      ]],
      body: tableData.map(d => d.row),
      didDrawCell: (data) => {
        if (data.section === 'body' && data.column.index === 0) {
          const base64 = tableData[data.row.index].base64;
          if (base64) {
            doc.addImage(base64, 'PNG', data.cell.x + 2, data.cell.y + 2, 16, 12);
          }
        }
      },
      styles: { fontSize: 8, cellPadding: 2, valign: 'middle' },
      columnStyles: { 0: { cellWidth: 20 } },
      headStyles: { fillColor: [220, 38, 38] }
    });

    doc.save('KUKA_Stock_Report.pdf');
  };

  const handleExportExcel = async () => {
    let workbook;
    if (ExcelJS && (ExcelJS as any).Workbook) {
      workbook = new (ExcelJS as any).Workbook();
    } else if ((window as any).ExcelJS && (window as any).ExcelJS.Workbook) {
      workbook = new (window as any).ExcelJS.Workbook();
    } else {
      const ExcelJSMod = await import('exceljs');
      const ExcelClass = ExcelJSMod.Workbook || (ExcelJSMod as any).default?.Workbook || (ExcelJS as any)?.Workbook;
      if (!ExcelClass) throw new Error("ExcelJS Workbook class not found.");
      workbook = new ExcelClass();
    }
    const worksheet = workbook.addWorksheet('Stock Report');

    const headers = [
      'Image', 'Model No.', 'Product Category', 'Leather Category', 'Leather Type', 'Leather Colour', 'Item Colour',
      ...visibleColumns.map(c => c.label),
      'Total'
    ];
    worksheet.addRow(headers);

    for (let i = 0; i < filteredStock.length; i++) {
      const item: any = filteredStock[i];
      const rowData = [
        '', // Image placeholder
        item.model_no,
        item.product_category,
        item.leather_category,
        item.leather_type,
        item.leather_colour,
        item.item_colour,
        ...visibleColumns.map(col => item.stock[col.id] || 0),
        item.total_stock
      ];
      const row = worksheet.addRow(rowData);
      row.height = 60;

      if (item.image_url) {
        try {
          const base64 = await getBase64ImageFromURL(item.image_url);
          const imageId = workbook.addImage({
            base64: base64,
            extension: 'png',
          });
          worksheet.addImage(imageId, {
            tl: { col: 0, row: i + 1 },
            ext: { width: 80, height: 60 }
          });
        } catch (e) {
          console.error('Excel image error:', e);
        }
      }
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'KUKA_Stock_Report.xlsx';
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  // Dynamic stats calculated over the filteredStock result
  const reportTotalModelsCount = filteredStock.length;
  const reportTotalStockCount = filteredStock.reduce((acc: number, item: any) => {
    return acc + Object.entries(item.stock)
      .filter(([storeId]) => STORES.includes(storeId))
      .reduce((sum: number, [_, q]: any) => sum + (q || 0), 0);
  }, 0) as any;
  const reportTotalBookingCount = filteredStock.reduce((acc: number, item: any) => acc + (Number(item.stock['BOOKING']) || 0), 0) as any;
  const reportTotalNetAvailable = Math.max(0, (reportTotalStockCount as number) - (reportTotalBookingCount as number));
  const reportLowStockModelsList = filteredStock.filter((item: any) => {
    const total = Object.entries(item.stock)
      .filter(([storeId]) => STORES.includes(storeId))
      .reduce((sum: number, [_, q]: any) => sum + (q || 0), 0);
    return total > 0 && total < 5;
  });
  const reportLowStockModels = reportLowStockModelsList.length;

  return (
    <div className="space-y-6 animate-fade-in animate-duration-300">
      {/* Report Quick Insights Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        <div className="p-5 bg-white border border-slate-200/50 shadow-sm rounded-2xl flex flex-col justify-between hover:shadow-md transition-all duration-300">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Filtered Models</span>
          <span className="text-xl font-black text-slate-800 tracking-tight leading-none mt-1">{reportTotalModelsCount}</span>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-2 font-mono">Active Spec Types</p>
        </div>
        <div className="p-5 bg-white border border-slate-200/50 shadow-sm rounded-2xl flex flex-col justify-between hover:shadow-md transition-all duration-300">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Total Inventory</span>
          <span className="text-xl font-black text-slate-800 tracking-tight leading-none mt-1">{reportTotalStockCount.toLocaleString()}</span>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-2 font-mono">Global Sum</p>
        </div>
        <div className="p-5 bg-white border border-slate-200/50 shadow-sm rounded-2xl flex flex-col justify-between hover:shadow-md transition-all duration-300">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Net Available</span>
          <span className="text-xl font-black text-emerald-600 tracking-tight leading-none mt-1">{reportTotalNetAvailable.toLocaleString()}</span>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-2 font-mono">Ready to Dispatch</p>
        </div>
        <div className="p-5 bg-white border border-slate-200/50 shadow-sm rounded-2xl flex flex-col justify-between hover:shadow-md transition-all duration-300">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Reserved/Booked</span>
          <span className="text-xl font-black text-amber-500 tracking-tight leading-none mt-1">{reportTotalBookingCount.toLocaleString()}</span>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-2 font-mono">Pre-allocated</p>
        </div>
        <div 
          onClick={() => setShowLowStockModal(true)}
          className="p-5 bg-gradient-to-br from-rose-50/25 to-white border border-rose-150/50 shadow-sm rounded-2xl flex flex-col justify-between hover:shadow-rose-100 hover:shadow-md hover:border-rose-300 cursor-pointer hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-300"
          title="Click to view low stock details"
        >
          <span className="text-[10px] font-black uppercase text-rose-500 tracking-wider">Low Stock Models</span>
          <span className="text-xl font-black text-[#cc181e] tracking-tight leading-none mt-1">{reportLowStockModels}</span>
          <p className="text-[9px] text-rose-450 font-bold uppercase tracking-widest mt-2 font-mono">Requires Sourcing</p>
        </div>
      </div>
      {/* Top Filter & Action Card */}
      <Card className="p-0 border border-[#e2edf9] shadow-sm bg-white rounded-xl relative z-30">
        <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <h2 className="text-xl font-black text-[#cc181e] uppercase tracking-tight font-sans">
            BRANCH STOCK REPORT
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <button 
              onClick={() => setShowChart(!showChart)}
              className={`px-4 py-2 rounded text-xs font-black uppercase transition-all flex items-center gap-2 ${showChart ? 'bg-[#116298] text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              <BarChart3 size={14} />
              {showChart ? 'Hide Analysis' : 'Show Analysis'}
            </button>
            <button 
              onClick={handleExportPDF}
              className="flex items-center gap-2 px-4 py-2 bg-[#116298] hover:bg-[#0d5281] text-white rounded text-xs font-black uppercase transition-all shadow-sm"
            >
              <FileText size={14} />
              Export to PDF
            </button>
            <button 
              onClick={handleExportExcel}
              className="flex items-center gap-2 px-4 py-2 bg-[#2d3748] hover:bg-gray-800 text-white rounded text-xs font-black uppercase transition-all shadow-sm"
            >
              <FileText size={14} />
              Export to Excel
            </button>
          </div>
        </div>

        <div className="p-6 bg-white">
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
                      Select All (Branch - All)
                    </button>
                    {storeColumns.map(s => (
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

            {/* Model Search input */}
            <div className="flex-1 min-w-0">
              <input 
                type="text" 
                placeholder="search by" 
                className="w-full px-4 py-2.5 bg-[#f8fafc] border border-gray-200 rounded outline-none text-xs font-semibold text-gray-700 placeholder-gray-400 focus:bg-white focus:border-[#116298] focus:ring-2 focus:ring-[#116298]/10 transition-all font-sans"
                value={searchModel}
                onChange={e => setSearchModel(e.target.value)}
              />
            </div>

            {/* Controls */}
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setShowBranchSelector(false)}
                className="px-6 py-2.5 bg-[#116298] hover:bg-[#0d5281] text-white rounded text-xs font-black uppercase tracking-wider transition-all shadow-sm"
              >
                Search
              </button>
              <button 
                onClick={() => { setSearchModel(''); setSelectedBranches([]); setShowBranchSelector(false); }}
                className="px-6 py-2.5 bg-[#ff8a8a] hover:bg-[#ff7575] text-white rounded text-xs font-black uppercase tracking-wider transition-all shadow-sm"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Full Screen Chart */}
      {showChart && (
        <Card className="p-6 border-t-4 border-t-blue-600 shadow-lg">
          <h3 className="text-lg font-bold text-blue-600 uppercase mb-6 border-b pb-2">Stock Analysis Chart</h3>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={10} angle={-45} textAnchor="end" height={80} stroke="#64748b" />
                <YAxis fontSize={10} stroke="#64748b" />
                <Tooltip 
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-white p-4 rounded-xl shadow-xl border border-gray-100">
                          <p className="font-bold text-gray-900 mb-2">{label}</p>
                          <div className="space-y-1 text-xs">
                            <p className="text-blue-600 font-medium">Available: {data.available}</p>
                            <p className="text-orange-600 font-medium">Booking: {data.booking}</p>
                            <p className="text-gray-900 font-bold border-t pt-1">Total: {data.total}</p>
                            {data.booking > 0 && (
                              <div className="mt-2 pt-2 border-t border-gray-50">
                                <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Booking Details:</p>
                                <p className="text-gray-600 italic">{data.bookingDetails}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="available" stackId="a" fill="#3b82f6" name="Available Stock" />
                <Bar dataKey="booking" stackId="a" fill="#f97316" name="Booking Qty" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <Card className="overflow-hidden border border-[#e2edf9] shadow-sm bg-white rounded-xl">
        <div className="overflow-x-auto max-h-[calc(100vh-320px)] overflow-y-auto custom-scrollbar">
          <table className="w-full text-[11px] border-collapse bg-white">
            <thead className="sticky top-0 z-20 shadow-[0_1px_2px_rgba(0,0,0,0.03)] bg-[#f4f7fb]">
              <tr className="text-left select-none">
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-center w-[40px]">#</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left pl-5">Image</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left">Item Name(Spec 2)</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left">Model No.</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left">Prod Cate</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left">Colour Code</th>
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 uppercase bg-[#f4f7fb] z-20 text-left">Leather Type</th>
                {visibleColumns.map(col => (
                  <th key={col.id} className="sticky top-0 px-1 py-3.5 text-xs font-bold text-slate-800 text-center uppercase bg-[#f4f7fb] z-20">{col.label}</th>
                ))}
                <th className="sticky top-0 px-4 py-3.5 text-xs font-bold text-slate-800 text-center uppercase bg-[#f4f7fb] z-20 w-[60px]">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2edf9]/60">
              {filteredStock.map((item: any, idx: number) => {
                // Calculate total including 'BOOKING' store
                const total = Object.entries(item.stock)
                  .filter(([storeId]) => STORES.includes(storeId))
                  .reduce((sum: number, [_, q]: any) => sum + (q || 0), 0);
                
                // Show alternating rows matching the exact image palette
                const isEven = idx % 2 === 0;
                const rowBg = isEven ? "bg-[#f4f7fb]/60" : "bg-white";

                return (
                  <tr key={idx} className={`${rowBg} hover:bg-[#edf5fc]/40 transition-colors`}>
                    <td className="px-4 py-4 text-xs font-bold text-slate-700 text-center">{idx + 1}</td>
                    <td className="px-4 py-4 pl-5">
                      {item.image_url ? (
                        <div 
                          className="w-[110px] h-16 bg-white border border-[#e2eaf4] rounded p-1 flex items-center justify-center overflow-hidden hover:shadow-md cursor-pointer transition-all shrink-0"
                          onClick={() => setSelectedImage(item.image_url)}
                          title="Click to view full image"
                        >
                          <img 
                            src={item.image_url} 
                            alt="" 
                            className="w-full h-full object-contain" 
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      ) : (
                        <div className="w-[110px] h-16 bg-white border border-[#e2eaf4] rounded flex items-center justify-center text-gray-300">
                          <Box size={24} />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 text-xs font-bold text-slate-800 uppercase tracking-tight text-left pr-6">
                      {(window as any).formatModelBadge ? (window as any).formatModelBadge(item.spec_2 || item.model_no) : (item.spec_2 || item.model_no)}
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-800 uppercase tracking-tight text-left">
                      {(window as any).formatModelBadge ? (window as any).formatModelBadge(item.model_no) : item.model_no}
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-600 uppercase tracking-tight text-left">
                      {item.product_category}
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-600 uppercase tracking-tight text-left">
                      {item.leather_colour}
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-slate-600 uppercase tracking-tight text-left">
                      {item.leather_type}
                    </td>
                    {visibleColumns.map(col => {
                      const qty = item.stock[col.id];
                      return (
                        <td key={col.id} className="px-1 py-4 text-center text-xs font-bold text-slate-800">
                          <div className="flex items-center justify-center gap-1">
                            {qty !== undefined ? qty : ''}
                            {col.id === 'BOOKING' && qty > 0 && (
                              <button 
                                onClick={() => setViewingBookingDetails({
                                  model_no: item.model_no,
                                  details: bookings.filter((b: any) => b.model_no === item.model_no && b.status === 'PENDING')
                                })}
                                className="p-0.5 text-orange-500 hover:bg-orange-50 rounded transition-colors"
                              >
                                <Info size={13} />
                              </button>
                            )}
                          </div>
                        </td>
                      );
                    })}
                    <td className="px-4 py-4 text-center text-xs font-black text-slate-900 bg-[#edf4fc]/30 border-l border-[#e2edf9]/70 font-sans">{total}</td>
                  </tr>
                );
              })}
              {filteredStock.length === 0 && (
                <tr>
                  <td colSpan={visibleColumns.length + 7} className="px-6 py-12 text-center text-gray-500 font-semibold uppercase tracking-wider">No records found matching your filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Booking Details Modal */}
      {viewingBookingDetails && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden"
          >
            <div className="bg-orange-600 px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <Calendar size={24} />
                <h3 className="text-xl font-bold uppercase tracking-tight">Booking Details: {viewingBookingDetails.model_no}</h3>
              </div>
              <button onClick={() => setViewingBookingDetails(null)} className="hover:bg-white/20 p-2 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left border-b border-gray-200">
                    <th className="px-4 py-3 font-bold text-gray-700 uppercase text-xs">SR NO.</th>
                    <th className="px-4 py-3 font-bold text-gray-700 uppercase text-xs">Store (Source)</th>
                    <th className="px-4 py-3 font-bold text-gray-700 uppercase text-xs">Client Name</th>
                    <th className="px-4 py-3 font-bold text-gray-700 uppercase text-xs">SLS Name</th>
                    <th className="px-4 py-3 font-bold text-gray-700 uppercase text-xs text-center">QTY</th>
                    <th className="px-4 py-3 font-bold text-gray-700 uppercase text-xs">Booking Date</th>
                    <th className="px-4 py-3 font-bold text-gray-700 uppercase text-xs">Dispatch Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {viewingBookingDetails.details.map((b: any, idx: number) => {
                    const isMnsrInbound = b.is_mnsr_inbound === 1;
                    const isDispatchDateSet = b.dispatch_date && b.dispatch_date !== "";
                    const showManualDispatchInput = isMnsrInbound && (!isDispatchDateSet || b.manual_dispatch_date_set === 0);

                    return (
                      <tr key={b.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-gray-900 font-medium">{idx + 1}</td>
                        <td className="px-4 py-3 text-blue-600 font-bold">{b.store_name}</td>
                        <td className="px-4 py-3 text-gray-900">{b.customer_name || 'NA'}</td>
                        <td className="px-4 py-3 text-gray-900">{b.sales_person_name || 'NA'}</td>
                        <td className="px-4 py-3 text-center font-bold text-gray-900">{b.quantity}</td>
                        <td className="px-4 py-3 text-gray-500">{new Date(b.booking_date).toLocaleDateString('en-IN')}</td>
                        <td className="px-4 py-3 text-gray-500">
                          {showManualDispatchInput ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="date"
                                className="px-2 py-1 border border-gray-300 rounded text-xs text-gray-700 font-bold outline-none focus:border-orange-500"
                                id={`manual-dispatch-date-input-${b.id}`}
                              />
                              <button
                                type="button"
                                onClick={async () => {
                                  const inputEl = document.getElementById(`manual-dispatch-date-input-${b.id}`) as HTMLInputElement;
                                  const selectedDate = inputEl ? inputEl.value : '';
                                  if (!selectedDate) {
                                    alert("Please select a valid dispatch date first.");
                                    return;
                                  }
                                  try {
                                    const res = await fetch(`/api/bookings/${b.id}/manual-dispatch`, {
                                      method: 'PUT',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ dispatch_date: selectedDate })
                                    });
                                    if (res.ok) {
                                      if (onRefresh) onRefresh();
                                      const updatedDetails = viewingBookingDetails.details.map((detailsItem: any) => {
                                        if (detailsItem.id === b.id) {
                                          return {
                                            ...detailsItem,
                                            dispatch_date: selectedDate,
                                            manual_dispatch_date_set: 1
                                          };
                                        }
                                        return detailsItem;
                                      });
                                      setViewingBookingDetails({
                                        ...viewingBookingDetails,
                                        details: updatedDetails
                                      });
                                    } else {
                                      const err = await res.json();
                                      alert(err.error || "Failed to update dispatch date");
                                    }
                                  } catch (error: any) {
                                    alert("Error: " + error.message);
                                  }
                                }}
                                className="px-2.5 py-1 bg-green-600 hover:bg-green-700 text-white font-black text-[10px] uppercase rounded-lg shadow-sm active:scale-95 transition-all cursor-pointer"
                              >
                                Save
                              </button>
                            </div>
                          ) : (
                            b.dispatch_date ? new Date(b.dispatch_date).toLocaleDateString('en-IN') : 'NA'
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {viewingBookingDetails.details.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-gray-500 italic">No pending bookings found for this model.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="bg-gray-50 px-6 py-4 flex justify-end">
              <button 
                onClick={() => setViewingBookingDetails(null)}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg font-bold hover:bg-gray-300 transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Low Stock Models Details Modal */}
      {showLowStockModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.96, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl overflow-hidden animate-fade-in"
          >
            <div className="bg-gradient-to-r from-rose-600 to-red-700 px-6 py-4 flex items-center justify-between text-white border-b border-rose-100">
              <div className="flex items-center gap-3 select-none">
                <AlertTriangle size={24} className="text-white animate-pulse" />
                <h3 className="text-xl font-bold uppercase tracking-tight">Low Stock Models ({reportLowStockModels})</h3>
              </div>
              <button onClick={() => setShowLowStockModal(false)} className="hover:bg-white/20 p-2 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>
            <div className="p-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              {reportLowStockModelsList.length === 0 ? (
                <div className="text-center py-12 text-slate-500 font-bold uppercase tracking-wider italic">
                  No models are currently low on stock (under 5 units).
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {reportLowStockModelsList.map((item: any) => {
                    const totalQty = Object.entries(item.stock)
                      .filter(([storeId]) => STORES.includes(storeId))
                      .reduce((sum: number, [_, q]: any) => sum + (q || 0), 0);
                    return (
                      <div key={item.product_id} className="p-4 border border-rose-100 rounded-xl hover:border-rose-300 transition-all bg-gradient-to-br from-rose-50/5 to-white shadow-sm flex gap-4">
                        {item.image_url ? (
                          <img 
                            src={item.image_url} 
                            alt={item.model_no} 
                            referrerPolicy="no-referrer"
                            className="w-24 h-24 object-cover rounded-lg border border-slate-150 cursor-pointer hover:opacity-90 active:scale-95 transition-all flex-shrink-0"
                            onClick={() => setSelectedImage(item.image_url)}
                          />
                        ) : (
                          <div className="w-24 h-24 bg-slate-100 flex items-center justify-center rounded-lg border border-slate-200 flex-shrink-0">
                            <span className="text-xs text-slate-450 font-bold font-mono">NO IMAGE</span>
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-black text-slate-800 uppercase tracking-tight truncate leading-none mb-1">
                            {item.model_no}
                          </h4>
                          <span className="inline-block px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-rose-100 text-rose-700 mb-2">
                            Total Stock: {totalQty} Unit{totalQty !== 1 ? 's' : ''}
                          </span>
                          
                          <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-slate-500 font-medium mb-3">
                            <div className="truncate"><span className="font-extrabold text-slate-700">Category:</span> {item.product_category || 'N/A'}</div>
                            <div className="truncate"><span className="font-extrabold text-slate-700">L. Colour:</span> {item.leather_colour || 'N/A'}</div>
                            <div className="truncate"><span className="font-extrabold text-slate-700">L. Type:</span> {item.leather_type || 'N/A'}</div>
                            <div className="truncate"><span className="font-extrabold text-slate-700 font-sans">L. Category:</span> {item.leather_category || 'N/A'}</div>
                            <div className="truncate"><span className="font-extrabold text-slate-700">Item Col:</span> {item.item_colour || 'N/A'}</div>
                            <div className="truncate font-black text-rose-600"><span className="font-extrabold text-slate-700">RDP Price:</span> ₹{(item.rdp || 0).toLocaleString()}</div>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                            {storeColumns.map(col => {
                              const qty = Number(item.stock[col.id]) || 0;
                              if (qty === 0) return null;
                              return (
                                <span key={col.id} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-100 text-[10px] font-bold uppercase leading-none">
                                  {col.label}: {qty}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="bg-slate-50 px-6 py-4 flex justify-end border-t border-slate-100">
              <button 
                onClick={() => setShowLowStockModal(false)}
                className="px-6 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-bold active:scale-95 transition-all text-xs uppercase tracking-wider"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
}

function PurchaseManager({ products, stores, onUpdate, setActiveTab }: any) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentForm, setCurrentForm] = useState({
    product_id: '',
    model_no: '',
    leather_colour: '',
    store_id: 'MNSR GD',
    quantity: '',
    purchase_date: new Date().toISOString().split('T')[0],
    remarks: ''
  });
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [matchingProducts, setMatchingProducts] = useState<any[]>([]);

  const handleModelChange = (modelNo: string) => {
    if (!modelNo.trim()) {
      setMatchingProducts([]);
      setSelectedProduct(null);
      setCurrentForm({ 
        ...currentForm, 
        model_no: '', 
        product_id: '',
        leather_colour: ''
      });
      return;
    }

    const matches = products.filter((p: any) => 
      p.model_no.toLowerCase().includes(modelNo.toLowerCase())
    );
    setMatchingProducts(matches);
    
    // If there's an exact match and it's unique, select it automatically
    const exactMatches = products.filter((p: any) => p.model_no.toLowerCase() === modelNo.toLowerCase());
    
    if (exactMatches.length === 1) {
      const product = exactMatches[0];
      setSelectedProduct(product);
      setCurrentForm({ 
        ...currentForm, 
        model_no: modelNo, 
        product_id: product.id.toString(),
        leather_colour: product.leather_colour || ''
      });
    } else {
      // Don't auto-select if multiple exact matches exist (e.g. different colors)
      // or if there are only partial matches
      setSelectedProduct(null);
      setCurrentForm({ 
        ...currentForm, 
        model_no: modelNo, 
        product_id: '',
        leather_colour: ''
      });
    }
  };

  const selectProduct = (product: any) => {
    const newItem = { 
      ...currentForm, 
      id: Date.now() + Math.random(),
      product_id: product.id.toString(),
      model_no: product.model_no,
      leather_colour: product.leather_colour || '',
      store_name: currentForm.store_id || 'ART GD',
      store_id: currentForm.store_id || 'ART GD',
      image_url: product.image_url,
      product_category: product.product_category,
      leather_category: product.leather_category,
      leather_type: product.leather_type,
      item_colour: product.item_colour,
      quantity: '1'
    };
    setItems([...items, newItem]);
    setSelectedProduct(product);
  };

  const updateItem = (id: number, field: string, value: any) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const removeItem = (id: number) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleSubmit = async () => {
    if (items.length === 0) {
      alert("Add at least one item to purchase");
      return;
    }
    
    setLoading(true);
    try {
      const res = await fetch('/api/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(items.map(item => ({
          ...item,
          quantity: Number(item.quantity)
        })))
      });
      
      const data = await res.json();
      if (res.ok) {
        onUpdate();
        setItems([]);
        alert("All purchases recorded successfully!");
      } else {
        alert("Error: " + (data.error || "Failed to record purchases"));
      }
    } catch (error) {
      console.error("Purchase error:", error);
      alert("Failed to record purchases.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-red-600 uppercase tracking-wider">Stock In (Purchase)</h3>
      </div>

      <Card className="overflow-hidden border-none shadow-xl rounded-2xl bg-white">
        <div className="p-6 space-y-8">
          {/* Form Area */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Model No.</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2.5 bg-[#f1f5f9] border-none rounded-xl outline-none text-sm font-medium focus:ring-2 ring-blue-500/20 transition-all"
                  placeholder="Type Model No..."
                  value={currentForm.model_no}
                  onChange={e => handleModelChange(e.target.value)}
                />
              </div>

              {/* Matching Products Selection */}
              {matchingProducts.length > 0 && (
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 space-y-3">
                  <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">
                    {matchingProducts.length > 1 ? 'Multiple Variations Found - Please Select:' : 'Product Found - Click to Add:'}
                  </p>
                  <div className="grid grid-cols-1 gap-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                    {matchingProducts.map((p: any) => {
                      const isAdded = items.some(item => item.product_id === p.id.toString());
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => selectProduct(p)}
                          className={`flex items-center gap-4 p-3 bg-white rounded-xl border ${isAdded ? 'border-blue-500 bg-blue-50/30' : 'border-blue-200'} hover:border-blue-500 hover:shadow-md transition-all text-left group`}
                        >
                          <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden border border-gray-100 shrink-0">
                            {p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" /> : <Box size={20} className="text-gray-300" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-black text-gray-900 truncate">{p.model_no}</p>
                            <div className="flex flex-wrap gap-x-3 gap-y-1">
                              <span className="text-[10px] font-bold text-blue-600 uppercase">Col: {p.leather_colour || 'NA'}</span>
                              <span className="text-[10px] font-bold text-emerald-600 uppercase">Cat: {p.product_category || 'NA'}</span>
                              <span className="text-[10px] font-bold text-purple-600 uppercase">Type: {p.leather_type || 'NA'}</span>
                              <span className="text-[10px] font-bold text-orange-600 uppercase">L.Cat: {p.leather_category || 'NA'}</span>
                              <span className="text-[10px] font-bold text-pink-600 uppercase">Item Col: {p.item_colour || 'NA'}</span>
                            </div>
                          </div>
                          {isAdded ? (
                            <div className="flex items-center gap-1 text-blue-600 font-black text-[10px] uppercase">
                              <Check size={14} /> Added
                            </div>
                          ) : (
                            <ChevronRight size={16} className="text-gray-300 group-hover:text-blue-500 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Purchase Date</label>
                  <input 
                    type="date" 
                    className="w-full px-4 py-2.5 bg-[#f1f5f9] border-none rounded-xl outline-none text-sm font-medium focus:ring-2 ring-blue-500/20 transition-all"
                    value={currentForm.purchase_date}
                    onChange={e => setCurrentForm({ ...currentForm, purchase_date: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Remarks</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2.5 bg-[#f1f5f9] border-none rounded-xl outline-none text-sm font-medium focus:ring-2 ring-blue-500/20 transition-all"
                    placeholder="Optional remarks..."
                    value={currentForm.remarks}
                    onChange={e => setCurrentForm({ ...currentForm, remarks: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 flex items-center justify-center relative group overflow-hidden">
              {selectedProduct?.image_url ? (
                <img 
                  src={selectedProduct.image_url} 
                  alt="Preview" 
                  className="max-w-full max-h-[200px] object-contain transition-transform group-hover:scale-110 cursor-pointer" 
                  onClick={() => setSelectedImage(selectedProduct.image_url)}
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="text-gray-200 flex flex-col items-center gap-3">
                  <Box size={48} />
                  <span className="text-[10px] font-black uppercase tracking-widest">No Product Selected</span>
                </div>
              )}
            </div>
          </div>

          {/* Items List */}
          {items.length > 0 && (
            <div className="space-y-4 pt-6 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Purchase Batch ({items.length})</h4>
                <button 
                  onClick={() => setItems([])}
                  className="text-[10px] font-bold text-red-500 uppercase hover:text-red-600 transition-colors"
                >
                  Clear Batch
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-4 p-4 bg-[#f8fafc] rounded-2xl border border-gray-100 group transition-all hover:shadow-lg hover:shadow-blue-500/5 hover:border-blue-200">
                    <div className="w-32 h-20 bg-white rounded-xl border border-gray-100 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                      {item.image_url ? (
                        <img 
                          src={item.image_url} 
                          alt="" 
                          className="w-full h-full object-contain cursor-pointer hover:scale-105 transition-transform" 
                          onClick={() => setSelectedImage(item.image_url)}
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <Box size={24} className="text-gray-200" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h5 className="text-sm font-black text-gray-900 uppercase tracking-tight">{(window as any).formatModelBadge ? (window as any).formatModelBadge(item.model_no) : item.model_no}</h5>
                          <p className="text-xs font-bold text-blue-600 uppercase mt-0.5">{item.leather_colour || 'No Color'}</p>
                        </div>
                        <button 
                          onClick={() => removeItem(item.id)}
                          className="p-1 text-gray-300 hover:text-red-500 transition-colors"
                        >
                          <X size={16} />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-0.5">
                          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Store</label>
                          <select 
                            className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded-lg outline-none text-xs font-bold focus:ring-2 ring-blue-500/20 transition-all appearance-none"
                            value={item.store_id}
                            onChange={e => updateItem(item.id, 'store_id', e.target.value)}
                          >
                            <option value="">Select Store</option>
                            {STORES.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                        <div className="space-y-0.5">
                          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Quantity</label>
                          <input 
                            type="number" 
                            className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded-lg outline-none text-xs font-bold focus:ring-2 ring-blue-500/20 transition-all"
                            value={item.quantity}
                            onChange={e => updateItem(item.id, 'quantity', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-6 border-t border-gray-100 flex justify-end">
            <button 
              onClick={handleSubmit}
              disabled={loading || items.length === 0}
              className={`px-10 py-4 bg-blue-600 text-white rounded-xl font-black hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 uppercase text-xs tracking-[0.2em] flex items-center gap-3 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Check size={18} />
                  Submit All Purchases
                </>
              )}
            </button>
          </div>
        </div>
      </Card>

      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
}

function SaleManager({ products, stores, onUpdate, inventory }: any) {
  const [formData, setFormData] = useState({ 
    product_id: '', 
    store_id: '', 
    quantity: '', 
    sale_price: '', 
    customer_name: '',
    sales_person_name: '',
    sale_date: new Date().toISOString().split('T')[0],
    remarks: '',
    model_no: ''
  });
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [matchingProducts, setMatchingProducts] = useState<any[]>([]);

  const mapStoreId = (id: string) => {
    if (id === 'AMB M12') return '7/26';
    if (id === 'M1112') return 'MNSR GD';
    return id;
  };

  const getProductStores = (productId: any) => {
    if (!inventory) return [];
    const prodInventory = inventory.filter((item: any) => String(item.product_id) === String(productId));
    const storeQuantities: { [storeId: string]: number } = {};
    
    prodInventory.forEach((item: any) => {
      const mapped = mapStoreId(item.store_id);
      storeQuantities[mapped] = (storeQuantities[mapped] || 0) + item.quantity;
    });

    return STORES.map(s => ({
      id: s,
      quantity: storeQuantities[s] || 0
    })).filter(s => s.quantity > 0);
  };

  const handleModelChange = (modelNo: string) => {
    if (!modelNo.trim()) {
      setMatchingProducts([]);
      setSelectedProduct(null);
      setFormData({ 
        ...formData, 
        product_id: '',
        model_no: ''
      });
      return;
    }

    const matches = products.filter((p: any) => 
      p.model_no.toLowerCase().includes(modelNo.toLowerCase())
    );
    setMatchingProducts(matches);
    
    const exactMatches = products.filter((p: any) => p.model_no.toLowerCase() === modelNo.toLowerCase());
    
    if (exactMatches.length === 1) {
      const product = exactMatches[0];
      setSelectedProduct(product);
      setFormData({ 
        ...formData, 
        product_id: product.id.toString(),
        model_no: modelNo
      });
    } else {
      setSelectedProduct(null);
      setFormData({ 
        ...formData, 
        product_id: '',
        model_no: modelNo
      });
    }
  };

  const selectProduct = (product: any) => {
    const prodStores = getProductStores(product.id);
    const preselectedStore = prodStores.length > 0 ? prodStores[0].id : '';

    const newItem = {
      ...formData,
      id: Date.now() + Math.random(),
      product_id: product.id.toString(),
      store_id: preselectedStore,
      model_no: product.model_no,
      leather_colour: product.leather_colour || '',
      image_url: product.image_url,
      product_category: product.product_category,
      leather_category: product.leather_category,
      leather_type: product.leather_type,
      item_colour: product.item_colour,
      quantity: '1',
      sale_price: formData.sale_price || '0'
    };
    setItems([...items, newItem]);
    setSelectedProduct(product);
  };

  const updateItem = (id: number, field: string, value: string) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const removeItem = (id: number) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleSubmit = async () => {
    if (items.length === 0) {
      alert("Please add items to the list first.");
      return;
    }
    
    for (const item of items) {
      if (!item.store_id) {
        alert(`Please select a Store for item: ${item.model_no}`);
        return;
      }
      if (!item.quantity) {
        alert(`Please fill Quantity for item: ${item.model_no}`);
        return;
      }
    }
    
    setLoading(true);
    try {
      for (const item of items) {
        const res = await fetch('/api/sales', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...item,
            store_id: item.store_id,
            customer_name: formData.customer_name,
            sales_person_name: formData.sales_person_name,
            sale_date: formData.sale_date,
            remarks: formData.remarks,
            quantity: Number(item.quantity),
            sale_price: Number(item.sale_price || 0)
          })
        });
        
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || `Failed to submit item: ${item.model_no}`);
        }
      }
      
      onUpdate();
      alert("All sales recorded successfully!");
      setItems([]);
      setFormData({ 
        product_id: '', 
        store_id: '', 
        quantity: '', 
        sale_price: '', 
        customer_name: '',
        sales_person_name: '',
        sale_date: new Date().toISOString().split('T')[0],
        remarks: '',
        model_no: ''
      });
      setSelectedProduct(null);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Card className="overflow-hidden border-none shadow-2xl rounded-2xl">
        <div className="bg-white p-6 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-xl font-bold text-red-600 uppercase tracking-tight">STOCK OUT (SALE)</h3>
          <button className="text-gray-400 hover:text-gray-600 transition-colors"><X size={20} /></button>
        </div>
        
        <div className="p-8 bg-white">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Left Column: Form */}
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Client Name</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2.5 bg-[#f1f5f9] border-none rounded-lg outline-none text-sm font-medium focus:ring-2 ring-red-500/20 transition-all"
                    placeholder="Enter Client Name..."
                    value={formData.customer_name}
                    onChange={e => setFormData({ ...formData, customer_name: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Sales Person</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2.5 bg-[#f1f5f9] border-none rounded-lg outline-none text-sm font-medium focus:ring-2 ring-red-500/20 transition-all"
                    placeholder="Enter Sales Person..."
                    value={formData.sales_person_name}
                    onChange={e => setFormData({ ...formData, sales_person_name: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Sale Date</label>
                <input 
                  type="date" 
                  className="w-full px-4 py-2.5 bg-[#f1f5f9] border-none rounded-lg outline-none text-sm font-medium focus:ring-2 ring-red-500/20 transition-all"
                  value={formData.sale_date}
                  onChange={e => setFormData({ ...formData, sale_date: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Model No.</label>
                <div className="relative">
                  <input 
                    type="text" 
                    className="w-full px-4 py-2.5 bg-[#f1f5f9] border-none rounded-lg outline-none text-sm font-medium focus:ring-2 ring-red-500/20 transition-all"
                    placeholder="Type Model No to select variations..."
                    value={formData.model_no || ''}
                    onChange={e => handleModelChange(e.target.value)}
                  />
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                </div>
              </div>

              {/* Matching Products Selection */}
              {matchingProducts.length > 0 && (
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 space-y-3">
                  <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">
                    {matchingProducts.length > 1 ? 'Multiple Variations Found - Please Select:' : 'Product Found - Click to Add:'}
                  </p>
                  <div className="grid grid-cols-1 gap-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                    {matchingProducts.map((p: any) => {
                      const isAdded = items.some(item => item.product_id === p.id.toString());
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => selectProduct(p)}
                          className={`flex items-center gap-4 p-3 bg-white rounded-xl border ${isAdded ? 'border-blue-500 bg-blue-50/30' : 'border-blue-200'} hover:border-blue-500 hover:shadow-md transition-all text-left group`}
                        >
                          <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden border border-gray-100 shrink-0">
                            {p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" /> : <Box size={20} className="text-gray-300" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-black text-gray-900 truncate">{p.model_no}</p>
                            <div className="flex flex-wrap gap-x-3 gap-y-1">
                              <span className="text-[10px] font-bold text-blue-600 uppercase">Col: {p.leather_colour || 'NA'}</span>
                              <span className="text-[10px] font-bold text-emerald-600 uppercase">Cat: {p.product_category || 'NA'}</span>
                              <span className="text-[10px] font-bold text-purple-600 uppercase">Type: {p.leather_type || 'NA'}</span>
                              <span className="text-[10px] font-bold text-orange-600 uppercase">L.Cat: {p.leather_category || 'NA'}</span>
                              <span className="text-[10px] font-bold text-pink-600 uppercase">Item Col: {p.item_colour || 'NA'}</span>
                            </div>
                          </div>
                          {isAdded ? (
                            <div className="flex items-center gap-1 text-blue-600 font-black text-[10px] uppercase">
                              <Check size={14} /> Added
                            </div>
                          ) : (
                            <ChevronRight size={16} className="text-gray-300 group-hover:text-blue-500 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Remarks</label>
                <textarea 
                  className="w-full px-4 py-2.5 bg-[#f1f5f9] border-none rounded-lg outline-none text-sm font-medium focus:ring-2 ring-red-500/20 transition-all min-h-[80px]"
                  placeholder="Additional remarks..."
                  value={formData.remarks}
                  onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                />
              </div>
            </div>

            {/* Right Column: List */}
            <div className="space-y-6">
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 min-h-[150px] flex items-center justify-center relative group">
                {selectedProduct?.image_url ? (
                  <img 
                    src={selectedProduct.image_url} 
                    alt="Preview" 
                    className="max-w-full max-h-[130px] object-contain rounded cursor-pointer" 
                    onClick={() => setSelectedImage(selectedProduct.image_url)}
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="text-gray-300 flex flex-col items-center gap-2">
                    <Box size={32} />
                    <span className="text-[10px] font-bold uppercase tracking-tighter">No Image Selected</span>
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Sale Items ({items.length})</h4>
                  {items.length > 0 && (
                    <button onClick={() => setItems([])} className="text-[10px] font-bold text-red-500 hover:text-red-700 uppercase tracking-tighter">Clear All</button>
                  )}
                </div>
                
                <div className="max-h-[350px] overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                  {items.map((item) => (
                    <div key={item.id} className="p-4 bg-white border border-gray-100 rounded-xl shadow-sm hover:border-red-200 transition-all group">
                      <div className="flex items-center gap-4">
                        <img 
                          src={item.image_url || 'https://via.placeholder.com/40'} 
                          className="w-32 h-20 rounded-lg object-contain border border-gray-200 shadow-md cursor-pointer hover:scale-105 transition-transform" 
                          onClick={() => setSelectedImage(item.image_url)}
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-black text-gray-900 truncate">{(window as any).formatModelBadge ? (window as any).formatModelBadge(item.model_no) : item.model_no}</div>
                          <div className="text-xs text-gray-400 font-bold uppercase">{item.leather_colour} • {item.product_category}</div>
                        </div>
                        <button 
                          onClick={() => removeItem(item.id)}
                          className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                      
                      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-slate-500 uppercase">Store / Warehouse</label>
                          <select 
                            className="w-full px-3 py-1.5 bg-gray-55 border border-gray-150 rounded-lg text-xs font-black focus:ring-2 ring-red-500/20 outline-none"
                            value={item.store_id || ''}
                            onChange={(e) => updateItem(item.id, 'store_id', e.target.value)}
                          >
                            <option value="">Select Store</option>
                            {getProductStores(item.product_id).map((s: any) => (
                              <option key={s.id} value={s.id}>
                                {s.id} ({s.quantity} Left)
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-400 uppercase">Quantity</label>
                          <input 
                            type="number" 
                            className="w-full px-3 py-1.5 bg-gray-55 border border-gray-150 rounded-lg text-sm font-black focus:ring-2 ring-red-500/20 outline-none"
                            value={item.quantity}
                            onChange={(e) => updateItem(item.id, 'quantity', e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-400 uppercase">Sale Price</label>
                          <input 
                            type="number" 
                            className="w-full px-3 py-1.5 bg-gray-55 border border-gray-150 rounded-lg text-sm font-black focus:ring-2 ring-red-500/20 outline-none"
                            value={item.sale_price}
                            onChange={(e) => updateItem(item.id, 'sale_price', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                  {items.length === 0 && (
                    <div className="py-12 text-center text-gray-300 flex flex-col items-center gap-2 border-2 border-dashed border-gray-50 rounded-2xl">
                      <ShoppingCart size={32} className="opacity-20" />
                      <span className="text-[10px] font-bold uppercase tracking-widest italic">No items added yet</span>
                    </div>
                  )}
                </div>
              </div>

              {items.length > 0 && (
                <div className="pt-4">
                  <button 
                    onClick={handleSubmit}
                    disabled={loading}
                    className="w-full py-4 bg-red-600 text-white rounded-xl font-black hover:bg-red-700 transition-all shadow-xl shadow-red-100 uppercase text-xs tracking-widest disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Check size={18} />
                        Submit All Sales
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
}

function BookingManager({ products, stores, inventory, onUpdate }: any) {
  const [formData, setFormData] = useState({ 
    product_id: '', 
    model_no: '',
    store_id: '', 
    quantity: '', 
    customer_name: '',
    sales_person_name: '',
    booking_date: new Date().toISOString().split('T')[0],
    dispatch_date: '',
    remarks: '',
    is_sfd: false
  });
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [matchingProducts, setMatchingProducts] = useState<any[]>([]);

  const [allBookings, setAllBookings] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [editingBookingId, setEditingBookingId] = useState<number | null>(null);
  const [newDispatchDate, setNewDispatchDate] = useState('');

  const fetchAllBookingsForEdit = async () => {
    setLoadingBookings(true);
    try {
      const res = await fetch('/api/bookings');
      if (res.ok) {
        const data = await res.json();
        setAllBookings(data);
      }
    } catch (e) {
      console.error("Failed to fetch bookings for editor:", e);
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    fetchAllBookingsForEdit();
  }, []);

  const handleModelChange = (modelNo: string) => {
    if (!modelNo.trim()) {
      setMatchingProducts([]);
      setSelectedProduct(null);
      setFormData({ 
        ...formData, 
        product_id: '',
        model_no: ''
      });
      return;
    }

    const matches = products.filter((p: any) => 
      p.model_no.toLowerCase().includes(modelNo.toLowerCase())
    );
    setMatchingProducts(matches);
    
    const exactMatches = products.filter((p: any) => p.model_no.toLowerCase() === modelNo.toLowerCase());
    
    if (exactMatches.length === 1) {
      const product = exactMatches[0];
      setSelectedProduct(product);
      setFormData({ 
        ...formData, 
        product_id: product.id.toString(),
        model_no: modelNo
      });
    } else {
      setSelectedProduct(null);
      setFormData({ 
        ...formData, 
        product_id: '',
        model_no: modelNo
      });
    }
  };

  const selectProduct = (product: any) => {
    const newItem = {
      ...formData,
      id: Date.now() + Math.random(),
      product_id: product.id.toString(),
      model_no: product.model_no,
      leather_colour: product.leather_colour || '',
      image_url: product.image_url,
      product_category: product.product_category,
      leather_category: product.leather_category,
      leather_type: product.leather_type,
      item_colour: product.item_colour,
      quantity: '1'
    };
    setItems([...items, newItem]);
    setSelectedProduct(product);
  };

  const updateItem = (id: number, field: string, value: any) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const removeItem = (id: number) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleSubmit = async () => {
    if (items.length === 0) {
      alert("Please add items to the list first.");
      return;
    }
    
    setLoading(true);
    try {
      for (const item of items) {
        if (!item.store_id || !item.quantity) {
          alert(`Please fill Store and Quantity for item: ${item.model_no}`);
          setLoading(false);
          return;
        }
        
        const res = await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...item,
            customer_name: formData.customer_name,
            sales_person_name: formData.sales_person_name,
            dispatch_date: formData.dispatch_date,
            is_sfd: formData.is_sfd,
            remarks: formData.remarks,
            quantity: Number(item.quantity)
          })
        });
        
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || `Failed to submit item: ${item.model_no}`);
        }
      }
      
      onUpdate();
      fetchAllBookingsForEdit();
      alert("All bookings recorded successfully!");
      setItems([]);
      setFormData({ 
        product_id: '', 
        model_no: '',
        store_id: '', 
        quantity: '', 
        customer_name: '',
        sales_person_name: '',
        booking_date: new Date().toISOString().split('T')[0],
        dispatch_date: '',
        remarks: '',
        is_sfd: false
      });
      setSelectedProduct(null);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <Card className="overflow-visible border-none shadow-2xl rounded-2xl">
        <div className="bg-white p-6 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-xl font-bold text-orange-600 uppercase tracking-tight">NEW BOOKING</h3>
          <button className="text-gray-400 hover:text-gray-600 transition-colors"><X size={20} /></button>
        </div>
        
        <div className="p-8 bg-white space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
            {/* Left Column */}
            <div className="space-y-6">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Model No.</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2.5 bg-[#f1f5f9] border-none rounded-lg outline-none text-sm font-medium focus:ring-2 ring-orange-500/20 transition-all"
                  placeholder="Type Model No..."
                  value={formData.model_no}
                  onChange={e => handleModelChange(e.target.value)}
                />
              </div>

              {/* Matching Products Selection */}
              {matchingProducts.length > 0 && (
                <div className="p-4 bg-orange-50 rounded-xl border border-orange-100 space-y-3">
                  <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest">
                    {matchingProducts.length > 1 ? 'Multiple Variations Found - Please Select:' : 'Product Found - Click to Add:'}
                  </p>
                  <div className="grid grid-cols-1 gap-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                    {matchingProducts.map((p: any) => {
                      const isAdded = items.some(item => item.product_id === p.id.toString());
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => selectProduct(p)}
                          className={`flex items-center gap-4 p-3 bg-white rounded-xl border ${isAdded ? 'border-orange-500 bg-orange-50/30' : 'border-orange-200'} hover:border-orange-500 hover:shadow-md transition-all text-left group`}
                        >
                          <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden border border-gray-100 shrink-0">
                            {p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" /> : <Box size={20} className="text-gray-300" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-black text-gray-900 truncate">{p.model_no}</p>
                            <div className="flex flex-wrap gap-x-3 gap-y-1">
                              <span className="text-[10px] font-bold text-orange-600 uppercase">Col: {p.leather_colour || 'NA'}</span>
                              <span className="text-[10px] font-bold text-emerald-600 uppercase">Cat: {p.product_category || 'NA'}</span>
                              <span className="text-[10px] font-bold text-purple-600 uppercase">Type: {p.leather_type || 'NA'}</span>
                              <span className="text-[10px] font-bold text-orange-600 uppercase">L.Cat: {p.leather_category || 'NA'}</span>
                              <span className="text-[10px] font-bold text-pink-600 uppercase">Item Col: {p.item_colour || 'NA'}</span>
                            </div>
                          </div>
                          {isAdded ? (
                            <div className="flex items-center gap-1 text-orange-600 font-black text-[10px] uppercase">
                              <Check size={14} /> Added
                            </div>
                          ) : (
                            <ChevronRight size={16} className="text-gray-300 group-hover:text-orange-500 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Client Name</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2.5 bg-[#f1f5f9] border-none rounded-lg outline-none text-sm font-medium focus:ring-2 ring-orange-500/20 transition-all"
                  placeholder="Enter Client Name..."
                  value={formData.customer_name}
                  onChange={e => setFormData({ ...formData, customer_name: e.target.value })}
                />
              </div>

              <div className="flex items-center gap-2 mt-4">
                <input 
                  type="checkbox" 
                  id="is_sfd"
                  className="w-4 h-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                  checked={formData.is_sfd}
                  onChange={e => setFormData({ ...formData, is_sfd: e.target.checked })}
                />
                <label htmlFor="is_sfd" className="text-sm font-bold text-gray-700 uppercase tracking-wider cursor-pointer">SFD (Sold From Display)</label>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Dispatch Date</label>
                <input 
                  type="date" 
                  className="w-full px-4 py-2.5 bg-[#f1f5f9] border-none rounded-lg outline-none text-sm font-medium focus:ring-2 ring-orange-500/20 transition-all"
                  value={formData.dispatch_date}
                  onChange={e => setFormData({ ...formData, dispatch_date: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Sales Person Name</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2.5 bg-[#f1f5f9] border-none rounded-lg outline-none text-sm font-medium focus:ring-2 ring-orange-500/20 transition-all"
                  placeholder="Enter Sales Person Name..."
                  value={formData.sales_person_name}
                  onChange={e => setFormData({ ...formData, sales_person_name: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Remarks</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2.5 bg-[#f1f5f9] border-none rounded-lg outline-none text-sm font-medium focus:ring-2 ring-orange-500/20 transition-all"
                  value={formData.remarks}
                  onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Items List */}
          {items.length > 0 && (
            <div className="space-y-4 pt-6 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Selected Items ({items.length})</h4>
                <button 
                  onClick={() => setItems([])}
                  className="text-[10px] font-bold text-red-500 uppercase hover:text-red-600 transition-colors"
                >
                  Clear All
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {items.map((item) => (
                  <div key={item.id} className="flex flex-col md:flex-row gap-6 p-5 bg-[#f8fafc] rounded-2xl border border-gray-100 group transition-all hover:shadow-lg hover:shadow-orange-500/5 hover:border-orange-200">
                    <div className="w-32 h-20 bg-white rounded-xl border border-gray-100 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                      {item.image_url ? (
                        <img 
                          src={item.image_url} 
                          alt="" 
                          className="w-full h-full object-contain cursor-pointer hover:scale-105 transition-transform" 
                          onClick={() => setSelectedImage(item.image_url)}
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <Box size={24} className="text-gray-200" />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h5 className="text-sm font-black text-gray-900 uppercase tracking-tight">{(window as any).formatModelBadge ? (window as any).formatModelBadge(item.model_no) : item.model_no}</h5>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                            <span className="text-xs font-bold text-orange-600 uppercase">{item.leather_colour || 'No Color'}</span>
                            <span className="text-xs font-bold text-gray-400 uppercase">{item.product_category}</span>
                            <span className="text-xs font-bold text-gray-400 uppercase">{item.leather_type}</span>
                          </div>
                        </div>
                        <button 
                          onClick={() => removeItem(item.id)}
                          className="p-1.5 text-gray-300 hover:text-red-500 transition-colors"
                        >
                          <X size={16} />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Store</label>
                          <select 
                            className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg outline-none text-xs font-bold focus:ring-2 ring-orange-500/20 transition-all appearance-none"
                            value={item.store_id}
                            onChange={e => updateItem(item.id, 'store_id', e.target.value)}
                          >
                            <option value="">Select Store</option>
                            {STORES.filter(s => {
                              if (s === 'BOOKING') return false;
                              const stock = inventory.find((inv: any) => inv.product_id.toString() === item.product_id.toString() && inv.store_id === s);
                              return stock && stock.quantity > 0;
                            }).map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Quantity</label>
                          <input 
                            type="number" 
                            className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg outline-none text-xs font-bold focus:ring-2 ring-orange-500/20 transition-all"
                            value={item.quantity}
                            onChange={e => updateItem(item.id, 'quantity', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-6 border-t border-gray-100 flex justify-end">
            <button 
              onClick={handleSubmit}
              disabled={loading || items.length === 0}
              className={`px-10 py-4 bg-orange-600 text-white rounded-xl font-black hover:bg-orange-700 transition-all shadow-xl shadow-orange-100 uppercase text-xs tracking-[0.2em] flex items-center gap-3 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Check size={18} />
                  Submit All Bookings
                </>
              )}
            </button>
          </div>
        </div>
      </Card>

      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />

      {/* Edit Dispatch Date Section */}
      <Card className="border-none shadow-2xl rounded-2xl overflow-hidden mt-8">
        <div className="bg-gradient-to-r from-blue-700 to-blue-600 px-8 py-5 flex justify-between items-center text-white">
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider flex items-center gap-2">
              <Calendar size={20} /> Edit Booking Dispatch Date
            </h3>
            <p className="text-[10px] uppercase font-bold text-blue-200 mt-1">
              Search and update dispatch dates for any booking (Regular or Manesar Inbound)
            </p>
          </div>
          <button 
            type="button"
            onClick={fetchAllBookingsForEdit} 
            className="p-2 hover:bg-white/10 rounded-full transition-all text-white cursor-pointer"
            title="Refresh Bookings"
          >
            <RefreshCw size={18} className={loadingBookings ? 'animate-spin' : ''} />
          </button>
        </div>

        <div className="p-8 bg-white space-y-6">
          {/* Search Input */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search size={18} />
            </div>
            <input
              type="text"
              placeholder="Search Model No, Sales Person Name, or Client Name..."
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm font-semibold focus:ring-2 ring-blue-500/20 transition-all text-slate-800"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Table / Results */}
          <div className="overflow-x-auto rounded-xl border border-slate-100">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-[#f8fafc] text-left border-b border-slate-100">
                  <th className="px-5 py-3.5 text-xs font-black text-slate-500 uppercase tracking-wider">Sr. No</th>
                  <th className="px-5 py-3.5 text-xs font-black text-slate-500 uppercase tracking-wider">Product Info</th>
                  <th className="px-5 py-3.5 text-xs font-black text-slate-500 uppercase tracking-wider">Client & Sales</th>
                  <th className="px-5 py-3.5 text-xs font-black text-slate-500 uppercase tracking-wider text-center">Qty</th>
                  <th className="px-5 py-3.5 text-xs font-black text-slate-500 uppercase tracking-wider text-center">Status</th>
                  <th className="px-5 py-3.5 text-xs font-black text-slate-500 uppercase tracking-wider">Booking Date</th>
                  <th className="px-5 py-3.5 text-xs font-black text-slate-500 uppercase tracking-wider text-right">Dispatch Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loadingBookings ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 italic">
                      Loading bookings...
                    </td>
                  </tr>
                ) : allBookings.filter((b: any) => {
                  const query = searchQuery.toLowerCase().trim();
                  if (!query) return true;
                  return (
                    (b.model_no || '').toLowerCase().includes(query) ||
                    (b.sales_person_name || '').toLowerCase().includes(query) ||
                    (b.customer_name || '').toLowerCase().includes(query)
                  );
                }).length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400 italic">
                      No matching bookings found.
                    </td>
                  </tr>
                ) : (
                  allBookings.filter((b: any) => {
                    const query = searchQuery.toLowerCase().trim();
                    if (!query) return true;
                    return (
                      (b.model_no || '').toLowerCase().includes(query) ||
                      (b.sales_person_name || '').toLowerCase().includes(query) ||
                      (b.customer_name || '').toLowerCase().includes(query)
                    );
                  }).map((b: any, index: number) => {
                    const bDate = b.booking_date ? new Date(b.booking_date).toLocaleDateString('en-IN') : 'N/A';
                    const isEditing = editingBookingId === b.id;

                    return (
                      <tr key={b.id} className="hover:bg-[#f8fafc] transition-all">
                        <td className="px-5 py-4 font-black text-slate-400">{index + 1}</td>
                        <td className="px-5 py-4">
                          <div className="flex gap-3 items-center">
                            <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                              {b.image_url ? (
                                <img src={b.image_url} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                              ) : (
                                <Box size={20} className="text-slate-300" />
                              )}
                            </div>
                            <div>
                              <div className="text-sm font-black text-slate-900 uppercase">
                                {(window as any).formatModelBadge ? (window as any).formatModelBadge(b.model_no) : b.model_no}
                              </div>
                              <div className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">
                                {b.product_category || 'N/A'} • {b.leather_colour || 'N/A'}
                              </div>
                              {b.is_mnsr_inbound === 1 && (
                                <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-[8px] font-black text-amber-700 uppercase">
                                  Manesar Inbound
                                </span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="text-xs font-black text-slate-800">
                            {b.customer_name || 'N/A'}
                          </div>
                          <div className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">
                            Sls: {b.sales_person_name || 'N/A'}
                          </div>
                          <div className="text-[9px] text-blue-600 font-bold uppercase mt-0.5">
                            Store: {b.store_name || b.store_id || 'N/A'}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-center text-xs font-black text-slate-800">
                          {b.quantity}
                        </td>
                        <td className="px-5 py-4 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${b.status === 'COMPLETED' ? 'bg-green-100 text-green-700' : b.status === 'CANCELLED' ? 'bg-slate-100 text-slate-600' : 'bg-red-50 text-red-600'}`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-xs font-bold text-slate-500">
                          {bDate}
                        </td>
                        <td className="px-5 py-4 text-right">
                          {isEditing ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <input
                                type="date"
                                className="px-2 py-1.5 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold text-slate-800 focus:ring-1 ring-blue-500 outline-none"
                                value={newDispatchDate}
                                onChange={e => setNewDispatchDate(e.target.value)}
                              />
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    const res = await fetch(`/api/bookings/${b.id}/manual-dispatch`, {
                                      method: 'PUT',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify({ dispatch_date: newDispatchDate || null })
                                    });
                                    if (res.ok) {
                                      alert("Dispatch date updated successfully!");
                                      setEditingBookingId(null);
                                      fetchAllBookingsForEdit();
                                      if (onUpdate) onUpdate();
                                    } else {
                                      const err = await res.json();
                                      alert(err.error || "Failed to update date");
                                    }
                                  } catch (e: any) {
                                    alert("Error: " + e.message);
                                  }
                                }}
                                className="px-2.5 py-1.5 bg-green-600 hover:bg-green-700 text-white font-black text-[10px] uppercase rounded-lg shadow-sm cursor-pointer"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingBookingId(null)}
                                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-[10px] uppercase rounded-lg border border-slate-200 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-end gap-3">
                              <span className="text-xs font-black text-slate-800">
                                {b.dispatch_date ? new Date(b.dispatch_date).toLocaleDateString('en-IN') : 'N/A'}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingBookingId(b.id);
                                  setNewDispatchDate(b.dispatch_date ? b.dispatch_date.split('T')[0] : '');
                                }}
                                className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-all cursor-pointer"
                                title="Edit Dispatch Date"
                              >
                                <Edit2 size={13} />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </Card>
    </div>
  );
}

function BookingReport({ stores, onUpdate }: any) {
  const [bookings, setBookings] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBranchSelector, setShowBranchSelector] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showChart, setShowChart] = useState(false);
  const [editingBooking, setEditingBooking] = useState<any>(null);
  const [editFormData, setEditFormData] = useState<any>({});
  const [deletingBookingId, setDeletingBookingId] = useState<number | null>(null);

  const handleEdit = (booking: any) => {
    setEditingBooking(booking);
    setEditFormData({
      quantity: booking.quantity,
      customer_name: booking.customer_name,
      sales_person_name: booking.sales_person_name,
      dispatch_date: booking.dispatch_date ? booking.dispatch_date.split('T')[0] : '',
      remarks: booking.remarks
    });
  };

  const handleUpdateBooking = async () => {
    try {
      const res = await fetch(`/api/bookings/${editingBooking.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData)
      });
      if (res.ok) {
        fetchBookings();
        if (onUpdate) onUpdate();
        setEditingBooking(null);
        alert("Booking updated successfully");
      } else {
        const err = await res.json();
        throw new Error(err.error || "Failed to update booking");
      }
    } catch (error: any) {
      alert(error.message);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await fetch('/api/bookings');
      const data = await res.json();
      setBookings(data);
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredBookings = bookings.filter(b => {
    const matchesModel = b.model_no.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClient = b.customer_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBranch = selectedBranches.length === 0 ? true : selectedBranches.includes(b.store_name);
    return (matchesModel || matchesClient) && matchesBranch;
  });

  const toggleBranch = (id: string) => {
    if (selectedBranches.includes(id)) {
      setSelectedBranches(selectedBranches.filter(b => b !== id));
    } else {
      setSelectedBranches([...selectedBranches, id]);
    }
  };

  const chartData = filteredBookings.slice(0, 20).map(b => ({
    name: b.model_no,
    qty: b.quantity
  }));

  const handleExportPDF = async () => {
    const doc = new jsPDF('l', 'mm', 'a4');
    doc.setFontSize(18);
    doc.text('KUKA HOME - BOOKING REPORT', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

    const tableData = await Promise.all(filteredBookings.map(async (item: any) => {
      let base64 = '';
      if (item.image_url) {
        try {
          base64 = await getBase64ImageFromURL(item.image_url);
        } catch (e) {
          console.error('Failed to load image for PDF:', e);
        }
      }

      const row = [
        '', // Placeholder for image
        item.model_no,
        item.product_category,
        item.leather_category,
        item.leather_type,
        item.leather_colour,
        item.item_colour,
        item.customer_name,
        item.sales_person_name || '',
        item.store_id,
        item.quantity,
        new Date(item.booking_date).toLocaleDateString(),
        item.dispatch_date ? new Date(item.dispatch_date).toLocaleDateString() : '',
        item.status,
        item.remarks || ''
      ];
      return { row, base64 };
    }));

    autoTable(doc, {
      startY: 35,
      head: [[
        'Image', 'Model No.', 'Prod Cat', 'Lth Cat', 'Lth Type', 'Lth Col', 'Item Col',
        'Customer', 'Sales Person', 'Branch', 'Qty', 'Booking Date', 'Dispatch Date', 'Status', 'Remarks'
      ]],
      body: tableData.map(d => d.row),
      didDrawCell: (data) => {
        if (data.section === 'body' && data.column.index === 0) {
          const base64 = tableData[data.row.index].base64;
          if (base64) {
            doc.addImage(base64, 'PNG', data.cell.x + 2, data.cell.y + 2, 16, 12);
          }
        }
      },
      styles: { fontSize: 7, cellPadding: 1.5, valign: 'middle' },
      columnStyles: { 0: { cellWidth: 18 } },
      headStyles: { fillColor: [249, 115, 22] }
    });

    doc.save('KUKA_Booking_Report.pdf');
  };

  const handleExportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Booking Report');

    const headers = [
      'Image', 'Model No.', 'Product Category', 'Leather Category', 'Leather Type', 'Leather Colour', 'Item Colour',
      'Customer', 'Sales Person', 'Branch', 'Quantity', 'Booking Date', 'Dispatch Date', 'Status', 'Remarks'
    ];
    worksheet.addRow(headers);

    for (let i = 0; i < filteredBookings.length; i++) {
      const item: any = filteredBookings[i];
      const rowData = [
        '', // Image placeholder
        item.model_no,
        item.product_category,
        item.leather_category,
        item.leather_type,
        item.leather_colour,
        item.item_colour,
        item.customer_name,
        item.sales_person_name || '',
        item.store_id,
        item.quantity,
        new Date(item.booking_date).toLocaleDateString(),
        item.dispatch_date ? new Date(item.dispatch_date).toLocaleDateString() : '',
        item.status,
        item.remarks || ''
      ];
      const row = worksheet.addRow(rowData);
      row.height = 60;

      if (item.image_url) {
        try {
          const base64 = await getBase64ImageFromURL(item.image_url);
          const imageId = workbook.addImage({
            base64: base64,
            extension: 'png',
          });
          worksheet.addImage(imageId, {
            tl: { col: 0, row: i + 1 },
            ext: { width: 80, height: 60 }
          });
        } catch (e) {
          console.error('Excel image error:', e);
        }
      }
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'KUKA_Booking_Report.xlsx';
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  const handleDelete = async (id: number) => {
    setDeletingBookingId(id);
  };

  const confirmDelete = async () => {
    if (!deletingBookingId) return;
    try {
      const res = await fetch(`/api/bookings/${deletingBookingId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchBookings();
        if (onUpdate) onUpdate();
        setDeletingBookingId(null);
      } else {
        const err = await res.json();
        throw new Error(err.error || "Failed to delete booking");
      }
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold text-orange-600 uppercase">BOOKING REPORT</h2>
          <button 
            onClick={() => setShowChart(!showChart)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${showChart ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            <BarChart3 size={16} />
            {showChart ? 'Hide Analysis Chart' : 'Show Analysis Chart'}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded text-sm font-medium hover:bg-red-700 transition-colors shadow-sm"
          >
            <FileText size={16} />
            Export to PDF
          </button>
          <button 
            onClick={handleExportExcel}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded text-sm font-medium hover:bg-green-700 transition-colors shadow-sm"
          >
            <FileText size={16} />
            Export to Excel
          </button>
        </div>
      </div>

      <Card className="p-4 bg-[#f8fafc] border-none shadow-sm relative z-25">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 w-full relative z-[25]">
            <button 
              onClick={() => setShowBranchSelector(!showBranchSelector)}
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded outline-none text-left flex items-center justify-between text-gray-600 font-medium"
            >
              <span className="truncate">
                {selectedBranches.length === 0 ? '× Branch - All' : `${selectedBranches.length} Branches Selected`}
              </span>
              <ChevronRight size={16} className={`transition-transform flex-shrink-0 ${showBranchSelector ? 'rotate-90' : ''}`} />
            </button>
            
            {showBranchSelector && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-50 p-2 max-h-64 overflow-y-auto">
                <div className="grid grid-cols-2 gap-1">
                  <button 
                    onClick={() => setSelectedBranches([])}
                    className="col-span-2 text-left px-3 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded"
                  >
                    Select All
                  </button>
                  {STORES.map(s => (
                    <label key={s} className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 rounded cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={selectedBranches.includes(s)}
                        onChange={() => toggleBranch(s)}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-xs font-medium text-gray-700">{s}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex-1 w-full">
            <input 
              type="text" 
              placeholder="Search Model or Client..." 
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded outline-none font-medium"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="px-8 py-2 bg-[#2b6cb0] text-white rounded font-bold hover:bg-blue-800 transition-all shadow-sm">Search</button>
        </div>
      </Card>

      {/* Full Screen Chart */}
      {showChart && (
        <Card className="p-6 border-t-4 border-t-orange-600 shadow-lg">
          <h3 className="text-lg font-bold text-orange-600 uppercase mb-6 border-b pb-2">Booking Analysis Chart</h3>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={10} angle={-45} textAnchor="end" height={80} stroke="#64748b" />
                <YAxis fontSize={10} stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="qty" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'][index % 5]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <Card className="overflow-hidden border-none shadow-sm rounded-xl">
        <div className="overflow-x-auto max-h-[calc(100vh-300px)] overflow-y-auto custom-scrollbar">
          <table className="w-full text-sm border-collapse">
            <thead className="sticky top-0 z-20 shadow-sm">
              <tr className="bg-[#f1f5f9] text-left">
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">#</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Product Image</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Model No.</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Product Category</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Leather Category</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Leather Type</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Colour Code</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Item Colour</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Store</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase text-center bg-[#f1f5f9] z-20">Booked</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase text-center bg-[#f1f5f9] z-20">Sold</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase text-center bg-[#f1f5f9] z-20">Cancl</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase text-center bg-[#f1f5f9] z-20">Pend</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase text-center bg-[#f1f5f9] z-20">Date</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase text-center bg-[#f1f5f9] z-20">Dispatch Date</th>
                <th className="sticky top-0 px-4 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Client Name</th>
                <th className="sticky top-0 px-4 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Sls Name</th>
                <th className="sticky top-0 px-4 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Status</th>
                <th className="sticky top-0 px-4 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Remarks</th>
                <th className="sticky top-0 px-4 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={19} className="py-8 text-center text-gray-400 italic">Loading bookings...</td></tr>
              ) : filteredBookings.length === 0 ? (
                <tr><td colSpan={19} className="py-8 text-center text-gray-400 italic">No bookings found</td></tr>
              ) : (
                filteredBookings.map((booking, index) => (
                  <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-3 py-4 text-sm font-bold text-gray-900">{index + 1}</td>
                    <td className="px-3 py-4">
                      {booking.image_url ? (
                        <img 
                          src={booking.image_url} 
                          alt={booking.model_no} 
                          className="w-32 h-20 rounded-lg object-contain shadow-md border border-gray-200 cursor-pointer hover:scale-105 transition-transform" 
                          onClick={() => setSelectedImage(booking.image_url)}
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-32 h-20 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 border border-gray-100">
                          <Box size={24} />
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-4 text-sm font-black text-gray-900">{(window as any).formatModelBadge ? (window as any).formatModelBadge(booking.model_no) : booking.model_no}</td>
                    <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{booking.product_category}</td>
                    <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{booking.leather_category}</td>
                    <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{booking.leather_type}</td>
                    <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{booking.leather_colour}</td>
                    <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{booking.item_colour}</td>
                    <td className="px-3 py-4 text-blue-600 text-sm font-black uppercase">{booking.store_id}</td>
                    <td className="px-3 py-4 text-center text-sm font-black text-gray-900 bg-blue-50">{booking.original_quantity || booking.quantity}</td>
                    <td className="px-3 py-4 text-center text-sm font-black text-green-600 bg-green-50">{booking.sold_quantity || 0}</td>
                    <td className="px-3 py-4 text-center text-sm font-black text-red-600 bg-red-50">{booking.cancelled_quantity || 0}</td>
                    <td className="px-3 py-4 text-center text-sm font-black text-orange-600 bg-orange-50">{booking.quantity}</td>
                    <td className="px-3 py-4 text-center text-xs font-bold text-gray-500">
                      {new Date(booking.booking_date).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-3 py-4 text-center text-xs font-bold text-gray-500">
                      {booking.dispatch_date ? new Date(booking.dispatch_date).toLocaleDateString('en-IN') : 'NA'}
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-gray-900 truncate max-w-[150px]">{booking.customer_name || 'NA'}</td>
                    <td className="px-4 py-3 text-sm font-bold text-gray-900 truncate max-w-[120px]">{booking.sales_person_name || 'NA'}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        booking.status === 'PENDING' ? 'bg-orange-100 text-orange-600' :
                        booking.status === 'COMPLETED' ? 'bg-green-100 text-green-600' :
                        'bg-red-100 text-red-600'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-bold text-gray-600 italic">{booking.remarks || 'NA'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleEdit(booking)}
                          className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => handleDelete(booking.id)}
                          className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-all shadow-sm"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Edit Booking Modal */}
      {editingBooking && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <Card className="w-full max-w-md p-6 bg-white rounded-2xl shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900 uppercase">Edit Booking</h3>
              <button onClick={() => setEditingBooking(null)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Quantity</label>
                <input 
                  type="number" 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 ring-blue-500/20 font-bold"
                  value={editFormData.quantity}
                  onChange={e => setEditFormData({ ...editFormData, quantity: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Client Name</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 ring-blue-500/20 font-bold"
                  value={editFormData.customer_name}
                  onChange={e => setEditFormData({ ...editFormData, customer_name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Sales Person</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 ring-blue-500/20 font-bold"
                  value={editFormData.sales_person_name}
                  onChange={e => setEditFormData({ ...editFormData, sales_person_name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Dispatch Date</label>
                <input 
                  type="date" 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 ring-blue-500/20 font-bold"
                  value={editFormData.dispatch_date}
                  onChange={e => setEditFormData({ ...editFormData, dispatch_date: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Remarks</label>
                <textarea 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 ring-blue-500/20 font-bold min-h-[80px]"
                  value={editFormData.remarks}
                  onChange={e => setEditFormData({ ...editFormData, remarks: e.target.value })}
                />
              </div>
              <button 
                onClick={handleUpdateBooking}
                className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg"
              >
                Update Booking
              </button>
            </div>
          </Card>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingBookingId && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <Card className="w-full max-w-sm p-6 bg-white rounded-2xl shadow-2xl text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={32} />
            </div>
            <h3 className="text-lg font-black text-gray-900 uppercase mb-2">Confirm Delete</h3>
            <p className="text-sm text-gray-500 mb-6">Are you sure you want to delete this booking? This action cannot be undone and will revert inventory.</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeletingBookingId(null)}
                className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-red-700 transition-all shadow-lg shadow-red-100"
              >
                Delete
              </button>
            </div>
          </Card>
        </div>
      )}

      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
}

function ReportsManager({ stores, onUpdate }: any) {
  const [sales, setSales] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBranchSelector, setShowBranchSelector] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showChart, setShowChart] = useState(false);
  const [editingSale, setEditingSale] = useState<any>(null);
  const [editFormData, setEditFormData] = useState<any>({});
  const [deletingSaleId, setDeletingSaleId] = useState<number | null>(null);

  const handleEdit = (sale: any) => {
    setEditingSale(sale);
    setEditFormData({
      quantity: sale.quantity,
      sale_price: sale.sale_price,
      customer_name: sale.customer_name,
      sales_person_name: sale.sales_person_name,
      sale_date: sale.sale_date ? sale.sale_date.split('T')[0] : '',
      remarks: sale.remarks
    });
  };

  const handleUpdateSale = async () => {
    try {
      const res = await fetch(`/api/sales/${editingSale.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData)
      });
      if (res.ok) {
        fetchSales();
        if (onUpdate) onUpdate();
        setEditingSale(null);
        alert("Sale record updated successfully");
      } else {
        const err = await res.json();
        throw new Error(err.error || "Failed to update sale record");
      }
    } catch (error: any) {
      alert(error.message);
    }
  };

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      const res = await fetch('/api/sales');
      const data = await res.json();
      setSales(data);
    } catch (error) {
      console.error("Failed to fetch sales:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSales = sales.filter(s => {
    const matchesModel = s.model_no.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBranch = selectedBranches.length === 0 ? true : selectedBranches.includes(s.store_id);
    return matchesModel && matchesBranch;
  });

  const toggleBranch = (id: string) => {
    if (selectedBranches.includes(id)) {
      setSelectedBranches(selectedBranches.filter(b => b !== id));
    } else {
      setSelectedBranches([...selectedBranches, id]);
    }
  };

  const chartData = filteredSales.slice(0, 20).map(s => ({
    name: s.model_no,
    qty: s.quantity
  }));

  const handleExportPDF = async () => {
    const doc = new jsPDF('l', 'mm', 'a4');
    doc.setFontSize(18);
    doc.text('KUKA HOME - SALE REPORT', 14, 22);
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

    const tableData = await Promise.all(filteredSales.map(async (item: any) => {
      let base64 = '';
      if (item.image_url) {
        try {
          base64 = await getBase64ImageFromURL(item.image_url);
        } catch (e) {
          console.error('Failed to load image for PDF:', e);
        }
      }

      const row = [
        '', // Placeholder for image
        item.model_no,
        item.product_category,
        item.leather_category,
        item.leather_type,
        item.leather_colour,
        item.item_colour,
        item.customer_name,
        item.store_id,
        item.quantity,
        new Date(item.sale_date).toLocaleDateString(),
        item.remarks || ''
      ];
      return { row, base64 };
    }));

    autoTable(doc, {
      startY: 35,
      head: [[
        'Image', 'Model No.', 'Prod Cat', 'Lth Cat', 'Lth Type', 'Lth Col', 'Item Col',
        'Customer', 'Branch', 'Qty', 'Date', 'Remarks'
      ]],
      body: tableData.map(d => d.row),
      didDrawCell: (data) => {
        if (data.section === 'body' && data.column.index === 0) {
          const base64 = tableData[data.row.index].base64;
          if (base64) {
            doc.addImage(base64, 'PNG', data.cell.x + 2, data.cell.y + 2, 16, 12);
          }
        }
      },
      styles: { fontSize: 8, cellPadding: 2, valign: 'middle' },
      columnStyles: { 0: { cellWidth: 20 } },
      headStyles: { fillColor: [37, 99, 235] }
    });

    doc.save('KUKA_Sale_Report.pdf');
  };

  const handleExportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Sale Report');

    const headers = [
      'Image', 'Model No.', 'Product Category', 'Leather Category', 'Leather Type', 'Leather Colour', 'Item Colour',
      'Customer', 'Sales Person', 'Branch', 'Quantity', 'Date', 'Remarks'
    ];
    worksheet.addRow(headers);

    for (let i = 0; i < filteredSales.length; i++) {
      const item: any = filteredSales[i];
      const rowData = [
        '', // Image placeholder
        item.model_no,
        item.product_category,
        item.leather_category,
        item.leather_type,
        item.leather_colour,
        item.item_colour,
        item.customer_name,
        item.sales_person_name || '',
        item.store_id,
        item.quantity,
        new Date(item.sale_date).toLocaleDateString(),
        item.remarks || ''
      ];
      const row = worksheet.addRow(rowData);
      row.height = 60;

      if (item.image_url) {
        try {
          const base64 = await getBase64ImageFromURL(item.image_url);
          const imageId = workbook.addImage({
            base64: base64,
            extension: 'png',
          });
          worksheet.addImage(imageId, {
            tl: { col: 0, row: i + 1 },
            ext: { width: 80, height: 60 }
          });
        } catch (e) {
          console.error('Excel image error:', e);
        }
      }
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'KUKA_Sale_Report.xlsx';
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  const handleDelete = async (id: number) => {
    setDeletingSaleId(id);
  };

  const confirmDelete = async () => {
    if (!deletingSaleId) return;
    try {
      const res = await fetch(`/api/sales/${deletingSaleId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchSales();
        if (onUpdate) onUpdate();
        setDeletingSaleId(null);
      } else {
        const err = await res.json();
        throw new Error(err.error || "Failed to delete sale record");
      }
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold text-blue-600 uppercase">SALE REPORT</h2>
          <button 
            onClick={() => setShowChart(!showChart)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${showChart ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            <BarChart3 size={16} />
            {showChart ? 'Hide Analysis Chart' : 'Show Analysis Chart'}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded text-sm font-medium hover:bg-red-700 transition-colors shadow-sm"
          >
            <FileText size={16} />
            Export to PDF
          </button>
          <button 
            onClick={handleExportExcel}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded text-sm font-medium hover:bg-green-700 transition-colors shadow-sm"
          >
            <FileText size={16} />
            Export to Excel
          </button>
        </div>
      </div>

      <Card className="p-4 bg-[#f8fafc] border-none shadow-sm relative z-25">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 w-full relative z-[25]">
            <button 
              onClick={() => setShowBranchSelector(!showBranchSelector)}
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded outline-none text-left flex items-center justify-between text-gray-600 font-medium"
            >
              <span className="truncate">
                {selectedBranches.length === 0 ? '× Branch - All' : `${selectedBranches.length} Branches Selected`}
              </span>
              <ChevronRight size={16} className={`transition-transform flex-shrink-0 ${showBranchSelector ? 'rotate-90' : ''}`} />
            </button>
            
            {showBranchSelector && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-50 p-2 max-h-64 overflow-y-auto">
                <div className="grid grid-cols-2 gap-1">
                  <button 
                    onClick={() => setSelectedBranches([])}
                    className="col-span-2 text-left px-3 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded"
                  >
                    Select All
                  </button>
                  {STORES.map(s => (
                    <label key={s} className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 rounded cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={selectedBranches.includes(s)}
                        onChange={() => toggleBranch(s)}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-xs font-medium text-gray-700">{s}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex-1 w-full">
            <input 
              type="text" 
              placeholder="Search Model..." 
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded outline-none font-medium"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="px-8 py-2 bg-[#2b6cb0] text-white rounded font-bold hover:bg-blue-800 transition-all shadow-sm">Search</button>
        </div>
      </Card>

      {/* Full Screen Chart */}
      {showChart && (
        <Card className="p-6 border-t-4 border-t-blue-600 shadow-lg">
          <h3 className="text-lg font-bold text-blue-600 uppercase mb-6 border-b pb-2">Sale Analysis Chart</h3>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={10} angle={-45} textAnchor="end" height={80} stroke="#64748b" />
                <YAxis fontSize={10} stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="qty" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'][index % 5]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <Card className="overflow-hidden border-none shadow-sm rounded-xl">
        <div className="overflow-x-auto max-h-[calc(100vh-300px)] overflow-y-auto custom-scrollbar">
          <table className="w-full text-sm border-collapse">
            <thead className="sticky top-0 z-20 shadow-sm">
              <tr className="bg-[#f1f5f9] text-left">
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">#</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Product Image</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Model No.</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Product Category</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Leather Category</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Leather Type</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Colour Code</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Item Colour</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Store</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase text-center bg-[#f1f5f9] z-20">QTY</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase text-center bg-[#f1f5f9] z-20">Date</th>
                <th className="sticky top-0 px-4 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Client Name</th>
                <th className="sticky top-0 px-4 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Sls Name</th>
                <th className="sticky top-0 px-4 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Remarks</th>
                <th className="sticky top-0 px-4 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={15} className="py-8 text-center text-gray-400 italic">Loading sales...</td></tr>
              ) : filteredSales.length === 0 ? (
                <tr><td colSpan={15} className="py-8 text-center text-gray-400 italic">No sales found</td></tr>
              ) : (
                filteredSales.map((sale, index) => (
                  <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-3 py-4 text-sm font-bold text-gray-900">{index + 1}</td>
                    <td className="px-3 py-4">
                      {sale.image_url ? (
                        <img 
                          src={sale.image_url} 
                          alt={sale.model_no} 
                          className="w-32 h-20 rounded-lg object-contain shadow-md border border-gray-200 cursor-pointer hover:scale-105 transition-transform" 
                          onClick={() => setSelectedImage(sale.image_url)}
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-32 h-20 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 border border-gray-100">
                          <Box size={24} />
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-4 text-sm font-black text-gray-900">{(window as any).formatModelBadge ? (window as any).formatModelBadge(sale.model_no) : sale.model_no}</td>
                    <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{sale.product_category}</td>
                    <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{sale.leather_category}</td>
                    <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{sale.leather_type}</td>
                    <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{sale.leather_colour}</td>
                    <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{sale.item_colour}</td>
                    <td className="px-3 py-4 text-blue-600 text-sm font-black uppercase">{sale.store_id}</td>
                    <td className="px-3 py-4 text-center text-sm font-black text-gray-900 bg-gray-50">{sale.quantity}</td>
                    <td className="px-3 py-4 text-center text-xs font-bold text-gray-500">
                      {new Date(sale.sale_date).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-gray-900">{sale.customer_name || 'NA'}</td>
                    <td className="px-4 py-3 text-sm font-bold text-gray-900">{sale.sales_person_name || 'NA'}</td>
                    <td className="px-4 py-3 text-xs font-bold text-gray-600 italic">{sale.remarks || 'NA'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => handleEdit(sale)}
                          className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => handleDelete(sale.id)}
                          className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-all shadow-sm"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Edit Sale Modal */}
      {editingSale && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <Card className="w-full max-w-md p-6 bg-white rounded-2xl shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900 uppercase">Edit Sale Record</h3>
              <button onClick={() => setEditingSale(null)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Quantity</label>
                <input 
                  type="number" 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 ring-red-500/20 font-bold"
                  value={editFormData.quantity}
                  onChange={e => setEditFormData({ ...editFormData, quantity: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Sale Price</label>
                <input 
                  type="number" 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 ring-red-500/20 font-bold"
                  value={editFormData.sale_price}
                  onChange={e => setEditFormData({ ...editFormData, sale_price: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Client Name</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 ring-red-500/20 font-bold"
                  value={editFormData.customer_name}
                  onChange={e => setEditFormData({ ...editFormData, customer_name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Sales Person</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 ring-red-500/20 font-bold"
                  value={editFormData.sales_person_name}
                  onChange={e => setEditFormData({ ...editFormData, sales_person_name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Sale Date</label>
                <input 
                  type="date" 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 ring-red-500/20 font-bold"
                  value={editFormData.sale_date}
                  onChange={e => setEditFormData({ ...editFormData, sale_date: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Remarks</label>
                <textarea 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 ring-red-500/20 font-bold min-h-[80px]"
                  value={editFormData.remarks}
                  onChange={e => setEditFormData({ ...editFormData, remarks: e.target.value })}
                />
              </div>
              <button 
                onClick={handleUpdateSale}
                className="w-full py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg"
              >
                Update Sale Record
              </button>
            </div>
          </Card>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingSaleId && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <Card className="w-full max-w-sm p-6 bg-white rounded-2xl shadow-2xl text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={32} />
            </div>
            <h3 className="text-lg font-black text-gray-900 uppercase mb-2">Confirm Delete</h3>
            <p className="text-sm text-gray-500 mb-6">Are you sure you want to delete this sale record? This action cannot be undone and will revert inventory.</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeletingSaleId(null)}
                className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-red-700 transition-all shadow-lg shadow-red-100"
              >
                Delete
              </button>
            </div>
          </Card>
        </div>
      )}

      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
}

function SFDRemarksInput({ id, initialValue, onUpdate }: { id: number, initialValue: string, onUpdate: () => void }) {
  const [value, setValue] = useState(initialValue || '');

  useEffect(() => {
    setValue(initialValue || '');
  }, [initialValue]);

  const handleBlur = async () => {
    if (value === initialValue) return;
    try {
      const res = await fetch(`/api/bookings/${id}/sfd-remarks`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sfd_remarks: value })
      });
      if (res.ok) {
        onUpdate();
      }
    } catch (error) {
      console.error("Failed to update remarks:", error);
    }
  };

  const upperValue = value.trim().toUpperCase();
  const isDisplay = upperValue === 'IN DISPLAY' || upperValue.includes('IN DISPLAY');
  const isPending = upperValue === 'PENDING' || upperValue.includes('PENDING');

  let sfdStyleClass = "w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 p-2 focus:border-sky-500 rounded-lg outline-none text-sm font-semibold text-slate-800 text-center uppercase tracking-tight";
  if (isDisplay) {
    sfdStyleClass = "w-full font-black text-center text-sm uppercase px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-700 border border-emerald-300 shadow-sm outline-none tracking-tight";
  } else if (isPending) {
    sfdStyleClass = "w-full font-black text-center text-sm uppercase px-3 py-1.5 rounded-lg bg-rose-100 text-rose-700 border border-rose-350 shadow-sm outline-none tracking-tight";
  }

  return (
    <input 
      type="text" 
      className={sfdStyleClass}
      placeholder="ADD REMARKS..."
      value={value}
      onChange={e => setValue(e.target.value)}
      onBlur={handleBlur}
    />
  );
}

function InternalTransferManager({ products, stores, onUpdate, inventory }: any) {
  const [transferItems, setTransferItems] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    from_store_id: '',
    to_store_id: '',
    is_gmat: false
  });
  const [loading, setLoading] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const mapStoreId = (id: string) => {
    if (id === 'AMB M12') return '7/26';
    if (id === 'M1112') return 'MNSR GD';
    return id;
  };

  const getProductStores = (productId: any) => {
    if (!inventory) return [];
    const prodInventory = inventory.filter((item: any) => String(item.product_id) === String(productId));
    const storeQuantities: { [storeId: string]: number } = {};
    
    prodInventory.forEach((item: any) => {
      const mapped = mapStoreId(item.store_id);
      storeQuantities[mapped] = (storeQuantities[mapped] || 0) + item.quantity;
    });

    return STORES.map(s => ({
      id: s,
      quantity: storeQuantities[s] || 0
    })).filter(s => s.quantity > 0);
  };

  const filteredProducts = products.filter((p: any) => 
    p.model_no.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.product_category.toLowerCase().includes(productSearch.toLowerCase())
  ).slice(0, 50);

  const toggleProduct = (id: number) => {
    setSelectedProductIds(prev => 
      prev.includes(id) ? prev.filter(pid => pid !== id) : [...prev, id]
    );
  };

  const addSelectedItems = () => {
    if (selectedProductIds.length === 0) {
      alert("Please select at least one product");
      return;
    }

    const newItems = selectedProductIds.map(pid => {
      const p = products.find((prod: any) => prod.id === pid);
      const rdp = parseFloat(p?.rdp || '0');
      
      const prodStores = getProductStores(pid);
      const preselectedFromStore = prodStores.length > 0 ? prodStores[0].id : '';

      return {
        product_id: pid.toString(),
        from_store_id: preselectedFromStore,
        to_store_id: '',
        quantity: 1,
        is_gmat: formData.is_gmat,
        product_name: p?.model_no,
        image_url: p?.image_url,
        rdp: rdp,
        amount: rdp,
        id: Date.now() + Math.random(),
        product_category: p?.product_category,
        leather_category: p?.leather_category,
        leather_type: p?.leather_type,
        leather_colour: p?.leather_colour,
        item_colour: p?.item_colour
      };
    });

    setTransferItems([...transferItems, ...newItems]);
    setSelectedProductIds([]);
    setProductSearch('');
  };

  const removeTransferItem = (id: number) => {
    setTransferItems(transferItems.filter(item => item.id !== id));
  };

  const cloneTransferItem = (item: any) => {
    const newItem = { 
      ...item, 
      id: Date.now() + Math.random(),
      quantity: 1
    };
    setTransferItems([...transferItems, newItem]);
  };

  const updateTransferItem = (id: number, field: string, value: any) => {
    setTransferItems(prev => prev.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'quantity') {
          updated.amount = updated.rdp * (parseInt(value) || 0);
        }
        return updated;
      }
      return item;
    }));
  };

  const handleSubmit = async () => {
    if (transferItems.length === 0) return;
    
    for (const item of transferItems) {
      if (!item.from_store_id) {
        alert(`Please select From Store for item: ${item.product_name}`);
        return;
      }
      if (!item.to_store_id) {
        alert(`Please select To Store for item: ${item.product_name}`);
        return;
      }
      if (item.from_store_id === item.to_store_id) {
        alert(`From Store and To Store must be different for item: ${item.product_name}`);
        return;
      }
      if (!item.quantity || item.quantity <= 0) {
        alert(`Please enter a valid quantity for item: ${item.product_name}`);
        return;
      }
    }

    setLoading(true);
    try {
      const res = await fetch('/api/transfers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transfers: transferItems })
      });
      if (res.ok) {
        setTransferItems([]);
        onUpdate();
        alert("Transfers processed successfully!");
      } else {
        const err = await res.json();
        alert(err.error || "Transfer failed");
      }
    } catch (error) {
      alert("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6 border-t-4 border-t-purple-600 shadow-lg">
        <h3 className="text-lg font-bold text-purple-600 uppercase mb-6 border-b pb-2">Internal Transfer</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="space-y-4">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">1. Configure Transfer Type</h4>
            <label className="flex items-center gap-2 cursor-pointer pt-2">
              <input 
                type="checkbox" 
                className="w-4 h-4 rounded text-purple-600"
                checked={formData.is_gmat}
                onChange={e => {
                  const val = e.target.checked;
                  setFormData({ ...formData, is_gmat: val });
                  setTransferItems(transferItems.map(item => ({ ...item, is_gmat: val })));
                }}
              />
              <span className="text-xs font-bold text-gray-700 uppercase">GMAT Transfer</span>
            </label>
            <p className="text-[10px] text-gray-400 mt-2 font-medium">
              * Select items on the right first, then configure From (available stock) & To stores per-item in the table.
            </p>
          </div>

          <div className="md:col-span-2 space-y-4">
            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">2. Search & Select Multiple Products</h4>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Search model number or category..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none text-sm font-bold focus:ring-2 ring-purple-500/20 transition-all"
                value={productSearch}
                onChange={e => setProductSearch(e.target.value)}
              />
            </div>
            
            <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-inner">
              <div className="max-h-60 overflow-y-auto p-4 space-y-3 custom-scrollbar bg-purple-50/30">
                {filteredProducts.map((p: any) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleProduct(p.id)}
                    className={`w-full flex items-center gap-4 p-3 bg-white rounded-xl border transition-all text-left group ${selectedProductIds.includes(p.id) ? 'border-purple-500 bg-purple-50 shadow-md' : 'border-purple-100 hover:border-purple-300'}`}
                  >
                    <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center overflow-hidden border border-gray-150 shrink-0">
                      {p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" /> : <Box size={20} className="text-gray-300" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-black text-gray-900 truncate">{p.model_no}</p>
                      <div className="flex flex-wrap gap-x-3 gap-y-1">
                        <span className="text-[10px] font-bold text-blue-600 uppercase">Col: {p.leather_colour || 'NA'}</span>
                        <span className="text-[10px] font-bold text-emerald-600 uppercase">Cat: {p.product_category || 'NA'}</span>
                        <span className="text-[10px] font-bold text-purple-600 uppercase">Type: {p.leather_type || 'NA'}</span>
                        <span className="text-[10px] font-bold text-orange-600 uppercase">L.Cat: {p.leather_category || 'NA'}</span>
                        <span className="text-[10px] font-bold text-pink-600 uppercase">Item Col: {p.item_colour || 'NA'}</span>
                      </div>
                    </div>
                    {selectedProductIds.includes(p.id) ? (
                      <div className="flex items-center gap-1 text-purple-600 font-black text-[10px] uppercase">
                        <Check size={14} /> Selected
                      </div>
                    ) : (
                      <ChevronRight size={16} className="text-gray-300 group-hover:text-purple-500 shrink-0" />
                    )}
                  </button>
                ))}
                {filteredProducts.length === 0 && (
                  <div className="py-8 text-center text-gray-400 text-xs font-medium italic">No matching products found</div>
                )}
              </div>
              <div className="p-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                <span className="text-[10px] font-bold text-gray-500 uppercase">{selectedProductIds.length} items selected</span>
                <button 
                  onClick={addSelectedItems}
                  disabled={selectedProductIds.length === 0}
                  className="px-4 py-1.5 bg-purple-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-purple-700 disabled:opacity-50 transition-all shadow-md"
                >
                  Add Selected to List
                </button>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {transferItems.length > 0 && (
        <Card className="overflow-hidden border-none shadow-xl rounded-2xl bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#f1f5f9] text-left border-b border-gray-200">
                  <th className="px-3 py-4 text-xs font-black text-gray-700 uppercase">#</th>
                  <th className="px-3 py-4 text-xs font-black text-gray-700 uppercase">Image</th>
                  <th className="px-3 py-4 text-xs font-black text-gray-700 uppercase">Model</th>
                  <th className="px-3 py-4 text-xs font-black text-gray-700 uppercase">From</th>
                  <th className="px-3 py-4 text-xs font-black text-gray-700 uppercase">To</th>
                  <th className="px-3 py-4 text-xs font-black text-gray-700 uppercase text-center">Qty</th>
                  <th className="px-3 py-4 text-xs font-black text-gray-700 uppercase">RDP</th>
                  <th className="px-3 py-4 text-xs font-black text-gray-700 uppercase">Amount</th>
                  <th className="px-3 py-4 text-xs font-black text-gray-700 uppercase">GMAT</th>
                  <th className="px-3 py-4 text-xs font-black text-gray-700 uppercase text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {transferItems.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-3 py-4 text-sm font-bold text-gray-900">{idx + 1}</td>
                    <td className="px-3 py-4">
                      {item.image_url ? (
                        <img 
                          src={item.image_url} 
                          className="w-32 h-20 rounded-lg object-contain border border-gray-200 shadow-md cursor-pointer hover:scale-105 transition-transform" 
                          onClick={() => setSelectedImage(item.image_url)}
                          referrerPolicy="no-referrer" 
                        />
                      ) : (
                        <div className="w-32 h-20 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 border border-gray-100">
                          <Box size={24} />
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-4 text-sm font-black text-gray-900">{item.product_name}</td>
                    <td className="px-3 py-4">
                      <select 
                        className="px-2 py-1 border border-gray-200 rounded text-xs font-bold text-red-650 outline-none focus:ring-2 ring-red-500/20"
                        value={item.from_store_id || ''}
                        onChange={(e) => updateTransferItem(item.id, 'from_store_id', e.target.value)}
                      >
                        <option value="">Select From</option>
                        {getProductStores(item.product_id).map((s: any) => (
                          <option key={s.id} value={s.id}>
                            {s.id} ({s.quantity} Left)
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-4">
                      <select 
                        className="px-2 py-1 border border-gray-200 rounded text-xs font-bold text-green-600 outline-none focus:ring-2 ring-green-500/20"
                        value={item.to_store_id || ''}
                        onChange={(e) => updateTransferItem(item.id, 'to_store_id', e.target.value)}
                      >
                        <option value="">Select To</option>
                        {stores.map((s: any) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-4 text-center">
                      <input 
                        type="number" 
                        className="w-20 px-2 py-1 border border-gray-200 rounded text-center text-sm font-black outline-none focus:ring-2 ring-purple-500/20"
                        value={item.quantity}
                        onChange={(e) => updateTransferItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                      />
                    </td>
                    <td className="px-3 py-4 text-sm font-bold text-gray-900">₹{item.rdp}</td>
                    <td className="px-3 py-4 font-bold text-purple-600">₹{item.amount}</td>
                    <td className="px-3 py-4">
                      {item.is_gmat ? <span className="px-2 py-0.5 bg-purple-100 text-purple-600 rounded-full text-[9px] font-black uppercase">GMAT</span> : '-'}
                    </td>
                    <td className="px-3 py-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button 
                          onClick={() => cloneTransferItem(item)} 
                          className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Add another destination"
                        >
                          <Copy size={14} />
                        </button>
                        <button onClick={() => removeTransferItem(item.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end">
            <button 
              onClick={handleSubmit}
              disabled={loading}
              className="px-8 py-2 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-all shadow-lg disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? <RefreshCw className="animate-spin" size={18} /> : <Save size={18} />}
              Confirm All Transfers
            </button>
          </div>
        </Card>
      )}

      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
}

function GMATRemarksInput({ id, initialValue, onUpdate }: { id: number, initialValue: string, onUpdate: () => void }) {
  const [value, setValue] = useState(initialValue || '');

  useEffect(() => {
    setValue(initialValue || '');
  }, [initialValue]);

  const handleBlur = async () => {
    if (value === initialValue) return;
    try {
      const res = await fetch(`/api/transfers/${id}/gmat-remarks`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gmat_remarks: value })
      });
      if (res.ok) {
        onUpdate();
      }
    } catch (error) {
      console.error("Failed to update remarks:", error);
    }
  };

  const hasContent = value.trim() !== '';
  const gmatStyleClass = hasContent
    ? "w-full font-black text-center text-sm uppercase px-3 py-1.5 rounded-lg bg-emerald-100 text-emerald-700 border border-emerald-300 shadow-sm outline-none tracking-tight"
    : "w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 p-2 focus:border-emerald-500 rounded-lg outline-none text-sm font-semibold text-slate-800 text-center uppercase tracking-tight";

  return (
    <input 
      type="text" 
      className={gmatStyleClass}
      placeholder="ADD REMARKS..."
      value={value}
      onChange={e => setValue(e.target.value)}
      onBlur={handleBlur}
    />
  );
}

function GMATReport({ onUpdate }: any) {
  const [transfers, setTransfers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [showBranchSelector, setShowBranchSelector] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [clickedRowId, setClickedRowId] = useState<number | null>(null);
  const [editingTransfer, setEditingTransfer] = useState<any | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedGmat, setSelectedGmat] = useState<any | null>(null);
  const [paymentForm, setPaymentForm] = useState({ amount_received: 0, gmat_remarks: '' });
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [showRemarksModal, setShowRemarksModal] = useState(false);
  const [gmatPayments, setGmatPayments] = useState<any[]>([]);
  const [showDeletePayment, setShowDeletePayment] = useState<number | null>(null);

  useEffect(() => {
    fetchTransfers();
  }, []);

  useEffect(() => {
    if (showRemarksModal) {
      fetchAllGmatPayments();
    }
  }, [showRemarksModal]);

  const fetchAllGmatPayments = async () => {
    try {
      const res = await fetch('/api/gmat-payments/all');
      const data = await res.json();
      setGmatPayments(data);
    } catch (error) {
      console.error("Failed to fetch GMAT payments:", error);
    }
  };

  const fetchTransfers = async () => {
    try {
      const res = await fetch('/api/transfers');
      const data = await res.json();
      setTransfers(data.filter((t: any) => t.is_gmat === 1));
    } catch (error) {
      console.error("Failed to fetch transfers:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTransfer = async (id: number) => {
    // Removed window.confirm as it may be blocked in iframe
    try {
      const res = await fetch(`/api/transfers/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchTransfers();
        onUpdate();
      } else {
        const err = await res.json();
        alert(err.error || "Delete failed");
      }
    } catch (error) {
      alert("Network error");
    }
  };

  const handleUpdateTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/transfers/${editingTransfer.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingTransfer)
      });
      if (res.ok) {
        setEditingTransfer(null);
        fetchTransfers();
        onUpdate();
      } else {
        const err = await res.json();
        alert(err.error || "Update failed");
      }
    } catch (error) {
      alert("Network error");
    }
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentForm.amount_received && !paymentForm.gmat_remarks) return;
    
    setSubmittingPayment(true);
    try {
      const endpoint = selectedGmat 
        ? `/api/transfers/${selectedGmat.id}/payments` 
        : `/api/gmat-payments/global`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(paymentForm.amount_received),
          remarks: paymentForm.gmat_remarks
        })
      });
      if (res.ok) {
        setShowPaymentModal(false);
        setPaymentForm({ amount_received: 0, gmat_remarks: '' });
        fetchTransfers();
        fetchAllGmatPayments();
        onUpdate();
      } else {
        const err = await res.json();
        alert(err.error || "Payment submission failed");
      }
    } catch (error) {
      alert("Network error");
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handleDeletePayment = async (paymentId: number) => {
    try {
      const res = await fetch(`/api/gmat-payments/${paymentId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchAllGmatPayments();
        fetchTransfers();
        onUpdate();
      }
    } catch (error) {
      console.error("Failed to delete payment:", error);
    }
  };

  const toggleBranch = (id: string) => {
    if (selectedBranches.includes(id)) {
      setSelectedBranches(selectedBranches.filter(b => b !== id));
    } else {
      setSelectedBranches([...selectedBranches, id]);
    }
  };

  const filteredTransfers = transfers.filter(t => {
    const matchesSearch = t.model_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.from_store_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.to_store_id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBranch = selectedBranches.length === 0 ? true : 
      (selectedBranches.includes(t.from_store_id) || selectedBranches.includes(t.to_store_id));
    return matchesSearch && matchesBranch;
  });

  const handleExportPDF = async () => {
    const doc = new jsPDF('l', 'mm', 'a4');
    doc.setFontSize(18);
    doc.text('GMAT REPORT', 14, 22);
    doc.setFontSize(11);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

    const tableData = await Promise.all(filteredTransfers.map(async (item: any, idx: number) => {
      let base64 = '';
      if (item.image_url) {
        try { base64 = await getBase64ImageFromURL(item.image_url); } catch (e) {}
      }
      return {
        row: [
          idx + 1,
          '', // Image
          item.model_no,
          item.from_store_id,
          item.to_store_id,
          item.quantity,
          new Date(item.transfer_date).toLocaleDateString('en-IN'),
          item.gmat_remarks || '-'
        ],
        base64
      };
    }));

    autoTable(doc, {
      startY: 35,
      head: [['#', 'Image', 'Model No.', 'From Store', 'To Store', 'QTY', 'Date', 'Remarks']],
      body: tableData.map(d => d.row),
      didDrawCell: (data) => {
        if (data.section === 'body' && data.column.index === 1) {
          const base64 = tableData[data.row.index].base64;
          if (base64) doc.addImage(base64, 'PNG', data.cell.x + 2, data.cell.y + 2, 16, 12);
        }
      },
      styles: { fontSize: 9, cellPadding: 2 },
      columnStyles: { 1: { cellWidth: 20 } },
      headStyles: { fillColor: [43, 108, 176] }
    });
    doc.save('GMAT_Report.pdf');
  };

  const handleExportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('GMAT Report');
    worksheet.addRow(['#', 'Image', 'Model No.', 'From Store', 'To Store', 'QTY', 'Date', 'Remarks']);

    for (let i = 0; i < filteredTransfers.length; i++) {
      const item = filteredTransfers[i];
      const row = worksheet.addRow([
        i + 1,
        '',
        item.model_no,
        item.from_store_id,
        item.to_store_id,
        item.quantity,
        new Date(item.transfer_date).toLocaleDateString('en-IN'),
        item.gmat_remarks || '-'
      ]);
      row.height = 60;
      if (item.image_url) {
        try {
          const base64 = await getBase64ImageFromURL(item.image_url);
          const imageId = workbook.addImage({ base64, extension: 'png' });
          worksheet.addImage(imageId, { tl: { col: 1, row: i + 1 }, ext: { width: 80, height: 60 } });
        } catch (e) {}
      }
    }
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'GMAT_Report.xlsx';
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  const totalGlobalPayments = gmatPayments.filter(p => !p.transfer_id).reduce((sum, p) => sum + p.amount, 0);
  const totalPayable = filteredTransfers.reduce((sum, t) => sum + (t.amount - (t.amount_received || 0)), 0) - totalGlobalPayments;
  const selectedItem = filteredTransfers.find(t => t.id === clickedRowId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold text-blue-600 uppercase">GMAT REPORT</h2>
          <button 
            onClick={() => setShowRemarksModal(true)}
            className="px-4 py-1.5 bg-red-50 border border-red-100 rounded-full flex items-center gap-2 shadow-sm hover:bg-red-100 transition-colors cursor-pointer"
          >
            <span className="text-[10px] font-black text-red-400 uppercase tracking-wider">Balance Receivable:</span>
            <span className="text-sm font-black text-red-600">₹{totalPayable.toLocaleString('en-IN')}</span>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => { 
              setSelectedGmat(null); 
              setPaymentForm({ 
                amount_received: 0, 
                gmat_remarks: '' 
              });
              setShowPaymentModal(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-600 rounded text-sm font-black uppercase hover:bg-green-200 transition-colors shadow-sm"
            title="Payment & Remarks"
          >
            <Banknote size={16} /> Payment & Remarks
          </button>
          <button onClick={handleExportPDF} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded text-sm font-medium hover:bg-red-700 transition-colors shadow-sm">
            <FileText size={16} /> Export to PDF
          </button>
          <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded text-sm font-medium hover:bg-green-700 transition-colors shadow-sm">
            <FileText size={16} /> Export to Excel
          </button>
        </div>
      </div>

      <Card className="p-4 bg-[#f8fafc] border-none shadow-sm relative z-25">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 w-full relative z-[25]">
            <button 
              onClick={() => setShowBranchSelector(!showBranchSelector)}
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded outline-none text-left flex items-center justify-between text-gray-600 font-medium"
            >
              <span className="truncate">
                {selectedBranches.length === 0 ? '× Branch - All' : `${selectedBranches.length} Branches Selected`}
              </span>
              <ChevronRight size={16} className={`transition-transform flex-shrink-0 ${showBranchSelector ? 'rotate-90' : ''}`} />
            </button>
            
            {showBranchSelector && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-50 p-2 max-h-64 overflow-y-auto">
                <div className="grid grid-cols-2 gap-1">
                  <button 
                    onClick={() => setSelectedBranches([])}
                    className="col-span-2 text-left px-3 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded"
                  >
                    Select All
                  </button>
                  {STORES.map(s => (
                    <label key={s} className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 rounded cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={selectedBranches.includes(s)}
                        onChange={() => toggleBranch(s)}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-xs font-medium text-gray-700">{s}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex-1 w-full relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search model, from or to store..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded outline-none font-medium"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="px-8 py-2 bg-[#2b6cb0] text-white rounded font-bold hover:bg-blue-800 transition-all shadow-sm">Search</button>
        </div>
      </Card>

      <Card className="overflow-hidden border-none shadow-sm rounded-xl">
        <div className="overflow-x-auto max-h-[calc(100vh-300px)] overflow-y-auto custom-scrollbar">
          <table className="w-full text-[13px] border-collapse">
            <thead className="sticky top-0 z-20 shadow-sm">
              <tr className="bg-[#f1f5f9] text-left">
                <th className="sticky top-0 px-3 py-4 font-bold text-gray-700 uppercase bg-[#f1f5f9] z-20">DATE</th>
                <th className="sticky top-0 px-3 py-4 font-bold text-gray-700 uppercase bg-[#f1f5f9] z-20">Product Image</th>
                <th className="sticky top-0 px-3 py-4 font-bold text-gray-700 uppercase bg-[#f1f5f9] z-20">Model No.</th>
                <th className="sticky top-0 px-3 py-4 font-bold text-gray-700 uppercase bg-[#f1f5f9] z-20">Product Category</th>
                <th className="sticky top-0 px-3 py-4 font-bold text-gray-700 uppercase bg-[#f1f5f9] z-20">Leather Category</th>
                <th className="sticky top-0 px-3 py-4 font-bold text-gray-700 uppercase bg-[#f1f5f9] z-20">Leather Type</th>
                <th className="sticky top-0 px-3 py-4 font-bold text-gray-700 uppercase bg-[#f1f5f9] z-20">Colour Code</th>
                <th className="sticky top-0 px-3 py-4 font-bold text-gray-700 uppercase bg-[#f1f5f9] z-20">Item Colour</th>
                <th className="sticky top-0 px-3 py-4 font-bold text-gray-700 uppercase bg-[#f1f5f9] z-20">QTY</th>
                <th className="sticky top-0 px-3 py-4 font-bold text-gray-700 uppercase bg-[#f1f5f9] z-20">RDP</th>
                <th className="sticky top-0 px-3 py-4 font-bold text-gray-700 uppercase bg-[#f1f5f9] z-20">AMT</th>
                <th className="sticky top-0 px-3 py-4 font-bold text-gray-700 uppercase bg-[#f1f5f9] z-20">FROM</th>
                <th className="sticky top-0 px-3 py-4 font-bold text-gray-700 uppercase bg-[#f1f5f9] z-20">TO</th>
                <th className="sticky top-0 px-3 py-4 font-bold text-gray-700 uppercase bg-[#f1f5f9] z-20">REMARKS</th>
                <th className="sticky top-0 px-3 py-4 font-bold text-gray-700 uppercase text-center bg-[#f1f5f9] z-20">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={12} className="py-8 text-center text-gray-400 italic">Loading GMAT records...</td></tr>
              ) : filteredTransfers.length === 0 ? (
                <tr><td colSpan={12} className="py-8 text-center text-gray-400 italic">No GMAT records found</td></tr>
              ) : (
                filteredTransfers.map((item, idx) => (
                  <tr 
                    key={item.id} 
                    className={`hover:bg-gray-50 transition-colors cursor-pointer ${clickedRowId === item.id ? 'bg-blue-50/50' : ''}`}
                    onClick={() => setClickedRowId(clickedRowId === item.id ? null : item.id)}
                  >
                    <td className="px-3 py-4 text-xs font-bold text-gray-500 whitespace-nowrap">
                      {new Date(item.transfer_date).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-3 py-4">
                      {item.image_url ? (
                        <img 
                          src={item.image_url} 
                          alt={item.model_no} 
                          className="w-32 h-20 rounded-lg object-contain shadow-md border border-gray-200 cursor-pointer hover:scale-105 transition-transform" 
                          onClick={(e) => { e.stopPropagation(); setSelectedImage(item.image_url); }}
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-32 h-20 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 border border-gray-100">
                          <Box size={24} />
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-4 text-sm font-black text-gray-900">{(window as any).formatModelBadge ? (window as any).formatModelBadge(item.model_no) : item.model_no}</td>
                    <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{item.product_category}</td>
                    <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{item.leather_category}</td>
                    <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{item.leather_type}</td>
                    <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{item.leather_colour}</td>
                    <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{item.item_colour}</td>
                    <td className="px-3 py-4 text-center text-sm font-black text-gray-900 bg-gray-50">{item.quantity}</td>
                    <td className="px-3 py-4 text-sm font-bold text-gray-900">₹{item.rdp}</td>
                    <td className="px-3 py-4 text-sm font-black text-blue-600">₹{item.amount}</td>
                    <td className="px-3 py-4 text-red-600 text-sm font-black uppercase">{item.from_store_id}</td>
                    <td className="px-3 py-4 text-green-600 text-sm font-black uppercase">{item.to_store_id}</td>
                    <td className="px-3 py-4">
                      <GMATRemarksInput 
                        id={item.id} 
                        initialValue={item.gmat_remarks} 
                        onUpdate={fetchTransfers} 
                      />
                    </td>
                    <td className="px-3 py-4 text-center">
                      {clickedRowId === item.id && (
                        <div className="flex items-center justify-center gap-2 animate-in fade-in slide-in-from-right-2">
                          <button 
                            onClick={(e) => { e.stopPropagation(); setEditingTransfer(item); }}
                            className="p-1.5 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                            title="Edit"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleDeleteTransfer(item.id); }}
                            className="p-1.5 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Remarks Summary Modal */}
      {showRemarksModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white">
              <div>
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">GMAT Remarks Summary</h3>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Showing all payment remarks</p>
              </div>
              <button onClick={() => setShowRemarksModal(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <X size={20} className="text-gray-400" />
              </button>
            </div>
            
            <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar">
              <div className="space-y-4">
                {gmatPayments.length === 0 ? (
                  <div className="text-center py-12 text-gray-400 italic">No payment remarks found</div>
                ) : (
                  gmatPayments.map((payment) => (
                    <div 
                      key={payment.id} 
                      className="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-2 relative group"
                      onClick={() => setShowDeletePayment(showDeletePayment === payment.id ? null : payment.id)}
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">
                          {payment.model_no || 'GLOBAL PAYMENT'}
                        </span>
                        <span className="text-[10px] font-bold text-gray-400">{new Date(payment.payment_date).toLocaleString('en-IN')}</span>
                      </div>
                      <p className="text-sm font-medium text-gray-700 leading-relaxed">{payment.remarks || 'No remarks'}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-green-600 uppercase">Received: ₹{payment.amount.toLocaleString('en-IN')}</span>
                        {showDeletePayment === payment.id && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleDeletePayment(payment.id); }}
                            className="p-1.5 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors animate-in fade-in zoom-in"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Balance Receivable</span>
                <span className="text-xl font-black text-red-600">₹{totalPayable.toLocaleString('en-IN')}</span>
              </div>
              <button 
                onClick={() => setShowRemarksModal(false)}
                className="px-8 py-3 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-800 transition-all shadow-lg shadow-gray-200"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-green-50 to-white">
              <div>
                <h3 className="text-lg font-black text-gray-900 uppercase tracking-tight">GMAT Payment & Remarks</h3>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">
                  {selectedGmat ? `Model: ${selectedGmat.model_no}` : 'Global Payment Entry'}
                </p>
              </div>
              <button onClick={() => setShowPaymentModal(false)} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <X size={20} className="text-gray-400" />
              </button>
            </div>
            
            <form onSubmit={handlePaymentSubmit} className="p-6 space-y-6">
              <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 flex justify-between items-center">
                <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Current Balance Receivable</span>
                <span className="text-lg font-black text-blue-600">₹{totalPayable.toLocaleString('en-IN')}</span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    {selectedGmat ? 'Item Amount' : 'Total GMAT Amount'}
                  </label>
                  <div className="px-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl font-black text-gray-400">
                    ₹{(selectedGmat ? selectedGmat.amount : filteredTransfers.reduce((sum, t) => sum + t.amount, 0)).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    {selectedGmat ? 'Item Balance' : 'Total Balance Due'}
                  </label>
                  <div className="px-4 py-3 bg-red-50 border border-red-100 rounded-2xl font-black text-red-600">
                    ₹{(selectedGmat 
                      ? (selectedGmat.amount - (selectedGmat.amount_received || 0)) 
                      : totalPayable
                    ).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Amount Received</label>
                <div className="relative">
                  <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-green-500" size={18} />
                  <input 
                    type="number"
                    required
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-green-500 font-black text-gray-900"
                    value={paymentForm.amount_received}
                    onChange={(e) => setPaymentForm({ ...paymentForm, amount_received: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">GMAT Remarks</label>
                <textarea 
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-gray-700 min-h-[100px]"
                  placeholder="Enter payment details or remarks..."
                  value={paymentForm.gmat_remarks}
                  onChange={(e) => setPaymentForm({ ...paymentForm, gmat_remarks: e.target.value })}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-200 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={submittingPayment}
                  className="flex-2 py-3 bg-green-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-green-700 transition-all shadow-lg shadow-green-200 flex items-center justify-center gap-2"
                >
                  {submittingPayment ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}
                  Save Payment
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Edit Modal */}
      {editingTransfer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
          >
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-blue-600 text-white">
              <h3 className="font-bold uppercase tracking-tight">Edit GMAT Transfer</h3>
              <button onClick={() => setEditingTransfer(null)} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleUpdateTransfer} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase">From Store</label>
                  <select 
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 ring-blue-500/20"
                    value={editingTransfer.from_store_id}
                    onChange={e => setEditingTransfer({ ...editingTransfer, from_store_id: e.target.value })}
                  >
                    {STORES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase">To Store</label>
                  <select 
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 ring-blue-500/20"
                    value={editingTransfer.to_store_id}
                    onChange={e => setEditingTransfer({ ...editingTransfer, to_store_id: e.target.value })}
                  >
                    {STORES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase">Quantity</label>
                  <input 
                    type="number"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 ring-blue-500/20"
                    value={editingTransfer.quantity}
                    onChange={e => {
                      const qty = parseInt(e.target.value) || 0;
                      setEditingTransfer({ 
                        ...editingTransfer, 
                        quantity: qty,
                        amount: qty * (editingTransfer.rdp || 0)
                      });
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase">RDP</label>
                  <input 
                    type="number"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 ring-blue-500/20"
                    value={editingTransfer.rdp}
                    onChange={e => {
                      const rdp = parseFloat(e.target.value) || 0;
                      setEditingTransfer({ 
                        ...editingTransfer, 
                        rdp: rdp,
                        amount: rdp * (editingTransfer.quantity || 0)
                      });
                    }}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase">Remarks</label>
                <textarea 
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 ring-blue-500/20 min-h-[80px]"
                  value={editingTransfer.gmat_remarks || ''}
                  onChange={e => setEditingTransfer({ ...editingTransfer, gmat_remarks: e.target.value })}
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setEditingTransfer(null)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg font-bold hover:bg-gray-200 transition-all uppercase text-xs"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-all uppercase text-xs shadow-lg shadow-blue-200"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
}

function SoldFromDisplayReport({ bookings, onUpdate }: any) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [showBranchSelector, setShowBranchSelector] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [clickedRowId, setClickedRowId] = useState<number | null>(null);
  const [editingBooking, setEditingBooking] = useState<any | null>(null);
  const [deletingBookingId, setDeletingBookingId] = useState<number | null>(null);

  const sfdBookings = bookings.filter((b: any) => b.is_sfd === 1);

  const handleDeleteBooking = async (id: number) => {
    setDeletingBookingId(id);
  };

  const confirmDelete = async () => {
    if (!deletingBookingId) return;
    try {
      const res = await fetch(`/api/bookings/${deletingBookingId}`, { method: 'DELETE' });
      if (res.ok) {
        onUpdate();
        setDeletingBookingId(null);
      } else {
        const err = await res.json();
        alert(err.error || "Delete failed");
      }
    } catch (error) {
      alert("Network error");
    }
  };

  const handleUpdateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/bookings/${editingBooking.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingBooking)
      });
      if (res.ok) {
        setEditingBooking(null);
        onUpdate();
      } else {
        const err = await res.json();
        alert(err.error || "Update failed");
      }
    } catch (error) {
      alert("Network error");
    }
  };

  const toggleBranch = (id: string) => {
    if (selectedBranches.includes(id)) {
      setSelectedBranches(selectedBranches.filter(b => b !== id));
    } else {
      setSelectedBranches([...selectedBranches, id]);
    }
  };

  const filteredBookings = sfdBookings.filter((b: any) => {
    const matchesSearch = b.model_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.customer_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBranch = selectedBranches.length === 0 ? true : selectedBranches.includes(b.store_name);
    return matchesSearch && matchesBranch;
  });

  const handleExportPDF = async () => {
    const doc = new jsPDF('l', 'mm', 'a4');
    doc.setFontSize(18);
    doc.text('SOLD FROM DISPLAY REPORT', 14, 22);
    doc.setFontSize(11);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

    const tableData = await Promise.all(filteredBookings.map(async (item: any, idx: number) => {
      let base64 = '';
      if (item.image_url) {
        try { base64 = await getBase64ImageFromURL(item.image_url); } catch (e) {}
      }
      return {
        row: [
          idx + 1,
          '', // Image
          item.model_no,
          item.store_name,
          item.customer_name || '-',
          new Date(item.booking_date).toLocaleDateString('en-IN'),
          item.remarks || '-'
        ],
        base64
      };
    }));

    autoTable(doc, {
      startY: 35,
      head: [['#', 'Image', 'Model No.', 'Store', 'Client Name', 'Date', 'Remarks']],
      body: tableData.map(d => d.row),
      didDrawCell: (data) => {
        if (data.section === 'body' && data.column.index === 1) {
          const base64 = tableData[data.row.index].base64;
          if (base64) doc.addImage(base64, 'PNG', data.cell.x + 2, data.cell.y + 2, 16, 12);
        }
      },
      styles: { fontSize: 10, cellPadding: 2 },
      columnStyles: { 1: { cellWidth: 20 } },
      headStyles: { fillColor: [43, 108, 176] }
    });
    doc.save('SFD_Report.pdf');
  };

  const handleExportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('SFD Report');
    worksheet.addRow(['#', 'Image', 'Model No.', 'Store', 'Client Name', 'Date', 'Remarks']);

    for (let i = 0; i < filteredBookings.length; i++) {
      const item = filteredBookings[i];
      const row = worksheet.addRow([
        i + 1,
        '',
        item.model_no,
        item.store_name,
        item.customer_name || '-',
        new Date(item.booking_date).toLocaleDateString('en-IN'),
        item.remarks || '-'
      ]);
      row.height = 60;
      if (item.image_url) {
        try {
          const base64 = await getBase64ImageFromURL(item.image_url);
          const imageId = workbook.addImage({ base64, extension: 'png' });
          worksheet.addImage(imageId, { tl: { col: 1, row: i + 1 }, ext: { width: 80, height: 60 } });
        } catch (e) {}
      }
    }
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'SFD_Report.xlsx';
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold text-blue-600 uppercase">SOLD FROM DISPLAY REPORT</h2>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExportPDF} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded text-sm font-medium hover:bg-red-700 transition-colors shadow-sm">
            <FileText size={16} /> Export to PDF
          </button>
          <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded text-sm font-medium hover:bg-green-700 transition-colors shadow-sm">
            <FileText size={16} /> Export to Excel
          </button>
        </div>
      </div>

      <Card className="p-4 bg-[#f8fafc] border-none shadow-sm relative z-25">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 w-full relative z-[25]">
            <button 
              onClick={() => setShowBranchSelector(!showBranchSelector)}
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded outline-none text-left flex items-center justify-between text-gray-600 font-medium"
            >
              <span className="truncate">
                {selectedBranches.length === 0 ? '× Branch - All' : `${selectedBranches.length} Branches Selected`}
              </span>
              <ChevronRight size={16} className={`transition-transform flex-shrink-0 ${showBranchSelector ? 'rotate-90' : ''}`} />
            </button>
            
            {showBranchSelector && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-50 p-2 max-h-64 overflow-y-auto">
                <div className="grid grid-cols-2 gap-1">
                  <button 
                    onClick={() => setSelectedBranches([])}
                    className="col-span-2 text-left px-3 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded"
                  >
                    Select All
                  </button>
                  {STORES.map(s => (
                    <label key={s} className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 rounded cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={selectedBranches.includes(s)}
                        onChange={() => toggleBranch(s)}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-xs font-medium text-gray-700">{s}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex-1 w-full relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search model or client..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded outline-none font-medium"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="px-8 py-2 bg-[#2b6cb0] text-white rounded font-bold hover:bg-blue-800 transition-all shadow-sm">Search</button>
        </div>
      </Card>

      <Card className="overflow-hidden border-none shadow-sm rounded-xl">
        <div className="overflow-x-auto max-h-[calc(100vh-300px)] overflow-y-auto custom-scrollbar">
          <table className="w-full text-sm border-collapse">
            <thead className="sticky top-0 z-20 shadow-sm">
              <tr className="bg-[#f1f5f9] text-left">
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">#</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Product Image</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Model No.</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Product Category</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Leather Category</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Leather Type</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Colour Code</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Item Colour</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Client Name</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Sls Name</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Booking Date</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Dispatch Date</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Qty</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Remarks</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase text-center bg-[#f1f5f9] z-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredBookings.map((item: any, idx: number) => (
                <tr 
                  key={idx} 
                  className={`hover:bg-gray-50 transition-colors cursor-pointer ${clickedRowId === item.id ? 'bg-blue-50/50' : ''}`}
                  onClick={() => setClickedRowId(clickedRowId === item.id ? null : item.id)}
                >
                  <td className="px-3 py-4 text-sm font-bold text-gray-900">{idx + 1}</td>
                  <td className="px-3 py-4">
                    {item.image_url ? (
                      <img 
                        src={item.image_url} 
                        alt={item.model_no} 
                        className="w-32 h-20 rounded-lg object-contain shadow-md border border-gray-200 cursor-pointer hover:scale-105 transition-transform" 
                        onClick={(e) => { e.stopPropagation(); setSelectedImage(item.image_url); }}
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-32 h-20 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 border border-gray-100">
                        <Box size={24} />
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-4 text-sm font-black text-gray-900">{(window as any).formatModelBadge ? (window as any).formatModelBadge(item.model_no) : item.model_no}</td>
                  <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{item.product_category}</td>
                  <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{item.leather_category}</td>
                  <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{item.leather_type}</td>
                  <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{item.leather_colour}</td>
                  <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{item.item_colour}</td>
                  <td className="px-3 py-4 text-sm font-bold text-gray-900">{item.customer_name || 'NA'}</td>
                  <td className="px-3 py-4 text-sm font-bold text-gray-900">{item.sales_person_name || 'NA'}</td>
                  <td className="px-3 py-4 text-xs font-bold text-gray-500">{item.booking_date ? new Date(item.booking_date).toLocaleDateString('en-IN') : 'NA'}</td>
                  <td className="px-3 py-4 text-xs font-bold text-gray-500">{item.dispatch_date ? new Date(item.dispatch_date).toLocaleDateString('en-IN') : 'NA'}</td>
                  <td className="px-3 py-4 text-center text-sm font-black text-blue-600">{item.quantity}</td>
                  <td className="px-3 py-4">
                    <SFDRemarksInput 
                      id={item.id} 
                      initialValue={item.sfd_remarks} 
                      onUpdate={onUpdate} 
                    />
                  </td>
                  <td className="px-3 py-4 text-center">
                    {clickedRowId === item.id && (
                      <div className="flex items-center justify-center gap-2 animate-in fade-in slide-in-from-right-2">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setEditingBooking(item); }}
                          className="p-1.5 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); handleDeleteBooking(item.id); }}
                          className="p-1.5 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan={13} className="px-6 py-12 text-center text-gray-500 font-medium">No SFD records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Edit Modal */}
      {editingBooking && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
          >
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-blue-600 text-white">
              <h3 className="font-bold uppercase tracking-tight">Edit SFD Booking</h3>
              <button onClick={() => setEditingBooking(null)} className="p-1 hover:bg-white/20 rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleUpdateBooking} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase">Customer Name</label>
                <input 
                  type="text"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 ring-blue-500/20"
                  value={editingBooking.customer_name || ''}
                  onChange={e => setEditingBooking({ ...editingBooking, customer_name: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase">Sales Person</label>
                <input 
                  type="text"
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 ring-blue-500/20"
                  value={editingBooking.sales_person_name || ''}
                  onChange={e => setEditingBooking({ ...editingBooking, sales_person_name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase">Quantity</label>
                  <input 
                    type="number"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 ring-blue-500/20"
                    value={editingBooking.quantity}
                    onChange={e => setEditingBooking({ ...editingBooking, quantity: parseInt(e.target.value) || 0 })}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase">Dispatch Date</label>
                  <input 
                    type="date"
                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 ring-blue-500/20"
                    value={editingBooking.dispatch_date ? editingBooking.dispatch_date.split('T')[0] : ''}
                    onChange={e => setEditingBooking({ ...editingBooking, dispatch_date: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase">Remarks</label>
                <textarea 
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 ring-blue-500/20 min-h-[80px]"
                  value={editingBooking.sfd_remarks || ''}
                  onChange={e => setEditingBooking({ ...editingBooking, sfd_remarks: e.target.value })}
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setEditingBooking(null)}
                  className="flex-1 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg font-bold hover:bg-gray-200 transition-all uppercase text-xs"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-all uppercase text-xs shadow-lg shadow-blue-200"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingBookingId && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <Card className="w-full max-w-sm p-6 bg-white rounded-2xl shadow-2xl text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={32} />
            </div>
            <h3 className="text-lg font-black text-gray-900 uppercase mb-2">Confirm Delete</h3>
            <p className="text-sm text-gray-500 mb-6">Are you sure you want to delete this SFD record? This action cannot be undone and will revert inventory.</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeletingBookingId(null)}
                className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-red-700 transition-all shadow-lg shadow-red-100"
              >
                Delete
              </button>
            </div>
          </Card>
        </div>
      )}

      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
}

function PurchaseReport({ purchases, stores, onUpdate }: any) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const [showBranchSelector, setShowBranchSelector] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showChart, setShowChart] = useState(false);
  const [editingPurchase, setEditingPurchase] = useState<any>(null);
  const [editFormData, setEditFormData] = useState<any>({});
  const [deletingPurchaseId, setDeletingPurchaseId] = useState<number | null>(null);

  const handleEdit = (purchase: any) => {
    setEditingPurchase(purchase);
    setEditFormData({
      remarks_2: purchase.remarks_2 || ''
    });
  };

  const handleUpdatePurchase = async () => {
    try {
      const res = await fetch(`/api/purchases/${editingPurchase.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData)
      });
      if (res.ok) {
        onUpdate();
        setEditingPurchase(null);
        alert("Purchase record updated successfully");
      } else {
        const err = await res.json();
        throw new Error(err.error || "Failed to update purchase record");
      }
    } catch (error: any) {
      alert(error.message);
    }
  };

  const filteredPurchases = purchases.filter((item: any) => {
    const matchesModel = searchTerm ? item.model_no.toLowerCase().includes(searchTerm.toLowerCase()) : true;
    const matchesBranch = selectedBranches.length === 0 ? true : selectedBranches.includes(item.store_id);
    return matchesModel && matchesBranch;
  });

  const toggleBranch = (id: string) => {
    if (selectedBranches.includes(id)) {
      setSelectedBranches(selectedBranches.filter(b => b !== id));
    } else {
      setSelectedBranches([...selectedBranches, id]);
    }
  };

  const chartData = filteredPurchases.slice(0, 20).map((p: any) => ({
    name: p.model_no,
    qty: p.quantity
  }));

  const handleExportPDF = async () => {
    const doc = new jsPDF('l', 'mm', 'a4');
    doc.setFontSize(18);
    doc.text('PURCHASE REPORT', 14, 22);
    doc.setFontSize(11);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

    const tableData = await Promise.all(filteredPurchases.map(async (item: any, idx: number) => {
      let base64 = '';
      if (item.image_url) {
        try { base64 = await getBase64ImageFromURL(item.image_url); } catch (e) {}
      }
      return {
        row: [
          idx + 1,
          new Date(item.purchase_date).toLocaleDateString('en-IN'),
          '', // Image
          item.model_no,
          item.store_id,
          item.product_category,
          item.leather_category,
          item.leather_type,
          item.leather_colour,
          item.item_colour,
          item.quantity,
          item.remarks || 'NA'
        ],
        base64
      };
    }));

    autoTable(doc, {
      startY: 35,
      head: [['#', 'Date', 'Image', 'Model No.', 'Store', 'Prod Cat', 'Lth Cat', 'Lth Type', 'Col Code', 'Item Col', 'QTY', 'Remarks']],
      body: tableData.map(d => d.row),
      didDrawCell: (data) => {
        if (data.section === 'body' && data.column.index === 2) {
          const base64 = tableData[data.row.index].base64;
          if (base64) doc.addImage(base64, 'PNG', data.cell.x + 2, data.cell.y + 2, 16, 12);
        }
      },
      styles: { fontSize: 8, cellPadding: 2 },
      columnStyles: { 2: { cellWidth: 20 } },
      headStyles: { fillColor: [220, 38, 38] }
    });
    doc.save('Purchase_Report.pdf');
  };

  const handleExportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Purchase Report');
    worksheet.addRow(['#', 'Date', 'Image', 'Model No.', 'Store', 'Product Category', 'Leather Category', 'Leather Type', 'Colour Code', 'Item Colour', 'QTY', 'Remarks']);

    for (let i = 0; i < filteredPurchases.length; i++) {
      const item = filteredPurchases[i];
      const row = worksheet.addRow([
        i + 1,
        new Date(item.purchase_date).toLocaleDateString('en-IN'),
        '',
        item.model_no,
        item.store_id,
        item.product_category,
        item.leather_category,
        item.leather_type,
        item.leather_colour,
        item.item_colour,
        item.quantity,
        item.remarks || 'NA'
      ]);
      row.height = 60;
      if (item.image_url) {
        try {
          const base64 = await getBase64ImageFromURL(item.image_url);
          const imageId = workbook.addImage({ base64, extension: 'png' });
          worksheet.addImage(imageId, { tl: { col: 2, row: i + 1 }, ext: { width: 80, height: 60 } });
        } catch (e) {}
      }
    }
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'Purchase_Report.xlsx';
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  const handleDelete = async (id: number) => {
    setDeletingPurchaseId(id);
  };

  const confirmDelete = async () => {
    if (!deletingPurchaseId) return;
    try {
      const res = await fetch(`/api/purchases/${deletingPurchaseId}`, { method: 'DELETE' });
      if (res.ok) {
        onUpdate();
        setDeletingPurchaseId(null);
      } else {
        const err = await res.json();
        throw new Error(err.error || "Failed to delete purchase record");
      }
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold text-red-600 uppercase">PURCHASE REPORT</h2>
          <button 
            onClick={() => setShowChart(!showChart)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${showChart ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            <BarChart3 size={16} />
            {showChart ? 'Hide Analysis Chart' : 'Show Analysis Chart'}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExportPDF} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded text-sm font-medium hover:bg-red-700 transition-colors shadow-sm">
            <FileText size={16} /> Export to PDF
          </button>
          <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded text-sm font-medium hover:bg-green-700 transition-colors shadow-sm">
            <FileText size={16} /> Export to Excel
          </button>
        </div>
      </div>

      <Card className="p-4 bg-[#f8fafc] border-none shadow-sm relative z-25">
        <div className="flex flex-col md:flex-row gap-4 items-center">
          <div className="flex-1 w-full relative z-[25]">
            <button 
              onClick={() => setShowBranchSelector(!showBranchSelector)}
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded outline-none text-left flex items-center justify-between text-gray-600 font-medium"
            >
              <span className="truncate">
                {selectedBranches.length === 0 ? '× Branch - All' : `${selectedBranches.length} Branches Selected`}
              </span>
              <ChevronRight size={16} className={`transition-transform flex-shrink-0 ${showBranchSelector ? 'rotate-90' : ''}`} />
            </button>
            
            {showBranchSelector && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl z-50 p-2 max-h-64 overflow-y-auto">
                <div className="grid grid-cols-2 gap-1">
                  <button 
                    onClick={() => setSelectedBranches([])}
                    className="col-span-2 text-left px-3 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded"
                  >
                    Select All
                  </button>
                  {STORES.map(s => (
                    <label key={s} className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 rounded cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={selectedBranches.includes(s)}
                        onChange={() => toggleBranch(s)}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-xs font-medium text-gray-700">{s}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex-1 w-full">
            <input 
              type="text" 
              placeholder="Search Model..." 
              className="w-full px-4 py-2 bg-white border border-gray-300 rounded outline-none font-medium"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="px-8 py-2 bg-[#2b6cb0] text-white rounded font-bold hover:bg-blue-800 transition-all shadow-sm">Search</button>
        </div>
      </Card>

      {/* Full Screen Chart */}
      {showChart && (
        <Card className="p-6 border-t-4 border-t-red-600 shadow-lg">
          <h3 className="text-lg font-bold text-red-600 uppercase mb-6 border-b pb-2">Purchase Analysis Chart</h3>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={10} angle={-45} textAnchor="end" height={80} stroke="#64748b" />
                <YAxis fontSize={10} stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="qty" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'][index % 5]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <Card className="overflow-hidden border-none shadow-sm rounded-xl">
        <div className="overflow-x-auto max-h-[calc(100vh-300px)] overflow-y-auto custom-scrollbar">
          <table className="w-full text-sm border-collapse">
            <thead className="sticky top-0 z-20 shadow-sm">
              <tr className="bg-[#f1f5f9] text-left">
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">#</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Date</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Product Image</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Model No.</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Store</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Product Category</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Leather Category</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Leather Type</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Colour Code</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Item Colour</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase text-center bg-[#f1f5f9] z-20">QTY</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Remarks</th>
                <th className="sticky top-0 px-3 py-4 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPurchases.map((item: any, idx: number) => (
                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                  <td className="px-3 py-4 text-sm font-bold text-gray-900">{idx + 1}</td>
                  <td className="px-3 py-4 text-xs font-bold text-gray-500">{new Date(item.purchase_date).toLocaleDateString('en-IN')}</td>
                  <td className="px-3 py-4">
                    {item.image_url ? (
                      <img 
                        src={item.image_url} 
                        alt={item.model_no} 
                        className="w-32 h-20 rounded-lg object-contain cursor-pointer shadow-md border border-gray-200 hover:scale-105 transition-transform" 
                        onClick={() => setSelectedImage(item.image_url)}
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-32 h-20 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 border border-gray-100">
                        <Box size={24} />
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-4 text-sm font-black text-gray-900">{(window as any).formatModelBadge ? (window as any).formatModelBadge(item.model_no) : item.model_no}</td>
                  <td className="px-3 py-4 text-blue-600 text-sm font-black uppercase">{item.store_id}</td>
                  <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{item.product_category}</td>
                  <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{item.leather_category}</td>
                  <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{item.leather_type}</td>
                  <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{item.leather_colour}</td>
                  <td className="px-3 py-4 text-xs font-bold text-gray-600 uppercase">{item.item_colour}</td>
                  <td className="px-3 py-4 text-center text-sm font-black text-gray-900 bg-gray-50">{item.quantity}</td>
                  <td className="px-3 py-4 text-xs font-bold text-gray-600 italic">{item.remarks || 'NA'}</td>
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleEdit(item)}
                        className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-600 hover:text-white transition-all shadow-sm"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-all shadow-sm"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredPurchases.length === 0 && (
                <tr>
                  <td colSpan={13} className="px-6 py-12 text-center text-gray-500 font-medium">No purchase records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Edit Purchase Modal */}
      {editingPurchase && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <Card className="w-full max-w-md p-6 bg-white rounded-2xl shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900 uppercase">Edit Purchase Record</h3>
              <button onClick={() => setEditingPurchase(null)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Remarks 2</label>
                <textarea 
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 ring-red-500/20 font-bold min-h-[80px]"
                  value={editFormData.remarks_2}
                  onChange={e => setEditFormData({ ...editFormData, remarks_2: e.target.value })}
                />
              </div>
              <button 
                onClick={handleUpdatePurchase}
                className="w-full py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-all shadow-lg"
              >
                Update Purchase Record
              </button>
            </div>
          </Card>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingPurchaseId && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <Card className="w-full max-w-sm p-6 bg-white rounded-2xl shadow-2xl text-center">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={32} />
            </div>
            <h3 className="text-lg font-black text-gray-900 uppercase mb-2">Confirm Delete</h3>
            <p className="text-sm text-gray-500 mb-6">Are you sure you want to delete this purchase record? This action cannot be undone and will revert inventory.</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeletingPurchaseId(null)}
                className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-red-700 transition-all shadow-lg shadow-red-100"
              >
                Delete
              </button>
            </div>
          </Card>
        </div>
      )}

      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
}

function BookingSaleTrfManager({ products, stores, bookings: initialBookings, onUpdate }: any) {
  const [bookings, setBookings] = useState<any[]>([]);
  const [processing, setProcessing] = useState<number | 'all' | null>(null);
  const [searchClient, setSearchClient] = useState('');
  const [selectedClient, setSelectedClient] = useState('');
  const [selectedSalesPerson, setSelectedSalesPerson] = useState('');
  const [globalType, setGlobalType] = useState<'SALE' | 'TRANSFER'>('SALE');
  const [globalStore, setGlobalStore] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [rowSettings, setRowSettings] = useState<Record<number, { qty: number, type: 'SALE' | 'TRANSFER', store: string }>>({});

  useEffect(() => {
    if (initialBookings) {
      const pending = initialBookings.filter((b: any) => b.status === 'PENDING');
      setBookings(pending);
      
      // Initialize settings for new bookings
      setRowSettings(prev => {
        const next = { ...prev };
        pending.forEach(b => {
          if (!next[b.id]) {
            next[b.id] = { qty: b.quantity, type: globalType, store: globalStore };
          }
        });
        return next;
      });
    }
  }, [initialBookings]);

  const uniqueClients = Array.from(new Set(bookings.map((b: any) => b.customer_name))).filter(Boolean).sort() as string[];
  const uniqueSalesPersons = Array.from(new Set(bookings.map((b: any) => b.sales_person_name))).filter(Boolean).sort() as string[];

  const filteredBookings = bookings.filter(b => {
    const matchesSearch = searchClient.trim() === '' || b.customer_name.toLowerCase().includes(searchClient.toLowerCase());
    const matchesClient = selectedClient === '' || b.customer_name === selectedClient;
    const matchesSalesPerson = selectedSalesPerson === '' || b.sales_person_name === selectedSalesPerson;
    return matchesSearch && matchesClient && matchesSalesPerson;
  });

  const updateRow = (id: number, updates: any) => {
    setRowSettings(prev => ({
      ...prev,
      [id]: { ...prev[id], ...updates }
    }));
  };

  const applyGlobal = () => {
    setRowSettings(prev => {
      const next = { ...prev };
      filteredBookings.forEach(b => {
        next[b.id] = { ...next[b.id], type: globalType, store: globalStore };
      });
      return next;
    });
  };

  const handleProcessItem = async (booking: any) => {
    const settings = rowSettings[booking.id];
    if (!settings) return;

    if (settings.qty <= 0 || settings.qty > booking.quantity) {
      alert(`Invalid quantity for ${booking.model_no}. Max available: ${booking.quantity}`);
      return;
    }

    if (settings.type === 'TRANSFER' && !settings.store) {
      alert(`Please select target store for ${booking.model_no}`);
      return;
    }

    setProcessing(booking.id);
    try {
      const res = await fetch('/api/bookings/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking_id: booking.id,
          type: settings.type,
          target_store_id: settings.store,
          sale_price: 0,
          process_quantity: settings.qty
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to process booking");
      }

      // If partial, we don't clear search, just refresh
      if (settings.qty === booking.quantity) {
        // Full processed, maybe clear if it was the last one?
      }
      onUpdate();
    } catch (error: any) {
      alert("Error: " + error.message);
    } finally {
      setProcessing(null);
    }
  };

  const handleProcessAll = async () => {
    if (filteredBookings.length === 0) return;
    
    const confirmMsg = `Are you sure you want to process ${filteredBookings.length} items?`;
    if (!window.confirm(confirmMsg)) return;

    setProcessing('all');
    try {
      for (const booking of filteredBookings) {
        const settings = rowSettings[booking.id];
        if (!settings) continue;

        await fetch('/api/bookings/process', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            booking_id: booking.id,
            type: settings.type,
            target_store_id: settings.store,
            sale_price: 0,
            process_quantity: settings.qty
          })
        });
      }
      alert("Bulk processing complete!");
      onUpdate();
    } catch (error: any) {
      alert("Error during bulk processing: " + error.message);
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-8 border-t-4 border-t-orange-600 shadow-xl max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8 border-b pb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600">
              <ArrowLeftRight size={24} />
            </div>
            <div>
              <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">Advanced Booking Manager</h3>
              <p className="text-gray-500 text-sm font-medium">Partial processing, splits, and multi-store transfers</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Panel: Search & Filters */}
          <div className="lg:col-span-1 space-y-6 border-r pr-8">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Search Client</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="Type client name..."
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-sm font-bold focus:ring-2 ring-orange-500/20 transition-all"
                    value={searchClient}
                    onChange={e => setSearchClient(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Select Client</label>
                <select 
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-sm font-bold focus:ring-2 ring-orange-500/20 transition-all"
                  value={selectedClient}
                  onChange={e => setSelectedClient(e.target.value)}
                >
                  <option value="">All Clients</option>
                  {uniqueClients.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Select Sales Person</label>
                <select 
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none text-sm font-bold focus:ring-2 ring-orange-500/20 transition-all"
                  value={selectedSalesPerson}
                  onChange={e => setSelectedSalesPerson(e.target.value)}
                >
                  <option value="">All Sales Persons</option>
                  {uniqueSalesPersons.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <button 
                onClick={() => {
                  setSearchClient('');
                  setSelectedClient('');
                  setSelectedSalesPerson('');
                }}
                className="w-full py-3 bg-gray-100 text-gray-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-200 transition-all"
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* Right Panel: Booking List with Individual Controls */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between px-2">
              <h4 className="text-xs font-black text-gray-900 uppercase tracking-wider">Pending Items</h4>
              <span className="text-[10px] font-bold text-gray-400 uppercase">{filteredBookings.length} Bookings Found</span>
            </div>

            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
              {filteredBookings.length > 0 ? (
                filteredBookings.map((b: any) => {
                  const settings = rowSettings[b.id] || { qty: b.quantity, type: 'SALE', store: '' };
                  return (
                    <div key={b.id} className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all group">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        {/* Info */}
                        <div className="md:col-span-5 flex items-center gap-4">
                          <div className="w-32 h-20 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 overflow-hidden border border-gray-100 shrink-0 shadow-sm">
                            {b.image_url ? (
                              <img 
                                src={b.image_url} 
                                alt="" 
                                className="w-full h-full object-contain cursor-pointer hover:scale-105 transition-transform" 
                                onClick={() => setSelectedImage(b.image_url)}
                                referrerPolicy="no-referrer" 
                              />
                            ) : (
                              <Box size={24} />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-black text-gray-900 uppercase truncate">{b.model_no}</p>
                              <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-[10px] font-black rounded-full uppercase tracking-tighter">Booked: {b.quantity} pc</span>
                            </div>
                            <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5">
                              <span className="text-xs font-bold text-blue-600 uppercase bg-blue-50 px-1.5 py-0.5 rounded">Col: {b.leather_colour || 'NA'}</span>
                              <span className="text-xs font-bold text-emerald-600 uppercase bg-emerald-50 px-1.5 py-0.5 rounded">Cat: {b.product_category || 'NA'}</span>
                              <span className="text-xs font-bold text-purple-600 uppercase bg-purple-50 px-1.5 py-0.5 rounded">Type: {b.leather_type || 'NA'}</span>
                              <span className="text-xs font-bold text-orange-600 uppercase bg-orange-50 px-1.5 py-0.5 rounded">L.Cat: {b.leather_category || 'NA'}</span>
                              <span className="text-xs font-bold text-pink-600 uppercase bg-pink-50 px-1.5 py-0.5 rounded">Item Col: {b.item_colour || 'NA'}</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-3 mt-2">
                              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                                <Users size={12} /> Client: <span className="text-gray-900">{b.customer_name}</span>
                              </p>
                              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                                <UserIcon size={12} /> Sls: <span className="text-gray-900">{b.sales_person_name}</span>
                              </p>
                              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
                                <Calendar size={12} /> Date: <span className="text-gray-900">{b.booking_date}</span>
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Controls */}
                        <div className="md:col-span-5 grid grid-cols-3 gap-3">
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase">Process Qty</label>
                            <input 
                              type="number" 
                              max={b.quantity}
                              min={1}
                              className="w-full px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-black outline-none focus:ring-2 ring-orange-500/20"
                              value={settings.qty}
                              onChange={e => updateRow(b.id, { qty: parseInt(e.target.value) || 0 })}
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase">Action</label>
                            <select 
                              className="w-full px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-black outline-none"
                              value={settings.type}
                              onChange={e => updateRow(b.id, { type: e.target.value })}
                            >
                              <option value="SALE">SALE</option>
                              <option value="TRANSFER">TRF</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 uppercase">Target Store</label>
                            <select 
                              disabled={settings.type !== 'TRANSFER'}
                              className={`w-full px-2 py-1.5 border rounded-lg text-xs font-black outline-none ${settings.type === 'TRANSFER' ? 'bg-white border-orange-200' : 'bg-gray-100 border-gray-200 text-gray-400'}`}
                              value={settings.store}
                              onChange={e => updateRow(b.id, { store: e.target.value })}
                            >
                              <option value="">--</option>
                              {STORES.filter(s => s !== 'BOOKING').map(s => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Action */}
                        <div className="md:col-span-2">
                          <button 
                            onClick={() => handleProcessItem(b)}
                            disabled={processing !== null}
                            className={`w-full py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                              processing === b.id 
                                ? "bg-gray-100 text-gray-400" 
                                : "bg-orange-100 text-orange-600 hover:bg-orange-600 hover:text-white"
                            }`}
                          >
                            {processing === b.id ? <RefreshCw className="animate-spin mx-auto" size={14} /> : "Process"}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="h-[300px] flex flex-col items-center justify-center text-gray-300 gap-4 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-100">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm">
                    <Search size={32} />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-black text-gray-400 uppercase tracking-widest">No Bookings Loaded</p>
                    <p className="text-[10px] font-medium text-gray-400">Search for a client on the left to begin</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
}

function MNSRPurchaseManager({ products, stores, onUpdate, setActiveTab }: any) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentForm, setCurrentForm] = useState({
    product_id: '',
    model_no: '',
    leather_colour: '',
    store_id: 'MNSR GD',
    from_store_id: '',
    quantity: '',
    purchase_date: new Date().toISOString().split('T')[0],
    remarks: ''
  });
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [matchingProducts, setMatchingProducts] = useState<any[]>([]);

  const handleModelChange = (modelNo: string) => {
    setCurrentForm({ ...currentForm, model_no: modelNo });
    if (!modelNo.trim()) {
      setMatchingProducts([]);
      return;
    }

    const matches = products.filter((p: any) => p.model_no.toLowerCase().includes(modelNo.toLowerCase()));
    setMatchingProducts(matches.slice(0, 15));
  };

  const selectProduct = (product: any) => {
    const newItem = { 
      ...currentForm, 
      id: Date.now() + Math.random(),
      product_id: product.id.toString(),
      model_no: product.model_no,
      leather_colour: product.leather_colour || '',
      store_name: 'MNSR GD',
      store_id: 'MNSR GD',
      image_url: product.image_url,
      product_category: product.product_category,
      leather_category: product.leather_category,
      leather_type: product.leather_type,
      item_colour: product.item_colour,
      spec_2: product.spec_2,
      rdp: product.rdp,
      quantity: '1',
      remarks: ''
    };
    setItems([...items, newItem]);
    setSelectedProduct(product);
    
    // Clear search string & matches so user can input another item instantly
    setCurrentForm(prev => ({
      ...prev,
      model_no: '',
      product_id: '',
      leather_colour: ''
    }));
    setMatchingProducts([]);
  };

  const updateItem = (id: number, field: string, value: any) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const removeItem = (id: number) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleSubmit = async () => {
    if (items.length === 0) {
      alert("Add at least one item to purchase");
      return;
    }
    
    setLoading(true);
    try {
      const res = await fetch('/api/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(items.map(item => ({
          ...item,
          from_store_id: currentForm.from_store_id,
          purchase_date: currentForm.purchase_date,
          remarks_2: item.remarks || currentForm.remarks || '',
          remarks: item.remarks || currentForm.remarks || '',
          quantity: Number(item.quantity)
        })))
      });
      
      if (res.ok) {
        onUpdate();
        setItems([]);
        alert("MNSR Purchase recorded successfully!");
        setActiveTab('mnsr-report');
      } else {
        const data = await res.json();
        throw new Error(data.error || "Failed to record purchase");
      }
    } catch (error: any) {
      alert("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-green-600 uppercase tracking-tight">MNSR Purchase Entry</h2>
        <button onClick={() => setActiveTab('mnsr-report')} className="px-4 py-2 bg-green-100 text-green-600 rounded-lg text-xs font-bold hover:bg-green-200 transition-all flex items-center gap-2">
          <ClipboardList size={16} />
          View MNSR Report
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-6 border-t-4 border-t-green-600 shadow-lg">
            <h3 className="text-sm font-black text-gray-900 uppercase mb-4 border-b pb-2">Product Selection</h3>
            <div className="space-y-4">
              <div className="relative">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Search Model No:</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input 
                    type="text" 
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 transition-all font-bold text-gray-900"
                    placeholder="Type model number..."
                    value={currentForm.model_no}
                    onChange={(e) => handleModelChange(e.target.value)}
                  />
                </div>
                
                {matchingProducts.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-2xl z-50 max-h-64 overflow-y-auto p-2">
                    {matchingProducts.map((p: any) => (
                      <button key={p.id} type="button" onClick={() => selectProduct(p)} className="w-full flex items-center gap-3 p-2 hover:bg-green-50 rounded-xl transition-all text-left group">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border border-gray-100">
                          {p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" /> : <Box className="w-full h-full p-2 text-gray-300" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-black text-gray-900 truncate uppercase">{p.model_no}</p>
                          <p className="text-[10px] text-gray-500 truncate uppercase">{p.leather_colour} | {p.leather_type}</p>
                        </div>
                        <Plus size={16} className="text-gray-300 group-hover:text-green-600" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {selectedProduct && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-4 bg-green-50 rounded-2xl border border-green-100">
                  <span className="text-[9px] font-black uppercase text-green-700 tracking-wider block mb-2 font-mono">Last Added Product</span>
                  <div className="flex gap-4">
                    <div className="w-20 h-20 bg-white rounded-xl overflow-hidden border border-green-200 flex-shrink-0 shadow-sm">
                      {selectedProduct.image_url ? (
                        <img src={selectedProduct.image_url} alt="" className="w-full h-full object-contain cursor-pointer" onClick={() => setSelectedImage(selectedProduct.image_url)} referrerPolicy="no-referrer" />
                      ) : (
                        <Box className="w-full h-full p-4 text-gray-200" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black text-green-900 uppercase truncate">{selectedProduct.model_no}</p>
                      <div className="mt-1 space-y-0.5">
                        <p className="text-[10px] text-green-700 font-bold uppercase">{selectedProduct.product_category}</p>
                        <p className="text-[10px] text-green-600 uppercase">{selectedProduct.leather_colour}</p>
                        <p className="text-[10px] text-green-600 uppercase">{selectedProduct.leather_type}</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Ctnr No:</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 font-bold text-gray-900"
                    value={currentForm.from_store_id}
                    onChange={(e) => setCurrentForm({ ...currentForm, from_store_id: e.target.value })}
                    placeholder="Container Number"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Date:</label>
                  <input 
                    type="date" 
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 font-bold text-gray-900"
                    value={currentForm.purchase_date}
                    onChange={(e) => setCurrentForm({ ...currentForm, purchase_date: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Remarks (Fixed):</label>
                <textarea 
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 font-bold text-gray-900 text-xs"
                  rows={2}
                  value={currentForm.remarks}
                  onChange={(e) => setCurrentForm({ ...currentForm, remarks: e.target.value })}
                  placeholder="Purchase remarks..."
                />
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="h-full flex flex-col border-t-4 border-t-green-600 shadow-lg overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-white flex items-center justify-between">
              <h3 className="text-sm font-black text-gray-900 uppercase">Items to Purchase (MNSR GD)</h3>
              <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-black uppercase">
                {items.length} Items Selected
              </span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[400px]">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                  <Package size={48} className="opacity-20" />
                  <p className="text-sm font-bold italic">No items added yet. Search and select products to begin.</p>
                </div>
              ) : (
                <AnimatePresence>
                  {items.map((item) => (
                    <motion.div key={item.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex items-center gap-4 p-3 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-all group">
                      <div className="w-16 h-16 bg-gray-50 rounded-xl overflow-hidden border border-gray-100 flex-shrink-0">
                        {item.image_url ? <img src={item.image_url} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" /> : <Box className="w-full h-full p-3 text-gray-200" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black text-gray-900 uppercase truncate">{item.model_no}</p>
                        <p className="text-[10px] text-gray-500 uppercase font-bold">{item.leather_colour} | {item.leather_type}</p>
                        <p className="text-[10px] text-blue-600 font-bold uppercase mt-1">Store: {item.store_id}</p>
                      </div>
                      <div className="w-20">
                        <label className="block text-[8px] font-black text-gray-400 uppercase mb-1">Quantity:</label>
                        <input 
                          type="number" 
                          min="1"
                          className="w-full px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-green-500 font-black text-center text-sm"
                          value={item.quantity}
                          onChange={(e) => updateItem(item.id, 'quantity', e.target.value)}
                        />
                      </div>
                      <div className="flex-1 min-w-[120px]">
                        <label className="block text-[8px] font-black text-gray-400 uppercase mb-1">Remarks:</label>
                        <input 
                          type="text" 
                          placeholder="Item remark..."
                          className="w-full px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-green-500 text-xs font-bold text-gray-850"
                          value={item.remarks || ''}
                          onChange={(e) => updateItem(item.id, 'remarks', e.target.value)}
                        />
                      </div>
                      <button onClick={() => removeItem(item.id)} className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all self-end mb-1">
                        <Trash2 size={18} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            <div className="p-6 bg-gray-50 border-t border-gray-100">
              <button 
                onClick={handleSubmit}
                disabled={loading || items.length === 0}
                className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-3 ${
                  loading || items.length === 0 
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                    : 'bg-green-600 text-white hover:bg-green-700 hover:shadow-green-200'
                }`}
              >
                {loading ? <RefreshCw size={20} className="animate-spin" /> : <Save size={20} />}
                {loading ? 'Processing...' : 'Complete MNSR Purchase'}
              </button>
            </div>
          </Card>
        </div>
      </div>

      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
}

function MNSRSaleManager({ products, stores, onUpdate, setActiveTab }: any) {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [matchingProducts, setMatchingProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isTrf, setIsTrf] = useState(false);
  const [formData, setFormData] = useState({
    customer_name: '',
    sales_person_name: '',
    to_store_id: '',
    mnsr_ref: '',
    sale_date: new Date().toISOString().split('T')[0]
  });
  const [activity, setActivity] = useState<any[]>([]);

  const fetchActivity = async () => {
    try {
      const res = await fetch('/api/mnsr/activity');
      if (res.ok) {
        const data = await res.json();
        setActivity(data);
      }
    } catch (e) {
      console.error("Failed to fetch MNSR activity in SaleManager:", e);
    }
  };

  useEffect(() => {
    fetchActivity();
  }, []);

  const handleModelChange = (val: string) => {
    setSearchTerm(val);
    if (val.length > 1) {
      const matches = products.filter((p: any) => 
        p.model_no.toLowerCase().includes(val.toLowerCase())
      );
      setMatchingProducts(matches.slice(0, 10));
    } else {
      setMatchingProducts([]);
    }
  };

  const selectProduct = (product: any) => {
    const newItem = {
      id: Date.now() + Math.random(),
      product_id: product.id.toString(),
      model_no: product.model_no,
      leather_colour: product.leather_colour || '',
      image_url: product.image_url,
      product_category: product.product_category,
      leather_category: product.leather_category,
      leather_type: product.leather_type,
      item_colour: product.item_colour,
      spec_2: product.spec_2,
      rdp: product.rdp,
      quantity: '1',
      purchase_id: '',
      mnsr_ref_override: ''
    };
    setItems([...items, newItem]);
    setSelectedProduct(null);
    setSearchTerm('');
    setMatchingProducts([]);
  };

  const updateItem = (id: number, field: string, value: any) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const removeItem = (id: number) => {
    setItems(items.filter(item => item.id !== id));
  };

  const handleSubmit = async () => {
    if (items.length === 0) {
      alert("Add at least one item");
      return;
    }

    if (isTrf && !formData.to_store_id) {
      alert("Please select destination store for transfer");
      return;
    }

    setLoading(true);
    try {
      if (isTrf) {
        // Handle Transfer - Send all items in one request
        const res = await fetch('/api/transfers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            transfers: items.map(item => ({
              product_id: item.product_id,
              from_store_id: 'MNSR GD',
              to_store_id: formData.to_store_id,
              quantity: Number(item.quantity),
              transfer_date: formData.sale_date,
              is_gmat: 0,
              gmat_remarks: 'MNSR Transfer',
              mnsr_ref: item.mnsr_ref_override || formData.mnsr_ref,
              purchase_id: item.purchase_id || null,
              rdp: item.rdp || 0,
              amount: (Number(item.quantity) * (parseFloat(item.rdp) || 0))
            }))
          })
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Transfer failed");
        }
      } else {
        // Handle Sale
        for (const item of items) {
          const res = await fetch('/api/sales', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              product_id: item.product_id,
              store_id: 'MNSR GD',
              quantity: Number(item.quantity),
              sale_price: 0,
              customer_name: formData.customer_name,
              sales_person_name: formData.sales_person_name,
              sale_date: formData.sale_date,
              mnsr_ref: item.mnsr_ref_override || formData.mnsr_ref,
              purchase_id: item.purchase_id || null
            })
          });
          if (!res.ok) {
            const data = await res.json();
            throw new Error(data.error || "Sale failed for " + item.model_no);
          }
        }
      }

      onUpdate();
      setItems([]);
      alert(isTrf ? "Transfers recorded successfully!" : "Sales recorded successfully!");
      setActiveTab('mnsr-report');
    } catch (error: any) {
      alert("Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-blue-600 uppercase tracking-tight">MNSR Sale / Transfer Entry</h2>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
            <button 
              onClick={() => setIsTrf(false)}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase transition-all ${!isTrf ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Sale
            </button>
            <button 
              onClick={() => setIsTrf(true)}
              className={`px-4 py-2 rounded-lg text-xs font-black uppercase transition-all ${isTrf ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Transfer
            </button>
          </div>
          <button onClick={() => setActiveTab('mnsr-report')} className="px-4 py-2 bg-blue-100 text-blue-600 rounded-lg text-xs font-bold hover:bg-blue-200 transition-all flex items-center gap-2">
            <ClipboardList size={16} />
            View MNSR Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card className="p-6 border-t-4 border-t-blue-600 shadow-lg">
            <h3 className="text-sm font-black text-gray-900 uppercase mb-4 border-b pb-2">Entry Details</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Date:</label>
                <input 
                  type="date" 
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-gray-900"
                  value={formData.sale_date}
                  onChange={(e) => setFormData({ ...formData, sale_date: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Reference (MNSR Ref):</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-gray-900"
                  value={formData.mnsr_ref}
                  onChange={(e) => setFormData({ ...formData, mnsr_ref: e.target.value })}
                  placeholder="Enter From/Supplier Ref"
                />
              </div>

              {!isTrf ? (
                <>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Client Name:</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-gray-900"
                      value={formData.customer_name}
                      onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                      placeholder="Enter Client Name"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Sales Person:</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-gray-900"
                      value={formData.sales_person_name}
                      onChange={(e) => setFormData({ ...formData, sales_person_name: e.target.value })}
                      placeholder="Enter Sales Person"
                    />
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">To Store:</label>
                  <select 
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-gray-900"
                    value={formData.to_store_id}
                    onChange={(e) => setFormData({ ...formData, to_store_id: e.target.value })}
                  >
                    <option value="">Select Destination Store</option>
                    {stores.filter((s: any) => s.id !== 'MNSR GD').map((s: any) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="relative pt-4 border-t">
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Search Model No:</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input 
                    type="text" 
                    className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all font-bold text-gray-900"
                    placeholder="Type model number..."
                    value={searchTerm}
                    onChange={(e) => handleModelChange(e.target.value)}
                  />
                </div>
                
                {matchingProducts.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-2xl z-50 max-h-64 overflow-y-auto p-2">
                    {matchingProducts.map((p: any) => (
                      <button key={p.id} onClick={() => selectProduct(p)} className="w-full flex items-center gap-3 p-2 hover:bg-blue-50 rounded-xl transition-all text-left group">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0 border border-gray-100">
                          {p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" /> : <Box className="w-full h-full p-2 text-gray-300" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-black text-gray-900 truncate uppercase">{p.model_no}</p>
                          <p className="text-[10px] text-gray-500 truncate uppercase">{p.leather_colour} | {p.leather_type}</p>
                        </div>
                        <Plus size={16} className="text-gray-300 group-hover:text-blue-600" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2">
          <Card className="h-full flex flex-col border-t-4 border-t-blue-600 shadow-lg overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-white flex items-center justify-between">
              <h3 className="text-sm font-black text-gray-900 uppercase">Items to {isTrf ? 'Transfer' : 'Sale'} (From MNSR GD)</h3>
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-black uppercase">
                {items.length} Items Selected
              </span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[400px]">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
                  <Package size={48} className="opacity-20" />
                  <p className="text-sm font-bold italic">No items added yet. Search and select products to begin.</p>
                </div>
              ) : (
                <AnimatePresence>
                  {items.map((item) => (
                    <motion.div key={item.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex items-center gap-4 p-3 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-all group">
                      <div className="w-16 h-16 bg-gray-50 rounded-xl overflow-hidden border border-gray-100 flex-shrink-0">
                        {item.image_url ? <img src={item.image_url} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" /> : <Box className="w-full h-full p-3 text-gray-200" />}
                      </div>
                      <div className="flex-1 min-w-0 space-y-2">
                        <div>
                          <p className="text-xs font-black text-gray-900 uppercase truncate">{item.model_no}</p>
                          <p className="text-[10px] text-gray-500 uppercase font-bold">{item.leather_colour} | {item.leather_type}</p>
                        </div>
                        {(() => {
                          const itemPurchases = activity.filter((act: any) => 
                            String(act.product_id) === String(item.product_id) && 
                            act.balance_qty > 0 &&
                            !act.id.includes('-tx-')
                          );
                          if (itemPurchases.length > 0) {
                            return (
                              <div className="w-full">
                                <label className="block text-[8px] font-black text-blue-500 uppercase mb-0.5">Selection (Remarks / Ctnr):</label>
                                <select
                                  value={item.purchase_id || ''}
                                  onChange={(e) => {
                                    const selectedId = e.target.value;
                                    if (!selectedId) {
                                      updateItem(item.id, 'purchase_id', '');
                                      updateItem(item.id, 'mnsr_ref_override', '');
                                    } else {
                                      const matchedPurchase = itemPurchases.find((p: any) => String(p.purchase_id) === String(selectedId));
                                      if (matchedPurchase) {
                                        updateItem(item.id, 'purchase_id', matchedPurchase.purchase_id);
                                        updateItem(item.id, 'mnsr_ref_override', matchedPurchase.from_store_id || matchedPurchase.supplier || '');
                                      }
                                    }
                                  }}
                                  className="w-full text-[10px] font-bold px-2 py-1 bg-blue-50 border border-blue-200 text-blue-900 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                  <option value="">Default (Use General Ref in Left Panel)</option>
                                  {itemPurchases.map((p: any) => (
                                    <option key={p.purchase_id} value={p.purchase_id}>
                                      {p.from_store_id || p.supplier} (Bal: {p.balance_qty}){p.remarks_2 || p.remarks ? ` | Remarks: ${p.remarks_2 || p.remarks}` : ''}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            );
                          }
                          return null;
                        })()}
                      </div>
                      <div className="w-24">
                        <label className="block text-[8px] font-black text-gray-400 uppercase mb-1">Quantity:</label>
                        <input 
                          type="number" 
                          min="1"
                          className="w-full px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 font-black text-center text-sm"
                          value={item.quantity}
                          onChange={(e) => updateItem(item.id, 'quantity', e.target.value)}
                        />
                      </div>
                      <button onClick={() => removeItem(item.id)} className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                        <Trash2 size={18} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            <div className="p-6 bg-gray-50 border-t border-gray-100">
              <button 
                onClick={handleSubmit}
                disabled={loading || items.length === 0}
                className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-3 ${
                  loading || items.length === 0 
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                    : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-200'
                }`}
              >
                {loading ? <RefreshCw size={20} className="animate-spin" /> : <Save size={20} />}
                {loading ? 'Processing...' : `Complete MNSR ${isTrf ? 'Transfer' : 'Sale'}`}
              </button>
            </div>
          </Card>
        </div>
      </div>

      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
}

function MNSRReport({ 
  stores, 
  onUpdate, 
  products,
  setActiveTab,
  selectedContainerFromReport,
  setSelectedContainerFromReport
}: any) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [editingRemarks, setEditingRemarks] = useState<{id: string, value: string, purchase_id: number} | null>(null);
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{type: 'success' | 'error', msg: string} | null>(null);
  const [showChart, setShowChart] = useState(false);
  const [showActionButtons, setShowActionButtons] = useState(true);
  const [showOutModal, setShowOutModal] = useState(false);
  const [showTrfModal, setShowTrfModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState<any>(null);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [outForm, setOutForm] = useState({
    model_no: '',
    product_id: '',
    purchase_id: '',
    ctnr_no: '',
    quantity: 1,
    customer_name: '',
    sales_person_name: '',
    sale_date: new Date().toISOString().split('T')[0],
    remarks: ''
  });
  const [trfForm, setTrfForm] = useState({
    model_no: '',
    product_id: '',
    purchase_id: '',
    ctnr_no: '',
    quantity: 1,
    to_store_id: '',
    transfer_date: new Date().toISOString().split('T')[0],
    remarks: ''
  });
  const [availableContainers, setAvailableContainers] = useState<any[]>([]);
  const [matchingProducts, setMatchingProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const fetchActivity = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/mnsr/activity');
      if (res.ok) {
        const data = await res.json();
        setActivity(data);
      }
    } catch (error) {
      console.error("Failed to fetch MNSR activity:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivity();
  }, []);

  const handleModelSearch = (val: string, type: 'out' | 'trf') => {
    if (type === 'out') {
      setOutForm({ ...outForm, model_no: val, product_id: '', purchase_id: '', ctnr_no: '' });
    } else {
      setTrfForm({ ...trfForm, model_no: val, product_id: '', purchase_id: '', ctnr_no: '' });
    }
    setSelectedProduct(null);
    setAvailableContainers([]);
    
    if (!val.trim()) {
      setMatchingProducts([]);
      return;
    }
    const matches = products.filter((p: any) => p.model_no.toLowerCase().includes(val.toLowerCase()));
    setMatchingProducts(matches);
  };

  const selectProductForAction = (product: any, type: 'out' | 'trf') => {
    if (type === 'out') {
      setOutForm({ ...outForm, model_no: product.model_no, product_id: product.id });
    } else {
      setTrfForm({ ...trfForm, model_no: product.model_no, product_id: product.id });
    }
    setSelectedProduct(product);
    
    // Find available containers from activity
    // We need to group activity by purchase_id and sum up quantities to get real balance
    // Actually, the activity data already has balance_qty for each purchase row
    const containers = activity.filter((item: any) => 
      item.product_id === product.id && 
      item.balance_qty > 0 &&
      !item.id.includes('-tx-') // Only base purchase rows or final balance rows
    ).map(item => ({
      purchase_id: item.purchase_id,
      ctnr_no: item.from_store_id || item.supplier,
      balance: item.balance_qty,
      purchase_date: item.purchase_date,
      remarks: item.remarks_2 || item.remarks || ''
    }));
    
    // Deduplicate by purchase_id (keep the one with latest balance)
    const uniqueContainers = Array.from(new Map(containers.map(c => [c.purchase_id, c])).values());
    setAvailableContainers(uniqueContainers);
  };

  const handleOutSubmit = async () => {
    if (!outForm.product_id || !outForm.purchase_id || !outForm.customer_name) {
      setStatus({ type: 'error', msg: "Please select a product, container and enter client name" });
      return;
    }
    
    const container = availableContainers.find(c => c.purchase_id === outForm.purchase_id);
    if (container && outForm.quantity > container.balance) {
      setStatus({ type: 'error', msg: `Insufficient balance in container. Available: ${container.balance}` });
      return;
    }

    setSubmitting(true);
    setStatus(null);
    console.log("Submitting MNSR OUT:", {
      product_id: outForm.product_id,
      store_id: 'MNSR GD',
      quantity: Number(outForm.quantity),
      mnsr_ref: outForm.ctnr_no
    });
    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: outForm.product_id,
          store_id: 'MNSR GD',
          quantity: Number(outForm.quantity),
          sale_price: 0,
          customer_name: outForm.customer_name,
          sales_person_name: outForm.sales_person_name,
          sale_date: outForm.sale_date,
          mnsr_ref: outForm.ctnr_no,
          remarks: outForm.remarks,
          purchase_id: outForm.purchase_id
        })
      });
      
      const result = await res.json();
      if (res.ok) {
        setStatus({ type: 'success', msg: "Out entry recorded successfully!" });
        setTimeout(() => {
          setShowOutModal(false);
          fetchActivity();
          onUpdate();
          setStatus(null);
        }, 1500);
      } else {
        setStatus({ type: 'error', msg: result.error || "Failed to record out entry" });
      }
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', msg: "A network error occurred. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrfSubmit = async () => {
    if (!trfForm.product_id || !trfForm.purchase_id || !trfForm.to_store_id) {
      setStatus({ type: 'error', msg: "Please select a product, container and destination store" });
      return;
    }

    const container = availableContainers.find(c => c.purchase_id === trfForm.purchase_id);
    if (container && trfForm.quantity > container.balance) {
      setStatus({ type: 'error', msg: `Insufficient balance in container. Available: ${container.balance}` });
      return;
    }

    setSubmitting(true);
    setStatus(null);
    console.log("Submitting MNSR TRF:", {
      product_id: trfForm.product_id,
      from_store_id: 'MNSR GD',
      to_store_id: trfForm.to_store_id,
      quantity: Number(trfForm.quantity),
      mnsr_ref: trfForm.ctnr_no
    });
    try {
      const res = await fetch('/api/transfers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transfers: [{
            product_id: trfForm.product_id,
            from_store_id: 'MNSR GD',
            to_store_id: trfForm.to_store_id,
            quantity: Number(trfForm.quantity),
            transfer_date: trfForm.transfer_date,
            mnsr_ref: trfForm.ctnr_no,
            remarks: trfForm.remarks,
            is_gmat: 0,
            rdp: 0,
            amount: 0,
            purchase_id: trfForm.purchase_id
          }]
        })
      });
      
      const result = await res.json();
      if (res.ok) {
        setStatus({ type: 'success', msg: "Transfer recorded successfully!" });
        setTimeout(() => {
          setShowTrfModal(false);
          fetchActivity();
          onUpdate();
          setStatus(null);
        }, 1500);
      } else {
        setStatus({ type: 'error', msg: result.error || "Failed to record transfer" });
      }
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', msg: "A network error occurred. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredActivity = activity.filter((item: any) => {
    const search = searchTerm.toLowerCase();
    return (
      item.model_no.toLowerCase().includes(search) ||
      (item.spec_2 || '').toLowerCase().includes(search) ||
      (item.product_category || '').toLowerCase().includes(search) ||
      (item.leather_colour || '').toLowerCase().includes(search) ||
      (item.item_colour || '').toLowerCase().includes(search) ||
      (item.from_store_id || '').toLowerCase().includes(search) ||
      (item.supplier || '').toLowerCase().includes(search) ||
      (item.customer_name || '').toLowerCase().includes(search)
    );
  });

  const handleDeleteTransaction = async (tx: any) => {
    if (!window.confirm(`Are you sure you want to delete this ${tx.txType}? This will adjust stock automatically.`)) return;
    
    const url = tx.txType === 'SALE' ? `/api/sales/${tx.id}` : `/api/transfers/${tx.id}`;
    try {
      const res = await fetch(url, { method: 'DELETE' });
      if (res.ok) {
        await fetchActivity();
        onUpdate();
        // Update local state for modal
        const updatedTx = selectedHistory.transactions.filter((t: any) => !(String(t.id) === String(tx.id) && t.txType === tx.txType));
        const soldQty = updatedTx.reduce((sum: number, t: any) => sum + t.quantity, 0);
        setSelectedHistory({
          ...selectedHistory,
          transactions: updatedTx,
          sold_qty: soldQty,
          balance_qty: selectedHistory.purchase_qty - soldQty
        });
      } else {
        const errorData = await res.json();
        alert(`Failed to delete: ${errorData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("Failed to delete transaction:", error);
      alert("Network error while deleting transaction.");
    }
  };

  const handleUpdateTransaction = async () => {
    if (!editingTransaction) return;
    
    const url = editingTransaction.txType === 'SALE' ? `/api/sales/${editingTransaction.id}` : `/api/transfers/${editingTransaction.id}`;
    try {
      const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingTransaction)
      });
      
      if (res.ok) {
        fetchActivity();
        onUpdate();
        setEditingTransaction(null);
        // Refresh modal data
        const res2 = await fetch('/api/mnsr/activity');
        if (res2.ok) {
          const data = await res2.json();
          const updatedItem = data.find((a: any) => a.id === selectedHistory.id);
          if (updatedItem) setSelectedHistory(updatedItem);
        }
      } else {
        const err = await res.json();
        alert(err.error || "Failed to update transaction");
      }
    } catch (error) {
      console.error("Failed to update transaction:", error);
    }
  };

  const totalQuantity = filteredActivity.reduce((sum: number, item: any) => sum + (item.balance_qty || 0), 0);
  const totalBalanceAmount = filteredActivity.reduce((sum: number, item: any) => {
    const qty = Number(item.balance_qty || 0);
    const rdp = Number(item.rdp || 0);
    return sum + (qty * rdp);
  }, 0);

  const getDisplayDate = (item: any) => {
    if (item.transactions && item.transactions.length > 0) {
      // Find the absolute latest transaction date
      const sorted = [...item.transactions].sort((a: any, b: any) => 
        new Date(b.txDate).getTime() - new Date(a.txDate).getTime()
      );
      return sorted[0].txDate;
    }
    return item.purchase_date;
  };

  const chartData = filteredActivity.slice(0, 20).map((p: any) => ({
    name: p.spec_2 || p.model_no,
    qty: p.purchase_qty
  }));

  const handleUpdateRemarks = async (purchase_id: string | number) => {
    if (!editingRemarks) return;
    try {
      const isTransfer = String(purchase_id).startsWith('it-');
      const realId = isTransfer ? String(purchase_id).replace('it-', '') : purchase_id;
      const url = isTransfer ? `/api/transfers/${realId}/remarks` : `/api/purchases/${realId}`;
      
      const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ remarks_2: editingRemarks.value })
      });
      if (res.ok) {
        fetchActivity();
        setEditingRemarks(null);
      }
    } catch (error) {
      console.error("Failed to update remarks:", error);
    }
  };

  const handleExportPDF = async () => {
    const doc = new jsPDF('l', 'mm', 'a4');
    doc.setFontSize(18);
    doc.text('MNSR GD ACTIVITY REPORT', 14, 22);
    doc.setFontSize(11);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

    const tableData = await Promise.all(filteredActivity.map(async (item: any, idx: number) => {
      let base64 = '';
      if (item.image_url) {
        try { base64 = await getBase64ImageFromURL(item.image_url); } catch (e) {}
      }
      return {
        row: [
          item.from_store_id || item.supplier || 'NA',
          '', // Image
          item.spec_2 || item.model_no,
          item.leather_colour,
          item.product_category,
          item.purchase_qty,
          item.balance_qty,
          item.rdp || '0',
          `${item.transactions?.length || 0} Transactions`,
          item.remarks_2 || '-',
          new Date(getDisplayDate(item)).toLocaleDateString('en-IN')
        ],
        base64
      };
    }));

    autoTable(doc, {
      startY: 35,
      head: [['Ctnr No', 'Img', 'Model', 'Colour', 'Product Category', 'Qty', 'Balance', 'RDP', 'History', 'Remarks', 'Date']],
      body: tableData.map(d => d.row),
      didDrawCell: (data) => {
        if (data.section === 'body' && data.column.index === 1) {
          const base64 = tableData[data.row.index].base64;
          if (base64) doc.addImage(base64, 'PNG', data.cell.x + 1, data.cell.y + 1, 12, 8);
        }
      },
      styles: { fontSize: 7, cellPadding: 1 },
      columnStyles: { 1: { cellWidth: 15 } },
      headStyles: { fillColor: [22, 163, 74] }
    });
    doc.save('MNSR_Activity_Report.pdf');
  };

  const handleExportExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('MNSR Activity Report');
    worksheet.addRow(['Ctnr No', 'Img', 'Model', 'Colour', 'Product Category', 'Qty', 'Balance', 'RDP', 'History', 'Remarks', 'Date']);

    for (let i = 0; i < filteredActivity.length; i++) {
      const item = filteredActivity[i];
      const row = worksheet.addRow([
        item.from_store_id || item.supplier || 'NA',
        '',
        item.spec_2 || item.model_no,
        item.leather_colour,
        item.product_category,
        item.purchase_qty,
        item.balance_qty,
        item.rdp || '0',
        `${item.transactions?.length || 0} Transactions`,
        item.remarks_2 || '-',
        new Date(getDisplayDate(item)).toLocaleDateString('en-IN')
      ]);
      row.height = 60;
      if (item.image_url) {
        try {
          const base64 = await getBase64ImageFromURL(item.image_url);
          const imageId = workbook.addImage({ base64, extension: 'png' });
          worksheet.addImage(imageId, { tl: { col: 1, row: i + 1 }, ext: { width: 80, height: 60 } });
        } catch (e) {}
      }
    }
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'MNSR_Activity_Report.xlsx';
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {selectedContainerFromReport?.selecting && (
        <div className="bg-emerald-50 border-2 border-dashed border-emerald-300 p-4 rounded-2xl flex items-center justify-between gap-4 animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="flex items-center gap-3">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <div>
              <p className="text-sm font-black text-emerald-950 uppercase">Active Container Selection Mode</p>
              <p className="text-xs text-emerald-700 font-bold uppercase mt-0.5">Please choose a container from the table below. Its details will be imported back to the Manesar Inbound router.</p>
            </div>
          </div>
          <button
            onClick={() => {
              setSelectedContainerFromReport(null);
              setActiveTab?.('mnsr-inbound');
            }}
            className="px-4 py-2 bg-slate-800 hover:bg-rose-600 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-sm active:scale-95"
          >
            Cancel Selection
          </button>
        </div>
      )}

      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold text-green-600 uppercase">MNSR GD ACTIVITY REPORT</h2>
          <button 
            onClick={() => setShowChart(!showChart)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${showChart ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            <BarChart3 size={16} />
            {showChart ? 'Hide Analysis Chart' : 'Show Analysis Chart'}
          </button>
          <button 
            onClick={() => setShowActionButtons(!showActionButtons)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${showActionButtons ? 'bg-purple-600 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
          >
            <Eye size={16} />
            {showActionButtons ? 'Hide Actions' : 'Show Actions'}
          </button>
          {searchTerm && (
            <div className="flex items-center gap-2">
              <div className="px-4 py-2 bg-blue-50 border border-blue-100 rounded-lg flex items-center gap-2 animate-in fade-in slide-in-from-left-2 shadow-sm">
                <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest text-nowrap">Total Qty:</span>
                <span className="text-sm font-black text-blue-700">{totalQuantity}</span>
              </div>
              <div className="px-4 py-2 bg-green-50 border border-green-100 rounded-lg flex items-center gap-2 animate-in fade-in slide-in-from-left-2 shadow-sm">
                <span className="text-[10px] font-black text-green-500 uppercase tracking-widest text-nowrap">Total Amt:</span>
                <span className="text-sm font-black text-green-700">₹{totalBalanceAmount.toLocaleString('en-IN')}</span>
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          {showActionButtons && (
            <>
              <button 
                onClick={() => { setShowOutModal(true); setOutForm({ ...outForm, model_no: '', product_id: '' }); setSelectedProduct(null); }}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded text-sm font-bold hover:bg-red-700 transition-colors shadow-sm"
              >
                <LogOut size={16} /> OUT
              </button>
              <button 
                onClick={() => { setShowTrfModal(true); setTrfForm({ ...trfForm, model_no: '', product_id: '' }); setSelectedProduct(null); }}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded text-sm font-bold hover:bg-green-700 transition-colors shadow-sm"
              >
                <ArrowLeftRight size={16} /> TRF
              </button>
            </>
          )}
          <button onClick={handleExportPDF} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded text-sm font-medium hover:bg-red-700 transition-colors shadow-sm">
            <FileText size={16} /> Export to PDF
          </button>
          <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded text-sm font-medium hover:bg-green-700 transition-colors shadow-sm">
            <FileText size={16} /> Export to Excel
          </button>
        </div>
      </div>

      <Card className="p-4 bg-[#f8fafc] border-none shadow-sm">
        <div className="flex gap-4 items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search Model, Category, Colour, Ctnr or Client..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded outline-none font-medium"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={fetchActivity} className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-all">
            <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </Card>

      {/* Full Screen Chart */}
      {showChart && (
        <Card className="p-6 border-t-4 border-t-green-600 shadow-lg">
          <h3 className="text-lg font-bold text-green-600 uppercase mb-6 border-b pb-2">MNSR Purchase Analysis Chart</h3>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" fontSize={10} angle={-45} textAnchor="end" height={80} stroke="#64748b" />
                <YAxis fontSize={10} stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar dataKey="qty" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'][index % 5]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <Card className="overflow-hidden border-none shadow-sm rounded-xl">
        <div className="overflow-x-auto max-h-[calc(100vh-300px)] overflow-y-auto custom-scrollbar">
          <table className="w-full text-sm border-collapse">
            <thead className="sticky top-0 z-20 shadow-sm">
              <tr className="bg-[#f1f5f9] text-left">
                {selectedContainerFromReport?.selecting && (
                  <th className="sticky top-0 px-2 py-3 text-xs font-black text-emerald-700 bg-emerald-50 uppercase z-20 text-center border-b border-b-emerald-200">Action</th>
                )}
                <th className="sticky top-0 px-2 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Ctnr No</th>
                <th className="sticky top-0 px-2 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Img</th>
                <th className="sticky top-0 px-2 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Model</th>
                <th className="sticky top-0 px-2 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Colour</th>
                <th className="sticky top-0 px-2 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Product Category</th>
                <th className="sticky top-0 px-2 py-3 text-xs font-black text-gray-700 uppercase text-center bg-[#f1f5f9] z-20">Qty</th>
                <th className="sticky top-0 px-2 py-3 text-xs font-black text-gray-700 uppercase text-center bg-[#f1f5f9] z-20">Balance</th>
                <th className="sticky top-0 px-2 py-3 text-xs font-black text-gray-700 uppercase text-center bg-[#f1f5f9] z-20">RDP</th>
                <th className="sticky top-0 px-2 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20 text-center">Transaction History</th>
                <th className="sticky top-0 px-2 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Remarks</th>
                <th className="sticky top-0 px-2 py-3 text-xs font-black text-gray-700 uppercase bg-[#f1f5f9] z-20">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={selectedContainerFromReport?.selecting ? 12 : 11} className="py-8 text-center text-gray-400 italic">Loading activity...</td></tr>
              ) : filteredActivity.length === 0 ? (
                <tr><td colSpan={selectedContainerFromReport?.selecting ? 12 : 11} className="py-8 text-center text-gray-400 italic">No activity found</td></tr>
              ) : (
                filteredActivity.map((item: any, idx: number) => (
                  <tr key={`${item.id}`} className={`hover:bg-gray-50 transition-colors ${selectedContainerFromReport?.selecting ? 'bg-emerald-500/5 hover:bg-emerald-500/10' : ''}`}>
                    {selectedContainerFromReport?.selecting && (
                      <td className="px-2 py-3 text-center border-b border-b-emerald-100">
                        {item.balance_qty > 0 ? (
                          <button
                            onClick={() => {
                              setSelectedContainerFromReport({
                                selecting: false,
                                selected: true,
                                container: item.from_store_id || item.supplier || 'NA',
                                product_id: item.product_id,
                                purchase_id: item.purchase_id,
                                model_no: item.model_no,
                                image_url: item.image_url,
                                leather_colour: item.leather_colour,
                                item_colour: item.item_colour,
                                balance_qty: item.balance_qty,
                                rdp: item.rdp
                              });
                              setActiveTab?.('mnsr-inbound');
                            }}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] uppercase rounded-lg shadow-sm hover:shadow active:scale-95 transition-all cursor-pointer"
                          >
                            SELECT ✅
                          </button>
                        ) : (
                          <span className="text-[10px] font-bold text-gray-400 uppercase italic">No Stock</span>
                        )}
                      </td>
                    )}
                    <td className="px-2 py-3 text-sm font-black text-blue-600">{item.from_store_id || item.supplier || 'NA'}</td>
                    <td className="px-2 py-3">
                      {item.image_url ? (
                        <img 
                          src={item.image_url} 
                          alt={item.model_no} 
                          className="w-32 h-20 rounded-lg object-contain cursor-pointer shadow-md border border-gray-200 hover:scale-105 transition-transform" 
                          onClick={() => setSelectedImage(item.image_url)}
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-32 h-20 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 border border-gray-100">
                          <Box size={24} />
                        </div>
                      )}
                    </td>
                    <td className="px-2 py-3 text-sm font-black text-gray-900">
                      {(window as any).formatModelBadge ? (window as any).formatModelBadge(item.spec_2 || item.model_no) : (item.spec_2 || item.model_no)}
                    </td>
                    <td className="px-2 py-3 text-xs font-bold text-gray-600 uppercase">{item.leather_colour}</td>
                    <td className="px-2 py-3 text-xs font-bold text-gray-600 uppercase">{item.product_category}</td>
                    <td className="px-2 py-3 text-center text-sm font-black text-blue-600 bg-blue-50/30">{item.purchase_qty}</td>
                    <td className="px-2 py-3 text-center text-sm font-black text-green-600 bg-green-50/30">{item.balance_qty}</td>
                    <td className="px-2 py-3 text-center text-sm font-bold text-gray-600">{item.rdp || '0'}</td>
                    <td className="px-2 py-3 text-center">
                      <button 
                        onClick={() => { setSelectedHistory(item); setShowHistoryModal(true); }}
                        className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-all relative group"
                      >
                        <History size={16} />
                        {item.transactions?.length > 0 && (
                          <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[8px] flex items-center justify-center rounded-full font-bold">
                            {item.transactions.length}
                          </span>
                        )}
                        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-[8px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                          View History
                        </span>
                      </button>
                    </td>
                    <td className="px-2 py-3 max-w-[150px]">
                      <div className="max-h-12 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200">
                        <span className="text-gray-900 font-bold text-xs break-words">{item.remarks_2 || ''}</span>
                      </div>
                    </td>
                    <td className="px-2 py-3 text-xs font-bold text-gray-500">{new Date(getDisplayDate(item)).toLocaleDateString('en-IN')}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Transaction History Modal */}
      <AnimatePresence>
        {showHistoryModal && selectedHistory && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-blue-50">
                <div>
                  <h3 className="text-lg font-black text-blue-600 uppercase tracking-tight flex items-center gap-2">
                    <History size={20} /> Transaction History
                  </h3>
                  <p className="text-[10px] text-blue-400 font-bold uppercase mt-1">
                    Container: {selectedHistory.from_store_id || selectedHistory.supplier} | Model: {selectedHistory.model_no}
                  </p>
                </div>
                <button onClick={() => setShowHistoryModal(false)} className="p-2 hover:bg-blue-100 rounded-full text-blue-600 transition-all">
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-6 max-h-[70vh] overflow-y-auto">
                <table className="w-full text-[11px] border-collapse">
                  <thead>
                    <tr className="bg-gray-50 text-left">
                      <th className="px-4 py-3 font-black text-gray-400 uppercase tracking-widest">Sr No.</th>
                      <th className="px-4 py-3 font-black text-gray-400 uppercase tracking-widest">Type</th>
                      <th className="px-4 py-3 font-black text-gray-400 uppercase tracking-widest text-left">Client / Remarks</th>
                      <th className="px-4 py-3 font-black text-gray-400 uppercase tracking-widest">Sls Name</th>
                      <th className="px-4 py-3 font-black text-gray-400 uppercase tracking-widest text-left">Destination</th>
                      <th className="px-4 py-3 font-black text-gray-400 uppercase tracking-widest text-center">Qty</th>
                      <th className="px-4 py-3 font-black text-gray-400 uppercase tracking-widest text-right">Date</th>
                      <th className="px-4 py-3 font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {selectedHistory.transactions?.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-gray-400 italic text-sm">
                          No transactions recorded for this container yet.
                        </td>
                      </tr>
                    ) : (
                      selectedHistory.transactions.map((tx: any, i: number) => (
                        <tr key={`${tx.id}-${tx.txType}`} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 font-bold text-gray-400">{i + 1}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${tx.txType === 'SALE' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                              {tx.txType}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-bold text-gray-900">{tx.customer_name || tx.remarks || ''}</div>
                            {tx.customer_name && tx.remarks && <div className="text-[8px] text-gray-400 italic">{tx.remarks}</div>}
                          </td>
                          <td className="px-4 py-3 text-gray-600 font-medium">{tx.sales_person_name || ''}</td>
                          <td className="px-4 py-3 font-bold text-green-600">{tx.txType === 'TRANSFER' ? tx.to_store_id : ''}</td>
                          <td className="px-4 py-3 text-center font-black text-gray-900">{tx.quantity}</td>
                          <td className="px-4 py-3 text-right text-gray-600 font-bold">
                            {new Date(tx.txDate).toLocaleDateString('en-IN')}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex justify-end gap-2">
                              <button 
                                onClick={() => setEditingTransaction({ ...tx })}
                                className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button 
                                onClick={() => handleDeleteTransaction(tx)}
                                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              
              <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                <div className="flex gap-6">
                  <div className="text-center">
                    <p className="text-[10px] font-black text-gray-400 uppercase">Total Purchase</p>
                    <p className="text-lg font-black text-blue-600">{selectedHistory.purchase_qty}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-black text-gray-400 uppercase">Total Out/Trf</p>
                    <p className="text-lg font-black text-red-600">{selectedHistory.sold_qty}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-black text-gray-400 uppercase">Current Balance</p>
                    <p className="text-lg font-black text-green-600">{selectedHistory.balance_qty}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowHistoryModal(false)}
                  className="px-8 py-3 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black transition-all shadow-lg"
                >
                  Close History
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Transaction Modal */}
      <AnimatePresence>
        {editingTransaction && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-blue-50">
                <h3 className="text-lg font-black text-blue-600 uppercase tracking-tight flex items-center gap-2">
                  <Edit2 size={20} /> Edit {editingTransaction.txType}
                </h3>
                <button onClick={() => setEditingTransaction(null)} className="p-2 hover:bg-blue-100 rounded-full text-blue-600 transition-all">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Quantity:</label>
                  <input 
                    type="number" 
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                    value={editingTransaction.quantity}
                    onChange={(e) => setEditingTransaction({ ...editingTransaction, quantity: Number(e.target.value) })}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Date:</label>
                  <input 
                    type="date" 
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                    value={editingTransaction.txType === 'SALE' ? (editingTransaction.sale_date?.split('T')[0] || '') : (editingTransaction.transfer_date?.split('T')[0] || '')}
                    onChange={(e) => {
                      if (editingTransaction.txType === 'SALE') {
                        setEditingTransaction({ ...editingTransaction, sale_date: e.target.value });
                      } else {
                        setEditingTransaction({ ...editingTransaction, transfer_date: e.target.value });
                      }
                    }}
                  />
                </div>
                
                {editingTransaction.txType === 'SALE' && (
                  <>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Client Name:</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                        value={editingTransaction.customer_name || ''}
                        onChange={(e) => setEditingTransaction({ ...editingTransaction, customer_name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Sales Person:</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                        value={editingTransaction.sales_person_name || ''}
                        onChange={(e) => setEditingTransaction({ ...editingTransaction, sales_person_name: e.target.value })}
                      />
                    </div>
                  </>
                )}

                {editingTransaction.txType === 'TRANSFER' && (
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">To Store:</label>
                    <select 
                      className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold"
                      value={editingTransaction.to_store_id}
                      onChange={(e) => setEditingTransaction({ ...editingTransaction, to_store_id: e.target.value })}
                    >
                      {stores.map((s: any) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Remarks:</label>
                  <textarea 
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 font-bold text-xs"
                    rows={2}
                    value={editingTransaction.remarks || ''}
                    onChange={(e) => setEditingTransaction({ ...editingTransaction, remarks: e.target.value })}
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    onClick={() => setEditingTransaction(null)}
                    className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleUpdateTransaction}
                    className="flex-1 py-3 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Out Modal */}
      <AnimatePresence>
        {showOutModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-red-50">
                <h3 className="text-lg font-black text-red-600 uppercase tracking-tight flex items-center gap-2">
                  <LogOut size={20} /> MNSR OUT ENTRY
                </h3>
                <button onClick={() => setShowOutModal(false)} className="p-2 hover:bg-red-100 rounded-full text-red-600 transition-all">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
                {status && (
                  <div className={`p-4 rounded-2xl flex items-center gap-3 ${status.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                    {status.type === 'success' ? <Check size={20} /> : <X size={20} />}
                    <p className="text-sm font-bold">{status.msg}</p>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="relative">
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Search Model:</label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input 
                          type="text" 
                          className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500 font-bold"
                          placeholder="Type model number..."
                          value={outForm.model_no}
                          onChange={(e) => handleModelSearch(e.target.value, 'out')}
                        />
                      </div>
                      {matchingProducts.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-2xl z-50 max-h-48 overflow-y-auto p-2">
                          {matchingProducts.map((p: any) => (
                            <button key={p.id} onClick={() => selectProductForAction(p, 'out')} className="w-full flex items-center gap-3 p-2 hover:bg-red-50 rounded-xl transition-all text-left group">
                              <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                {p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" /> : <Box className="w-full h-full p-2 text-gray-300" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-black text-gray-900 truncate uppercase">{p.model_no}</p>
                                <p className="text-[10px] text-gray-500 truncate uppercase">{p.leather_colour}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {selectedProduct && (
                      <div className="p-4 bg-red-50 rounded-2xl border border-red-100 flex gap-4">
                        <div className="w-16 h-16 bg-white rounded-xl overflow-hidden border border-red-200 flex-shrink-0">
                          {selectedProduct.image_url ? <img src={selectedProduct.image_url} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" /> : <Box className="w-full h-full p-3 text-gray-200" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-black text-red-900 uppercase truncate">{selectedProduct.model_no}</p>
                          <p className="text-[10px] text-red-700 uppercase">{selectedProduct.leather_colour}</p>
                          <p className="text-[10px] text-red-600 uppercase">{selectedProduct.product_category}</p>
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Select Container (Ctnr No):</label>
                      <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                        {availableContainers.length === 0 ? (
                          <p className="text-xs text-gray-400 italic">No stock available for this model</p>
                        ) : (
                          availableContainers.map((c: any) => (
                            <button 
                              key={c.purchase_id}
                              onClick={() => setOutForm({ ...outForm, purchase_id: c.purchase_id, ctnr_no: c.ctnr_no })}
                              className={`w-full p-3 rounded-xl border-2 transition-all text-left flex justify-between items-center ${outForm.purchase_id === c.purchase_id ? 'border-red-500 bg-red-50' : 'border-gray-100 hover:border-red-200 bg-gray-50'}`}
                            >
                              <div>
                                <p className="text-xs font-black text-gray-900 uppercase">{c.ctnr_no}</p>
                                <p className="text-[10px] text-gray-500 uppercase">Received: {new Date(c.purchase_date).toLocaleDateString('en-IN')}</p>
                                {c.remarks && (
                                  <p className="text-[10px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md inline-block mt-1 font-bold">
                                    Remarks: {c.remarks}
                                  </p>
                                )}
                              </div>
                              <div className="text-right">
                                <p className="text-xs font-black text-red-600">{c.balance} PCS</p>
                                <p className="text-[10px] text-gray-400 uppercase font-bold">Available</p>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Quantity:</label>
                        <input 
                          type="number" 
                          className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500 font-bold"
                          value={outForm.quantity}
                          onChange={(e) => setOutForm({ ...outForm, quantity: Number(e.target.value) })}
                          min="1"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Date:</label>
                        <input 
                          type="date" 
                          className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500 font-bold"
                          value={outForm.sale_date}
                          onChange={(e) => setOutForm({ ...outForm, sale_date: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Client Name:</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500 font-bold"
                        placeholder="Enter client name"
                        value={outForm.customer_name}
                        onChange={(e) => setOutForm({ ...outForm, customer_name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Sales Person:</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500 font-bold"
                        placeholder="Enter sales person name"
                        value={outForm.sales_person_name}
                        onChange={(e) => setOutForm({ ...outForm, sales_person_name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Remarks:</label>
                      <textarea 
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-red-500 font-bold text-xs"
                        rows={3}
                        placeholder="Enter remarks..."
                        value={outForm.remarks}
                        onChange={(e) => setOutForm({ ...outForm, remarks: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <button 
                  onClick={handleOutSubmit}
                  disabled={submitting}
                  className={`w-full py-4 text-white rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-2 ${submitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-red-600 hover:bg-red-700 shadow-red-200'}`}
                >
                  {submitting ? <RefreshCw size={20} className="animate-spin" /> : <LogOut size={20} />}
                  {submitting ? 'PROCESSING...' : 'CONFIRM OUT ENTRY'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Trf Modal */}
      <AnimatePresence>
        {showTrfModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-green-50">
                <h3 className="text-lg font-black text-green-600 uppercase tracking-tight flex items-center gap-2">
                  <ArrowLeftRight size={20} /> MNSR TRANSFER ENTRY
                </h3>
                <button onClick={() => setShowTrfModal(false)} className="p-2 hover:bg-green-100 rounded-full text-green-600 transition-all">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
                {status && (
                  <div className={`p-4 rounded-2xl flex items-center gap-3 ${status.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
                    {status.type === 'success' ? <Check size={20} /> : <X size={20} />}
                    <p className="text-sm font-bold">{status.msg}</p>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="relative">
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Search Model:</label>
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input 
                          type="text" 
                          className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 font-bold"
                          placeholder="Type model number..."
                          value={trfForm.model_no}
                          onChange={(e) => handleModelSearch(e.target.value, 'trf')}
                        />
                      </div>
                      {matchingProducts.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-2xl z-50 max-h-48 overflow-y-auto p-2">
                          {matchingProducts.map((p: any) => (
                            <button key={p.id} onClick={() => selectProductForAction(p, 'trf')} className="w-full flex items-center gap-3 p-2 hover:bg-green-50 rounded-xl transition-all text-left group">
                              <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                {p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" /> : <Box className="w-full h-full p-2 text-gray-300" />}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-black text-gray-900 truncate uppercase">{p.model_no}</p>
                                <p className="text-[10px] text-gray-500 truncate uppercase">{p.leather_colour}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {selectedProduct && (
                      <div className="p-4 bg-green-50 rounded-2xl border border-green-100 flex gap-4">
                        <div className="w-16 h-16 bg-white rounded-xl overflow-hidden border border-green-200 flex-shrink-0">
                          {selectedProduct.image_url ? <img src={selectedProduct.image_url} alt="" className="w-full h-full object-contain" referrerPolicy="no-referrer" /> : <Box className="w-full h-full p-3 text-gray-200" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-black text-green-900 uppercase truncate">{selectedProduct.model_no}</p>
                          <p className="text-[10px] text-green-700 uppercase">{selectedProduct.leather_colour}</p>
                          <p className="text-[10px] text-green-600 uppercase">{selectedProduct.product_category}</p>
                        </div>
                      </div>
                    )}

                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Select Container (Ctnr No):</label>
                      <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                        {availableContainers.length === 0 ? (
                          <p className="text-xs text-gray-400 italic">No stock available for this model</p>
                        ) : (
                          availableContainers.map((c: any) => (
                            <button 
                              key={c.purchase_id}
                              onClick={() => setTrfForm({ ...trfForm, purchase_id: c.purchase_id, ctnr_no: c.ctnr_no })}
                              className={`w-full p-3 rounded-xl border-2 transition-all text-left flex justify-between items-center ${trfForm.purchase_id === c.purchase_id ? 'border-green-500 bg-green-50' : 'border-gray-100 hover:border-green-200 bg-gray-50'}`}
                            >
                              <div>
                                <p className="text-xs font-black text-gray-900 uppercase">{c.ctnr_no}</p>
                                <p className="text-[10px] text-gray-500 uppercase">Received: {new Date(c.purchase_date).toLocaleDateString('en-IN')}</p>
                                {c.remarks && (
                                  <p className="text-[10px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md inline-block mt-1 font-bold">
                                    Remarks: {c.remarks}
                                  </p>
                                )}
                              </div>
                              <div className="text-right">
                                <p className="text-xs font-black text-green-600">{c.balance} PCS</p>
                                <p className="text-[10px] text-gray-400 uppercase font-bold">Available</p>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Quantity:</label>
                        <input 
                          type="number" 
                          className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 font-bold"
                          value={trfForm.quantity}
                          onChange={(e) => setTrfForm({ ...trfForm, quantity: Number(e.target.value) })}
                          min="1"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Date:</label>
                        <input 
                          type="date" 
                          className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 font-bold"
                          value={trfForm.transfer_date}
                          onChange={(e) => setTrfForm({ ...trfForm, transfer_date: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">To Store:</label>
                      <select 
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 font-bold"
                        value={trfForm.to_store_id}
                        onChange={(e) => setTrfForm({ ...trfForm, to_store_id: e.target.value })}
                      >
                        <option value="">Select Destination Store</option>
                        {stores.filter((s: any) => s.id !== 'MNSR GD').map((s: any) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Remarks:</label>
                      <textarea 
                        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-green-500 font-bold text-xs"
                        rows={3}
                        placeholder="Enter remarks..."
                        value={trfForm.remarks}
                        onChange={(e) => setTrfForm({ ...trfForm, remarks: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
                <button 
                  onClick={handleTrfSubmit}
                  disabled={submitting}
                  className={`w-full py-4 text-white rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-2 ${submitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 shadow-green-200'}`}
                >
                  {submitting ? <RefreshCw size={20} className="animate-spin" /> : <ArrowLeftRight size={20} />}
                  {submitting ? 'PROCESSING...' : 'CONFIRM TRANSFER ENTRY'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ImagePreview src={selectedImage} onClose={() => setSelectedImage(null)} />
    </div>
  );
}

function ImageToExcelConverter() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<{ name: string; url: string; type: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<'Same to Same (Visual)' | 'Challan' | '360 Bill' | 'Pocho Bill'>('Same to Same (Visual)');
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [history, setHistory] = useState<any[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [sheetTheme, setSheetTheme] = useState<'original' | 'royal' | 'mint'>('original');

  useEffect(() => {
    fetchHistory();
  }, [selectedType]);

  const fetchHistory = async () => {
    try {
      const response = await fetch(`/api/extracted-data/${selectedType}`);
      const data = await response.json();
      setHistory(data);
    } catch (err) {
      console.error("History fetch error:", err);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length > 0) {
      setSelectedFiles(prev => [...prev, ...files]);
      
      files.forEach(file => {
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onloadend = () => {
            setPreviews(prev => [...prev, { name: file.name, url: reader.result as string, type: 'image' }]);
          };
          reader.readAsDataURL(file);
        } else if (file.type === 'application/pdf') {
          setPreviews(prev => [...prev, { name: file.name, url: '', type: 'pdf' }]);
        }
      });
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      // If it's an image, let's compress it in the browser to prevent "413 Payload Too Large" errors from Nginx/Cloud Run
      if (file.type.startsWith('image/')) {
        const img = new Image();
        img.src = URL.createObjectURL(file);
        img.onload = () => {
          URL.revokeObjectURL(img.src);
          const maxDimension = 1600;
          let width = img.width;
          let height = img.height;
          
          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }
          
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);
            // 0.82 quality is highly optimized for readability and lightweight file size
            const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
            const base64String = dataUrl.split(',')[1];
            resolve(base64String);
          } else {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
              const base64String = (reader.result as string).split(',')[1];
              resolve(base64String);
            };
            reader.onerror = (error) => reject(error);
          }
        };
        img.onerror = () => {
          URL.revokeObjectURL(img.src);
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => {
            const base64String = (reader.result as string).split(',')[1];
            resolve(base64String);
          };
          reader.onerror = (error) => reject(error);
        };
      } else {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
          const base64String = (reader.result as string).split(',')[1];
          resolve(base64String);
        };
        reader.onerror = (error) => reject(error);
      }
    });
  };

  const generateExcelFromJSON = async (jsonData: any, fileName: string) => {
    if (!jsonData || !jsonData.rows) {
      throw new Error("Invalid conversion data received from AI");
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Sheet1');

    // Add summary info if present as a header
    let rowOffset = 0;
    if (jsonData.summary && (jsonData.summary.title || jsonData.summary.purpose)) {
      const summaryRow = worksheet.getRow(1);
      summaryRow.height = 30;
      const titleCell = summaryRow.getCell(1);
      titleCell.value = (jsonData.summary.title || "EXTRACTED DOCUMENT").toUpperCase();
      titleCell.font = { bold: true, size: 16, color: { argb: 'FF1E40AF' } };
      
      if (jsonData.summary.purpose) {
        const purposeRow = worksheet.getRow(2);
        purposeRow.getCell(1).value = `Purpose: ${jsonData.summary.purpose}`;
        purposeRow.getCell(1).font = { italic: true, size: 10, color: { argb: 'FF6B7280' } };
        rowOffset = 2;
      } else {
        rowOffset = 1;
      }
      
      // Space between summary and content
      rowOffset += 1;
    }

    // Set column widths
    if (jsonData.columnWidths && Array.isArray(jsonData.columnWidths) && jsonData.columnWidths.length > 0) {
      worksheet.columns = jsonData.columnWidths.map((w: number) => ({ 
        width: typeof w === 'number' ? Math.min(Math.max(w, 2), 100) : 15 
      }));
    } else {
      worksheet.columns = Array(30).fill({ width: 10 });
    }

    jsonData.rows.forEach((row: any, rowIndex: number) => {
      if (!row || !row.cells) return;

      const excelRow = worksheet.getRow(rowIndex + 1 + rowOffset);
      
      if (typeof row.rowHeight === 'number') {
        excelRow.height = Math.min(Math.max(row.rowHeight, 10), 400);
      }
      
      row.cells.forEach((cellData: any, defaultColIndex: number) => {
        if (!cellData) return;
        
        const colIndex = typeof cellData.colIndex === 'number' ? cellData.colIndex : defaultColIndex;
        const cell = excelRow.getCell(colIndex + 1);
        cell.value = cellData.value !== undefined ? String(cellData.value) : "";

        const mergeAcross = Math.max(0, parseInt(cellData.mergeAcross) || 0);
        const mergeDown = Math.max(0, parseInt(cellData.mergeDown) || 0);

        const startRowIdx = rowIndex + 1 + rowOffset;
        const startColIdx = colIndex + 1;
        const endRowIdx = startRowIdx + mergeDown;
        const endColIdx = startColIdx + mergeAcross;

        const color = cellData.textColor && /^#[0-9A-F]{6}$/i.test(cellData.textColor) 
          ? cellData.textColor.replace('#', '') 
          : '000000';

        const hasBackground = cellData.backgroundColor && /^#[0-9A-F]{6}$/i.test(cellData.backgroundColor);
        const cleanBgHex = hasBackground ? cellData.backgroundColor.replace('#', '') : null;

        // Apply style to all cells within the merged block to prevent unstyled gaps
        for (let r = startRowIdx; r <= endRowIdx; r++) {
          for (let c = startColIdx; c <= endColIdx; c++) {
            const targetCell = worksheet.getRow(r).getCell(c);
            
            targetCell.alignment = { 
              vertical: 'middle', 
              horizontal: cellData.alignment || 'left',
              wrapText: true 
            };

            targetCell.font = {
              bold: !!cellData.isBold,
              size: typeof cellData.fontSize === 'number' ? Math.min(Math.max(cellData.fontSize, 6), 72) : 10,
              color: { argb: 'FF' + color },
              name: 'Segoe UI'
            };

            if (cleanBgHex) {
              targetCell.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF' + cleanBgHex }
              };
            }

            if (cellData.borders) {
              targetCell.border = {
                top: cellData.borders.top ? { style: 'thin', color: { argb: 'FFCDD5E0' } } : undefined,
                left: cellData.borders.left ? { style: 'thin', color: { argb: 'FFCDD5E0' } } : undefined,
                bottom: cellData.borders.bottom ? { style: 'thin', color: { argb: 'FFCDD5E0' } } : undefined,
                right: cellData.borders.right ? { style: 'thin', color: { argb: 'FFCDD5E0' } } : undefined
              };
            }
          }
        }

        if (mergeAcross > 0 || mergeDown > 0) {
          try {
            worksheet.mergeCells(startRowIdx, startColIdx, endRowIdx, endColIdx);
          } catch (e) {}
        }
      });
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SameToSame_${fileName.split('.')[0]}.xlsx`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async () => {
    if (selectedFiles.length === 0) {
      setError("Please select at least one file");
      return;
    }
    setLoading(true);
    setError(null);
    setStatus("Preparing files...");
    setProgress({ current: 0, total: selectedFiles.length });

    try {
      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        setStatus(`Reading ${file.name}...`);
        setProgress(prev => ({ ...prev, current: i + 1 }));
        
        const base64Data = await fileToBase64(file);
        
        setStatus(`AI is analyzing ${file.name}. This can take up to 2 minutes...`);
        let colorMachingRule = "";
        if (sheetTheme === 'royal') {
          colorMachingRule = "3. COLOR THEME APPLICATOR: Reconstruct layout but override colors to apply a formal, premium Royal Blue color theme. Use deep velvet Navy Blue (#1E3A8A) for titles and primary headers with bold white text. Use Royal Blue (#2563EB) for table columns and headers. Averages, totals, and highlights in light baby pastel blue (#DBEAFE) with Indigo text (#1E40AF). Keep normal data rows background clear/white.";
        } else if (sheetTheme === 'mint') {
          colorMachingRule = "3. COLOR THEME APPLICATOR: Reconstruct layout but override colors to apply a clean, elegant Mint Green color theme. Use dark Pine/Emerald Green (#065F46) for master titles and main header blocks with white text. Use mint/sea-green Teal (#0D9488) for columns and headers. Totals and highlights in light pastel mint (#D1FAE5) and dark green text (#047857). Keep other rows plain white.";
        } else {
          colorMachingRule = `3. DETTO SAME TO SAME COLOR MATCHING (डिट्टो सेम टू सेम कलर): You MUST extract the exact custom HEX background-color codes and text-color codes from each visual section of the image:
             - Header Banners & Titles (e.g., "SP SPACE"): It has an antique dark bronze/gold background (HEX around #8A6508 or #7e5a1a) with white text. Apply this exact color!
             - Sale Row Subtitles (e.g., "2025 SALE", "2026 SALE"): They have a dark indigo / dark purple background (HEX around #2D0B5A or #1F104D) with white text. Apply this exact color!
             - Monthly sales column category cells (e.g. "INR", "$ USD"): They have deep magenta / burgundy red backgrounds (HEX around #5E1D44 or #70113B) with white text. Apply this exact color!
             - "Order value" column category cell: It has a rich classic hunter green, deep forest green background (HEX around #0E5E36 or #154F30) with white text.
             - Under total sales / average summaries: Extract the colors (e.g. baby blue #DBEAFE, soft gray, burgundy red #70113B) and map them precisely.
             - Side Dashboard Cards (e.g., Total Sale in green banner, 2026 Total Sale in blue card): Extract these distinct colors and apply them.
             - Never use default black and white for headers. Replicate the image's colors exactly!`;
        }

        const prompt = `You are the world's most advanced Document-to-Excel UI/UX Reconstruction AI.
        Your task is to convert the attached image into a pixel-perfect, functionally editable Excel replica.
        The conversion MUST be "Same to Same" (SAME TO SAME DETTO COPY - बिल्कुल डिट्टो सेम कॉलर, सेटिंग और फॉन्ट) - if I put the image and the Excel side-by-side, they should look identical in layout, content, and colors.

        CRITICAL PLATFORM-LEVEL PRINCIPLES:
        - Humility over clutter: Replicate ONLY what is visible in the image. No fake developer labels, telemetry, or unrequested server-state variables.
        - Strict Complete Extraction: You must capture and reconstruct ALL 12 months (JAN, FEB, MAR, APR, MAY, JUN, JUL, AUG, SEP, OCT, NOV, DEC). DO NOT skip or summarize rows! Any truncation of months or missing rows is an automatic failure.

        CRITICAL LAYOUT EXECUTION RULES:
        1. SPATIAL GRID MAPPING (Left and Right Split Panel Representation):
           Look closely at the image. The layout has a clear left and right division:
           - LEFT PANEL (Main Table): Set this up in Columns A to K (Columns 1 to 11). Place the master banner "SP SPACE" in row 1, merged from column B to column K (colIndex: 1 with mergeAcross: 9). Row 2 holds "2025 SALE" and "2026 SALE" merged across columns. Row 3 holds "MONTH" (colIndex: 0), "INR" (colIndex: 1), "$ USD" (colIndex: 2), etc. Row 4 to 15 hold JAN to DEC values. Row 16 and 17 hold "Total Sale" and "Avg Sale" totals.
           - DIVIDER: Column L (Column 12, colIndex: 11) is a thin blank divider column with transparent style.
           - RIGHT PANEL (Dashboard Summary/Highlights): Place this in Columns M to Y (Columns 13 to 25, starting from colIndex: 12).
             * Row 1: "SP SPACE SALES DASHBOARD" title (colIndex 12) merged across columns M to V (mergeAcross: 9), font-size: 16, bold, dark navy blue text.
             * Row 2-4: Stats Cards. Create the "2025 TOTAL SALE (INR)" box with light emerald background and value "39,894,075" (bold, size 18, colIndex: 12, mergeAcross: 4). Create "2026 TOTAL SALE (INR)" (colIndex: 17, mergeAcross: 4) with light blue background and value "25,187,503".
             * Row 6-8: Stats Cards. Create the "TOTAL ORDER VALUE" box (colIndex: 12, mergeAcross: 4), and "DIFFERENCE (INR)" box (colIndex: 17, mergeAcross: 4) with values "94,378" and "14,706,572" respectively.
             * Row 10-18: "HIGHLIGHTS" table with headers, listing metrics like "Highest Sale (INR)", "Lowest Sale (INR)" mapped precisely onto cells in Columns M to V starting from colIndex: 12.
             * Row 20-21: "Key Insight" text block at the bottom merged across all columns with small light-blue fill background.
           This spatial mapping matches the dashboard screenshot perfectly side-by-side!

        2. FONT FIDELITY: Detect font size hierarchy (banners size 14-16, cards size 16-18, subtitles size 11, data rows size 10). Set 'isBold' to true for all header text, Card Values, and totals.
        3. ${colorMachingRule}
        4. COMPLEX MERGING: Specify "mergeAcross" and "mergeDown" values (integers) to represent cards and banners. For example, a card starting at colIndex: 12 should have mergeAcross set to 4 to cover 5 columns.
        5. GRID LINES & BORDERS: Replicate borders exactly. Set "borders" top, bottom, left, right booleans for each cell.
        6. DATA TYPES: Keep numerical string representation (e.g., "1,638,350", "$10,922") in the value string. Keep Indian Rupee format and Dollars exact.
        7. ALIGNMENT & SCALING: Center-align headers and months. Right-align numerical sale values.
        8. SPARSE COLUMN REDUCTION: To prevent JSON token limit timeouts, DO NOT generate empty dummy cells (e.g. '{"value": ""}') for blank columns. Instead, use the optional colIndex key on cell objects (0-based, e.g. Col A = 0, Col B = 1, Col M = 12, etc.) to jump straight to the correct column. For example, a row's JAN data has cells at colIndex: 0, 1, 2, 4, 5, and then its corresponding card/metric on the right panel at colIndex: 12. Only generate actual cells that contain text/data, and set their colIndex explicitly. This is MANDATORY to avoid timeouts!

        TARGET COMPONENT TYPE: ${selectedType}

        OUTPUT JSON SCHEMA (EXTREMELY STRICT):
        {
          "summary": { "title": "Detect title of document", "purpose": "Brief description of document content" },
          "columnWidths": [number, ...], // Provide 25 numbers representing column widths (e.g., A=10, B=16, C=14, etc.)
          "rows": [
            {
              "rowHeight": number, // Height for visual breathing room (e.g., headers=26, normal=18)
              "cells": [
                {
                  "value": "actual text from image",
                  "colIndex": number, // MANDATORY: 0-based column index where this cell starts (Col A=0, Col B=1, Col M=12, etc.). Skip empty columns completely.
                  "isBold": boolean,
                  "fontSize": number,
                  "textColor": "#HEX",
                  "backgroundColor": "#HEX",
                  "borders": { "top": bool, "left": bool, "bottom": bool, "right": bool },
                  "mergeAcross": number, 
                  "mergeDown": number, 
                  "alignment": "left" | "center" | "right"
                }
              ]
            }
          ]
        }`;

        // Add a 3-minute timeout for the AI processing
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 180000);

        try {
          const response = await fetch("/api/image-to-excel", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
              fileData: base64Data, 
              mimeType: file.type,
              prompt: prompt 
            }),
            signal: controller.signal
          });

          clearTimeout(timeoutId);

          if (!response.ok) {
            const text = await response.text();
            let errorMessage = "Server error processing image";
            try {
              const errData = JSON.parse(text);
              errorMessage = errData.error || errorMessage;
            } catch (e) {
              // If not JSON, use the status text or a fallback
              errorMessage = text.substring(0, 100) || response.statusText;
            }
            throw new Error(errorMessage);
          }

          const result = await response.json();
          
          setStatus(`Generating Excel for ${file.name}...`);
          // Generate and download Excel
          await generateExcelFromJSON(result, file.name);

          setStatus(`Saving ${file.name} to history...`);
          // Also save to DB if it's a specific type
          if (selectedType !== 'Same to Same (Visual)') {
            await fetch('/api/extracted-data', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ type: selectedType, data: result })
            });
            fetchHistory(); // Refresh history
          }
        } catch (fileErr: any) {
          if (fileErr.name === 'AbortError') {
            throw new Error("Processing timed out after 3 minutes. The document might be too large.");
          }
          throw fileErr;
        }
      }

      setSelectedFiles([]);
      setPreviews([]);
      setStatus("Conversion successful!");
    } catch (err: any) {
      console.error("Error processing files:", err);
      setError(err.message || "Failed to process files");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-slate-900 text-white rounded-3xl shadow-xl border-l-[6px] border-emerald-400">
          <div>
            <h2 className="text-2xl font-black tracking-tight flex items-center gap-2 uppercase">
              👑 Enterprise Image <span className="text-emerald-400">to Excel</span>
            </h2>
            <p className="text-[11px] font-bold text-slate-300 mt-1 uppercase tracking-widest font-mono">
              रॉयल और मिंट थीम्स • डिट्टो Excel कनवर्टर (Same to Same Representation)
            </p>
          </div>
          
          <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700/60 self-start md:self-auto">
            {['Same to Same (Visual)', 'Challan', '360 Bill', 'Pocho Bill'].map(type => (
              <button 
                key={type}
                onClick={() => setSelectedType(type as any)}
                className={`px-3.5 py-2 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all ${
                  selectedType === type ? 'bg-emerald-400 text-slate-950 shadow-md font-extrabold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Theme Settings Selector */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-6 bg-blue-600 rounded-full" />
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 font-mono">
              Select Output Excel Theme Setting (शीट स्टाइल चुनें)
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={() => setSheetTheme('original')}
              className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden ${
                sheetTheme === 'original' 
                  ? 'border-blue-650 bg-blue-50/30 shadow-sm ring-2 ring-blue-500/10' 
                  : 'border-slate-200 hover:border-slate-300 bg-slate-50/10'
              }`}
            >
              <div className="absolute top-2 right-2 flex items-center justify-center">
                <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${sheetTheme === 'original' ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300'}`}>
                  {sheetTheme === 'original' && <Check size={10} />}
                </span>
              </div>
              <div className="font-extrabold text-[11px] text-slate-900 uppercase">Detto Copy (डिट्टो सेम)</div>
              <p className="text-[10px] text-slate-400 font-bold mt-1">Replicates exact background, border, and text colors from the image.</p>
            </button>

            <button
              onClick={() => setSheetTheme('royal')}
              className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden ${
                sheetTheme === 'royal' 
                  ? 'border-blue-800 bg-blue-50/30 shadow-sm ring-2 ring-blue-700/10' 
                  : 'border-slate-200 hover:border-slate-300 bg-slate-50/10'
              }`}
            >
              <div className="absolute top-2 right-2 flex items-center justify-center">
                <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${sheetTheme === 'royal' ? 'bg-blue-800 border-blue-800 text-white' : 'border-slate-300'}`}>
                  {sheetTheme === 'royal' && <Check size={10} />}
                </span>
              </div>
              <div className="font-extrabold text-[11px] text-blue-900 uppercase">Royal Navy Blue (रॉयल ब्लू)</div>
              <p className="text-[10px] text-slate-400 font-bold mt-1">Reconstructs layout with formal dark navy-blue headers and clean borders.</p>
            </button>

            <button
              onClick={() => setSheetTheme('mint')}
              className={`p-4 rounded-2xl border text-left transition-all relative overflow-hidden ${
                sheetTheme === 'mint' 
                  ? 'border-emerald-600 bg-emerald-50/30 shadow-sm ring-2 ring-emerald-500/10' 
                  : 'border-slate-200 hover:border-slate-300 bg-slate-50/10'
              }`}
            >
              <div className="absolute top-2 right-2 flex items-center justify-center">
                <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${sheetTheme === 'mint' ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300'}`}>
                  {sheetTheme === 'mint' && <Check size={10} />}
                </span>
              </div>
              <div className="font-extrabold text-[11px] text-emerald-950 uppercase">MINT MEADOW (मिंट ग्रीन)</div>
              <p className="text-[10px] text-slate-400 font-bold mt-1">Applies a formal mint & teal green palette for totals and dividers.</p>
            </button>
          </div>
        </div>

        <Card className="p-8 border-none shadow-2xl shadow-slate-900/5 bg-white rounded-3xl overflow-hidden relative border border-slate-100">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <FileUp size={120} />
          </div>

          <div className="relative z-10 space-y-8">
            <label className="flex flex-col items-center justify-center w-full h-64 border-4 border-dashed border-slate-100 rounded-[2rem] cursor-pointer hover:bg-slate-50/50 hover:border-slate-300 transition-all group">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <div className="p-6 bg-slate-50 text-slate-600 rounded-full mb-4 group-hover:scale-110 transition-transform">
                  <Upload size={40} />
                </div>
                <p className="mb-2 text-lg font-black text-gray-900 uppercase">Drop Image or PDF Here</p>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Supports PNG, JPG, JPEG, PDF</p>
              </div>
              <input type="file" className="hidden" accept="image/*,application/pdf" multiple onChange={handleFileChange} />
            </label>

            {previews.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {previews.map((preview, index) => (
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    key={index} 
                    className="relative group rounded-2xl overflow-hidden shadow-sm"
                  >
                    <button 
                      onClick={() => removeFile(index)}
                      className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 shadow-lg opacity-0 group-hover:opacity-100 transition-all z-20"
                    >
                      <X size={12} />
                    </button>
                    {preview.type === 'image' ? (
                      <img src={preview.url} alt={preview.name} className="h-32 w-full object-cover" />
                    ) : (
                      <div className="h-32 bg-red-50 flex flex-col items-center justify-center text-red-500">
                        <FileText size={32} />
                        <span className="text-[8px] font-black uppercase mt-1">PDF</span>
                      </div>
                    )}
                    <div className="absolute bottom-0 left-0 right-0 p-2 bg-black/40 backdrop-blur-sm">
                      <p className="text-[8px] font-black text-white truncate uppercase">{preview.name}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {error && (
              <div className="p-4 bg-red-50 border-l-4 border-red-500 text-red-600 rounded-xl text-xs font-bold uppercase tracking-widest">
                {error}
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={selectedFiles.length === 0 || loading}
              className={`w-full py-6 rounded-2xl font-black text-xs uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-4 cursor-pointer ${
                selectedFiles.length === 0 || loading 
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-emerald-400 border border-emerald-500/30 hover:border-emerald-400 hover:shadow-emerald-500/5 shadow-xl hover:scale-[1.01]'
              }`}
            >
              {loading ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="flex items-center gap-4">
                    <RefreshCw size={24} className="animate-spin" />
                    <span>Processing {progress.current} / {progress.total}</span>
                  </div>
                  {status && <p className="text-[10px] font-bold text-blue-200 uppercase tracking-widest">{status}</p>}
                </div>
              ) : (
                <>
                  <Download size={24} />
                  Convert to Excel & Download
                </>
              )}
            </button>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
          <div className="p-6 bg-white rounded-3xl shadow-sm border border-gray-50">
            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Check size={24} />
            </div>
            <h4 className="text-xs font-black text-gray-900 uppercase mb-2">Same to Same</h4>
            <p className="text-[10px] text-gray-500 font-bold leading-relaxed">Layout, colors, and borders are replicated with precision.</p>
          </div>
          <div className="p-6 bg-white rounded-3xl shadow-sm border border-gray-50">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Save size={24} />
            </div>
            <h4 className="text-xs font-black text-gray-900 uppercase mb-2">Direct Download</h4>
            <p className="text-[10px] text-gray-500 font-bold leading-relaxed">Files are downloaded directly to your desktop folder.</p>
          </div>
          <div className="p-6 bg-white rounded-3xl shadow-sm border border-gray-50">
            <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Zap size={24} />
            </div>
            <h4 className="text-xs font-black text-gray-900 uppercase mb-2">Multi-Format</h4>
            <p className="text-[10px] text-gray-500 font-bold leading-relaxed">Works perfectly for Dashboards, Bills, and Challans.</p>
          </div>
        </div>

        {history.length > 0 && (
          <div className="space-y-4 pt-6 mt-6 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-gray-900 tracking-tighter uppercase italic">
                Recent <span className="text-blue-600">Extractions</span>
              </h3>
              <button 
                onClick={fetchHistory}
                className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                title="Refresh History"
              >
                <RefreshCw size={16} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {history.map((record, idx) => (
                <Card key={record.id} className="p-4 border-none shadow-xl bg-white rounded-2xl flex items-center justify-between group">
                  <div className="flex items-center gap-4 overflow-hidden">
                    <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-black flex-shrink-0">
                      {idx + 1}
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-[10px] font-black uppercase text-gray-900 truncate">
                        {record.data.summary?.title || "Extracted Document"}
                      </p>
                      <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">
                        {new Date(record.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => generateExcelFromJSON(record.data, `History_${record.id}`)}
                      className="p-2 bg-blue-600 text-white rounded-lg shadow-lg hover:scale-110 transition-transform"
                      title="Download Excel"
                    >
                      <Download size={14} />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function ExcelComparator() {
  const [file1, setFile1] = useState<File | null>(null);
  const [file2, setFile2] = useState<File | null>(null);
  const [comparisonResult, setComparisonResult] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterModel, setFilterModel] = useState('');
  const [filterColour, setFilterColour] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const getCleanModel = (val: any) => {
    if (!val) return '';
    let str = val.toString().trim().toUpperCase();
    
    // Strictly skip summary/total rows
    if (str.includes('TOTAL') || str.includes('SUBTOTAL') || str.includes('SUMMARY') || str.includes('GRAND')) {
      return '';
    }

    // Remove common descriptive suffixes that aren't part of the core model ID
    const suffixes = [
      'DISCONTINUED', 'IND MODEL', 'ART MODEL', 'TEA TABLE', 
      'LEATHER COVER', 'ARMREST', 'MODEL', 'AMB', 'RECLINER',
      'SOFA', 'CHAIR', 'TABLE', 'OTTOMAN', 'FORWARDED'
    ];
    
    let cleaned = str;
    suffixes.forEach(s => {
      // Use word boundaries to avoid partial matches (e.g., "MODEL" in "MODEL123")
      cleaned = cleaned.replace(new RegExp(`\\b${s}\\b`, 'g'), '');
    });

    // Extract the first alphanumeric token (e.g., "ZX0029/ 1.5LAF" -> "ZX0029")
    const match = cleaned.match(/[A-Z0-9]+/);
    if (match) {
      const result = match[0].trim();
      // If the result is a common word like "TOTAL", it's already handled, 
      // but let's be safe and ensure it's not just a generic word.
      if (result.length < 2) return ''; 
      return result;
    }
    
    return cleaned.split(/[\s/]/)[0].trim();
  };

  const getCleanColour = (val: any) => {
    if (!val) return 'N/A';
    let str = val.toString().trim().toUpperCase();
    if (str === '(BLANK)' || str === 'NONE' || str === '' || str === 'N/A' || str === '0') return 'N/A';
    // Remove common noise like (BLANK) or extra slashes
    return str.replace(/\(BLANK\)/g, '').replace(/\/+$/, '').trim() || 'N/A';
  };

  const getNumericValue = (cell: any) => {
    if (cell === null || cell === undefined) return 0;
    if (typeof cell === 'number') return cell;
    if (typeof cell === 'object' && cell.result !== undefined) {
      return typeof cell.result === 'number' ? cell.result : parseFloat(cell.result.toString() || '0');
    }
    const parsed = parseFloat(cell.toString() || '0');
    return isNaN(parsed) ? 0 : parsed;
  };

  const processFiles = async () => {
    if (!file1 || !file2) {
      alert("Please upload both files");
      return;
    }

    setLoading(true);
    try {
      const workbook1 = new ExcelJS.Workbook();
      const workbook2 = new ExcelJS.Workbook();

      await workbook1.xlsx.load(await file1.arrayBuffer());
      await workbook2.xlsx.load(await file2.arrayBuffer());

      const sheet1 = workbook1.getWorksheet(1);
      const sheet2 = workbook2.getWorksheet(1);

      const data1: Record<string, { qty: number, model: string, colour: string }> = {};
      const data2: Record<string, { qty: number, model: string, colour: string }> = {};

      const isCategory = (s: string) => {
        const upper = s.toUpperCase();
        return /SOFA|CHAIR|TABLE|BED|RECLINER|SEATER|OTTOMAN|SIDE|L SHAPE|LEGS|ONLY|PIECE|SET/.test(upper);
      };

      // Read File 1 (SAP)
      let currentModelSAP = '';
      sheet1?.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;
        
        const colA = row.getCell(1).value?.toString() || '';
        const colB = row.getCell(2).value?.toString() || '';
        const colC = row.getCell(3).value?.toString() || '';
        const colD = row.getCell(4).value;

        const cleanedA = getCleanModel(colA);
        if (cleanedA) {
          currentModelSAP = cleanedA;
        }
        
        // If the row contains "TOTAL", skip it entirely to avoid double counting
        const rowText = row.values.toString().toUpperCase();
        if (rowText.includes('TOTAL') || rowText.includes('SUMMARY')) return;

        let colour = 'N/A';
        const b = colB.trim();
        const c = colC.trim();

        if (b && !isCategory(b) && b.length > 1) {
          colour = getCleanColour(b);
        } else if (c && !isCategory(c) && c.length > 1) {
          colour = getCleanColour(c);
        } else if (b && b.length > 1) {
          colour = getCleanColour(b);
        }

        const qty = getNumericValue(colD);
        
        // Skip if qty is 0 or if it looks like a model number (e.g. 1281)
        if (currentModelSAP && qty > 0 && qty.toString() !== currentModelSAP) {
          const key = `${currentModelSAP}|${colour}`;
          if (!data1[key]) {
            data1[key] = { qty: 0, model: currentModelSAP, colour };
          }
          data1[key].qty += qty;
        }
      });

      // Read File 2 (Statement)
      let currentModelStmt = '';
      sheet2?.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;
        
        const colA = row.getCell(1).value?.toString() || '';
        const colB = row.getCell(2).value?.toString() || '';
        const colE = row.getCell(5).value;

        const cleanedA = getCleanModel(colA);
        if (cleanedA) {
          currentModelStmt = cleanedA;
        }
        
        const rowText = row.values.toString().toUpperCase();
        if (rowText.includes('TOTAL') || rowText.includes('SUMMARY')) return;

        const colour = getCleanColour(colB);
        const qty = getNumericValue(colE);
        
        if (currentModelStmt && qty > 0 && qty.toString() !== currentModelStmt) {
          const key = `${currentModelStmt}|${colour}`;
          if (!data2[key]) {
            data2[key] = { qty: 0, model: currentModelStmt, colour };
          }
          data2[key].qty += qty;
        }
      });

      const allKeys = Array.from(new Set([...Object.keys(data1), ...Object.keys(data2)]));
      const results = allKeys.map(key => {
        const item1 = data1[key];
        const item2 = data2[key];
        
        const [model, colour] = key.split('|');
        const qty1 = item1?.qty || 0;
        const qty2 = item2?.qty || 0;
        
        let status = '';
        if (qty1 === qty2) status = 'MATCH';
        else if (qty1 > qty2) status = 'FILE 1 HIGHER';
        else status = 'FILE 2 HIGHER';

        return {
          model,
          colour,
          qty1,
          qty2,
          diff: qty1 - qty2,
          status
        };
      });

      setComparisonResult(results);
    } catch (error) {
      console.error("Error processing files:", error);
      alert("Error processing files. Please ensure they are valid Excel files.");
    } finally {
      setLoading(false);
    }
  };

  const exportComparison = async () => {
    if (comparisonResult.length === 0) return;

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Comparison Result');

    worksheet.columns = [
      { header: 'Model Name', key: 'model', width: 20 },
      { header: 'Colour Code', key: 'colour', width: 20 },
      { header: 'Qty (File 1 - SAP)', key: 'qty1', width: 20 },
      { header: 'Qty (File 2 - Statement)', key: 'qty2', width: 20 },
      { header: 'Difference', key: 'diff', width: 15 },
      { header: 'Status', key: 'status', width: 20 }
    ];

    comparisonResult.forEach(item => {
      const row = worksheet.addRow(item);
      if (item.status === 'MATCH') {
        row.getCell('status').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFC6EFCE' } }; // Light Green
      } else {
        row.getCell('status').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC7CE' } }; // Light Red
      }
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `Comparison_Report_${new Date().getTime()}.xlsx`;
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  const filteredResults = comparisonResult.filter(item => {
    const matchesModel = item.model.toLowerCase().includes(filterModel.toLowerCase());
    const matchesColour = item.colour.toLowerCase().includes(filterColour.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || item.status === filterStatus;
    return matchesModel && matchesColour && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <Card className="p-8">
        <div className="flex flex-col items-center gap-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 uppercase tracking-tight">Excel Comparison Tool</h2>
            <p className="text-gray-500 mt-2">Upload two Excel reports to find differences in quantities</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
            <div className="space-y-4">
              <label className="text-sm font-bold text-gray-700 uppercase">File 1 (SAP Report)</label>
              <div className="relative border-2 border-dashed border-gray-200 rounded-2xl p-8 flex flex-col items-center justify-center hover:bg-gray-50 transition-all group">
                <input 
                  type="file" 
                  accept=".xlsx, .xls" 
                  onChange={(e) => setFile1(e.target.files?.[0] || null)}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <FileUp size={40} className="text-gray-400 group-hover:text-blue-500 transition-colors mb-3" />
                <p className="text-xs font-medium text-gray-500">{file1 ? file1.name : "Click to upload SAP report"}</p>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-sm font-bold text-gray-700 uppercase">File 2 (Statement Report)</label>
              <div className="relative border-2 border-dashed border-gray-200 rounded-2xl p-8 flex flex-col items-center justify-center hover:bg-gray-50 transition-all group">
                <input 
                  type="file" 
                  accept=".xlsx, .xls" 
                  onChange={(e) => setFile2(e.target.files?.[0] || null)}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <FileUp size={40} className="text-gray-400 group-hover:text-blue-500 transition-colors mb-3" />
                <p className="text-xs font-medium text-gray-500">{file2 ? file2.name : "Click to upload Statement report"}</p>
              </div>
            </div>
          </div>

          <button
            onClick={processFiles}
            disabled={!file1 || !file2 || loading}
            className={`px-12 py-4 rounded-xl font-bold text-white shadow-lg transition-all flex items-center gap-2 ${
              !file1 || !file2 || loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-200'
            }`}
          >
            {loading ? <RefreshCw size={20} className="animate-spin" /> : <RefreshCw size={20} />}
            Compare Reports
          </button>
        </div>
      </Card>

      {comparisonResult.length > 0 && (
        <Card className="p-0 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between bg-white gap-4">
            <div>
              <h3 className="text-lg font-bold text-gray-900 uppercase tracking-tight">Comparison Result</h3>
              <p className="text-xs text-gray-500 mt-1">Showing {filteredResults.length} of {comparisonResult.length} items</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                <input 
                  type="text" 
                  placeholder="Filter Model..." 
                  className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 w-40"
                  value={filterModel}
                  onChange={(e) => setFilterModel(e.target.value)}
                />
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                <input 
                  type="text" 
                  placeholder="Filter Colour..." 
                  className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 w-40"
                  value={filterColour}
                  onChange={(e) => setFilterColour(e.target.value)}
                />
              </div>
              <select 
                className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="ALL">All Status</option>
                <option value="MATCH">Match Only</option>
                <option value="FILE 1 HIGHER">File 1 Higher</option>
                <option value="FILE 2 HIGHER">File 2 Higher</option>
              </select>
              <button
                onClick={exportComparison}
                className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-xl font-bold text-xs uppercase hover:bg-green-700 transition-all shadow-lg shadow-green-200"
              >
                <Download size={16} />
                Export
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Model Name</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Colour Code</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Qty (SAP)</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Qty (Statement)</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Diff</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredResults.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">{item.model}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-600">{item.colour}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-600">{item.qty1}</td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-600">{item.qty2}</td>
                    <td className={`px-6 py-4 text-sm font-bold ${item.diff === 0 ? 'text-gray-400' : item.diff > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {item.diff > 0 ? `+${item.diff}` : item.diff}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        item.status === 'MATCH' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

function SettingsManager({ onUpdate }: { onUpdate: () => void }) {
  const [activeSubTab, setActiveSubTab] = useState<'users' | 'stores' | 'categories' | 'system'>('users');
  const [users, setUsers] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [categories, setCategories] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState<any>({});
  const [confirmModal, setConfirmModal] = useState<{ isOpen: boolean, title: string, message: string, onConfirm: () => void, type: 'danger' | 'info' }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'danger'
  });
  const [resetPassword, setResetPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);

  const fetchSettingsData = async () => {
    setLoading(true);
    try {
      const [uRes, sRes, pcRes, lcRes, ltRes, lcolRes, icolRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/stores'),
        fetch('/api/product-categories'),
        fetch('/api/leather-categories'),
        fetch('/api/leather-types'),
        fetch('/api/leather-colours'),
        fetch('/api/item-colours')
      ]);
      
      setUsers(await uRes.json());
      setStores(await sRes.json());
      setCategories({
        'Product Categories': await pcRes.json(),
        'Leather Categories': await lcRes.json(),
        'Leather Types': await ltRes.json(),
        'Leather Colours': await lcolRes.json(),
        'Item Colours': await icolRes.json()
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettingsData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    let url = '';
    let method = editingItem ? 'PUT' : 'POST';
    
    if (activeSubTab === 'users') {
      url = editingItem ? `/api/users/${editingItem.id}` : '/api/users';
    } else if (activeSubTab === 'stores') {
      url = editingItem ? `/api/stores/${editingItem.id}` : '/api/stores';
    } else if (activeSubTab === 'categories') {
      const endpoint = formData.categoryType.toLowerCase().replace(' ', '-');
      url = editingItem ? `/api/${endpoint}/${editingItem.id}` : `/api/${endpoint}`;
    }

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setModalOpen(false);
        fetchSettingsData();
        onUpdate();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string | number, type: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Confirm Delete',
      message: 'Are you sure you want to delete this item? This action cannot be undone.',
      type: 'danger',
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/${type}/${id}`, { method: 'DELETE' });
          if (res.ok) {
            fetchSettingsData();
            onUpdate();
          }
        } catch (err) {
          console.error(err);
        }
      }
    });
  };

  const handleResetDB = async () => {
    setShowResetPassword(true);
  };

  const confirmResetDB = async () => {
    if (resetPassword !== 'kuka@1234') {
      alert('Incorrect password');
      return;
    }

    try {
      const res = await fetch('/api/admin/reset-db', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: resetPassword })
      });
      if (res.ok) {
        alert('Database reset successful');
        setShowResetPassword(false);
        setResetPassword('');
        onUpdate();
      } else {
        const data = await res.json();
        alert(data.error || 'Reset failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBackup = async () => {
    try {
      const res = await fetch('/api/admin/backup');
      if (res.ok) {
        const data = await res.json();
        
        const workbook = new ExcelJS.Workbook();
        
        Object.entries(data).forEach(([tableName, rows]: [string, any]) => {
          const sheet = workbook.addWorksheet(tableName.toUpperCase());
          
          if (rows.length > 0) {
            // Add headers
            const headers = Object.keys(rows[0]);
            sheet.addRow(headers);
            
            // Add data
            rows.forEach((row: any) => {
              sheet.addRow(Object.values(row));
            });
            
            // Style headers
            sheet.getRow(1).font = { bold: true };
            sheet.getRow(1).fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFE0E0E0' }
            };
          } else {
            sheet.addRow(['No data available']);
          }
        });
        
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `kuka_backup_${new Date().toISOString().split('T')[0]}.xlsx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (err) {
      console.error(err);
      alert('Backup failed: ' + (err instanceof Error ? err.message : String(err)));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">ADVANCED SETTINGS</h2>
          <p className="text-sm text-gray-500 font-medium">Manage users, stores, and system configuration</p>
        </div>
        <div className="flex gap-2 bg-white p-1 rounded-xl border border-gray-100 shadow-sm">
          {(['users', 'stores', 'categories', 'system'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveSubTab(tab)}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                activeSubTab === tab ? 'bg-blue-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeSubTab === 'users' && (
        <Card className="overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Users size={20} className="text-blue-600" />
              USER MANAGEMENT
            </h3>
            <button
              onClick={() => {
                setEditingItem(null);
                setFormData({ email: '', password: '', role: 'reports', name: '' });
                setModalOpen(true);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
            >
              <Plus size={16} /> ADD USER
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Name</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Email</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Role</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">{u.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded-md text-[10px] font-black uppercase tracking-wider">
                        {u.role.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => {
                            setEditingItem(u);
                            setFormData({ ...u, password: '' });
                            setModalOpen(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(u.id, 'users')}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeSubTab === 'stores' && (
        <Card className="overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Store size={20} className="text-purple-600" />
              STORE MANAGEMENT
            </h3>
            <button
              onClick={() => {
                setEditingItem(null);
                setFormData({ id: '', name: '' });
                setModalOpen(true);
              }}
              className="px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-purple-700 transition-all shadow-lg shadow-purple-200"
            >
              <Plus size={16} /> ADD STORE
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Store ID</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Store Name</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {stores.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-bold text-gray-900">{s.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{s.name}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => {
                            setEditingItem(s);
                            setFormData(s);
                            setModalOpen(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(s.id, 'stores')}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeSubTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Object.entries(categories).map(([title, items]: [string, any[]]) => (
            <Card key={title} className="overflow-hidden">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <h4 className="text-xs font-black text-gray-900 uppercase tracking-widest">{title}</h4>
                <button
                  onClick={() => {
                    setEditingItem(null);
                    setFormData({ name: '', categoryType: title });
                    setModalOpen(true);
                  }}
                  className="p-1 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                >
                  <Plus size={16} />
                </button>
              </div>
              <div className="max-h-64 overflow-y-auto p-2 space-y-1">
                {items.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg group">
                    <span className="text-sm font-medium text-gray-700">{item.name}</span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => {
                          setEditingItem(item);
                          setFormData({ ...item, categoryType: title });
                          setModalOpen(true);
                        }}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded-md"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id, title.toLowerCase().replace(' ', '-'))}
                        className="p-1 text-red-600 hover:bg-red-50 rounded-md"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeSubTab === 'system' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="p-8 border-red-100 bg-red-50/30">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-red-100 rounded-2xl text-red-600">
                <RefreshCw size={24} />
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-red-900">RESET DATABASE</h3>
                  <p className="text-sm text-red-600 font-medium">This will permanently delete all transaction data. Use with extreme caution.</p>
                </div>
                <button
                  onClick={handleResetDB}
                  className="px-6 py-3 bg-red-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-red-700 transition-all shadow-lg shadow-red-200"
                >
                  RESET ALL DATA
                </button>
              </div>
            </div>
          </Card>

          <Card className="p-8 border-blue-100 bg-blue-50/30">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-100 rounded-2xl text-blue-600">
                <Download size={24} />
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-blue-900">BACKUP DATA</h3>
                  <p className="text-sm text-blue-600 font-medium">Download a complete backup of your inventory and transaction records.</p>
                </div>
                <button
                  onClick={handleBackup}
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                >
                  DOWNLOAD BACKUP
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Confirmation Modal */}
      <AnimatePresence>
        {confirmModal.isOpen && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-8 text-center space-y-6">
                <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto ${confirmModal.type === 'danger' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                  <AlertTriangle size={40} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">{confirmModal.title}</h3>
                  <p className="text-gray-500 font-medium leading-relaxed">{confirmModal.message}</p>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setConfirmModal({ ...confirmModal, isOpen: false })}
                    className="flex-1 px-6 py-3 bg-gray-100 text-gray-600 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-gray-200 transition-all"
                  >
                    CANCEL
                  </button>
                  <button
                    onClick={() => {
                      confirmModal.onConfirm();
                      setConfirmModal({ ...confirmModal, isOpen: false });
                    }}
                    className={`flex-1 px-6 py-3 text-white rounded-xl font-black text-xs uppercase tracking-widest transition-all shadow-lg ${confirmModal.type === 'danger' ? 'bg-red-600 hover:bg-red-700 shadow-red-200' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-200'}`}
                  >
                    CONFIRM
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reset DB Password Modal */}
      <AnimatePresence>
        {showResetPassword && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-8 text-center space-y-6">
                <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto text-red-600">
                  <RefreshCw size={40} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tight">RESET DATABASE</h3>
                  <p className="text-sm text-gray-500 font-medium">Enter admin password to confirm deletion of all transaction data.</p>
                </div>
                <input
                  type="password"
                  placeholder="Admin Password"
                  className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:border-red-600/20 focus:bg-white transition-all font-bold text-gray-700 text-center"
                  value={resetPassword}
                  onChange={e => setResetPassword(e.target.value)}
                />
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => { setShowResetPassword(false); setResetPassword(''); }}
                    className="flex-1 px-6 py-3 bg-gray-100 text-gray-600 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-gray-200 transition-all"
                  >
                    CANCEL
                  </button>
                  <button
                    onClick={confirmResetDB}
                    className="flex-1 px-6 py-3 bg-red-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-red-700 transition-all shadow-lg shadow-red-200"
                  >
                    RESET NOW
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-xl font-black text-gray-900 uppercase tracking-tight">
                  {editingItem ? 'EDIT' : 'ADD NEW'} {activeSubTab.slice(0, -1)}
                </h3>
                <button onClick={() => setModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleSave} className="p-6 space-y-4">
                {activeSubTab === 'users' && (
                  <>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                      <input
                        type="text"
                        required
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:border-blue-600/20 focus:bg-white transition-all font-bold text-gray-700"
                        value={formData.name || ''}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Email</label>
                      <input
                        type="email"
                        required
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:border-blue-600/20 focus:bg-white transition-all font-bold text-gray-700"
                        value={formData.email || ''}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Password {editingItem && '(Leave blank to keep current)'}</label>
                      <input
                        type="password"
                        required={!editingItem}
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:border-blue-600/20 focus:bg-white transition-all font-bold text-gray-700"
                        value={formData.password || ''}
                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Role</label>
                      <select
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:border-blue-600/20 focus:bg-white transition-all font-bold text-gray-700"
                        value={formData.role || 'reports'}
                        onChange={e => setFormData({ ...formData, role: e.target.value })}
                      >
                        <option value="admin">Admin</option>
                        <option value="reports">Reports Manager</option>
                        <option value="purchase_report">Purchase Auditor</option>
                        <option value="booking_report">Booking Auditor</option>
                        <option value="gmat_report">GMAT Auditor</option>
                        <option value="sfd_report">SFD Auditor</option>
                        <option value="stock_query">Stock Query</option>
                      </select>
                    </div>
                  </>
                )}

                {activeSubTab === 'stores' && (
                  <>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Store ID</label>
                      <input
                        type="text"
                        required
                        disabled={!!editingItem}
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:border-blue-600/20 focus:bg-white transition-all font-bold text-gray-700 disabled:opacity-50"
                        value={formData.id || ''}
                        onChange={e => setFormData({ ...formData, id: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Store Name</label>
                      <input
                        type="text"
                        required
                        className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:border-blue-600/20 focus:bg-white transition-all font-bold text-gray-700"
                        value={formData.name || ''}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                  </>
                )}

                {activeSubTab === 'categories' && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Name</label>
                    <input
                      type="text"
                      required
                      className="w-full px-4 py-3 bg-gray-50 border-2 border-transparent rounded-xl focus:border-blue-600/20 focus:bg-white transition-all font-bold text-gray-700"
                      value={formData.name || ''}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                )}

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="flex-1 px-6 py-3 bg-gray-100 text-gray-600 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-gray-200 transition-all"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                  >
                    SAVE CHANGES
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ExcelTranslator component has been migrated to /src/components/ColumnerReport.tsx
// BreakZone component has been replaced by /src/components/BranchWiseReport.tsx

function ExtractedDataManager({ type }: { type: string }) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [previewItem, setPreviewItem] = useState<any | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const fetchData = async () => {
    try {
      const res = await fetch(`/api/extracted-data/${type}`);
      const json = await res.json();
      setData(json);
      setSelectedIds(new Set()); // Reset selection on fetch
    } catch (e) {
      console.error("Error fetching data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [type]);

  const toggleSelectAll = () => {
    if (selectedIds.size === data.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(data.map(item => item.id)));
    }
  };

  const toggleSelect = (id: number) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await fetch(`/api/extracted-data/${deleteId}`, { method: 'DELETE' });
      setDeleteId(null);
      fetchData();
    } catch (e) {
      console.error("Error deleting data:", e);
    }
  };

  const handleExport = async () => {
    const itemsToExport = data.filter(item => selectedIds.has(item.id));
    if (itemsToExport.length === 0) {
      alert("Please select at least one record to export");
      return;
    }
    setExporting(true);

    try {
      const itemsPerFile = 20;
      const totalFiles = Math.ceil(itemsToExport.length / itemsPerFile);

      for (let i = 0; i < totalFiles; i++) {
        const workbook = new ExcelJS.Workbook();
        const chunk = itemsToExport.slice(i * itemsPerFile, (i + 1) * itemsPerFile);

        chunk.forEach((item, idx) => {
          const worksheet = workbook.addWorksheet(`Sheet ${idx + 1}`);
          const rowsData = item.data.rows;
          const occupied = new Set<string>();

          rowsData.forEach((rowData: any, rowIndex: number) => {
            let colIndex = 1;
            const rIdx = rowIndex + 1;

            rowData.cells.forEach((cellData: any) => {
              while (occupied.has(`${rIdx},${colIndex}`)) {
                colIndex++;
              }

              const cell = worksheet.getCell(rIdx, colIndex);
              cell.value = cellData.value;

              if (cellData.isBold) cell.font = { bold: true };
              if (cellData.alignment) cell.alignment = { horizontal: cellData.alignment, vertical: 'middle', wrapText: true };
              
              // Enhanced Borders
              const border: any = {};
              if (cellData.borders) {
                if (cellData.borders.top) border.top = { style: 'thin' };
                if (cellData.borders.bottom) border.bottom = { style: 'thin' };
                if (cellData.borders.left) border.left = { style: 'thin' };
                if (cellData.borders.right) border.right = { style: 'thin' };
              } else if (cellData.hasBorders) {
                border.top = border.bottom = border.left = border.right = { style: 'thin' };
              }
              if (Object.keys(border).length > 0) cell.border = border;

              if (cellData.backgroundColor) {
                cell.fill = {
                  type: 'pattern',
                  pattern: 'solid',
                  fgColor: { argb: 'FF' + cellData.backgroundColor.replace('#', '') }
                };
              }

              const mAcross = cellData.mergeAcross || 0;
              const mDown = cellData.mergeDown || 0;

              if (mAcross > 0 || mDown > 0) {
                const endRow = rIdx + mDown;
                const endCol = colIndex + mAcross;
                try {
                  worksheet.mergeCells(rIdx, colIndex, endRow, endCol);
                  for (let r = rIdx; r <= endRow; r++) {
                    for (let c = colIndex; c <= endCol; c++) {
                      occupied.add(`${r},${c}`);
                    }
                  }
                } catch (e) {}
              }
              colIndex++;
            });
          });

          if (item.data.columnWidths && Array.isArray(item.data.columnWidths)) {
            item.data.columnWidths.forEach((width: number, cIdx: number) => {
              const col = worksheet.getColumn(cIdx + 1);
              if (col) col.width = width;
            });
          } else {
            worksheet.columns.forEach(column => { column.width = 20; });
          }
        });

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}_Selected_Batch_${i + 1}_${new Date().getTime()}.xlsx`;
        a.click();
        window.URL.revokeObjectURL(url);
        
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    } catch (err) {
      console.error("Export error:", err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 uppercase tracking-tight">{type} Data</h2>
          <p className="text-gray-500 mt-1">Manage and export extracted {type} records</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={fetchData}
            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
          >
            <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={handleExport}
            disabled={selectedIds.size === 0 || exporting}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-white shadow-lg transition-all ${
              selectedIds.size === 0 || exporting ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 shadow-green-200'
            }`}
          >
            {exporting ? <RefreshCw size={20} className="animate-spin" /> : <Download size={20} />}
            Export Selected ({selectedIds.size})
          </button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 w-12">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    checked={data.length > 0 && selectedIds.size === data.length}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Date Added</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Preview Data</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">Loading records...</td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">No records found for {type}</td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id} className={`hover:bg-gray-50/50 transition-colors group ${selectedIds.has(item.id) ? 'bg-blue-50/30' : ''}`}>
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                        checked={selectedIds.has(item.id)}
                        onChange={() => toggleSelect(item.id)}
                      />
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">#{item.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">{new Date(item.created_at).toLocaleString('en-IN')}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="max-w-xs">
                        {item.data.summary ? (
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-gray-900">No: {item.data.summary.number || 'N/A'}</span>
                              <span className="text-gray-400">|</span>
                              <span className="font-medium text-blue-600">{item.data.summary.date || 'N/A'}</span>
                            </div>
                            <div className="text-xs flex flex-col">
                              <span className="text-gray-600"><span className="font-semibold">Client:</span> {item.data.summary.client || 'N/A'}</span>
                              <span className="text-gray-600"><span className="font-semibold">Sls:</span> {item.data.summary.salesPerson || 'N/A'}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="truncate">
                            {item.data.rows?.[0]?.cells?.map((c: any) => c.value).join(', ') || 'No preview available'}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setPreviewItem(item)}
                          className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="Preview"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => setDeleteId(item.id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <ConfirmModal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        title="Delete Record"
        message="Are you sure you want to delete this extracted record? This action cannot be undone."
      />

      {/* Preview Modal */}
      <AnimatePresence>
        {previewItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Data Preview</h3>
                  <p className="text-sm text-gray-500">Record #{previewItem.id} - {new Date(previewItem.created_at).toLocaleString('en-IN')}</p>
                </div>
                <button
                  onClick={() => setPreviewItem(null)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <X size={24} className="text-gray-500" />
                </button>
              </div>

              <div className="p-6 overflow-auto flex-1 bg-gray-50">
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <tbody>
                        {previewItem.data.rows.map((row: any, rIdx: number) => (
                          <tr key={rIdx}>
                            {row.cells.map((cell: any, cIdx: number) => (
                              <td
                                key={cIdx}
                                colSpan={(cell.mergeAcross || 0) + 1}
                                rowSpan={(cell.mergeDown || 0) + 1}
                                className={`p-2 text-sm min-w-[100px] ${cell.isBold ? 'font-bold' : ''} ${
                                  cell.borders 
                                    ? `${cell.borders.top ? 'border-t' : ''} ${cell.borders.bottom ? 'border-b' : ''} ${cell.borders.left ? 'border-l' : ''} ${cell.borders.right ? 'border-r' : ''} border-gray-400`
                                    : 'border border-gray-200'
                                }`}
                                style={{
                                  textAlign: cell.alignment || 'left',
                                  backgroundColor: cell.backgroundColor ? (cell.backgroundColor.startsWith('#') ? cell.backgroundColor : `#${cell.backgroundColor}`) : undefined
                                }}
                              >
                                {cell.value}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-gray-100 bg-white flex justify-end">
                <button
                  onClick={() => setPreviewItem(null)}
                  className="px-6 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-all"
                >
                  Close Preview
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- NEW COMPONENTS ---

const AdvancedAnalytics = ({ inventory = [], bookings = [], products = [], stores = [], purchases = [], discontinuedModels = [] }: any) => {
  const [sales, setSales] = useState<any[]>([]);
  const [transfers, setTransfers] = useState<any[]>([]);
  const [extractionDocs, setExtractionDocs] = useState<any[]>([]);
  const [loadingLocal, setLoadingLocal] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/sales').then(r => r.ok ? r.json() : []),
      fetch('/api/transfers').then(r => r.ok ? r.json() : []),
      fetch('/api/extracted-data').then(r => r.ok ? r.json() : [])
    ]).then(([salesJson, transfersJson, extractionJson]) => {
      setSales(Array.isArray(salesJson) ? salesJson : []);
      setTransfers(Array.isArray(transfersJson) ? transfersJson : []);
      setExtractionDocs(Array.isArray(extractionJson) ? extractionJson : []);
      setLoadingLocal(false);
    }).catch(err => {
      console.error(err);
      setLoadingLocal(false);
    });
  }, []);

  if (loadingLocal) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center gap-4">
        <RefreshCw className="animate-spin text-[#116298]" size={36} />
        <div className="text-gray-500 font-bold uppercase tracking-widest text-xs">Assembling Analytics Dashboard...</div>
      </div>
    );
  }

  // Stock Metrics
  const totalStockVal = inventory.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);
  const uniqueModelsCount = new Set(inventory.map((item: any) => item.model_no)).size;
  const discontinuedCount = inventory.filter((item: any) => (window as any).isDiscontinued?.(item.model_no)).reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);
  const activeProductsCount = products.length;

  // Bookings Metrics
  const pendingBookings = bookings.filter((b: any) => b.status === 'PENDING');
  const totalPendingBookingQty = pendingBookings.reduce((sum: number, b: any) => sum + (b.quantity || 0), 0);
  const totalPendingBookingCount = pendingBookings.length;
  const completedBookingsCount = bookings.filter((b: any) => b.status === 'DISPATCHED' || b.status === 'COMPLETED').length;

  // Sales Metrics
  const totalSalesQty = sales.reduce((sum: number, s: any) => sum + (s.quantity || 0), 0);
  const totalSalesValue = sales.reduce((sum: number, s: any) => sum + ((s.quantity || 0) * (s.sale_price || 0)), 0);
  const totalSalesCount = sales.length;

  // Transfers (GMAT) Metrics
  const totalTransfersCount = transfers.length;
  const transitTransfersQty = transfers.filter((t: any) => t.status === 'PENDING').reduce((sum: number, t: any) => sum + (t.quantity || 0), 0);

  // SFD (Sold From Display) Metrics
  const sfdBookings = bookings.filter((b: any) => b.is_sfd === 1);
  const sfdTotalCount = sfdBookings.length;
  const sfdPendingRemarks = sfdBookings.filter((b: any) => !b.sfd_remarks).length;

  // OCR Extracted Bills
  const totalOcrDocs = extractionDocs.length;
  const challanOcrCount = extractionDocs.filter((d: any) => d.type === 'Challan').length;
  const bill360OcrCount = extractionDocs.filter((d: any) => d.type === '360 Bill').length;
  const pochoOcrCount = extractionDocs.filter((d: any) => d.type === 'Pocho Bill').length;

  // Colors Categorization
  const leatherColorsCount: Record<string, number> = {};
  products.forEach((p: any) => {
    if (p.leather_colour) {
      const color = p.leather_colour.trim().toUpperCase();
      leatherColorsCount[color] = (leatherColorsCount[color] || 0) + 1;
    }
  });
  const sortedLeatherColors = Object.entries(leatherColorsCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const itemColorsCount: Record<string, number> = {};
  products.forEach((p: any) => {
    if (p.item_colour) {
      const col = p.item_colour.trim().toUpperCase();
      itemColorsCount[col] = (itemColorsCount[col] || 0) + 1;
    }
  });
  const sortedItemColors = Object.entries(itemColorsCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  // Categories Categorization
  const categoryCounts: Record<string, number> = {};
  products.forEach((p: any) => {
    if (p.product_category) {
      const cat = p.product_category.trim().toUpperCase();
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    }
  });
  const sortedCategories = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const mapStoreId = (id: string) => {
    if (id === 'AMB M12') return '7/26';
    if (id === 'M1112') return 'MNSR GD';
    return id;
  };

  // Compile Stores Real-time Summary List (all 11 stores)
  const storeAnalysisList = STORES.map(s => {
    const label = s === '7/26' ? 'AMB M12' : s === 'MNSR GD' ? 'M1112' : s;
    const storeStock = inventory
      .filter((item: any) => mapStoreId(item.store_id) === s)
      .reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);

    const storePendingBookings = bookings
      .filter((b: any) => b.status === 'PENDING' && (b.store_name === label || b.store_name === s))
      .reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);

    const storeSalesCount = sales
      .filter((sale: any) => sale.store_id === s || sale.store_id === label)
      .reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);

    return {
      id: s,
      label,
      stock: storeStock,
      bookings: storePendingBookings,
      sales: storeSalesCount
    };
  });

  return (
    <div className="space-y-6">
      {/* Top Main Heading */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#e2edf9] pb-4">
        <div>
          <h2 className="text-xl font-black text-[#116298] uppercase tracking-tight font-sans">
            ADVANCED SYSTEM INSIGHTS
          </h2>
          <p className="text-xs text-gray-500 font-semibold tracking-wide uppercase mt-0.5">
            Unified short-way summary of all active elements in our ecosystem.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-black text-[#116298] uppercase tracking-wider bg-[#edf4fc] border border-[#e2edf9] px-3.5 py-1.5 rounded-lg select-none">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          REAL-TIME DATA ENGINE ACTIVE
        </div>
      </div>

      {/* Grid 1: Stores & Branches Real-time Status */}
      <div className="space-y-2">
        <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest pl-1">
          Branch & Store Summary
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-11 gap-2.5">
          {storeAnalysisList.map(st => (
            <Card key={st.id} className="p-3 bg-white border border-[#e2edf9] rounded-lg shadow-[0_1px_2px_rgba(0,0,0,0.02)] hover:border-[#116298]/30 transition-all">
              <div className="text-[10px] font-black text-slate-800 border-b border-[#e2edf9]/60 pb-1 mb-1.5 uppercase truncate text-center bg-[#edf4fc]/40 py-0.5 rounded">
                {st.label}
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center justify-between text-slate-600 font-bold">
                  <span>Stock:</span>
                  <span className="text-slate-800 font-black font-mono">{st.stock}</span>
                </div>
                <div className={`flex items-center justify-between font-bold ${st.bookings > 0 ? "text-orange-650" : "text-slate-500 opacity-60"}`}>
                  <span>Booked:</span>
                  <span className="font-black font-mono">{st.bookings}</span>
                </div>
                <div className={`flex items-center justify-between font-bold ${st.sales > 0 ? "text-emerald-650" : "text-slate-500 opacity-60"}`}>
                  <span>Sold:</span>
                  <span className="font-black font-mono">{st.sales}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Grid 2: Operational Report Summaries (All Report Tabs summarized cleanly) */}
      <div className="space-y-2">
        <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest pl-1">
          Unified Report Sheets summary
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4.5">
          {/* Main Stock (Inventory) Card */}
          <Card className="p-4 bg-white border border-[#e2edf9] rounded-xl shadow-sm space-y-3 relative overflow-hidden">
            <div className="flex items-center gap-2.5 border-b border-[#e2edf9]/60 pb-2">
              <div className="p-1.5 bg-[#edf4fc] rounded text-[#116298]">
                <Store size={15} />
              </div>
              <div>
                <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-wider">Main Stock Report</h4>
                <p className="text-[9px] text-gray-400 font-bold uppercase">PHYSICAL STORE STOCK</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-[#f8fafc] p-2.5 rounded-lg text-center">
                <span className="block text-[8px] font-extrabold text-slate-400 uppercase">Stock pcs</span>
                <span className="text-base font-black text-[#116298] font-mono">{totalStockVal}</span>
              </div>
              <div className="bg-[#f8fafc] p-2.5 rounded-lg text-center">
                <span className="block text-[8px] font-extrabold text-slate-400 uppercase">models</span>
                <span className="text-base font-black text-slate-800 font-mono">{uniqueModelsCount}</span>
              </div>
              <div className="bg-[#f8fafc] p-2.5 rounded-lg text-center">
                <span className="block text-[8px] font-extrabold text-slate-400 uppercase">Catalog</span>
                <span className="text-base font-black text-slate-800 font-mono">{activeProductsCount}</span>
              </div>
            </div>
            <div className="text-[9px] font-bold text-red-700 bg-red-50 border border-red-100 p-1.5 rounded uppercase flex items-center justify-between">
              <span>Discontinued Stock Pieces:</span>
              <span className="font-extrabold font-mono">{discontinuedCount} pcs</span>
            </div>
          </Card>

          {/* Booking Report Card */}
          <Card className="p-4 bg-white border border-[#e2edf9] rounded-xl shadow-sm space-y-3 relative overflow-hidden">
            <div className="flex items-center gap-2.5 border-b border-[#e2edf9]/60 pb-2">
              <div className="p-1.5 bg-[#fff7ed] rounded text-orange-600">
                <ClipboardList size={15} />
              </div>
              <div>
                <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-wider">Booking Report</h4>
                <p className="text-[9px] text-gray-400 font-bold uppercase">Customer Bookings</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-orange-50/50 p-2.5 rounded-lg text-center">
                <span className="block text-[8px] font-extrabold text-orange-500 uppercase">Pending</span>
                <span className="text-base font-black text-orange-650 font-mono">{totalPendingBookingCount}</span>
              </div>
              <div className="bg-[#f8fafc] p-2.5 rounded-lg text-center">
                <span className="block text-[8px] font-extrabold text-slate-400 uppercase">total pcs</span>
                <span className="text-base font-black text-slate-800 font-mono">{totalPendingBookingQty}</span>
              </div>
              <div className="bg-[#f8fafc] p-2.5 rounded-lg text-center">
                <span className="block text-[8px] font-extrabold text-slate-400 uppercase">Dispatched</span>
                <span className="text-base font-black text-slate-800 font-mono">{completedBookingsCount}</span>
              </div>
            </div>
            <div className="text-[9px] font-bold text-orange-700 bg-orange-50 p-1.5 rounded uppercase flex items-center justify-between">
              <span>Awaiting Dispatch ratio:</span>
              <span className="font-extrabold">{(totalPendingBookingQty > 0 && bookings.length > 0) ? `${Math.round((totalPendingBookingCount / bookings.length) * 100)}%` : '0%'}</span>
            </div>
          </Card>

          {/* Sales Report Card */}
          <Card className="p-4 bg-white border border-[#e2edf9] rounded-xl shadow-sm space-y-3 relative overflow-hidden">
            <div className="flex items-center gap-2.5 border-b border-[#e2edf9]/60 pb-2">
              <div className="p-1.5 bg-[#ecfdf5] rounded text-emerald-600">
                <ShoppingCart size={15} />
              </div>
              <div>
                <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-wider">Sales Summary</h4>
                <p className="text-[9px] text-gray-400 font-bold uppercase">Completed Sales Rows</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-emerald-50/70 p-2.5 rounded-lg text-center">
                <span className="block text-[8px] font-extrabold text-emerald-600 uppercase">Sold pcs</span>
                <span className="text-base font-black text-emerald-650 font-mono">{totalSalesQty}</span>
              </div>
              <div className="bg-[#f8fafc] p-2.5 rounded-lg text-center">
                <span className="block text-[8px] font-extrabold text-slate-400 uppercase">Transactions</span>
                <span className="text-base font-black text-slate-800 font-mono">{totalSalesCount}</span>
              </div>
              <div className="bg-[#f8fafc] p-2.5 rounded-lg text-center">
                <span className="block text-[8px] font-extrabold text-slate-400 uppercase">Purchases</span>
                <span className="text-base font-black text-slate-800 font-mono">{purchases.length}</span>
              </div>
            </div>
            <div className="text-[9px] font-bold text-emerald-700 bg-emerald-50 p-1.5 rounded uppercase flex items-center justify-between">
              <span>Total Catalog Sales value:</span>
              <span className="font-extrabold font-mono">${totalSalesValue.toLocaleString()}</span>
            </div>
          </Card>

          {/* SFD Summary (Sold from Display) */}
          <Card className="p-4 bg-white border border-[#e2edf9] rounded-xl shadow-sm space-y-3 relative overflow-hidden">
            <div className="flex items-center gap-2.5 border-b border-[#e2edf9]/60 pb-2">
              <div className="p-1.5 bg-[#f5f3ff] rounded text-[#8b5cf6]">
                <LayoutGrid size={15} />
              </div>
              <div>
                <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-wider">Sold From Display</h4>
                <p className="text-[9px] text-gray-400 font-bold uppercase">SFD Bookings Status</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-violet-50/70 p-2.5 rounded-lg text-center font-bold">
                <span className="block text-[8px] font-extrabold text-[#8b5cf6] uppercase">SFD items</span>
                <span className="text-base font-black text-[#8b5cf6] font-mono">{sfdTotalCount}</span>
              </div>
              <div className="bg-[#f8fafc] p-2.5 rounded-lg text-center font-bold">
                <span className="block text-[8px] font-extrabold text-slate-400 uppercase">No Remarks</span>
                <span className="text-base font-black text-slate-800 font-mono">{sfdPendingRemarks}</span>
              </div>
              <div className="bg-[#f8fafc] p-2.5 rounded-lg text-center font-bold">
                <span className="block text-[8px] font-extrabold text-slate-400 uppercase">Delivered</span>
                <span className="text-base font-black text-emerald-650 font-mono">{bookings.filter((b: any) => b.is_sfd === 1 && (b.status === 'COMPLETED' || b.status === 'DISPATCHED')).length}</span>
              </div>
            </div>
            <div className="text-[9px] font-bold text-[#8b5cf6] bg-violet-50 p-1.5 rounded uppercase flex items-center justify-between">
              <span>Awaiting SFD verification:</span>
              <span className="font-extrabold">{sfdPendingRemarks} units pending</span>
            </div>
          </Card>

          {/* Internal Transfer (GMAT) Card */}
          <Card className="p-4 bg-white border border-[#e2edf9] rounded-xl shadow-sm space-y-3 relative overflow-hidden">
            <div className="flex items-center gap-2.5 border-b border-[#e2edf9]/60 pb-2">
              <div className="p-1.5 bg-[#f0f9ff] rounded text-sky-600">
                <ArrowLeftRight size={15} />
              </div>
              <div>
                <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-wider">GMAT Transfers</h4>
                <p className="text-[9px] text-gray-400 font-bold uppercase">Internal Store stock moves</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-sky-50/70 p-2.5 rounded-lg text-center">
                <span className="block text-[8px] font-extrabold text-sky-600 uppercase">Total count</span>
                <span className="text-base font-black text-sky-650 font-mono">{totalTransfersCount}</span>
              </div>
              <div className="bg-[#f8fafc] p-2.5 rounded-lg text-center">
                <span className="block text-[8px] font-extrabold text-slate-400 uppercase">transit pcs</span>
                <span className="text-base font-black text-amber-500 font-mono">{transitTransfersQty}</span>
              </div>
              <div className="bg-[#f8fafc] p-2.5 rounded-lg text-center">
                <span className="block text-[8px] font-extrabold text-slate-400 uppercase">Approved</span>
                <span className="text-base font-black text-emerald-600 font-mono">{transfers.filter((t: any) => t.status === 'APPROVED').length}</span>
              </div>
            </div>
            <div className="text-[9px] font-bold text-sky-700 bg-sky-50 p-1.5 rounded uppercase flex items-center justify-between font-sans">
              <span>Transit pieces ratio:</span>
              <span className="font-extrabold">{(transitTransfersQty > 0) ? `${transitTransfersQty} units on the move` : 'All Approved'}</span>
            </div>
          </Card>

          {/* OCR Bills & Extractions Card */}
          <Card className="p-4 bg-white border border-[#e2edf9] rounded-xl shadow-sm space-y-3 relative overflow-hidden">
            <div className="flex items-center gap-2.5 border-b border-[#e2edf9]/60 pb-2">
              <div className="p-1.5 bg-[#f0fdf4] rounded text-emerald-600">
                <FileText size={15} />
              </div>
              <div>
                <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-wider">OCR Extractions</h4>
                <p className="text-[9px] text-gray-400 font-bold uppercase">Document Digitization</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-[#f8fafc] p-2.5 rounded-lg text-center">
                <span className="block text-[8px] font-extrabold text-slate-400 uppercase">challans</span>
                <span className="text-base font-black text-slate-800 font-mono">{challanOcrCount}</span>
              </div>
              <div className="bg-[#f8fafc] p-2.5 rounded-lg text-center">
                <span className="block text-[8px] font-extrabold text-slate-400 uppercase">360 bills</span>
                <span className="text-base font-black text-slate-800 font-mono">{bill360OcrCount}</span>
              </div>
              <div className="bg-[#f8fafc] p-2.5 rounded-lg text-center">
                <span className="block text-[8px] font-extrabold text-slate-400 uppercase">pocho bills</span>
                <span className="text-base font-black text-slate-800 font-mono">{pochoOcrCount}</span>
              </div>
            </div>
            <div className="text-[9px] font-bold text-emerald-800 bg-emerald-50 p-1.5 rounded uppercase flex items-center justify-between">
              <span>Total Extracted Files count:</span>
              <span className="font-extrabold font-mono">{totalOcrDocs} Documents</span>
            </div>
          </Card>
        </div>
      </div>

      {/* Grid 3: Catalog Aesthetics (Products, categories, and colors) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4.5">
        {/* Categories Card */}
        <Card className="p-4 bg-white border border-[#e2edf9] rounded-xl shadow-sm space-y-4">
          <h4 className="text-[11px] font-black text-[#116298] uppercase tracking-wider border-b border-[#e2edf9]/60 pb-2">
            Catalog Categories summary
          </h4>
          <div className="space-y-2">
            {sortedCategories.map(([cat, count]: any, idx) => {
              const pct = Math.round((count / activeProductsCount) * 100) || 0;
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold text-gray-600 uppercase">
                    <span className="truncate">{cat}</span>
                    <span className="text-slate-800 font-extrabold font-mono">{count} units ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-[#116298] h-full" style={{ width: `${pct}%` }}></div>
                  </div>
                </div>
              );
            })}
            {sortedCategories.length === 0 && (
              <p className="text-[10px] uppercase font-bold text-gray-400 text-center py-6">No category data loaded</p>
            )}
          </div>
        </Card>

        {/* Top Leather Colors Card */}
        <Card className="p-4 bg-white border border-[#e2edf9] rounded-xl shadow-sm space-y-4">
          <h4 className="text-[11px] font-black text-[#116298] uppercase tracking-wider border-b border-[#e2edf9]/60 pb-2">
            Leather Colours Summary
          </h4>
          <div className="space-y-2.5">
            {sortedLeatherColors.map(([color, count]: any, idx) => (
              <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100/60 rounded-lg text-[11px] font-bold uppercase transition-colors">
                <div className="flex items-center gap-2 relative">
                  <span className="w-2.5 h-2.5 rounded-sm border border-gray-300" style={{ backgroundColor: color === 'WHITE' ? '#fff' : color === 'BLACK' ? '#000' : '#8c6239' }}></span>
                  <span className="text-slate-600 truncate max-w-[150px]">{color}</span>
                </div>
                <span className="text-[#116298] font-black font-mono">{count} products</span>
              </div>
            ))}
            {sortedLeatherColors.length === 0 && (
              <p className="text-[10px] uppercase font-bold text-gray-400 text-center py-6">No leather color data</p>
            )}
          </div>
        </Card>

        {/* Top Item Colors Card */}
        <Card className="p-4 bg-white border border-[#e2edf9] rounded-xl shadow-sm space-y-4">
          <h4 className="text-[11px] font-black text-[#116298] uppercase tracking-wider border-b border-[#e2edf9]/60 pb-2">
            Item Colours Summary
          </h4>
          <div className="space-y-2.5">
            {sortedItemColors.map(([colName, count]: any, idx) => (
              <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100/60 rounded-lg text-[11px] font-bold uppercase transition-colors">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full border border-gray-300 bg-teal-600"></span>
                  <span className="text-slate-600 truncate max-w-[150px]">{colName}</span>
                </div>
                <span className="text-[#116298] font-black font-mono">{count} models</span>
              </div>
            ))}
            {sortedItemColors.length === 0 && (
              <p className="text-[10px] uppercase font-bold text-gray-400 text-center py-6">No item color data</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

const BreakZone = () => {
  const [activeGame, setActiveGame] = useState<'snake' | 'flappy' | '2048' | 'memory' | 'bash' | null>(null);

  const games = [
    {
      id: 'snake',
      name: 'Cyber Snake',
      desc: 'Master the grid. Conquer the neon.',
      icon: <div className="grid grid-cols-10 grid-rows-10 gap-1 opacity-20">{[...Array(100)].map((_, i) => <div key={i} className={`w-4 h-4 rounded-sm ${[45,46,47,57].includes(i) ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' : 'bg-gray-800'}`} />)}</div>,
      color: 'bg-neutral-900',
      accent: 'text-green-400'
    },
    {
      id: 'flappy',
      name: 'Flappy Data',
      desc: 'Navigate the data packet through the firewalls. Click or press Space to fly!',
      icon: <div className="flex items-center justify-center animate-bounce"><Zap size={48} className="text-yellow-400" fill="currentColor" /></div>,
      color: 'bg-sky-600',
      accent: 'text-sky-200'
    },
    {
      id: '2048',
      name: 'Data Merge 2048',
      desc: 'Combine data blocks to reach the master 2048 cell.',
      icon: <div className="grid grid-cols-2 grid-rows-2 gap-2 opacity-20"><div className="w-12 h-12 bg-orange-500 rounded-lg"/><div className="w-12 h-12 bg-yellow-500 rounded-lg"/><div className="w-12 h-12 bg-orange-600 rounded-lg"/><div className="w-12 h-12 bg-yellow-600 rounded-lg"/></div>,
      color: 'bg-amber-900',
      accent: 'text-amber-400'
    },
    {
      id: 'memory',
      name: 'Office Memory',
      desc: 'Find matching office tools under the tiles.',
      icon: <div className="flex gap-4 opacity-20"><div className="w-16 h-20 bg-white/20 rounded-lg border-2 border-white/40"/><div className="w-16 h-20 bg-white/20 rounded-lg border-2 border-white/40"/></div>,
      color: 'bg-indigo-900',
      accent: 'text-indigo-400'
    },
    {
      id: 'bash',
      name: 'Data Bash',
      desc: 'Click the data points before they disappear!',
      icon: <div className="relative w-32 h-32 opacity-20"><div className="absolute top-0 right-0 w-8 h-8 bg-white rounded-full"/><div className="absolute bottom-4 left-8 w-12 h-12 bg-white rounded-full"/><div className="absolute top-10 left-2 w-6 h-6 bg-white rounded-full"/></div>,
      color: 'bg-rose-900',
      accent: 'text-rose-400'
    }
  ];

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-black text-gray-900 uppercase tracking-tighter flex items-center gap-3">
            <Coffee className="text-orange-500" size={32} />
            Break Zone
          </h2>
          {activeGame === 'flappy' && (
            <div className="px-4 py-2 bg-sky-100 text-sky-800 rounded-full text-xs font-black uppercase tracking-widest animate-pulse">
              How to play: Click or Press [Space] to jump!
            </div>
          )}
        </div>
        <p className="text-gray-500 font-medium">Recharge your mind with some quick, fun games. You deserve it!</p>
      </div>

      {!activeGame ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {games.map(game => (
            <button 
              key={game.id}
              onClick={() => setActiveGame(game.id as any)}
              className={`group relative h-64 rounded-3xl overflow-hidden shadow-xl hover:scale-[1.02] transition-all text-left ${game.color}`}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                {game.icon}
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent p-8 flex flex-col justify-end">
                <h3 className="text-2xl font-black text-white uppercase italic tracking-widest">{game.name}</h3>
                <p className="text-white/70 font-bold text-xs uppercase mb-4 leading-tight">{game.desc}</p>
                <div className={`flex items-center gap-2 ${game.accent} font-black text-xs uppercase tracking-widest group-hover:gap-4 transition-all`}>
                  Play Now <ChevronRight size={16} />
                </div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <button 
            onClick={() => setActiveGame(null)}
            className="flex items-center gap-2 text-gray-500 font-bold hover:text-gray-900 transition-colors uppercase text-sm tracking-widest w-fit group"
          >
            <div className="p-2 bg-gray-100 rounded-lg group-hover:bg-gray-200">
               <ArrowLeftRight size={16} className="rotate-180" /> 
            </div>
            Back to Games
          </button>
          
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden min-h-[600px] flex items-center justify-center p-4 md:p-12">
            {activeGame === 'snake' && <CyberSnake />}
            {activeGame === 'flappy' && <FlappyData />}
            {activeGame === '2048' && <DataMerge2048 />}
            {activeGame === 'memory' && <OfficeMemory />}
            {activeGame === 'bash' && <DataBash />}
          </div>
        </div>
      )}
    </div>
  );
};

const CyberSnake = () => {
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState({ x: 15, y: 15 });
  const [dir, setDir] = useState({ x: 0, y: -1 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('snake_highscore') || 0));
  const [gameOver, setGameOver] = useState(false);
  const gridSize = 20;

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('snake_highscore', score.toString());
    }
  }, [score, highScore]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp': if (dir.y !== 1) setDir({ x: 0, y: -1 }); break;
        case 'ArrowDown': if (dir.y !== -1) setDir({ x: 0, y: 1 }); break;
        case 'ArrowLeft': if (dir.x !== 1) setDir({ x: -1, y: 0 }); break;
        case 'ArrowRight': if (dir.x !== -1) setDir({ x: 1, y: 0 }); break;
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [dir]);

  useEffect(() => {
    if (gameOver) return;
    const move = setInterval(() => {
      setSnake(prev => {
        const head = { x: prev[0].x + dir.x, y: prev[0].y + dir.y };
        
        if (head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize || prev.some(s => s.x === head.x && s.y === head.y)) {
          setGameOver(true);
          return prev;
        }

        const newSnake = [head, ...prev];
        if (head.x === food.x && head.y === food.y) {
          setScore(s => s + 10);
          setFood({
            x: Math.floor(Math.random() * gridSize),
            y: Math.floor(Math.random() * gridSize)
          });
        } else {
          newSnake.pop();
        }
        return newSnake;
      });
    }, 150);
    return () => clearInterval(move);
  }, [dir, food, gameOver]);

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-md">
      <div className="flex justify-between w-full items-center">
        <div className="flex flex-col">
          <div className="text-2xl font-black italic uppercase">Score: <span className="text-green-500">{score}</span></div>
          <div className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Personal Best: {highScore}</div>
        </div>
        {gameOver && (
          <button 
            onClick={() => { setSnake([{ x: 10, y: 10 }]); setScore(0); setGameOver(false); }}
            className="px-6 py-2 bg-green-500 text-white font-black uppercase rounded-full shadow-lg"
          >
            Restart
          </button>
        )}
      </div>

      <div 
        className="w-full aspect-square bg-neutral-900 rounded-xl border-8 border-neutral-800 relative overflow-hidden grid"
        style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
      >
        {[...Array(gridSize * gridSize)].map((_, i) => {
          const x = i % gridSize;
          const y = Math.floor(i / gridSize);
          const isFood = food.x === x && food.y === y;
          const isSnake = snake.some(s => s.x === x && s.y === y);
          const isHead = snake[0].x === x && snake[0].y === y;
          
          return (
            <div 
              key={i} 
              className={`${
                isHead ? 'bg-green-400 shadow-[0_0_10px_#4ade80] z-10' : 
                isSnake ? 'bg-green-600' : 
                isFood ? 'bg-red-500 shadow-[0_0_15px_#ef4444] animate-pulse rounded-full border-2 border-neutral-900' : ''
              }`} 
            />
          );
        })}
        {gameOver && (
          <div className="absolute inset-0 bg-neutral-900/95 flex flex-col items-center justify-center text-center p-8 backdrop-blur-sm z-50">
            <h4 className="text-5xl font-black text-red-500 uppercase italic mb-2 tracking-tighter">DATA CORRUPTED</h4>
            <div className="space-y-1 mb-8">
              <p className="text-white font-bold text-2xl uppercase italic">Final Score: {score}</p>
              <p className="text-green-500 font-black text-sm uppercase tracking-widest">Personal Best: {highScore}</p>
              {score >= highScore && score > 0 && (
                <div className="mt-2 inline-block px-3 py-1 bg-green-500 text-black text-[10px] font-black rounded uppercase animate-bounce">
                  New Record!
                </div>
              )}
            </div>
            <button 
              onClick={() => { setSnake([{ x: 10, y: 10 }]); setScore(0); setGameOver(false); }}
              className="px-10 py-3 bg-white text-black font-black uppercase rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-transform"
            >
              Reboot System
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const FlappyData = () => {
  const [birdY, setBirdY] = useState(250);
  const [velocity, setVelocity] = useState(0);
  const [pipes, setPipes] = useState<{ x: number; height: number; id: number }[]>([]);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('flappy_highscore') || 0));
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('flappy_highscore', score.toString());
    }
  }, [score, highScore]);

  const gravity = 0.6;
  const jump = -8;
  const pipeWidth = 60;
  const pipeGap = 160;
  const gameWidth = 400;
  const gameHeight = 500;

  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const gameLoop = setInterval(() => {
      setBirdY((y) => {
        const nextY = y + velocity;
        if (nextY > gameHeight - 30 || nextY < 0) {
          setGameOver(true);
          return y;
        }
        return nextY;
      });
      setVelocity((v) => v + gravity);

      setPipes((prev) => {
        const nextPipes = prev.map((p) => ({ ...p, x: p.x - 3 }));
        
        // Remove off-screen pipes
        if (nextPipes.length > 0 && nextPipes[0].x < -pipeWidth) {
          nextPipes.shift();
          setScore((s) => s + 1);
        }

        // Add new pipe
        if (nextPipes.length === 0 || nextPipes[nextPipes.length - 1].x < gameWidth - 200) {
          nextPipes.push({
            x: gameWidth,
            height: Math.random() * (gameHeight - pipeGap - 100) + 50,
            id: Math.random(),
          });
        }

        return nextPipes;
      });
    }, 20);

    return () => clearInterval(gameLoop);
  }, [gameStarted, gameOver, velocity]);

  // Collision detection
  useEffect(() => {
    const birdRect = { top: birdY, bottom: birdY + 30, left: 100, right: 130 };
    pipes.forEach((pipe) => {
      if (
        birdRect.right > pipe.x &&
        birdRect.left < pipe.x + pipeWidth &&
        (birdRect.top < pipe.height || birdRect.bottom > pipe.height + pipeGap)
      ) {
        setGameOver(true);
      }
    });
  }, [birdY, pipes]);

  const handleAction = () => {
    if (gameOver) {
      setBirdY(250);
      setVelocity(0);
      setPipes([]);
      setScore(0);
      setGameOver(false);
      setGameStarted(true);
    } else if (!gameStarted) {
      setGameStarted(true);
      setVelocity(jump);
    } else {
      setVelocity(jump);
    }
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleAction();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [gameOver, gameStarted]);

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-lg">
      <div className="flex justify-between w-full items-center">
        <div className="flex flex-col">
          <h3 className="text-3xl font-black italic text-sky-900 uppercase">Score: {score}</h3>
          <div className="text-[10px] font-black uppercase text-sky-600/60 tracking-widest">Record: {highScore} nodes</div>
        </div>
      </div>

      <div 
        onClick={handleAction}
        className="relative w-full h-[500px] bg-sky-400 rounded-3xl border-8 border-sky-300 overflow-hidden cursor-pointer shadow-2xl select-none"
      >
        {/* Background Clouds */}
        <div className="absolute inset-0 opacity-30 pointer-events-none">
           {[...Array(5)].map((_, i) => (
             <div key={i} className="absolute bg-white rounded-full" style={{ 
               width: 100 + (i*20), 
               height: 40, 
               top: 50 + (i*80), 
               left: (i*100) + 'px',
               animation: `float ${10 + i}s linear infinite`
             }} />
           ))}
        </div>

        {/* Bird (Data Packet) */}
        <div 
          className="absolute left-[100px] w-8 h-8 bg-yellow-400 rounded-lg shadow-lg flex items-center justify-center transition-transform"
          style={{ top: birdY, transform: `rotate(${velocity * 3}deg)` }}
        >
          <Zap size={20} className="text-yellow-600" fill="currentColor" />
          <div className="absolute -right-1 top-1 w-2 h-2 bg-white rounded-full" />
        </div>

        {/* Pipes (Firewalls) */}
        {pipes.map((pipe) => (
          <React.Fragment key={pipe.id}>
            {/* Top Pipe */}
            <div 
              className="absolute bg-sky-800 border-x-4 border-b-4 border-sky-900 rounded-b-xl"
              style={{ left: pipe.x, top: 0, width: pipeWidth, height: pipe.height }}
            >
              <div className="absolute bottom-0 w-[120%] -left-[10%] h-6 bg-sky-900 rounded-lg" />
            </div>
            {/* Bottom Pipe */}
            <div 
              className="absolute bg-sky-800 border-x-4 border-t-4 border-sky-900 rounded-t-xl"
              style={{ left: pipe.x, top: pipe.height + pipeGap, width: pipeWidth, height: gameHeight - (pipe.height + pipeGap) }}
            >
              <div className="absolute top-0 w-[120%] -left-[10%] h-6 bg-sky-900 rounded-lg" />
            </div>
          </React.Fragment>
        ))}

        {/* Start Overlay */}
        {!gameStarted && (
          <div className="absolute inset-0 bg-sky-900/40 backdrop-blur-sm flex flex-col items-center justify-center text-center p-8">
            <div className="w-20 h-20 bg-yellow-400 rounded-3xl shadow-2xl flex items-center justify-center mb-6 animate-bounce">
               <Zap size={48} className="text-yellow-600" fill="currentColor" />
            </div>
            <h4 className="text-4xl font-black text-white uppercase italic mb-2">Flappy Data</h4>
            <p className="text-white/80 font-bold text-sm uppercase tracking-widest">Click to Start Transmission</p>
          </div>
        )}

        {/* Game Over Overlay */}
        {gameOver && (
          <div className="absolute inset-0 bg-red-900/90 backdrop-blur-md flex flex-col items-center justify-center text-center p-8 z-50">
            <h4 className="text-6xl font-black text-white uppercase italic mb-2 tracking-tighter">CONNECTION LOST</h4>
            <div className="space-y-1 mb-8">
              <p className="text-red-200 text-2xl font-bold uppercase italic">Nodes Reached: {score}</p>
              <p className="text-white font-black text-sm uppercase tracking-widest opacity-80">Best Transmission: {highScore}</p>
              {score >= highScore && score > 0 && (
                <div className="mt-2 inline-block px-3 py-1 bg-yellow-400 text-red-900 text-[10px] font-black rounded uppercase animate-pulse">
                  Unprecedented Efficiency!
                </div>
              )}
            </div>
            <button 
              onClick={handleAction}
              className="px-12 py-4 bg-white text-red-900 font-extrabold uppercase rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-transform"
            >
              Retry Protocol
            </button>
          </div>
        )}
      </div>
      
      <div className="flex items-center gap-4 text-sky-600/50 font-black uppercase text-[10px] tracking-widest">
         <span>Avoid the Firewalls</span>
         <span>•</span>
         <span>Space or Click to Fly</span>
      </div>
    </div>
  );
};


const DataMerge2048 = () => {
  const [grid, setGrid] = useState<number[][]>(
    Array(4).fill(0).map(() => Array(4).fill(0))
  );
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('2048_highscore') || 0));
  const [gameOver, setGameOver] = useState(false);

  const checkGameOver = (currentGrid: number[][]) => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (currentGrid[r][c] === 0) return false;
        if (c < 3 && currentGrid[r][c] === currentGrid[r][c + 1]) return false;
        if (r < 3 && currentGrid[r][c] === currentGrid[r + 1][c]) return false;
      }
    }
    return true;
  };

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('2048_highscore', score.toString());
    }
  }, [score, highScore]);

  const addRandomTile = (currentGrid: number[][]) => {
    const empty = [];
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++)
        if (currentGrid[r][c] === 0) empty.push({ r, c });
    
    if (empty.length > 0) {
      const { r, c } = empty[Math.floor(Math.random() * empty.length)];
      currentGrid[r][c] = Math.random() < 0.9 ? 2 : 4;
    }
    if (checkGameOver(currentGrid)) setGameOver(true);
  };

  useEffect(() => {
    const startGrid = Array(4).fill(0).map(() => Array(4).fill(0));
    addRandomTile(startGrid);
    addRandomTile(startGrid);
    setGrid(startGrid);
  }, []);

  const move = (direction: 'up' | 'down' | 'left' | 'right') => {
    let newGrid = JSON.parse(JSON.stringify(grid));
    let moved = false;

    const rotate = (matrix: any[][]) => matrix[0].map((_, index) => matrix.map(row => row[index]).reverse());

    if (direction === 'up') newGrid = rotate(rotate(rotate(newGrid)));
    if (direction === 'down') newGrid = rotate(newGrid);
    if (direction === 'left') { /* normal */ }
    if (direction === 'right') newGrid = rotate(rotate(newGrid));

    for (let r = 0; r < 4; r++) {
      let row = newGrid[r].filter((v: number) => v !== 0);
      for (let i = 0; i < row.length - 1; i++) {
        if (row[i] === row[i + 1]) {
          row[i] *= 2;
          setScore(s => s + row[i]);
          row.splice(i + 1, 1);
          moved = true;
        }
      }
      while (row.length < 4) row.push(0);
      if (JSON.stringify(newGrid[r]) !== JSON.stringify(row)) moved = true;
      newGrid[r] = row;
    }

    if (direction === 'up') newGrid = rotate(newGrid);
    if (direction === 'down') newGrid = rotate(rotate(rotate(newGrid)));
    if (direction === 'right') newGrid = rotate(rotate(newGrid));

    if (moved) {
      addRandomTile(newGrid);
      setGrid(newGrid);
    }
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') move('up');
      if (e.key === 'ArrowDown') move('down');
      if (e.key === 'ArrowLeft') move('left');
      if (e.key === 'ArrowRight') move('right');
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [grid]);

  const colors: Record<number, string> = {
    0: 'bg-amber-100/50',
    2: 'bg-amber-100 text-amber-900',
    4: 'bg-amber-200 text-amber-900',
    8: 'bg-orange-200 text-orange-900',
    16: 'bg-orange-300 text-orange-900',
    32: 'bg-orange-400 text-white',
    64: 'bg-orange-600 text-white',
    128: 'bg-yellow-400 text-white shadow-[0_0_10px_orange]',
    256: 'bg-yellow-500 text-white shadow-[0_0_15px_orange]',
    512: 'bg-yellow-600 text-white shadow-[0_0_20px_orange]',
    1024: 'bg-yellow-700 text-white',
    2048: 'bg-yellow-800 text-white font-black animate-pulse',
  };

  return (
    <div className="flex flex-col items-center gap-8 relative">
      <div className="flex justify-between w-full max-w-sm items-center">
        <div className="flex flex-col">
          <h3 className="text-3xl font-black italic text-amber-900">SCORE: {score}</h3>
          <div className="text-[10px] font-black uppercase text-amber-700/60 tracking-widest">Best Fusion: {highScore}</div>
        </div>
        <button onClick={() => {
          const startGrid = Array(4).fill(0).map(() => Array(4).fill(0));
          addRandomTile(startGrid);
          addRandomTile(startGrid);
          setGrid(startGrid);
          setScore(0);
          setGameOver(false);
        }} className="text-xs font-black uppercase text-amber-600 hover:text-amber-900">Reset</button>
      </div>
      <div className="bg-amber-200 p-4 rounded-3xl shadow-xl gap-4 grid grid-cols-4 grid-rows-4 w-full max-w-md aspect-square relative overflow-hidden">
        {grid.flat().map((val, i) => (
          <div key={i} className={`${colors[val] || 'bg-black text-white'} flex items-center justify-center text-2xl font-black rounded-2xl transition-all duration-100`}>
            {val !== 0 && val}
          </div>
        ))}
        {gameOver && (
          <div className="absolute inset-0 bg-amber-900/90 flex flex-col items-center justify-center text-center p-8 backdrop-blur-md z-50">
            <h4 className="text-5xl font-black text-white uppercase italic mb-2 tracking-tighter">GRID LOCKED</h4>
            <div className="space-y-1 mb-8">
              <p className="text-amber-200 text-2xl font-bold uppercase italic">Final Score: {score}</p>
              <p className="text-white font-black text-sm uppercase tracking-widest opacity-80">Best Merge: {highScore}</p>
              {score >= highScore && score > 0 && (
                <div className="mt-2 inline-block px-3 py-1 bg-yellow-400 text-amber-900 text-[10px] font-black rounded uppercase animate-bounce">
                  New Legend!
                </div>
              )}
            </div>
            <button 
              onClick={() => {
                const startGrid = Array(4).fill(0).map(() => Array(4).fill(0));
                addRandomTile(startGrid);
                addRandomTile(startGrid);
                setGrid(startGrid);
                setScore(0);
                setGameOver(false);
              }}
              className="px-10 py-3 bg-white text-amber-900 font-extrabold uppercase rounded-xl shadow-2xl hover:scale-105 active:scale-95 transition-transform"
            >
              Restart Simulation
            </button>
          </div>
        )}
      </div>
      <p className="text-amber-700 font-bold uppercase text-[10px] tracking-widest animate-bounce">Use Arrow Keys to Merge Data</p>
    </div>
  );
};

const OfficeMemory = () => {
  const icons = [Search, Package, ShoppingCart, Calendar, ArrowLeftRight, FileText, ClipboardList, Globe];
  const [cards, setCards] = useState<any[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [bestMoves, setBestMoves] = useState(() => {
    const saved = localStorage.getItem('memory_best_moves');
    return saved ? Number(saved) : null;
  });

  useEffect(() => {
    if (matched.length === 16) {
      if (bestMoves === null || moves < bestMoves) {
        setBestMoves(moves);
        localStorage.setItem('memory_best_moves', moves.toString());
      }
    }
  }, [matched, moves, bestMoves]);

  useEffect(() => {
    const pair = [...icons, ...icons].sort(() => Math.random() - 0.5).map((Icon, i) => ({ Icon, i, id: Math.random() }));
    setCards(pair);
  }, []);

  const handleFlip = (idx: number) => {
    if (flipped.length === 2 || flipped.includes(idx) || matched.includes(idx)) return;
    const newFlipped = [...flipped, idx];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      if (cards[newFlipped[0]].Icon === cards[newFlipped[1]].Icon) {
        setMatched(m => [...m, ...newFlipped]);
        setFlipped([]);
      } else {
        setTimeout(() => setFlipped([]), 1000);
      }
    }
  };

  const reset = () => {
    const pair = [...icons, ...icons].sort(() => Math.random() - 0.5).map((Icon, i) => ({ Icon, i, id: Math.random() }));
    setCards(pair);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-2xl relative">
      <div className="flex justify-between w-full items-center">
        <div className="flex flex-col">
          <div className="text-2xl font-black text-indigo-900 uppercase italic">Moves: {moves}</div>
          <div className="text-[10px] font-black uppercase text-indigo-500/60 tracking-widest">
            {bestMoves ? `Best Goal: ${bestMoves} moves` : 'Complete set to save record'}
          </div>
        </div>
        <button onClick={reset} className="text-xs font-black uppercase text-indigo-500">Reset</button>
      </div>
      <div className="grid grid-cols-4 gap-4 w-full relative">
        {cards.map((card, i) => {
          const isOpen = flipped.includes(i) || matched.includes(i);
          const Icon = card.Icon;
          return (
            <button 
              key={card.id}
              onClick={() => handleFlip(i)}
              className="aspect-[3/4] rounded-2xl transition-all duration-300 relative"
            >
              <div className={`absolute inset-0 bg-indigo-600 rounded-2xl border-4 border-indigo-500 shadow-lg flex items-center justify-center transition-all ${isOpen ? 'opacity-0 scale-90' : 'opacity-100 scale-100'}`}>
                 <FileText className="text-indigo-300" size={32} />
              </div>
              <div className={`absolute inset-0 bg-white rounded-2xl border-4 border-indigo-200 shadow-xl flex items-center justify-center transition-all ${!isOpen ? 'opacity-0 scale-90' : 'opacity-100 scale-100'}`}>
                 <Icon className="text-indigo-600" size={40} />
              </div>
            </button>
          );
        })}
        {matched.length === 16 && (
           <div className="absolute inset-0 bg-indigo-900/90 flex flex-col items-center justify-center text-center p-8 backdrop-blur-md z-50 rounded-3xl">
             <h4 className="text-5xl font-black text-white uppercase italic mb-2 tracking-tighter">DATA SYNCED</h4>
             <div className="space-y-1 mb-8">
               <p className="text-indigo-200 text-2xl font-bold uppercase italic">Moves: {moves}</p>
               <p className="text-white font-black text-sm uppercase tracking-widest opacity-80">Efficiency Record: {bestMoves}</p>
               {(bestMoves === null || moves <= bestMoves) && moves > 0 && (
                 <div className="mt-2 inline-block px-3 py-1 bg-green-400 text-indigo-900 text-[10px] font-black rounded uppercase animate-bounce">
                   Optimized Workflow!
                 </div>
               )}
             </div>
             <button 
               onClick={reset}
               className="px-10 py-3 bg-white text-indigo-900 font-extrabold uppercase rounded-xl shadow-2xl hover:scale-105 active:scale-95 transition-transform"
             >
               Refresh Buffer
             </button>
           </div>
        )}
      </div>
    </div>
  );
};

const DataBash = () => {
  const [points, setPoints] = useState<any[]>([]);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('bash_highscore') || 0));
  const [timeLeft, setTimeLeft] = useState(30);
  const [isGameOver, setIsGameOver] = useState(false);

  useEffect(() => {
    if (isGameOver && score > highScore) {
      setHighScore(score);
      localStorage.setItem('bash_highscore', score.toString());
    }
  }, [isGameOver, score, highScore]);

  useEffect(() => {
    if (timeLeft <= 0) {
      setIsGameOver(true);
      return;
    }
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isGameOver]);

  useEffect(() => {
    if (isGameOver) return;
    const spawn = setInterval(() => {
      setPoints(prev => [
        ...prev.slice(-10),
        {
          id: Math.random(),
          x: Math.random() * 80 + 10,
          y: Math.random() * 80 + 10,
        }
      ]);
    }, 800);
    return () => clearInterval(spawn);
  }, [isGameOver]);

  const handleBash = (id: number) => {
    setScore(s => s + 1);
    setPoints(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-4xl h-full">
      <div className="flex justify-between w-full items-center">
        <div className="flex flex-col">
          <div className="text-3xl font-black italic text-rose-900">SCORE: {score}</div>
          <div className="text-[10px] font-black uppercase text-rose-600/60 tracking-widest">Record: {highScore} Bashes</div>
        </div>
        <div className={`text-2xl font-black ${timeLeft < 10 ? 'text-red-500 animate-pulse' : 'text-rose-500'}`}>00:{timeLeft.toString().padStart(2, '0')}</div>
      </div>
      
      <div className="relative w-full aspect-video bg-rose-50 rounded-[40px] border-8 border-rose-100 overflow-hidden cursor-crosshair shadow-inner">
        {points.map(p => (
           <button
             key={p.id}
             onClick={() => handleBash(p.id)}
             className="absolute w-16 h-16 bg-rose-500 rounded-full shadow-[0_0_20px_#f43f5e] hover:scale-110 active:scale-95 transition-transform flex items-center justify-center"
             style={{ left: `${p.x}%`, top: `${p.y}%`, transform: 'translate(-50%, -50%)' }}
           >
             <Zap className="text-white" size={24} fill="white" />
           </button>
        ))}
        {isGameOver && (
          <div className="absolute inset-0 bg-rose-900/95 flex flex-col items-center justify-center text-center p-8 backdrop-blur-md z-50">
            <h4 className="text-6xl font-black text-white uppercase italic mb-2 tracking-tighter">TIME EXPIRED</h4>
            <div className="space-y-1 mb-8">
              <p className="text-rose-200 text-2xl font-bold uppercase italic">Data Bashed: {score}</p>
              <p className="text-white font-black text-sm uppercase tracking-widest opacity-80">All-Time High: {highScore}</p>
              {score >= highScore && score > 0 && (
                <div className="mt-2 inline-block px-4 py-2 bg-white text-rose-900 text-[12px] font-black rounded-lg uppercase shadow-lg animate-bounce">
                  New System Record!
                </div>
              )}
            </div>
            <button 
              onClick={() => { setScore(0); setTimeLeft(30); setPoints([]); setIsGameOver(false); }}
              className="px-12 py-4 bg-white text-rose-900 font-extrabold uppercase rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-transform"
            >
              Initialize Next Run
            </button>
          </div>
        )}
      </div>
      <p className="text-rose-400 font-black uppercase text-xs tracking-widest">Click the points fast!</p>
    </div>
  );
};
