import { supabase } from './supabase';
import type { Transaction, WifiUsage, MonthlySummary, CategorySummary, TransactionFormData, WifiFormData } from '../types';

const TRANSACTIONS_TABLE = 'transactions';
const WIFI_USAGE_TABLE = 'wifi_usage';

export async function getTransactions(userId: string, startDate?: string, endDate?: string): Promise<Transaction[]> {
  let query = supabase
    .from(TRANSACTIONS_TABLE)
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false });

  if (startDate) {
    query = query.gte('date', startDate);
  }
  if (endDate) {
    query = query.lte('date', endDate);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getTransactionById(id: string): Promise<Transaction | null> {
  const { data, error } = await supabase
    .from(TRANSACTIONS_TABLE)
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

export async function createTransaction(userId: string, transaction: TransactionFormData): Promise<Transaction> {
  const { data, error } = await supabase
    .from(TRANSACTIONS_TABLE)
    .insert({
      user_id: userId,
      ...transaction,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTransaction(id: string, updates: Partial<TransactionFormData>): Promise<Transaction> {
  const { data, error } = await supabase
    .from(TRANSACTIONS_TABLE)
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTransaction(id: string): Promise<void> {
  const { error } = await supabase
    .from(TRANSACTIONS_TABLE)
    .delete()
    .eq('id', id);
  if (error) throw error;
}

export async function getWifiUsage(userId: string, startDate?: string, endDate?: string): Promise<WifiUsage[]> {
  let query = supabase
    .from(WIFI_USAGE_TABLE)
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false });

  if (startDate) {
    query = query.gte('date', startDate);
  }
  if (endDate) {
    query = query.lte('date', endDate);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getWifiUsageById(id: string): Promise<WifiUsage | null> {
  const { data, error } = await supabase
    .from(WIFI_USAGE_TABLE)
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

export async function createWifiUsage(userId: string, usage: WifiFormData): Promise<WifiUsage> {
  const { data, error } = await supabase
    .from(WIFI_USAGE_TABLE)
    .insert({
      user_id: userId,
      ...usage,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateWifiUsage(id: string, updates: Partial<WifiFormData>): Promise<WifiUsage> {
  const { data, error } = await supabase
    .from(WIFI_USAGE_TABLE)
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteWifiUsage(id: string): Promise<void> {
  const { error } = await supabase
    .from(WIFI_USAGE_TABLE)
    .delete()
    .eq('id', id);
  if (error) throw error;
}

export async function getMonthlySummary(userId: string, year: number, month: number): Promise<MonthlySummary> {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = `${year}-${String(month).padStart(2, '0')}-31`;

  const [transactions, wifiUsage] = await Promise.all([
    getTransactions(userId, startDate, endDate),
    getWifiUsage(userId, startDate, endDate),
  ]);

  const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const wifiCost = wifiUsage.reduce((sum, w) => sum + w.cost, 0);
  const wifiData = wifiUsage.reduce((sum, w) => sum + w.data_used_gb, 0);

  return {
    month: `${year}-${String(month).padStart(2, '0')}`,
    income,
    expenses,
    balance: income - expenses,
    wifi_cost: wifiCost,
    wifi_data_gb: wifiData,
  };
}

export async function getCategorySummary(userId: string, type: 'income' | 'expense', startDate?: string, endDate?: string): Promise<CategorySummary[]> {
  const transactions = await getTransactions(userId, startDate, endDate);
  const filtered = transactions.filter(t => t.type === type);
  const total = filtered.reduce((sum, t) => sum + t.amount, 0);

  const categoryMap = new Map<string, { amount: number; count: number }>();
  filtered.forEach(t => {
    const existing = categoryMap.get(t.category) || { amount: 0, count: 0 };
    existing.amount += t.amount;
    existing.count += 1;
    categoryMap.set(t.category, existing);
  });

  return Array.from(categoryMap.entries())
    .map(([category, { amount, count }]) => ({
      category,
      amount,
      count,
      percentage: total > 0 ? (amount / total) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export async function getYearlySummary(userId: string, year: number): Promise<MonthlySummary[]> {
  const startDate = `${year}-01-01`;
  const endDate = `${year}-12-31`;

  const [transactions, wifiUsage] = await Promise.all([
    getTransactions(userId, startDate, endDate),
    getWifiUsage(userId, startDate, endDate),
  ]);

  const monthlyMap = new Map<string, MonthlySummary>();

  for (let m = 1; m <= 12; m++) {
    const monthKey = `${year}-${String(m).padStart(2, '0')}`;
    monthlyMap.set(monthKey, {
      month: monthKey,
      income: 0,
      expenses: 0,
      balance: 0,
      wifi_cost: 0,
      wifi_data_gb: 0,
    });
  }

  transactions.forEach(t => {
    const month = t.date.substring(0, 7);
    const summary = monthlyMap.get(month);
    if (summary) {
      if (t.type === 'income') summary.income += t.amount;
      else summary.expenses += t.amount;
      summary.balance = summary.income - summary.expenses;
    }
  });

  wifiUsage.forEach(w => {
    const month = w.date.substring(0, 7);
    const summary = monthlyMap.get(month);
    if (summary) {
      summary.wifi_cost += w.cost;
      summary.wifi_data_gb += w.data_used_gb;
    }
  });

  return Array.from(monthlyMap.values()).sort((a, b) => a.month.localeCompare(b.month));
}

export function subscribeToTransactions(userId: string, callback: (payload: { new: Transaction | null; old: Transaction | null; eventType: string }) => void) {
  return supabase
    .channel(`transactions:${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: TRANSACTIONS_TABLE,
        filter: `user_id=eq.${userId}`,
      },
      (payload) => callback(payload as any)
    )
    .subscribe();
}

export function subscribeToWifiUsage(userId: string, callback: (payload: { new: WifiUsage | null; old: WifiUsage | null; eventType: string }) => void) {
  return supabase
    .channel(`wifi_usage:${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: WIFI_USAGE_TABLE,
        filter: `user_id=eq.${userId}`,
      },
      (payload) => callback(payload as any)
    )
    .subscribe();
}

export function unsubscribe(channel: ReturnType<typeof supabase.channel>) {
  supabase.removeChannel(channel);
}