import { Link } from "@tanstack/react-router";

export function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
      <div className="w-24 h-24 rounded-full bg-industrial-card flex items-center justify-center mb-6">
        <svg className="w-12 h-12 text-industrial-textMuted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      
      <h1 className="text-4xl font-bold text-white mb-3">404</h1>
      <h2 className="text-xl text-industrial-text mb-2">页面未找到</h2>
      <p className="text-industrial-textMuted mb-8 max-w-md">
        您访问的页面不存在或已被移动。请检查URL是否正确，或返回首页继续浏览。
      </p>
      
      <div className="flex items-center gap-4">
        <Link
          to="/"
          className="px-6 py-3 bg-industrial-accent text-white rounded-lg hover:bg-industrial-accent/90 transition-colors font-medium"
        >
          返回首页
        </Link>
        <Link
          to="/dashboard"
          className="px-6 py-3 bg-industrial-card text-white border border-industrial-border rounded-lg hover:bg-industrial-cardHover transition-colors font-medium"
        >
          统计看板
        </Link>
      </div>
    </div>
  );
}
