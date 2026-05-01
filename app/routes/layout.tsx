import { createFileRoute, Outlet, Link, useLocation } from "@tanstack/react-router";
import { clsx } from "clsx";

export const Route = createFileRoute("/layout")({
  component: LayoutComponent,
});

const navItems = [
  { 
    path: "/", 
    label: "刀具监测", 
    icon: "gauge" 
  },
  { 
    path: "/dashboard", 
    label: "统计看板", 
    icon: "chart" 
  },
];

function LayoutComponent() {
  const location = useLocation();

  return (
    <div className="flex h-[calc(100vh-65px)]">
      <aside className="w-56 bg-industrial-card border-r border-industrial-border flex flex-col">
        <nav className="flex-1 p-4 space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || 
              (item.path === "/" && (location.pathname === "/layout" || location.pathname === ""));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={clsx(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                  isActive
                    ? "bg-industrial-accent text-white shadow-lg glow-success"
                    : "text-industrial-textMuted hover:bg-industrial-cardHover hover:text-white"
                )}
              >
                <NavIcon type={item.icon} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-industrial-border">
          <div className="industrial-card p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="status-dot bg-industrial-warning animate-blink"></span>
              <span className="text-sm font-medium text-industrial-warning">待处理预警</span>
            </div>
            <div className="text-3xl font-bold text-white">8</div>
            <div className="text-xs text-industrial-textMuted mt-1">
              3 个 critical | 2 个 high | 3 个 medium
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}

function NavIcon({ type }: { type: string }) {
  if (type === "gauge") {
    return (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    );
  }
  if (type === "chart") {
    return (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    );
  }
  return null;
}
