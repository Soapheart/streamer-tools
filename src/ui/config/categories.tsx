import { MusicSettings } from '../components/settings/MusicSettings';
import { ChatSettings } from '../components/settings/ChatSettings';
import { About } from '../components/settings/About';
import { GeneralSettings } from '../components/settings/GeneralSettings';
import { Music, MessageSquare, Info, Settings, Podium, Construction } from 'lucide-react'; // Пример иконок

export type CategoryId = 'music' | 'chat' | 'auction' | 'general' | 'about';

export interface CategoryConfig {
  id: CategoryId;
  title: string;
  description: string;
  icon: React.ReactNode;
  component: React.ReactNode;
  // Опционально: если у раздела есть внутренние табы
  tabs?: { id: string; label: string; icon?: React.ReactNode }[];
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
}

export const CATEGORIES: Record<CategoryId, CategoryConfig> = {
  music: {
    id: 'music',
    title: 'Музыка',
    description: 'Настройки виджета текущего трека, темы и интеграций',
    icon: <Music className="w-5 h-5" />,
    component: <MusicSettings />,
    tabs: [
      {id:'connection', label: 'Подключение'},
      {id:'behavior', label: 'Поведение'},
      {id:'appearance', label: 'Внешний вид'},
    ],
    activeTab: 'connection',
    setActiveTab: (tab: string) => {
      const category = CATEGORIES['music'];
      if (category) {
        category.activeTab = tab;
      }
    },
  },
  chat: {
    id: 'chat',
    title: 'Чат',
    description: 'Источники чата, фильтры и внешний вид сообщений',
    icon: <MessageSquare className="w-5 h-5" />,
    component: <ChatSettings />,
    tabs: [
      {id:'connection', label: 'Подключение'},
      {id:'filters', label: 'Управление'},
      {id:'appearance', label: 'Внешний вид'},
    ]
  },
  auction: {
    id: 'auction',
    title: 'Аукцион',
    description: 'Настройки виджета аукциона (в разработке)',
    icon: <Podium className="w-5 h-5" />, // Заглушка
    component: <div className="flex gap-2 text-text-secondary p-8 text-center"><Construction /> <span>В разработке</span></div>,
  },
  general: {
    id: 'general',
    title: 'Общие',
    description: 'Системные настройки приложения',
    icon: <Settings className="w-5 h-5" />,
    component: <GeneralSettings />, // Вынесем StartWithSystemToggle сюда
  },
  about: {
    id: 'about',
    title: 'О приложении',
    description: 'Версия, лицензии и ссылки',
    icon: <Info className="w-5 h-5" />,
    component: <About />,
  },
};