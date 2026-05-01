// @refresh reload
import { Suspense } from "solid-js";
import {
  Body,
  ErrorBoundary,
  FileRoutes,
  Head,
  Html,
  Meta,
  Routes,
  Scripts,
  Title,
} from "@solidjs/start";
import "./app.css";

export default function Root() {
  return (
    <Html lang="zh-CN">
      <Head>
        <Title>健身工作室体测数据跟踪系统</Title>
        <Meta charset="utf-8" />
        <Meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta name="description" content="健身工作室私教课体测数据跟踪系统" />
      </Head>
      <Body>
        <ErrorBoundary fallback={(e) => <div class="text-red-500 p-4">{e.message}</div>}>
          <Suspense fallback={<div class="flex items-center justify-center min-h-screen bg-gray-50">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          </div>}>
            <Routes>
              <FileRoutes />
            </Routes>
          </Suspense>
        </ErrorBoundary>
        <Scripts />
      </Body>
    </Html>
  );
}
