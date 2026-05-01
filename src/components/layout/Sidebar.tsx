import { Component } from 'solid-js';
import { A, useLocation } from '@solidjs/router';

interface NavItem {
  label: string;
  path: string;
  icon: string;
  section?: string;
}

const navItems: NavItem[] = [
  { label: '仪表盘', path: '/', icon: '📊', section: '概览' },
  { label: '水质监测', path: '/water-quality', icon: '💧', section: '监测' },
  { label: '维保计划', path: '/maintenance', icon: '🔧', section: '监测' },
  { label: '传感器管理', path: '/sensors', icon: '📡', section: '管理' },
  { label: '滤芯管理', path: '/filters', icon: '🧰', section: '管理' },
  { label: '告警中心', path: '/alerts', icon: '🚨', section: '管理' },
];

export const Sidebar: Component = () => {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const groupedNavItems = navItems.reduce((acc, item) => {
    const section = item.section || '其他';
    if (!acc[section]) {
      acc[section] = [];
    }
    acc[section].push(item);
    return acc;
  }, {} as Record<string, NavItem[]>);

  return (
    <aside class="sidebar">
      <div class="sidebar-header">
        <div class="sidebar-brand">
          <span>🏊</span>
          <span>游泳馆监测系统</span>
        </div>
      </div>
      
      <nav class="sidebar-nav">
        {Object.entries(groupedNavItems).map(([section, items]) => (
          <div class="nav-section">
            <div class="nav-section-title">{section}</div>
            {items.map((item) => (
              <A
                href={item.path}
                class="nav-item"
                classList={{ active: isActive(item.path) }}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </A>
            ))}
          </div>
        ))}
      </nav>
      
      <div style="padding: 1rem; border-top: 1px solid var(--border-color);">
        <div style="display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem; border-radius: var(--radius-md); background-color: var(--bg-secondary);">
          <div style="width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, var(--primary-color), var(--primary-hover)); display: flex; align-items: center; justify-content: center; color: white; font-weight: 600;">
            管
          </div>
          <div>
            <div style="font-size: 0.875rem; font-weight: 500;">管理员</div>
            <div style="font-size: 0.75rem; color: var(--text-muted);">系统管理员</div>
          </div>
        </div>
      </div>
    </aside>
  );
};
