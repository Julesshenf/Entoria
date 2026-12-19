import { ScreenId } from '../data/insects';
import { Icon } from './Icon';

interface BottomNavProps {
  current: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

export function BottomNav({ current, onNavigate }: BottomNavProps) {
  const items: Array<{ id: ScreenId; label: string; icon: string; isCamera?: boolean }> = [
    { id: 'atlas', label: '图鉴', icon: 'menu_book' },
    { id: 'home', label: '主页', icon: 'home' },
    { id: 'camera', label: '拍照', icon: 'photo_camera', isCamera: true },
    { id: 'profile', label: '成就', icon: 'military_tech' },
  ];

  return (
    <nav
      aria-label="主导航"
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[420px] z-30 bg-light-surface-container-lowest/95 backdrop-blur-sm border-t border-light-outline-variant px-gutter-md pt-gutter-sm pb-safe grid grid-cols-4 items-center"
    >
      {items.map((item) => {
        const isActive = current === item.id;
        const colorClass = item.isCamera
          ? 'text-light-secondary hover:opacity-85'
          : isActive
            ? 'text-light-primary'
            : 'text-light-on-surface-variant hover:text-light-on-surface';

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-150 cursor-pointer ${colorClass}`}
          >
            <Icon name={item.icon} size={22} filled={isActive || item.isCamera} />
            <span className="font-headline text-label-sm whitespace-nowrap">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
