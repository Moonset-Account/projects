<div class="app-container">
	<nav class="nav-bar">
		<div class="nav-title">
			<span class="nav-icon">🍎</span>
			<span class="nav-text">果园称重系统</span>
		</div>
		<div class="nav-links">
			<a href="/" class="nav-link" class:active={$page.url.pathname === '/'}>
				<span>称重</span>
			</a>
			<a href="/summary" class="nav-link" class:active={$page.url.pathname === '/summary'}>
				<span>汇总</span>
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
		background-color: #f9fafb;
	}

	.nav-bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.75rem 1rem;
		background-color: #059669;
		color: white;
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
		position: sticky;
		top: 0;
		z-index: 100;
	}

	.nav-title {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 1.25rem;
		font-weight: 600;
	}

	.nav-icon {
		font-size: 1.5rem;
	}

	.nav-text {
		display: none;
	}

	@media (min-width: 640px) {
		.nav-text {
			display: inline;
		}
	}

	.nav-links {
		display: flex;
		gap: 0.5rem;
	}

	.nav-link {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 1rem;
		border-radius: 0.5rem;
		color: rgba(255, 255, 255, 0.8);
		text-decoration: none;
		font-size: 1rem;
		font-weight: 500;
		transition: all 0.2s;
		touch-action: manipulation;
		-webkit-tap-highlight-color: transparent;
	}

	.nav-link:hover {
		background-color: rgba(255, 255, 255, 0.1);
		color: white;
	}

	.nav-link:active {
		transform: scale(0.95);
	}

	.nav-link.active {
		background-color: rgba(255, 255, 255, 0.2);
		color: white;
	}

	.main-content {
		flex: 1;
		padding: 1rem;
	}

	@media (min-width: 768px) {
		.main-content {
			padding: 1.5rem;
		}
	}

	:global(*) {
		box-sizing: border-box;
		margin: 0;
		padding: 0;
	}

	:global(body) {
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial,
			sans-serif;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
		overflow-x: hidden;
	}

	:global(button) {
		font-family: inherit;
	}

	:global(input) {
		font-family: inherit;
		font-size: 16px;
	}
</style>

<script lang="ts">
	import { page } from '$app/stores';
</script>
