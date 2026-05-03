<script lang="ts">
	import { onMount } from 'svelte';
	import type { PageData } from './$types';
	import type { Room, Band, Booking, BookingStatus } from '@prisma/client';

	export let data: PageData;

	let loading = false;
	let error: string | null = null;
	let success: string | null = null;

	let selectedRoomId: string = '';
	let selectedBandId: string = '';
	let selectedDate: string = new Date().toISOString().split('T')[0];
	let selectedStartTime: number | null = null;
	let selectedEndTime: number | null = null;
	let isSelecting = false;
	let tempEndTime: number | null = null;

	let bookings: (Booking & { room: Room; band: Band })[] = [];
	let showBookingModal = false;

	const timeSlots = Array.from({ length: 14 }, (_, i) => i + 8);

	$: totalCost = calculateTotalCost();
	$: selectedRoom = data.rooms.find((r) => r.id === selectedRoomId);
	$: selectedBand = data.bands.find((b) => b.id === selectedBandId);
	$: hasConflict = checkForConflicts();

	function formatTime(hour: number): string {
		return `${hour.toString().padStart(2, '0')}:00`;
	}

	function calculateTotalCost(): number {
		if (!selectedRoom || selectedStartTime === null || selectedEndTime === null) return 0;
		const hours = selectedEndTime - selectedStartTime;
		if (hours <= 0) return 0;
		return parseFloat(selectedRoom.hourlyRate.toString()) * hours;
	}

	function getBookedSlots(roomId: string): Set<string> {
		const booked = new Set<string>();
		bookings
			.filter((b) => b.roomId === roomId)
			.forEach((booking) => {
				const startHour = booking.startTime.getHours();
				const endHour = booking.endTime.getHours();
				for (let h = startHour; h < endHour; h++) {
					booked.add(h.toString());
				}
			});
		return booked;
	}

	function isSlotBooked(hour: number): boolean {
		if (!selectedRoomId) return false;
		const bookedSlots = getBookedSlots(selectedRoomId);
		return bookedSlots.has(hour.toString());
	}

	function isSlotSelected(hour: number): boolean {
		if (selectedStartTime === null) return false;
		const end = tempEndTime ?? selectedEndTime ?? selectedStartTime;
		const start = Math.min(selectedStartTime, end);
		const finalEnd = Math.max(selectedStartTime, end);
		return hour >= start && hour < finalEnd;
	}

	function checkForConflicts(): boolean {
		if (!selectedRoomId || selectedStartTime === null || selectedEndTime === null) return false;
		const bookedSlots = getBookedSlots(selectedRoomId);
		for (let h = selectedStartTime; h < selectedEndTime; h++) {
			if (bookedSlots.has(h.toString())) {
				return true;
			}
		}
		return false;
	}

	function handleSlotClick(hour: number) {
		if (isSlotBooked(hour)) return;

		if (selectedStartTime === null) {
			selectedStartTime = hour;
			isSelecting = true;
		} else if (isSelecting) {
			if (hour === selectedStartTime) {
				selectedStartTime = null;
				selectedEndTime = null;
				isSelecting = false;
			} else {
				selectedEndTime = hour > selectedStartTime ? hour : selectedStartTime;
				selectedStartTime = hour < selectedStartTime ? hour : selectedStartTime;
				isSelecting = false;
				tempEndTime = null;
			}
		} else {
			selectedStartTime = hour;
			selectedEndTime = null;
			isSelecting = true;
			tempEndTime = null;
		}
	}

	function handleSlotHover(hour: number) {
		if (isSelecting && selectedStartTime !== null) {
			tempEndTime = hour;
		}
	}

	async function loadBookingsForDate() {
		loading = true;
		error = null;
		try {
			const params = new URLSearchParams();
			if (selectedDate) params.append('date', selectedDate);

			const response = await fetch(`/api/bookings?${params}`);
			const result = await response.json();

			if (result.success) {
				bookings = result.data.map((b: Booking) => ({
					...b,
					startTime: new Date(b.startTime),
					endTime: new Date(b.endTime)
				}));
			} else {
				error = result.error;
			}
		} catch (e) {
			error = '加载预约列表失败';
		} finally {
			loading = false;
		}
	}

	async function createBooking() {
		if (!selectedRoomId || !selectedBandId || selectedStartTime === null || selectedEndTime === null) {
			error = '请完整填写预约信息';
			return;
		}

		if (hasConflict) {
			error = '所选时段存在冲突，请重新选择';
			return;
		}

		loading = true;
		error = null;
		try {
			const startDate = new Date(selectedDate);
			startDate.setHours(selectedStartTime, 0, 0, 0);

			const endDate = new Date(selectedDate);
			endDate.setHours(selectedEndTime, 0, 0, 0);

			const response = await fetch('/api/bookings', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					roomId: selectedRoomId,
					bandId: selectedBandId,
					startTime: startDate.toISOString(),
					endTime: endDate.toISOString(),
					totalCost: totalCost,
					status: 'PENDING' as BookingStatus
				})
			});

			const result = await response.json();

			if (result.success) {
				success = '预约创建成功！';
				showBookingModal = false;
				selectedStartTime = null;
				selectedEndTime = null;
				await loadBookingsForDate();
				setTimeout(() => {
					success = null;
				}, 3000);
			} else {
				error = result.error;
			}
		} catch (e) {
			error = '创建预约失败';
		} finally {
			loading = false;
		}
	}

	$: selectedDate, loadBookingsForDate();

	onMount(() => {
		bookings = data.todayBookings.map((b) => ({
			...b,
			startTime: new Date(b.startTime),
			endTime: new Date(b.endTime)
		}));
	});
