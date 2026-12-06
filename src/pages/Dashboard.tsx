import { useMemo, useState } from 'react';
import { Plus, Wallet, Wifi, BarChart3 } from 'lucide-react';
import { Button } from '../components/ui';
import { MonthSelector } from '../components/common';
import { FinanceSummaryCards, WifiSummaryCards } from '../components/common/SummaryCards';
import { CategoryChart, MonthlyBarChart, BalanceLineChart, WifiUsageChart } from '../components/charts';
import { useData } from '../context/DataContext';
import { useToast } from '../hooks/useToast';
import { getColorForCategory } from '../utils/formatters';
import { TransactionForm } from '../components/transactions';
import { WifiForm } from '../components/wifi';
import { TransactionList } from '../components/transactions/TransactionList';
import { WifiList } from '../components/wifi/WifiList';

export function Dashboard() {
  const {
    transactions,
    wifiUsage,
    monthlySummary,
    yearlySummary,
    categorySummaries,
    loading,
    refreshData,
    addTransaction,
    editTransaction,
    removeTransaction,
    addWifiUsage,
    editWifiUsage,
    removeWifiUsage,
    getTransactionsForMonth,
    getWifiUsageForMonth,
  } = useData();

  const { showToast } = useToast();

  const [month, setMonth] = useState(() => new Date().getMonth() + 1);
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [transactionFormOpen, setTransactionFormOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<typeof transactions[0] | null>(null);
  const [wifiFormOpen, setWifiFormOpen] = useState(false);
  const [editingWifi, setEditingWifi] = useState<typeof wifiUsage[0] | null>(null);

  const handleMonthChange = async (newMonth: number, newYear: number) => {
    setMonth(newMonth);
    setYear(newYear);
    await refreshData(newMonth, newYear);
  };

  const currentMonthTransactions = useMemo(
    () => getTransactionsForMonth(month, year),
    [transactions, month, year, getTransactionsForMonth]
  );
  const currentMonthWifi = useMemo(
    () => getWifiUsageForMonth(month, year),
    [wifiUsage, month, year, getWifiUsageForMonth]
  );

  const handleAddTransaction = async (data: any) => {
    try {
      await addTransaction(data);
      showToast('Transaction added successfully', 'success');
    } catch (error) {
      showToast('Failed to add transaction', 'error');
    }
  };

  const handleEditTransaction = async (data: any) => {
    try {
      await editTransaction(editingTransaction!.id, data);
      showToast('Transaction updated successfully', 'success');
    } catch (error) {
      showToast('Failed to update transaction', 'error');
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    try {
      await removeTransaction(id);
      showToast('Transaction deleted', 'success');
    } catch (error) {
      showToast('Failed to delete transaction', 'error');
    }
  };

  const handleEditTransactionClick = (transaction: typeof transactions[0]) => {
    setEditingTransaction(transaction);
    setTransactionFormOpen(true);
  };

  const handleAddWifi = async (data: any) => {
    try {
      await addWifiUsage(data);
      showToast('WiFi usage added successfully', 'success');
    } catch (error) {
      showToast('Failed to add WiFi usage', 'error');
    }
  };

  const handleEditWifi = async (data: any) => {
    try {
      await editWifiUsage(editingWifi!.id, data);
      showToast('WiFi usage updated successfully', 'success');
    } catch (error) {
      showToast('Failed to update WiFi usage', 'error');
    }
  };

  const handleDeleteWifi = async (id: string) => {
    try {
      await removeWifiUsage(id);
      showToast('WiFi usage deleted', 'success');
    } catch (error) {
      showToast('Failed to delete WiFi usage', 'error');
    }
  };

  const handleEditWifiClick = (wifi: typeof wifiUsage[0]) => {
    setEditingWifi(wifi);
    setWifiFormOpen(true);
  };

  // Category chart data
  const expenseCategoryData = useMemo(() => ({
    labels: categorySummaries.expense.map(c => c.category),
    values: categorySummaries.expense.map(c => c.amount),
    colors: categorySummaries.expense.map((_, i) => getColorForCategory(i)),
  }), [categorySummaries.expense]);

  const incomeCategoryData = useMemo(() => ({
    labels: categorySummaries.income.map(c => c.category),
    values: categorySummaries.income.map(c => c.amount),
    colors: categorySummaries.income.map((_, i) => getColorForCategory(i)),
  }), [categorySummaries.income]);

  // Monthly bar chart data
  const monthlyChartData = useMemo(() => ({
    labels: yearlySummary.map(m => m.month.substring(5)),
    income: yearlySummary.map(m => m.income),
    expenses: yearlySummary.map(m => m.expenses),
    balance: yearlySummary.map(m => m.balance),
  }), [yearlySummary]);

  // WiFi chart data
  const wifiChartData = useMemo(() => ({
    labels: yearlySummary.map(m => m.month.substring(5)),
    data_gb: yearlySummary.map(m => m.wifi_data_gb),
    cost: yearlySummary.map(m => m.wifi_cost),
  }), [yearlySummary]);

  // Previous month data for trends
  const prevMonthSummary = yearlySummary.find(m => {
    const [y, mo] = m.month.split('-').map(Number);
    return y === year && mo === month - 1;
  }) || yearlySummary.find(m => {
    const [y, mo] = m.month.split('-').map(Number);
    return y === year - 1 && mo === 12;
  });

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 safe-top safe-bottom">
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-surface-900/80 backdrop-blur-lg border-b border-surface-200 dark:border-surface-700">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold text-surface-900 dark:text-surface-100">Finance Tracker</h1>
          </div>
          <div className="flex items-center gap-2">
            <MonthSelector
              currentMonth={month}
              currentYear={year}
              onChange={handleMonthChange}
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Summary Cards */}
        {monthlySummary && (
          <FinanceSummaryCards
            income={monthlySummary.income}
            expenses={monthlySummary.expenses}
            balance={monthlySummary.balance}
            wifiCost={monthlySummary.wifi_cost}
            previousMonthData={prevMonthSummary ? {
              income: prevMonthSummary.income,
              expenses: prevMonthSummary.expenses,
              balance: prevMonthSummary.balance,
              wifiCost: prevMonthSummary.wifi_cost,
            } : undefined}
          />
        )}

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => { setEditingTransaction(null); setTransactionFormOpen(true); }} className="flex-1 sm:flex-none">
            <Plus className="w-4 h-4" />
            Add Transaction
          </Button>
          <Button onClick={() => { setEditingWifi(null); setWifiFormOpen(true); }} variant="outline" className="flex-1 sm:flex-none">
            <Wifi className="w-4 h-4" />
            Add WiFi Usage
          </Button>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MonthlyBarChart
            data={monthlyChartData}
            title="Monthly Income vs Expenses"
          />
          <BalanceLineChart
            data={monthlyChartData}
            title="Monthly Balance Trend"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CategoryChart
            data={expenseCategoryData}
            title="Expenses by Category"
            emptyMessage="No expenses this month"
          />
          <CategoryChart
            data={incomeCategoryData}
            title="Income by Category"
            emptyMessage="No income this month"
          />
        </div>

        {/* WiFi Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-surface-900 dark:text-surface-100 flex items-center gap-2">
              <Wifi className="w-5 h-5 text-primary-600" />
              WiFi Usage This Month
            </h2>
            <WifiSummaryCards
              totalData={monthlySummary?.wifi_data_gb ?? 0}
              totalCost={monthlySummary?.wifi_cost ?? 0}
              avgCostPerGb={monthlySummary?.wifi_data_gb ? monthlySummary.wifi_cost / monthlySummary.wifi_data_gb : 0}
              entryCount={currentMonthWifi.length}
            />
          </div>

          <WifiUsageChart
            data={wifiChartData}
            title="Yearly WiFi Data & Cost"
          />

          <div className="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-700 overflow-hidden">
            <div className="p-4 border-b border-surface-200 dark:border-surface-700 flex items-center justify-between">
              <h3 className="font-semibold text-surface-900 dark:text-surface-100">Recent WiFi Entries</h3>
            </div>
            <div className="p-4">
              <WifiList
                wifiUsage={currentMonthWifi}
                onEdit={handleEditWifiClick}
                onDelete={handleDeleteWifi}
                loading={loading}
              />
            </div>
          </div>
        </section>

        {/* Transactions Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-surface-900 dark:text-surface-100 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary-600" />
              Transactions This Month
            </h2>
          </div>

          <div className="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-700 overflow-hidden">
            <div className="p-4 border-b border-surface-200 dark:border-surface-700 flex items-center justify-between">
              <h3 className="font-semibold text-surface-900 dark:text-surface-100">Recent Transactions</h3>
            </div>
            <div className="p-4">
              <TransactionList
                transactions={currentMonthTransactions}
                onEdit={handleEditTransactionClick}
                onDelete={handleDeleteTransaction}
                loading={loading}
              />
            </div>
          </div>
        </section>
      </main>

      {/* Modals */}
      <TransactionForm
        isOpen={transactionFormOpen}
        onClose={() => { setTransactionFormOpen(false); setEditingTransaction(null); }}
        onSubmit={editingTransaction ? handleEditTransaction : handleAddTransaction}
        editingTransaction={editingTransaction}
        loading={loading}
      />

      <WifiForm
        isOpen={wifiFormOpen}
        onClose={() => { setWifiFormOpen(false); setEditingWifi(null); }}
        onSubmit={editingWifi ? handleEditWifi : handleAddWifi}
        editingUsage={editingWifi}
        loading={loading}
      />
    </div>
  );
}