<script lang="ts">
	export let message: string = '加载中...';
</script>

<div class="loading-state">
	<div class="loading-spinner"></div>
	<p class="text-sm text-secondary">{message}</p>
</div>
