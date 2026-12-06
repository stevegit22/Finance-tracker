import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { Button } from '../ui';
import { formatMonthYear, parseMonthKey, getMonthsArray, getYearsArray } from '../../utils/formatters';
import { clsx } from 'clsx';

interface MonthSelectorProps {
  currentMonth: number;
  currentYear: number;
  onChange: (month: number, year: number) => void;
  minYear?: number;
  maxYear?: number;
  className?: string;
}

export function MonthSelector({
  currentMonth,
  currentYear,
  onChange,
  minYear = 2020,
  maxYear = new Date().getFullYear(),
  className,
}: MonthSelectorProps) {
  const now = new Date();
  const currentMaxMonth = currentYear === now.getFullYear() ? now.getMonth() + 1 : 12;

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      if (currentYear > minYear) {
        onChange(12, currentYear - 1);
      }
    } else {
      onChange(currentMonth - 1, currentYear);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === currentMaxMonth) {
      if (currentYear < maxYear) {
        onChange(1, currentYear + 1);
      }
    } else {
      onChange(currentMonth + 1, currentYear);
    }
  };

  const isPrevDisabled = currentMonth === 1 && currentYear === minYear;
  const isNextDisabled = currentMonth === currentMaxMonth && currentYear === maxYear;

  return (
    <div className={clsx('flex items-center gap-3', className)}>
      <Button
        variant="ghost"
        size="sm"
        onClick={handlePrevMonth}
        disabled={isPrevDisabled}
        aria-label="Previous month"
        className="p-2"
      >
        <ChevronLeft className="w-5 h-5" />
      </Button>

      <div className="flex items-center gap-2">
        <Calendar className="w-5 h-5 text-surface-400" aria-hidden="true" />
        <span className="font-medium text-surface-900 dark:text-surface-100 whitespace-nowrap">
          {formatMonthYear(new Date(currentYear, currentMonth - 1))}
        </span>
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={handleNextMonth}
        disabled={isNextDisabled}
        aria-label="Next month"
        className="p-2"
      >
        <ChevronRight className="w-5 h-5" />
      </Button>
    </div>
  );
}

interface MonthYearPickerProps {
  month: number;
  year: number;
  onChange: (month: number, year: number) => void;
  minYear?: number;
  maxYear?: number;
}

export function MonthYearPicker({ month, year, onChange, minYear = 2020, maxYear }: MonthYearPickerProps) {
  const currentMaxYear = maxYear ?? new Date().getFullYear();
  const months = getMonthsArray(year);

  return (
    <div className="flex items-center gap-3">
      <select
        value={month}
        onChange={e => onChange(Number(e.target.value), year)}
        className="px-3 py-2 rounded-lg border border-surface-300 dark:border-surface-600 bg-white dark:bg-surface-900 text-surface-900 dark:text-surface-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        aria-label="Select month"
      >
        {months.map(m => (
          <option key={m.key} value={parseMonthKey(m.key).month}>
            {m.label}
          </option>
        ))}
      </select>
      <select
        value={year}
        onChange={e => onChange(month, Number(e.target.value))}
        className="px-3 py-2 rounded-lg border border-surface-300 dark:border-surface-600 bg-white dark:bg-surface-900 text-surface-900 dark:text-surface-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        aria-label="Select year"
      >
        {getYearsArray(minYear, currentMaxYear).map(y => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  );
}