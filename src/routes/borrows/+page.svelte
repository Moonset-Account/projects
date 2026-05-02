<script lang="ts">
	import { onMount } from 'svelte';
	import Loading from '$lib/components/Loading.svelte';
	import Empty from '$lib/components/Empty.svelte';
	import Error from '$lib/components/Error.svelte';

	interface Book {
		id: string;
		isbn: string;
		title: string;
		author: string;
		coverImage?: string;
	}

	interface Reader {
		id: string;
		name: string;
		phone: string;
		email?: string;
		points: number;
		isActive: boolean;
		_count?: {
			borrowRecords: number;
		};
	}

	interface BorrowRecord {
		id: string;
		bookId: string;
		readerId: string;
		borrowDate: string;
		dueDate: string;
		returnDate?: string;
		status: 'BORROWED' | 'RETURNED' | 'OVERDUE' | 'LOST';
		lateFee: number;
		notes?: string;
		book: Book;
		reader: Reader;
	}

	interface Stats {
		books: {
			total: number;
			available: number;
			totalStock: number;
		};
		readers: {
			total: number;
			active: number;
		};
		borrows: {
			active: number;
			overdue: number;
			returned: number;
			totalLateFee: number;
		};
		recentBorrows: BorrowRecord[];
		topReaders: (Reader & { _count: { borrowRecords: number } })[];
	}

	let records: BorrowRecord[] = [];
	let readers: Reader[] = [];
	let books: Book[] = [];
	let stats: Stats | null = null;
	let loading = true;
	let error: string | null = null;
	let activeTab = 'records';
	let showAddModal = false;
	let showReaderModal = false;
	let selectedRecord: BorrowRecord | null = null;
	let searchQuery = '';
	let statusFilter = 'all';

	let newBorrow = {
		bookId: '',
		readerId: '',
		dueDate: ''
	};

	let newReader = {
		name: '',
		phone: '',
		email: ''
	};

	const statusOptions = [
		{ value: 'all', label: '全部' },
		{ value: 'BORROWED', label: '借阅中' },
		{ value: 'OVERDUE', label: '已逾期' },
		{ value: 'RETURNED', label: '已归还' }
	];

	const statusLabels: Record<string, string> = {
		BORROWED: '借阅中',
		OVERDUE: '已逾期',
		RETURNED: '已归还',
		LOST: '已丢失'
	};

	$: filteredRecords = records.filter(r => {
		const matchesSearch = !searchQuery || 
			r.book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
			r.reader.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
			r.reader.phone.includes(searchQuery);
		const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
		return matchesSearch && matchesStatus;
	});

	async function loadData() {
		loading = true;
		error = null;
		try {
			const [recordsRes, readersRes, booksRes, statsRes] = await Promise.all([
				fetch('/api/borrows'),
				fetch('/api/readers'),
				fetch('/api/books'),
				fetch('/api/stats')
			]);

			const recordsData = await recordsRes.json();
			const readersData = await readersRes.json();
			const booksData = await booksRes.json();
			const statsData = await statsRes.json();

			if (recordsData.success) records = recordsData.data;
			if (readersData.success) readers = readersData.data;
			if (booksData.success) books = booksData.data;
			if (statsData.success) stats = statsData.data;

		} catch (e) {
			error = '加载数据失败';
		} finally {
			loading = false;
		}
	}

	async function createBorrow() {
		if (!newBorrow.bookId || !newBorrow.readerId) {
			error = '请选择书籍和读者';
			return;
		}

		try {
			const response = await fetch('/api/borrows', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(newBorrow)
			});

			const data = await response.json();
			if (data.success) {
				closeAddModal();
				await loadData();
			} else {
				error = data.error;
			}
		} catch (e) {
			error = '创建借阅记录失败';
		}
	}

	async function createReader() {
		if (!newReader.name || !newReader.phone) {
			error = '姓名和手机号为必填项';
			return;
		}

		try {
			const response = await fetch('/api/readers', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(newReader)
			});

			const data = await response.json();
			if (data.success) {
				closeReaderModal();
				await loadData();
			} else {
				error = data.error;
			}
		} catch (e) {
			error = '创建读者失败';
		}
	}

	async function returnBook(record: BorrowRecord) {
		const confirmed = confirm(`确认归还《${record.book.title}》？`);
		if (!confirmed) return;

		try {
			const response = await fetch(`/api/borrows/${record.id}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ action: 'return' })
			});

			const data = await response.json();
			if (data.success) {
				alert(data.message);
				await loadData();
			} else {
				error = data.error;
			}
		} catch (e) {
			error = '归还书籍失败';
		}
	}

	async function renewBook(record: BorrowRecord) {
		const confirmed = confirm(`确认续借《${record.book.title}》14天？`);
		if (!confirmed) return;

		try {
			const response = await fetch(`/api/borrows/${record.id}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ action: 'renew' })
			});

			const data = await response.json();
			if (data.success) {
				alert(data.message);
				await loadData();
			} else {
				error = data.error;
			}
		} catch (e) {
			error = '续借失败';
		}
	}

	function closeAddModal() {
		showAddModal = false;
		newBorrow = { bookId: '', readerId: '', dueDate: '' };
		error = null;
	}

	function closeReaderModal() {
		showReaderModal = false;
		newReader = { name: '', phone: '', email: '' };
		error = null;
	}

	function formatDate(dateStr: string) {
		return new Date(dateStr).toLocaleDateString('zh-CN');
	}

	function getDaysUntilDue(dueDate: string) {
		const today = new Date();
		today.setHours(0, 0, 0, 0);
		const due = new Date(dueDate);
		due.setHours(0, 0, 0, 0);
		const diff = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
		return diff;
	}

	function getStatusClass(status: string, dueDate: string) {
		if (status === 'OVERDUE') return 'status-overdue';
		if (status === 'RETURNED') return 'status-returned';
		if (status === 'LOST') return 'status-lost';
		const days = getDaysUntilDue(dueDate);
		if (days <= 3 && days > 0) return 'status-warning';
		return 'status-active';
	}

	onMount(() => {
		loadData();
	});
