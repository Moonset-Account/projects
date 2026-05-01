import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header className="header">
        <div className="header-content">
          <div>
            <h1 className="header-title">☕ 咖啡厅库存管理系统</h1>
            <p className="header-subtitle">保质期监控 · 报损统计 · 成本分析</p>
          </div>
          <div className="nav-tabs">
            <Link
              to="/expiry-alert"
              className={`nav-tab ${location.pathname === '/expiry-alert' ? 'active' : ''}`}
            >
              📅 临期提醒
            </Link>
            <Link
              to="/waste-dashboard"
              className={`nav-tab ${location.pathname === '/waste-dashboard' ? 'active' : ''}`}
            >
              📊 报损看板
            </Link>
          </div>
        </div>
      </header>
      <main style={{ flex: 1 }}>
        <div className="container">
          {children}
        </div>
      </main>
      <footer style={{ background: 'white', padding: '16px 20px', marginTop: 'auto', borderTop: '1px solid #e5e7eb' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>
          咖啡厅原材料保质期与报损统计系统 © 2026
        </div>
      </footer>
    </div>
  );
}
