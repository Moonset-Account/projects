import { useState, useMemo } from 'react';
import type { WasteRecord, PurchaseSuggestion } from '../types';
import { 
  mockWasteRecords, 
  mockPurchaseSuggestions, 
  mockMaterials,
  formatCurrency, 
  formatDate 
} from '../data/mockData';
import LoadingState from '../components/LoadingState';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import NewWasteForm from '../components/NewWasteForm';
import SimpleChart from '../components/SimpleChart';

export default function WasteDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [wasteRecords, setWasteRecords] = useState<WasteRecord[]>([]);
  const [showNewWasteModal, setShowNewWasteModal] = useState(false);
  const [filterReason, setFilterReason] = useState<string>('all');
  const [selectedMaterial, setSelectedMaterial] = useState<string>('all');

  useMemo(() => {
    setTimeout(() => {
      setWasteRecords(mockWasteRecords);
      setLoading(false);
    }, 800);
  }, []);

  const filteredRecords = useMemo(() => {
    let filtered = [...wasteRecords];
    
    if (filterReason !== 'all') {
      filtered = filtered.filter(r => r.reason === filterReason);
    }
    
    if (selectedMaterial !== 'all') {
      filtered = filtered.filter(r => r.materialId === selectedMaterial);
    }
    
    return filtered.sort((a, b) => 
      new Date(b.wasteDate).getTime() - new Date(a.wasteDate).getTime()
    );
  }, [wasteRecords, filterReason, selectedMaterial]);

  const stats = useMemo(() => {
    const totalWaste = wasteRecords.reduce((sum, r) => sum + r.quantity, 0);
    const totalCost = wasteRecords.reduce((sum, r) => sum + r.totalCost, 0);
    
    const reasonBreakdown: Record<string, { count: number; cost: number; quantity: number }> = {};
    const materialBreakdown: Record<string, { name: string; count: number; cost: number; quantity: number }> = {};
    
    wasteRecords.forEach(r => {
      if (!reasonBreakdown[r.reason]) {
        reasonBreakdown[r.reason] = { count: 0, cost: 0, quantity: 0 };
      }
      reasonBreakdown[r.reason].count += 1;
      reasonBreakdown[r.reason].cost += r.totalCost;
      reasonBreakdown[r.reason].quantity += r.quantity;
      
      if (!materialBreakdown[r.materialId]) {
        materialBreakdown[r.materialId] = { 
          name: r.material.name, 
          count: 0, 
          cost: 0, 
          quantity: 0 
        };
      }
      materialBreakdown[r.materialId].count += 1;
      materialBreakdown[r.materialId].cost += r.totalCost;
      materialBreakdown[r.materialId].quantity += r.quantity;
    });
    
    const topReason = Object.entries(reasonBreakdown)
      .sort((a, b) => b[1].cost - a[1].cost)[0];
    
    const topMaterial = Object.entries(materialBreakdown)
      .sort((a, b) => b[1].cost - a[1].cost)[0];

    return { 
      totalWaste, 
      totalCost, 
      reasonBreakdown, 
      materialBreakdown,
      topReason: topReason ? { reason: topReason[0], ...topReason[1] } : null,
      topMaterial: topMaterial ? { materialId: topMaterial[0], ...topMaterial[1] } : null
    };
  }, [wasteRecords]);

  const trendData = useMemo(() => {
    const last7Days: { date: string; cost: number; count: number }[] = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = formatDate(date);
      
      const dayRecords = wasteRecords.filter(r => {
        const rDate = new Date(r.wasteDate);
        return rDate.toDateString() === date.toDateString();
      });
      
      last7Days.push({
        date: dateStr.slice(5),
        cost: dayRecords.reduce((sum, r) => sum + r.totalCost, 0),
        count: dayRecords.length
      });
    }
    
    return last7Days;
  }, [wasteRecords]);

  const reasonLabels: Record<string, string> = {
    overripe: '临期变质',
    spoiled: '储存不当',
    mistake: '操作失误',
    other: '其他原因'
  };

  const handleNewWasteSubmit = (data: {
    batchId: string;
    materialId: string;
    quantity: number;
    reason: string;
    description?: string;
  }) => {
    const batch = mockWasteRecords.find(r => r.batchId === data.batchId)?.batch;
    const material = mockMaterials.find(m => m.id === data.materialId);
    
    if (!material) return;

    const unitPrice = batch?.unitPrice || material.unitPrice;
    const totalCost = data.quantity * unitPrice;

    const newRecord: WasteRecord = {
      id: `waste_${Date.now()}`,
      batchId: data.batchId,
      batch: batch || {
        id: data.batchId,
        materialId: data.materialId,
        material,
        batchNumber: 'UNKNOWN',
        quantity: 0,
        remainingQuantity: 0,
        purchaseDate: new Date(),
        expiryDate: new Date(),
        unitPrice,
        status: 'fresh',
        createdAt: new Date()
      },
      materialId: data.materialId,
      material,
      quantity: data.quantity,
      unitPrice,
      totalCost,
      reason: data.reason as WasteRecord['reason'],
      reasonDescription: data.description,
      wasteDate: new Date(),
      createdAt: new Date()
    };

    setWasteRecords(prev => [newRecord, ...prev]);
    setShowNewWasteModal(false);
  };

  if (loading) {
    return <LoadingState text="加载报损数据中..." />;
  }

  return (
    <div>
      <div className="grid grid-cols-4 gap-4 mb-4">
        <div className="stat-card">
          <div className="stat-value text-danger">{formatCurrency(stats.totalCost)}</div>
          <div className="stat-label">💰 报损总成本</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{wasteRecords.length}</div>
          <div className="stat-label">📝 报损记录数</div>
        </div>
        <div className="stat-card">
          <div className="stat-value text-warning">
            {stats.topReason ? reasonLabels[stats.topReason.reason] : '-'}
          </div>
          <div className="stat-label">⚠️ 主要原因</div>
        </div>
        <div className="stat-card">
          <div className="stat-value text-info">
            {stats.topMaterial ? stats.topMaterial.name : '-'}
          </div>
          <div className="stat-label">🥛 最高损耗材料</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">📈 近7天报损趋势</h3>
          </div>
          <SimpleChart 
            data={trendData}
            type="line"
            yKey="cost"
            label="报损金额"
          />
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">📊 报损原因分布</h3>
          </div>
          <div>
            {Object.entries(stats.reasonBreakdown).length === 0 ? (
              <EmptyState 
                title="暂无数据"
                description="还没有报损记录"
                icon="📊"
              />
            ) : (
              <div>
                {Object.entries(stats.reasonBreakdown).map(([reason, data]) => {
                  const percentage = stats.totalCost > 0 
                    ? (data.cost / stats.totalCost * 100).toFixed(1) 
                    : '0';
                  return (
                    <div key={reason} style={{ marginBottom: '16px' }}>
                      <div className="flex justify-between mb-1">
                        <span style={{ fontWeight: 500 }}>
                          {reason === 'overripe' && '🥛'}
                          {reason === 'spoiled' && '⚠️'}
                          {reason === 'mistake' && '❌'}
                          {reason === 'other' && '📝'}
                          {' '}{reasonLabels[reason]}
                        </span>
                        <span>
                          {formatCurrency(data.cost)} ({percentage}%)
                        </span>
                      </div>
                      <div className="progress-bar">
                        <div 
                          className="progress-bar-fill"
                          style={{ 
                            width: `${percentage}%`,
                            backgroundColor: reason === 'overripe' ? '#ef4444' :
                                           reason === 'spoiled' ? '#f59e0b' :
                                           reason === 'mistake' ? '#6366f1' : '#6b7280'
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">📦 原料维度统计</h3>
          </div>
          {Object.entries(stats.materialBreakdown).length === 0 ? (
            <EmptyState 
              title="暂无数据"
              description="还没有报损记录"
              icon="📦"
            />
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>原料名称</th>
                    <th>报损次数</th>
                    <th>报损数量</th>
                    <th>报损金额</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(stats.materialBreakdown)
                    .sort((a, b) => b[1].cost - a[1].cost)
                    .map(([materialId, data]) => (
                      <tr key={materialId}>
                        <td>
                          <div style={{ fontWeight: 500 }}>{data.name}</div>
                        </td>
                        <td>{data.count} 次</td>
                        <td>{data.quantity.toFixed(1)}</td>
                        <td style={{ color: '#dc2626', fontWeight: 500 }}>
                          {formatCurrency(data.cost)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">🛒 采购建议</h3>
          </div>
          {mockPurchaseSuggestions.length === 0 ? (
            <EmptyState 
              title="库存充足"
              description="当前所有原材料库存充足，无需采购"
              icon="✅"
            />
          ) : (
            <div>
              {mockPurchaseSuggestions.map((suggestion: PurchaseSuggestion) => (
                <div 
                  key={suggestion.materialId}
                  className="purchase-suggestion"
                  style={{
                    borderLeft: `4px solid ${
                      suggestion.urgency === 'high' ? '#ef4444' :
                      suggestion.urgency === 'medium' ? '#f59e0b' : '#10b981'
                    }`
                  }}
                >
                  <div className="purchase-suggestion-item">
                    <div>
                      <div className="purchase-suggestion-name">
                        {suggestion.materialName}
                        <span 
                          className="badge"
                          style={{
                            marginLeft: '8px',
                            backgroundColor: suggestion.urgency === 'high' ? '#fee2e2' :
                                           suggestion.urgency === 'medium' ? '#fef3c7' : '#d1fae5',
                            color: suggestion.urgency === 'high' ? '#dc2626' :
                                   suggestion.urgency === 'medium' ? '#d97706' : '#059669'
                          }}
                        >
                          {suggestion.urgency === 'high' ? '紧急' :
                           suggestion.urgency === 'medium' ? '建议' : '常规'}
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
                        当前库存: {suggestion.currentStock} | 
                        日均使用: {suggestion.avgDailyUsage} | 
                        可用天数: {suggestion.daysUntilStockout} 天
                      </div>
                    </div>
                    <div className="purchase-suggestion-quantity">
                      建议采购: {suggestion.suggestedQuantity}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card mt-4">
        <div className="card-header">
          <h3 className="card-title">📋 报损记录清单</h3>
          <div className="flex items-center gap-2">
            <div className="select-wrapper">
              <select 
                className="form-select" 
                style={{ width: 'auto', minWidth: '140px' }}
                value={filterReason}
                onChange={(e) => setFilterReason(e.target.value)}
              >
                <option value="all">全部原因</option>
                <option value="overripe">临期变质</option>
                <option value="spoiled">储存不当</option>
                <option value="mistake">操作失误</option>
                <option value="other">其他原因</option>
              </select>
            </div>
            <div className="select-wrapper">
              <select 
                className="form-select" 
                style={{ width: 'auto', minWidth: '140px' }}
                value={selectedMaterial}
                onChange={(e) => setSelectedMaterial(e.target.value)}
              >
                <option value="all">全部原料</option>
                {mockMaterials.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
            <button 
              className="btn btn-danger"
              onClick={() => setShowNewWasteModal(true)}
            >
              ➕ 新增报损
            </button>
          </div>
        </div>

        {filteredRecords.length === 0 ? (
          <EmptyState 
            title="暂无报损记录"
            description={filterReason !== 'all' || selectedMaterial !== 'all' 
              ? "当前筛选条件下没有记录，请尝试调整筛选条件"
              : "点击上方按钮添加第一条报损记录"}
            icon="📋"
            action={
              filterReason === 'all' && selectedMaterial === 'all' ? (
                <button 
                  className="btn btn-danger"
                  onClick={() => setShowNewWasteModal(true)}
                >
                  新增报损
                </button>
              ) : null
            }
          />
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>日期</th>
                  <th>原材料</th>
                  <th>批次号</th>
                  <th>报损数量</th>
                  <th>报损金额</th>
                  <th>原因</th>
                  <th>备注</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td>{formatDate(record.wasteDate)}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{record.material.name}</div>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontSize: '13px' }}>
                        {record.batch.batchNumber}
                      </span>
                    </td>
                    <td>
                      {record.quantity} {record.material.unit}
                    </td>
                    <td style={{ color: '#dc2626', fontWeight: 500 }}>
                      {formatCurrency(record.totalCost)}
                    </td>
                    <td>
                      <span 
                        className={`waste-reason-tag waste-reason-${record.reason}`}
                      >
                        {reasonLabels[record.reason]}
                      </span>
                    </td>
                    <td>
                      {record.reasonDescription || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showNewWasteModal && (
        <Modal 
          title="🗑️ 新增报损记录"
          onClose={() => setShowNewWasteModal(false)}
        >
          <NewWasteForm 
            onSubmit={handleNewWasteSubmit}
            onCancel={() => setShowNewWasteModal(false)}
          />
        </Modal>
      )}
    </div>
  );
}
