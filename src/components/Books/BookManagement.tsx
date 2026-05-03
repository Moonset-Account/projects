import React, { useState, useEffect, useCallback } from 'react';
import type { Book } from '../../lib/types';
import { Loading, Empty, Error } from '../Status';
import SearchFilter from './SearchFilter';
import BookList from './BookList';
import AddBookForm from './AddBookForm';
import BorrowForm from './BorrowForm';

type ViewMode = 'list' | 'addBook' | 'borrowBook';

const BookManagement: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [displayMode, setDisplayMode] = useState<ViewMode>('list');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [formLoading, setFormLoading] = useState(false);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  
  // 筛选参数
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [tagsFilter, setTagsFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  // 获取图书列表
  const fetchBooks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams();
      if (searchQuery) params.append('query', searchQuery);
      if (statusFilter) params.append('status', statusFilter);
      if (tagsFilter) params.append('tags', tagsFilter);
      params.append('page', page.toString());
      params.append('pageSize', '20');
      
      const response = await fetch(`/api/books?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setBooks(data.data.books);
        setTotal(data.data.total);
      } else {
        setError(data.error || '加载失败');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '网络错误');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter, tagsFilter, page]);

  // 获取所有标签
  const fetchTags = useCallback(async () => {
    try {
      const response = await fetch('/api/books');
      const data = await response.json();
      
      if (data.success) {
        const allBooks = data.data.books as Book[];
        const tagsSet = new Set<string>();
        allBooks.forEach(book => {
          if (book.tags) {
            book.tags.split(',').forEach(tag => {
              const trimmedTag = tag.trim();
              if (trimmedTag) tagsSet.add(trimmedTag);
            });
          }
        });
        setAvailableTags(Array.from(tagsSet).sort());
      }
    } catch (err) {
      console.error('获取标签失败:', err);
    }
  }, []);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  useEffect(() => {
    fetchTags();
  }, [fetchTags]);

  // 处理添加图书
  const handleAddBook = async (bookData: Omit<Book, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      setFormLoading(true);
      
      const response = await fetch('/api/books', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookData),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setFormSuccess('图书添加成功！');
        setTimeout(() => {
          setFormSuccess(null);
          setDisplayMode('list');
          fetchBooks();
          fetchTags();
        }, 1500);
      } else {
        throw new Error(data.error || '添加失败');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '添加失败');
    } finally {
      setFormLoading(false);
    }
  };

  // 处理借阅登记
  const handleBorrow = async (borrowData: {
    borrowerName: string;
    borrowerPhone: string;
    borrowerEmail: string;
    borrowerAddress: string;
    dueDays: number;
    depositAmount: number;
  }) => {
    if (!selectedBook) return;
    
    try {
      setFormLoading(true);
      
      const response = await fetch('/api/loans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bookId: selectedBook.id,
          borrowerName: borrowData.borrowerName,
          borrowerPhone: borrowData.borrowerPhone,
          borrowerEmail: borrowData.borrowerEmail,
          borrowerAddress: borrowData.borrowerAddress,
          dueDays: borrowData.dueDays,
          depositAmount: borrowData.depositAmount,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setFormSuccess('借阅登记成功！');
        setTimeout(() => {
          setFormSuccess(null);
          setDisplayMode('list');
          setSelectedBook(null);
          fetchBooks();
        }, 1500);
      } else {
        throw new Error(data.error || '登记失败');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '登记失败');
    } finally {
      setFormLoading(false);
    }
  };

  // 处理借阅按钮点击
  const handleBorrowClick = (book: Book) => {
    setSelectedBook(book);
    setDisplayMode('borrowBook');
  };

  // 处理取消
  const handleCancel = () => {
    setDisplayMode('list');
    setSelectedBook(null);
    setError(null);
    setFormSuccess(null);
  };

  // 成功提示
  if (formSuccess) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">{formSuccess}</h3>
        <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // 添加图书表单
  if (displayMode === 'addBook') {
    return (
      <div className="max-w-2xl mx-auto">
        <AddBookForm
          onSubmit={handleAddBook}
          onCancel={handleCancel}
          isLoading={formLoading}
          existingTags={availableTags}
        />
      </div>
    );
  }

  // 借阅登记表单
  if (displayMode === 'borrowBook' && selectedBook) {
    return (
      <div className="max-w-2xl mx-auto">
        <BorrowForm
          book={selectedBook}
          onSubmit={handleBorrow}
          onCancel={handleCancel}
          isLoading={formLoading}
        />
      </div>
    );
  }

  // 列表视图
  return (
    <div>
      {/* 搜索和筛选 */}
      <SearchFilter
        onSearch={(query) => {
          setSearchQuery(query);
          setPage(1);
        }}
        onStatusChange={(status) => {
          setStatusFilter(status);
          setPage(1);
        }}
        onTagsChange={(tags) => {
          setTagsFilter(tags);
          setPage(1);
        }}
        onViewModeChange={setViewMode}
        onAddBook={() => setDisplayMode('addBook')}
        viewMode={viewMode}
        availableTags={availableTags}
      />

      {/* 错误提示 */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm text-red-700">{error}</span>
          </div>
        </div>
      )}

      {/* 图书列表 */}
      <BookList
        books={books}
        loading={loading}
        error={error}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onBorrow={handleBorrowClick}
        onRefresh={fetchBooks}
      />

      {/* 分页 */}
      {total > 0 && (
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            共 {total} 本图书
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1 || loading}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              上一页
            </button>
            <span className="px-3 py-1.5 text-sm text-gray-600">
              第 {page} 页
            </span>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={books.length < 20 || loading}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              下一页
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookManagement;
