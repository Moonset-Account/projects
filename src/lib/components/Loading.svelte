<script lang="ts">
	export let message: string = '加载中...';
</script>

<div class="loading-container">
	<div class="loading-spinner"></div>
	<p class="loading-text">{message}</p>
</div>

<style>
	.loading-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 48px;
		gap: 16px;
	}

	.loading-text {
		color: #94a3b8;
		font-size: 14px;
		margin: 0;
	}
</style>
