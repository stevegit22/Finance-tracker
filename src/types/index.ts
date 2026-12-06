export interface User {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
  created_at: string;
  updated_at: string;
}

export interface WifiUsage {
  id: string;
  user_id: string;
  date: string;
  data_used_gb: number;
  cost: number;
  provider: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface MonthlySummary {
  month: string;
  income: number;
  expenses: number;
  balance: number;
  wifi_cost: number;
  wifi_data_gb: number;
}

export interface CategorySummary {
  category: string;
  amount: number;
  count: number;
  percentage: number;
}

export type TransactionFormData = {
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
};

export type WifiFormData = {
  date: string;
  data_used_gb: number;
  cost: number;
  provider: string;
  notes?: string;
};

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investments',
  'Gifts',
  'Refunds',
  'Other Income',
] as const;

export const EXPENSE_CATEGORIES = [
  'Housing',
  'Food & Dining',
  'Transportation',
  'Utilities',
  'Healthcare',
  'Entertainment',
  'Shopping',
  'Education',
  'Personal Care',
  'Subscriptions',
  'Travel',
  'Other Expenses',
] as const;

export const WIFI_PROVIDERS = [
  'ISP',
  'Mobile Hotspot',
  'Public WiFi',
  'Office',
  'Other',
] as const;

export type IncomeCategory = typeof INCOME_CATEGORIES[number];
export type ExpenseCategory = typeof EXPENSE_CATEGORIES[number];
export type WifiProvider = typeof WIFI_PROVIDERS[number];