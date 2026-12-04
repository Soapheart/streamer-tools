import React, { useEffect, useState } from 'react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { Card } from '../Card';

function AutostartToggle() {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!window.electronAPI?.system) {
      setLoading(false);
      return;
    }

    window.electronAPI.system
      .getStartWithSystem()
      .then(setEnabled)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleChange = async (next: boolean) => {
    setEnabled(next);
    if (!window.electronAPI?.system) return;

    try {
      await window.electronAPI.system.setStartWithSystem(next);
    } catch (err) {
      console.error('Failed to update autostart:', err);
      setEnabled(!next); // Откат при ошибке
    }
  };

  return (
    <label className="flex items-center gap-3 p-4 bg-surface-raised rounded-xl border border-border-subtle cursor-pointer group hover:border-border-strong transition-colors">
      <input
        type="checkbox"
        id="autostart-toggle"
        checked={enabled}
        disabled={loading}
        onChange={(e) => handleChange(e.target.checked)}
        className="w-5 h-5 rounded border-border-strong text-accent focus:ring-accent-subtle bg-transparent cursor-pointer disabled:opacity-50 shrink-0"
      />
      <div className="flex-1 min-w-0">
        <span className="text-text-primary font-medium block select-none group-hover:text-text-secondary transition-colors">
          Запускать вместе с системой
        </span>
        <span className="text-xs text-text-muted mt-0.5 block">
          Приложение будет автоматически запускаться при включении компьютера
        </span>
      </div>
      {loading && (
        <span className="text-xs text-text-muted animate-pulse shrink-0">Загрузка...</span>
      )}
    </label>
  );
}

export const GeneralSettings: React.FC = () => {
  const { settings, updateSettings } = useDashboardStore();

  return (
    <div className="space-y-6">
      <Card title="Поведение приложения" description="Настройте автоматический запуск и поведение окна">
        <div className="space-y-3">
          <AutostartToggle />

          <label className="flex items-center gap-3 p-4 bg-surface-raised rounded-xl border border-border-subtle cursor-pointer group hover:border-border-strong transition-colors">
            <input
              type="checkbox"
              id="minimize-on-close"
              checked={settings.system?.minimizeOnClose ?? false}
              onChange={(e) =>
                updateSettings('system', { minimizeOnClose: e.target.checked })
              }
              className="w-5 h-5 rounded border-border-strong text-accent focus:ring-accent-subtle bg-transparent cursor-pointer shrink-0"
            />
            <div className="flex-1 min-w-0">
              <span className="text-text-primary font-medium block select-none group-hover:text-text-secondary transition-colors">
                Сворачивать в трей вместо закрытия
              </span>
              <span className="text-xs text-text-muted mt-0.5 block">
                При нажатии на «Закрыть» приложение продолжит работать в фоне
              </span>
            </div>
          </label>
        </div>
      </Card>

      {/* Заготовка для будущих секций */}
      {/* 
      <Card title="Обновления" description="Управление автообновлением приложения">
        ...
      </Card>
      */}
    </div>
  );
};