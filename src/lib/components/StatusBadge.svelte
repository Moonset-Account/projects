<script lang="ts">
	import type { MembershipStatus, OrderStatus, StationStatus } from '@prisma/client';

	export let status: MembershipStatus | OrderStatus | StationStatus;

	const statusConfig: Record<string, { label: string; class: string }> = {
		// MembershipStatus
		ACTIVE: { label: '正常', class: 'bg-success-100 text-success-800' },
		EXPIRED: { label: '已过期', class: 'bg-gray-100 text-gray-800' },
		SUSPENDED: { label: '已停用', class: 'bg-danger-100 text-danger-800' },
		// OrderStatus
		PENDING: { label: '排队中', class: 'bg-warning-100 text-warning-800' },
		IN_PROGRESS: { label: '进行中', class: 'bg-primary-100 text-primary-800' },
		COMPLETED: { label: '已完成', class: 'bg-success-100 text-success-800' },
		CANCELLED: { label: '已取消', class: 'bg-gray-100 text-gray-800' },
		// StationStatus
		AVAILABLE: { label: '空闲', class: 'bg-success-100 text-success-800' },
		OCCUPIED: { label: '占用', class: 'bg-warning-100 text-warning-800' },
		MAINTENANCE: { label: '维护', class: 'bg-danger-100 text-danger-800' }
	};

	const config = statusConfig[status] || { label: status, class: 'bg-gray-100 text-gray-800' };
</script>

<span class="status-badge px-2.5 py-0.5 rounded-full text-xs font-medium {config.class}">
	{config.label}
</span>
