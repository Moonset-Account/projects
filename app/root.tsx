import {
  Outlet,
  ScrollRestoration,
  createRootRoute,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { NotFound } from "./components/NotFound";
import "./styles/tailwind.css";

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: () => <NotFound />,
});

function RootComponent() {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-industrial-darker">
      <header className="bg-industrial-card border-b border-industrial-border px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-industrial-accent rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">CNC 刀具寿命监测系统</h1>
                <p className="text-xs text-industrial-textMuted">Tool Life Monitor System</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <div className="digital-clock text-industrial-accent">
                {currentTime.toLocaleTimeString("zh-CN", { hour12: false })}
              </div>
              <div className="text-xs text-industrial-textMuted">
                {currentTime.toLocaleDateString("zh-CN", { 
                  year: "numeric", 
                  month: "long", 
                  day: "numeric",
                  weekday: "long"
                })}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="status-dot bg-industrial-success"></span>
              <span className="text-sm text-industrial-textMuted">系统正常</span>
            </div>
          </div>
        </div>
      </header>
      <Outlet />
      <ScrollRestoration />
    </div>
  );
}
