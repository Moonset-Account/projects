import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/layout/Header";
import Navigation from "@/components/layout/Navigation";

export const metadata: Metadata = {
  title: "花店订单管理系统",
  description: "花店订单管理与供货商进货追踪系统",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-gray-50">
        <div className="flex flex-col min-h-screen">
          <Header />
          <main className="flex-1 pb-20 md:pb-6">
            {children}
          </main>
          <Navigation />
        </div>
      </body>
    </html>
  );
}
