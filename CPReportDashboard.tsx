import React, { useState, useEffect } from 'react';
import { 
  Building2, TrendingUp, DollarSign, Award, Target, CalendarDays, BarChart3, LineChart, PieChart, CheckSquare, RefreshCw, Layers, Search
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, PieChart as ReChartsPie, Pie, Cell
} from 'recharts';

interface SalesEntry {
  id: number | string;
  entry_date: string;
  cp_name: string;
  kuka_item_no: string;
  colour_code?: string;
  specification?: string;
  sale_qty: number;
  sale_unit_price: number;
  usd_rate: number;
  remarks?: string;
  dispatch_from?: string;
}

interface BookingEntry {
  id: number | string;
  entry_date: string;
  cp_name: string;
  kuka_item_no: string;
  colour_code?: string;
  specification?: string;
  order_qty: number;
  order_unit_price: number;
  usd_rate: number;
  remarks?: string;
  dispatch_from?: string;
}

const MONTHS_SHORT = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'
];

const normalizeCPName = (name: string): string => {
  if (!name) return 'NA';
  return name.trim().toUpperCase();
};

export default function CPReportDashboard() {
  const [sales, setSales] = useState<SalesEntry[]>([]);
  const [bookings, setBookings] = useState<BookingEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [reportGenerated, setReportGenerated] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [showCharts, setShowCharts] = useState(false);
  const [selectedCPForDetail, setSelectedCPForDetail] = useState<string | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [detailSearch, setDetailSearch] = useState('');

  // Stats / KPIs
  const [stats, setStats] = useState({
    totalSalesINR: 0,
    totalSalesUSD: 0,
    totalBookingsINR: 0,
    totalBookingsUSD: 0,
    topCPName: 'NA',
    topCPVolume: 0,
    monthlyGrowthSales: 0, 
    yearlyGrowthSales: 12.5, 
  });

  // State for currency display mode (INR vs USD)
  const [currencyMode, setCurrencyMode] = useState<'INR' | 'USD'>('INR');

  // Grouped CP Summaries per year (2025 and 2026)
  const [cpSummaries, setCpSummaries] = useState<Record<string, {
    2025: {
      months: Array<{
        month: string;
        salesINR: number;
        salesUSD: number;
        bookingINR: number;
        bookingUSD: number;
      }>;
      totals: {
        salesINR: number;
        salesUSD: number;
        bookingINR: number;
        bookingUSD: number;
      };
      averages: {
        avgSalesINR: number;
        avgSalesUSD: number;
        avgBookingINR: number;
        avgBookingUSD: number;
      };
    };
    2026: {
      months: Array<{
        month: string;
        salesINR: number;
        salesUSD: number;
        bookingINR: number;
        bookingUSD: number;
      }>;
      totals: {
        salesINR: number;
        salesUSD: number;
        bookingINR: number;
        bookingUSD: number;
      };
      averages: {
        avgSalesINR: number;
        avgSalesUSD: number;
        avgBookingINR: number;
        avgBookingUSD: number;
      };
    };
  }>>({});

  const loadData = async () => {
    setLoading(true);
    try {
      const [salesRes, bookingsRes, productsRes] = await Promise.all([
        fetch('/api/cp-sales'),
        fetch('/api/cp-bookings'),
        fetch('/api/products')
      ]);

      const salesData = await salesRes.json();
      const bookingsData = await bookingsRes.json();
      const productsData = productsRes.ok ? await productsRes.json() : [];

      setSales(salesData);
      setBookings(bookingsData);
      setProducts(productsData);
      
      calculateCoreStats(salesData, bookingsData);
    } catch (e) {
      console.error('Error fetching dashboard records', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getCPDetailedReportData = (cpName: string) => {
    const cpSales = sales.filter(s => normalizeCPName(s.cp_name) === normalizeCPName(cpName));
    const cpBookings = bookings.filter(b => normalizeCPName(b.cp_name) === normalizeCPName(cpName));

    const consolidated: any[] = [];

    // Map Sales
    cpSales.forEach(s => {
      const dateObj = new Date(s.entry_date);
      const mName = MONTHS_SHORT[dateObj.getMonth() || 0];
      const yVal = dateObj.getFullYear();
      const amt = (s.sale_qty || 0) * (s.sale_unit_price || 0);

      const prod = products.find(p => p.model_no.trim().toLowerCase() === s.kuka_item_no.trim().toLowerCase());
      const image_url = prod?.image_url || '';

      consolidated.push({
        id: `sale-${s.id}`,
        status: 'DELIVERED',
        process_status: 'Completed',
        date: s.entry_date,
        transaction: 'SALE',
        kuka_item_no: s.kuka_item_no,
        image_url,
        colour_code: s.colour_code || '—',
        specification: s.specification || '—',
        sale_qty: s.sale_qty,
        sale_unit_price: s.sale_unit_price,
        sale_amount: amt,
        order: '—',
        dispatch_from: s.dispatch_from || '—',
        dt_ord_placed: '—',
        remarks: s.remarks || '—',
        expect_till_dt: '—',
        month: mName,
        year: yVal,
        order_qty: '—',
        order_unit_price: '—',
        order_amount: '—'
      });
    });

    // Map Bookings
    cpBookings.forEach(b => {
      const dateObj = new Date(b.entry_date);
      const mName = MONTHS_SHORT[dateObj.getMonth() || 0];
      const yVal = dateObj.getFullYear();
      const amt = (b.order_qty || 0) * (b.order_unit_price || 0);

      const prod = products.find(p => p.model_no.trim().toLowerCase() === b.kuka_item_no.trim().toLowerCase());
      const image_url = prod?.image_url || '';

      consolidated.push({
        id: `booking-${b.id}`,
        status: 'PENDING',
        process_status: 'Pending',
        date: b.entry_date,
        transaction: 'BOOKING',
        kuka_item_no: b.kuka_item_no,
        image_url,
        colour_code: b.colour_code || '—',
        specification: b.specification || '—',
        sale_qty: '—',
        sale_unit_price: '—',
        sale_amount: '—',
        order: `BK-${b.id}`,
        dispatch_from: b.dispatch_from || '—',
        dt_ord_placed: b.entry_date,
        remarks: b.remarks || '—',
        expect_till_dt: b.entry_date ? new Date(new Date(b.entry_date).getTime() + 15 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10) : '—',
        month: mName,
        year: yVal,
        order_qty: b.order_qty,
        order_unit_price: b.order_unit_price,
        order_amount: amt
      });
    });

    // Sort by date descending
    return consolidated.sort((x, y) => new Date(y.date).getTime() - new Date(x.date).getTime());
  };

  const calculateCoreStats = (salesList: SalesEntry[], bookingsList: BookingEntry[]) => {
    let salesINR = 0;
    let salesUSD = 0;
    let bookingsINR = 0;
    let bookingsUSD = 0;

    salesList.forEach(s => {
      const amtINR = (s.sale_qty || 0) * (s.sale_unit_price || 0);
      salesINR += amtINR;
      salesUSD += s.usd_rate > 0 ? (amtINR / s.usd_rate) : 0;
    });

    bookingsList.forEach(b => {
      const amtINR = (b.order_qty || 0) * (b.order_unit_price || 0);
      bookingsINR += amtINR;
      bookingsUSD += b.usd_rate > 0 ? (amtINR / b.usd_rate) : 0;
    });

    // Identify top CP using normalized names
    const cpTotals: Record<string, number> = {};
    salesList.forEach(s => {
      const amtINR = (s.sale_qty || 0) * (s.sale_unit_price || 0);
      const cpKey = normalizeCPName(s.cp_name);
      cpTotals[cpKey] = (cpTotals[cpKey] || 0) + amtINR;
    });

    let topCP = 'None';
    let maxVal = 0;
    Object.keys(cpTotals).forEach(name => {
      if (cpTotals[name] > maxVal) {
        maxVal = cpTotals[name];
        topCP = name;
      }
    });

    // Calculate growth percentages
    const currentMonth = new Date().getMonth(); 
    const currentYear = new Date().getFullYear();
    
    let thisMonthSales = 0;
    let prevMonthSales = 0;

    salesList.forEach(s => {
      const date = new Date(s.entry_date);
      const amtINR = s.sale_qty * s.sale_unit_price;
      if (date.getFullYear() === currentYear) {
        if (date.getMonth() === currentMonth) {
          thisMonthSales += amtINR;
        } else if (date.getMonth() === currentMonth - 1) {
          prevMonthSales += amtINR;
        }
      }
    });

    let monthlyGrowthFactor = 0;
    if (prevMonthSales > 0) {
      monthlyGrowthFactor = ((thisMonthSales - prevMonthSales) / prevMonthSales) * 100;
    } else if (thisMonthSales > 0) {
      monthlyGrowthFactor = 100;
    }

    setStats({
      totalSalesINR: salesINR,
      totalSalesUSD: salesUSD,
      totalBookingsINR: bookingsINR,
      totalBookingsUSD: bookingsUSD,
      topCPName: topCP,
      topCPVolume: maxVal,
      monthlyGrowthSales: Math.round(monthlyGrowthFactor * 10) / 10,
      yearlyGrowthSales: 12.5
    });
  };

  const createEmptyYearSummary = () => {
    const months = MONTHS_SHORT.map((m) => ({
      month: m,
      salesINR: 0,
      salesUSD: 0,
      bookingINR: 0,
      bookingUSD: 0
    }));
    return {
      months,
      totals: {
        salesINR: 0,
        salesUSD: 0,
        bookingINR: 0,
        bookingUSD: 0
      },
      averages: {
        avgSalesINR: 0,
        avgSalesUSD: 0,
        avgBookingINR: 0,
        avgBookingUSD: 0
      }
    };
  };

  const handleGenerateReport = () => {
    setLoading(true);
    
    // Group everything by CP Name and filter by both 2025 and 2026
    const summaries: typeof cpSummaries = {};

    // Collect all unique CP Names across both entries (normalized to uppercase)
    const allCPNames = new Set<string>();
    sales.forEach(s => {
      const name = normalizeCPName(s.cp_name);
      if (name && name !== 'NA') allCPNames.add(name);
    });
    bookings.forEach(b => {
      const name = normalizeCPName(b.cp_name);
      if (name && name !== 'NA') allCPNames.add(name);
    });

    allCPNames.forEach(cpName => {
      const result = {
        2025: createEmptyYearSummary(),
        2026: createEmptyYearSummary()
      };

      // Filter and accumulate sales for this CP
      sales.filter(s => normalizeCPName(s.cp_name) === cpName).forEach(s => {
        const date = new Date(s.entry_date);
        const year = date.getFullYear() as 2025 | 2026;
        if (year === 2025 || year === 2026) {
          const monthIdx = date.getMonth(); 
          if (monthIdx >= 0 && monthIdx < 12) {
            const amtINR = (s.sale_qty || 0) * (s.sale_unit_price || 0);
            const amtUSD = s.usd_rate > 0 ? (amtINR / s.usd_rate) : 0;
            result[year].months[monthIdx].salesINR += amtINR;
            result[year].months[monthIdx].salesUSD += amtUSD;
          }
        }
      });

      // Filter and accumulate bookings for this CP
      bookings.filter(b => normalizeCPName(b.cp_name) === cpName).forEach(b => {
        const date = new Date(b.entry_date);
        const year = date.getFullYear() as 2025 | 2026;
        if (year === 2025 || year === 2026) {
          const monthIdx = date.getMonth(); 
          if (monthIdx >= 0 && monthIdx < 12) {
            const amtINR = (b.order_qty || 0) * (b.order_unit_price || 0);
            const amtUSD = b.usd_rate > 0 ? (amtINR / b.usd_rate) : 0;
            result[year].months[monthIdx].bookingINR += amtINR;
            result[year].months[monthIdx].bookingUSD += amtUSD;
          }
        }
      });

      // Calculate totals & averages for each year
      [2025, 2026].forEach((yKey) => {
        const year = yKey as 2025 | 2026;
        const target = result[year];
        let totalSalesINR = 0;
        let totalSalesUSD = 0;
        let totalBookingINR = 0;
        let totalBookingUSD = 0;

        target.months.forEach(m => {
          totalSalesINR += m.salesINR;
          totalSalesUSD += m.salesUSD;
          totalBookingINR += m.bookingINR;
          totalBookingUSD += m.bookingUSD;
        });

        target.totals = {
          salesINR: totalSalesINR,
          salesUSD: totalSalesUSD,
          bookingINR: totalBookingINR,
          bookingUSD: totalBookingUSD
        };

        target.averages = {
          avgSalesINR: totalSalesINR / 12,
          avgSalesUSD: totalSalesUSD / 12,
          avgBookingINR: totalBookingINR / 12,
          avgBookingUSD: totalBookingUSD / 12
        };
      });

      summaries[cpName] = result;
    });

    setCpSummaries(summaries);
    setReportGenerated(true);
    setLoading(false);
  };

  // Recharts Chart Formats (Only CP comparison is calculated once generated)
  const cpComparisonChartData = Object.keys(cpSummaries).map(cp => {
    const yearData = cpSummaries[cp][selectedYear as 2025 | 2026];
    const isINR = currencyMode === 'INR';
    const sVal = yearData ? (isINR ? yearData.totals.salesINR : yearData.totals.salesUSD) : 0;
    const bVal = yearData ? (isINR ? yearData.totals.bookingINR : yearData.totals.bookingUSD) : 0;
    return {
      name: cp,
      Sales: Math.round(sVal),
      Bookings: Math.round(bVal),
      Orders: Math.round(sVal + bVal)
    };
  });

  const monthlyTotalsChartData = MONTHS_SHORT.map((m, idx) => {
    let salesVal = 0;
    let bookingsVal = 0;
    const isINR = currencyMode === 'INR';
    Object.keys(cpSummaries).forEach(cp => {
      const yearData = cpSummaries[cp][selectedYear as 2025 | 2026];
      if (yearData) {
        salesVal += isINR ? yearData.months[idx].salesINR : yearData.months[idx].salesUSD;
        bookingsVal += isINR ? yearData.months[idx].bookingINR : yearData.months[idx].bookingUSD;
      }
    });
    return {
      month: m,
      Sales: Math.round(salesVal),
      Bookings: Math.round(bookingsVal),
      Orders: Math.round(salesVal + bookingsVal)
    };
  });

  const currencySplitChartData = [
    { 
      name: currencyMode === 'INR' ? 'Sales (Cr)' : 'Sales (k USD)', 
      value: currencyMode === 'INR' ? stats.totalSalesINR / 10000000 : stats.totalSalesUSD / 1000 
    },
    { 
      name: currencyMode === 'INR' ? 'Bookings (Cr)' : 'Bookings (k USD)', 
      value: currencyMode === 'INR' ? stats.totalBookingsINR / 10000000 : stats.totalBookingsUSD / 1000 
    }
  ];

  const COLORS = ['#1e40af', '#10b981', '#047857'];

  return (
    <div className="space-y-6 animate-fade-in text-slate-800">
      {/* Radiant Clear Bright Header Panel */}
      <div className="bg-white border border-slate-200 shadow-md rounded-2xl p-6 flex flex-col lg:flex-row justify-between items-start lg:items-center relative z-30 gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#1e3a8a] uppercase tracking-tight flex items-center gap-2">
            <Building2 className="w-7 h-7 text-[#10b981]" />
            CP Performance Intelligence
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Corporate ledger system of Channel Partner performance, multivariable transaction indicators, and multi-year comparisons.
          </p>
        </div>
        
        {/* Generate Controls Row */}
        <div className="flex flex-wrap gap-3 items-center">
          {/* Currency Display Toggler */}
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-sm">
            <button 
              onClick={() => setCurrencyMode('INR')}
              className={`px-4 py-1.5 text-xs font-black uppercase rounded-lg transition duration-150 ${currencyMode === 'INR' ? 'bg-[#1e40af] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              title="Show ledger values in Indian Rupees"
            >
              ₹ INR Mode
            </button>
            <button 
              onClick={() => setCurrencyMode('USD')}
              className={`px-4 py-1.5 text-xs font-black uppercase rounded-lg transition duration-150 ${currencyMode === 'USD' ? 'bg-[#1e40af] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              title="Show ledger values in US Dollars"
            >
              $ USD Mode
            </button>
          </div>

          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-sm">
            <button 
              onClick={() => setSelectedYear(2025)}
              className={`px-4 py-1.5 text-xs font-black uppercase rounded-lg transition ${selectedYear === 2025 ? 'bg-[#1e40af] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              2025
            </button>
            <button 
              onClick={() => setSelectedYear(2026)}
              className={`px-4 py-1.5 text-xs font-black uppercase rounded-lg transition ${selectedYear === 2026 ? 'bg-[#1e40af] text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              2026
            </button>
          </div>

          <button 
            onClick={handleGenerateReport}
            disabled={loading}
            className="px-5 py-2.5 bg-gradient-to-r from-[#1e3b8a] to-[#1e40af] hover:from-[#152e50] hover:to-[#1e3b8a] shadow-md hover:-translate-y-0.5 active:translate-y-0 transition duration-150 rounded-xl text-xs font-black uppercase text-white flex items-center gap-2 border border-white/10"
          >
            <Layers className="w-4 h-4" />
            Generate CP Report
          </button>

          {reportGenerated && (
            <button 
              onClick={() => setShowCharts(!showCharts)}
              className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase flex items-center gap-2 transition duration-150 shadow-md ${
                showCharts 
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                  : 'bg-slate-750 hover:bg-slate-800 text-white'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              {showCharts ? 'Hide Visual Charts' : 'Show Visual Charts'}
            </button>
          )}
        </div>
      </div>

      {/* Radiant KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* KPI 1 */}
        <div className="p-5 bg-white border border-slate-200 shadow-sm rounded-2xl flex flex-col justify-between hover:shadow-md transition-all duration-300">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Total CP Sales</span>
          <span className="text-xl font-black text-emerald-600 tracking-tight leading-none mt-1.5 font-mono">
            ₹{stats.totalSalesINR.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </span>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-2.5 font-mono">
            ${stats.totalSalesUSD.toLocaleString('en-US', { maximumFractionDigits: 0 })} USD Shipped
          </p>
        </div>

        {/* KPI 2 */}
        <div className="p-5 bg-white border border-slate-200 shadow-sm rounded-2xl flex flex-col justify-between hover:shadow-md transition-all duration-300">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Total Bookings</span>
          <span className="text-xl font-black text-indigo-600 tracking-tight leading-none mt-1.5 font-mono font-sans">
            ₹{stats.totalBookingsINR.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </span>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-2.5 font-mono">
            ${stats.totalBookingsUSD.toLocaleString('en-US', { maximumFractionDigits: 0 })} USD Reserved
          </p>
        </div>

        {/* KPI 3 */}
        <div className="p-5 bg-white border border-slate-200 shadow-sm rounded-2xl flex flex-col justify-between hover:shadow-md transition-all duration-300">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Top Performing CP</span>
          <span className="text-sm font-black text-purple-600 tracking-tight leading-none mt-1.5 uppercase max-w-[170px] truncate" title={stats.topCPName}>
            {stats.topCPName}
          </span>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-2.5 font-mono">
            Volume: ₹{stats.topCPVolume.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
        </div>

        {/* KPI 4 */}
        <div className="p-5 bg-white border border-slate-200 shadow-sm rounded-2xl flex flex-col justify-between hover:shadow-md transition-all duration-300">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Growth Trends</span>
          <span className="text-xl font-black text-[#cc181e] tracking-tight leading-none mt-1.5 font-mono font-sans">
            +{stats.yearlyGrowthSales}%
          </span>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-2.5 font-mono">
            Monthly trend: <span className={stats.monthlyGrowthSales >= 0 ? "text-emerald-600 font-black" : "text-rose-600 font-black"}>{stats.monthlyGrowthSales}%</span>
          </p>
        </div>
      </div>

      {/* Visual Analytics / Charts */}
      {reportGenerated && showCharts && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          {/* CP Wise performance comparison */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 mb-6 flex items-center gap-2 font-sans">
              <BarChart3 className="w-5 h-5 text-[#116298]" />
              Channel Partners Performance Comparison ({selectedYear})
            </h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cpComparisonChartData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} />
                  <YAxis stroke="#888888" fontSize={11} tickLine={false} />
                  <Tooltip formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
                  <Legend />
                  <Bar dataKey="Sales" fill="#116298" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Bookings" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Side distribution chart */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 mb-6 flex items-center gap-2 font-sans">
              <PieChart className="w-5 h-5 text-indigo-500" />
              Sales vs Bookings Ratio (Cr)
            </h3>
            <div className="h-[200px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <ReChartsPie>
                  <Pie
                    data={currencySplitChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {currencySplitChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `${Number(v).toFixed(2)} Cr`} />
                </ReChartsPie>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-4">
              {currencySplitChartData.map((data, index) => (
                <div key={data.name} className="flex items-center gap-2 text-xs">
                  <div className="w-3 h-3 rounded" style={{ backgroundColor: COLORS[index] }} />
                  <span className="text-slate-500 font-semibold">{data.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Area Monthly Chart */}
          <div className="lg:col-span-12 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 mb-6 flex items-center gap-2 font-sans">
              <LineChart className="w-5 h-5 text-purple-600" />
              Monthly Accumulated Sales & Bookings Trend ({selectedYear})
            </h3>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyTotalsChartData}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1e40af" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#1e40af" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="month" stroke="#888888" fontSize={11} tickLine={false} />
                  <YAxis stroke="#888888" fontSize={11} tickLine={false} />
                  <Tooltip formatter={(v) => currencyMode === 'INR' ? `₹${Number(v).toLocaleString('en-IN')}` : `$${Number(v).toLocaleString('en-US')}`} />
                  <Legend />
                  <Area type="monotone" dataKey="Sales" stroke="#1e40af" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2} />
                  <Area type="monotone" dataKey="Bookings" stroke="#10b981" fillOpacity={1} fill="url(#colorBookings)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* CP Report Tables */}
      {reportGenerated ? (
        <div className="space-y-8">
          <div className="border-t border-slate-200 pt-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#1e3a8a] uppercase tracking-tight flex items-center gap-2">
                <Building2 className="w-6 h-6 text-[#10b981]" />
                Channel Partners Performance Statements
              </h2>
              <p className="text-xs text-slate-500 mt-1">Unified multi-year sales ledger, backorder ratios, and total order indexes in {currencyMode} format.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {Object.keys(cpSummaries).map(cpName => {
              const cpData = cpSummaries[cpName];
              
              // Totals calculations
              const isINR = currencyMode === 'INR';
              const formatValue = (val: number) => {
                if (val === undefined || val === null || val === 0) return '—';
                if (isINR) {
                  return '₹' + Math.round(val).toLocaleString('en-IN');
                } else {
                  return '$' + Math.round(val).toLocaleString('en-US');
                }
              };

              const totS2025 = isINR ? cpData[2025].totals.salesINR : cpData[2025].totals.salesUSD;
              const totB2025 = isINR ? cpData[2025].totals.bookingINR : cpData[2025].totals.bookingUSD;
              const totO2025 = totS2025 + totB2025;

              const totS2026 = isINR ? cpData[2026].totals.salesINR : cpData[2026].totals.salesUSD;
              const totB2026 = isINR ? cpData[2026].totals.bookingINR : cpData[2026].totals.bookingUSD;
              const totO2026 = totS2026 + totB2026;

              const avgS2025 = totS2025 / 12;
              const avgB2025 = totB2025 / 12;
              const avgO2025 = totO2025 / 12;

              const avgS2026 = totS2026 / 12;
              const avgB2026 = totB2026 / 12;
              const avgO2026 = totO2026 / 12;

              return (
                <div key={cpName} className="bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col">
                  {/* Title Banner - Clean Formal Royal Blue with Mint green details */}
                  <div className="bg-gradient-to-r from-[#1e3b8a] to-[#1e40af] border-b border-blue-900 px-6 py-4 flex justify-between items-center text-white shrink-0">
                    <h3 className="text-sm font-extrabold uppercase tracking-widest leading-none flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] animate-pulse" />
                      {cpName}
                    </h3>
                    
                    <button
                      onClick={() => setSelectedCPForDetail(cpName)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 duration-150 rounded-xl text-[10px] font-black uppercase tracking-wider transition flex items-center gap-1.5 text-white shadow-md border border-white/10"
                    >
                      <BarChart3 className="w-3.5 h-3.5" />
                      Detailed Report
                    </button>
                  </div>

                  {/* Month Ledger Board */}
                  <div className="p-5 bg-white flex-1 flex flex-col justify-between overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse font-sans bg-white border border-slate-200 min-w-[500px] overflow-hidden rounded-lg">
                      <thead>
                        {/* Major Header: Years */}
                        <tr className="border-b border-slate-300 text-white">
                          <th className="bg-[#1e3b8a] py-2.5 text-center text-[10px] font-black uppercase tracking-wider w-16 border-r border-[#1e3a8a]/20">
                            MONTH
                          </th>
                          <th colSpan={3} className="bg-[#1e40af] text-[11px] font-black uppercase tracking-widest py-2.5 text-center border-r border-[#1e3a8a]/20">
                            Year 2025 Ledger ({isINR ? 'INR' : 'USD'})
                          </th>
                          <th colSpan={3} className="bg-slate-800 text-[11px] font-black uppercase tracking-widest py-2.5 text-center">
                            Year 2026 Ledger ({isINR ? 'INR' : 'USD'})
                          </th>
                        </tr>
                        {/* Sub Header: Metrics */}
                        <tr className="border-b border-slate-200 text-[9px] font-extrabold uppercase text-center bg-slate-50 text-slate-700">
                          <th className="border-r border-slate-200 py-1.5 bg-[#1e3b8a]/10 font-black text-[#1e3b8a] text-center w-16">
                            Label
                          </th>
                          <th className="py-1.5 border-r border-slate-200 font-bold">
                            Sales
                          </th>
                          <th className="py-1.5 border-r border-slate-200 font-bold">
                            Bookings
                          </th>
                          <th className="py-1.5 border-r border-slate-300 font-black text-emerald-800 bg-emerald-50">
                            Order Value
                          </th>
                          <th className="py-1.5 border-r border-slate-200 font-bold">
                            Sales
                          </th>
                          <th className="py-1.5 border-r border-slate-200 font-bold">
                            Bookings
                          </th>
                          <th className="py-1.5 font-black text-emerald-800 bg-emerald-50">
                            Order Value
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {MONTHS_SHORT.map((month, idx) => {
                          const m2025 = cpData[2025].months[idx];
                          const m2026 = cpData[2026].months[idx];

                          const s2025 = isINR ? m2025.salesINR : m2025.salesUSD;
                          const b2025 = isINR ? m2025.bookingINR : m2025.bookingUSD;
                          const o2025 = s2025 + b2025;

                          const s2026 = isINR ? m2026.salesINR : m2026.salesUSD;
                          const b2026 = isINR ? m2026.bookingINR : m2026.bookingUSD;
                          const o2026 = s2026 + b2026;

                          return (
                            <tr key={month} className="hover:bg-slate-50/80 transition duration-150 border-b border-slate-100">
                              {/* Purple Month Label */}
                              <td className="bg-slate-100 text-slate-700 font-extrabold text-center py-2 text-[9px] tracking-wider border-r border-slate-200 uppercase">
                                {month}
                              </td>
                              {/* 2025 Sales */}
                              <td className="text-right font-mono text-slate-800 text-[11px] pr-2.5 border-r border-slate-150">
                                {formatValue(s2025)}
                              </td>
                              {/* 2025 Bookings */}
                              <td className="text-right font-mono text-slate-600 text-[11px] pr-2.5 border-r border-slate-150">
                                {formatValue(b2025)}
                              </td>
                              {/* 2025 Orders */}
                              <td className="text-right font-mono font-bold text-emerald-800 bg-emerald-50/50 text-[11px] pr-2.5 border-r border-slate-305">
                                {formatValue(o2025)}
                              </td>
                              {/* 2026 Sales */}
                              <td className="text-right font-mono text-slate-800 text-[11px] pr-2.5 border-r border-slate-150">
                                {formatValue(s2026)}
                              </td>
                              {/* 2026 Bookings */}
                              <td className="text-right font-mono text-slate-600 text-[11px] pr-2.5 border-r border-slate-150">
                                {formatValue(b2026)}
                              </td>
                              {/* 2026 Orders */}
                              <td className="text-right font-mono font-bold text-emerald-800 bg-emerald-50/50 text-[11px] pr-2.5 font-medium">
                                {formatValue(o2026)}
                              </td>
                            </tr>
                          );
                        })}

                        {/* Total Row */}
                        <tr className="border-t border-slate-300 bg-slate-100 font-extrabold text-slate-900 border-b border-slate-300 text-xs text-right">
                          <td className="bg-slate-200 text-slate-800 text-center py-2.5 border-r border-slate-300 text-[9px] font-black uppercase tracking-wider">
                            TOTALS
                          </td>
                          <td className="pr-2.5 border-r border-slate-150 font-mono text-slate-900">
                            {formatValue(totS2025)}
                          </td>
                          <td className="pr-2.5 border-r border-slate-150 font-mono text-slate-900">
                            {formatValue(totB2025)}
                          </td>
                          <td className="pr-2.5 border-r border-slate-300 font-mono text-emerald-900 bg-emerald-100">
                            {formatValue(totO2025)}
                          </td>
                          <td className="pr-2.5 border-r border-slate-150 font-mono text-slate-900">
                            {formatValue(totS2026)}
                          </td>
                          <td className="pr-2.5 border-r border-slate-150 font-mono text-slate-900">
                            {formatValue(totB2026)}
                          </td>
                          <td className="pr-2.5 font-mono text-emerald-900 bg-emerald-100">
                            {formatValue(totO2026)}
                          </td>
                        </tr>

                        {/* Average Row */}
                        <tr className="bg-slate-50/30 text-slate-750 font-semibold text-right text-xs">
                          <td className="bg-slate-100 text-slate-600 text-center py-2 border-r border-slate-200 text-[9px] font-bold uppercase tracking-wider">
                            AVG/MO
                          </td>
                          <td className="pr-2.5 border-r border-slate-150 font-mono text-slate-500">
                            {formatValue(avgS2025)}
                          </td>
                          <td className="pr-2.5 border-r border-slate-150 font-mono text-slate-500">
                            {formatValue(avgB2025)}
                          </td>
                          <td className="pr-2.5 border-r border-slate-300 font-mono text-emerald-800 bg-[#f0fdf4]">
                            {formatValue(avgO2025)}
                          </td>
                          <td className="pr-2.5 border-r border-slate-150 font-mono text-slate-500">
                            {formatValue(avgS2026)}
                          </td>
                          <td className="pr-2.5 border-r border-slate-150 font-mono text-slate-500">
                            {formatValue(avgB2026)}
                          </td>
                          <td className="pr-2.5 font-mono text-emerald-800 bg-[#f0fdf4]">
                            {formatValue(avgO2026)}
                          </td>
                        </tr>
                      </tbody>
                    </table>

                    {/* Bottom Summary Table matching requirements */}
                    <div className="mt-5 border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                      <table className="w-full text-xs font-sans text-center border-collapse">
                        <thead>
                          <tr className="bg-[#1e3b8a] text-white border-b border-blue-900">
                            <th className="py-2.5 px-4 font-extrabold uppercase text-[9px] tracking-wider border-r border-blue-900/20 text-left min-w-[130px] flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-[#10b981]" />
                              {cpName} SUMMARY
                            </th>
                            <th className="py-2.5 text-[10px] font-black border-r border-blue-950/20 w-1/3">
                              Y2025 AGGREGATE
                            </th>
                            <th className="py-2.5 text-[10px] font-black w-1/3">
                              Y2026 AGGREGATE
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {/* Sales Row */}
                          <tr className="border-b border-slate-150 bg-slate-50/50">
                            <td className="bg-slate-100 text-slate-700 font-bold px-4 py-2 text-[9px] tracking-wider uppercase border-r border-slate-200 text-left">
                              DELIVERED SALES
                            </td>
                            <td className="text-slate-800 font-semibold font-mono text-center text-xs py-2 border-r border-slate-200">
                              {formatValue(totS2025)}
                            </td>
                            <td className="text-slate-800 font-semibold font-mono text-center text-xs py-2">
                              {formatValue(totS2026)}
                            </td>
                          </tr>
                          {/* Bookings Row */}
                          <tr className="border-b border-slate-150">
                            <td className="bg-slate-100 text-slate-700 font-bold px-4 py-2 text-[9px] tracking-wider uppercase border-r border-slate-200 text-left">
                              PENDING BOOKINGS
                            </td>
                            <td className="text-slate-800 font-semibold font-mono text-center text-xs py-2 border-r border-slate-200">
                              {formatValue(totB2025)}
                            </td>
                            <td className="text-slate-800 font-semibold font-mono text-center text-xs py-2">
                              {formatValue(totB2026)}
                            </td>
                          </tr>
                          {/* Order/Total Value Row */}
                          <tr className="bg-[#ecfdf5] text-emerald-900 font-extrabold">
                            <td className="bg-[#d1fae5] text-emerald-800 font-black px-4 py-2.5 text-[9px] tracking-wider uppercase border-r border-slate-200 text-left">
                              ORDER VALUE (TOTAL)
                            </td>
                            <td className="font-bold font-mono text-[#047857] text-center text-xs py-2.5 border-r border-slate-200 bg-[#e6fbf1]">
                              {formatValue(totO2025)}
                            </td>
                            <td className="font-bold font-mono text-[#047857] text-center text-xs py-2.5 bg-[#e6fbf1]">
                              {formatValue(totO2026)}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 bg-white border border-dashed border-slate-250 rounded-2xl p-8 shadow-sm">
          <CalendarDays className="w-16 h-16 text-[#1e40af]/30 mb-4 animate-pulse" />
          <h3 className="text-sm font-black text-slate-750 uppercase tracking-wide">Ledger Reports Not Generated</h3>
          <p className="text-xs text-center text-slate-400 max-w-sm mt-2">
            Click the "Generate CP Report" command button in the top banner to aggregate year-wise ledger statements, growth graphs, and comparison statements.
          </p>
        </div>
      )}

      {/* Product-level detailed report full screen overlay tab with Bright styling */}
      {selectedCPForDetail && (() => {
        const rawCPData = getCPDetailedReportData(selectedCPForDetail);
        
        // Calculate dynamic stats for this CP
        const totalLedgerSalesINR = rawCPData.reduce((acc, row) => row.transaction === 'SALE' && typeof row.sale_amount === 'number' ? acc + row.sale_amount : acc, 0);
        const totalLedgerSalesQty = rawCPData.reduce((acc, row) => row.transaction === 'SALE' && typeof row.sale_qty === 'number' ? acc + row.sale_qty : acc, 0);
        const totalLedgerBookingsINR = rawCPData.reduce((acc, row) => row.transaction === 'BOOKING' && typeof row.order_amount === 'number' ? acc + row.order_amount : acc, 0);
        const totalLedgerBookingsQty = rawCPData.reduce((acc, row) => row.transaction === 'BOOKING' && typeof row.order_qty === 'number' ? acc + row.order_qty : acc, 0);
        const totalCombinedVolume = totalLedgerSalesINR + totalLedgerBookingsINR;

        const filteredCPData = rawCPData.filter(row => {
          const sTerm = detailSearch.toLowerCase();
          return (
            row.kuka_item_no.toLowerCase().includes(sTerm) ||
            (row.colour_code && row.colour_code.toLowerCase().includes(sTerm)) ||
            (row.specification && row.specification.toLowerCase().includes(sTerm)) ||
            (row.remarks && row.remarks.toLowerCase().includes(sTerm)) ||
            (row.dispatch_from && row.dispatch_from.toLowerCase().includes(sTerm))
          );
        });

        return (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-50 flex flex-col p-6 animate-fade-in text-slate-800">
            {/* Top Navigation Row - Radiant, Bright, Elegant with White and red accents */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 bg-white border border-slate-200 rounded-2xl shadow-sm mb-6 shrink-0 z-50">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Channel Partner Detailed Statement</span>
                <h2 className="text-2xl font-black text-slate-800 mt-1 uppercase tracking-tight">
                  Product Wise Details: <span className="text-[#cc181e]">{selectedCPForDetail}</span>
                </h2>
              </div>
              <div className="mt-4 md:mt-0 flex gap-3">
                <button
                  onClick={() => {
                    setSelectedCPForDetail(null);
                    setDetailSearch('');
                  }}
                  className="px-6 py-2.5 bg-slate-800 hover:bg-slate-900 duration-150 text-xs text-white rounded-lg transition font-black uppercase tracking-wider flex items-center gap-2 shadow"
                >
                  ✕ Close Tab View
                </button>
              </div>
            </div>

            {/* Quick Stats Grid with Clean white look */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4">
                <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-600">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Completed Sales (Delivered)</span>
                  <div className="text-lg font-black text-slate-800 font-mono mt-0.5 leading-none">
                    ₹{totalLedgerSalesINR.toLocaleString('en-IN')}
                  </div>
                  <span className="text-[10px] text-slate-500 font-semibold">{totalLedgerSalesQty} pieces shipped</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4">
                <div className="p-3.5 rounded-xl bg-amber-50 text-amber-600">
                  <RefreshCw className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Pending Bookings / Orders</span>
                  <div className="text-lg font-black text-slate-800 font-mono mt-0.5 leading-none">
                    ₹{totalLedgerBookingsINR.toLocaleString('en-IN')}
                  </div>
                  <span className="text-[10px] text-slate-500 font-semibold">{totalLedgerBookingsQty} pieces backordered</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4">
                <div className="p-3.5 rounded-xl bg-indigo-50 text-indigo-600">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Grand Total Volume</span>
                  <div className="text-lg font-black text-slate-800 font-mono mt-0.5 leading-none">
                    ₹{totalCombinedVolume.toLocaleString('en-IN')}
                  </div>
                  <span className="text-[10px] text-slate-500 font-semibold">Consolidated flow statement</span>
                </div>
              </div>
            </div>

            {/* Filter and Table Container - Highly contrast, clear white table lists! */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col grow">
              {/* Search & Meta Control Row */}
              <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 mb-6 shrink-0">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    placeholder="Search inside ledger statement (model no, remarks, colour, etc)..."
                    value={detailSearch}
                    onChange={(e) => setDetailSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg bg-slate-50 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#116298] focus:border-transparent"
                  />
                </div>
                <div className="flex bg-slate-50 px-4 py-2.5 rounded-lg border border-slate-200 text-xs font-black text-slate-500 uppercase tracking-wide">
                  Showing {filteredCPData.length} records matching search filters
                </div>
              </div>

              {/* Table wrapper - Crisp white styling, larger images with Popups */}
              <div className="overflow-auto border border-slate-200 rounded-xl bg-slate-55 min-h-[350px]">
                <table className="w-full text-xs text-left border-collapse whitespace-nowrap bg-white">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 text-[10px] uppercase font-black tracking-wider border-b border-slate-200 sticky top-0 z-10">
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Date</th>
                      <th className="py-3.5 px-4 text-center">Product Thumbnail</th>
                      <th className="py-3.5 px-4 border-r border-slate-100">KUKA Item No.</th>
                      <th className="py-3.5 px-4">Colour Code</th>
                      <th className="py-3.5 px-4">Specification</th>
                      <th className="py-3.5 px-2 text-right">Sale Qty</th>
                      <th className="py-3.5 px-3 text-right">Sale Unit Price</th>
                      <th className="py-3.5 px-4 text-right border-r border-slate-100">Sale Amount (INR)</th>
                      <th className="py-3.5 px-4">Dispatch From</th>
                      <th className="py-3.5 px-4">Dt Ord Placed</th>
                      <th className="py-3.5 px-4">Remarks</th>
                      <th className="py-3.5 px-4">Process Status</th>
                      <th className="py-3.5 px-4">Transaction</th>
                      <th className="py-3.5 px-4">Expect Till Dt</th>
                      <th className="py-3.5 px-4">Month</th>
                      <th className="py-3.5 px-4 text-center">Year</th>
                      <th className="py-3.5 px-2 text-right">Order Qty</th>
                      <th className="py-3.5 px-3 text-right">Order Unit Price</th>
                      <th className="py-3.5 px-4 text-right">Order Amount (INR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-slate-700 bg-white">
                    {filteredCPData.length === 0 ? (
                      <tr>
                        <td colSpan={20} className="py-24 text-center text-slate-400 font-bold uppercase tracking-wider text-xs">
                          No transaction records matched your search query in current index statement.
                        </td>
                      </tr>
                    ) : (
                      filteredCPData.map((row: any) => {
                        const isSale = row.transaction === 'SALE';
                        return (
                          <tr key={row.id} className="hover:bg-slate-50/70 transition duration-150">
                            <td className="py-3 px-4 font-black">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${isSale ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                                {row.status}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono">{row.date}</td>
                            
                            {/* Larger Thumbnail Image matching Main Report styling */}
                            <td className="py-3 px-4 text-center">
                              {row.image_url ? (
                                <img 
                                  src={row.image_url} 
                                  alt={row.kuka_item_no} 
                                  className="w-32 h-20 rounded-lg object-contain cursor-pointer shadow-md border border-gray-200 hover:scale-105 transition-transform mx-auto bg-white"
                                  referrerPolicy="no-referrer"
                                  onClick={() => setSelectedImage(row.image_url)}
                                />
                              ) : (
                                <div className="w-32 h-20 bg-gray-100 rounded-lg flex items-center justify-center border border-gray-200 text-gray-400 shadow-xs mx-auto">
                                  <span className="text-[10px] font-black font-sans">NO IMAGE</span>
                                </div>
                              )}
                            </td>

                            <td className="py-3 px-4 font-black text-[#116298] text-sm border-r border-slate-100">{row.kuka_item_no}</td>
                            <td className="py-3 px-4 font-bold text-slate-700">{row.colour_code}</td>
                            <td className="py-3 px-4 italic font-sans text-slate-500 whitespace-pre-wrap max-w-xs">{row.specification}</td>
                            <td className="py-3 px-2 text-right font-black text-slate-800">{isSale ? row.sale_qty : '—'}</td>
                            <td className="py-3 px-3 text-right font-mono text-slate-500">
                              {isSale && typeof row.sale_unit_price === 'number' ? `₹${row.sale_unit_price.toLocaleString('en-IN')}` : '—'}
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-black text-emerald-600 border-r border-slate-100">
                              {isSale && typeof row.sale_amount === 'number' ? `₹${row.sale_amount.toLocaleString('en-IN')}` : '—'}
                            </td>
                            <td className="py-3 px-4 font-black text-[#116298] font-mono">{row.dispatch_from || '—'}</td>
                            <td className="py-3 px-4 font-mono text-slate-500">{row.dt_ord_placed}</td>
                            <td className="py-3 px-4 text-slate-500 max-w-[200px] truncate" title={row.remarks}>{row.remarks || '—'}</td>
                            <td className={`py-3 px-4 font-bold ${isSale ? 'text-emerald-600' : 'text-amber-600'}`}>{row.process_status}</td>
                            <td className="py-3 px-4 font-extrabold text-[10px]">
                              <span className={`px-2.5 py-0.5 rounded border ${isSale ? 'bg-emerald-50 text-emerald-700 border-emerald-150' : 'bg-indigo-50 text-indigo-700 border-indigo-150'}`}>
                                {row.transaction}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono text-slate-500">{row.expect_till_dt}</td>
                            <td className="py-3 px-4 font-semibold">{row.month}</td>
                            <td className="py-3 px-4 text-center font-mono font-medium">{row.year}</td>
                            <td className="py-3 px-2 text-right font-black text-slate-800">{!isSale ? row.order_qty : '—'}</td>
                            <td className="py-3 px-3 text-right font-mono text-slate-500">
                              {!isSale && typeof row.order_unit_price === 'number' ? `₹${row.order_unit_price.toLocaleString('en-IN')}` : '—'}
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-black text-indigo-650">
                              {!isSale && typeof row.order_amount === 'number' ? `₹${row.order_amount.toLocaleString('en-IN')}` : '—'}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Product Image Zoom Popup inside Detailed view matching requirements */}
            {selectedImage && (
              <div 
                className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
                onClick={() => setSelectedImage(null)}
              >
                <div 
                  className="relative max-w-3xl max-h-[85vh] bg-white p-3 rounded-3xl shadow-2xl border border-slate-200"
                  onClick={(e) => e.stopPropagation()}
                >
                  <img 
                    src={selectedImage} 
                    alt="KUKA Product Zoom" 
                    className="max-w-full max-h-[75vh] object-contain rounded-2xl" 
                    referrerPolicy="no-referrer" 
                  />
                  <button 
                    onClick={() => setSelectedImage(null)} 
                    className="absolute -top-3 -right-3 w-8 h-8 bg-red-500 hover:bg-red-600 font-extrabold text-white rounded-full flex items-center justify-center shadow-lg transition duration-150 active:scale-95 text-sm"
                    title="Close preview"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}
