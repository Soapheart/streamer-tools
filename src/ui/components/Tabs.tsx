import React from 'react';

interface Tab {
    id: string;
    label: string;
    icon?: React.ReactNode;
}

interface TabsProps {
    tabs: Tab[];
    activeTab: string;
    onTabChange: (tabId: string) => void;
    className?: string; // Для внешней настройки позиционирования
}

export const Tabs: React.FC<TabsProps> = ({ 
    tabs, 
    activeTab, 
    onTabChange, 
    className = '' 
}) => {
    if (!tabs || tabs.length === 0) return null;

    return (
        <div className={`flex flex-wrap gap-2 ${className}`}>
            {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                
                return (
                    <button
                        key={tab.id}
                        onClick={() => onTabChange(tab.id)}
                        className={`
                            flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg
                            transition-all duration-200 cursor-pointer select-none
                            border border-transparent
                            
                            ${isActive 
                                ? 'bg-surface-raised text-text-primary border-border-strong shadow-sm' 
                                : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover/50'
                            }
                        `}
                    >
                        {tab.icon && (
                            <span className="w-4 h-4 flex items-center justify-center shrink-0">
                                {tab.icon}
                            </span>
                        )}
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
};