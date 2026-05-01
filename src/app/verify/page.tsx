'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Loading from '@/components/ui/Loading';

export default function VerifyPage() {
  const router = useRouter();
  const [certificateNumber, setCertificateNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certificateNumber.trim()) {
      setError('请输入证书编号');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/verify/${encodeURIComponent(certificateNumber.trim())}`);
      const data = await res.json();

      if (data.success) {
        router.push(`/verify/${encodeURIComponent(certificateNumber.trim())}`);
      } else {
        setError(data.error || '证书不存在');
      }
    } catch (err) {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-160px)] flex items-center justify-center py-12">
      <div className="w-full max-w-lg mx-4">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-luxury-gold rounded-full mb-4">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">证书真伪查询</h1>
          <p className="text-gray-500">输入证书编号，验证奢侈品鉴定证书的真伪</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="certificateNumber" className="block text-sm font-medium text-gray-700 mb-2">
                证书编号
              </label>
              <input
                id="certificateNumber"
                type="text"
                value={certificateNumber}
                onChange={(e) => {
                  setCertificateNumber(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="例如：LAC-12345678-ABC123"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-luxury-gold focus:border-transparent text-lg"
              />
              {error && (
                <p className="mt-2 text-sm text-red-600">{error}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-luxury-gold text-white rounded-lg hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold text-lg"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  查询中...
                </span>
              ) : (
                '查询证书'
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <h3 className="text-sm font-medium text-gray-700 mb-3">如何找到证书编号？</h3>
            <ul className="space-y-2 text-sm text-gray-500">
              <li className="flex items-start">
                <span className="text-luxury-gold mr-2">•</span>
                证书编号位于鉴定证书的顶部或底部
              </li>
              <li className="flex items-start">
                <span className="text-luxury-gold mr-2">•</span>
                格式通常为：LAC-XXXXXXXX-XXXXXX
              </li>
              <li className="flex items-start">
                <span className="text-luxury-gold mr-2">•</span>
                也可以通过扫描证书上的二维码直接查询
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4 text-center shadow-sm">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h4 className="text-sm font-medium text-gray-700">正品验证</h4>
            <p className="text-xs text-gray-500 mt-1">确认证书有效性</p>
          </div>

          <div className="bg-white rounded-lg p-4 text-center shadow-sm">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <h4 className="text-sm font-medium text-gray-700">透明公开</h4>
            <p className="text-xs text-gray-500 mt-1">查看完整鉴定详情</p>
          </div>

          <div className="bg-white rounded-lg p-4 text-center shadow-sm">
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h4 className="text-sm font-medium text-gray-700">历史追溯</h4>
            <p className="text-xs text-gray-500 mt-1">查看证书版本历史</p>
          </div>
        </div>
      </div>
    </div>
  );
}
