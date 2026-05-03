import { A, useLocation } from "@solidjs/router";

export function Navbar() {
  const location = useLocation();

  return (
    <nav class="nav">
      <div class="container nav-container">
        <div class="nav-brand">
          <span>💆‍♀️</span>
          <span>美容院会员管理系统</span>
        </div>
        <div class="nav-links">
          <A href="/members" class={`nav-link ${location.pathname.startsWith("/members") ? "active" : ""}`}>
            <span>👤</span>
            <span>会员档案</span>
          </A>
          <A href="/dashboard" class={`nav-link ${location.pathname === "/dashboard" ? "active" : ""}`}>
            <span>📊</span>
            <span>复购看板</span>
          </A>
        </div>
      </div>
    </nav>
  );
}
