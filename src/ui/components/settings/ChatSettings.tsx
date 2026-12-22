import React, { useState, useEffect } from 'react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { ExternalLinkButton } from '../ExternalLinkButton';
import { Card } from '../Card';
import { Tabs } from '../Tabs';
import { ChatWidgetConfig, ChatSource } from '../../../shared/types';
import { WIDGET_URLS } from '../../../shared/widgetUrls';
import { THEME_PRESETS, ThemePreset } from '../../../shared/themes';
import { CATEGORIES } from '../../config/categories';
import { Copy, Lightbulb, CircleLetterY, CircleLetterT, CircleLetterV } from 'lucide-react';


export const ChatSettings: React.FC = () => {
  const { settings, updateSettings } = useDashboardStore();
  const chatSettings = settings.chat as ChatWidgetConfig;
  const [activeTab, setActiveTab] = useState('connection');

  // Статусы и состояния
  const [chatStatus, setChatStatus] = useState<{
    isConnected: boolean;
    channel: string | null;
    isAuthorized: boolean;
  }>({ isConnected: false, channel: null, isAuthorized: false });

  const currentChannel = chatSettings.sources?.twitch?.[0]?.channel || "";
  
  // Локальные состояния для текстовых полей (controlled inputs)
  const [stopWordsRaw, setStopWordsRaw] = useState(chatSettings.filters.stopWords.join(', '));
  const [ignoredUsersRaw, setIgnoredUsersRaw] = useState(chatSettings.filters.ignoredUsers.join(', '));

  // Опрос статуса чата
  useEffect(() => {
    const fetchStatus = async () => {
      if (window.electronAPI?.twitch) {
        const status = await window.electronAPI.twitch.getChatStatus();
        setChatStatus(status);
      }
    };
    
    fetchStatus();
    const interval = setInterval(fetchStatus, 2000);
    return () => clearInterval(interval);
  }, [currentChannel]);

  // Синхронизация локальных полей при изменении настроек извне
  useEffect(() => {
    setStopWordsRaw(chatSettings.filters.stopWords.join(', '));
    setIgnoredUsersRaw(chatSettings.filters.ignoredUsers.join(', '));
  }, [chatSettings.filters.stopWords, chatSettings.filters.ignoredUsers]);

  // Хендлеры
  const handleSourceUpdate = (sourceIndex: number, field: keyof ChatSource, value: string | boolean) => {
    const updatedSources = [...(chatSettings.sources?.twitch || [])];
    updatedSources[sourceIndex] = { ...updatedSources[sourceIndex], [field]: value };
    updateSettings('chat', { sources: { ...chatSettings.sources, twitch: updatedSources } });
  };

  const handleAppearanceUpdate = (field: keyof ChatWidgetConfig['appearance'], value: any) => {
    updateSettings('chat', { appearance: { ...chatSettings.appearance, [field]: value } });
  };

  const handleFiltersUpdate = (field: keyof ChatWidgetConfig['filters'], value: any) => {
    updateSettings('chat', { filters: { ...chatSettings.filters, [field]: value } });
  };

  const handleArrayInputBlur = (field: 'stopWords' | 'ignoredUsers', rawValue: string) => {
    const array = rawValue.split(',').map(item => item.trim()).filter(Boolean);
    handleFiltersUpdate(field, array);
  };

  const handleTwitchAuth = async () => {
    try {
      const result = await window.electronAPI?.twitch?.auth();
      if (!result?.success) console.error('❌ Auth failed:', result?.error);
    } catch (error) { console.error('Auth error:', error); }
  };

  const handleTwitchLogout = async () => {
    if (!confirm('Отключить Twitch API? Это остановит работу наград и лотерей.')) return;
    try {
      const result = await window.electronAPI?.twitch?.logout();
      if (!result?.success) alert(`Ошибка отключения: ${result?.error}`);
    } catch (e) { console.error('Logout error:', e); }
  };

  const twitchApiStatus = settings.twitch;
  const isConnected = !!twitchApiStatus?.token && !!twitchApiStatus?.broadcasterName;
  const connectedUserName = twitchApiStatus?.broadcasterName || '';

  // --- Контент вкладок ---

  const ConnectionTab = () => (
    <div className="space-y-6">
      {/* Быстрый старт */}
      <Card title="Быстрый старт" description="Добавьте источник «Браузер» в OBS и вставьте ссылку ниже.">
        <div className="flex flex-wrap gap-3 pt-2">
          <ExternalLinkButton
            url={WIDGET_URLS?.chat || 'http://127.0.0.1:3000/widgets/chat/index.html'}
            label="Скопировать ссылку на виджет"
            icon={<Copy />}
            action="copy"
            variant="secondary"
          />
        </div>
      </Card>

      {/* Настройка источников Twitch */}
      {(Array.isArray(chatSettings.sources?.twitch) ? chatSettings.sources.twitch : []).map((source, index) => (
        <Card key={source.id} title={`Twitch канал #${index + 1}`}>
          {/* Индикатор статуса */}
          <div className="flex items-center gap-2 mb-4 p-3 bg-surface-hover rounded-lg border border-border-subtle">
            <span 
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                chatStatus.isConnected ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 
                source.channel.trim() ? 'bg-yellow-500 animate-pulse' : 'bg-text-muted'
              }`} 
            />
            <span className="text-sm text-text-secondary truncate">
              {chatStatus.isConnected 
                ? `Подключено к ${chatStatus.channel}${chatStatus.isAuthorized ? ' (авторизован)' : ''}`
                : source.channel.trim() ? 'Попытка подключения...' : 'Канал не указан'}
            </span>
          </div>
          
          {/* Поле канала или статус API */}
          <div className="mb-4">
            {isConnected ? (
              <div className="p-3 bg-accent-subtle/20 border border-accent/20 rounded-lg">
                <div className="flex items-start gap-3">
                  <span className="text-accent mt-0.5">🔐</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-text-primary font-medium text-sm truncate">
                      Канал: <span className="text-accent">{source.channel}</span>
                    </p>
                    <p className="text-xs text-text-secondary mt-0.5">
                      Привязан к аккаунту <span className="text-accent">{connectedUserName}</span>
                    </p>
                  </div>
                </div>
                <p className="text-xs text-text-muted mt-3">
                  Отключите API, чтобы вручную указать другой канал для анонимного чтения.
                </p>
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">Название канала</label>
                <input
                  type="text"
                  value={source.channel}
                  onChange={(e) => handleSourceUpdate(index, 'channel', e.target.value)}
                  placeholder="например: soapheart"
                  className="w-full bg-surface-hover text-text-primary rounded-lg px-3 py-2.5 border border-border-strong focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all placeholder:text-text-muted"
                />
                <p className="text-xs text-text-muted mt-2">
                  👤 Чат работает в анонимном режиме. Подключите API для наград и лотерей.
                </p>
              </div>
            )}
          </div>

          {/* Блок Twitch API */}
          <div className="pt-4 border-t border-border-subtle">
            <label className="block text-sm font-medium text-text-secondary mb-3">Twitch API (награды, лотереи)</label>

            {isConnected ? (
              <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                <div className="min-w-0 mr-4">
                  <p className="text-green-400 text-sm font-medium truncate">
                    ✅ Подключено: <span className="font-bold">{connectedUserName}</span>
                  </p>
                  <p className="text-green-400/60 text-xs mt-0.5">Управление наградами и лотереями активно</p>
                </div>
                <button onClick={handleTwitchLogout} className="shrink-0 px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-red-400 text-xs rounded-md transition-colors border border-red-500/20">
                  Отключить
                </button>
              </div>
            ) : (
              <button 
                onClick={handleTwitchAuth}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-accent hover:bg-accent-hover text-white rounded-lg transition-colors font-medium"
              >
                <span>🔐</span> Подключить Twitch API
              </button>
            )}

            {/* Предупреждение о несоответствии каналов */}
            {isConnected && source.channel && source.channel.toLowerCase() !== connectedUserName.toLowerCase() && (
              <div className="mt-3 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                <p className="text-yellow-400 text-xs flex items-start gap-2">
                  <span className="shrink-0 mt-0.5">⚠️</span>
                  <span>
                    Вы авторизованы как <b>{connectedUserName}</b>, но читаете канал <b>{source.channel}</b>. 
                    Управление наградами и лотереями работает <b>только</b> для вашего подключенного канала.
                  </span>
                </p>
              </div>
            )}
          </div>
        </Card>
      ))}

      {/* Заглушка добавления канала */}
      <button disabled className="w-full bg-surface-raised/50 text-text-muted rounded-xl p-4 border-2 border-dashed border-border-subtle cursor-not-allowed flex items-center justify-center gap-2 transition-all">
        <span className="text-lg">+</span> Добавить канал Twitch
      </button>

      {/* Выбор платформы */}
      <Card title="Добавить платформу">
        <div className="flex gap-3 flex-wrap">
          <button disabled className="flex items-center gap-2 px-4 py-2.5 bg-accent-subtle/30 text-accent border border-accent/20 rounded-lg cursor-not-allowed opacity-70">
            <CircleLetterT /> Twitch (Активно)
          </button>
          <button disabled className="flex items-center gap-2 px-4 py-2.5 bg-surface-hover text-text-muted border border-border-subtle rounded-lg cursor-not-allowed">
            <CircleLetterY /> YouTube
          </button>
          <button disabled className="flex items-center gap-2 px-4 py-2.5 bg-surface-hover text-text-muted border border-border-subtle rounded-lg cursor-not-allowed">
            <CircleLetterV /> VK Play
          </button>
        </div>
      </Card>
    </div>
  );

  const AppearanceTab = () => (
    <div className="space-y-6">
      <Card title="Оформление чата">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Тема оформления</label>
            <select
              value={chatSettings.appearance.theme}
              onChange={(e) => handleAppearanceUpdate('theme', e.target.value)}
              className="w-full bg-surface-hover text-text-primary rounded-lg px-3 py-2.5 border border-border-strong focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
            >
              {Object.values(THEME_PRESETS).map((preset: ThemePreset) => (
                <option key={preset.id} value={preset.id}>{preset.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Анимация появления сообщений</label>
            <select
              value={chatSettings.appearance.animation || 'slide-up'}
              onChange={(e) => handleAppearanceUpdate('animation', e.target.value)}
              className="w-full bg-surface-hover text-text-primary rounded-lg px-3 py-2.5 border border-border-strong focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
            >
              <option value="none">Нет (мгновенно)</option>
              <option value="fade">Плавное появление (Fade)</option>
              <option value="slide-up">Выезд снизу (Slide Up)</option>
              <option value="slide-right">Выезд слева (Slide Right)</option>
              <option value="pop">Появление с увеличением (Pop)</option>
              <option value="flip">3D-переворот (Flip) ⚠️</option>
            </select>
            <p className="text-xs text-text-muted mt-2">
              3D-эффект может снизить производительность на слабых машинах или при прозрачном фоне в OBS.
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-text-secondary">Прозрачность фона</label>
              <span className="text-sm font-mono text-accent">{chatSettings.appearance.bgTransparency}%</span>
            </div>
            <input
              type="range" min="0" max="100"
              value={chatSettings.appearance.bgTransparency}
              onChange={(e) => handleAppearanceUpdate('bgTransparency', Number(e.target.value))}
              className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-accent"
            />
            <p className="text-xs text-text-muted mt-2">0% — полностью прозрачный, 100% — сплошной фон</p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-text-secondary">Размер шрифта</label>
              <span className="text-sm font-mono text-accent">{chatSettings.appearance.font?.size || 16}px</span>
            </div>
            <input
              type="range" min="12" max="36"
              value={chatSettings.appearance.font?.size || 16}
              onChange={(e) => handleAppearanceUpdate('font', { ...chatSettings.appearance.font, size: Number(e.target.value) })}
              className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-accent"
            />
          </div>

          <div className="pt-2 space-y-3 border-t border-border-subtle">
            {[
              { id: 'colorizeNicknames', label: 'Раскрашивать никнеймы в цвета Twitch' },
              { id: 'showBadges', label: 'Показывать значки ролей (Moderator, Subscriber, VIP)' },
              { id: 'showTimestamps', label: 'Показывать время сообщения' }
            ].map(({ id, label }) => (
              <label key={id} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox" id={id}
                  checked={chatSettings.appearance[id as keyof typeof chatSettings.appearance]}
                  onChange={(e) => handleAppearanceUpdate(id as keyof typeof chatSettings.appearance, e.target.checked)}
                  className="w-5 h-5 rounded border-border-strong text-accent focus:ring-accent-subtle bg-transparent cursor-pointer"
                />
                <span className="text-text-primary group-hover:text-text-secondary transition-colors select-none">{label}</span>
              </label>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );

  const FiltersTab = () => (
    <div className="space-y-6">
      <Card title="Фильтры сообщений">
        <div className="space-y-4">
          {[
            { id: 'hideBotMessages', label: 'Скрывать сообщения от известных ботов (Nightbot, StreamElements)' },
            { id: 'hideCommands', label: 'Скрывать команды (начинаются с !)', hint: <code className="bg-surface-hover px-1.5 py-0.5 rounded text-accent text-xs">!</code> },
            { id: 'hideBannedUsers', label: 'Скрывать сообщения забаненных/таймаутнутых пользователей' }
          ].map(({ id, label, hint }) => (
            <label key={id} className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox" id={id}
                checked={chatSettings.filters[id as keyof typeof chatSettings.filters]}
                onChange={(e) => handleFiltersUpdate(id as keyof typeof chatSettings.filters, e.target.checked)}
                className="w-5 h-5 mt-0.5 rounded border-border-strong text-accent focus:ring-accent-subtle bg-transparent cursor-pointer shrink-0"
              />
              <div>
                <span className="text-text-primary group-hover:text-text-secondary transition-colors select-none block">
                  {label} {hint}
                </span>
              </div>
            </label>
          ))}
        </div>
      </Card>

      <Card title="Стоп-слова">
        <textarea
          value={stopWordsRaw}
          onChange={(e) => setStopWordsRaw(e.target.value)}
          onBlur={(e) => handleArrayInputBlur('stopWords', e.target.value)}
          placeholder="через запятую: спам, реклама, ссылка"
          className="w-full bg-surface-hover text-text-primary rounded-lg px-3 py-2.5 border border-border-strong focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all placeholder:text-text-muted min-h-[80px] resize-y font-golos"
        />
        <p className="text-xs text-text-muted mt-2">Сохраняется автоматически при потере фокуса (клик вне поля).</p>
      </Card>

      <Card title="Черный список пользователей">
        <textarea
          value={ignoredUsersRaw}
          onChange={(e) => setIgnoredUsersRaw(e.target.value)}
          onBlur={(e) => handleArrayInputBlur('ignoredUsers', e.target.value)}
          placeholder="через запятую: user1, user2, spammer"
          className="w-full bg-surface-hover text-text-primary rounded-lg px-3 py-2.5 border border-border-strong focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all placeholder:text-text-muted min-h-[80px] resize-y font-golos"
        />
        <p className="text-xs text-text-muted mt-2">Сохраняется автоматически при потере фокуса.</p>
      </Card>

      <Card title="Лимит сообщений">
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-text-secondary">Максимум сообщений на экране</label>
          <span className="text-sm font-mono text-accent">{chatSettings.filters.maxMessages}</span>
        </div>
        <select
          value={chatSettings.filters.maxMessages}
          onChange={(e) => handleFiltersUpdate('maxMessages', Number(e.target.value))}
          className="w-full bg-surface-hover text-text-primary rounded-lg px-3 py-2.5 border border-border-strong focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
        >
          {[50, 100, 200, 500].map(val => (
            <option key={val} value={val}>{val} сообщений</option>
          ))}
        </select>
        <p className="text-xs text-text-muted mt-2">Большие значения могут снизить производительность браузера в OBS.</p>
      </Card>


      <div className="bg-accent-subtle/30 border border-accent/20 rounded-xl p-4 flex items-center gap-3">
        <Lightbulb size={32} color="#F59E0B" />
        <p className="text-sm text-text-secondary leading-relaxed">
          <strong className="text-text-primary">Совет:</strong> На активных каналах рекомендуется включать скрытие команд и ботов, 
          чтобы не засорять эфир служебными сообщениями и сэкономить ресурсы ПК.
        </p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="sticky top-0 z-10 -mx-6 px-6 pt-2 pb-4 bg-surface/90 backdrop-blur-md border-b border-border-subtle mb-6">
        <Tabs 
          tabs={CATEGORIES.chat.tabs ?? []}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </div>
      
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
        {activeTab === 'connection' && <ConnectionTab />}
        {activeTab === 'appearance' && <AppearanceTab />}
        {activeTab === 'filters' && <FiltersTab />}
      </div>

      {/* Глобальная подсказка про OBS */}
      <div className="bg-accent-subtle/30 border border-accent/20 rounded-xl p-4 flex items-center gap-3">
        <Lightbulb size={32} color="#F59E0B" />
        <p className="text-sm text-text-secondary leading-relaxed">
          <strong className="text-text-primary">Размер виджета</strong> настраивается непосредственно в OBS: 
          кликните правой кнопкой по источнику → «Трансформировать» 
          или потяните за углы в предпросмотре сцены.
        </p>
      </div>
    </div>
  );
};