import { FlowerMaterialWithSupplier } from '@/lib/types';

interface PurchaseSuggestionProps {
  lowStockMaterials: FlowerMaterialWithSupplier[];
  onAddStock?: (material: FlowerMaterialWithSupplier) => void;
}

export default function PurchaseSuggestion({
  lowStockMaterials,
  onAddStock,
}: PurchaseSuggestionProps) {
  if (lowStockMaterials.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p className="text-gray-600 font-medium">所有花材库存充足</p>
        <p className="text-sm text-gray-500 mt-1">暂无需要采购的花材</p>
      </div>
    );
  }

  const calculateSuggestedQuantity = (material: FlowerMaterialWithSupplier) => {
    const deficit = material.minStockLevel - material.currentStock;
    return Math.max(deficit + 20, material.minStockLevel * 1.5);
  };

  return (
    <div className="space-y-3">
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
        <div className="flex items-start">
          <svg className="w-5 h-5 text-red-600 mt-0.5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <div>
            <h4 className="font-medium text-red-800">库存预警</h4>
            <p className="text-sm text-red-600">
              有 {lowStockMaterials.length} 种花材库存不足最低警戒线
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {lowStockMaterials.map((material) => {
          const suggestedQty = calculateSuggestedQuantity(material);
          const estimatedCost = material.unitPrice
            ? (material.unitPrice * suggestedQty).toFixed(2)
            : null;

          return (
            <div
              key={material.id}
              className="border border-red-200 bg-red-50 rounded-lg p-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <h5 className="font-semibold text-gray-900">{material.name}</h5>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      库存不足
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mb-2">
                    {material.category} · {material.supplier?.name || '无供货商'}
                  </p>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">当前库存</p>
                      <p className="font-semibold text-red-600">
                        {material.currentStock} {material.unit}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">最低库存</p>
                      <p className="font-medium text-gray-700">
                        {material.minStockLevel} {material.unit}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500">建议采购量</p>
                      <p className="font-medium text-accent-600">
                        ~{Math.ceil(suggestedQty)} {material.unit}
                      </p>
                    </div>
                  </div>
                  {estimatedCost && (
                    <p className="text-sm text-gray-500 mt-2">
                      预估采购成本: <span className="font-medium">¥{estimatedCost}</span>
                    </p>
                  )}
                </div>
                {onAddStock && (
                  <button
                    onClick={() => onAddStock(material)}
                    className="ml-4 btn-primary text-sm py-1.5 px-3 whitespace-nowrap"
                  >
                    立即进货
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
