import { z } from 'zod';
import type { TransactionFormData, WifiFormData } from '../types';

export const transactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.number().positive('Amount must be positive').max(1000000, 'Amount too large'),
  category: z.string().min(1, 'Category is required'),
  description: z.string().min(1, 'Description is required').max(200, 'Description too long'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
});

export const wifiSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
  data_used_gb: z.number().positive('Data used must be positive').max(10000, 'Data too large'),
  cost: z.number().nonnegative('Cost cannot be negative').max(10000, 'Cost too large'),
  provider: z.string().min(1, 'Provider is required'),
  notes: z.string().max(500, 'Notes too long').optional(),
});

export type TransactionFormValues = z.infer<typeof transactionSchema>;
export type WifiFormValues = z.infer<typeof wifiSchema>;

export function validateTransaction(data: TransactionFormData) {
  return transactionSchema.safeParse(data);
}

export function validateWifi(data: WifiFormData) {
  return wifiSchema.safeParse(data);
}