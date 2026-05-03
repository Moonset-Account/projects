'use client';

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { REPAIR_CATEGORIES } from '@/types';

const COLORS = ['#0ea5e9', '#22c55e', '#f59e0b', '#ef4444', '#a855f7', '#ec4899', '#06b6d4', '#84cc16'];

interface MonthlyData {
  month: string;
  profit: number;
  cost: number;
  sales: number;
}

interface RepairCategoryStats {
  [key: string]: number;
}

interface ProfitChartProps {
  monthlyData: MonthlyData[];
  repairCategoryStats: RepairCategoryStats;
}

export default function ProfitChart({ monthlyData, repairCategoryStats }: ProfitChartProps) {
  const pieData = Object.entries(repairCategoryStats).map(([key, value]) => {
    const category = REPAIR_CATEGORIES.find(c => c.value === key);
    return {
      name: category?.label || key,
      value: value,
    };
  }).filter(d => d.value > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="card">
        <div className="card-header">
          <h3 className="font-semibold text-gray-900">月度利润趋势</h3>
        </div>
        <div className="card-body">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => `¥${value}`} />
                <Tooltip
                  formatter={(value: number, name: string) => {
                    const labels: Record<string, string> = {
                      profit: '利润',
                      cost: '成本',
                      sales: '销售额',
                    };
                    return [`¥${value.toFixed(0)}`, labels[name] || name];
                  }}
                />
                <Legend
                  formatter={(value) => {
                    const labels: Record<string, string> = {
                      profit: '利润',
                      cost: '成本',
                      sales: '销售额',
                    };
                    return labels[value] || value;
                  }}
                />
                <Line type="monotone" dataKey="sales" stroke="#0ea5e9" strokeWidth={2} dot={{ fill: '#0ea5e9' }} />
                <Line type="monotone" dataKey="cost" stroke="#f59e0b" strokeWidth={2} dot={{ fill: '#f59e0b' }} />
                <Line type="monotone" dataKey="profit" stroke="#22c55e" strokeWidth={2} dot={{ fill: '#22c55e' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="font-semibold text-gray-900">维修成本分布</h3>
        </div>
        <div className="card-body">
          {pieData.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [`¥${value.toFixed(0)}`, '成本']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-gray-500">
              暂无维修成本数据
            </div>
          )}
        </div>
      </div>

      <div className="card lg:col-span-2">
        <div className="card-header">
          <h3 className="font-semibold text-gray-900">销售与利润对比</h3>
        </div>
        <div className="card-body">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(value) => `¥${value}`} />
                <Tooltip
                  formatter={(value: number, name: string) => {
                    const labels: Record<string, string> = {
                      profit: '利润',
                      cost: '成本',
                      sales: '销售额',
                    };
                    return [`¥${value.toFixed(0)}`, labels[name] || name];
                  }}
                />
                <Legend
                  formatter={(value) => {
                    const labels: Record<string, string> = {
                      profit: '利润',
                      cost: '成本',
                      sales: '销售额',
                    };
                    return labels[value] || value;
                  }}
                />
                <Bar dataKey="sales" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cost" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="profit" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
