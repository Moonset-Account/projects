'use client';

import { Shelf, Inventory, SKU } from '@prisma/client';
import { ShelfStatus } from '@/lib/constants';
import StatusBadge from './StatusBadge';

interface ShelfMapProps {
  shelves: (Shelf & {
    inventory?: (Inventory & {
      sku?: SKU | null;
    }) | null;
  })[];
  selectedZone?: string;
  onShelfClick?: (shelf: Shelf) => void;
  selectedShelfId?: string;
  highlightedSkuId?: string;
}

type ShelfWithInventory = Shelf & {
  inventory?: (Inventory & {
    sku?: SKU | null;
  }) | null;
};

export default function ShelfMap({
  shelves,
  selectedZone,
  onShelfClick,
  selectedShelfId,
  highlightedSkuId,
}: ShelfMapProps) {
  // 获取所有区域
  const zones = Array.from(new Set(shelves.map((s) => s.zone))).sort();
  const currentZone = selectedZone || zones[0];

  // 筛选当前区域的货架
  const zoneShelves = shelves.filter((s) => s.zone === currentZone);

  // 按行和列分组
  const rows = Array.from(new Set(zoneShelves.map((s) => s.row))).sort((a, b) => a - b);
  const cols = Array.from(new Set(zoneShelves.map((s) => s.col))).sort((a, b) => a - b);

  // 创建货架矩阵
  const shelfMatrix: (ShelfWithInventory | undefined)[][] = [];
  rows.forEach((row, rowIndex) => {
    const rowShelves: (ShelfWithInventory | undefined)[] = [];
    cols.forEach((col) => {
      const shelf = zoneShelves.find((s) => s.row === row && s.col === col);
      rowShelves.push(shelf);
    });
    shelfMatrix.push(rowShelves);
  });

  // 计算货架状态颜色
  const getShelfColor = (shelf: ShelfWithInventory) => {
    if (shelf.status !== ShelfStatus.ACTIVE) {
      return 'bg-gray-200';
    }

    const inventory = shelf.inventory;
    if (!inventory || !inventory.skuId) {
      return 'bg-gray-100';
    }

    // 高亮特定 SKU
    if (highlightedSkuId && inventory.skuId === highlightedSkuId) {
      return 'bg-yellow-300 ring-2 ring-yellow-500';
    }

    // 库存状态
    if (inventory.quantity <= 0) {
      return 'bg-red-100';
    }
    if (inventory.quantity <= inventory.minThreshold) {
      return 'bg-orange-100';
    }
    return 'bg-green-50';
  };

  // 统计信息
  const zoneStats = {
    total: zoneShelves.length,
    active: zoneShelves.filter((s) => s.status === ShelfStatus.ACTIVE).length,
    occupied: zoneShelves.filter((s) => s.inventory?.skuId).length,
    lowStock: zoneShelves.filter((s) => {
      const inv = s.inventory;
      return inv && inv.skuId && inv.quantity <= inv.minThreshold;
    }).length,
  };

  return (
    <div className="space-y-4">
      {/* 区域选择器 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-700">选择区域：</span>
          <div className="flex space-x-1">
            {zones.map((zone) => (
              <button
                key={zone}
                onClick={() => {}}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  zone === currentZone
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {zone}区
              </button>
            ))}
          </div>
        </div>

        {/* 统计信息 */}
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded bg-gray-200" />
            <span className="text-gray-600">停用: {zoneStats.total - zoneStats.active}</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded bg-gray-100" />
            <span className="text-gray-600">空: {zoneStats.active - zoneStats.occupied}</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded bg-orange-100" />
            <span className="text-gray-600">低库存: {zoneStats.lowStock}</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 rounded bg-green-50" />
            <span className="text-gray-600">正常: {zoneStats.occupied - zoneStats.lowStock}</span>
          </div>
        </div>
      </div>

      {/* 货架地图 */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        {/* 列标签 */}
        <div className="flex mb-2">
          <div className="w-16" /> {/* 行标签占位 */}
          <div className="flex-1 flex">
            {cols.map((col) => (
              <div key={col} className="flex-1 text-center text-xs text-gray-500 font-medium">
                {String(col).padStart(2, '0')}
              </div>
            ))}
          </div>
        </div>

        {/* 货架网格 */}
        {shelfMatrix.map((row, rowIndex) => (
          <div key={rows[rowIndex]} className="flex items-center mb-2">
            {/* 行标签 */}
            <div className="w-16 text-right pr-3 text-xs text-gray-500 font-medium">
              第{rows[rowIndex]}排
            </div>

            {/* 货架单元格 */}
            <div className="flex-1 flex gap-2">
              {row.map((shelf, colIndex) => {
                if (!shelf) {
                  return (
                    <div key={colIndex} className="flex-1 aspect-square bg-gray-50 rounded-lg" />
                  );
                }

                const isSelected = selectedShelfId === shelf.id;
                const isHighlighted =
                  highlightedSkuId &&
                  shelf.inventory?.skuId === highlightedSkuId;

                return (
                  <div
                    key={shelf.id}
                    onClick={() => onShelfClick?.(shelf)}
                    className={`flex-1 shelf-cell ${getShelfColor(shelf)} ${
                      isSelected ? 'ring-2 ring-primary-500' : ''
                    } ${
                      isHighlighted ? 'ring-2 ring-yellow-500' : ''
                    } ${shelf.status !== ShelfStatus.ACTIVE ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
                  >
                    <span className="text-xs font-semibold text-gray-700">
                      {shelf.code.split('-').slice(1).join('-')}
                    </span>
                    {shelf.inventory?.sku && (
                      <span className="text-xs text-gray-500 truncate w-full px-1 text-center">
                        {shelf.inventory.quantity}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* 选中货架详情 */}
      {selectedShelfId && (() => {
        const selectedShelf = shelves.find((s) => s.id === selectedShelfId);
        if (!selectedShelf) return null;

        return (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              货架详情 - {selectedShelf.code}
            </h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-1">
                <span className="text-xs text-gray-500">货架编码</span>
                <p className="font-medium text-gray-900">{selectedShelf.code}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-gray-500">区域</span>
                <p className="font-medium text-gray-900">{selectedShelf.zone}区</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-gray-500">状态</span>
                <div>
                  <StatusBadge status={selectedShelf.status} type="shelf" />
                </div>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-gray-500">位置</span>
                <p className="font-medium text-gray-900">
                  第{selectedShelf.row}排 第{selectedShelf.col}列
                </p>
              </div>
            </div>

            {selectedShelf.inventory?.sku ? (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <h4 className="text-sm font-medium text-gray-700 mb-3">库存信息</h4>
                <div className="grid grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <span className="text-xs text-gray-500">SKU</span>
                    <p className="font-medium text-gray-900">
                      {selectedShelf.inventory.sku.skuCode}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-gray-500">商品名称</span>
                    <p className="font-medium text-gray-900">
                      {selectedShelf.inventory.sku.name}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-gray-500">当前库存</span>
                    <p
                      className={`font-medium ${
                        selectedShelf.inventory.quantity <=
                        selectedShelf.inventory.minThreshold
                          ? 'text-red-600'
                          : 'text-gray-900'
                      }`}
                    >
                      {selectedShelf.inventory.quantity}{' '}
                      {selectedShelf.inventory.sku.unit}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-gray-500">库存阈值</span>
                    <p className="font-medium text-gray-900">
                      最低: {selectedShelf.inventory.minThreshold} / 最大:{' '}
                      {selectedShelf.inventory.maxCapacity}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-gray-500 text-sm">该货架位暂无绑定的 SKU</p>
              </div>
            )}
          </div>
        );
      })()}
    </div>
  );
}
