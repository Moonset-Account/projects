import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import Head from 'next/head';
import Loading from '@/components/Loading';
import EmptyState from '@/components/EmptyState';
import ErrorMessage from '@/components/ErrorMessage';
import Button from '@/components/Button';
import { LeaveStatus, Role, LeaveApplication } from '@prisma/client';
import { formatDate, formatDateTime, getLeaveStatusText, getLeaveStatusColor } from '@/lib/utils';

interface Leave extends LeaveApplication {
  child: { id: string; name: string; class?: { name: string } };
  parent: { id: string; name: string };
  approver?: { id: string; name: string };
}

export default function LeavesPage() {
  const { data: session } = useSession();
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [processing, setProcessing] = useState(false);
  
  const [selectedChild, setSelectedChild] = useState('');
  const [leaveType, setLeaveType] = useState('病假');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');

  const isTeacher = session?.user.role === Role.TEACHER;

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') {
        params.append('status', statusFilter);
      }
      const res = await fetch(`/api/leaves?${params.toString()}`);
      if (!res.ok) throw new Error('获取请假记录失败');
      const data = await res.json();
      setLeaves(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取数据失败');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const handleApprove = async (leaveId: string, approved: boolean, remark?: string) => {
    setProcessing(true);
    try {
      const res = await fetch(`/api/leaves/${leaveId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: approved ? LeaveStatus.APPROVED : LeaveStatus.REJECTED,
          approveRemark: remark,
        }),
      });
      if (res.ok) {
        fetchLeaves();
      }
    } catch (err) {
      console.error('审批失败:', err);
    } finally {
      setProcessing(false);
    }
  };

  const handleCreateLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    try {
      const res = await fetch('/api/leaves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childId: selectedChild,
          startDate,
          endDate,
          reason,
          type: leaveType,
        }),
      });
      if (res.ok) {
        setShowCreateModal(false);
        setSelectedChild('');
        setReason('');
        fetchLeaves();
      }
    } catch (err) {
      console.error('提交请假失败:', err);
    } finally {
      setProcessing(false);
    }
  };

  if (error) {
    return <ErrorMessage message={error} onRetry={() => { setError(''); fetchLeaves(); }} />;
  }

  const pendingCount = leaves.filter(l => l.status === LeaveStatus.PENDING).length;

  return (
    <>
      <Head>
        <title>{isTeacher ? '请假审批' : '请假申请'} - 阳光幼儿园</title>
        <meta name="description" content={isTeacher ? '审批家长请假申请' : '提交请假申请并查看审批状态'} />
      </Head>

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isTeacher ? '请假审批' : '请假申请'}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {isTeacher ? '管理班级请假申请' : '查看和提交孩子的请假申请'}
            </p>
          </div>
          {!isTeacher && (
            <Button onClick={() => setShowCreateModal(true)}>
              ➕ 提交请假申请
            </Button>
          )}
        </div>

        {isTeacher && (
          <div className="flex flex-wrap gap-2">
            {[{ key: 'all', label: '全部' }, { key: 'PENDING', label: `待审批 (${pendingCount})` }, { key: 'APPROVED', label: '已通过' }, { key: 'REJECTED', label: '已拒绝' }].map((item) => (
              <button
                key={item.key}
                onClick={() => setStatusFilter(item.key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  statusFilter === item.key
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <Loading />
        ) : leaves.length === 0 ? (
          <EmptyState
            title="暂无请假记录"
            description={isTeacher ? '当前没有待处理的请假申请' : '您还没有提交过请假申请'}
            action={
              !isTeacher ? (
                <Button onClick={() => setShowCreateModal(true)}>
                  提交请假申请
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="space-y-4">
            {leaves.map((leave) => (
              <div key={leave.id} className="card">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h3 className="font-semibold text-gray-900">{leave.child.name}</h3>
                      <span className={`badge ${getLeaveStatusColor(leave.status)}`}>
                        {getLeaveStatusText(leave.status)}
                      </span>
                      <span className="badge bg-blue-100 text-blue-700">
                        {leave.type}
                      </span>
                    </div>
                    <div className="space-y-1 text-sm text-gray-600">
                      <p>📅 请假时间：{formatDate(new Date(leave.startDate))} 至 {formatDate(new Date(leave.endDate))}</p>
                      <p>📝 请假原因：{leave.reason}</p>
                      <p>👤 申请人：{leave.parent.name}</p>
                      {leave.approver && (
                        <p>✅ 审批人：{leave.approver.name}（{formatDateTime(new Date(leave.updatedAt))}）</p>
                      )}
                      {leave.approveRemark && (
                        <p>💬 审批意见：{leave.approveRemark}</p>
                      )}
                    </div>
                  </div>
                  {isTeacher && leave.status === LeaveStatus.PENDING && (
                    <div className="flex sm:flex-col gap-2">
                      <Button
                        onClick={() => handleApprove(leave.id, true)}
                        loading={processing}
                        size="sm"
                      >
                        ✓ 通过
                      </Button>
                      <Button
                        onClick={() => handleApprove(leave.id, false)}
                        variant="danger"
                        loading={processing}
                        size="sm"
                      >
                        ✗ 拒绝
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">提交请假申请</h3>
            <form onSubmit={handleCreateLeave} className="space-y-4">
              <div>
                <label className="label">孩子姓名</label>
                <select
                  value={selectedChild}
                  onChange={(e) => setSelectedChild(e.target.value)}
                  className="input"
                  required
                >
                  <option value="">请选择</option>
                  {/* 这里应该从API获取家长的孩子列表 */}
                  <option value="child-xiaoming">王小明</option>
                  <option value="child-xiaogang">李小刚</option>
                </select>
              </div>
              <div>
                <label className="label">请假类型</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="input"
                >
                  <option value="病假">病假</option>
                  <option value="事假">事假</option>
                  <option value="其他">其他</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">开始日期</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="label">结束日期</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="input"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="label">请假原因</label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="input h-24 resize-none"
                  placeholder="请详细说明请假原因..."
                  required
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  取消
                </Button>
                <Button type="submit" loading={processing}>
                  提交申请
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
