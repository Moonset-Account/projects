'use client';

import { useState, useEffect } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Warehouse } from '@/types';
import { Package, ChevronDown, Check } from 'lucide-react';

export function WarehouseFilter() {
  const { state, setWarehouseFilter } = useAppContext();
  const { warehouseFilter } = state.filters;
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const response = await fetch('/api/warehouses?isActive=true');
        if (response.ok) {
          const data = await response.json();
          setWarehouses(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch warehouses:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWarehouses();
  }, []);

  const selectedWarehouse = warehouses.find(w => w.id === warehouseFilter);
  const displayLabel = warehouseFilter === 'all' ? '全部仓库' : selectedWarehouse?.name || '全部仓库';

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-gray-400">
        <Package className="w-4 h-4" />
        <span className="text-sm">加载仓库...</span>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-gray-600">
          <Package className="w-4 h-4" />
          <span className="text-sm font-medium">仓库:</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm hover:border-gray-300 transition-colors"
        >
          <span className="text-gray-700">{displayLabel}</span>
          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          <button
            onClick={() => {
              setWarehouseFilter('all');
              setIsOpen(false);
            }}
            className={`w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors ${
              warehouseFilter === 'all' ? 'text-blue-600 bg-blue-50' : 'text-gray-700'
            }`}
          >
            <span>全部仓库</span>
            {warehouseFilter === 'all' && <Check className="w-4 h-4" />}
          </button>
          <div className="border-t border-gray-100" />
          {warehouses.map((warehouse) => (
            <button
              key={warehouse.id}
              onClick={() => {
                setWarehouseFilter(warehouse.id);
                setIsOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors ${
                warehouseFilter === warehouse.id ? 'text-blue-600 bg-blue-50' : 'text-gray-700'
              }`}
            >
              <div className="text-left">
                <div className="font-medium">{warehouse.name}</div>
                <div className="text-xs text-gray-500">{warehouse.code} {warehouse.location && `- ${warehouse.location}`}</div>
              </div>
              {warehouseFilter === warehouse.id && <Check className="w-4 h-4" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
