<script lang="ts">
	import type { GearStatus, RentalStatus, RepairStatus, DamageSeverity } from '@prisma/client';
	
	export let status: GearStatus | RentalStatus | RepairStatus | DamageSeverity;
	export let size: 'sm' | 'md' = 'sm';
	
	const statusConfig = {
		// GearStatus
		AVAILABLE: { label: '可用', class: 'bg-green-100 text-green-800' },
		RENTED: { label: '已出租', class: 'bg-blue-100 text-blue-800' },
		IN_REPAIR: { label: '维修中', class: 'bg-yellow-100 text-yellow-800' },
		LOST: { label: '丢失', class: 'bg-red-100 text-red-800' },
		
		// RentalStatus
		PENDING: { label: '待确认', class: 'bg-yellow-100 text-yellow-800' },
		CONFIRMED: { label: '已确认', class: 'bg-blue-100 text-blue-800' },
		ACTIVE: { label: '进行中', class: 'bg-green-100 text-green-800' },
		RETURNED: { label: '已归还', class: 'bg-gray-100 text-gray-800' },
		CANCELLED: { label: '已取消', class: 'bg-red-100 text-red-800' },
		
		// RepairStatus
		IN_PROGRESS: { label: '维修中', class: 'bg-yellow-100 text-yellow-800' },
		COMPLETED: { label: '已完成', class: 'bg-green-100 text-green-800' },
		DECLINED: { label: '已拒绝', class: 'bg-gray-100 text-gray-800' },
		
		// DamageSeverity
		MINOR: { label: '轻微', class: 'bg-green-100 text-green-800' },
		MODERATE: { label: '中等', class: 'bg-yellow-100 text-yellow-800' },
		SEVERE: { label: '严重', class: 'bg-orange-100 text-orange-800' },
		CRITICAL: { label: '报废', class: 'bg-red-100 text-red-800' }
	};
	
	const sizeClasses = {
		sm: 'text-xs px-2 py-0.5',
		md: 'text-sm px-3 py-1'
	};
</script>

<span class="inline-flex items-center font-medium rounded-full {statusConfig[status]?.class || 'bg-gray-100 text-gray-800'} {sizeClasses[size]}">
	{statusConfig[status]?.label || status}
</span>
