<script lang="ts">
	import { addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, isBefore, isToday, format } from 'date-fns';
	import { zhCN } from 'date-fns/locale';
	import type { DateRange, CalendarDay } from '$lib/types';
	
	export let selectedRange: DateRange | null = null;
	export let onSelect: (range: DateRange) => void;
	export let minDate: Date = new Date();
	export let disabledDates: Set<string> = new Set();
	export let conflicts: Map<string, string[]> = new Map();
	
	let currentMonth = new Date();
	let selectingStart: Date | null = null;
	let selectingEnd: Date | null = null;
	
	$: calendarDays = generateCalendar();
	
	function generateCalendar(): CalendarDay[][] {
		const monthStart = startOfMonth(currentMonth);
		const monthEnd = endOfMonth(monthStart);
		const startDate = startOfWeek(monthStart, { locale: zhCN });
		const endDate = endOfWeek(monthEnd, { locale: zhCN });
		
		const days = eachDayOfInterval({ start: startDate, end: endDate });
		const weeks: CalendarDay[][] = [];
		let week: CalendarDay[] = [];
		
		days.forEach((date) => {
			const dateStr = format(date, 'yyyy-MM-dd');
			const isCurrentMonth = isSameMonth(date, monthStart);
			const isPast = isBefore(date, minDate) && !isToday(date);
			const isDisabled = !isCurrentMonth || isPast || disabledDates.has(dateStr);
			const hasConflict = conflicts.has(dateStr);
			
			let isSelected = false;
			let isInRange = false;
			
			if (selectedRange) {
				isSelected = isSameDay(date, selectedRange.start) || isSameDay(date, selectedRange.end);
				isInRange = date >= selectedRange.start && date <= selectedRange.end;
			} else if (selectingStart && selectingEnd) {
				isSelected = isSameDay(date, selectingStart) || isSameDay(date, selectingEnd);
				isInRange = date >= selectingStart && date <= selectingEnd;
			} else if (selectingStart) {
				isSelected = isSameDay(date, selectingStart);
			}
			
			week.push({
				date,
				isAvailable: !isDisabled && !hasConflict,
				hasConflict,
				isSelected,
				isInRange,
				isToday: isToday(date),
				isPast,
				conflicts: conflicts.get(dateStr)
			});
			
			if (week.length === 7) {
				weeks.push(week);
				week = [];
			}
		});
		
		return weeks;
	}
	
	function handleDayClick(day: CalendarDay) {
		if (!day.isAvailable) return;
		
		if (!selectingStart || (selectingStart && selectingEnd)) {
			selectingStart = day.date;
			selectingEnd = null;
		} else if (day.date >= selectingStart) {
			selectingEnd = day.date;
			const range: DateRange = {
				start: selectingStart,
				end: day.date
			};
			selectedRange = range;
			onSelect(range);
			selectingStart = null;
			selectingEnd = null;
		} else {
			selectingStart = day.date;
			selectingEnd = null;
		}
	}
	
	function prevMonth() {
		currentMonth = subMonths(currentMonth, 1);
	}
	
	function nextMonth() {
		currentMonth = addMonths(currentMonth, 1);
	}
	
	function clearSelection() {
		selectedRange = null;
		selectingStart = null;
		selectingEnd = null;
	}
</script>

<div class="calendar-component card p-4">
	<div class="calendar-header flex items-center justify-between mb-4">
		<button
			on:click={prevMonth}
			class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
			aria-label="上个月"
		>
			<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
			</svg>
		</button>
		<h3 class="text-lg font-semibold text-gray-800">
			{format(currentMonth, 'yyyy年 MM月', { locale: zhCN })}
		</h3>
		<button
			on:click={nextMonth}
			class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
			aria-label="下个月"
		>
			<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
			</svg>
		</button>
	</div>
	
	<div class="calendar-legend flex gap-4 mb-3 text-xs text-gray-600">
		<div class="flex items-center gap-1">
			<div class="w-3 h-3 rounded bg-primary"></div>
			<span>已选择</span>
		</div>
		<div class="flex items-center gap-1">
			<div class="w-3 h-3 rounded bg-red-400"></div>
			<span>冲突</span>
		</div>
		<div class="flex items-center gap-1">
			<div class="w-3 h-3 rounded bg-blue-200"></div>
			<span>范围中</span>
		</div>
	</div>
	
	<div class="calendar-weekdays grid grid-cols-7 gap-1 mb-2">
		{#each ['日', '一', '二', '三', '四', '五', '六'] as weekday}
			<div class="text-center text-xs font-medium text-gray-500 py-2">{weekday}</div>
		{/each}
	</div>
	
	<div class="calendar-weeks grid gap-1">
		{#each calendarDays as week}
			<div class="calendar-week grid grid-cols-7 gap-1">
				{#each week as day}
					<button
						on:click={() => handleDayClick(day)}
						disabled={!day.isAvailable}
						class="
							calendar-day relative aspect-square flex items-center justify-center rounded-lg text-sm
							transition-all
							{!day.isAvailable ? 'text-gray-300 cursor-not-allowed' : 'hover:bg-gray-100 cursor-pointer'}
							{day.hasConflict ? 'bg-red-100 text-red-600' : ''}
							{day.isSelected ? 'bg-primary text-white hover:bg-green-600' : ''}
							{day.isInRange && !day.isSelected ? 'bg-green-100' : ''}
							{day.isToday && !day.isSelected ? 'ring-2 ring-primary ring-opacity-50' : ''}
						"
						title={day.hasConflict ? day.conflicts?.join(', ') : ''}
					>
						{format(day.date, 'd')}
						{#if day.hasConflict}
							<span class="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-red-500"></span>
						{/if}
					</button>
				{/each}
			</div>
		{/each}
	</div>
	
	{#if selectedRange}
		<div class="selected-range mt-4 p-3 bg-green-50 rounded-lg flex items-center justify-between">
			<div class="text-sm">
				<span class="text-gray-600">租期: </span>
				<span class="font-medium text-gray-800">
					{format(selectedRange.start, 'MM-dd')} - {format(selectedRange.end, 'MM-dd')}
				</span>
				<span class="text-gray-500 ml-2">
					({format(selectedRange.end, 'yyyy')})
				</span>
			</div>
			<button
				on:click={clearSelection}
				class="text-sm text-red-500 hover:text-red-700"
			>
				清除
			</button>
		</div>
	{/if}
</div>