</script>

<div class="page-container">
	<div class="page-header">
		<h1>📋 借阅流水与读者管理</h1>
		<p class="page-subtitle">借阅记录查询、逾期管理、读者账户维护</p>
	</div>

	{#if stats}
		<div class="stats-grid">
			<div class="stat-card">
				<div class="stat-icon">📚</div>
				<div class="stat-content">
					<div class="stat-value">{stats.borrows.active}</div>
					<div class="stat-label">当前借阅中</div>
				</div>
			</div>
			<div class="stat-card warning">
				<div class="stat-icon">⚠️</div>
				<div class="stat-content">
					<div class="stat-value">{stats.borrows.overdue}</div>
					<div class="stat-label">已逾期</div>
				</div>
			</div>
			<div class="stat-card">
				<div class="stat-icon">✅</div>
				<div class="stat-content">
					<div class="stat-value">{stats.borrows.returned}</div>
					<div class="stat-label">已归还</div>
				</div>
			</div>
			<div class="stat-card">
				<div class="stat-icon">👥</div>
				<div class="stat-content">
					<div class="stat-value">{stats.readers.active}</div>
					<div class="stat-label">活跃读者</div>
				</div>
			</div>
		</div>

		<div class="dashboard-grid">
			<div class="dashboard-card">
				<h3 class="card-title">🏆 积分排行榜</h3>
				<div class="reader-list">
					{#if stats.topReaders.length === 0}
						<Empty message="暂无读者数据" icon="👥" />
					{:else}
						{#each stats.topReaders as reader, index}
							<div class="reader-item">
								<span class="rank">{index + 1}</span>
								<div class="reader-info">
									<span class="reader-name">{reader.name}</span>
									<span class="reader-phone">{reader.phone}</span>
								</div>
								<div class="reader-stats">
									<span class="points-badge">{reader.points} 积分</span>
									<span class="borrow-count">{reader._count.borrowRecords} 次借阅</span>
								</div>
							</div>
						{/each}
					{/if}
				</div>
			</div>

			<div class="dashboard-card">
				<h3 class="card-title">📅 近期借阅</h3>
				<div class="recent-list">
					{#if stats.recentBorrows.length === 0}
						<Empty message="暂无借阅记录" icon="📋" />
					{:else}
						{#each stats.recentBorrows as record}
							<div class="recent-item">
								<div class="recent-book">
									<span class="book-title">{record.book.title}</span>
									<span class="reader-name">{record.reader.name}</span>
								</div>
								<div class="recent-meta">
									<span class={getStatusClass(record.status, record.dueDate)}>
										{statusLabels[record.status]}
									</span>
									<span class="date">{formatDate(record.borrowDate)}</span>
								</div>
							</div>
						{/each}
					{/if}
				</div>
			</div>
		</div>
	{/if}

	<div class="tabs-section">
		<div class="tabs-header">
			<button
				class={activeTab === 'records' ? 'tab-btn active' : 'tab-btn'}
				on:click={() => activeTab = 'records'}
			>
				📋 借阅记录
			</button>
			<button
				class={activeTab === 'readers' ? 'tab-btn active' : 'tab-btn'}
				on:click={() => activeTab = 'readers'}
			>
				👥 读者管理
			</button>
		</div>

		{#if activeTab === 'records'}
			<div class="records-section">
				<div class="section-toolbar">
					<div class="search-group">
						<input
							type="text"
							bind:value={searchQuery}
							placeholder="搜索书名、读者姓名或手机号..."
							class="search-input"
						/>
					</div>
					<div class="filter-group">
						<select bind:value={statusFilter} class="filter-select">
							{#each statusOptions as opt}
								<option value={opt.value}>{opt.label}</option>
							{/each}
						</select>
					</div>
					<div class="actions-group">
						<button on:click={() => showAddModal = true} class="add-btn">
							➕ 新增借阅
						</button>
						<button on:click={loadData} class="refresh-btn">
							🔄 刷新
						</button>
					</div>
				</div>

				{#if loading}
					<Loading message="加载借阅记录..." />
				{:else if error}
					<Error message={error} retry={loadData} />
				{:else if filteredRecords.length === 0}
					<Empty message="暂无符合条件的借阅记录" icon="📋" />
				{:else}
					<div class="records-list">
						{#each filteredRecords as record}
							<div class={`record-card ${getStatusClass(record.status, record.dueDate)}`}>
								<div class="record-header">
									<div class="book-info">
										<div class="book-cover">
											{#if record.book.coverImage}
												<img src={record.book.coverImage} alt={record.book.title} loading="lazy" />
											{:else}
												<span class="cover-placeholder">📕</span>
											{/if}
										</div>
										<div class="book-details">
											<h4 class="book-title">{record.book.title}</h4>
											<p class="book-author">{record.book.author}</p>
											<p class="book-isbn">{record.book.isbn}</p>
										</div>
									</div>
									<span class={`status-badge ${getStatusClass(record.status, record.dueDate)}`}>
										{statusLabels[record.status]}
									</span>
								</div>

								<div class="record-body">
									<div class="reader-section">
										<div class="reader-label">读者</div>
										<div class="reader-info">
											<span class="reader-name">{record.reader.name}</span>
											<span class="reader-phone">{record.reader.phone}</span>
											<span class="reader-points">{record.reader.points} 积分</span>
										</div>
									</div>

									<div class="dates-section">
										<div class="date-item">
											<span class="date-label">借阅日期</span>
											<span class="date-value">{formatDate(record.borrowDate)}</span>
										</div>
										<div class="date-item">
											<span class="date-label">应还日期</span>
											<span class={`date-value ${record.status === 'OVERDUE' ? 'overdue' : ''}`}>
												{formatDate(record.dueDate)}
												{#if record.status === 'BORROWED' || record.status === 'OVERDUE'}
													{@const days = getDaysUntilDue(record.dueDate)}
													<span class={`days-badge ${days < 0 ? 'overdue' : days <= 3 ? 'warning' : 'normal'}`}>
														{days < 0 ? `逾期 ${Math.abs(days)} 天` : days === 0 ? '今天到期' : `剩余 ${days} 天`}
													</span>
												{/if}
											</span>
										</div>
										{#if record.returnDate}
											<div class="date-item">
												<span class="date-label">归还日期</span>
												<span class="date-value">{formatDate(record.returnDate)}</span>
											</div>
										{/if}
									</div>

									{#if record.lateFee > 0}
										<div class="fee-section">
											<span class="fee-label">逾期费用</span>
											<span class="fee-value">¥{record.lateFee.toFixed(2)}</span>
										</div>
									{/if}
								</div>

								{#if record.status === 'BORROWED' || record.status === 'OVERDUE'}
									<div class="record-actions">
										<button on:click={() => returnBook(record)} class="action-btn return">
											✅ 归还
										</button>
										{#if record.status === 'BORROWED'}
											<button on:click={() => renewBook(record)} class="action-btn renew">
												🔄 续借
											</button>
										{/if}
									</div>
								{/if}
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/if}

		{#if activeTab === 'readers'}
			<div class="readers-section">
				<div class="section-toolbar">
					<div class="actions-group">
						<button on:click={() => showReaderModal = true} class="add-btn">
							➕ 新增读者
						</button>
						<button on:click={loadData} class="refresh-btn">
							🔄 刷新
						</button>
					</div>
				</div>

				{#if loading}
					<Loading message="加载读者数据..." />
				{:else if error}
					<Error message={error} retry={loadData} />
				{:else if readers.length === 0}
					<Empty message="暂无读者数据" icon="👥" />
				{:else}
					<div class="readers-grid">
						{#each readers as reader}
							<div class="reader-card">
								<div class="reader-header">
									<div class="reader-avatar">
										{reader.name.charAt(0)}
									</div>
									<div class="reader-info">
										<h4 class="reader-name">{reader.name}</h4>
										<p class="reader-phone">{reader.phone}</p>
										{#if reader.email}
											<p class="reader-email">{reader.email}</p>
										{/if}
									</div>
									<span class={`status-badge ${reader.isActive ? 'active' : 'inactive'}`}>
										{reader.isActive ? '活跃' : '停用'}
									</span>
								</div>
								<div class="reader-stats">
									<div class="stat-item">
										<span class="stat-value">{reader.points}</span>
										<span class="stat-label">积分</span>
									</div>
									<div class="stat-item">
										<span class="stat-value">{reader._count?.borrowRecords || 0}</span>
										<span class="stat-label">借阅次数</span>
									</div>
									<div class="stat-item">
										<span class="stat-value">{formatDate(reader.membershipDate || reader.createdAt)}</span>
										<span class="stat-label">入会日期</span>
									</div>
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</div>

{#if showAddModal}
	<div class="modal-overlay" on:click|self={closeAddModal}>
		<div class="modal">
			<div class="modal-header">
				<h2>➕ 新增借阅记录</h2>
				<button on:click={closeAddModal} class="close-btn">&times;</button>
			</div>

			<form class="borrow-form" on:submit|preventDefault={createBorrow}>
				<div class="form-group">
					<label for="book-select">选择书籍 <span class="required">*</span></label>
					<select id="book-select" bind:value={newBorrow.bookId} required>
						<option value="">请选择书籍</option>
						{#each books.filter(b => b.isAvailable && b.stock > 0) as book}
							<option value={book.id}>{book.title} - {book.author} (库存: {book.stock})</option>
						{/each}
					</select>
				</div>

				<div class="form-group">
					<label for="reader-select">选择读者 <span class="required">*</span></label>
					<select id="reader-select" bind:value={newBorrow.readerId} required>
						<option value="">请选择读者</option>
						{#each readers.filter(r => r.isActive) as reader}
							<option value={reader.id}>{reader.name} ({reader.phone}) - {reader.points} 积分</option>
						{/each}
					</select>
				</div>

				<div class="form-group">
					<label for="due-date">应还日期</label>
					<input
						id="due-date"
						type="date"
						bind:value={newBorrow.dueDate}
					/>
					<p class="form-hint">默认借阅期限 14 天</p>
				</div>

				{#if error}
					<div class="error-message">{error}</div>
				{/if}

				<div class="form-actions">
					<button type="button" on:click={closeAddModal} class="cancel-btn">取消</button>
					<button type="submit" class="submit-btn">确认借阅</button>
				</div>
			</form>
		</div>
	</div>
{/if}

{#if showReaderModal}
	<div class="modal-overlay" on:click|self={closeReaderModal}>
		<div class="modal">
			<div class="modal-header">
				<h2>👤 新增读者</h2>
				<button on:click={closeReaderModal} class="close-btn">&times;</button>
			</div>

			<form class="reader-form" on:submit|preventDefault={createReader}>
				<div class="form-group">
					<label for="reader-name">姓名 <span class="required">*</span></label>
					<input
						id="reader-name"
						type="text"
						bind:value={newReader.name}
						placeholder="请输入读者姓名"
						required
					/>
				</div>

				<div class="form-group">
					<label for="reader-phone">手机号 <span class="required">*</span></label>
					<input
						id="reader-phone"
						type="tel"
						bind:value={newReader.phone}
						placeholder="请输入手机号"
						required
					/>
				</div>

				<div class="form-group">
					<label for="reader-email">邮箱（可选）</label>
					<input
						id="reader-email"
						type="email"
						bind:value={newReader.email}
						placeholder="请输入邮箱"
					/>
				</div>

				{#if error}
					<div class="error-message">{error}</div>
				{/if}

				<div class="form-actions">
					<button type="button" on:click={closeReaderModal} class="cancel-btn">取消</button>
					<button type="submit" class="submit-btn">创建读者</button>
				</div>
			</form>
		</div>
	</div>
{/if}

<style>
	.page-container {
		max-width: 1400px;
		margin: 0 auto;
	}

	.page-header {
		margin-bottom: 1.5rem;
	}

	.page-header h1 {
		font-size: 1.75rem;
		margin-bottom: 0.5rem;
		color: #1a202c;
	}

	.page-subtitle {
		color: #718096;
		font-size: 0.95rem;
	}

	.stats-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 1rem;
		margin-bottom: 1.5rem;
	}

	.stat-card {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 1.25rem;
		background: white;
		border-radius: 12px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
		border-left: 4px solid #667eea;
	}

	.stat-card.warning {
		border-left-color: #ed8936;
	}

	.stat-icon {
		font-size: 2rem;
	}

	.stat-value {
		font-size: 1.75rem;
		font-weight: 700;
		color: #2d3748;
	}

	.stat-label {
		font-size: 0.85rem;
		color: #718096;
	}

	.dashboard-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
		gap: 1rem;
		margin-bottom: 1.5rem;
	}

	.dashboard-card {
		background: white;
		border-radius: 12px;
		padding: 1.25rem;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
	}

	.card-title {
		font-size: 1rem;
		font-weight: 600;
		color: #2d3748;
		margin-bottom: 1rem;
		padding-bottom: 0.75rem;
		border-bottom: 1px solid #e2e8f0;
	}

	.reader-list,
	.recent-list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.reader-item {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem;
		background: #f7fafc;
		border-radius: 8px;
	}

	.rank {
		width: 28px;
		height: 28px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
		border-radius: 50%;
		font-size: 0.85rem;
		font-weight: 600;
	}

	.reader-info {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
	}

	.reader-name {
		font-weight: 600;
		color: #2d3748;
	}

	.reader-phone {
		font-size: 0.8rem;
		color: #718096;
	}

	.reader-stats {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 0.25rem;
	}

	.points-badge {
		font-size: 0.8rem;
		font-weight: 600;
		color: #667eea;
		background: #ebf4ff;
		padding: 0.25rem 0.5rem;
		border-radius: 4px;
	}

	.borrow-count {
		font-size: 0.75rem;
		color: #718096;
	}

	.recent-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.75rem;
		background: #f7fafc;
		border-radius: 8px;
	}

	.recent-book {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
	}

	.recent-book .book-title {
		font-weight: 600;
		color: #2d3748;
		font-size: 0.9rem;
	}

	.recent-book .reader-name {
		font-size: 0.8rem;
		color: #718096;
	}

	.recent-meta {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 0.25rem;
	}

	.recent-meta .date {
		font-size: 0.75rem;
		color: #718096;
	}

	.tabs-section {
		background: white;
		border-radius: 12px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
		overflow: hidden;
	}

	.tabs-header {
		display: flex;
		border-bottom: 1px solid #e2e8f0;
	}

	.tab-btn {
		padding: 1rem 1.5rem;
		background: none;
		border: none;
		font-size: 1rem;
		font-weight: 500;
		color: #718096;
		cursor: pointer;
		transition: all 0.2s;
		border-bottom: 2px solid transparent;
	}

	.tab-btn:hover {
		color: #667eea;
		background: #f7fafc;
	}

	.tab-btn.active {
		color: #667eea;
		border-bottom-color: #667eea;
		background: #f7fafc;
	}

	.records-section,
	.readers-section {
		padding: 1.5rem;
	}

	.section-toolbar {
		display: flex;
		gap: 1rem;
		margin-bottom: 1.5rem;
		flex-wrap: wrap;
	}

	.search-group {
		flex: 1;
		min-width: 250px;
	}

	.search-input,
	.filter-select {
		width: 100%;
		padding: 0.75rem 1rem;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		font-size: 0.9rem;
		transition: border-color 0.2s;
	}

	.search-input:focus,
	.filter-select:focus {
		outline: none;
		border-color: #667eea;
	}

	.filter-group {
		min-width: 140px;
	}

	.actions-group {
		display: flex;
		gap: 0.75rem;
	}

	.add-btn,
	.refresh-btn {
		padding: 0.75rem 1.25rem;
		border: none;
		border-radius: 8px;
		font-size: 0.9rem;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.2s;
		white-space: nowrap;
	}

	.add-btn {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
	}

	.add-btn:hover {
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
	}

	.refresh-btn {
		background: #f7fafc;
		color: #4a5568;
		border: 1px solid #e2e8f0;
	}

	.refresh-btn:hover {
		background: #edf2f7;
	}

	.records-list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.record-card {
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		overflow: hidden;
		transition: box-shadow 0.2s;
	}

	.record-card:hover {
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
	}

	.record-card.status-overdue {
		border-left: 4px solid #e53e3e;
		background: rgba(254, 215, 215, 0.3);
	}

	.record-card.status-warning {
		border-left: 4px solid #ed8936;
		background: rgba(254, 243, 199, 0.3);
	}

	.record-card.status-active {
		border-left: 4px solid #667eea;
	}

	.record-card.status-returned {
		border-left: 4px solid #48bb78;
		opacity: 0.85;
	}

	.record-card.status-lost {
		border-left: 4px solid #9f7aea;
	}

	.record-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		padding: 1rem;
		background: #f7fafc;
	}

	.book-info {
		display: flex;
		gap: 1rem;
	}

	.book-cover {
		width: 60px;
		height: 85px;
		flex-shrink: 0;
		border-radius: 6px;
		overflow: hidden;
		background: #e2e8f0;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.book-cover img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.cover-placeholder {
		font-size: 2rem;
		opacity: 0.5;
	}

	.book-details {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.book-details .book-title {
		font-size: 1rem;
		font-weight: 600;
		color: #2d3748;
	}

	.book-details .book-author {
		font-size: 0.875rem;
		color: #718096;
	}

	.book-details .book-isbn {
		font-size: 0.75rem;
		color: #a0aec0;
		font-family: monospace;
	}

	.record-body {
		padding: 1rem;
	}

	.reader-section {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-bottom: 1rem;
		padding-bottom: 1rem;
		border-bottom: 1px solid #e2e8f0;
	}

	.reader-label {
		font-size: 0.85rem;
		color: #718096;
		font-weight: 500;
	}

	.reader-section .reader-info {
		flex-direction: row;
		align-items: center;
		gap: 0.75rem;
	}

	.reader-section .reader-name {
		font-weight: 600;
		color: #2d3748;
	}

	.reader-section .reader-phone {
		color: #718096;
	}

	.reader-section .reader-points {
		font-size: 0.8rem;
		font-weight: 600;
		color: #667eea;
		background: #ebf4ff;
		padding: 0.25rem 0.5rem;
		border-radius: 4px;
	}

	.dates-section {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
		gap: 1rem;
		margin-bottom: 1rem;
	}

	.date-item {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.date-label {
		font-size: 0.8rem;
		color: #718096;
	}

	.date-value {
		font-size: 0.95rem;
		font-weight: 500;
		color: #2d3748;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.date-value.overdue {
		color: #e53e3e;
	}

	.days-badge {
		font-size: 0.75rem;
		padding: 0.125rem 0.5rem;
		border-radius: 4px;
		font-weight: 600;
	}

	.days-badge.overdue {
		background: #fed7d7;
		color: #c53030;
	}

	.days-badge.warning {
		background: #fef3c7;
		color: #92400e;
	}

	.days-badge.normal {
		background: #c6f6d5;
		color: #22543d;
	}

	.fee-section {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 1rem;
	}

	.fee-label {
		font-size: 0.85rem;
		color: #718096;
	}

	.fee-value {
		font-size: 1rem;
		font-weight: 700;
		color: #e53e3e;
	}

	.record-actions {
		display: flex;
		gap: 0.75rem;
		padding-top: 1rem;
		border-top: 1px solid #e2e8f0;
	}

	.action-btn {
		padding: 0.625rem 1.25rem;
		border: none;
		border-radius: 8px;
		font-size: 0.875rem;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.2s;
	}

	.action-btn.return {
		background: #c6f6d5;
		color: #22543d;
	}

	.action-btn.return:hover {
		background: #9ae6b4;
	}

	.action-btn.renew {
		background: #ebf4ff;
		color: #2c5282;
	}

	.action-btn.renew:hover {
		background: #bee3f8;
	}

	.status-badge {
		font-size: 0.75rem;
		font-weight: 600;
		padding: 0.375rem 0.75rem;
		border-radius: 20px;
		white-space: nowrap;
	}

	.status-badge.status-overdue,
	.status-badge.overdue {
		background: #fed7d7;
		color: #c53030;
	}

	.status-badge.status-warning {
		background: #fef3c7;
		color: #92400e;
	}

	.status-badge.status-active {
		background: #ebf4ff;
		color: #2c5282;
	}

	.status-badge.status-returned,
	.status-badge.active {
		background: #c6f6d5;
		color: #22543d;
	}

	.status-badge.status-lost {
		background: #e9d8fd;
		color: #553c9a;
	}

	.status-badge.inactive {
		background: #e2e8f0;
		color: #718096;
	}

	.readers-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
		gap: 1rem;
	}

	.reader-card {
		border: 1px solid #e2e8f0;
		border-radius: 12px;
		overflow: hidden;
		transition: box-shadow 0.2s;
	}

	.reader-card:hover {
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
	}

	.reader-header {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 1rem;
		background: #f7fafc;
	}

	.reader-avatar {
		width: 50px;
		height: 50px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
		border-radius: 50%;
		font-size: 1.25rem;
		font-weight: 600;
	}

	.reader-header .reader-info {
		flex: 1;
	}

	.reader-header .reader-name {
		font-size: 1.05rem;
		font-weight: 600;
		color: #2d3748;
	}

	.reader-header .reader-phone {
		font-size: 0.85rem;
		color: #718096;
	}

	.reader-header .reader-email {
		font-size: 0.8rem;
		color: #a0aec0;
	}

	.reader-stats {
		display: flex;
		padding: 1rem;
		gap: 1rem;
		border-top: 1px solid #e2e8f0;
	}

	.reader-stats .stat-item {
		flex: 1;
		text-align: center;
	}

	.reader-stats .stat-value {
		font-size: 1.1rem;
		font-weight: 700;
		color: #667eea;
	}

	.reader-stats .stat-label {
		font-size: 0.75rem;
		color: #718096;
	}

	.modal-overlay {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1rem;
		z-index: 1000;
		overflow-y: auto;
	}

	.modal {
		background: white;
		border-radius: 16px;
		width: 100%;
		max-width: 500px;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
	}

	.modal-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1.25rem 1.5rem;
		border-bottom: 1px solid #e2e8f0;
	}

	.modal-header h2 {
		font-size: 1.15rem;
		color: #2d3748;
	}

	.close-btn {
		width: 36px;
		height: 36px;
		border: none;
		background: #f7fafc;
		border-radius: 50%;
		font-size: 1.5rem;
		cursor: pointer;
		color: #718096;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: background 0.2s;
	}

	.close-btn:hover {
		background: #edf2f7;
	}

	.borrow-form,
	.reader-form {
		padding: 1.5rem;
	}

	.form-group {
		margin-bottom: 1rem;
	}

	.form-group label {
		display: block;
		margin-bottom: 0.375rem;
		font-size: 0.875rem;
		font-weight: 500;
		color: #4a5568;
	}

	.required {
		color: #e53e3e;
	}

	.form-group input,
	.form-group select {
		width: 100%;
		padding: 0.625rem 0.875rem;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		font-size: 0.9rem;
		transition: border-color 0.2s;
		background: white;
	}

	.form-group input:focus,
	.form-group select:focus {
		outline: none;
		border-color: #667eea;
		box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
	}

	.form-hint {
		font-size: 0.75rem;
		color: #a0aec0;
		margin-top: 0.25rem;
	}

	.error-message {
		background: #fed7d7;
		color: #c53030;
		padding: 0.75rem 1rem;
		border-radius: 8px;
		font-size: 0.875rem;
		margin-bottom: 1rem;
	}

	.form-actions {
		display: flex;
		gap: 0.75rem;
		justify-content: flex-end;
		margin-top: 1.5rem;
		padding-top: 1rem;
		border-top: 1px solid #e2e8f0;
	}

	.cancel-btn,
	.submit-btn {
		padding: 0.75rem 1.5rem;
		border-radius: 8px;
		font-size: 0.95rem;
		font-weight: 600;
		cursor: pointer;
		transition: all 0.2s;
		border: none;
	}

	.cancel-btn {
		background: #f7fafc;
		color: #4a5568;
		border: 1px solid #e2e8f0;
	}

	.cancel-btn:hover {
		background: #edf2f7;
	}

	.submit-btn {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
	}

	.submit-btn:hover {
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
	}

	@media (max-width: 768px) {
		.page-header h1 {
			font-size: 1.5rem;
		}

		.stats-grid {
			grid-template-columns: repeat(2, 1fr);
		}

		.stat-card {
			padding: 1rem;
		}

		.stat-value {
			font-size: 1.5rem;
		}

		.dashboard-grid {
			grid-template-columns: 1fr;
		}

		.section-toolbar {
			flex-direction: column;
		}

		.search-group,
		.filter-group {
			min-width: 100%;
		}

		.actions-group {
			width: 100%;
		}

		.add-btn,
		.refresh-btn {
			flex: 1;
			justify-content: center;
		}

		.record-header {
			flex-direction: column;
			gap: 0.75rem;
		}

		.book-info {
			width: 100%;
		}

		.dates-section {
			grid-template-columns: 1fr;
		}

		.reader-section {
			flex-direction: column;
			align-items: flex-start;
		}

		.reader-section .reader-info {
			flex-direction: column;
			align-items: flex-start;
		}

		.record-actions {
			flex-direction: column;
		}

		.action-btn {
			width: 100%;
		}

		.readers-grid {
			grid-template-columns: 1fr;
		}

		.modal {
			max-width: 100%;
			border-radius: 12px;
		}

		.modal-header {
			padding: 1rem;
		}

		.borrow-form,
		.reader-form {
			padding: 1rem;
		}

		.form-actions {
			flex-direction: column-reverse;
		}

		.form-actions button {
			width: 100%;
		}
	}
</style>
