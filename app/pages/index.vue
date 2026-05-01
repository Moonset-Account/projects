<template>
  <div class="container">
    <div class="welcome-section">
      <h2 class="welcome-title">欢迎使用废品回收站过磅结算系统</h2>
      <p class="welcome-subtitle">实时价格公示 · 透明过磅结算 · 高效门店管理</p>
    </div>
    
    <div class="dashboard-cards">
      <NuxtLink to="/price-config" class="dashboard-card">
        <div class="card-icon">💰</div>
        <h3 class="card-title">当日价格配置</h3>
        <p class="card-description">配置各类废料当日单价、阶梯返利规则，支持批量调整和价格生效时间设置</p>
        <span class="card-link">进入配置 →</span>
      </NuxtLink>
      
      <NuxtLink to="/weighing" class="dashboard-card">
        <div class="card-icon">⚖️</div>
        <h3 class="card-title">过磅结算管理</h3>
        <p class="card-description">实时重量同步、自动计算结算金额、打印预览结算单、查询历史记录</p>
        <span class="card-link">进入结算 →</span>
      </NuxtLink>
    </div>
    
    <div class="card">
      <div class="card-header">
        <span>📊 系统功能介绍</span>
      </div>
      <div class="card-body">
        <div class="features-grid">
          <div class="feature-item">
            <div class="feature-icon">📈</div>
            <h4>价格动态管理</h4>
            <p>支持每日价格更新、阶梯返利配置，灵活应对市场波动</p>
          </div>
          <div class="feature-item">
            <div class="feature-icon">⚡</div>
            <h4>快速过磅结算</h4>
            <p>实时重量显示、自动计算金额、一键生成结算单</p>
          </div>
          <div class="feature-item">
            <div class="feature-icon">📋</div>
            <h4>历史记录查询</h4>
            <p>完整的过磅记录和结算历史，支持多条件筛选</p>
          </div>
          <div class="feature-item">
            <div class="feature-icon">🖨️</div>
            <h4>结算单打印</h4>
            <p>专业的结算单模板，支持打印预览和导出</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.welcome-section {
  text-align: center;
  margin-bottom: 32px;
}

.welcome-title {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.welcome-subtitle {
  font-size: 16px;
  color: var(--text-secondary);
}

.dashboard-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
}

.dashboard-card {
  display: block;
  background: var(--bg-white);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
  padding: 24px;
  text-decoration: none;
  transition: all 0.2s ease;
}

.dashboard-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-4px);
  border-color: var(--primary-color);
}

.card-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.card-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.card-description {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 16px;
}

.card-link {
  font-size: 14px;
  font-weight: 500;
  color: var(--primary-color);
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 24px;
}

.feature-item {
  text-align: center;
}

.feature-icon {
  font-size: 36px;
  margin-bottom: 12px;
}

.feature-item h4 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.feature-item p {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.5;
}
</style>
