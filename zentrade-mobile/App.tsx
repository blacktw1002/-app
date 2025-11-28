import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  List, 
  Plus, 
  Settings as SettingsIcon, 
  TrendingUp, 
  TrendingDown, 
  DollarSign,
  PieChart,
  Calendar as CalendarIcon,
  Sparkles,
  X,
  Trash2,
  Filter,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import Markdown from 'react-markdown';
import { Transaction, TransactionType, ThemeColor, Timeframe } from './types';
import { saveTransactions, loadTransactions, saveTheme, loadTheme } from './services/storageService';
import { analyzeTradingPerformance } from './services/geminiService';
import { Card, Button, Input, Select, Badge, SegmentedControl } from './components/UI';
import { EquityCurve, AssetAllocation, MonthlyPerformance } from './components/Charts';

// --- Helper Functions ---

const generateId = () => Math.random().toString(36).substr(2, 9);

// --- Sub-Components ---

const StatCard: React.FC<{ title: string; value: string; trend?: 'up' | 'down' | 'neutral'; subtext?: string; icon: React.ReactNode }> = ({ title, value, trend, subtext, icon }) => (
  <Card className="flex items-start justify-between p-5 hover:shadow-xl transition-shadow duration-300">
    <div>
      <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
      {subtext && <p className={`text-xs mt-1 ${trend === 'up' ? 'text-emerald-500' : trend === 'down' ? 'text-red-500' : 'text-slate-400'}`}>{subtext}</p>}
    </div>
    <div className="p-3 bg-slate-50 rounded-2xl text-slate-400">
      {icon}
    </div>
  </Card>
);

const CalendarView: React.FC<{ transactions: Transaction[], theme: ThemeColor }> = ({ transactions, theme }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  // Aggregate PnL by date string (YYYY-MM-DD)
  const dailyPnL = useMemo(() => {
    const map: Record<string, number> = {};
    transactions.forEach(t => {
      const dateStr = t.date.split('T')[0];
      map[dateStr] = (map[dateStr] || 0) + t.pnl;
    });
    return map;
  }, [transactions]);

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const days = [];
  // Empty slots for previous month
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(<div key={`empty-${i}`} className="h-24 md:h-32 bg-slate-50/30 border border-slate-100 rounded-xl" />);
  }

  // Days
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const pnl = dailyPnL[dateStr];
    const isToday = new Date().toDateString() === new Date(year, month, d).toDateString();

    // Dynamically getting the theme specific color class
    // Note: Tailwind arbitrary values or pre-safelisted classes would be needed for `hover:border-${theme}-200`.
    // We will use inline styles for the dynamic border to ensure it works.

    days.push(
      <div 
        key={d} 
        className={`h-24 md:h-32 border border-slate-100 rounded-xl p-2 relative flex flex-col justify-between transition-all hover:shadow-md bg-white`}
        style={{ borderColor: pnl !== undefined ? undefined : undefined }} // Placeholder if we wanted dynamic border
      >
        <div 
          className={`text-xs font-semibold ${isToday ? `text-white w-6 h-6 flex items-center justify-center rounded-full` : 'text-slate-400'}`}
          style={isToday ? { backgroundColor: `var(--color-${theme}-500)` } : {}}
        >
          {d}
        </div>
        {pnl !== undefined && (
          <div className="flex flex-col items-center justify-center flex-1">
             <span className={`text-sm md:text-base font-bold ${pnl > 0 ? 'text-emerald-500' : pnl < 0 ? 'text-red-500' : 'text-slate-400'}`}>
               {pnl > 0 ? '+' : ''}{pnl.toLocaleString()}
             </span>
             {pnl !== 0 && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${pnl > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                  {pnl > 0 ? '獲利' : '虧損'}
                </span>
             )}
          </div>
        )}
      </div>
    );
  }

  return (
    <Card className="min-h-[600px] flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-lg text-slate-800">交易行事曆</h3>
        <div className="flex items-center gap-4 bg-slate-50 p-1 rounded-2xl">
          <button onClick={prevMonth} className="p-2 hover:bg-white hover:shadow-sm rounded-xl transition-all text-slate-500">
            <ChevronLeft size={18} />
          </button>
          <span className="font-semibold text-slate-700 min-w-[100px] text-center">
            {year}年 {month + 1}月
          </span>
          <button onClick={nextMonth} className="p-2 hover:bg-white hover:shadow-sm rounded-xl transition-all text-slate-500">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-7 gap-2 md:gap-4 mb-2 text-center">
        {['日', '一', '二', '三', '四', '五', '六'].map(day => (
          <div key={day} className="text-xs font-bold text-slate-400 uppercase">{day}</div>
        ))}
      </div>
      
      <div className="grid grid-cols-7 gap-2 md:gap-4">
        {days}
      </div>
    </Card>
  );
};

