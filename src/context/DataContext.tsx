import { createContext, useContext, useEffect, useState, type ReactNode, useCallback } from 'react';
import { useAuth } from './AuthContext';
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getWifiUsage,
  createWifiUsage,
  updateWifiUsage,
  deleteWifiUsage,
  getMonthlySummary,
  getCategorySummary,
  getYearlySummary,
  subscribeToTransactions,
  subscribeToWifiUsage,
  unsubscribe,
} from '../lib/database';
import type { Transaction, WifiUsage, MonthlySummary, CategorySummary, TransactionFormData, WifiFormData } from '../types';

interface DataContextType {
  transactions: Transaction[];
  wifiUsage: WifiUsage[];
  monthlySummary: MonthlySummary | null;
  yearlySummary: MonthlySummary[];
  categorySummaries: { income: CategorySummary[]; expense: CategorySummary[] };
  loading: boolean;
  error: string | null;
  refreshData: (month?: number, year?: number) => Promise<void>;
  addTransaction: (data: TransactionFormData) => Promise<Transaction>;
  editTransaction: (id: string, data: Partial<TransactionFormData>) => Promise<Transaction>;
  removeTransaction: (id: string) => Promise<void>;
  addWifiUsage: (data: WifiFormData) => Promise<WifiUsage>;
  editWifiUsage: (id: string, data: Partial<WifiFormData>) => Promise<WifiUsage>;
  removeWifiUsage: (id: string) => Promise<void>;
  getTransactionsForMonth: (month: number, year: number) => Transaction[];
  getWifiUsageForMonth: (month: number, year: number) => WifiUsage[];
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [wifiUsage, setWifiUsage] = useState<WifiUsage[]>([]);
  const [monthlySummary, setMonthlySummary] = useState<MonthlySummary | null>(null);
  const [yearlySummary, setYearlySummary] = useState<MonthlySummary[]>([]);
  const [categorySummaries, setCategorySummaries] = useState<{ income: CategorySummary[]; expense: CategorySummary[] }>({
    income: [],
    expense: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(() => new Date().getMonth() + 1);
  const [currentYear, setCurrentYear] = useState(() => new Date().getFullYear());

  const fetchData = useCallback(async (month = currentMonth, year = currentYear) => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const [txns, wifi, monthly, yearly, incomeCats, expenseCats] = await Promise.all([
        getTransactions(user.id),
        getWifiUsage(user.id),
        getMonthlySummary(user.id, year, month),
        getYearlySummary(user.id, year),
        getCategorySummary(user.id, 'income'),
        getCategorySummary(user.id, 'expense'),
      ]);
      setTransactions(txns);
      setWifiUsage(wifi);
      setMonthlySummary(monthly);
      setYearlySummary(yearly);
      setCategorySummaries({ income: incomeCats, expense: expenseCats });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [user, currentMonth, currentYear]);

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      setWifiUsage([]);
      setMonthlySummary(null);
      setYearlySummary([]);
      setCategorySummaries({ income: [], expense: [] });
      setLoading(false);
      return;
    }
    fetchData();

    const txnChannel = subscribeToTransactions(user.id, (payload) => {
      if (payload.eventType === 'INSERT') {
        setTransactions(prev => [payload.new as Transaction, ...prev]);
      } else if (payload.eventType === 'UPDATE') {
        setTransactions(prev => prev.map(t => t.id === payload.new?.id ? payload.new as Transaction : t));
      } else if (payload.eventType === 'DELETE') {
        setTransactions(prev => prev.filter(t => t.id !== payload.old?.id));
      }
      fetchData(currentMonth, currentYear);
    });

    const wifiChannel = subscribeToWifiUsage(user.id, (payload) => {
      if (payload.eventType === 'INSERT') {
        setWifiUsage(prev => [payload.new as WifiUsage, ...prev]);
      } else if (payload.eventType === 'UPDATE') {
        setWifiUsage(prev => prev.map(w => w.id === payload.new?.id ? payload.new as WifiUsage : w));
      } else if (payload.eventType === 'DELETE') {
        setWifiUsage(prev => prev.filter(w => w.id !== payload.old?.id));
      }
      fetchData(currentMonth, currentYear);
    });

    return () => {
      unsubscribe(txnChannel);
      unsubscribe(wifiChannel);
    };
  }, [user, fetchData, currentMonth, currentYear]);

  const refreshData = useCallback(async (month = currentMonth, year = currentYear) => {
    setCurrentMonth(month);
    setCurrentYear(year);
    await fetchData(month, year);
  }, [fetchData, currentMonth, currentYear]);

  const addTransaction = async (data: TransactionFormData) => {
    if (!user) throw new Error('Not authenticated');
    const txn = await createTransaction(user.id, data);
    setTransactions(prev => [txn, ...prev]);
    await fetchData(currentMonth, currentYear);
    return txn;
  };

  const editTransaction = async (id: string, data: Partial<TransactionFormData>) => {
    const txn = await updateTransaction(id, data);
    setTransactions(prev => prev.map(t => t.id === id ? txn : t));
    await fetchData(currentMonth, currentYear);
    return txn;
  };

  const removeTransaction = async (id: string) => {
    await deleteTransaction(id);
    setTransactions(prev => prev.filter(t => t.id !== id));
    await fetchData(currentMonth, currentYear);
  };

  const addWifiUsage = async (data: WifiFormData) => {
    if (!user) throw new Error('Not authenticated');
    const usage = await createWifiUsage(user.id, data);
    setWifiUsage(prev => [usage, ...prev]);
    await fetchData(currentMonth, currentYear);
    return usage;
  };

  const editWifiUsage = async (id: string, data: Partial<WifiFormData>) => {
    const usage = await updateWifiUsage(id, data);
    setWifiUsage(prev => prev.map(w => w.id === id ? usage : w));
    await fetchData(currentMonth, currentYear);
    return usage;
  };

  const removeWifiUsage = async (id: string) => {
    await deleteWifiUsage(id);
    setWifiUsage(prev => prev.filter(w => w.id !== id));
    await fetchData(currentMonth, currentYear);
  };

  const getTransactionsForMonth = (month: number, year: number) => {
    const monthStr = `${year}-${String(month).padStart(2, '0')}`;
    return transactions.filter(t => t.date.startsWith(monthStr));
  };

  const getWifiUsageForMonth = (month: number, year: number) => {
    const monthStr = `${year}-${String(month).padStart(2, '0')}`;
    return wifiUsage.filter(w => w.date.startsWith(monthStr));
  };

  return (
    <DataContext.Provider value={{
      transactions,
      wifiUsage,
      monthlySummary,
      yearlySummary,
      categorySummaries,
      loading,
      error,
      refreshData,
      addTransaction,
      editTransaction,
      removeTransaction,
      addWifiUsage,
      editWifiUsage,
      removeWifiUsage,
      getTransactionsForMonth,
      getWifiUsageForMonth,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}