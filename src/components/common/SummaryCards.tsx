import { formatCurrency } from '../../utils/formatters';
import { TrendingUp, TrendingDown, Wallet, Wifi, DollarSign, Database } from 'lucide-react';
import { Card, CardContent } from '../ui';
import { clsx } from 'clsx';

interface SummaryCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  trend?: { value: number; label: string };
  color?: 'green' | 'red' | 'blue' | 'amber' | 'purple';
  className?: string;
}

export function SummaryCard({ title, value, icon, trend, color = 'blue', className }: SummaryCardProps) {
  const colors = {
    green: 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30',
    red: 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30',
    blue: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30',
    amber: 'text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30',
    purple: 'text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30',
  };

  const trendColors = {
    green: 'text-green-600 dark:text-green-400',
    red: 'text-red-600 dark:text-red-400',
    blue: 'text-blue-600 dark:text-blue-400',
  };

  const formattedValue = typeof value === 'number' ? formatCurrency(value) : value;

  return (
    <Card className={clsx('transition-all duration-300 hover:shadow-card-hover', className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-surface-500 dark:text-surface-400 mb-1">{title}</p>
            <p className="text-2xl font-bold text-surface-900 dark:text-surface-100">{formattedValue}</p>
            {trend && (
              <div className="flex items-center gap-1 mt-2">
                {trend.value >= 0 ? (
                  <TrendingUp className={clsx('w-4 h-4', trendColors.green)} />
                ) : (
                  <TrendingDown className={clsx('w-4 h-4', trendColors.red)} />
                )}
                <span className={clsx('text-sm font-medium', trendColors[trend.value >= 0 ? 'green' : 'red'])}>
                  {trend.value >= 0 ? '+' : ''}{trend.value.toFixed(1)}%
                </span>
                <span className="text-sm text-surface-500 dark:text-surface-400">{trend.label}</span>
              </div>
            )}
          </div>
          <div className={clsx('p-3 rounded-xl', colors[color])}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function FinanceSummaryCards({
  income,
  expenses,
  balance,
  wifiCost,
  previousMonthData,
}: {
  income: number;
  expenses: number;
  balance: number;
  wifiCost: number;
  previousMonthData?: { income: number; expenses: number; balance: number; wifiCost: number };
}) {
  const getTrend = (current: number, previous: number | undefined) => {
    if (!previous || previous === 0) return undefined;
    const change = ((current - previous) / previous) * 100;
    return { value: change, label: 'vs last month' };
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <SummaryCard
        title="Income"
        value={income}
        icon={<Wallet className="w-6 h-6" />}
        color="green"
        trend={getTrend(income, previousMonthData?.income)}
      />
      <SummaryCard
        title="Expenses"
        value={expenses}
        icon={<DollarSign className="w-6 h-6" />}
        color="red"
        trend={getTrend(expenses, previousMonthData?.expenses)}
      />
      <SummaryCard
        title="Balance"
        value={balance}
        icon={<TrendingUp className="w-6 h-6" />}
        color={balance >= 0 ? 'green' : 'red'}
        trend={getTrend(balance, previousMonthData?.balance)}
      />
      <SummaryCard
        title="WiFi Cost"
        value={wifiCost}
        icon={<Wifi className="w-6 h-6" />}
        color="blue"
        trend={getTrend(wifiCost, previousMonthData?.wifiCost)}
      />
    </div>
  );
}

export function WifiSummaryCards({
  totalData,
  totalCost,
  avgCostPerGb,
  entryCount,
}: {
  totalData: number;
  totalCost: number;
  avgCostPerGb: number;
  entryCount: number;
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <SummaryCard
        title="Total Data"
        value={`${totalData.toFixed(1)} GB`}
        icon={<Database className="w-6 h-6" />}
        color="blue"
      />
      <SummaryCard
        title="Total Cost"
        value={totalCost}
        icon={<DollarSign className="w-6 h-6" />}
        color="amber"
      />
      <SummaryCard
        title="Avg Cost/GB"
        value={avgCostPerGb > 0 ? `$${avgCostPerGb.toFixed(2)}` : 'N/A'}
        icon={<Database className="w-6 h-6" />}
        color="purple"
      />
      <SummaryCard
        title="Entries"
        value={entryCount}
        icon={<Wifi className="w-6 h-6" />}
        color="green"
      />
    </div>
  );
}