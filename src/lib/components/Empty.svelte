<script lang="ts">
	export let message: string = '暂无数据';
	export let icon: string = '📭';
</script>

<div class="empty">
	<div class="icon">{icon}</div>
	<p>{message}</p>
</div>

<style>
	.empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 4rem 2rem;
		color: #999;
	}

	.icon {
		font-size: 3rem;
		opacity: 0.6;
	}

	.empty p {
		margin-top: 1rem;
		font-size: 0.95rem;
	}
</style>
