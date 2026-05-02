<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount, tick } from 'svelte';
	import Loading from '$lib/components/Loading.svelte';
	import Empty from '$lib/components/Empty.svelte';
	import Error from '$lib/components/Error.svelte';

	interface Book {
		id: string;
		isbn: string;
		title: string;
		author: string;
		publisher?: string;
		publishDate?: string;
		coverImage?: string;
		description?: string;
		category?: string;
		condition: 'NEW' | 'LIKE_NEW' | 'VERY_GOOD' | 'GOOD' | 'ACCEPTABLE';
		conditionNote?: string;
		shelfLocation?: string;
		purchasePrice?: number;
		sellingPrice?: number;
		stock: number;
		isAvailable: boolean;
		exists?: boolean;
	}

	let books: Book[] = [];
	let loading = true;
	let error: string | null = null;
	let isbnInput = '';
	let isSearchingISBN = false;
	let selectedBook: Book | null = null;
	let showAddModal = false;
	let batchMode = false;
	let batchBooks: Book[] = [];

	let formData = {
		isbn: '',
		title: '',
		author: '',
		publisher: '',
		publishDate: '',
		description: '',
		category: '',
		condition: 'GOOD' as Book['condition'],
		conditionNote: '',
		shelfLocation: '',
		purchasePrice: 0,
		sellingPrice: 0,
		stock: 1
	};

	const conditionOptions = [
		{ value: 'NEW', label: '全新' },
		{ value: 'LIKE_NEW', label: '几乎全新' },
		{ value: 'VERY_GOOD', label: '非常好' },
		{ value: 'GOOD', label: '良好' },
		{ value: 'ACCEPTABLE', label: '可接受' }
	];

	async function loadBooks() {
		loading = true;
		error = null;
		try {
			const response = await fetch('/api/books');
			const data = await response.json();
			if (data.success) {
				books = data.data;
			} else {
				error = data.error;
			}
		} catch (e) {
			error = '加载书籍列表失败';
		} finally {
			loading = false;
		}
	}

	async function searchISBN() {
		if (!isbnInput.trim()) return;
		
		isSearchingISBN = true;
		error = null;
		
		try {
			const response = await fetch(`/api/books/isbn/${isbnInput.trim()}`);
			const data = await response.json();
			
			if (data.success) {
				selectedBook = data.data;
				showAddModal = true;
				
				formData = {
					isbn: data.data.isbn || '',
					title: data.data.title || '',
					author: data.data.author || '',
					publisher: data.data.publisher || '',
					publishDate: data.data.publishDate || '',
					description: data.data.description || '',
					category: data.data.category || '',
					condition: (data.data.condition as Book['condition']) || 'GOOD',
					conditionNote: data.data.conditionNote || '',
					shelfLocation: data.data.shelfLocation || '',
					purchasePrice: data.data.purchasePrice || 0,
					sellingPrice: data.data.sellingPrice || 0,
					stock: 1
				};
				
				await tick();
				const titleInput = document.getElementById('title') as HTMLInputElement;
				if (titleInput && !data.data.exists) {
					titleInput.focus();
				}
			} else {
				error = data.error;
				showAddModal = true;
				formData = {
					isbn: isbnInput.trim(),
					title: '',
					author: '',
					publisher: '',
					publishDate: '',
					description: '',
					category: '',
					condition: 'GOOD',
					conditionNote: '',
					shelfLocation: '',
					purchasePrice: 0,
					sellingPrice: 0,
					stock: 1
				};
			}
		} catch (e) {
			error = 'ISBN 检索失败，请手动录入';
			showAddModal = true;
			formData.isbn = isbnInput.trim();
		} finally {
			isSearchingISBN = false;
		}
	}

	async function submitBook() {
		if (!formData.isbn || !formData.title || !formData.author) {
			error = 'ISBN、书名和作者为必填项';
			return;
		}

		try {
			const response = await fetch('/api/books', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify(formData)
			});

			const data = await response.json();

			if (data.success) {
				if (batchMode) {
					batchBooks.push({ ...formData, id: Date.now().toString(), isAvailable: true, stock: formData.stock } as Book);
					resetForm();
				} else {
					closeModal();
					await loadBooks();
				}
			} else {
				error = data.error;
			}
		} catch (e) {
			error = '保存书籍失败';
		}
	}

	async function submitBatch() {
		for (const book of batchBooks) {
			try {
				await fetch('/api/books', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json'
					},
					body: JSON.stringify(book)
				});
			} catch (e) {
				console.error('批量入库失败:', e);
			}
		}
		batchMode = false;
		batchBooks = [];
		closeModal();
		await loadBooks();
	}

	function resetForm() {
		formData = {
			isbn: '',
			title: '',
			author: '',
			publisher: '',
			publishDate: '',
			description: '',
			category: '',
			condition: 'GOOD',
			conditionNote: '',
			shelfLocation: '',
			purchasePrice: 0,
			sellingPrice: 0,
			stock: 1
		};
		isbnInput = '';
		selectedBook = null;
		error = null;
	}

	function closeModal() {
		showAddModal = false;
		resetForm();
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter') {
			e.preventDefault();
			searchISBN();
		}
	}

	function openManualAdd() {
		showAddModal = true;
		resetForm();
	}

	function removeBatchBook(index: number) {
		batchBooks.splice(index, 1);
	}

	onMount(() => {
		loadBooks();
		const isbnInputEl = document.getElementById('isbnSearch') as HTMLInputElement;
		if (isbnInputEl) {
			isbnInputEl.focus();
		}
	});

	function formatDate(dateStr: string | undefined) {
		if (!dateStr) return '-';
		return new Date(dateStr).toLocaleDateString('zh-CN');
	}

	function getConditionLabel(condition: string) {
		const option = conditionOptions.find(o => o.value === condition);
		return option ? option.label : condition;
	}
