<script lang="ts">
	import { page } from '$app/stores';
	import '../app.css';
	import { Icon } from '@iconify/svelte';
</script>

<div class="app-container">
	<nav class="navbar">
		<div class="brand">
			<span class="brand-icon">🧗</span>
			<span class="brand-name">攀岩馆线路管理系统</span>
		</div>

		<div class="nav-links">
			<a href="/" class="nav-link" class:active={$page.url.pathname === '/'}>
				<Icon icon="mdi:wall" width="20" height="20" />
				<span>岩墙线路</span>
			</a>
			<a href="/maintenance" class="nav-link" class:active={$page.url.pathname === '/maintenance'}>
				<Icon icon="mdi:wrench" width="20" height="20" />
				<span>岩点维护</span>
			</a>
		</div>
	</nav>

	<main class="main-content">
		<slot />
	</main>
</div>

<style>
	.app-container {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.brand-icon {
		font-size: 28px;
	}

	.brand-name {
		font-size: 18px;
		font-weight: 700;
		color: #ffb703;
	}

	.nav-links {
		display: flex;
		gap: 8px;
	}

	.main-content {
		flex: 1;
		padding: 24px;
		max-width: 1400px;
		margin: 0 auto;
		width: 100%;
	}
</style>
