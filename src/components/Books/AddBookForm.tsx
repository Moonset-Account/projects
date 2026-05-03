import React, { useState } from 'react';
import type { Book } from '../../lib/types';

interface AddBookFormProps {
  onSubmit: (book: Omit<Book, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
  existingTags: string[];
}

const AddBookForm: React.FC<AddBookFormProps> = ({ onSubmit, onCancel, isLoading, existingTags }) => {
  const [formData, setFormData] = useState({
    isbn: '',
    title: '',
    author: '',
    publisher: '',
    publish_date: '',
    tags: '',
    description: '',
  });
  
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.isbn.trim()) {
      newErrors.isbn = 'ISBN 不能为空';
    } else if (!/^\d{10,13}$/.test(formData.isbn.replace(/-/g, ''))) {
      newErrors.isbn = 'ISBN 格式不正确（应为10或13位数字）';
    }
    
    if (!formData.title.trim()) {
      newErrors.title = '书名不能为空';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    const allTags = [...selectedTags, ...formData.tags.split(',').filter(Boolean).map(t => t.trim())];
    const uniqueTags = [...new Set(allTags)].join(',');
    
    await onSubmit({
      isbn: formData.isbn.replace(/-/g, ''),
      title: formData.title.trim(),
      author: formData.author.trim() || null,
      publisher: formData.publisher.trim() || null,
      publish_date: formData.publish_date || null,
      tags: uniqueTags || null,
      description: formData.description.trim() || null,
      cover_url: null,
      status: 'available',
    });
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100">
      <div className="px-6 py-4 border-b border-gray-100">
        <h3 className="text-lg font-medium text-gray-900">添加新图书</h3>
        <p className="text-sm text-gray-500 mt-1">填写图书信息，支持 ISBN 扫码录入</p>
      </div>
      
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* ISBN 输入 - 支持扫码 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            ISBN <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={formData.isbn}
              onChange={(e) => setFormData(prev => ({ ...prev, isbn: e.target.value }))}
              placeholder="请输入或扫描 ISBN"
              className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.isbn ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            <button
              type="button"
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium flex items-center gap-1"
              onClick={() => {
                // 这里可以集成扫码功能
                alert('扫码功能：在移动端可调用摄像头扫描 ISBN 条形码');
              }}
            >
              <span>📱</span>
              <span className="hidden sm:inline">扫码</span>
            </button>
          </div>
          {errors.isbn && <p className="mt-1 text-sm text-red-600">{errors.isbn}</p>}
        </div>

        {/* 书名 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            书名 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="请输入书名"
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              errors.title ? 'border-red-300' : 'border-gray-300'
            }`}
          />
          {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
        </div>

        {/* 作者和出版社 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">作者</label>
            <input
              type="text"
              value={formData.author}
              onChange={(e) => setFormData(prev => ({ ...prev, author: e.target.value }))}
              placeholder="请输入作者"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">出版社</label>
            <input
              type="text"
              value={formData.publisher}
              onChange={(e) => setFormData(prev => ({ ...prev, publisher: e.target.value }))}
              placeholder="请输入出版社"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* 出版日期 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">出版日期</label>
            <input
              type="date"
              value={formData.publish_date}
              onChange={(e) => setFormData(prev => ({ ...prev, publish_date: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* 标签 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">标签</label>
          
          {/* 现有标签选择 */}
          {existingTags.length > 0 && (
            <div className="mb-3">
              <p className="text-xs text-gray-500 mb-2">选择现有标签：</p>
              <div className="flex flex-wrap gap-2">
                {existingTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      selectedTags.includes(tag)
                        ? 'bg-blue-100 text-blue-700 border border-blue-300'
                        : 'bg-gray-100 text-gray-600 border border-transparent hover:bg-gray-200'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {/* 自定义标签输入 */}
          <input
            type="text"
            value={formData.tags}
            onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
            placeholder="输入新标签，多个标签用逗号分隔"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <p className="mt-1 text-xs text-gray-500">例如：小说, 文学, 经典</p>
        </div>

        {/* 描述 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">简介</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="请输入图书简介（可选）"
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* 按钮 */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium disabled:opacity-50"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium disabled:opacity-50 flex items-center gap-2"
          >
            {isLoading && (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            {isLoading ? '保存中...' : '添加图书'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddBookForm;
