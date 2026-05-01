import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  Link,
  useLoaderData,
  useNavigation,
  useLocation,
} from "@remix-run/react";
import type { LinksFunction } from "@remix-run/node";
import { json } from "@remix-run/node";
import { prisma } from "~/utils/db.server";
import tailwindcss from "./tailwind.css?url";
import { FiPackage, FiUsers, FiBell, FiAlertCircle } from "react-icons/fi";

export const links: LinksFunction = () => [
  { rel: "stylesheet", href: tailwindcss },
];

export async function loader() {
  const pendingReminders = await prisma.reminder.count({
    where: { isCompleted: false },
  });
  
  const samplesCount = await prisma.sample.count();
  const customersCount = await prisma.customer.count();
  
  return json({
    stats: {
      pendingReminders,
      samplesCount,
      customersCount,
    },
  });
}

export function Layout({ children }: { children: React.ReactNode }) {
  const data = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const location = useLocation();
  const isLoading = navigation.state !== "idle";

  const navItems = [
    { path: "/", icon: FiPackage, label: "样品管理", key: "samples" },
    { path: "/customers", icon: FiUsers, label: "客户管理", key: "customers" },
  ];

  return (
    <html lang="zh-CN">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="bg-gray-50 min-h-screen">
        <div className="flex h-screen overflow-hidden">
          <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-sm">
            <div className="p-6 border-b border-gray-100">
              <Link to="/" className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
                  <FiPackage className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="font-bold text-gray-900 text-lg">样品追踪</h1>
                  <p className="text-xs text-gray-500">外贸 SOHO CRM</p>
                </div>
              </Link>
            </div>

            <nav className="flex-1 p-4 space-y-1">
              {navItems.map((item) => {
                const isActive =
                  item.key === "samples"
                    ? location.pathname === "/"
                    : location.pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.key}
                    to={item.path}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? "bg-primary-50 text-primary-600"
                        : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-gray-100">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <FiBell className="w-4 h-4 text-warning-600" />
                  <span className="text-sm font-medium text-gray-700">待办提醒</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <span className="text-xl font-bold text-warning-600">
                      {data?.stats?.pendingReminders || 0}
                    </span>
                    <span className="text-xs text-gray-500">待处理</span>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <main className="flex-1 overflow-auto">
            {isLoading ? (
              <div className="fixed inset-0 bg-white/50 z-50 flex items-center justify-center">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
                  <span className="text-gray-600">加载中...</span>
                </div>
              </div>
            ) : null}
            {children}
          </main>
        </div>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary() {
  return (
    <html>
      <head>
        <title>出错了</title>
        <Meta />
        <Links />
      </head>
      <body>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="max-w-md w-full mx-4 text-center">
            <div className="w-16 h-16 bg-danger-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiAlertCircle className="w-8 h-8 text-danger-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">出错了</h1>
            <p className="text-gray-600 mb-4">
              抱歉，页面加载时发生错误。请刷新页面重试。
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              返回首页
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
