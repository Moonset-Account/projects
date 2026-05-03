<script lang="ts">
	export let title: string = '暂无数据';
	export let description: string = '这里还没有任何内容';
	export let icon: string = '📭';
</script>

<div class="empty-state">
	<span class="empty-icon">{icon}</span>
	<h3 class="empty-title">{title}</h3>
	<p class="empty-description">{description}</p>
</div>

<style>
	.empty-icon {
		font-size: 48px;
		margin-bottom: 16px;
	}

	.empty-title {
		color: #e5e5e5;
		font-size: 16px;
		font-weight: 600;
		margin: 0 0 8px 0;
	}

	.empty-description {
		color: #64748b;
		font-size: 14px;
		margin: 0;
	}
</style>
