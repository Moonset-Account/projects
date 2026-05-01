'use client';

import { useState, useRef, useEffect } from 'react';
import { useAppContext } from '@/context/AppContext';
import { SKU } from '@/types';
import { Search, X, Check, Package2, ChevronDown } from 'lucide-react';

export function SKUFilter() {
  const { state, toggleSku, setSelectedSkus } = useAppContext();
  const { selectedSkus, skus } = state.filters;
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredSkus = (state.skus || []).filter((sku) =>
    sku.skuCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sku.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedCount = selectedSkus.length;
  const displayLabel =
    selectedCount === 0
      ? '全部 SKU'
      : selectedCount === state.skus.length
      ? '全部已选'
      : `已选 ${selectedCount} 个`;

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-gray-600">
          <Package2 className="w-4 h-4" />
          <span className="text-sm font-medium">SKU:</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm hover:border-gray-300 transition-colors min-w-[140px]"
        >
          <span className="text-gray-700 truncate">{displayLabel}</span>
          {selectedCount > 0 && (
            <span className="inline-flex items-center justify-center px-2 py-0.5 text-xs font-medium text-white bg-blue-500 rounded-full">
              {selectedCount}
            </span>
          )}
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          <div className="p-3 border-b border-gray-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索 SKU 编码或名称..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border-b border-gray-100">
            <span className="text-xs text-gray-500">
              共 {filteredSkus.length} 个 SKU
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedSkus(filteredSkus.map(s => s.id))}
                className="text-xs text-blue-600 hover:text-blue-700"
              >
                全选
              </button>
              <button
                onClick={() => setSelectedSkus([])}
                className="text-xs text-gray-500 hover:text-gray-600"
              >
                清空
              </button>
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto">
            {filteredSkus.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-500 text-sm">
                未找到匹配的 SKU
              </div>
            ) : (
              filteredSkus.map((sku) => {
                const isSelected = selectedSkus.includes(sku.id);
                return (
                  <button
                    key={sku.id}
                    onClick={() => toggleSku(sku.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm hover:bg-gray-50 transition-colors ${
                      isSelected ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div
                      className={`w-5 h-5 border-2 rounded flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-blue-500 border-blue-500'
                          : 'border-gray-300'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <div className="text-left flex-1 min-w-0">
                      <div className={`font-medium truncate ${
                        isSelected ? 'text-blue-600' : 'text-gray-900'
                      }`}>
                        {sku.skuCode}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {sku.name}
                      </div>
                    </div>
                    {sku.category && (
                      <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded-full flex-shrink-0">
                        {sku.category}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
