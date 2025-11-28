import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { Transaction, ThemeColor } from '../types';

const COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899', '#64748b'];

interface ChartProps {
  data: Transaction[];
  themeColor: ThemeColor;
}

export const EquityCurve: React.FC<ChartProps> = ({ data, themeColor }) => {
  // Sort by date
  const sorted = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  // Calculate cumulative PnL
  let runningTotal = 0;
  const chartData = sorted.map(t => {
    runningTotal += t.pnl;
    return {
      date: t.date,
      value: runningTotal,
      rawDate: new Date(t.date).toLocaleDateString()
    };
  });

  // If no data, show empty state
  if (data.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
        無交易數據可顯示
      </div>
    );
  }

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={`var(--color-${themeColor}-500)`} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={`var(--color-${themeColor}-500)`} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="rawDate" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 10, fill: '#94a3b8' }} 
            minTickGap={30}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 10, fill: '#94a3b8' }}
            tickFormatter={(val) => `$${val}`}
          />
          <Tooltip 
            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '3 3' }}
          />
          <Area 
            type="monotone" 
            dataKey="value" 
            stroke={`var(--color-${themeColor}-500)`} 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorValue)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export const AssetAllocation: React.FC<ChartProps> = ({ data }) => {
  const allocation = data.reduce<Record<string, number>>((acc, t) => {
    acc[t.type] = (acc[t.type] || 0) + Math.abs(t.amount); // Use invested amount
    return acc;
  }, {});

  const chartData = Object.entries(allocation)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  if (data.length === 0) {
    return <div className="h-[200px] flex items-center justify-center text-slate-400">無數據</div>;
  }

  return (
    <div className="h-[250px] w-full flex flex-col items-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
            ))}
          </Pie>
          <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}/>
        </PieChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap gap-2 justify-center mt-2">
        {chartData.slice(0, 4).map((entry, index) => (
          <div key={entry.name} className="flex items-center gap-1 text-xs text-slate-500">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
            {entry.name}
          </div>
        ))}
      </div>
    </div>
  );
};

export const MonthlyPerformance: React.FC<ChartProps> = ({ data, themeColor }) => {
  const monthlyData = data.reduce<Record<string, number>>((acc, t) => {
    const month = t.date.substring(0, 7); // YYYY-MM
    acc[month] = (acc[month] || 0) + t.pnl;
    return acc;
  }, {});

  const chartData = Object.entries(monthlyData)
    .map(([date, value]) => ({ date, value }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-6); // Last 6 months

  if (data.length === 0) return <div className="h-[150px] flex items-center justify-center text-slate-400">無數據</div>;

  return (
    <div className="h-[150px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="date" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 10, fill: '#94a3b8' }} 
            tickFormatter={(val) => val.split('-')[1]}
          />
          <Tooltip 
             cursor={{ fill: '#f8fafc' }}
             contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Bar dataKey="value" radius={[4, 4, 4, 4]}>
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.value >= 0 ? '#10b981' : '#f43f5e'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};