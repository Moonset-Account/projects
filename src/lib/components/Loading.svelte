<div class="loading-container">
	<div class="spinner"></div>
	<p class="loading-text">{message}</p>
</div>

<style>
	.loading-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 3rem;
		min-height: 200px;
	}

	.spinner {
		width: 60px;
		height: 60px;
		border: 4px solid #e5e7eb;
		border-top-color: #059669;
		border-radius: 50%;
		animation: spin 1s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.loading-text {
		margin-top: 1rem;
		font-size: 1.125rem;
		color: #6b7280;
	}
</style>

<script lang="ts">
	export let message: string = '加载中...';
</script>
