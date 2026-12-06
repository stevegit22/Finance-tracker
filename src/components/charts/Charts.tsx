import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const COLORS = [
  '#22c55e', // green
  '#3b82f6', // blue
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#84cc16', // lime
];

interface CategoryData {
  labels: string[];
  values: number[];
  colors?: string[];
}

interface MonthlyData {
  labels: string[];
  income: number[];
  expenses: number[];
  balance: number[];
}

interface WifiData {
  labels: string[];
  data_gb: number[];
  cost: number[];
}

const fontBold: any = { size: 13, family: 'Inter', weight: 'bold' as const };
const fontNormal: any = { size: 12, family: 'Inter' };
const fontSmall: any = { size: 11, family: 'Inter' };

export function CategoryChart({ data, title, emptyMessage = 'No data to display' }: { data: CategoryData; title?: string; emptyMessage?: string }) {
  const hasData = data.values.some(v => v > 0);

  if (!hasData) {
    return (
      <div className="h-64 flex items-center justify-center bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-700">
        <p className="text-surface-500 dark:text-surface-400 text-center px-4">{emptyMessage}</p>
      </div>
    );
  }

  const chartData = {
    labels: data.labels,
    datasets: [
      {
        data: data.values,
        backgroundColor: data.colors || COLORS,
        borderWidth: 0,
        borderRadius: 8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: {
      legend: {
        position: 'right' as const,
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 16,
          font: { size: 12, family: 'Inter' },
          color: '#52525b',
        },
      },
      tooltip: {
        backgroundColor: '#18181b',
        titleFont: fontBold,
        bodyFont: fontNormal,
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: (context: any) => {
            const value = context.raw;
            const total = context.chart.data.datasets[0].data.reduce((a: number, b: number) => a + b, 0);
            const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0';
            return `${context.label}: $${value.toLocaleString()} (${percentage}%)`;
          },
        },
      },
    },
  };

  return (
    <div className="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-700 p-4 h-80">
      {title && <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-100 mb-4">{title}</h3>}
      <div className="h-full" style={{ height: '280px' }}>
        <Doughnut data={chartData} options={options} />
      </div>
    </div>
  );
}

export function MonthlyBarChart({ data, title, emptyMessage = 'No monthly data' }: { data: MonthlyData; title?: string; emptyMessage?: string }) {
  const hasData = data.income.some(v => v > 0) || data.expenses.some(v => v > 0);

  if (!hasData) {
    return (
      <div className="h-80 flex items-center justify-center bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-700">
        <p className="text-surface-500 dark:text-surface-400 text-center px-4">{emptyMessage}</p>
      </div>
    );
  }

  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label: 'Income',
        data: data.income,
        backgroundColor: '#22c55e',
        borderRadius: 6,
        maxBarThickness: 40,
      },
      {
        label: 'Expenses',
        data: data.expenses,
        backgroundColor: '#ef4444',
        borderRadius: 6,
        maxBarThickness: 40,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: {
        position: 'top' as const,
        align: 'end' as const,
        labels: {
          usePointStyle: true,
          pointStyle: 'rectRounded',
          padding: 16,
          font: { size: 12, family: 'Inter' },
          color: '#52525b',
        },
      },
      tooltip: {
        backgroundColor: '#18181b',
        titleFont: fontBold,
        bodyFont: fontNormal,
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: (context: any) => `${context.dataset.label}: $${context.raw.toLocaleString()}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#71717a', font: fontSmall },
      },
      y: {
        type: 'linear' as const,
        position: 'left' as const,
        grid: { color: '#e4e4e7', drawBorder: false },
        ticks: { color: '#71717a', font: fontSmall, callback: (value: string | number) => `$${Number(value)}` },
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-700 p-4 h-80">
      {title && <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-100 mb-4">{title}</h3>}
      <div className="h-full" style={{ height: '280px' }}>
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
}

export function BalanceLineChart({ data, title, emptyMessage = 'No balance data' }: { data: MonthlyData; title?: string; emptyMessage?: string }) {
  const hasData = data.balance.some(v => v !== 0);

  if (!hasData) {
    return (
      <div className="h-64 flex items-center justify-center bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-700">
        <p className="text-surface-500 dark:text-surface-400 text-center px-4">{emptyMessage}</p>
      </div>
    );
  }

  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label: 'Balance',
        data: data.balance,
        borderColor: '#22c55e',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        fill: true,
        tension: 0.3,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#22c55e',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#18181b',
        titleFont: fontBold,
        bodyFont: fontNormal,
        padding: 12,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: (context: any) => `Balance: $${context.raw.toLocaleString()}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#71717a', font: fontSmall },
      },
      y: {
        type: 'linear' as const,
        position: 'left' as const,
        grid: { color: '#e4e4e7', drawBorder: false },
        ticks: { color: '#71717a', font: fontSmall, callback: (value: string | number) => `$${Number(value)}` },
      },
    },
  };

  return (
    <div className="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-700 p-4 h-64">
      {title && <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-100 mb-4">{title}</h3>}
      <div className="h-full" style={{ height: '240px' }}>
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}

export function WifiUsageChart({ data, title, emptyMessage = 'No WiFi data' }: { data: WifiData; title?: string; emptyMessage?: string }) {
  const hasData = data.data_gb.some(v => v > 0);

  if (!hasData) {
    return (
      <div className="h-64 flex items-center justify-center bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-700">
        <p className="text-surface-500 dark:text-surface-400 text-center px-4">{emptyMessage}</p>
      </div>
    );
  }

  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label: 'Data (GB)',
        data: data.data_gb,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.3,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#3b82f6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        yAxisID: 'y',
      },
      {
        label: 'Cost ($)',
        data: data.cost,
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        fill: false,
        tension: 0.3,
        pointRadius: 4,
        pointHoverRadius: 6,
        pointBackgroundColor: '#f59e0b',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        borderDash: [5, 5],
        yAxisID: 'y1',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index' as const, intersect: false },
    plugins: {
      legend: {
        position: 'top' as const,
        align: 'end' as const,
        labels: {
          usePointStyle: true,
          pointStyle: 'line',
          padding: 16,
          font: { size: 12, family: 'Inter' },
          color: '#52525b',
        },
      },
      tooltip: {
        backgroundColor: '#18181b',
        titleFont: fontBold,
        bodyFont: fontNormal,
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (context: any) => {
            if (context.dataset.label === 'Data (GB)') {
              return `Data: ${context.raw.toFixed(1)} GB`;
            }
            return `Cost: $${context.raw.toFixed(2)}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#71717a', font: fontSmall },
      },
      y: {
        type: 'linear' as const,
        position: 'left' as const,
        grid: { color: '#e4e4e7', drawBorder: false },
        ticks: { color: '#71717a', font: fontSmall, callback: (value: string | number) => `${Number(value)} GB` },
        beginAtZero: true,
      },
      y1: {
        type: 'linear' as const,
        position: 'right' as const,
        grid: { drawBorder: false, display: false },
        ticks: { color: '#71717a', font: fontSmall, callback: (value: string | number) => `$${Number(value)}` },
        beginAtZero: true,
      },
    },
  };

  return (
    <div className="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200 dark:border-surface-700 p-4 h-64">
      {title && <h3 className="text-lg font-semibold text-surface-900 dark:text-surface-100 mb-4">{title}</h3>}
      <div className="h-full" style={{ height: '240px' }}>
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
}