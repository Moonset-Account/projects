'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, Search, Filter, Edit, Trash2, Eye, AlertTriangle } from 'lucide-react';
import { mockNannies, skillSuggestions, riskTagSuggestions, educationOptions, statusOptions, Nanny } from '@/lib/mockData';
import { getStatusBadge, getRiskTagColor, formatDate, calculateAverageRating } from '@/lib/utils';
import LoadingSpinner, { LoadingPage } from '@/components/Loading';
import EmptyState, { ErrorState } from '@/components/EmptyState';
import Drawer from '@/components/Drawer';
import { Input, Textarea, Select, TagInput, Checkbox } from '@/components/Form';
import Button from '@/components/Button';
import RatingStars, { ScoreCard } from '@/components/Rating';
import Timeline, { createNannyTimeline } from '@/components/Timeline';

export default function NanniesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [nannies, setNannies] = useState<Nanny[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedNanny, setSelectedNanny] = useState<Nanny | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  
  const [formData, setFormData] = useState<Partial<Nanny>>({
    name: '',
    phone: '',
    idCard: '',
    age: 30,
    gender: '女',
    address: '',
    experience: 0,
    education: '',
    certificate: '',
    skills: [],
    riskTags: [],
    status: 'PENDING',
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 500));
        setNannies(mockNannies);
        setLoading(false);
      } catch (err) {
        setError('加载数据失败，请稍后重试');
        setLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    const nannyId = searchParams.get('id');
    if (nannyId) {
      const nanny = nannies.find(n => n.id === nannyId);
      if (nanny) {
        setSelectedNanny(nanny);
        setIsDrawerOpen(true);
      }
    }
  }, [searchParams, nannies]);

  const updateUrlParams = useCallback((nannyId?: string) => {
    const params = new URLSearchParams(searchParams);
    if (nannyId) {
      params.set('id', nannyId);
    } else {
      params.delete('id');
    }
    router.replace(`/nannies?${params.toString()}`);
  }, [router, searchParams]);

  const filteredNannies = nannies.filter(nanny => {
    const matchesSearch = searchTerm === '' || 
      nanny.name.includes(searchTerm) || 
      nanny.phone.includes(searchTerm) ||
      nanny.idCard.includes(searchTerm);
    const matchesStatus = statusFilter === '' || nanny.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleViewNanny = (nanny: Nanny) => {
    setSelectedNanny(nanny);
    setIsEditMode(false);
    setIsDrawerOpen(true);
    updateUrlParams(nanny.id);
  };

  const handleEditNanny = (nanny: Nanny) => {
    setSelectedNanny(nanny);
    setFormData({ ...nanny });
    setIsEditMode(true);
    setIsCreating(false);
    setIsDrawerOpen(true);
    updateUrlParams(nanny.id);
  };

  const handleCreateNanny = () => {
    setFormData({
      name: '',
      phone: '',
      idCard: '',
      age: 30,
      gender: '女',
      address: '',
      experience: 0,
      education: '',
      certificate: '',
      skills: [],
      riskTags: [],
      status: 'PENDING',
    });
    setIsEditMode(true);
    setIsCreating(true);
    setSelectedNanny(null);
    setIsDrawerOpen(true);
    updateUrlParams();
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setIsEditMode(false);
    setIsCreating(false);
    setSelectedNanny(null);
    updateUrlParams();
  };

  const handleFormChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!formData.name || !formData.phone || !formData.idCard) {
      alert('请填写必填项：姓名、电话、身份证号');
      return;
    }

    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      if (isCreating) {
        const newNanny: Nanny = {
          ...formData,
          id: Math.random().toString(36).substring(2, 15),
          gender: formData.gender || '女',
          avatar: `https://api.dicebear.com/8.x/avataaars/svg?seed=${Date.now()}`,
          skills: formData.skills || [],
          riskTags: formData.riskTags || [],
          status: formData.status as any || 'PENDING',
          createdAt: new Date(),
          updatedAt: new Date(),
          evaluations: [],
          interviews: [],
          experience: formData.experience || 0,
          age: formData.age || 30,
        };
        setNannies(prev => [...prev, newNanny]);
      } else if (selectedNanny) {
        setNannies(prev => prev.map(n => 
          n.id === selectedNanny.id ? { ...n, ...formData, updatedAt: new Date() } : n
        ));
      }
      
      handleCloseDrawer();
    } catch (err) {
      alert('保存失败，请重试');
    }
  };

  const handleDelete = async (nanny: Nanny) => {
    if (!confirm(`确定要删除月嫂 "${nanny.name}" 的档案吗？`)) return;
    
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      setNannies(prev => prev.filter(n => n.id !== nanny.id));
      if (selectedNanny?.id === nanny.id) {
        handleCloseDrawer();
      }
    } catch (err) {
      alert('删除失败，请重试');
    }
  };

  if (loading) {
    return <LoadingPage message="加载月嫂档案中..." />;
  }

  if (error) {
    return <ErrorState title="加载失败" message={error} onRetry={() => window.location.reload()} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">月嫂档案管理</h1>
          <p className="text-sm text-gray-500 mt-1">管理月嫂档案、背调核实、体检材料和客户评价</p>
        </div>
        <Button onClick={handleCreateNanny}>
          <Plus className="w-4 h-4 mr-2" />
          新建档案
        </Button>
      </div>

      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索姓名、电话、身份证号..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          <div className="sm:w-48">
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: '', label: '全部状态' },
                ...statusOptions,
              ]}
            />
          </div>
        </div>
      </div>

      {filteredNannies.length === 0 ? (
        <EmptyState
          title="暂无月嫂档案"
          description={searchTerm || statusFilter ? '没有找到匹配的档案，请尝试调整筛选条件' : '点击上方按钮创建第一个月嫂档案'}
          action={
            !searchTerm && !statusFilter ? (
              <Button onClick={handleCreateNanny}>
                <Plus className="w-4 h-4 mr-2" />
                新建档案
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredNannies.map((nanny) => {
            const avgRating = nanny.evaluations.length > 0 
              ? calculateAverageRating(nanny.evaluations.map(e => e.rating))
              : 0;
            const statusBadge = getStatusBadge(nanny.status);
            
            return (
              <div key={nanny.id} className="card hover:shadow-md transition-shadow duration-200">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <img
                      src={nanny.avatar || 'https://api.dicebear.com/8.x/avataaars/svg?seed=default'}
                      alt={nanny.name}
                      className="w-16 h-16 rounded-full bg-gray-100"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-gray-900">{nanny.name}</h3>
                        <span className={`badge ${statusBadge.className}`}>
                          {statusBadge.label}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        {nanny.age}岁 · {nanny.experience}年经验 · {nanny.education || '学历未知'}
                      </p>
                      {avgRating > 0 && (
                        <div className="mt-1">
                          <RatingStars rating={avgRating} size="sm" showValue />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleViewNanny(nanny)}
                      className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      title="查看详情"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEditNanny(nanny)}
                      className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      title="编辑"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(nanny)}
                      className="p-2 text-gray-400 hover:text-danger-600 hover:bg-danger-50 rounded-lg transition-colors"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex flex-wrap gap-2 mb-2">
                    {nanny.skills.slice(0, 5).map((skill, index) => (
                      <span key={index} className="badge badge-primary">
                        {skill}
                      </span>
                    ))}
                    {nanny.skills.length > 5 && (
                      <span className="badge badge-gray">+{nanny.skills.length - 5}</span>
                    )}
                  </div>
                  
                  {nanny.riskTags.length > 0 && (
                    <div className="flex items-start gap-2 mt-2">
                      <AlertTriangle className="w-4 h-4 text-warning-500 flex-shrink-0 mt-0.5" />
                      <div className="flex flex-wrap gap-2">
                        {nanny.riskTags.map((tag, index) => (
                          <span 
                            key={index} 
                            className={`badge ${getRiskTagColor(tag)}`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                  <span>创建于 {formatDate(nanny.createdAt)}</span>
                  <span>更新于 {formatDate(nanny.updatedAt)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Drawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        title={isEditMode ? (isCreating ? '新建月嫂档案' : '编辑月嫂档案') : '月嫂档案详情'}
        size="lg"
        position="right"
      >
        <div className="p-6">
          {!isEditMode && selectedNanny ? (
            <NannyDetailView 
              nanny={selectedNanny} 
              onEdit={() => handleEditNanny(selectedNanny)}
            />
          ) : (
            <NannyFormView
              formData={formData}
              onChange={handleFormChange}
              onSave={handleSave}
              onCancel={handleCloseDrawer}
              isCreating={isCreating}
            />
          )}
        </div>
      </Drawer>
    </div>
  );
}

function NannyDetailView({ 
  nanny, 
  onEdit 
}: { 
  nanny: Nanny; 
  onEdit: () => void;
}) {
  const avgRating = nanny.evaluations.length > 0 
    ? calculateAverageRating(nanny.evaluations.map(e => e.rating))
    : 0;
  const statusBadge = getStatusBadge(nanny.status);
  const timelineItems = createNannyTimeline(nanny);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <img
            src={nanny.avatar || 'https://api.dicebear.com/8.x/avataaars/svg?seed=default'}
            alt={nanny.name}
            className="w-20 h-20 rounded-full bg-gray-100"
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-gray-900">{nanny.name}</h2>
              <span className={`badge ${statusBadge.className}`}>
                {statusBadge.label}
              </span>
            </div>
            <p className="text-gray-500 mt-1">
              {nanny.age}岁 · {nanny.gender} · {nanny.experience}年经验
            </p>
            {avgRating > 0 && (
              <div className="mt-1">
                <RatingStars rating={avgRating} showValue />
              </div>
            )}
          </div>
        </div>
        <Button onClick={onEdit}>
          <Edit className="w-4 h-4 mr-2" />
          编辑
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-gray-500">电话号码</p>
          <p className="font-medium text-gray-900">{nanny.phone}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">身份证号</p>
          <p className="font-medium text-gray-900">{nanny.idCard}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">学历</p>
          <p className="font-medium text-gray-900">{nanny.education || '未知'}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">证书</p>
          <p className="font-medium text-gray-900">{nanny.certificate || '无'}</p>
        </div>
        {nanny.address && (
          <div className="col-span-2">
            <p className="text-sm text-gray-500">地址</p>
            <p className="font-medium text-gray-900">{nanny.address}</p>
          </div>
        )}
      </div>

      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-3">技能标签</h3>
        <div className="flex flex-wrap gap-2">
          {nanny.skills.map((skill, index) => (
            <span key={index} className="badge badge-primary">
              {skill}
            </span>
          ))}
        </div>
      </div>

      {nanny.riskTags.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-warning-500" />
            风险标记
          </h3>
          <div className="flex flex-wrap gap-2">
            {nanny.riskTags.map((tag, index) => (
              <span key={index} className={`badge ${getRiskTagColor(tag)}`}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {nanny.ocrResult && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">OCR 简历校对</h3>
          <div className="space-y-3">
            <OcrVerifyRow 
              label="姓名" 
              extracted={nanny.ocrResult.extractedName} 
              actual={nanny.name}
              verified={nanny.ocrResult.verifiedName}
            />
            <OcrVerifyRow 
              label="电话" 
              extracted={nanny.ocrResult.extractedPhone} 
              actual={nanny.phone}
              verified={nanny.ocrResult.verifiedPhone}
            />
            <OcrVerifyRow 
              label="身份证" 
              extracted={nanny.ocrResult.extractedIdCard} 
              actual={nanny.idCard}
              verified={nanny.ocrResult.verifiedIdCard}
            />
            <OcrVerifyRow 
              label="年龄" 
              extracted={nanny.ocrResult.extractedAge?.toString()} 
              actual={nanny.age.toString()}
              verified={nanny.ocrResult.verifiedAge}
            />
            <OcrVerifyRow 
              label="工作年限" 
              extracted={nanny.ocrResult.extractedExperience?.toString()} 
              actual={nanny.experience.toString()}
              verified={nanny.ocrResult.verifiedExperience}
            />
            {nanny.ocrResult.extractedSkills.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">识别的技能</p>
                <div className="flex flex-wrap gap-2">
                  {nanny.ocrResult.extractedSkills.map((skill, i) => (
                    <span key={i} className="badge badge-gray">{skill}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {nanny.medicalExam && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">体检材料</h3>
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-medium text-gray-900">{nanny.medicalExam.hospital || '未知医院'}</p>
                <p className="text-sm text-gray-500">
                  {nanny.medicalExam.examDate ? formatDate(nanny.medicalExam.examDate) : '日期未知'}
                </p>
              </div>
              <span className={`badge ${getStatusBadge(nanny.medicalExam.overallStatus).className}`}>
                {getStatusBadge(nanny.medicalExam.overallStatus).label}
              </span>
            </div>
            
            {nanny.medicalExam.documents.length > 0 && (
              <div className="mb-4">
                <p className="text-sm font-medium text-gray-700 mb-2">体检文档</p>
                <div className="grid grid-cols-2 gap-2">
                  {nanny.medicalExam.documents.map((doc, i) => (
                    <div key={i} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <p className="text-sm font-medium text-gray-900">{doc.name}</p>
                      <p className="text-xs text-gray-500 mt-1">{doc.type}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {nanny.medicalExam.scores.length > 0 && (
            <ScoreCard
              title="体检评分卡"
              scores={nanny.medicalExam.scores.map(s => ({
                category: s.category,
                score: s.score,
                maxScore: s.maxScore,
              }))}
              overallScore={nanny.medicalExam.scores.reduce((sum, s) => sum + s.score, 0)}
              overallMaxScore={nanny.medicalExam.scores.reduce((sum, s) => sum + s.maxScore, 0)}
            />
          )}
        </div>
      )}

      {nanny.evaluations.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">客户评价</h3>
          <div className="space-y-4">
            {nanny.evaluations.map((evaluation) => (
              <div key={evaluation.id} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{evaluation.customerName}</span>
                    <RatingStars rating={evaluation.rating} size="sm" />
                  </div>
                  <span className="text-sm text-gray-500">{evaluation.servicePeriod}</span>
                </div>
                {evaluation.comment && (
                  <p className="text-gray-700 text-sm mb-2">{evaluation.comment}</p>
                )}
                {evaluation.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {evaluation.tags.map((tag, i) => (
                      <span key={i} className="badge badge-primary">{tag}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {timelineItems.length > 0 && (
        <Timeline items={timelineItems} title="操作时间线" />
      )}
    </div>
  );
}

function OcrVerifyRow({ 
  label, 
  extracted, 
  actual, 
  verified 
}: { 
  label: string; 
  extracted?: string; 
  actual: string;
  verified?: boolean;
}) {
  const isMatch = extracted === actual;
  
  return (
    <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
      <span className="text-sm font-medium text-gray-700 w-20">{label}</span>
      <div className="flex-1 flex items-center gap-2">
        <span className={`text-sm ${isMatch ? 'text-success-600' : 'text-warning-600'}`}>
          {extracted || '未识别'}
        </span>
        {!isMatch && extracted && (
          <>
            <span className="text-gray-400">→</span>
            <span className="text-sm text-gray-900 font-medium">{actual}</span>
          </>
        )}
      </div>
      {verified !== undefined && (
        <span className={`badge ${verified ? 'badge-success' : 'badge-warning'}`}>
          {verified ? '已核实' : '未核实'}
        </span>
      )}
    </div>
  );
}

function NannyFormView({
  formData,
  onChange,
  onSave,
  onCancel,
  isCreating,
}: {
  formData: Partial<Nanny>;
  onChange: (field: string, value: any) => void;
  onSave: () => void;
  onCancel: () => void;
  isCreating: boolean;
}) {
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSave();
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="姓名"
          name="name"
          value={formData.name || ''}
          onChange={(e) => onChange('name', e.target.value)}
          placeholder="请输入姓名"
          required
        />
        <Input
          label="电话"
          name="phone"
          value={formData.phone || ''}
          onChange={(e) => onChange('phone', e.target.value)}
          placeholder="请输入电话号码"
          required
        />
        <Input
          label="身份证号"
          name="idCard"
          value={formData.idCard || ''}
          onChange={(e) => onChange('idCard', e.target.value)}
          placeholder="请输入身份证号"
          required
        />
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="年龄"
            name="age"
            type="number"
            value={formData.age || ''}
            onChange={(e) => onChange('age', parseInt(e.target.value) || 0)}
            placeholder="年龄"
          />
          <Select
            label="性别"
            name="gender"
            value={formData.gender || ''}
            onChange={(e) => onChange('gender', e.target.value)}
            options={[
              { value: '女', label: '女' },
              { value: '男', label: '男' },
            ]}
          />
        </div>
      </div>

      <Input
        label="住址"
        name="address"
        value={formData.address || ''}
        onChange={(e) => onChange('address', e.target.value)}
        placeholder="请输入详细住址"
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="工作年限"
          name="experience"
          type="number"
          value={formData.experience || ''}
          onChange={(e) => onChange('experience', parseInt(e.target.value) || 0)}
          placeholder="工作年限"
        />
        <Select
          label="学历"
          name="education"
          value={formData.education || ''}
          onChange={(e) => onChange('education', e.target.value)}
          options={educationOptions}
        />
      </div>

      <Input
        label="证书"
        name="certificate"
        value={formData.certificate || ''}
        onChange={(e) => onChange('certificate', e.target.value)}
        placeholder="持有证书，多个证书用逗号分隔"
      />

      <TagInput
        label="技能标签"
        value={formData.skills || []}
        onChange={(skills) => onChange('skills', skills)}
        suggestions={skillSuggestions}
        placeholder="输入技能后按回车添加，或选择建议"
      />

      <TagInput
        label="风险标记"
        value={formData.riskTags || []}
        onChange={(riskTags) => onChange('riskTags', riskTags)}
        suggestions={riskTagSuggestions}
        placeholder="输入风险标记后按回车添加"
        helper="高风险标签将高亮显示，请谨慎标记"
      />

      <Select
        label="状态"
        name="status"
        value={formData.status || ''}
        onChange={(e) => onChange('status', e.target.value)}
        options={statusOptions}
      />

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <Button variant="secondary" onClick={onCancel}>
          取消
        </Button>
        <Button onClick={handleSave} loading={saving}>
          {isCreating ? '创建档案' : '保存修改'}
        </Button>
      </div>
    </div>
  );
}
