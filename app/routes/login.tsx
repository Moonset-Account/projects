import type { ActionFunctionArgs, LoaderFunctionArgs, MetaFunction } from '@remix-run/node';
import { Form, useActionData, useNavigation, useSearchParams, redirect } from '@remix-run/react';
import { z } from 'zod';
import { prisma } from '~/utils/db.server';
import { createUserSession, getUser } from '~/utils/session.server';
import { ButtonLoading } from '~/components/Loading';

export const meta: MetaFunction = () => {
  return [
    { title: '登录 - 物业收费系统' },
  ];
};

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await getUser(request);
  if (user) {
    return redirect('/');
  }
  return null;
}

const loginSchema = z.object({
  username: z.string().min(1, '请输入用户名'),
  password: z.string().min(1, '请输入密码'),
});

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const values = Object.fromEntries(formData);

  const validated = loginSchema.safeParse(values);
  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors,
      values: { username: values.username as string },
    };
  }

  const { username, password } = validated.data;

  const user = await prisma.user.findUnique({
    where: { username },
  });

  if (!user || user.password !== password) {
    return {
      errors: { username: ['用户名或密码错误'] },
      values: { username },
    };
  }

  const url = new URL(request.url);
  const redirectTo = url.searchParams.get('redirectTo') || '/';

  return createUserSession(user.id, redirectTo);
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light dark" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/tailwindcss@3.4.1/dist/tailwind.min.css" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}

export default function Login() {
  const actionData = useActionData<typeof action>();
  const navigation = useNavigation();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirectTo');

  const isSubmitting = navigation.state === 'submitting';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">物业收费系统</h1>
          <p className="text-gray-500 mt-2">老旧小区专属解决方案</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">登录账户</h2>

          <Form method="post" className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                用户名
              </label>
              <input
                type="text"
                name="username"
                defaultValue={actionData?.values?.username}
                placeholder="请输入用户名"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {actionData?.errors?.username && (
                <p className="mt-1 text-sm text-red-600">
                  {actionData.errors.username[0]}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                密码
              </label>
              <input
                type="password"
                name="password"
                placeholder="请输入密码"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {actionData?.errors?.password && (
                <p className="mt-1 text-sm text-red-600">
                  {actionData.errors.password[0]}
                </p>
              )}
            </div>

            {redirectTo && (
              <input type="hidden" name="redirectTo" value={redirectTo} />
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full px-4 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? (
                <ButtonLoading />
              ) : (
                '登录'
              )}
            </button>
          </Form>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <p className="text-sm text-gray-500 mb-3">测试账号：</p>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between bg-blue-50 rounded-lg p-2">
                <span className="text-gray-700">管理员</span>
                <code className="bg-white px-2 py-0.5 rounded text-gray-600">admin / admin123</code>
              </div>
              <div className="flex items-center justify-between bg-green-50 rounded-lg p-2">
                <span className="text-gray-700">住户</span>
                <code className="bg-white px-2 py-0.5 rounded text-gray-600">zhangsan / zs123456</code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
