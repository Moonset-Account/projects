import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/router';
import Button from '@/components/Button';
import Loading from '@/components/Loading';
import Head from 'next/head';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(result.error);
      } else {
        router.push('/');
      }
    } catch (err) {
      setError('登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (role: 'teacher' | 'parent') => {
    if (role === 'teacher') {
      setEmail('teacher1@kindergarten.com');
    } else {
      setEmail('parent1@parent.com');
    }
    setPassword('123456');
  };

  return (
    <>
      <Head>
        <title>登录 - 阳光幼儿园</title>
      </Head>
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <div className="text-6xl mb-4">🏫</div>
            <h1 className="text-3xl font-bold text-gray-900">阳光幼儿园</h1>
            <p className="text-gray-500 mt-2">每日出勤记录与膳食公示系统</p>
          </div>

          <div className="card">
            <h2 className="card-title text-center">账号登录</h2>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="label">
                  邮箱
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input"
                  placeholder="请输入邮箱"
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="label">
                  密码
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input"
                  placeholder="请输入密码"
                  required
                />
              </div>

              <Button type="submit" className="w-full" loading={loading} size="lg">
                登录
              </Button>
            </form>

            <div className="mt-6 pt-4 border-t border-gray-100">
              <p className="text-sm text-gray-500 text-center mb-3">快速登录（测试用）</p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => quickLogin('teacher')}
                  className="p-3 bg-primary-50 hover:bg-primary-100 rounded-lg text-sm text-primary-700 transition-colors"
                >
                  👨‍🏫 教师账号
                </button>
                <button
                  onClick={() => quickLogin('parent')}
                  className="p-3 bg-secondary-50 hover:bg-secondary-100 rounded-lg text-sm text-secondary-700 transition-colors"
                >
                  👨‍👩‍👧 家长账号
                </button>
              </div>
            </div>
          </div>

          <p className="text-center text-gray-400 text-xs mt-6">
            默认密码：123456
          </p>
        </div>
      </div>
    </>
  );
}

LoginPage.displayName = 'LoginPage';
