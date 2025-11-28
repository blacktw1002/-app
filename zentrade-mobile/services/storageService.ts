import { Transaction, ThemeColor } from '../types';

const STORAGE_KEY_TRANSACTIONS = 'zentrade_transactions';
const STORAGE_KEY_THEME = 'zentrade_theme';

export const saveTransactions = (transactions: Transaction[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(transactions));
  } catch (e) {
    console.error('Failed to save transactions', e);
  }
};

export const loadTransactions = (): Transaction[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_TRANSACTIONS);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    console.error('Failed to load transactions', e);
    return [];
  }
};

export const saveTheme = (theme: ThemeColor): void => {
  localStorage.setItem(STORAGE_KEY_THEME, theme);
};

export const loadTheme = (): ThemeColor => {
  return (localStorage.getItem(STORAGE_KEY_THEME) as ThemeColor) || 'indigo';
};