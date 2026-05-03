import React, { useState, useEffect } from 'react';
import type { WeddingEvent, ShotListItem, TeamMember } from '@/lib/types';
import { LoadingSpinner, EmptyState, ErrorState } from './StatusComponents';
import type { Perspective } from './PerspectiveToggle';

interface WeddingTimelineProps {
  perspective: Perspective;
}

export const WeddingTimeline: React.FC<WeddingTimelineProps> = ({ perspective }) => {
  const [events, setEvents] = useState<WeddingEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<number | null>(null);
  const [shots, setShots] = useState<ShotListItem[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [selectedShots, setSelectedShots] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/events');
      if (!response.ok) throw new Error('获取数据失败');
      const data = await response.json();
      setEvents(data);
    } catch (err) {
      setError('加载婚礼流程失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const fetchEventDetails = async (eventId: number) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/shots?eventId=${eventId}`);
      if (!response.ok) throw new Error('获取数据失败');
      const data = await response.json();
      setShots(data.shots);
      setTeamMembers(data.teamMembers);
      setSelectedEventId(eventId);
      setSelectedShots(new Set());
    } catch (err) {
      setError('加载拍摄清单失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const toggleEventCompletion = async (eventId: number, currentStatus: boolean) => {
    if (perspective !== 'team') return;
    
    try {
      const response = await fetch('/api/events', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: eventId, completed: !currentStatus })
      });
      
      if (response.ok) {
        setEvents(events.map(e => 
          e.id === eventId ? { ...e, completed: !currentStatus } : e
        ));
      }
    } catch (err) {
      setError('更新状态失败');
    }
  };

  const toggleShotCompletion = async (shotId: number, currentStatus: boolean) => {
    if (perspective !== 'team') return;
    
    try {
      const response = await fetch('/api/shots', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: shotId, completed: !currentStatus })
      });
      
      if (response.ok) {
        setShots(shots.map(s => 
          s.id === shotId ? { ...s, completed: !currentStatus } : s
        ));
      }
    } catch (err) {
      setError('更新状态失败');
    }
  };

  const toggleShotSelection = (shotId: number) => {
    const newSelected = new Set(selectedShots);
    if (newSelected.has(shotId)) {
      newSelected.delete(shotId);
    } else {
      newSelected.add(shotId);
    }
    setSelectedShots(newSelected);
  };

  const selectAllShots = () => {
    if (selectedShots.size === shots.length) {
      setSelectedShots(new Set());
    } else {
      setSelectedShots(new Set(shots.map(s => s.id)));
    }
  };

  const batchMarkComplete = async () => {
    if (selectedShots.size === 0 || perspective !== 'team') return;
    
    try {
      const response = await fetch('/api/shots', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          batchIds: Array.from(selectedShots), 
          completed: true 
        })
      });
      
      if (response.ok) {
        setShots(shots.map(s => 
          selectedShots.has(s.id) ? { ...s, completed: true } : s
        ));
        setSelectedShots(new Set());
      }
    } catch (err) {
      setError('批量操作失败');
    }
  };

  const saveNote = async () => {
    if (editingNoteId === null) return;
    
    try {
      const response = await fetch('/api/shots', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: editingNoteId, notes: noteText })
      });
      
      if (response.ok) {
        setShots(shots.map(s => 
          s.id === editingNoteId ? { ...s, notes: noteText } : s
        ));
        setEditingNoteId(null);
        setNoteText('');
      }
    } catch (err) {
      setError('保存备注失败');
    }
  };

  const getStatusColor = (completed: boolean) => {
    return completed ? 'bg-green-500' : 'bg-gray-300';
  };

  const getStatusBorder = (completed: boolean) => {
    return completed ? 'border-green-200' : 'border-gray-200';
  };

  if (loading && events.length === 0) {
    return <LoadingSpinner message="加载婚礼流程中..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchEvents} />;
  }

  if (events.length === 0) {
    return (
      <EmptyState 
        title="暂无婚礼流程" 
        description="还没有安排任何婚礼环节，请添加仪式节点开始规划"
      />
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* 时间线视图 */}
      <div className="lg:w-1/3">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            婚礼流程时间线
          </h2>
          
          <div className="space-y-3">
            {events.map((event, index) => (
              <div 
                key={event.id}
                className={`relative pl-8 pb-6 ${index < events.length - 1 ? '' : 'pb-0'}`}
              >
                {/* 时间线连接线 */}
                {index < events.length - 1 && (
                  <div className={`absolute left-3 top-8 w-0.5 h-full ${event.completed ? 'bg-green-300' : 'bg-gray-200'}`}></div>
                )}
                
                {/* 时间点 */}
                <div 
                  className={`absolute left-0 top-1 w-7 h-7 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all ${
                    selectedEventId === event.id 
                      ? 'border-rose-500 bg-rose-50' 
                      : getStatusBorder(event.completed)
                  }`}
                  onClick={() => fetchEventDetails(event.id)}
                >
                  <div className={`w-3 h-3 rounded-full ${getStatusColor(event.completed)}`}></div>
                </div>
                
                {/* 事件卡片 */}
                <div 
                  className={`bg-gray-50 rounded-lg p-3 cursor-pointer transition-all hover:bg-gray-100 ${
                    selectedEventId === event.id ? 'ring-2 ring-rose-500 bg-rose-50' : ''
                  }`}
                  onClick={() => fetchEventDetails(event.id)}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                      {event.time}
                    </span>
                    {perspective === 'team' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleEventCompletion(event.id, event.completed);
                        }}
                        className={`text-xs px-2 py-1 rounded transition-colors ${
                          event.completed 
                            ? 'bg-green-100 text-green-700 hover:bg-green-200' 
                            : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                        }`}
                      >
                        {event.completed ? '已完成' : '进行中'}
                      </button>
                    )}
                  </div>
                  <h3 className={`font-medium text-sm ${event.completed ? 'text-gray-500 line-through' : 'text-gray-800'}`}>
                    {event.title}
                  </h3>
                  {event.description && (
                    <p className="text-xs text-gray-500 mt-1">{event.description}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* 拍摄清单 */}
      <div className="lg:w-2/3">
        {selectedEventId ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <svg className="w-5 h-5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                  拍摄清单
                </h2>
                
                {perspective === 'team' && shots.length > 0 && (
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={selectedShots.size === shots.length && shots.length > 0}
                        onChange={selectAllShots}
                        className="rounded border-gray-300 text-rose-500 focus:ring-rose-500"
                      />
                      全选
                    </label>
                    {selectedShots.size > 0 && (
                      <button
                        onClick={batchMarkComplete}
                        className="px-3 py-1.5 bg-rose-500 text-white text-sm rounded-lg hover:bg-rose-600 transition-colors"
                      >
                        标记已完成 ({selectedShots.size})
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
            
            {loading ? (
              <LoadingSpinner message="加载拍摄清单中..." />
            ) : shots.length === 0 ? (
              <EmptyState 
                title="暂无拍摄清单" 
                description="该环节还没有添加任何拍摄镜头"
              />
            ) : (
              <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
                {shots.map((shot) => (
                  <div 
                    key={shot.id}
                    className={`p-4 hover:bg-gray-50 transition-colors ${
                      shot.completed ? 'bg-green-50/50' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {perspective === 'team' && (
                        <input 
                          type="checkbox" 
                          checked={selectedShots.has(shot.id)}
                          onChange={() => toggleShotSelection(shot.id)}
                          className="mt-1 rounded border-gray-300 text-rose-500 focus:ring-rose-500"
                        />
                      )}
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          {perspective === 'team' && (
                            <button
                              onClick={() => toggleShotCompletion(shot.id, shot.completed)}
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                                shot.completed 
                                  ? 'bg-green-500 border-green-500' 
                                  : 'border-gray-300 hover:border-rose-400'
                              }`}
                            >
                              {shot.completed && (
                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </button>
                          )}
                          
                          <h4 className={`font-medium text-sm ${
                            shot.completed ? 'text-gray-500 line-through' : 'text-gray-800'
                          }`}>
                            {shot.title}
                          </h4>
                          
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                            {shot.assignee}
                          </span>
                        </div>
                        
                        {shot.description && (
                          <p className="text-xs text-gray-500 mt-1 ml-7">{shot.description}</p>
                        )}
                        
                        {shot.notes && (
                          <div className="mt-2 ml-7">
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-2 text-xs text-yellow-800">
                              <span className="font-medium">备注：</span>
                              {shot.notes}
                            </div>
                          </div>
                        )}
                        
                        {perspective === 'team' && (
                          <div className="mt-2 ml-7">
                            {editingNoteId === shot.id ? (
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={noteText}
                                  onChange={(e) => setNoteText(e.target.value)}
                                  placeholder="添加备注..."
                                  className="flex-1 text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-rose-500"
                                />
                                <button
                                  onClick={saveNote}
                                  className="px-3 py-1.5 bg-rose-500 text-white text-sm rounded-lg hover:bg-rose-600"
                                >
                                  保存
                                </button>
                                <button
                                  onClick={() => {
                                    setEditingNoteId(null);
                                    setNoteText('');
                                  }}
                                  className="px-3 py-1.5 bg-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-300"
                                >
                                  取消
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setEditingNoteId(shot.id);
                                  setNoteText(shot.notes || '');
                                }}
                                className="text-xs text-rose-500 hover:text-rose-600"
                              >
                                + 添加备注
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
            <EmptyState 
              title="选择一个环节" 
              description="点击左侧时间线中的任意环节，查看对应的拍摄清单"
              icon={
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                </svg>
              }
            />
          </div>
        )}
      </div>
    </div>
  );
};
