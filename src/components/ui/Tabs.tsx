import { createContext, useContext, useState, type ReactNode, useRef, useEffect } from 'react';
import { clsx } from 'clsx';

interface TabsContextType {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  tabs: string[];
  registerTab: (tab: string) => void;
  unregisterTab: (tab: string) => void;
}

const TabsContext = createContext<TabsContextType | undefined>(undefined);

export function TabsProvider({ children, defaultTab }: { children: ReactNode; defaultTab: string }) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [tabs, setTabs] = useState<string[]>([]);

  const registerTab = (tab: string) => {
    setTabs(prev => prev.includes(tab) ? prev : [...prev, tab]);
  };

  const unregisterTab = (tab: string) => {
    setTabs(prev => prev.filter(t => t !== tab));
  };

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab, tabs, registerTab, unregisterTab }}>
      {children}
    </TabsContext.Provider>
  );
}

function useTabsContext() {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tabs components must be used within TabsProvider');
  }
  return context;
}

export function TabsList({ children, className, ...props }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  const listRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-orientation="horizontal"
      className={clsx('inline-flex items-center gap-1 bg-surface-100 dark:bg-surface-800 rounded-xl p-1', className)}
      {...props}
    >
      {children}
    </div>
  );
}

interface TabTriggerProps {
  value: string;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
  icon?: ReactNode;
}

export function TabTrigger({ value, children, disabled, className, icon }: TabTriggerProps) {
  const { activeTab, setActiveTab, registerTab, unregisterTab } = useTabsContext();
  const isActive = activeTab === value;
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    registerTab(value);
    return () => unregisterTab(value);
  }, [value, registerTab, unregisterTab]);

  useEffect(() => {
    if (buttonRef.current) {
      buttonRef.current.id = `tab-${value}`;
    }
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const tabList = Array.from(document.querySelectorAll('[role="tab"]')) as HTMLButtonElement[];
    const currentIndex = tabList.findIndex(el => el.id === `tab-${value}`);

    let nextIndex = currentIndex;
    switch (e.key) {
      case 'ArrowRight':
        e.preventDefault();
        nextIndex = (currentIndex + 1) % tabList.length;
        break;
      case 'ArrowLeft':
        e.preventDefault();
        nextIndex = (currentIndex - 1 + tabList.length) % tabList.length;
        break;
      case 'Home':
        e.preventDefault();
        nextIndex = 0;
        break;
      case 'End':
        e.preventDefault();
        nextIndex = tabList.length - 1;
        break;
      default:
        return;
    }
    tabList[nextIndex]?.focus();
  };

  return (
    <button
      ref={buttonRef}
      role="tab"
      aria-selected={isActive}
      aria-controls={`panel-${value}`}
      id={`tab-${value}`}
      tabIndex={isActive ? 0 : -1}
      disabled={disabled}
      onClick={() => !disabled && setActiveTab(value)}
      onKeyDown={handleKeyDown}
      className={clsx(
        'relative flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        isActive
          ? 'bg-white dark:bg-surface-900 text-primary-600 dark:text-primary-400 shadow-card'
          : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-surface-100',
        className
      )}
    >
      {icon && <span className="flex-shrink-0" aria-hidden="true">{icon}</span>}
      {children}
    </button>
  );
}

interface TabContentProps {
  value: string;
  children: ReactNode;
  className?: string;
}

export function TabContent({ value, children, className }: TabContentProps) {
  const { activeTab } = useTabsContext();
  const isActive = activeTab === value;

  if (!isActive) return null;

  return (
    <div
      role="tabpanel"
      id={`panel-${value}`}
      aria-labelledby={`tab-${value}`}
      tabIndex={0}
      className={clsx('animate-fade-in', className)}
    >
      {children}
    </div>
  );
}

export function Tabs({ children, defaultTab, className, ...props }: { children: ReactNode; defaultTab: string; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <TabsProvider defaultTab={defaultTab}>
      <div className={clsx(className)} {...props}>
        {children}
      </div>
    </TabsProvider>
  );
}