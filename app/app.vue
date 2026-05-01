<template>
  <div class="app-container">
    <header class="app-header">
      <div class="container">
        <div class="header-content">
          <h1 class="app-title">♻️ 废品回收站过磅结算系统</h1>
          <nav class="nav-menu">
            <NuxtLink to="/" class="nav-item" exact-active-class="nav-active">
              首页
            </NuxtLink>
            <NuxtLink to="/price-config" class="nav-item" exact-active-class="nav-active">
              价格配置
            </NuxtLink>
            <NuxtLink to="/weighing" class="nav-item" exact-active-class="nav-active">
              过磅结算
            </NuxtLink>
          </nav>
        </div>
      </div>
    </header>
    <main class="app-main">
      <NuxtPage />
    </main>
    <footer class="app-footer">
      <div class="container">
        <p>© 2026 废品回收站过磅结算系统 | 实时价格 · 透明结算 · 高效管理</p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 16px 0;
  box-shadow: var(--shadow-md);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.app-title {
  font-size: 20px;
  font-weight: 700;
  margin: 0;
}

.nav-menu {
  display: flex;
  gap: 8px;
}

.nav-item {
  color: rgba(255, 255, 255, 0.9);
  text-decoration: none;
  padding: 8px 16px;
  border-radius: var(--radius-sm);
  transition: all 0.2s ease;
  font-weight: 500;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.1);
  color: white;
}

.nav-active {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.app-main {
  flex: 1;
  padding: 24px 0;
}

.app-footer {
  background: var(--bg-white);
  border-top: 1px solid var(--border-color);
  padding: 16px 0;
  color: var(--text-secondary);
  font-size: 14px;
  text-align: center;
}
</style>
