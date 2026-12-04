import React from 'react';
import { ExternalLinkButton } from '../ExternalLinkButton';
import { Card } from '../Card';
import {GamepadDirectional} from 'lucide-react';

const APP_VERSION = import.meta.env?.PACKAGE_VERSION || '0.0.1';

export const About: React.FC = () => {
  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Шапка с версией */}
      <div className="text-center py-8">
        <div className="flex items-center justify-center gap-2 text-4xl font-bold text-text-primary mb-2 tracking-tight">
            <GamepadDirectional className='rotate-15' size={32} /> 
            <h1>Streamer Tools</h1>
        </div>
        <p className="text-text-secondary">
          Версия <span className="font-mono text-accent bg-accent-subtle/30 px-2 py-0.5 rounded-md text-sm">{APP_VERSION}</span>
        </p>
      </div>

      {/* Описание */}
      <Card>
        <p className="text-text-primary leading-relaxed">
          <strong>Streamer Tools</strong> — это локальный набор виджетов для стримеров, 
          позволяющий отображать информацию о музыке, чате, аукционах и других событиях прямо в OBS.
        </p>
        <p className="text-text-secondary mt-3 leading-relaxed">
          Приложение работает полностью на вашем компьютере и не передаёт данные 
          на внешние серверы (кроме прямых запросов к официальным API сервисов).
        </p>
      </Card>

      {/* Полезные ссылки */}
      <Card title="Полезные ссылки">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <ExternalLinkButton
            url="https://github.com/Soapheart/streamer-tools"
            label="GitHub репозиторий"
            icon={<span>💻</span>}
            variant="secondary"
            size="sm"
            className="justify-start"
          />
          <ExternalLinkButton
            url="https://github.com/Soapheart/streamer-tools/wiki"
            label="Документация (Wiki)"
            icon={<span>📚</span>}
            variant="secondary"
            size="sm"
            className="justify-start"
          />
          <ExternalLinkButton
            url="https://github.com/Soapheart/streamer-tools/issues"
            label="Сообщить об ошибке"
            icon={<span>🐛</span>}
            variant="secondary"
            size="sm"
            className="justify-start"
          />
          <ExternalLinkButton
            url="https://discord.gg/your-invite"
            label="Наш Discord"
            icon={<span>💬</span>}
            variant="secondary"
            size="sm"
            className="justify-start"
          />
        </div>
      </Card>

      {/* Футер с лицензией */}
      <div className="text-center pt-4 border-t border-border-subtle">
        <p className="text-xs text-text-muted">
          © {new Date().getFullYear()} Streamer Tools. Распространяется под лицензией MIT.
        </p>
      </div>
    </div>
  );
};