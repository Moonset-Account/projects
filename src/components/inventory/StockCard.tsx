import { FlowerMaterialWithSupplier } from '@/lib/types';

interface StockCardProps {
  material: FlowerMaterialWithSupplier;
  onAddStock?: (material: FlowerMaterialWithSupplier) => void;
  onRecordWastage?: (material: FlowerMaterialWithSupplier) => void;
}

export default function StockCard({
  material,
  onAddStock,
  onRecordWastage,
}: StockCardProps) {
  const isLowStock = material.currentStock <= material.minStockLevel;
  const stockPercentage = material.minStockLevel > 0
    ? Math.min((material.currentStock / material.minStockLevel) * 100, 150)
    : 100;

  return (
    <div className={`card ${isLowStock ? 'border-red-300' : ''}`}>
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-semibold text-gray-900">{material.name}</h3>
            <p className="text-xs text-gray-500">
              {material.category} · {material.supplier?.name || '无供货商'}
            </p>
          </div>
          {isLowStock && (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              库存不足
            </span>
          )}
        </div>

        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className={`text-lg font-bold ${isLowStock ? 'stock-low' : 'stock-normal'}`}>
              {material.currentStock} {material.unit}
            </span>
            <span className="text-xs text-gray-500">
              最低库存: {material.minStockLevel} {material.unit}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                stockPercentage <= 50
                  ? 'bg-red-500'
                  : stockPercentage <= 100
                  ? 'bg-yellow-500'
                  : 'bg-green-500'
              }`}
              style={{ width: `${Math.min(stockPercentage, 100)}%` }}
            ></div>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm">
          {material.unitPrice && (
            <span className="text-gray-500">
              单价: ¥{material.unitPrice.toFixed(2)}/{material.unit}
            </span>
          )}
          <div className="flex items-center space-x-2">
            {onAddStock && (
              <button
                onClick={() => onAddStock(material)}
                className="text-xs text-accent-600 hover:text-accent-700 font-medium"
              >
                + 进货
              </button>
            )}
            {onRecordWastage && (
              <button
                onClick={() => onRecordWastage(material)}
                className="text-xs text-red-600 hover:text-red-700 font-medium"
              >
                损耗
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
