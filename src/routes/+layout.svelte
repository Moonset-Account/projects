<script lang="ts">
	import { page } from '$app/stores';
</script>

<div class="app">
	<nav class="nav">
		<div class="nav__brand">
			<h1>🎸 乐队排练室管理系统</h1>
		</div>
		<ul class="nav__menu">
			<li class="nav__item">
				<a href="/" class="nav__link" class:active={$page.url.pathname === '/'}>
					📅 预约管理
				</a>
			</li>
			<li class="nav__item">
				<a href="/equipment" class="nav__link" class:active={$page.url.pathname === '/equipment'}>
					🎛️ 设备管理
				</a>
			</li>
		</ul>
	</nav>

	<main class="main">
		<slot />
	</main>
</div>

<style>
	.app {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
	}

	.nav {
		background: rgba(255, 255, 255, 0.95);
		backdrop-filter: blur(10px);
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
		padding: 0 2rem;
		position: sticky;
		top: 0;
		z-index: 100;
	}

	.nav__brand h1 {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 700;
		color: #667eea;
	}

	.nav__menu {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		gap: 0.5rem;
	}

	.nav__link {
		display: inline-block;
		padding: 1rem 1.5rem;
		text-decoration: none;
		color: #6b7280;
		font-weight: 500;
		border-radius: 0.5rem 0.5rem 0 0;
		transition: all 0.2s ease;
	}

	.nav__link:hover {
		color: #667eea;
		background: rgba(102, 126, 234, 0.1);
	}

	.nav__link.active {
		color: #667eea;
		background: white;
		font-weight: 600;
	}

	.main {
		flex: 1;
		padding: 2rem;
	}
</style>
