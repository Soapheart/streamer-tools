import React from 'react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { SidebarItem } from './SidebarItem';
import { CATEGORIES } from '../../config/categories';
import { ChevronLeft, GamepadDirectional } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { activeCategory, setActiveCategory, sidebarCollapsed, toggleSidebar } = useDashboardStore();

  return (
    <aside 
      className={`flex flex-col border-r border-border-subtle bg-surface-raised
        transition-[width] duration-300 ease-in-out overflow-hidden ${
        sidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className={`flex items-center h-16 px-4 ${sidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2 font-bold text-lg text-text-primary whitespace-nowrap tracking-tight">
            <GamepadDirectional className='rotate-15' /> <span>Streamer Tools</span>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-md text-text-secondary hover:bg-surface-hover hover:text-text-primary transition-colors shrink-0"
          title={sidebarCollapsed ? 'Развернуть меню' : 'Свернуть меню'}
        >
          <ChevronLeft 
            className={`w-5 h-5 transition-transform duration-300 ${sidebarCollapsed ? 'rotate-180' : ''}`} 
          />
        </button>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-x-hidden">
        {Object.values(CATEGORIES).map((cat) => (
          <SidebarItem
            key={cat.id}
            icon={cat.icon}
            label={cat.title}
            isActive={activeCategory === cat.id}
            isCollapsed={sidebarCollapsed}
            onClick={() => setActiveCategory(cat.id)}  
          />
        ))}
      </nav>
    </aside>
  );
};