import React from 'react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { CATEGORIES } from '../../config/categories';

export const CategoryView: React.FC = () => {
  const { activeCategory } = useDashboardStore();
  const category = CATEGORIES[activeCategory] || CATEGORIES.music;

  return (
    <main className="flex-1 flex flex-col min-w-0 bg-surface">
      <div className="flex-1 min-h-0 scrollbar-gutter-stable overflow-y-auto overflow-x-hidden">
        <header 
          className="sticky top-0 z-20 px-6 py-4 border-b border-border-subtle 
                     bg-surface/75 backdrop-blur-xl transition-colors duration-200"
          style={{ height: 'var(--header-height)' }}
        >
          <h1 className="text-2xl font-semibold text-text-primary truncate leading-tight">
            {category.title}
          </h1>
          <p className="text-sm text-text-secondary mt-1 max-w-2xl line-clamp-1">
            {category.description}
          </p>
        </header>

        {/* Основной контент */}
        <div className="p-6">
          <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {category.component}

            <div className="h-8" />
          </div>
        </div>
      </div>
    </main>
  );
};