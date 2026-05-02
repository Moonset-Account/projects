import React from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Loading from '@/components/Loading';
import { Role } from '@prisma/client';
import Head from 'next/head';

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  if (status === 'loading') {
    return <Loading fullScreen />;
  }

  if (!session) {
    if (typeof window !== 'undefined') {
      router.push('/login');
    }
    return null;
  }

  const isTeacher = session.user.role === Role.TEACHER;

  const teacherActions = [
    {
      icon: '📋',
      title: '出勤管理',
      description: '班级点名、查看统计、导出名册',
      path: '/attendance',
      color: 'bg-blue-50 hover:bg-blue-100 text-blue-700',
    },
    {
      icon: '📝',
      title: '请假审批',
      description: '审批家长请假申请',
      path: '/leaves',
      color: 'bg-yellow-50 hover:bg-yellow-100 text-yellow-700',
    },
    {
      icon: '🍽️',
      title: '膳食管理',
      description: '编辑菜谱、发布公示',
      path: '/meals',
      color: 'bg-green-50 hover:bg-green-100 text-green-700',
    },
  ];

  const parentActions = [
    {
      icon: '🍽️',
      title: '今日菜谱',
      description: '查看每日膳食安排、营养成分',
      path: '/meals',
      color: 'bg-green-50 hover:bg-green-100 text-green-700',
    },
    {
      icon: '📝',
      title: '请假申请',
      description: '提交请假申请、查看审批状态',
      path: '/leaves',
      color: 'bg-yellow-50 hover:bg-yellow-100 text-yellow-700',
    },
  ];

  const actions = isTeacher ? teacherActions : parentActions;

  return (
    <>
      <Head>
        <title>首页 - 阳光幼儿园</title>
      </Head>
      <div className="space-y-8">
        <div className="text-center py-8">
          <div className="text-6xl mb-4">🏫</div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            欢迎回来，{session.user.name}
          </h1>
          <p className="text-gray-500">
            {isTeacher ? '今天是点名和菜谱更新的好日子！' : '让我们一起关注孩子的成长！'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {actions.map((action) => (
            <button
              key={action.path}
              onClick={() => router.push(action.path)}
              className={`card text-left transition-all hover:shadow-md ${action.color}`}
            >
              <div className="text-4xl mb-3">{action.icon}</div>
              <h3 className="font-semibold text-lg mb-1">{action.title}</h3>
              <p className="text-sm opacity-80">{action.description}</p>
            </button>
          ))}
        </div>

        <div className="card">
          <h3 className="card-title">📌 快捷提示</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            {isTeacher ? (
              <>
                <li>• 点击孩子头像即可快速标记出勤状态</li>
                <li>• 可以按日期范围导出点名册</li>
                <li>• 家长端只能查看已发布的菜谱</li>
              </>
            ) : (
              <>
                <li>• 菜谱页面可以查看每日营养成分和过敏原提示</li>
                <li>• 请假申请需要老师审批后生效</li>
                <li>• 您可以在历史记录中查看之前的请假记录</li>
              </>
            )}
          </ul>
        </div>
      </div>
    </>
  );
}
