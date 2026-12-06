import { formatCurrency, formatShortDate, getColorForCategory } from '../../utils/formatters';
import { type Transaction } from '../../types';
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../../types';
import { MoreVertical, Trash2, Edit2, Circle } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { ConfirmDialog } from '../ui/Modal';

interface TransactionListProps {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
  loading?: boolean;
  emptyMessage?: string;
}

export function TransactionList({
  transactions,
  onEdit,
  onDelete,
  loading = false,
  emptyMessage = 'No transactions yet',
}: TransactionListProps) {
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);
  const [openMenus, setOpenMenus] = useState<string | null>(null);
  const menuRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (openMenus && menuRefs.current.has(openMenus)) {
        const menu = menuRefs.current.get(openMenus);
        if (menu && !menu.contains(e.target as Node)) {
          setOpenMenus(null);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [openMenus]);

  const toggleMenu = (id: string) => {
    setOpenMenus(prev => prev === id ? null : id);
  };

  const handleDelete = (transaction: Transaction) => {
    setDeleteConfirm({ id: transaction.id, name: transaction.description });
    setOpenMenus(null);
  };

  const handleConfirmDelete = () => {
    if (deleteConfirm) {
      onDelete(deleteConfirm.id);
      setDeleteConfirm(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3" role="status" aria-label="Loading transactions">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="animate-pulse flex items-center gap-4 p-4 bg-white dark:bg-surface-900 rounded-xl">
            <div className="w-10 h-10 bg-surface-200 dark:bg-surface-700 rounded-xl" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/3 bg-surface-200 dark:bg-surface-700 rounded" />
              <div className="h-3 w-1/4 bg-surface-200 dark:bg-surface-700 rounded" />
            </div>
            <div className="w-24 h-6 bg-surface-200 dark:bg-surface-700 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 px-4">
        <div className="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center text-surface-400 dark:text-surface-500 mx-auto mb-4">
          <Circle className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-medium text-surface-900 dark:text-surface-100 mb-1">{emptyMessage}</h3>
        <p className="text-surface-500 dark:text-surface-400">Add your first transaction to get started</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3" role="list" aria-label="Transactions">
        {transactions.map((transaction) => {
          const isIncome = transaction.type === 'income';
          const categories = isIncome ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
          const categoryIndex = categories.findIndex(c => c === transaction.category);
          const categoryColor = getColorForCategory(categoryIndex >= 0 ? categoryIndex : 0);

          return (
            <div
              key={transaction.id}
              className="group relative flex items-center gap-4 p-4 bg-white dark:bg-surface-900 rounded-xl border border-surface-200 dark:border-surface-700 hover:border-surface-300 dark:hover:border-surface-600 transition-colors"
              role="listitem"
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: `${categoryColor}15`, color: categoryColor }}
                aria-hidden="true"
              >
                <Circle className="w-5 h-5" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-medium text-surface-900 dark:text-surface-100 truncate pr-2">
                    {transaction.description}
                  </h4>
                  <span
                    className={`text-sm font-semibold whitespace-nowrap ${
                      isIncome ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span
                    className="px-2 py-0.5 text-xs font-medium rounded-full"
                    style={{
                      backgroundColor: `${categoryColor}15`,
                      color: categoryColor,
                    }}
                  >
                    {transaction.category}
                  </span>
                  <span className="text-xs text-surface-500 dark:text-surface-400 whitespace-nowrap">
                    {formatShortDate(transaction.date)}
                  </span>
                </div>
              </div>

              <div className="relative">
                <button
                  onClick={() => toggleMenu(transaction.id)}
                  className="p-2 rounded-lg text-surface-400 hover:text-surface-600 dark:hover:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors"
                  aria-label="More options"
                  aria-expanded={openMenus === transaction.id}
                  aria-haspopup="true"
                >
                  <MoreVertical className="w-5 h-5" />
                </button>

                {openMenus === transaction.id && (
                  <div
                    ref={el => { if (el) menuRefs.current.set(transaction.id, el); }}
                    className="absolute right-0 top-full mt-1 w-40 bg-white dark:bg-surface-900 rounded-xl shadow-lg border border-surface-200 dark:border-surface-700 py-1 z-10 animate-slide-down"
                    role="menu"
                  >
                    <button
                      onClick={() => { onEdit(transaction); setOpenMenus(null); }}
                      className="w-full px-4 py-2 text-left text-sm text-surface-700 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 flex items-center gap-2"
                      role="menuitem"
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(transaction)}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-surface-100 dark:hover:bg-surface-800 flex items-center gap-2"
                      role="menuitem"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <ConfirmDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Transaction"
        message={`Are you sure you want to delete "${deleteConfirm?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />
    </>
  );
}