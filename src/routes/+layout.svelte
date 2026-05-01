<script lang="ts">
	import { page } from '$app/stores';
</script>

<nav class="navbar">
	<div class="nav-content">
		<h1 class="title">🏡 乡村民宿团餐系统</h1>
		<div class="nav-links">
			<a href="/" class:active={$page.url.pathname === '/'} class="nav-link">
				<span>📋</span>
				<span>桌台点餐</span>
			</a>
			<a href="/kitchen" class:active={$page.url.pathname === '/kitchen'} class="nav-link">
				<span>🍳</span>
				<span>后厨控制台</span>
			</a>
		</div>
	</div>
</nav>

<main class="main">
	<slot />
</main>

<style>
	.navbar {
		background: linear-gradient(135deg, #2d3748 0%, #1a202c 100%);
		color: white;
		padding: 0 2rem;
		box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
		position: sticky;
		top: 0;
		z-index: 100;
	}

	.nav-content {
		max-width: 1600px;
		margin: 0 auto;
		display: flex;
		justify-content: space-between;
		align-items: center;
		height: 60px;
	}

	.title {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 600;
		display: flex;
		align-items: center;
		gap: 0.5rem;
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
		border-radius: 0.375rem;
		color: #a0aec0;
		text-decoration: none;
		transition: all 0.2s;
		font-size: 0.875rem;
		font-weight: 500;
	}

	.nav-link:hover {
		background-color: rgba(255, 255, 255, 0.1);
		color: white;
	}

	.nav-link.active {
		background-color: rgba(79, 209, 197, 0.2);
		color: #4fd1c5;
	}

	.main {
		max-width: 1600px;
		margin: 0 auto;
		padding: 1.5rem 2rem;
		min-height: calc(100vh - 60px);
	}
</style>
