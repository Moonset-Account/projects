import { A, useNavigate } from "@solidjs/router";
import { Navbar } from "~/components/Navbar";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div>
      <Navbar />
      <main class="container py-8">
        <div class="text-center mb-12">
          <h1 class="text-4xl font-bold mb-4 bg-gradient-to-r from-pink-500 to-rose-500 bg-clip-text text-transparent">
            美容院会员管理系统
          </h1>
          <p class="text-gray-600 text-lg max-w-2xl mx-auto">
            专业的会员疗程管理与复购转化解决方案，助力美容院提升客户留存与业绩增长
          </p>
        </div>

        <div class="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div
            class="card p-6 cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => navigate("/members")}
          >
            <div class="text-4xl mb-4">👤</div>
            <h2 class="text-xl font-semibold mb-2">会员档案与疗程核销</h2>
            <p class="text-gray-600 mb-4">
              查看会员详细信息、皮肤状态标签、项目包余额、核销记录、护理备注和下次到店提醒
            </p>
            <div class="flex flex-wrap gap-2">
              <span class="tag tag-info">会员管理</span>
              <span class="tag tag-primary">疗程核销</span>
              <span class="tag tag-success">护理记录</span>
            </div>
          </div>

          <div
            class="card p-6 cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => navigate("/dashboard")}
          >
            <div class="text-4xl mb-4">📊</div>
            <h2 class="text-xl font-semibold mb-2">顾问跟进与复购转化看板</h2>
            <p class="text-gray-600 mb-4">
              查看客户分层、转化漏斗、跟进日历、业绩排行和异常流失预警
            </p>
            <div class="flex flex-wrap gap-2">
              <span class="tag tag-warning">数据分析</span>
              <span class="tag tag-primary">业绩追踪</span>
              <span class="tag tag-error">流失预警</span>
            </div>
          </div>
        </div>

        <div class="mt-16 text-center">
          <h3 class="text-xl font-semibold mb-6">核心功能</h3>
          <div class="grid md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div class="p-4">
              <div class="text-2xl mb-2">🏷️</div>
              <h4 class="font-medium mb-1">皮肤标签</h4>
              <p class="text-sm text-gray-500">精准记录客户皮肤状态</p>
            </div>
            <div class="p-4">
              <div class="text-2xl mb-2">📦</div>
              <h4 class="font-medium mb-1">疗程管理</h4>
              <p class="text-sm text-gray-500">实时追踪项目包剩余次数</p>
            </div>
            <div class="p-4">
              <div class="text-2xl mb-2">📅</div>
              <h4 class="font-medium mb-1">跟进提醒</h4>
              <p class="text-sm text-gray-500">智能提醒下次到店时间</p>
            </div>
            <div class="p-4">
              <div class="text-2xl mb-2">📈</div>
              <h4 class="font-medium mb-1">数据看板</h4>
              <p class="text-sm text-gray-500">全方位数据分析与洞察</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
