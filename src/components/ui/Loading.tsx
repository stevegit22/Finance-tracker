import { clsx } from 'clsx';

export function Spinner({ size = 'md', className }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const sizes = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-3',
    lg: 'w-8 h-8 border-4',
  };

  return (
    <svg className={clsx('animate-spin text-primary-600', sizes[size], className)} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
    </svg>
  );
}

export function PageLoader({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
      <Spinner size="lg" />
      <p className="text-surface-500 dark:text-surface-400">{message}</p>
    </div>
  );
}

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={clsx('rounded-2xl bg-white dark:bg-surface-900 p-6 animate-pulse', className)}>
      <div className="h-6 w-3/4 bg-surface-200 dark:bg-surface-700 rounded mb-4" />
      <div className="h-10 w-1/2 bg-surface-200 dark:bg-surface-700 rounded mb-2" />
      <div className="h-4 w-full bg-surface-200 dark:bg-surface-700 rounded mb-2" />
      <div className="h-4 w-2/3 bg-surface-200 dark:bg-surface-700 rounded" />
    </div>
  );
}

export function ListSkeleton({ count = 5, className }: { count?: number; className?: string }) {
  return (
    <div className={clsx('space-y-4', className)}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-4 bg-white dark:bg-surface-900 rounded-xl animate-pulse">
          <div className="w-12 h-12 bg-surface-200 dark:bg-surface-700 rounded-xl" />
          <div className="flex-1 space-y-2">
            <div className="h-5 w-3/4 bg-surface-200 dark:bg-surface-700 rounded" />
            <div className="h-4 w-1/2 bg-surface-200 dark:bg-surface-700 rounded" />
          </div>
          <div className="w-24 h-6 bg-surface-200 dark:bg-surface-700 rounded" />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({ className }: { className?: string }) {
  return (
    <div className={clsx('rounded-2xl bg-white dark:bg-surface-900 p-6 h-[300px] animate-pulse', className)}>
      <div className="h-6 w-1/4 bg-surface-200 dark:bg-surface-700 rounded mb-6" />
      <div className="h-full bg-surface-50 dark:bg-surface-800 rounded-xl" />
    </div>
  );
}