import Link from 'next/link';
import { FileCheck, Calendar, Users, Star, Clock, AlertCircle } from 'lucide-react';

export default function Home() {
  return (
    <div className="space-y-8">
      <div className="text-center py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">
          月嫂面试进度与背调系统
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          专业的家政服务中介管理平台，帮助您高效管理月嫂档案、背调核实、面试档期和客户反馈。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/nannies"
          className="card hover:shadow-md transition-shadow duration-200 group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center group-hover:bg-primary-200 transition-colors">
              <FileCheck className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">月嫂档案管理</h2>
              <p className="text-sm text-gray-500">录入、背调核实、评分</p>
            </div>
          </div>
        </Link>

        <Link
          href="/interviews"
          className="card hover:shadow-md transition-shadow duration-200 group"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center group-hover:bg-success-200 transition-colors">
              <Calendar className="w-6 h-6 text-success-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">面试档期管理</h2>
              <p className="text-sm text-gray-500">排期、状态流转、反馈</p>
            </div>
          </div>
        </Link>

        <div className="card hover:shadow-md transition-shadow duration-200 opacity-60 cursor-not-allowed">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-warning-100 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-warning-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">客户管理</h2>
              <p className="text-sm text-gray-500">即将上线</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-warning-500" />
            系统功能
          </h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-2">
              <CheckIcon className="w-5 h-5 text-success-500 mt-0.5" />
              <span className="text-gray-700">
                <strong>OCR 简历校对</strong> - 自动识别简历信息，支持人工核对
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckIcon className="w-5 h-5 text-success-500 mt-0.5" />
              <span className="text-gray-700">
                <strong>技能标签管理</strong> - 灵活的标签系统，支持自定义
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckIcon className="w-5 h-5 text-success-500 mt-0.5" />
              <span className="text-gray-700">
                <strong>风险标记</strong> - 高风险标签高亮显示，一目了然
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckIcon className="w-5 h-5 text-success-500 mt-0.5" />
              <span className="text-gray-700">
                <strong>评分可视化</strong> - 柱状图、评分卡多维度展示
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckIcon className="w-5 h-5 text-success-500 mt-0.5" />
              <span className="text-gray-700">
                <strong>时间线记录</strong> - 完整记录操作历史和状态变更
              </span>
            </li>
          </ul>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary-500" />
            快速开始
          </h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-semibold">
                1
              </span>
              <div>
                <h4 className="font-medium text-gray-900">配置数据库</h4>
                <p className="text-sm text-gray-500">
                  修改 .env 中的 DATABASE_URL，执行 npx prisma db push
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-semibold">
                2
              </span>
              <div>
                <h4 className="font-medium text-gray-900">导入示例数据</h4>
                <p className="text-sm text-gray-500">
                  执行 npm run db:seed 导入预设的示例月嫂数据
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-8 h-8 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-semibold">
                3
              </span>
              <div>
                <h4 className="font-medium text-gray-900">启动开发服务器</h4>
                <p className="text-sm text-gray-500">
                  执行 npm run dev，访问 http://localhost:3000
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-warning-200 bg-warning-50">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-6 h-6 text-warning-600 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-warning-800 mb-1">注意事项</h3>
            <p className="text-sm text-warning-700">
              本系统使用模拟数据展示功能。实际使用时，请确保：
            </p>
            <ul className="mt-2 space-y-1 text-sm text-warning-700">
              <li>• 配置真实的 PostgreSQL 数据库连接</li>
              <li>• 实现真实的 OCR 接口（如百度 OCR、腾讯 OCR 等）</li>
              <li>• 添加用户认证和权限控制</li>
              <li>• 配置文件存储服务（如 AWS S3、阿里云 OSS 等）</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
