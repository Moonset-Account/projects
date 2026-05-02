import { Component, JSX } from "solid-js";
import { A, useLocation } from "@solidjs/router";

const NavItem: Component<{ href: string; icon: string; label: string }> = (props) => {
  const location = useLocation();
  const isActive = () => location.pathname === props.href;

  return (
    <A
      href={props.href}
      class={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors ${
        isActive()
          ? "bg-pink-100 text-pink-700 font-medium"
          : "text-gray-600 hover:bg-gray-100"
      }`}
    >
      <span class="text-xl">{props.icon}</span>
      <span class="hidden sm:inline">{props.label}</span>
    </A>
  );
};

const BottomNav: Component = () => {
  const location = useLocation();

  return (
    <nav class="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 sm:hidden z-50">
      <div class="flex justify-around py-2">
        <A
          href="/"
          class={`flex flex-col items-center gap-1 px-4 py-2 ${
            location.pathname === "/" ? "text-pink-600" : "text-gray-500"
          }`}
        >
          <span class="text-xl">👥</span>
          <span class="text-xs">顾客</span>
        </A>
        <A
          href="/reminders"
          class={`flex flex-col items-center gap-1 px-4 py-2 ${
            location.pathname === "/reminders" ? "text-pink-600" : "text-gray-500"
          }`}
        >
          <span class="text-xl">📅</span>
          <span class="text-xs">提醒</span>
        </A>
      </div>
    </nav>
  );
};

export const Layout: Component<{ children: JSX.Element }> = (props) => (
  <div class="min-h-screen bg-gray-50">
    <header class="bg-white shadow-sm sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-4 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <span class="text-3xl">💅</span>
            <div>
              <h1 class="text-xl font-bold text-gray-800">美甲店管理系统</h1>
              <p class="text-xs text-gray-500 hidden sm:block">服务记录与顾客回访</p>
            </div>
          </div>
          <nav class="hidden sm:flex items-center gap-2">
            <NavItem href="/" icon="👥" label="顾客档案" />
            <NavItem href="/reminders" icon="📅" label="回访提醒" />
          </nav>
        </div>
      </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 py-6 pb-24 sm:pb-6">
      {props.children}
    </main>

    <BottomNav />
  </div>
);
