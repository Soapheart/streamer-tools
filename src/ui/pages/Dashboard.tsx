import React from 'react';
import { Sidebar } from '../components/sidebar/Sidebar';
import { CategoryView } from '../components/settings/CategoryView';

export const Dashboard: React.FC = () => (
  <div className="flex h-screen w-screen overflow-hidden bg-surface text-primary font-golos text-white">
    <Sidebar />
    <CategoryView />
  </div>
);