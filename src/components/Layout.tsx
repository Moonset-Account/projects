import { Component, JSX, createSignal, createEffect } from "solid-js";
import { A, useLocation } from "@solidjs/router";

interface NavItem {
  path: string;
  label: string;
  icon: JSX.Element;
}

const navItems: NavItem[] = [
  {
    path: "/",
    label: "学员列表",
    icon: (
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
  },
];

interface LayoutProps {
  children: JSX.Element;
  clientId?: string;
}

export const Layout: Component<LayoutProps> = (props) => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = createSignal(false);
  const [currentPath, setCurrentPath] = createSignal("");

  createEffect(() => {
    setCurrentPath(location.pathname);
  });

  const isActive = (path: string) => {
    if (path === "/") {
      return currentPath() === "/";
    }
    return currentPath().startsWith(path);
  };

  return (
    <div class="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <header class="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-40">
        <div class="flex items-center justify-between h-16 px-4">
          <div class="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen())}
              class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h1 class="text-lg font-bold text-gradient">健身工作室</h1>
          </div>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen() && (
        <div
          class="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        class={`fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 z-50 transform transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen() ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div class="flex items-center gap-3 h-16 px-6 border-b border-gray-100">
          <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h1 class="text-lg font-bold text-gray-900">健身工作室</h1>
            <p class="text-xs text-gray-500">体测数据跟踪系统</p>
          </div>
        </div>

        <nav class="p-4">
          <ul class="space-y-1">
            {navItems.map((item) => (
              <li>
                <A
                  href={item.path}
                  onClick={() => setSidebarOpen(false)}
                  class={`nav-link ${isActive(item.path) ? "nav-link-active" : ""}`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </A>
              </li>
            ))}
          </ul>

          {props.clientId && (
            <div class="mt-6 pt-6 border-t border-gray-100">
              <p class="px-4 mb-3 text-xs font-medium text-gray-400 uppercase tracking-wider">
                学员功能
              </p>
              <ul class="space-y-1">
                <li>
                  <A
                    href={`/clients/${props.clientId}/measurements`}
                    onClick={() => setSidebarOpen(false)}
                    class={`nav-link ${isActive(`/clients/${props.clientId}/measurements`) ? "nav-link-active" : ""}`}
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <span>体测数据</span>
                  </A>
                </li>
                <li>
                  <A
                    href={`/clients/${props.clientId}/progress`}
                    onClick={() => setSidebarOpen(false)}
                    class={`nav-link ${isActive(`/clients/${props.clientId}/progress`) ? "nav-link-active" : ""}`}
                  >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                    </svg>
                    <span>进度跟踪</span>
                  </A>
                </li>
              </ul>
            </div>
          )}
        </nav>

        <div class="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-100">
          <div class="flex items-center gap-3 px-4 py-3 rounded-lg bg-gray-50">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white font-medium">
              教
            </div>
            <div>
              <p class="text-sm font-medium text-gray-900">教练</p>
              <p class="text-xs text-gray-500">管理员</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main class="lg:ml-64 pt-16 lg:pt-0 min-h-screen">
        <div class="p-4 md:p-6 lg:p-8">{props.children}</div>
      </main>
    </div>
  );
};

export const PageHeader: Component<{
  title: string;
  subtitle?: string;
  actions?: JSX.Element;
}> = (props) => {
  return (
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
      <div>
        <h1 class="text-2xl md:text-3xl font-bold text-gray-900">{props.title}</h1>
        {props.subtitle && <p class="text-gray-500 mt-1">{props.subtitle}</p>}
      </div>
      {props.actions && <div class="flex items-center gap-3">{props.actions}</div>}
    </div>
  );
};
