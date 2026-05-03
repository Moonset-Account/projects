import React, { useState, useEffect } from 'react';
import type { DeliveryPackage, PhotoItem, VersionRecord, Feedback } from '@/lib/types';
import { LoadingSpinner, EmptyState, ErrorState } from './StatusComponents';
import type { Perspective } from './PerspectiveToggle';

interface DeliveryBoardProps {
  perspective: Perspective;
}

const statusConfig = {
  pending: { label: '待开始', color: 'bg-gray-100 text-gray-600', dot: 'bg-gray-400' },
  in_progress: { label: '进行中', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
  reviewing: { label: '审核中', color: 'bg-yellow-100 text-yellow-700', dot: 'bg-yellow-500' },
  completed: { label: '已完成', color: 'bg-green-100 text-green-700', dot: 'bg-green-500' }
};

const retouchStatusConfig = {
  original: { label: '原图', color: 'bg-gray-100 text-gray-600' },
  in_progress: { label: '精修中', color: 'bg-blue-100 text-blue-700' },
  completed: { label: '已精修', color: 'bg-green-100 text-green-700' }
};

export const DeliveryBoard: React.FC<DeliveryBoardProps> = ({ perspective }) => {
  const [packages, setPackages] = useState<DeliveryPackage[]>([]);
  const [selectedPackageId, setSelectedPackageId] = useState<number | null>(null);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [versions, setVersions] = useState<VersionRecord[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'photos' | 'versions' | 'feedback'>('photos');
  const [newFeedback, setNewFeedback] = useState({ rating: 5, comment: '' });
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    fetchPackages();
  }, []);

  const fetchPackages = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/packages');
      if (!response.ok) throw new Error('获取数据失败');
      const data = await response.json();
      setPackages(data);
    } catch (err) {
      setError('加载交付包失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const fetchPackageDetails = async (packageId: number) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/packages?id=${packageId}`);
      if (!response.ok) throw new Error('获取数据失败');
      const data = await response.json();
      setPhotos(data.photos);
      setVersions(data.versions);
      setFeedback(data.feedback);
      setSelectedPackageId(packageId);
      setActiveTab('photos');
    } catch (err) {
      setError('加载交付包详情失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const updatePackageStatus = async (packageId: number, status: DeliveryPackage['status']) => {
    if (perspective !== 'team') return;
    
    try {
      const response = await fetch('/api/packages', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: packageId, status })
      });
      
      if (response.ok) {
        setPackages(packages.map(p => 
          p.id === packageId ? { ...p, status } : p
        ));
      }
    } catch (err) {
      setError('更新状态失败');
    }
  };

  const togglePhotoSelection = async (photoId: number, currentStatus: boolean) => {
    try {
      const response = await fetch('/api/packages', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photoId, selected: !currentStatus })
      });
      
      if (response.ok) {
        setPhotos(photos.map(p => 
          p.id === photoId ? { ...p, selectedByClient: !currentStatus } : p
        ));
      }
    } catch (err) {
      setError('更新选片状态失败');
    }
  };

  const updateRetouchStatus = async (photoId: number, status: PhotoItem['retouchStatus']) => {
    if (perspective !== 'team') return;
    
    try {
      const response = await fetch('/api/packages', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photoId, retouchStatus: status })
      });
      
      if (response.ok) {
        setPhotos(photos.map(p => 
          p.id === photoId ? { ...p, retouchStatus: status } : p
        ));
      }
    } catch (err) {
      setError('更新精修状态失败');
    }
  };

  const submitFeedback = async () => {
    if (!selectedPackageId) return;
    
    try {
      setSubmittingFeedback(true);
      const response = await fetch('/api/packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          packageId: selectedPackageId, 
          rating: newFeedback.rating, 
          comment: newFeedback.comment,
          fromClient: true
        })
      });
      
      if (response.ok) {
        setNewFeedback({ rating: 5, comment: '' });
        // 重新获取反馈列表
        const pkgResponse = await fetch(`/api/packages?id=${selectedPackageId}`);
        const data = await pkgResponse.json();
        setFeedback(data.feedback);
      }
    } catch (err) {
      setError('提交反馈失败');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const renderStars = (rating: number, interactive: boolean = false, onChange?: (r: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            type="button"
            onClick={() => interactive && onChange && onChange(star)}
            className={`${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}`}
          >
            <svg 
              className={`w-5 h-5 ${star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
              viewBox="0 0 24 24"
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          </button>
        ))}
      </div>
    );
  };

  if (loading && packages.length === 0) {
    return <LoadingSpinner message="加载交付包中..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchPackages} />;
  }

  if (packages.length === 0) {
    return (
      <EmptyState 
        title="暂无交付包" 
        description="还没有创建任何交付包，请添加交付包开始管理后期交付"
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* 交付包看板 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
          </svg>
          交付包看板
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {(['pending', 'in_progress', 'reviewing', 'completed'] as const).map(status => (
            <div key={status} className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-3">
                <div className={`w-2.5 h-2.5 rounded-full ${statusConfig[status].dot}`}></div>
                <span className={`text-sm font-medium ${statusConfig[status].color.replace('bg-', 'text-')}`}>
                  {statusConfig[status].label}
                </span>
                <span className="text-xs text-gray-500 bg-white px-2 py-0.5 rounded-full">
                  {packages.filter(p => p.status === status).length}
                </span>
              </div>
              
              <div className="space-y-2">
                {packages.filter(p => p.status === status).map(pkg => (
                  <div 
                    key={pkg.id}
                    onClick={() => fetchPackageDetails(pkg.id)}
                    className={`bg-white rounded-lg p-3 cursor-pointer transition-all hover:shadow-md border-2 ${
                      selectedPackageId === pkg.id 
                        ? 'border-rose-500 shadow-md' 
                        : 'border-transparent'
                    }`}
                  >
                    <h4 className="font-medium text-sm text-gray-800 mb-1">{pkg.name}</h4>
                    <p className="text-xs text-gray-500 mb-2 line-clamp-2">{pkg.description}</p>
                    
                    <div className="flex items-center justify-between">
                      {pkg.downloadUrl ? (
                        <span className="text-xs text-green-600 flex items-center gap-1">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          可下载
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                          暂未生成
                        </span>
                      )}
                      
                      {perspective === 'team' && (
                        <select
                          value={pkg.status}
                          onChange={(e) => updatePackageStatus(pkg.id, e.target.value as DeliveryPackage['status'])}
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs border border-gray-200 rounded px-2 py-1 bg-white"
                        >
                          <option value="pending">待开始</option>
                          <option value="in_progress">进行中</option>
                          <option value="reviewing">审核中</option>
                          <option value="completed">已完成</option>
                        </select>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* 交付包详情 */}
      {selectedPackageId && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100">
          {/* Tab 导航 */}
          <div className="border-b border-gray-100">
            <div className="flex">
              {[
                { key: 'photos' as const, label: '照片选片', icon: '🖼️' },
                { key: 'versions' as const, label: '版本记录', icon: '📋' },
                { key: 'feedback' as const, label: '满意度反馈', icon: '💬' }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-colors border-b-2 ${
                    activeTab === tab.key 
                      ? 'text-rose-600 border-rose-600' 
                      : 'text-gray-500 border-transparent hover:text-gray-700'
                  }`}
                >
                  <span>{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          
          <div className="p-4">
            {/* 照片选片 Tab */}
            {activeTab === 'photos' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">
                      已选 <span className="font-semibold text-rose-600">{photos.filter(p => p.selectedByClient).length}</span> / {photos.length} 张
                    </span>
                    {perspective === 'team' && (
                      <div className="flex gap-2">
                        <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-600">
                          原图: {photos.filter(p => p.retouchStatus === 'original').length}
                        </span>
                        <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700">
                          精修中: {photos.filter(p => p.retouchStatus === 'in_progress').length}
                        </span>
                        <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-700">
                          已精修: {photos.filter(p => p.retouchStatus === 'completed').length}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                
                {loading ? (
                  <LoadingSpinner message="加载照片中..." />
                ) : photos.length === 0 ? (
                  <EmptyState 
                    title="暂无照片" 
                    description="该交付包还没有添加任何照片"
                  />
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {photos.map(photo => (
                      <div 
                        key={photo.id}
                        className={`relative group rounded-lg overflow-hidden border-2 transition-all ${
                          photo.selectedByClient 
                            ? 'border-rose-500 shadow-lg' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {/* 选片复选框 */}
                        <button
                          onClick={() => togglePhotoSelection(photo.id, photo.selectedByClient)}
                          className="absolute top-2 left-2 z-10 w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center hover:scale-110 transition-transform"
                        >
                          {photo.selectedByClient ? (
                            <svg className="w-4 h-4 text-rose-500" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                            </svg>
                          ) : (
                            <div className="w-3 h-3 rounded border-2 border-gray-300"></div>
                          )}
                        </button>
                        
                        {/* 精修状态标签 */}
                        {perspective === 'team' && (
                          <span className={`absolute top-2 right-2 z-10 text-xs px-2 py-0.5 rounded-full ${retouchStatusConfig[photo.retouchStatus].color}`}>
                            {retouchStatusConfig[photo.retouchStatus].label}
                          </span>
                        )}
                        
                        {/* 照片缩略图 */}
                        <div className="aspect-square bg-gray-100">
                          <img 
                            src={photo.thumbnailUrl} 
                            alt={photo.title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        
                        {/* 照片信息 */}
                        <div className="p-2 bg-white">
                          <p className="text-xs font-medium text-gray-700 truncate">{photo.title}</p>
                          
                          {perspective === 'team' && (
                            <select
                              value={photo.retouchStatus}
                              onChange={(e) => updateRetouchStatus(photo.id, e.target.value as PhotoItem['retouchStatus'])}
                              className="mt-1 w-full text-xs border border-gray-200 rounded px-2 py-1"
                            >
                              <option value="original">原图</option>
                              <option value="in_progress">精修中</option>
                              <option value="completed">已精修</option>
                            </select>
                          )}
                          
                          {photo.notes && (
                            <p className="text-xs text-yellow-600 mt-1 truncate" title={photo.notes}>
                              💬 {photo.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {/* 版本记录 Tab */}
            {activeTab === 'versions' && (
              <div>
                {loading ? (
                  <LoadingSpinner message="加载版本记录中..." />
                ) : versions.length === 0 ? (
                  <EmptyState 
                    title="暂无版本记录" 
                    description="该交付包还没有任何版本更新记录"
                  />
                ) : (
                  <div className="space-y-4">
                    {versions.map((version, index) => (
                      <div 
                        key={version.id}
                        className="relative pl-8 pb-6 last:pb-0"
                      >
                        {/* 时间线 */}
                        {index < versions.length - 1 && (
                          <div className="absolute left-3 top-8 w-0.5 h-full bg-gray-200"></div>
                        )}
                        
                        {/* 版本节点 */}
                        <div className="absolute left-0 top-1 w-7 h-7 rounded-full bg-rose-100 border-2 border-rose-300 flex items-center justify-center">
                          <span className="text-xs font-bold text-rose-600">{index + 1}</span>
                        </div>
                        
                        {/* 版本内容 */}
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-gray-800">{version.version}</span>
                              <span className="text-xs text-gray-500 bg-white px-2 py-0.5 rounded">
                                {version.createdAt}
                              </span>
                            </div>
                            
                            {version.downloadUrl && (
                              <a 
                                href={version.downloadUrl}
                                className="flex items-center gap-1 text-sm text-rose-600 hover:text-rose-700"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                                下载
                              </a>
                            )}
                          </div>
                          
                          <p className="text-sm text-gray-600">{version.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {/* 满意度反馈 Tab */}
            {activeTab === 'feedback' && (
              <div>
                {/* 添加反馈表单 */}
                {perspective === 'client' && (
                  <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <h4 className="font-medium text-gray-800 mb-3">提交反馈</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm text-gray-600 block mb-1">评分</label>
                        {renderStars(newFeedback.rating, true, (r) => setNewFeedback(prev => ({ ...prev, rating: r })))}
                      </div>
                      <div>
                        <label className="text-sm text-gray-600 block mb-1">评论</label>
                        <textarea
                          value={newFeedback.comment}
                          onChange={(e) => setNewFeedback(prev => ({ ...prev, comment: e.target.value }))}
                          placeholder="请输入您的反馈意见..."
                          className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
                          rows={3}
                        />
                      </div>
                      <button
                        onClick={submitFeedback}
                        disabled={submittingFeedback}
                        className="px-4 py-2 bg-rose-500 text-white text-sm rounded-lg hover:bg-rose-600 transition-colors disabled:opacity-50"
                      >
                        {submittingFeedback ? '提交中...' : '提交反馈'}
                      </button>
                    </div>
                  </div>
                )}
                
                {/* 反馈列表 */}
                {loading ? (
                  <LoadingSpinner message="加载反馈中..." />
                ) : feedback.length === 0 ? (
                  <EmptyState 
                    title="暂无反馈" 
                    description="该交付包还没有收到任何反馈"
                  />
                ) : (
                  <div className="space-y-4">
                    {feedback.map((item) => (
                      <div 
                        key={item.id}
                        className="bg-gray-50 rounded-lg p-4"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {renderStars(item.rating)}
                            <span className="text-xs text-gray-500">{item.createdAt}</span>
                          </div>
                          {item.fromClient ? (
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">来自客户</span>
                          ) : (
                            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded">来自团队</span>
                          )}
                        </div>
                        {item.comment && (
                          <p className="text-sm text-gray-700">{item.comment}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