</script>

<div class="page-container">
	<div class="page-header">
		<h1>📖 书籍入库管理</h1>
		<p class="page-subtitle">支持 ISBN 扫码检索、自动填充信息、批量入库</p>
	</div>

	<div class="search-section">
		<div class="search-card">
			<div class="search-header">
				<span class="search-icon">🔍</span>
				<h3>ISBN 扫码检索</h3>
			</div>
			<p class="search-tip">使用扫码枪扫描 ISBN 条形码，或手动输入 ISBN 后按回车</p>
			<div class="search-input-group">
				<input
					id="isbnSearch"
					type="text"
					bind:value={isbnInput}
					placeholder="请扫描或输入 ISBN（示例：9787020176483）"
					on:keydown={handleKeydown}
					class="isbn-input"
					disabled={isSearchingISBN}
				/>
				<button
					on:click={searchISBN}
					disabled={isSearchingISBN || !isbnInput.trim()}
					class="search-btn"
				>
					{isSearchingISBN ? '检索中...' : '检索'}
				</button>
				<button on:click={openManualAdd} class="manual-btn">
					手动添加
				</button>
			</div>
		</div>
	</div>

	<div class="books-section">
		<div class="section-header">
			<h2>📚 库存书籍列表</h2>
			<div class="stats-badge">
				共 <strong>{books.length}</strong> 种书籍，<strong>{books.reduce((sum, b) => sum + b.stock, 0)}</strong> 册
			</div>
		</div>

		{#if loading}
			<Loading message="加载书籍列表..." />
		{:else if error}
			<Error message={error} retry={loadBooks} />
		{:else if books.length === 0}
			<Empty message="暂无书籍数据，请扫码录入" icon="📚" />
		{:else}
			<div class="books-grid">
				{#each books as book}
					<div class="book-card">
						<div class="book-cover">
							{#if book.coverImage}
								<img src={book.coverImage} alt={book.title} loading="lazy" />
							{:else}
								<span class="cover-placeholder">📕</span>
							{/if}
						</div>
						<div class="book-info">
							<h3 class="book-title" title={book.title}>{book.title}</h3>
							<p class="book-author">{book.author}</p>
							<div class="book-meta">
								<span class="meta-tag">{book.isbn}</span>
								<span class={`status-badge ${book.isAvailable && book.stock > 0 ? 'available' : 'unavailable'}`}>
									{book.isAvailable && book.stock > 0 ? '可借' : '不可借'}
								</span>
							</div>
							<div class="book-details">
								<div class="detail-item">
									<span class="detail-label">库存</span>
									<span class="detail-value">{book.stock} 册</span>
								</div>
								{#if book.shelfLocation}
									<div class="detail-item">
										<span class="detail-label">位置</span>
										<span class="detail-value">{book.shelfLocation}</span>
									</div>
								{/if}
								{#if book.condition}
									<div class="detail-item">
										<span class="detail-label">品相</span>
										<span class="detail-value">{getConditionLabel(book.condition)}</span>
									</div>
								{/if}
								{#if book.category}
									<div class="detail-item">
										<span class="detail-label">分类</span>
										<span class="detail-value">{book.category}</span>
									</div>
								{/if}
							</div>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>

{#if showAddModal}
	<div class="modal-overlay" on:click|self={closeModal}>
		<div class="modal">
			<div class="modal-header">
				<h2>{selectedBook?.exists ? '添加库存' : '添加新书籍'}</h2>
				<button on:click={closeModal} class="close-btn">&times;</button>
			</div>

			{#if selectedBook?.exists}
				<div class="existing-book-notice">
					<span class="notice-icon">ℹ️</span>
					<p>该 ISBN 书籍已存在，将增加库存数量</p>
				</div>
			{/if}

			{#if error && !showAddModal}
				<div class="error-message">{error}</div>
			{/if}

			<form class="book-form" on:submit|preventDefault={submitBook}>
				<div class="form-row">
					<div class="form-group">
						<label for="isbn">ISBN <span class="required">*</span></label>
						<input
							id="isbn"
							type="text"
							bind:value={formData.isbn}
							placeholder="请输入 ISBN"
							required
						/>
					</div>
					<div class="form-group">
						<label for="stock">入库数量</label>
						<input
							id="stock"
							type="number"
							min="1"
							bind:value={formData.stock}
						/>
					</div>
				</div>

				<div class="form-row">
					<div class="form-group full">
						<label for="title">书名 <span class="required">*</span></label>
						<input
							id="title"
							type="text"
							bind:value={formData.title}
							placeholder="请输入书名"
							required
						/>
					</div>
				</div>

				<div class="form-row">
					<div class="form-group">
						<label for="author">作者 <span class="required">*</span></label>
						<input
							id="author"
							type="text"
							bind:value={formData.author}
							placeholder="请输入作者"
							required
						/>
					</div>
					<div class="form-group">
						<label for="publisher">出版社</label>
						<input
							id="publisher"
							type="text"
							bind:value={formData.publisher}
							placeholder="请输入出版社"
						/>
					</div>
				</div>

				<div class="form-row">
					<div class="form-group">
						<label for="publishDate">出版日期</label>
						<input
							id="publishDate"
							type="date"
							bind:value={formData.publishDate}
						/>
					</div>
					<div class="form-group">
						<label for="category">分类</label>
						<input
							id="category"
							type="text"
							bind:value={formData.category}
							placeholder="如：文学、小说、技术"
						/>
					</div>
				</div>

				<div class="form-row">
					<div class="form-group">
						<label for="condition">品相评级</label>
						<select id="condition" bind:value={formData.condition}>
							{#each conditionOptions as opt}
								<option value={opt.value}>{opt.label}</option>
							{/each}
						</select>
					</div>
					<div class="form-group">
						<label for="shelfLocation">上架位置</label>
						<input
							id="shelfLocation"
							type="text"
							bind:value={formData.shelfLocation}
							placeholder="如：A-03-02"
						/>
					</div>
				</div>

				<div class="form-row">
					<div class="form-group">
						<label for="purchasePrice">收购价格（元）</label>
						<input
							id="purchasePrice"
							type="number"
							step="0.01"
							min="0"
							bind:value={formData.purchasePrice}
						/>
					</div>
					<div class="form-group">
						<label for="sellingPrice">售价/押金（元）</label>
						<input
							id="sellingPrice"
							type="number"
							step="0.01"
							min="0"
							bind:value={formData.sellingPrice}
						/>
					</div>
				</div>

				<div class="form-group full">
					<label for="description">书籍简介</label>
					<textarea
						id="description"
						bind:value={formData.description}
						placeholder="请输入书籍简介"
						rows="3"
					/>
				</div>

				<div class="form-group full">
					<label for="conditionNote">品相备注</label>
					<input
						id="conditionNote"
						type="text"
						bind:value={formData.conditionNote}
						placeholder="如：扉页有轻微折痕、少量批注"
					/>
				</div>

				{#if error}
					<div class="error-message">{error}</div>
				{/if}

				<div class="form-actions">
					<button type="button" on:click={closeModal} class="cancel-btn">取消</button>
					{#if batchMode}
						<button type="button" on:click={submitBook} class="add-to-batch-btn">
							加入批量列表
						</button>
					{/if}
					<button type="submit" class="submit-btn">
						{selectedBook?.exists ? '增加库存' : '添加入库'}
					</button>
				</div>
			</form>

			{#if batchMode && batchBooks.length > 0}
				<div class="batch-section">
					<h4>批量入库列表 ({batchBooks.length})</h4>
					<div class="batch-list">
						{#each batchBooks as book, index}
							<div class="batch-item">
								<span>{book.title} - {book.isbn} (x{book.stock})</span>
								<button on:click={() => removeBatchBook(index)} class="remove-btn">×</button>
							</div>
						{/each}
					</div>
					<button on:click={submitBatch} class="submit-batch-btn">
						确认批量入库
					</button>
				</div>
			{/if}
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

	.search-section {
		margin-bottom: 1.5rem;
	}

	.search-card {
		background: white;
		border-radius: 12px;
		padding: 1.5rem;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
	}

	.search-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
	}

	.search-icon {
		font-size: 1.25rem;
	}

	.search-header h3 {
		font-size: 1rem;
		color: #2d3748;
	}

	.search-tip {
		color: #718096;
		font-size: 0.875rem;
		margin-bottom: 1rem;
	}

	.search-input-group {
		display: flex;
		gap: 0.75rem;
		flex-wrap: wrap;
	}

	.isbn-input {
		flex: 1;
		min-width: 250px;
		padding: 0.75rem 1rem;
		border: 2px solid #e2e8f0;
		border-radius: 8px;
		font-size: 1rem;
		transition: border-color 0.2s, box-shadow 0.2s;
	}

	.isbn-input:focus {
		outline: none;
		border-color: #667eea;
		box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
	}

	.isbn-input:disabled {
		background-color: #f7fafc;
	}

	.search-btn {
		padding: 0.75rem 1.5rem;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
		border: none;
		border-radius: 8px;
		font-size: 0.95rem;
		font-weight: 600;
		cursor: pointer;
		transition: transform 0.2s, box-shadow 0.2s;
		white-space: nowrap;
	}

	.search-btn:hover:not(:disabled) {
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
	}

	.search-btn:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.manual-btn {
		padding: 0.75rem 1.5rem;
		background: #f7fafc;
		color: #4a5568;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		font-size: 0.95rem;
		font-weight: 500;
		cursor: pointer;
		transition: background 0.2s;
		white-space: nowrap;
	}

	.manual-btn:hover {
		background: #edf2f7;
	}

	.books-section {
		background: white;
		border-radius: 12px;
		padding: 1.5rem;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
	}

	.section-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1.25rem;
		flex-wrap: wrap;
		gap: 1rem;
	}

	.section-header h2 {
		font-size: 1.25rem;
		color: #2d3748;
	}

	.stats-badge {
		font-size: 0.9rem;
		color: #718096;
		background: #f7fafc;
		padding: 0.5rem 1rem;
		border-radius: 6px;
	}

	.stats-badge strong {
		color: #667eea;
	}

	.books-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: 1.25rem;
	}

	.book-card {
		display: flex;
		gap: 1rem;
		padding: 1rem;
		border: 1px solid #e2e8f0;
		border-radius: 10px;
		transition: box-shadow 0.2s, transform 0.2s;
	}

	.book-card:hover {
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
		transform: translateY(-2px);
	}

	.book-cover {
		width: 80px;
		height: 110px;
		flex-shrink: 0;
		border-radius: 6px;
		overflow: hidden;
		background: #f7fafc;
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
		font-size: 2.5rem;
		opacity: 0.5;
	}

	.book-info {
		flex: 1;
		min-width: 0;
	}

	.book-title {
		font-size: 1rem;
		font-weight: 600;
		color: #2d3748;
		margin-bottom: 0.25rem;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.book-author {
		font-size: 0.875rem;
		color: #718096;
		margin-bottom: 0.5rem;
	}

	.book-meta {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
		flex-wrap: wrap;
	}

	.meta-tag {
		font-size: 0.75rem;
		color: #718096;
		background: #f7fafc;
		padding: 0.25rem 0.5rem;
		border-radius: 4px;
		font-family: monospace;
	}

	.status-badge {
		font-size: 0.75rem;
		font-weight: 500;
		padding: 0.25rem 0.5rem;
		border-radius: 4px;
	}

	.status-badge.available {
		background: #c6f6d5;
		color: #22543d;
	}

	.status-badge.unavailable {
		background: #fed7d7;
		color: #742a2a;
	}

	.book-details {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 0.5rem;
	}

	.detail-item {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
	}

	.detail-label {
		font-size: 0.7rem;
		color: #a0aec0;
	}

	.detail-value {
		font-size: 0.85rem;
		color: #4a5568;
		font-weight: 500;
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
		max-width: 700px;
		max-height: 90vh;
		overflow-y: auto;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
	}

	.modal-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1.5rem;
		border-bottom: 1px solid #e2e8f0;
		position: sticky;
		top: 0;
		background: white;
		z-index: 1;
	}

	.modal-header h2 {
		font-size: 1.25rem;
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

	.existing-book-notice {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 1rem 1.5rem;
		background: #ebf8ff;
		border-bottom: 1px solid #bee3f8;
	}

	.notice-icon {
		font-size: 1.25rem;
	}

	.existing-book-notice p {
		color: #2c5282;
		font-size: 0.9rem;
	}

	.book-form {
		padding: 1.5rem;
	}

	.form-row {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 1rem;
		margin-bottom: 1rem;
	}

	.form-group {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
	}

	.form-group.full {
		grid-column: 1 / -1;
	}

	.form-group label {
		font-size: 0.875rem;
		font-weight: 500;
		color: #4a5568;
	}

	.required {
		color: #e53e3e;
	}

	.form-group input,
	.form-group select,
	.form-group textarea {
		padding: 0.625rem 0.875rem;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		font-size: 0.9rem;
		transition: border-color 0.2s, box-shadow 0.2s;
		background: white;
	}

	.form-group input:focus,
	.form-group select:focus,
	.form-group textarea:focus {
		outline: none;
		border-color: #667eea;
		box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
	}

	.form-group textarea {
		resize: vertical;
		min-height: 80px;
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
	.submit-btn,
	.add-to-batch-btn {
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

	.add-to-batch-btn {
		background: #edf2f7;
		color: #4a5568;
	}

	.add-to-batch-btn:hover {
		background: #e2e8f0;
	}

	.submit-btn {
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
	}

	.submit-btn:hover {
		transform: translateY(-1px);
		box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
	}

	.batch-section {
		padding: 1rem 1.5rem;
		background: #f7fafc;
		border-top: 1px solid #e2e8f0;
	}

	.batch-section h4 {
		font-size: 0.95rem;
		color: #4a5568;
		margin-bottom: 0.75rem;
	}

	.batch-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin-bottom: 1rem;
	}

	.batch-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.5rem 0.75rem;
		background: white;
		border-radius: 6px;
		font-size: 0.85rem;
	}

	.remove-btn {
		width: 24px;
		height: 24px;
		border: none;
		background: #fed7d7;
		color: #c53030;
		border-radius: 50%;
		cursor: pointer;
		font-size: 1rem;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.submit-batch-btn {
		width: 100%;
		padding: 0.75rem;
		background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
		color: white;
		border: none;
		border-radius: 8px;
		font-size: 0.95rem;
		font-weight: 600;
		cursor: pointer;
	}

	@media (max-width: 768px) {
		.page-header h1 {
			font-size: 1.5rem;
		}

		.search-input-group {
			flex-direction: column;
		}

		.isbn-input {
			min-width: 100%;
		}

		.search-btn,
		.manual-btn {
			width: 100%;
			justify-content: center;
		}

		.section-header {
			flex-direction: column;
			align-items: flex-start;
		}

		.books-grid {
			grid-template-columns: 1fr;
		}

		.book-card {
			flex-direction: column;
		}

		.book-cover {
			width: 100%;
			height: 150px;
		}

		.form-row {
			grid-template-columns: 1fr;
		}

		.form-actions {
			flex-wrap: wrap;
		}

		.form-actions button {
			flex: 1;
			min-width: 100px;
		}

		.modal {
			max-height: 95vh;
			border-radius: 12px;
		}

		.modal-header {
			padding: 1rem;
		}

		.book-form {
			padding: 1rem;
		}
	}
</style>
