import { Component, JSX } from 'solid-js';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

interface LayoutProps {
  children: JSX.Element;
  title?: string;
}

export const Layout: Component<LayoutProps> = (props) => {
  return (
    <div class="app-layout">
      <Sidebar />
      
      <div class="main-wrapper">
        <Header title={props.title} />
        <main class="main-content">
          {props.children}
        </main>
      </div>
    </div>
  );
};

export const PageContainer: Component<{ 
  title?: string; 
  subtitle?: string;
  actions?: JSX.Element;
  children: JSX.Element;
}> = (props) => (
  <div>
    {(props.title || props.actions) && (
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
        <div>
          {props.title && (
            <h2 style="font-size: 1.5rem; font-weight: 700; color: var(--text-primary);">
              {props.title}
            </h2>
          )}
          {props.subtitle && (
            <p style="font-size: 0.875rem; color: var(--text-secondary); margin-top: 0.25rem;">
              {props.subtitle}
            </p>
          )}
        </div>
        {props.actions && (
          <div style="display: flex; gap: 0.5rem;">
            {props.actions}
          </div>
        )}
      </div>
    )}
    {props.children}
  </div>
);
