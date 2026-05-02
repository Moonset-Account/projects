<script lang="ts">
	import { page } from '$app/stores';
	
	$: currentPage = $page.url.pathname;
</script>

<nav class="navbar">
	<div class="navbar-brand">
		<span class="brand-icon">📚</span>
		<span class="brand-name">二手书店管理系统</span>
	</div>
	<div class="navbar-links">
		<a href="/" class={currentPage === '/' ? 'active' : ''}>
			<span>📖</span>
			<span>书籍入库</span>
		</a>
		<a href="/borrows" class={currentPage === '/borrows' ? 'active' : ''}>
			<span>📋</span>
			<span>借阅管理</span>
		</a>
	</div>
</nav>

<main class="main-content">
	<slot />
</main>

<footer class="footer">
	<p>© 2026 二手书店库存管理与借阅系统 | SvelteKit + TypeScript + Prisma + SQLite</p>
</footer>

<style>
	:global(*) {
		margin: 0;
		padding: 0;
		box-sizing: border-box;
	}

	:global(body) {
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
		background-color: #f5f5f5;
		color: #333;
		line-height: 1.6;
	}

	.navbar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.75rem 1.5rem;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
		box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
		position: sticky;
		top: 0;
		z-index: 1000;
	}

	.navbar-brand {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.brand-icon {
		font-size: 1.75rem;
	}

	.brand-name {
		font-size: 1.25rem;
		font-weight: 700;
		letter-spacing: 0.5px;
	}

	.navbar-links {
		display: flex;
		gap: 0.5rem;
	}

	.navbar-links a {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 1rem;
		color: rgba(255, 255, 255, 0.85);
		text-decoration: none;
		border-radius: 6px;
		transition: all 0.2s ease;
		font-weight: 500;
	}

	.navbar-links a:hover {
		background-color: rgba(255, 255, 255, 0.15);
		color: white;
	}

	.navbar-links a.active {
		background-color: rgba(255, 255, 255, 0.25);
		color: white;
	}

	.main-content {
		min-height: calc(100vh - 140px);
		padding: 1.5rem;
		max-width: 1400px;
		margin: 0 auto;
	}

	.footer {
		text-align: center;
		padding: 1.5rem;
		background-color: #f8f9fa;
		border-top: 1px solid #e9ecef;
		color: #6c757d;
		font-size: 0.875rem;
	}

	@media (max-width: 768px) {
		.navbar {
			flex-direction: column;
			gap: 1rem;
			padding: 1rem;
		}

		.navbar-links {
			width: 100%;
			justify-content: center;
		}

		.navbar-links a {
			flex: 1;
			justify-content: center;
		}

		.main-content {
			padding: 1rem;
		}
	}
</style>
