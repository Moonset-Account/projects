<template>
  <nav class="navbar">
    <div class="navbar-inner">
      <div class="navbar-brand">
        <div class="brand-icon">
        </div>
        <span class="brand-text">咖啡烘焙工作室</span>
      </div>
      
      <div class="navbar-nav">
        <NuxtLink to="/" class="nav-link" :class="{ active: route.path === '/' }>
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 12L12 3L21 12L12 21L3 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M9 22V12H15V22" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>烘焙批次</span>
      </NuxtLink>
      
      <NuxtLink to="/cupping" class="nav-link" :class="{ active: route.path === '/cupping' }">
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M17 8H19C20.0609 8 21.0783 8.42143 21.8284 9.17157C22.5786 9.92172 23 10.9391 23 12V13C23 14.0609 22.5786 15.0783 21.8284 15.8284C21.0783 16.5786 20.0609 17 19 17H17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="2" y="5" width="15" height="14" rx="2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="6" y1="9" x2="13" y2="9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="6" y1="12" x2="13" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="6" y1="15" x2="10" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>杯测与库存</span>
      </NuxtLink>
    </div>
    
    <div class="navbar-actions">
      <div class="user-avatar">
        <span>师</span>
      </div>
    </div>
  </div>
</nav>
</template>

<script setup lang="ts">
const route = useRoute()
</script>

<style scoped>
.navbar {
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
  position: sticky;
  top: 0;
  z-index: 50;
}

.navbar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1.5rem;
  max-width: 1400px;
  margin: 0 auto;
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.brand-icon {
  width: 2.5rem;
  height: 2.5rem;
  background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-dark) 100%);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.brand-text {
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--text-primary);
}

.navbar-nav {
  display: flex;
  gap: 0.5rem;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1rem;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  transition: all var(--transition-fast);
}

.nav-link svg {
  width: 1.25rem;
  height: 1.25rem;
}

.nav-link:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.nav-link.active {
  background: rgba(139, 92, 246, 0.15);
  color: var(--accent-primary);
}

.navbar-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-avatar {
  width: 2.25rem;
  height: 2.25rem;
  background: var(--bg-tertiary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  font-weight: 600;
  font-size: 0.875rem;
  border: 1px solid var(--border-color);
}

@media (max-width: 768px) {
  .navbar-inner {
    padding: 0.75rem 1rem;
  }
  
  .brand-text {
    display: none;
  }
  
  .nav-link span {
    display: none;
  }
}
</style>