</script>

<div class="booking-page">
	{#if !data.success}
		<div class="error-state">
			<div class="error-icon">⚠️</div>
			<h3>加载失败</h3>
			<p>{data.error || '无法加载页面数据，请刷新页面重试'}</p>
			<button class="btn btn-primary" on:click={() => location.reload()}>刷新页面</button>
		</div>
	{:else}
		{#if success}
			<div class="alert alert-success">
				<span class="alert-icon">✅</span>
				<span>{success}</span>
			</div>
		{/if}

		{#if error}
			<div class="alert alert-error">
				<span class="alert-icon">❌</span>
				<span>{error}</span>
				<button class="alert-close" on:click={() => (error = null)}>×</button>
			</div>
		{/if}

		<div class="page-header">
			<h2>📅 房间时段预约</h2>
			<p class="subtitle">选择房间、日期和时段，快速创建排练预约</p>
		</div>

		<div class="booking-container">
			<div class="booking-form">
				<div class="form-section">
					<h3>基本信息</h3>

					<div class="form-row">
						<div class="form-group">
							<label class="form-label">选择日期</label>
							<input
								type="date"
								class="form-input"
								bind:value={selectedDate}
								min={new Date().toISOString().split('T')[0]}
							/>
						</div>

						<div class="form-group">
							<label class="form-label">选择房间</label>
							<select class="form-select" bind:value={selectedRoomId}>
								<option value="">-- 请选择房间 --</option>
								{#each data.rooms as room}
									<option value={room.id}>
										{room.name} - ¥{room.hourlyRate}/小时 ({room.capacity}人)
									</option>
								{/each}
							</select>
						</div>
					</div>

					<div class="form-group">
						<label class="form-label">选择乐队</label>
						<select class="form-select" bind:value={selectedBandId}>
							<option value="">-- 请选择乐队 --</option>
							{#each data.bands as band}
								<option value={band.id}>
									{band.name} (押金: ¥{band.depositPaid})
								</option>
							{/each}
						</select>
					</div>

					{#if selectedBand}
						<div class="band-info-card">
							<div class="band-header">
								<h4>{selectedBand.name}</h4>
								<span class="deposit-badge">
									押金: ¥{selectedBand.depositPaid}
								</span>
							</div>
							<div class="band-details">
								<div class="detail-item">
									<span class="detail-label">联系人:</span>
									<span class="detail-value">{selectedBand.contactName}</span>
								</div>
								<div class="detail-item">
									<span class="detail-label">电话:</span>
									<span class="detail-value">{selectedBand.contactPhone}</span>
								</div>
								{#if selectedBand.email}
									<div class="detail-item">
										<span class="detail-label">邮箱:</span>
										<span class="detail-value">{selectedBand.email}</span>
									</div>
								{/if}
								<div class="detail-item">
									<span class="detail-label">成员:</span>
									<span class="detail-value">{selectedBand.members.join(', ')}</span>
								</div>
							</div>
						</div>
					{/if}
				</div>

				{#if selectedRoomId}
					<div class="form-section">
						<h3>时段选择 <span class="hint">(点击开始，再点击结束)</span></h3>

						{#if selectedRoom}
							<div class="room-info">
								<div class="room-name">{selectedRoom.name}</div>
								<div class="room-stats">
									<span>💰 ¥{selectedRoom.hourlyRate}/小时</span>
									<span>👥 {selectedRoom.capacity}人</span>
								</div>
								{#if selectedRoom.description}
									<p class="room-desc">{selectedRoom.description}</p>
								{/if}
								{#if selectedRoom.equipment.length > 0}
									<div class="equipment-tags">
										{#each selectedRoom.equipment as eq}
											<span class="tag">{eq}</span>
										{/each}
									</div>
								{/if}
							</div>
						{/if}

						<div class="time-grid">
							<div class="time-header">
								{#each timeSlots as hour}
									<div class="time-label">{formatTime(hour)}</div>
								{/each}
							</div>
							<div class="time-slots">
								{#each timeSlots as hour}
									<button
										class="time-slot"
										class:booked={isSlotBooked(hour)}
										class:selected={isSlotSelected(hour)}
										class:conflict={isSlotSelected(hour) && isSlotBooked(hour)}
										on:click={() => handleSlotClick(hour)}
										on:mouseenter={() => handleSlotHover(hour)}
										disabled={isSlotBooked(hour)}
									>
										{#if isSlotBooked(hour)}
											<span class="slot-status">已预约</span>
										{:else if isSlotSelected(hour)}
											<span class="slot-status">已选</span>
										{/if}
									</button>
								{/each}
							</div>
						</div>

						<div class="legend">
							<div class="legend-item">
								<span class="legend-color available"></span>
								<span>可预约</span>
							</div>
							<div class="legend-item">
								<span class="legend-color selected"></span>
								<span>已选择</span>
							</div>
							<div class="legend-item">
								<span class="legend-color booked"></span>
								<span>已预约</span>
							</div>
						</div>

						{#if selectedStartTime !== null && selectedEndTime !== null}
							<div class="selection-summary">
								<div class="selection-item">
									<span class="selection-label">时段:</span>
									<span class="selection-value">
										{formatTime(selectedStartTime)} - {formatTime(selectedEndTime)}
									</span>
								</div>
								<div class="selection-item">
									<span class="selection-label">时长:</span>
									<span class="selection-value">{selectedEndTime - selectedStartTime} 小时</span>
								</div>
								<div class="selection-item total">
									<span class="selection-label">预估费用:</span>
									<span class="selection-value price">¥{totalCost.toFixed(2)}</span>
								</div>
								{#if hasConflict}
									<div class="conflict-warning">
										⚠️ 警告：所选时段存在冲突，请重新选择
									</div>
								{/if}
							</div>
						{/if}
					</div>
				{/if}

				{#if selectedRoomId && selectedBandId && selectedStartTime !== null && selectedEndTime !== null && !hasConflict}
					<button class="btn btn-primary btn-large" on:click={() => (showBookingModal = true)}>
						📝 确认预约
					</button>
				{/if}
			</div>

			<div class="bookings-list">
				<div class="list-header">
					<h3>📋 已预约列表</h3>
					<span class="date-badge">{selectedDate}</span>
				</div>

				{#if loading}
					<div class="loading-state">
						<div class="spinner"></div>
						<p>加载中...</p>
					</div>
				{:else if bookings.length === 0}
					<div class="empty-state">
						<div class="empty-icon">📭</div>
						<h4>暂无预约</h4>
						<p>该日期还没有任何预约</p>
					</div>
				{:else}
					<div class="bookings-container">
						{#each bookings as booking}
							<div class="booking-card" class:status-confirmed={booking.status === 'CONFIRMED'} class:status-pending={booking.status === 'PENDING'}>
								<div class="booking-header">
									<div class="booking-room">
										<span class="room-icon">🏠</span>
										<span class="room-name">{booking.room?.name || '未知房间'}</span>
									</div>
									<span class="status-badge" class:confirmed={booking.status === 'CONFIRMED'} class:pending={booking.status === 'PENDING'}>
										{booking.status === 'CONFIRMED' ? '已确认' : '待确认'}
									</span>
								</div>

								<div class="booking-details">
									<div class="detail-row">
										<span class="detail-icon">🎸</span>
										<span class="detail-text">{booking.band?.name || '未知乐队'}</span>
									</div>
									<div class="detail-row">
										<span class="detail-icon">⏰</span>
										<span class="detail-text">
											{booking.startTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })} - 
											{booking.endTime.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
										</span>
									</div>
									<div class="detail-row">
										<span class="detail-icon">💰</span>
										<span class="detail-text">¥{booking.totalCost}</span>
									</div>
								</div>

								{#if booking.notes}
									<div class="booking-notes">
										<span class="notes-label">备注:</span>
										<span class="notes-text">{booking.notes}</span>
									</div>
								{/if}
							</div>
						{/each}
					</div>
				{/if}
			</div>
		</div>
	{/if}

	{#if showBookingModal}
		<div class="modal-overlay" on:click={() => (showBookingModal = false)}>
			<div class="modal" on:click|stopPropagation>
				<div class="modal-header">
					<h3>确认预约信息</h3>
					<button class="modal-close" on:click={() => (showBookingModal = false)}>×</button>
				</div>

				<div class="modal-body">
					<div class="confirm-section">
						<div class="confirm-row">
							<span class="confirm-label">房间:</span>
							<span class="confirm-value">{selectedRoom?.name}</span>
						</div>
						<div class="confirm-row">
							<span class="confirm-label">乐队:</span>
							<span class="confirm-value">{selectedBand?.name}</span>
						</div>
						<div class="confirm-row">
							<span class="confirm-label">日期:</span>
							<span class="confirm-value">{selectedDate}</span>
						</div>
						<div class="confirm-row">
							<span class="confirm-label">时段:</span>
							<span class="confirm-value">
								{selectedStartTime !== null && selectedEndTime !== null ? `${formatTime(selectedStartTime)} - ${formatTime(selectedEndTime)}` : ''}
							</span>
						</div>
						<div class="confirm-row">
							<span class="confirm-label">时长:</span>
							<span class="confirm-value">
								{selectedStartTime !== null && selectedEndTime !== null ? `${selectedEndTime - selectedStartTime} 小时` : ''}
							</span>
						</div>
						<div class="confirm-row total">
							<span class="confirm-label">总费用:</span>
							<span class="confirm-value price">¥{totalCost.toFixed(2)}</span>
						</div>
					</div>

					{#if selectedBand}
						<div class="deposit-info">
							<div class="deposit-row">
								<span>乐队押金余额:</span>
								<span class="deposit-amount">¥{selectedBand.depositPaid}</span>
							</div>
						</div>
					{/if}
				</div>

				<div class="modal-footer">
					<button class="btn btn-secondary" on:click={() => (showBookingModal = false)}>取消</button>
					<button class="btn btn-primary" on:click={createBooking} disabled={loading}>
						{loading ? '提交中...' : '确认预约'}
					</button>
				</div>
			</div>
		</div>
	{/if}
</div>

<style>
	.booking-page {
		max-width: 1400px;
		margin: 0 auto;
	}

	.page-header {
		margin-bottom: 2rem;
	}

	.page-header h2 {
		margin: 0 0 0.5rem 0;
		font-size: 1.75rem;
		color: #1f2937;
	}

	.subtitle {
		margin: 0;
		color: #6b7280;
	}

	.booking-container {
		display: grid;
		grid-template-columns: 1fr 400px;
		gap: 2rem;
	}

	.booking-form,
	.bookings-list {
		background: white;
		border-radius: 1rem;
		padding: 1.5rem;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
	}

	.form-section {
		margin-bottom: 2rem;
	}

	.form-section:last-child {
		margin-bottom: 0;
	}

	.form-section h3 {
		margin: 0 0 1rem 0;
		font-size: 1.125rem;
		color: #374151;
		border-bottom: 2px solid #e5e7eb;
		padding-bottom: 0.5rem;
	}

	.hint {
		font-size: 0.875rem;
		font-weight: normal;
		color: #6b7280;
	}

	.form-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
	}

	.form-group {
		margin-bottom: 1rem;
	}

	.form-label {
		display: block;
		font-size: 0.875rem;
		font-weight: 600;
		color: #374151;
		margin-bottom: 0.5rem;
	}

	.form-input,
	.form-select {
		width: 100%;
		padding: 0.75rem 1rem;
		border: 2px solid #e5e7eb;
		border-radius: 0.5rem;
		font-size: 1rem;
		transition: border-color 0.2s;
	}

	.form-input:focus,
	.form-select:focus {
		outline: none;
		border-color: #667eea;
	}

	.band-info-card {
		background: linear-gradient(135deg, #f0f4ff 0%, #faf5ff 100%);
		border-radius: 0.75rem;
		padding: 1rem;
		border-left: 4px solid #667eea;
	}

	.band-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 0.75rem;
	}

	.band-header h4 {
		margin: 0;
		color: #374151;
	}

	.deposit-badge {
		background: #667eea;
		color: white;
		padding: 0.25rem 0.75rem;
		border-radius: 1rem;
		font-size: 0.875rem;
		font-weight: 600;
	}

	.band-details {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.detail-item {
		display: flex;
		gap: 0.5rem;
	}

	.detail-label {
		font-weight: 600;
		color: #6b7280;
		font-size: 0.875rem;
	}

	.detail-value {
		color: #374151;
		font-size: 0.875rem;
	}

	.room-info {
		background: #f9fafb;
		border-radius: 0.75rem;
		padding: 1rem;
		margin-bottom: 1rem;
	}

	.room-name {
		font-size: 1.125rem;
		font-weight: 700;
		color: #1f2937;
		margin-bottom: 0.5rem;
	}

	.room-stats {
		display: flex;
		gap: 1rem;
		margin-bottom: 0.75rem;
	}

	.room-stats span {
		color: #6b7280;
		font-size: 0.875rem;
	}

	.room-desc {
		margin: 0 0 0.75rem 0;
		color: #4b5563;
		font-size: 0.875rem;
	}

	.equipment-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.tag {
		background: #e5e7eb;
		color: #4b5563;
		padding: 0.25rem 0.75rem;
		border-radius: 1rem;
		font-size: 0.75rem;
	}

	.time-grid {
		background: #f9fafb;
		border-radius: 0.75rem;
		padding: 1rem;
		overflow-x: auto;
	}

	.time-header {
		display: flex;
		margin-bottom: 0.5rem;
	}

	.time-label {
		min-width: 70px;
		text-align: center;
		font-size: 0.75rem;
		color: #6b7280;
		font-weight: 500;
	}

	.time-slots {
		display: flex;
		gap: 0.25rem;
	}

	.time-slot {
		min-width: 70px;
		height: 60px;
		border: 2px solid #d1d5db;
		border-radius: 0.5rem;
		background: white;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.2s;
		position: relative;
	}

	.time-slot:hover:not(.booked) {
		border-color: #667eea;
		background: #f0f4ff;
	}

	.time-slot.booked {
		background: #fee2e2;
		border-color: #fca5a5;
		cursor: not-allowed;
	}

	.time-slot.selected {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		border-color: #667eea;
	}

	.time-slot.conflict {
		background: #fef3c7;
		border-color: #fbbf24;
	}

	.slot-status {
		font-size: 0.75rem;
		font-weight: 600;
	}

	.time-slot.booked .slot-status {
		color: #991b1b;
	}

	.time-slot.selected .slot-status {
		color: white;
	}

	.legend {
		display: flex;
		gap: 1.5rem;
		margin-top: 1rem;
		justify-content: center;
	}

	.legend-item {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.875rem;
		color: #6b7280;
	}

	.legend-color {
		width: 20px;
		height: 20px;
		border-radius: 0.25rem;
		border: 2px solid;
	}

	.legend-color.available {
		background: white;
		border-color: #d1d5db;
	}

	.legend-color.selected {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		border-color: #667eea;
	}

	.legend-color.booked {
		background: #fee2e2;
		border-color: #fca5a5;
	}

	.selection-summary {
		background: linear-gradient(135deg, #f0f4ff 0%, #faf5ff 100%);
		border-radius: 0.75rem;
		padding: 1rem;
		margin-top: 1rem;
	}

	.selection-item {
		display: flex;
		justify-content: space-between;
		margin-bottom: 0.5rem;
	}

	.selection-item:last-child {
		margin-bottom: 0;
	}

	.selection-item.total {
		border-top: 2px solid #e5e7eb;
		padding-top: 0.75rem;
		margin-top: 0.75rem;
	}

	.selection-label {
		font-weight: 600;
		color: #6b7280;
	}

	.selection-value {
		font-weight: 600;
		color: #1f2937;
	}

	.selection-value.price {
		font-size: 1.25rem;
		color: #667eea;
	}

	.conflict-warning {
		background: #fef3c7;
		color: #92400e;
		padding: 0.75rem;
		border-radius: 0.5rem;
		margin-top: 1rem;
		font-weight: 600;
	}

	.list-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1rem;
	}

	.list-header h3 {
		margin: 0;
		font-size: 1.125rem;
		color: #374151;
	}

	.date-badge {
		background: #f3f4f6;
		color: #4b5563;
		padding: 0.25rem 0.75rem;
		border-radius: 1rem;
		font-size: 0.875rem;
		font-weight: 500;
	}

	.bookings-container {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.booking-card {
		background: #f9fafb;
		border-radius: 0.75rem;
		padding: 1rem;
		border-left: 4px solid #d1d5db;
		transition: all 0.2s;
	}

	.booking-card:hover {
		transform: translateX(4px);
		box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
	}

	.booking-card.status-confirmed {
		border-left-color: #10b981;
	}

	.booking-card.status-pending {
		border-left-color: #f59e0b;
	}

	.booking-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 0.75rem;
	}

	.booking-room {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.room-icon {
		font-size: 1.125rem;
	}

	.room-name {
		font-weight: 700;
		color: #1f2937;
	}

	.status-badge {
		padding: 0.25rem 0.75rem;
		border-radius: 1rem;
		font-size: 0.75rem;
		font-weight: 600;
	}

	.status-badge.confirmed {
		background: #d1fae5;
		color: #065f46;
	}

	.status-badge.pending {
		background: #fef3c7;
		color: #92400e;
	}

	.booking-details {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.detail-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.875rem;
	}

	.detail-icon {
		font-size: 1rem;
	}

	.detail-text {
		color: #4b5563;
	}

	.booking-notes {
		margin-top: 0.75rem;
		padding-top: 0.75rem;
		border-top: 1px solid #e5e7eb;
		font-size: 0.875rem;
	}

	.notes-label {
		font-weight: 600;
		color: #6b7280;
		margin-right: 0.25rem;
	}

	.notes-text {
		color: #4b5563;
		font-style: italic;
	}

	.alert {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 1rem;
		border-radius: 0.75rem;
		margin-bottom: 1.5rem;
	}

	.alert-success {
		background: #d1fae5;
		color: #065f46;
	}

	.alert-error {
		background: #fee2e2;
		color: #991b1b;
	}

	.alert-icon {
		font-size: 1.25rem;
	}

	.alert-close {
		margin-left: auto;
		background: none;
		border: none;
		font-size: 1.5rem;
		cursor: pointer;
		color: inherit;
	}

	.loading-state,
	.empty-state,
	.error-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 3rem 1rem;
		text-align: center;
	}

	.spinner {
		width: 40px;
		height: 40px;
		border: 4px solid #e5e7eb;
		border-top-color: #667eea;
		border-radius: 50%;
		animation: spin 1s linear infinite;
		margin-bottom: 1rem;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.empty-icon,
	.error-icon {
		font-size: 3rem;
		margin-bottom: 1rem;
	}

	.loading-state p,
	.empty-state h4,
	.error-state h3 {
		margin: 0 0 0.5rem 0;
		color: #6b7280;
	}

	.empty-state p,
	.error-state p {
		margin: 0;
		color: #9ca3af;
	}

	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.75rem 1.5rem;
		border-radius: 0.5rem;
		font-size: 1rem;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.2s;
		border: none;
	}

	.btn-primary {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
	}

	.btn-primary:hover:not(:disabled) {
		transform: translateY(-2px);
		box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
	}

	.btn-primary:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.btn-secondary {
		background: #f3f4f6;
		color: #4b5563;
	}

	.btn-secondary:hover {
		background: #e5e7eb;
	}

	.btn-large {
		padding: 1rem 2rem;
		font-size: 1.125rem;
		width: 100%;
	}

	.modal-overlay {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		padding: 1rem;
	}

	.modal {
		background: white;
		border-radius: 1rem;
		width: 100%;
		max-width: 500px;
		max-height: 90vh;
		overflow-y: auto;
		box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
	}

	.modal-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1.5rem;
		border-bottom: 1px solid #e5e7eb;
	}

	.modal-header h3 {
		margin: 0;
		color: #1f2937;
	}

	.modal-close {
		background: none;
		border: none;
		font-size: 1.5rem;
		cursor: pointer;
		color: #6b7280;
	}

	.modal-body {
		padding: 1.5rem;
	}

	.confirm-section {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.confirm-row {
		display: flex;
		justify-content: space-between;
	}

	.confirm-row.total {
		border-top: 2px solid #e5e7eb;
		padding-top: 0.75rem;
		margin-top: 0.75rem;
	}

	.confirm-label {
		color: #6b7280;
		font-weight: 500;
	}

	.confirm-value {
		color: #1f2937;
		font-weight: 600;
	}

	.confirm-value.price {
		font-size: 1.25rem;
		color: #667eea;
	}

	.deposit-info {
		margin-top: 1.5rem;
		padding: 1rem;
		background: #f9fafb;
		border-radius: 0.75rem;
	}

	.deposit-row {
		display: flex;
		justify-content: space-between;
		color: #4b5563;
	}

	.deposit-amount {
		font-weight: 700;
		color: #10b981;
	}

	.modal-footer {
		display: flex;
		gap: 1rem;
		justify-content: flex-end;
		padding: 1.5rem;
		border-top: 1px solid #e5e7eb;
	}

	@media (max-width: 1024px) {
		.booking-container {
			grid-template-columns: 1fr;
		}

		.form-row {
			grid-template-columns: 1fr;
		}
	}
</style>
