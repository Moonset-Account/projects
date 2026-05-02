import { MetaProvider, Title } from '@solidjs/meta';
import { Router, A, useLocation } from '@solidjs/router';
import { FileRoutes } from '@solidjs/start/router';
import { Suspense, Component } from 'solid-js';
import './app.css';

const NavLink: Component<{ href: string; children: any }> = (props) => {
  const location = useLocation();
  const isActive = () => location.pathname === props.href;

  return (
    <A
      href={props.href}
      class={`px-4 py-2 rounded-lg font-medium transition-colors ${
        isActive()
          ? 'bg-blue-100 text-blue-700'
          : 'text-gray-600 hover:bg-gray-100'
      }`}
    >
      {props.children}
    </A>
  );
};

const Layout: Component<{ children: any }> = (props) => {
  return (
    <div class="min-h-screen flex flex-col">
      <header class="bg-white border-b border-gray-200 shadow-sm">
        <div class="container">
          <div class="flex items-center justify-between h-16">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h1 class="text-xl font-bold text-gray-800">自由职业工作台</h1>
            </div>
            <nav class="flex items-center gap-2">
              <NavLink href="/">工时记录</NavLink>
              <NavLink href="/invoices">发票管理</NavLink>
            </nav>
          </div>
        </div>
      </header>
      <main class="flex-1">
        <div class="container py-6">
          <Suspense fallback={
            <div class="flex items-center justify-center py-12">
              <div class="loading-spinner"></div>
            </div>
          }>
            {props.children}
          </Suspense>
        </div>
      </main>
    </div>
  );
};

export default function App() {
  return (
    <Router
      root={props => (
        <MetaProvider>
          <Title>自由职业工作台</Title>
          <Layout>{props.children}</Layout>
        </MetaProvider>
      )}
    >
      <FileRoutes />
    </Router>
  );
}
