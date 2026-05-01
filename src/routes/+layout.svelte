<script lang="ts">
	import '../app.css';
</script>

<div class="app-container">
	<nav class="sidebar">
		<div class="sidebar-header">
			<h1>🐰 实验室助手</h1>
		</div>
		<ul class="nav-links">
			<li><a href="/" data-sveltekit-preload-data="hover">体重记录</a></li>
			<li><a href="/dosage" data-sveltekit-preload-data="hover">药剂量生成</a></li>
		</ul>
	</nav>
	<main class="main-content">
		<slot />
	</main>
</div>
