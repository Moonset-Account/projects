import { Component, createSignal, createEffect, onCleanup } from 'solid-js';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface HeaderProps {
  title?: string;
}

export const Header: Component<HeaderProps> = (props) => {
  const [currentTime, setCurrentTime] = createSignal(new Date());

  const updateTime = () => {
    setCurrentTime(new Date());
  };

  createEffect(() => {
    const interval = setInterval(updateTime, 1000);
    onCleanup(() => clearInterval(interval));
  });

  const pageTitle = () => {
    if (props.title) return props.title;
    
    const path = location.pathname;
    switch (path) {
      case '/': return '仪表盘';
      case '/water-quality': return '水质监测';
      case '/maintenance': return '维保计划';
      case '/sensors': return '传感器管理';
      case '/filters': return '滤芯管理';
      case '/alerts': return '告警中心';
      default: return '系统页面';
    }
  };

  return (
    <header class="header">
      <div class="header-title">
        {pageTitle()}
      </div>
      
      <div class="header-actions">
        <div style="display: flex; align-items: center; gap: 1rem; padding: 0.5rem 1rem; background-color: var(--bg-secondary); border-radius: var(--radius-md);">
          <span style="font-size: 0.875rem; color: var(--text-secondary);">
            📅 {format(currentTime(), 'yyyy年MM月dd日 EEEE', { locale: zhCN })}
          </span>
          <span style="font-size: 0.875rem; color: var(--text-secondary);">
            ⏰ {format(currentTime(), 'HH:mm:ss')}
          </span>
        </div>
        
        <button class="btn btn-secondary btn-sm" title="通知">
          🔔 <span class="badge badge-danger" style="margin-left: 0.25rem;">3</span>
        </button>
        
        <button class="btn btn-secondary btn-sm" title="设置">
          ⚙️
        </button>
      </div>
    </header>
  );
};