// --- Translations & Constants ---

const TYPE_LABELS: Record<string, string> = {
  'Stock': '股票',
  'Crypto': '加密貨幣',
  'Forex': '外匯',
  'Futures': '期貨',
  'Options': '期權',
  'Real Estate': '房地產',
  'Other': '其他',
  'All': '全部類別'
};

const TIMEFRAME_LABELS: Record<Timeframe, string> = {
  'Month': '本月',
  'Quarter': '本季',
  'Year': '本年',
  'All': '全部'
};

// --- Main Application ---

export default function App() {
  // State
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [theme, setTheme] = useState<ThemeColor>('indigo');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'journal' | 'calendar' | 'settings'>('dashboard');
  
  // Filters
  const [timeframe, setTimeframe] = useState<Timeframe>('All');
  const [filterType, setFilterType] = useState<string>('All');
  const [filterTag, setFilterTag] = useState<string | null>(null);

  // Modal & AI
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  // Form State
  const [pnlType, setPnlType] = useState<'profit' | 'loss'>('profit');
  const [formData, setFormData] = useState<Partial<Transaction> & { tagsInput: string }>({
    date: new Date().toISOString().split('T')[0],
    type: 'Stock',
    amount: 0,
    pnl: 0,
    symbol: '',
    notes: '',
    tagsInput: ''
  });

  // Effects
  useEffect(() => {
    setTransactions(loadTransactions());
    setTheme(loadTheme());
  }, []);

  useEffect(() => {
    // Inject theme CSS variable for charts
    const colors: Record<ThemeColor, string> = {
      blue: '#3b82f6',
      indigo: '#6366f1',
      emerald: '#10b981',
      rose: '#f43f5e',
      amber: '#f59e0b',
      slate: '#64748b'
    };
    document.documentElement.style.setProperty(`--color-${theme}-500`, colors[theme]);
  }, [theme]);

  // Handlers
  const handleSaveTransaction = () => {
    if (!formData.symbol || formData.amount === undefined || formData.pnl === undefined) return;
    
    // Parse tags
    const tags = formData.tagsInput
      ? formData.tagsInput.split(/[,,]+/).map(t => t.trim()).filter(Boolean)
      : [];

    // Calculate final PnL based on toggle
    // User inputs absolute value, we apply sign based on selection
    const rawPnl = Math.abs(formData.pnl);
    const finalPnl = pnlType === 'profit' ? rawPnl : -rawPnl;

    const newTransaction: Transaction = {
      id: generateId(),
      date: formData.date || new Date().toISOString(),
      symbol: formData.symbol.toUpperCase(),
      type: formData.type as TransactionType,
      amount: Number(formData.amount),
      pnl: finalPnl,
      notes: formData.notes,
      tags: tags
    };

    const updated = [newTransaction, ...transactions];
    setTransactions(updated);
    saveTransactions(updated);
    setIsModalOpen(false);
    
    // Reset form
    setFormData({
      date: new Date().toISOString().split('T')[0],
      type: 'Stock',
      amount: 0,
      pnl: 0,
      symbol: '',
      notes: '',
      tagsInput: ''
    });
    setPnlType('profit');
  };

  const handleDelete = (id: string) => {
    if(confirm("確定要刪除這筆交易紀錄嗎？")) {
        const updated = transactions.filter(t => t.id !== id);
        setTransactions(updated);
        saveTransactions(updated);
    }
  };

  const handleThemeChange = (c: ThemeColor) => {
    setTheme(c);
    saveTheme(c);
  };

  const handleAiAnalyze = async () => {
    setIsAiLoading(true);
    // Use currently filtered data for analysis context
    const result = await analyzeTradingPerformance(filteredData, TIMEFRAME_LABELS[timeframe]);
    setAiInsight(result);
    setIsAiLoading(false);
  };

  // Computed Data
  const filteredData = useMemo(() => {
    const now = new Date();
    const cutoff = new Date();
    
    if (timeframe === 'Month') cutoff.setMonth(now.getMonth() - 1);
    if (timeframe === 'Quarter') cutoff.setMonth(now.getMonth() - 3);
    if (timeframe === 'Year') cutoff.setFullYear(now.getFullYear() - 1);
    
    return transactions.filter(t => {
        const dateMatch = timeframe === 'All' || new Date(t.date) >= cutoff;
        const typeMatch = filterType === 'All' || t.type === filterType;
        const tagMatch = !filterTag || (t.tags && t.tags.includes(filterTag));
        return dateMatch && typeMatch && tagMatch;
    });
  }, [transactions, timeframe, filterType, filterTag]);
  
  // Extract all unique tags for filter list
  const availableTags = useMemo(() => {
      const tags = new Set<string>();
      transactions.forEach(t => t.tags?.forEach(tag => tags.add(tag)));
      return Array.from(tags).sort();
  }, [transactions]);

  const totalPnL = filteredData.reduce((acc, t) => acc + t.pnl, 0);
  const winRate = filteredData.length > 0 
    ? (filteredData.filter(t => t.pnl > 0).length / filteredData.length) * 100 
    : 0;
  
  const bestTrade = filteredData.length > 0 ? Math.max(...filteredData.map(t => t.pnl)) : 0;
  const worstTrade = filteredData.length > 0 ? Math.min(...filteredData.map(t => t.pnl)) : 0;

  // Dynamic Styles
  // Note: Using inline styles for dynamic bg colors where string interpolation might fail with Tailwind compiler (JIT)
  const activeNavStyle = { backgroundColor: `var(--color-${theme}-500)`, color: 'white' };
  
  return (
    <div className={`flex h-screen w-full bg-slate-50 text-slate-800 font-sans overflow-hidden`}>
      
      {/* Sidebar Navigation */}
      <nav className="hidden lg:flex w-64 bg-white/80 backdrop-blur-xl border-r border-slate-200 flex-col justify-between py-6 z-20">
        <div className="flex flex-col items-start px-6">
          <div className="flex items-center gap-3 mb-10">
            <div 
                className="w-10 h-10 rounded-2xl text-white flex items-center justify-center shadow-lg"
                style={{ backgroundColor: `var(--color-${theme}-500)`, boxShadow: `0 10px 15px -3px var(--color-${theme}-500)` }}
            >
              <TrendingUp size={20} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">ZenTrade</h1>
          </div>

          <div className="w-full space-y-2">
            {[
              { id: 'dashboard', label: '儀表板', icon: LayoutDashboard },
              { id: 'journal', label: '交易日誌', icon: List },
              { id: 'calendar', label: '行事曆', icon: CalendarIcon },
            ].map(item => (
                <button 
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`w-full flex items-center justify-start gap-3 px-3 py-3 rounded-2xl transition-all duration-200 font-medium ${activeTab === item.id ? '' : 'text-slate-500 hover:bg-slate-100'}`}
                  style={activeTab === item.id ? { backgroundColor: `var(--color-${theme}-500)`, color: 'white', boxShadow: `0 4px 6px -1px rgba(0,0,0,0.1)` } : {}}
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </button>
            ))}
          </div>
        </div>

        <div className="px-6">
          <button 
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center justify-start gap-3 px-3 py-3 rounded-2xl transition-all duration-200 font-medium ${activeTab === 'settings' ? '' : 'text-slate-500 hover:bg-slate-100'}`}
            style={activeTab === 'settings' ? { backgroundColor: `var(--color-${theme}-500)`, color: 'white' } : {}}
          >
            <SettingsIcon size={20} />
            <span>設定</span>
          </button>
        </div>
      </nav>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 w-full bg-white border-t border-slate-200 z-50 flex justify-between px-6 py-4 pb-safe">
          {[
              { id: 'dashboard', label: '儀表板', icon: LayoutDashboard },
              { id: 'journal', label: '日誌', icon: List },
              { id: 'calendar', label: '行事曆', icon: CalendarIcon },
              { id: 'settings', label: '設定', icon: SettingsIcon },
            ].map(item => (
                <button 
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`flex flex-col items-center gap-1 transition-colors ${activeTab === item.id ? '' : 'text-slate-400'}`}
                  style={activeTab === item.id ? { color: `var(--color-${theme}-500)` } : {}}
                >
                  <item.icon size={24} />
                  <span className="text-[10px] font-medium">{item.label}</span>
                </button>
            ))}
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative scroll-smooth bg-slate-50">
        {/* Header */}
        <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md px-4 md:px-8 py-5 flex items-center justify-between border-b border-slate-200/50">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-800 capitalize">
                {activeTab === 'dashboard' ? '儀表板' : activeTab === 'journal' ? '交易日誌' : activeTab === 'calendar' ? '行事曆' : '設定'}
            </h2>
            <p className="text-slate-400 text-sm hidden sm:block">記錄、分析並改進您的交易策略。</p>
          </div>
          
          <div className="flex items-center gap-3">
             {activeTab === 'dashboard' && (
              <div className="hidden md:flex bg-white rounded-full p-1 border border-slate-200 shadow-sm">
                {(Object.keys(TIMEFRAME_LABELS) as Timeframe[]).map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setTimeframe(tf)}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${timeframe === tf ? `bg-slate-800 text-white shadow-md` : 'text-slate-500 hover:text-slate-800'}`}
                  >
                    {TIMEFRAME_LABELS[tf]}
                  </button>
                ))}
              </div>
            )}
            <Button themeColor={theme} onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 pr-5">
              <Plus size={18} /> <span className="hidden md:inline">新增交易</span>
            </Button>
          </div>
        </header>

        {/* Filters Bar (Tag & Type) - Only on Dashboard/Journal */}
        {(activeTab === 'dashboard' || activeTab === 'journal') && (
            <div className="px-4 md:px-8 pt-4 pb-2 flex flex-wrap gap-2 items-center overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-2 pr-4 border-r border-slate-200 mr-2 shrink-0">
                     <Filter size={14} className="text-slate-400" />
                     <select 
                        className="bg-transparent text-sm font-medium text-slate-600 focus:outline-none cursor-pointer hover:text-slate-900"
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                     >
                        {Object.entries(TYPE_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                        ))}
                     </select>
                </div>
                
                <div className="flex gap-2 items-center overflow-x-auto no-scrollbar pb-1">
                    <Badge 
                        active={filterTag === null} 
                        onClick={() => setFilterTag(null)}
                        color={theme}
                    >
                        所有標籤
                    </Badge>
                    {availableTags.map(tag => (
                        <Badge 
                            key={tag}
                            active={filterTag === tag}
                            onClick={() => setFilterTag(tag === filterTag ? null : tag)}
                            color={theme}
                        >
                            {tag}
                        </Badge>
                    ))}
                </div>
            </div>
        )}

        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 pb-32 lg:pb-20">
          
          {/* View: Dashboard */}
          {activeTab === 'dashboard' && (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                  title="淨損益 (Net P/L)" 
                  value={`$${totalPnL.toLocaleString()}`} 
                  trend={totalPnL >= 0 ? 'up' : 'down'} 
                  subtext={totalPnL >= 0 ? "獲利" : "虧損"}
                  icon={<DollarSign size={24} />} 
                />
                <StatCard 
                  title="勝率 (Win Rate)" 
                  value={`${winRate.toFixed(1)}%`} 
                  trend={winRate > 50 ? 'up' : 'neutral'}
                  subtext={`${filteredData.filter(t => t.pnl > 0).length} 勝 / ${filteredData.length} 交易`}
                  icon={<PieChart size={24} />} 
                />
                <StatCard 
                  title="最佳交易" 
                  value={`$${bestTrade.toLocaleString()}`} 
                  trend="up" 
                  icon={<TrendingUp size={24} />} 
                />
                <StatCard 
                  title="最差交易" 
                  value={`$${worstTrade.toLocaleString()}`} 
                  trend="down" 
                  icon={<TrendingDown size={24} />} 
                />
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 min-h-[400px]">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-lg text-slate-800">權益曲線 (Equity Curve)</h3>
                  </div>
                  <EquityCurve data={filteredData} themeColor={theme} />
                </Card>
                <Card className="min-h-[400px] flex flex-col">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-lg text-slate-800">資產配置</h3>
                  </div>
                  <div className="flex-1">
                    <AssetAllocation data={filteredData} themeColor={theme} />
                  </div>
                  <div className="mt-6 border-t border-slate-100 pt-6">
                     <h3 className="font-bold text-lg text-slate-800 mb-4">每月損益</h3>
                     <MonthlyPerformance data={filteredData} themeColor={theme} />
                  </div>
                </Card>
              </div>

              {/* AI Insight Section */}
              <Card className="bg-gradient-to-br from-white to-slate-50 border-slate-200">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className={`text-${theme}-500`} size={20} />
                    <h3 className="font-bold text-lg text-slate-800">AI 交易分析</h3>
                  </div>
                  <Button variant="secondary" onClick={handleAiAnalyze} disabled={isAiLoading || filteredData.length === 0}>
                    {isAiLoading ? '分析中...' : '生成洞察報告'}
                  </Button>
                </div>
                
                {aiInsight ? (
                   <div className="prose prose-sm prose-slate max-w-none bg-white/50 p-6 rounded-2xl border border-slate-100 leading-relaxed">
                     <Markdown>{aiInsight}</Markdown>
                   </div>
                ) : (
                  <div className="text-center py-10 text-slate-400 text-sm bg-slate-100/50 rounded-2xl border border-dashed border-slate-300">
                    點擊按鈕，讓 AI 分析您目前篩選範圍內的交易行為與標籤數據。
                  </div>
                )}
              </Card>
            </>
          )}

          {/* View: Calendar */}
          {activeTab === 'calendar' && (
            <CalendarView transactions={transactions} theme={theme} />
          )}

          {/* View: Journal */}
          {activeTab === 'journal' && (
            <Card className="p-0 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-lg">交易歷史記錄</h3>
                <div className="flex items-center gap-2 text-slate-400 text-sm">
                  <List size={16} />
                  <span>顯示 {filteredData.length} 筆記錄</span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm min-w-[600px]">
                  <thead className="bg-slate-50/50 text-slate-500 font-semibold uppercase text-xs tracking-wider">
                    <tr>
                      <th className="px-6 py-4">日期</th>
                      <th className="px-6 py-4">代碼 / 標籤</th>
                      <th className="px-6 py-4">類別</th>
                      <th className="px-6 py-4 text-right">投入金額</th>
                      <th className="px-6 py-4 text-right">損益 (P/L)</th>
                      <th className="px-6 py-4">狀態</th>
                      <th className="px-6 py-4 text-center">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredData.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-12 text-slate-400">目前篩選條件下無交易記錄。</td>
                      </tr>
                    ) : (
                      filteredData.map(t => (
                        <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-6 py-4 text-slate-600">{new Date(t.date).toLocaleDateString()}</td>
                          <td className="px-6 py-4">
                              <div className="font-bold text-slate-800">{t.symbol}</div>
                              <div className="flex gap-1 mt-1 flex-wrap">
                                  {t.tags?.map((tag, idx) => (
                                      <span key={idx} className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">#{tag}</span>
                                  ))}
                              </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                              {TYPE_LABELS[t.type] || t.type}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-slate-600 text-right">${t.amount.toLocaleString()}</td>
                          <td className={`px-6 py-4 font-semibold text-right ${t.pnl >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                            {t.pnl >= 0 ? '+' : ''}{t.pnl.toLocaleString()}
                          </td>
                           <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${t.pnl >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                              {t.pnl >= 0 ? <TrendingUp size={12}/> : <TrendingDown size={12}/>}
                              {t.pnl >= 0 ? '獲利' : '虧損'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <button 
                              onClick={() => handleDelete(t.id)}
                              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                              title="刪除"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* View: Settings */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <Card>
                <h3 className="font-bold text-lg mb-6">外觀設定</h3>
                <div className="space-y-4">
                  <label className="text-sm font-medium text-slate-600">主題顏色</label>
                  <div className="flex gap-4 flex-wrap">
                    {(['indigo', 'blue', 'emerald', 'amber', 'rose', 'slate'] as ThemeColor[]).map((c) => (
                      <button
                        key={c}
                        onClick={() => handleThemeChange(c)}
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${theme === c ? 'ring-4 ring-offset-2 ring-slate-200 scale-110' : 'hover:scale-105'}`}
                        style={{ backgroundColor: `var(--color-${c}-500)` }}
                      >
                         {theme === c && <Sparkles size={16} className="text-white" />}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-slate-400 mt-2">選擇一個顏色來個性化您的儀表板按鈕與重點顯示。</p>
                </div>
              </Card>
              
              <Card>
                <h3 className="font-bold text-lg mb-4">資料管理</h3>
                <div className="p-4 bg-red-50 rounded-2xl border border-red-100 flex items-center justify-between">
                  <div>
                    <h4 className="text-red-700 font-medium text-sm">清除所有資料</h4>
                    <p className="text-red-500 text-xs mt-1">永久刪除所有交易記錄，此操作無法復原。</p>
                  </div>
                  <Button variant="danger" onClick={() => {
                    if(confirm("您確定要重置嗎？這將刪除所有數據且無法恢復。")) {
                      setTransactions([]);
                      saveTransactions([]);
                    }
                  }}>重置數據</Button>
                </div>
              </Card>
            </div>
          )}

        </div>
      </main>

      {/* Add Transaction Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 sticky top-0 backdrop-blur-md">
              <h3 className="font-bold text-lg text-slate-800">新增交易</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-800 transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <Input 
                label="代碼 / 標的 (Symbol)" 
                placeholder="例如：AAPL, BTC, 台積電" 
                value={formData.symbol}
                onChange={(e) => setFormData({...formData, symbol: e.target.value})}
                autoFocus
              />
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="日期" 
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                />
                <Select 
                  label="類別"
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value as TransactionType})}
                >
                  <option value="Stock">股票</option>
                  <option value="Crypto">加密貨幣</option>
                  <option value="Forex">外匯</option>
                  <option value="Options">期權</option>
                  <option value="Futures">期貨</option>
                  <option value="Real Estate">房地產</option>
                  <option value="Other">其他</option>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  label="投入金額 ($)" 
                  type="number"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: parseFloat(e.target.value)})}
                />
                
                <div className="space-y-1.5">
                  <SegmentedControl 
                    label="結果"
                    options={[
                      { label: '獲利', value: 'profit' },
                      { label: '虧損', value: 'loss' }
                    ]}
                    value={pnlType}
                    onChange={(v) => setPnlType(v as 'profit' | 'loss')}
                    themeColor={theme}
                  />
                  <Input 
                    type="number"
                    placeholder="0.00"
                    min="0"
                    className={pnlType === 'profit' ? "text-emerald-600 font-medium" : "text-red-600 font-medium"}
                    value={Math.abs(formData.pnl || 0)} 
                    onChange={(e) => setFormData({...formData, pnl: parseFloat(e.target.value)})}
                  />
                </div>
              </div>
              
              <Input 
                  label="標籤 (Tags)" 
                  placeholder="以逗號分隔，例如：長線, 策略A"
                  value={formData.tagsInput}
                  onChange={(e) => setFormData({...formData, tagsInput: e.target.value})}
              />

              <Input 
                label="筆記" 
                placeholder="記錄策略想法、情緒..."
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
              />
            </div>
            <div className="p-6 pt-2">
              <Button themeColor={theme} className="w-full py-3" onClick={handleSaveTransaction}>儲存交易</Button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Timeframe Float - Dashboard Only */}
      {activeTab === 'dashboard' && (
        <div className="md:hidden fixed bottom-20 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md border border-slate-200 p-1.5 rounded-full shadow-xl z-40 flex gap-1">
          {(['Month', 'Quarter', 'Year', 'All'] as Timeframe[]).map((tf) => (
             <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-2 rounded-full text-xs font-bold transition-all ${timeframe === tf ? `bg-slate-800 text-white` : 'text-slate-500'}`}
            >
              {TIMEFRAME_LABELS[tf]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}