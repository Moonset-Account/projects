<script lang="ts">
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
</script>

<nav class="nav">
	<div class="nav-brand">
		<span class="logo">📚</span>
		<span class="title">二手书店比价助手</span>
	</div>
	<div class="nav-links">
		<button
			class="nav-link {$page.url.pathname === '/' ? 'active' : ''}"
			onclick={() => goto('/')}
		>
			<span>🔍</span>
			<span>ISBN比价</span>
		</button>
		<button
			class="nav-link {$page.url.pathname === '/sync' ? 'active' : ''}"
			onclick={() => goto('/sync')}
		>
			<span>📊</span>
			<span>库存与调价</span>
		</button>
	</div>
</nav>

<main class="main">
	<slot />
</main>

<style>
	.nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1rem 2rem;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
		box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
	}

	.nav-brand {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.logo {
		font-size: 1.75rem;
	}

	.title {
		font-size: 1.25rem;
		font-weight: 600;
	}

	.nav-links {
		display: flex;
		gap: 0.5rem;
	}

	.nav-link {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.75rem 1.25rem;
		border: none;
		background: rgba(255, 255, 255, 0.15);
		color: white;
		border-radius: 8px;
		cursor: pointer;
		transition: all 0.2s ease;
		font-size: 0.95rem;
	}

	.nav-link:hover {
		background: rgba(255, 255, 255, 0.25);
	}

	.nav-link.active {
		background: white;
		color: #667eea;
		font-weight: 500;
	}

	.main {
		min-height: calc(100vh - 80px);
		padding: 1.5rem;
		background: #f5f7fa;
	}
</style>
