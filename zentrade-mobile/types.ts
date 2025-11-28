export type TransactionType = 'Stock' | 'Crypto' | 'Forex' | 'Futures' | 'Options' | 'Real Estate' | 'Other';
export type ThemeColor = 'indigo' | 'blue' | 'emerald' | 'amber' | 'rose' | 'slate';
export type Timeframe = 'Month' | 'Quarter' | 'Year' | 'All';

export interface Transaction {
  id: string;
  date: string; // ISO Date string YYYY-MM-DD
  symbol: string;
  type: TransactionType;
  amount: number;
  pnl: number;
  notes?: string;
  tags?: string[];
}

export interface ChartDataPoint {
  date: string;
  value: number;
}
