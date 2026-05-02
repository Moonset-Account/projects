interface PurchaseRecord {
  id: string;
  flowerMaterialId: string;
  supplierId: string | null;
  quantity: number;
  unitPrice: number | null;
  totalPrice: number | null;
  purchaseDate: Date;
  batchNumber: string | null;
  note: string | null;
  flowerMaterial: {
    id: string;
    name: string;
    category: string | null;
    unit: string;
  };
  supplier: {
    id: string;
    name: string;
  } | null;
}

interface PurchaseTimelineProps {
  records: PurchaseRecord[];
}

export default function PurchaseTimeline({ records }: PurchaseTimelineProps) {
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (records.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 text-sm">暂无进货记录</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {records.map((record, index) => (
        <div key={record.id} className="flex">
          <div className="flex flex-col items-center mr-4">
            <div className="w-3 h-3 rounded-full bg-accent-500"></div>
            {index < records.length - 1 && (
              <div className="w-0.5 flex-1 bg-gray-200 my-1"></div>
            )}
          </div>
          <div className="flex-1 pb-4">
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium text-gray-900">
                {record.flowerMaterial.name}
              </span>
              <span className="text-xs text-gray-500">
                {formatDate(record.purchaseDate)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-4">
                <span className="text-gray-600">
                  进货: <span className="font-medium text-accent-600">+{record.quantity}</span>{' '}
                  {record.flowerMaterial.unit}
                </span>
                {record.supplier && (
                  <span className="text-gray-500">
                    供货商: {record.supplier.name}
                  </span>
                )}
              </div>
              {record.totalPrice && (
                <span className="font-medium text-gray-900">
                  ¥{record.totalPrice.toFixed(2)}
                </span>
              )}
            </div>
            {record.batchNumber && (
              <p className="text-xs text-gray-400 mt-1">
                批次号: {record.batchNumber}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
