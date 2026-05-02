import React from 'react';
import Link from 'next/link';
import Head from 'next/head';

export default function ForbiddenPage() {
  return (
    <>
      <Head>
        <title>403 - 无权限访问</title>
      </Head>
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">
        <div className="text-8xl mb-6">🔒</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">无权限访问</h1>
        <p className="text-gray-500 mb-6 text-center max-w-md">
          抱歉，您没有权限访问此页面。如果您认为这是错误，请联系管理员。
        </p>
        <Link
          href="/"
          className="px-6 py-3 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          返回首页
        </Link>
      </div>
    </>
  );
}
