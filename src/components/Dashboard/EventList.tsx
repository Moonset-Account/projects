import React, { useState } from 'react';
import type { Event } from '../../lib/types';
import { Loading, Empty, Error } from '../Status';

interface EventListProps {
  events: Event[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onRegister: (eventId: number, data: { name: string; phone: string; email: string }) => Promise<void>;
}

interface RegisterFormData {
  name: string;
  phone: string;
  email: string;
}

const EventList: React.FC<EventListProps> = ({ events, loading, error, onRetry, onRegister }) => {
  const [showRegisterForm, setShowRegisterForm] = useState<number | null>(null);
  const [registerForm, setRegisterForm] = useState<RegisterFormData>({ name: '', phone: '', email: '' });
  const [registeringId, setRegisteringId] = useState<number | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    
    if (!registerForm.name.trim()) {
      errors.name = '姓名不能为空';
    }
    
    if (registerForm.phone && !/^1[3-9]\d{9}$/.test(registerForm.phone)) {
      errors.phone = '手机号码格式不正确';
    }
    
    if (registerForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerForm.email)) {
      errors.email = '邮箱格式不正确';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegister = async (eventId: number) => {
    if (!validateForm()) return;
    
    try {
      setRegisteringId(eventId);
      await onRegister(eventId, registerForm);
      setSuccessMessage('报名成功！');
      setTimeout(() => {
        setSuccessMessage(null);
        setShowRegisterForm(null);
        setRegisterForm({ name: '', phone: '', email: '' });
      }, 2000);
    } catch (err) {
      console.error('报名失败:', err);
    } finally {
      setRegisteringId(null);
    }
  };

  // 格式化日期
  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    });
  };

  // 计算报名进度
  const getRegistrationProgress = (event: Event): { percentage: number; color: string } => {
    const percentage = (event.current_participants / event.max_participants) * 100;
    const color = percentage >= 90 ? 'bg-red-500' : 
                  percentage >= 70 ? 'bg-orange-500' : 
                  'bg-green-500';
    return { percentage, color };
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">阅读活动</h3>
        <Loading message="加载活动列表..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">阅读活动</h3>
        <Error title="加载失败" message={error} onRetry={onRetry} />
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">阅读活动</h3>
        <Empty title="暂无活动" description="目前没有安排任何活动" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-pink-50">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900 flex items-center">
            <span className="mr-2">🎯</span>
            阅读活动
          </h3>
          {successMessage && (
            <span className="text-sm text-green-600 font-medium">{successMessage}</span>
          )}
        </div>
      </div>
      
      <div className="divide-y divide-gray-100">
        {events.map((event) => {
          const { percentage, color } = getRegistrationProgress(event);
          const isFull = event.current_participants >= event.max_participants;
          
          return (
            <div key={event.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  {/* 日期徽章 */}
                  <div className="flex items-center gap-2 mb-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                      {formatDate(event.event_date)}
                    </span>
                    {event.event_time && (
                      <span className="text-xs text-gray-500">
                        {event.event_time}
                      </span>
                    )}
                    {isFull && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                        已满员
                      </span>
                    )}
                  </div>
                  
                  <h4 className="text-sm font-medium text-gray-900 mb-1">{event.title}</h4>
                  {event.description && (
                    <p className="text-xs text-gray-500 mb-2 line-clamp-2">{event.description}</p>
                  )}
                  
                  {event.location && (
                    <p className="text-xs text-gray-500 mb-2">
                      📍 {event.location}
                    </p>
                  )}
                  
                  {/* 报名进度 */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 max-w-xs">
                      <div className="flex justify-between text-xs text-gray-500 mb-1">
                        <span>报名进度</span>
                        <span>{event.current_participants}/{event.max_participants}</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${color} transition-all duration-500`}
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* 报名按钮 */}
                {!isFull && (
                  <div className="ml-4 flex-shrink-0">
                    {showRegisterForm === event.id ? (
                      <div className="w-64">
                        <div className="space-y-2">
                          <input
                            type="text"
                            placeholder="姓名 *"
                            value={registerForm.name}
                            onChange={(e) => setRegisterForm(prev => ({ ...prev, name: e.target.value }))}
                            className={`w-full px-3 py-1.5 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                              formErrors.name ? 'border-red-300' : 'border-gray-300'
                            }`}
                          />
                          <input
                            type="tel"
                            placeholder="手机号"
                            value={registerForm.phone}
                            onChange={(e) => setRegisterForm(prev => ({ ...prev, phone: e.target.value }))}
                            className={`w-full px-3 py-1.5 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                              formErrors.phone ? 'border-red-300' : 'border-gray-300'
                            }`}
                          />
                          <input
                            type="email"
                            placeholder="邮箱（可选）"
                            value={registerForm.email}
                            onChange={(e) => setRegisterForm(prev => ({ ...prev, email: e.target.value }))}
                            className={`w-full px-3 py-1.5 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                              formErrors.email ? 'border-red-300' : 'border-gray-300'
                            }`}
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleRegister(event.id)}
                              disabled={registeringId === event.id}
                              className="flex-1 px-3 py-1.5 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-1"
                            >
                              {registeringId === event.id ? (
                                <>
                                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                  报名中
                                </>
                              ) : (
                                '确认报名'
                              )}
                            </button>
                            <button
                              onClick={() => {
                                setShowRegisterForm(null);
                                setRegisterForm({ name: '', phone: '', email: '' });
                                setFormErrors({});
                              }}
                              className="px-3 py-1.5 text-sm text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                            >
                              取消
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowRegisterForm(event.id)}
                        className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        立即报名
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default EventList;
