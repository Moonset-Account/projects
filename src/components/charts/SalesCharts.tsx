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
  AreaChart,
  Area,
  BarChart,
  Bar,
} from 'recharts';
import { SalesData, SKU } from '@/types';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

const CHART_COLORS = [
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
];

interface SalesTrendChartProps {
  data: (SalesData & { sku?: SKU })[];
  selectedSkus: string[];
  height?: number;
}

export function SalesTrendChart({ data, selectedSkus, height = 300 }: SalesTrendChartProps) {
  const groupedByDate = data.reduce((acc, item) => {
    const dateKey = item.date;
    if (!acc[dateKey]) {
      acc[dateKey] = {
        date: item.date,
        formattedDate: format(new Date(item.date), 'MM/dd', { locale: zhCN }),
      };
    }
    const skuCode = item.sku?.skuCode || 'SKU';
    acc[dateKey][`${skuCode}_quantity`] = item.quantitySold;
    acc[dateKey][`${skuCode}_revenue`] = item.revenue;
    return acc;
  }, {} as Record<string, any>);

  const chartData = Object.values(groupedByDate).sort((a: any, b: any) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const uniqueSkuCodes = [...new Set(data.map(d => d.sku?.skuCode).filter(Boolean))];
  const skuCodesToShow = 
    selectedSkus.length > 0 
      ? data.filter(d => selectedSkus.includes(d.skuId)).map(d => d.sku?.skuCode).filter(Boolean)
      : uniqueSkuCodes;
  const uniqueSkuCodesToShow = [...new Set(skuCodesToShow)];

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey="formattedDate"
          tick={{ fontSize: 12, fill: '#6b7280' }}
          tickLine={false}
          axisLine={{ stroke: '#e5e7eb' }}
        />
        <YAxis
          tick={{ fontSize: 12, fill: '#6b7280' }}
          tickLine={false}
          axisLine={{ stroke: '#e5e7eb' }}
          label={{ value: '销量', angle: -90, position: 'insideLeft', fill: '#6b7280', fontSize: 12 }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
          }}
          labelFormatter={(label) => `日期: ${label}`}
        />
        <Legend
          wrapperStyle={{ paddingTop: '20px' }}
          iconType="line"
        />
        {uniqueSkuCodesToShow.map((skuCode, index) => (
          <Line
            key={skuCode}
            type="monotone"
            dataKey={`${skuCode}_quantity`}
            name={skuCode}
            stroke={CHART_COLORS[index % CHART_COLORS.length]}
            strokeWidth={2}
            dot={{ r: 3, fill: CHART_COLORS[index % CHART_COLORS.length] }}
            activeDot={{ r: 5 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

interface RevenueTrendChartProps {
  data: (SalesData & { sku?: SKU })[];
  height?: number;
}

export function RevenueTrendChart({ data, height = 250 }: RevenueTrendChartProps) {
  const groupedByDate = data.reduce((acc, item) => {
    const dateKey = item.date;
    if (!acc[dateKey]) {
      acc[dateKey] = {
        date: item.date,
        formattedDate: format(new Date(item.date), 'MM/dd', { locale: zhCN }),
        revenue: 0,
      };
    }
    acc[dateKey].revenue += Number(item.revenue);
    return acc;
  }, {} as Record<string, any>);

  const chartData = Object.values(groupedByDate).sort((a: any, b: any) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 0 }}>
        <defs>
          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey="formattedDate"
          tick={{ fontSize: 11, fill: '#6b7280' }}
          tickLine={false}
          axisLine={{ stroke: '#e5e7eb' }}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#6b7280' }}
          tickLine={false}
          axisLine={{ stroke: '#e5e7eb' }}
          tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
          }}
          formatter={(value: number) => [`$${value.toFixed(2)}`, '营收']}
          labelFormatter={(label) => `日期: ${label}`}
        />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="#3b82f6"
          strokeWidth={2}
          fillOpacity={1}
          fill="url(#colorRevenue)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

interface DailySalesBarChartProps {
  data: (SalesData & { sku?: SKU })[];
  height?: number;
}

export function DailySalesBarChart({ data, height = 250 }: DailySalesBarChartProps) {
  const groupedByDate = data.reduce((acc, item) => {
    const dateKey = item.date;
    if (!acc[dateKey]) {
      acc[dateKey] = {
        date: item.date,
        formattedDate: format(new Date(item.date), 'MM/dd', { locale: zhCN }),
        quantity: 0,
        orders: 0,
      };
    }
    acc[dateKey].quantity += item.quantitySold;
    acc[dateKey].orders += item.ordersCount;
    return acc;
  }, {} as Record<string, any>);

  const chartData = Object.values(groupedByDate).sort((a: any, b: any) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={chartData} margin={{ top: 10, right: 30, left: 20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis
          dataKey="formattedDate"
          tick={{ fontSize: 11, fill: '#6b7280' }}
          tickLine={false}
          axisLine={{ stroke: '#e5e7eb' }}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#6b7280' }}
          tickLine={false}
          axisLine={{ stroke: '#e5e7eb' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'white',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
          }}
          labelFormatter={(label) => `日期: ${label}`}
        />
        <Legend />
        <Bar dataKey="quantity" name="销量" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        <Bar dataKey="orders" name="订单数" fill="#10b981" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
