<script lang="ts">
	export let message = '加载中...';
</script>

<div class="loading-container">
	<div class="spinner"></div>
	<p class="loading-message">{message}</p>
</div>

<style>
	.loading-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 3rem;
		color: #667eea;
	}

	.spinner {
		width: 50px;
		height: 50px;
		border: 4px solid #e0e0e0;
		border-top-color: #667eea;
		border-radius: 50%;
		animation: spin 1s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.loading-message {
		margin-top: 1rem;
		font-size: 1rem;
		color: #666;
	}
</style>
