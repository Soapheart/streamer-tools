import React, { useEffect, useState } from 'react';
import { useDashboardStore } from '../../store/useDashboardStore';
import { ExternalLinkButton } from '../ExternalLinkButton';
import { Card } from '../Card';
import { Tabs } from '../Tabs';
import { MusicWidgetConfig, MusicCaptureMethod, ContentPack } from '../../../shared/types';
import { WIDGET_URLS } from '../../../shared/widgetUrls';
import { THEME_PRESETS, ThemePreset } from '../../../shared/themes';
import { CATEGORIES } from '../../config/categories';
import { Copy, Lightbulb, Puzzle, RefreshCw, TriangleExclamationPoint } from 'lucide-react';

type IntegrationKey = keyof MusicWidgetConfig['integrations'];

interface SystemInfo {
  platform: string;
  supportedMethods: string[];
}

interface ExtensionStatus {
  connected: boolean;
  lastSeen: number;
}

export const MusicSettings: React.FC = () => {
  const { settings, updateSettings } = useDashboardStore();
  const musicSettings = settings.music;

  // Состояние табов
  const [activeTab, setActiveTab] = useState('connection');

  // Системная информация и статус расширения
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [extensionStatus, setExtensionStatus] = useState<ExtensionStatus>({
    connected: false, 
    lastSeen: 0
  });

  // Анимации из контент-паков
  const [availableAnimations, setAvailableAnimations] = useState<ContentPack[]>([]);
  const [loadingAnimations, setLoadingAnimations] = useState(true);

  useEffect(() => {
    if(window.electronAPI?.getSystemInfo){
      window.electronAPI.getSystemInfo().then(setSystemInfo);
    }
  }, []);

  useEffect(() => {
    const checkExtensionStatus = async () => {
      if(window.electronAPI?.getExtensionStatus){
        const status = await window.electronAPI.getExtensionStatus();
        setExtensionStatus(status);
      }
    }
    checkExtensionStatus();
    const interval = setInterval(checkExtensionStatus, 3000);
    return () => clearInterval(interval); // 🔥 Очистка интервала при размонтировании
  }, []);

  useEffect(() => {
    const loadAnimations = async () => {
      try {
        const packs = await window.electronAPI.contentPacks.getPacks('music', 'animations');
        setAvailableAnimations(packs);
      } catch (error) {
        console.error('Failed to load animations:', error);
      } finally {
        setLoadingAnimations(false);
      }
    };
    loadAnimations();
  }, []);

  const handleIntegrationChange = (selected: IntegrationKey) => {
    updateSettings('music', {
      integrations: {
        ...musicSettings.integrations,
        [selected]: !musicSettings.integrations[selected]
      }
    });
  };

  const handleCaptureMethodChange = (method: MusicCaptureMethod) => {
    updateSettings('music', { captureMethod: method });
  };

  const showExtensionSettings = musicSettings.captureMethod === 'extension' || musicSettings.captureMethod === 'auto';
  const showSystemSettings = musicSettings.captureMethod === 'winrt' || musicSettings.captureMethod === 'mpris' || musicSettings.captureMethod === 'auto';

  // --- Контент табов ---

  const ConnectionTab = () => (
    <div className="space-y-6">
      {/* Блок действий */}
      <Card title="Быстрый старт" description="Для работы виджета установите расширение и настройте источник в OBS.">
        <div className="flex flex-wrap gap-3 pt-2">
          <ExternalLinkButton
            url="https://chromewebstore.google.com/detail/your-extension-id"
            label="Установить расширение"
            icon={<Puzzle />}
            action="open"
            variant="primary"
          />
          <ExternalLinkButton
            url={WIDGET_URLS.music}
            label="Скопировать ссылку на виджет"
            icon={<Copy />}
            action="copy"
            variant="secondary"
          />
        </div>
      </Card>

      {/* Выбор метода захвата */}
      <Card title="Источник данных">
        <select
          value={musicSettings.captureMethod}
          onChange={(e) => handleCaptureMethodChange(e.target.value as MusicCaptureMethod)}
          className="w-full bg-surface-hover text-text-primary rounded-lg px-3 py-2.5 border border-border-strong focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
        >
          <option value="auto"><RefreshCw /> Автоматически (Рекомендуется)</option>
          <option value="extension"><RefreshCw /> Только браузер (Расширение Legacy)</option>
          {systemInfo?.supportedMethods.includes('winrt') && (
            <option value="winrt"><RefreshCw /> Системный (Windows Media)</option>
          )}
          {systemInfo?.supportedMethods.includes('mpris') && (
            <option value="mpris"><RefreshCw /> Системный (Linux MPRIS)</option>
          )}
        </select>
        <p className="text-xs text-text-muted mt-2">
          {musicSettings.captureMethod === 'auto' && 'Будут использоваться все доступные источники'}
          {musicSettings.captureMethod === 'extension' && 'Данные будут получаться только из браузерного расширения'}
          {musicSettings.captureMethod === 'winrt' && 'Данные будут получаться только из системного API Windows'}
          {musicSettings.captureMethod === 'mpris' && 'Данные будут получаться только из системного API Linux'}
        </p>
      </Card>

      {/* Статус расширения */}
      {showExtensionSettings && (
        <Card title="Настройки расширения">
          <div className="flex items-center justify-between mb-4 p-3 bg-surface-hover rounded-lg border border-border-subtle">
            <span className="text-sm text-text-secondary">Статус подключения</span>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${extensionStatus.connected ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500'}`}></span>
              <span className="text-sm font-medium text-text-primary">
                {extensionStatus.connected ? 'Подключено' : 'Не подключено'}
              </span>
            </div>
          </div>
          
          {!extensionStatus.connected && (
            <div className="flex items-start gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg text-yellow-400 text-sm">
              <span><TriangleExclamationPoint color="#F59E0B" /></span>
              <span>Расширение не подключено. Установите его и откройте браузер.</span>
            </div>
          )}

          <div className="flex flex-wrap gap-4 pt-2">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={musicSettings.integrations.yandexMusic}
                onChange={() => handleIntegrationChange('yandexMusic')}
                className="w-5 h-5 rounded border-border-strong text-accent focus:ring-accent-subtle bg-transparent cursor-pointer"
              />
              <span className="text-text-primary group-hover:text-text-secondary transition-colors">Yandex Music</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={musicSettings.integrations.vkMusic}
                onChange={() => handleIntegrationChange('vkMusic')}
                className="w-5 h-5 rounded border-border-strong text-accent focus:ring-accent-subtle bg-transparent cursor-pointer"
              />
              <span className="text-text-primary group-hover:text-text-secondary transition-colors">VK Music</span>
            </label>
          </div>
        </Card>
      )}

      {/* Настройки системного захвата */}
      {showSystemSettings && (
        <Card title="Настройки системного захвата">
          <label className="flex items-start gap-3 cursor-pointer group">
            <input
              type="checkbox"
              checked={musicSettings.allowVideoContent}
              onChange={(e) => updateSettings('music', { allowVideoContent: e.target.checked })}
              className="w-5 h-5 mt-0.5 rounded border-border-strong text-accent focus:ring-accent-subtle bg-transparent cursor-pointer shrink-0"
            />
            <div>
              <span className="text-text-primary group-hover:text-text-secondary transition-colors block">
                Показывать информацию о видео-контенте
              </span>
              <span className="text-xs text-text-muted mt-1 block">
                YouTube, фильмы и другой видеоконтент. Windows часто классифицирует их как музыку 😅
              </span>
            </div>
          </label>
        </Card>
      )}
    </div>
  );

  const BehaviorTab = () => (
    <div className="space-y-6">
      <Card title="Поведение виджета">
        <div className="space-y-4">
          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              id="showCover"
              checked={musicSettings.showCover}
              onChange={(e) => updateSettings('music', { showCover: e.target.checked })}
              className="w-5 h-5 rounded border-border-strong text-accent focus:ring-accent-subtle bg-transparent cursor-pointer"
            />
            <span className="text-text-primary group-hover:text-text-secondary transition-colors">Показывать обложку альбома</span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              id="hideOnPause"
              checked={musicSettings.hideOnPause}
              onChange={(e) => updateSettings('music', { hideOnPause: e.target.checked })}
              className="w-5 h-5 rounded border-border-strong text-accent focus:ring-accent-subtle bg-transparent cursor-pointer"
            />
            <div>
              <span className="text-text-primary group-hover:text-text-secondary transition-colors block">Скрывать виджет при паузе</span>
              <span className="text-xs text-text-muted">Виджет исчезнет через 5 секунд после остановки трека</span>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              id="marqueeEnabled"
              checked={musicSettings.marqueeEnabled}
              onChange={(e) => updateSettings('music', { marqueeEnabled: e.target.checked })}
              className="w-5 h-5 rounded border-border-strong text-accent focus:ring-accent-subtle bg-transparent cursor-pointer"
            />
            <span className="text-text-primary group-hover:text-text-secondary transition-colors">Бегущая строка для длинных названий</span>
          </label>
        </div>
      </Card>

    </div>
  );

  const AppearanceTab = () => (
    <div className="space-y-6">
      <Card title="Оформление">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Цветовая тема</label>
            <select
              value={musicSettings.theme}
              onChange={(e) => updateSettings('music', { theme: e.target.value as keyof typeof THEME_PRESETS })}
              className="w-full bg-surface-hover text-text-primary rounded-lg px-3 py-2.5 border border-border-strong focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
            >
              {Object.values(THEME_PRESETS).map((preset: ThemePreset) => (
                <option key={preset.id} value={preset.id}>{preset.name}</option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-text-secondary">Прозрачность фона</label>
              <span className="text-sm font-mono text-accent">{musicSettings.bgTransparency}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={musicSettings.bgTransparency}
              onChange={(e) => updateSettings('music', { bgTransparency: Number(e.target.value) })}
              className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-accent"
            />
            <p className="text-xs text-text-muted mt-2">0% — полностью прозрачный, 100% — сплошной фон</p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-text-secondary">Размер шрифта</label>
              <span className="text-sm font-mono text-accent">{musicSettings.font.size}px</span>
            </div>
            <input
              type="range"
              min="16"
              max="36"
              value={musicSettings.font.size}
              onChange={(e) => updateSettings('music', { font: { ...musicSettings.font, size: Number(e.target.value) } })}
              className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-accent"
            />
          </div>
        </div>
      </Card>
      <Card title="Анимация смены трека">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Тип анимации</label>
            <select
              value={musicSettings.trackChangeAnimation}
              onChange={(e) => updateSettings('music', { trackChangeAnimation: e.target.value as any })}
              className="w-full bg-surface-hover text-text-primary rounded-lg px-3 py-2.5 border border-border-strong focus:ring-2 focus:ring-accent focus:border-transparent outline-none transition-all"
            >
              <option value="none">Без анимации</option>
              {availableAnimations.map(pack => (
                <optgroup key={pack.id} label={pack.name}>
                  {pack.items.map(item => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </optgroup>
              ))}
            </select>
            {loadingAnimations && <p className="text-xs text-text-muted mt-2 animate-pulse">Загрузка пакетов анимаций...</p>}
            {!loadingAnimations && availableAnimations.length === 0 && (
              <p className="text-xs text-yellow-400 mt-2"><TriangleExclamationPoint color="#F59E0B" /> Не найдено ни одного пакета анимаций</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-text-secondary">Скорость анимации</label>
              <span className="text-sm font-mono text-accent">{musicSettings.animationDuration}ms</span>
            </div>
            <input
              type="range"
              min={100}
              max={1500}
              step={50}
              value={musicSettings.animationDuration}
              onChange={(e) => updateSettings('music', { animationDuration: parseInt(e.target.value) })}
              className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-accent"
            />
            <div className="flex justify-between text-xs text-text-muted mt-2">
              <span>Быстро (100ms)</span>
              <span>Медленно (1500ms)</span>
            </div>
          </div>
        </div>
      </Card>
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

  // --- Рендер ---
  return (
    <div className="space-y-6">
      <div className="sticky top-0 z-10 -mx-6 px-6 pt-2 pb-4 bg-surface/90 backdrop-blur-md border-b border-border-subtle mb-6">
        <Tabs 
          tabs={CATEGORIES.music.tabs ?? []}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </div>
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
        {activeTab === 'connection' && <ConnectionTab />}
        {activeTab === 'behavior' && <BehaviorTab />}
        {activeTab === 'appearance' && <AppearanceTab />}
      </div>
    </div>
  );
};