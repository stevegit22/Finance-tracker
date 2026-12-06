import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Calendar, DollarSign, Tag, MessageSquare } from 'lucide-react';
import { Button, Input, Select, Modal } from '../ui';
import { transactionSchema, type TransactionFormValues } from '../../utils/validation';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../../types';
import { getMonthKey } from '../../utils/formatters';
import { clsx } from 'clsx';

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TransactionFormValues) => Promise<void>;
  editingTransaction?: {
    id: string;
    type: 'income' | 'expense';
    amount: number;
    category: string;
    description: string;
    date: string;
  } | null;
  loading?: boolean;
}

export function TransactionForm({
  isOpen,
  onClose,
  onSubmit,
  editingTransaction,
  loading = false,
}: TransactionFormProps) {
  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: 'expense',
      amount: 0,
      category: '',
      description: '',
      date: getMonthKey() + '-01',
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (isOpen) {
      const defaultDate = getMonthKey() + '-01';
      const values = editingTransaction
        ? {
            type: editingTransaction.type,
            amount: editingTransaction.amount,
            category: editingTransaction.category,
            description: editingTransaction.description,
            date: editingTransaction.date,
          }
        : {
            type: 'expense' as const,
            amount: 0,
            category: '',
            description: '',
            date: defaultDate,
          };
      form.reset(values);
    }
  }, [isOpen, editingTransaction, form]);

  const categories = form.watch('type') === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleSubmit = async (data: TransactionFormValues) => {
    try {
      await onSubmit(data);
      onClose();
    } catch (error) {
      console.error('Failed to submit transaction:', error);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
      size="md"
      closeOnEscape={true}
      closeOnOverlayClick={true}
    >
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-100 dark:bg-surface-800">
          <label className="text-sm font-medium text-surface-700 dark:text-surface-300 w-24">Type</label>
          <div className="flex-1 flex gap-2">
            {(['income', 'expense'] as const).map(type => (
              <button
                key={type}
                type="button"
                onClick={() => form.setValue('type', type, { shouldValidate: true })}
                className={clsx(
                  'flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                  form.watch('type') === type
                    ? type === 'income'
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    : 'bg-white dark:bg-surface-700 text-surface-600 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-600'
                )}
                aria-pressed={form.watch('type') === type}
              >
                {type === 'income' ? 'Income' : 'Expense'}
              </button>
            ))}
          </div>
        </div>

        <Input
          label="Amount"
          type="number"
          step="0.01"
          min="0.01"
          max="1000000"
          placeholder="0.00"
          error={form.formState.errors.amount?.message}
          {...form.register('amount', { valueAsNumber: true })}
          inputMode="decimal"
          icon={<DollarSign className="w-5 h-5 text-surface-400" aria-hidden="true" />}
        />

        <Select
          label="Category"
          placeholder="Select a category"
          options={categories.map(c => ({ value: c, label: c }))}
          error={form.formState.errors.category?.message}
          {...form.register('category')}
          icon={<Tag className="w-5 h-5 text-surface-400" aria-hidden="true" />}
        />

        <Input
          label="Description"
          placeholder="What was this for?"
          error={form.formState.errors.description?.message}
          {...form.register('description')}
          icon={<MessageSquare className="w-5 h-5 text-surface-400" aria-hidden="true" />}
        />

        <Input
          label="Date"
          type="date"
          error={form.formState.errors.date?.message}
          {...form.register('date')}
          max={getMonthKey() + '-31'}
          icon={<Calendar className="w-5 h-5 text-surface-400" aria-hidden="true" />}
        />

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            {editingTransaction ? 'Save Changes' : 'Add Transaction'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}