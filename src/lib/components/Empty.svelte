<script lang="ts">
	export let message = '暂无数据';
	export let icon = '📭';
</script>

<div class="empty-container">
	<span class="empty-icon">{icon}</span>
	<p class="empty-message">{message}</p>
</div>

<style>
	.empty-container {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 3rem;
		color: #999;
	}

	.empty-icon {
		font-size: 4rem;
		margin-bottom: 1rem;
		opacity: 0.6;
	}

	.empty-message {
		font-size: 1rem;
		color: #999;
	}
</style>
