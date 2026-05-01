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
  AreaChart,
  Area,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { cn } from "~/lib/utils";

const CHART_COLORS = {
  primary: "#3b82f6",
  success: "#10b981",
  warning: "#f59e0b",
  danger: "#ef4444",
  accent: "#8b5cf6",
  secondary: "#64748b",
};

interface UptimeChartProps {
  data: {
    date: string;
    machine: string;
    uptime: number;
    total: number;
  }[];
  className?: string;
}

export function UptimeChart({ data, className }: UptimeChartProps) {
  const processedData = data.reduce((acc: any[], item) => {
    const existing = acc.find(d => d.date === item.date);
    if (existing) {
      existing[item.machine] = item.uptime;
    } else {
      acc.push({
        date: item.date,
        [item.machine]: item.uptime,
      });
    }
    return acc;
  }, []);

  const machines = [...new Set(data.map(d => d.machine))];
  const colorPalette = [CHART_COLORS.primary, CHART_COLORS.success, CHART_COLORS.warning, CHART_COLORS.accent, CHART_COLORS.secondary];

  return (
    <div className={cn("industrial-card p-5", className)}>
      <h3 className="text-white font-medium text-lg mb-4">开机率趋势</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={processedData}>
            <defs>
              {machines.map((machine, index) => (
                <linearGradient key={machine} id={`color${index}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={colorPalette[index % colorPalette.length]} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={colorPalette[index % colorPalette.length]} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            <XAxis
              dataKey="date"
              stroke="#94a3b8"
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              tickLine={{ stroke: "#475569" }}
            />
            <YAxis
              stroke="#94a3b8"
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              tickLine={{ stroke: "#475569" }}
              label={{ value: "小时", angle: -90, position: "insideLeft", fill: "#94a3b8", fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #475569",
                borderRadius: "8px",
                color: "#e2e8f0",
              }}
              labelStyle={{ color: "#94a3b8" }}
            />
            <Legend
              wrapperStyle={{ color: "#94a3b8" }}
            />
            {machines.map((machine, index) => (
              <Area
                key={machine}
                type="monotone"
                dataKey={machine}
                stroke={colorPalette[index % colorPalette.length]}
                fillOpacity={1}
                fill={`url(#color${index})`}
                strokeWidth={2}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

interface ToolUsageChartProps {
  data: {
    name: string;
    used: number;
    total: number;
    status: string;
  }[];
  className?: string;
}

export function ToolUsageChart({ data, className }: ToolUsageChartProps) {
  const chartData = data.map((item) => ({
    ...item,
    remaining: item.total - item.used,
    percentage: Math.round((item.used / item.total) * 100),
  }));

  return (
    <div className={cn("industrial-card p-5", className)}>
      <h3 className="text-white font-medium text-lg mb-4">刀具使用寿命分布</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" horizontal={false} />
            <XAxis
              type="number"
              stroke="#94a3b8"
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              tickLine={{ stroke: "#475569" }}
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
            />
            <YAxis
              dataKey="name"
              type="category"
              stroke="#94a3b8"
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              tickLine={{ stroke: "#475569" }}
              width={80}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #475569",
                borderRadius: "8px",
                color: "#e2e8f0",
              }}
              formatter={(value: number, name: string) => [
                `${value}%`,
                name === "used" ? "已使用" : "剩余",
              ]}
            />
            <Bar dataKey="percentage" radius={[0, 4, 4, 0]}>
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={
                    entry.percentage >= 90 ? CHART_COLORS.danger :
                    entry.percentage >= 70 ? CHART_COLORS.warning :
                    CHART_COLORS.success
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

interface StatsPieChartProps {
  data: {
    name: string;
    value: number;
    color: string;
  }[];
  title: string;
  className?: string;
}

export function StatsPieChart({ data, title, className }: StatsPieChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className={cn("industrial-card p-5", className)}>
      <h3 className="text-white font-medium text-lg mb-4">{title}</h3>
      <div className="h-64 flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={2}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #475569",
                borderRadius: "8px",
                color: "#e2e8f0",
              }}
              formatter={(value: number, name: string) => [
                `${value} (${Math.round((value / total) * 100)}%)`,
                name,
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap justify-center gap-4 mt-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-industrial-textMuted text-xs">
              {item.name}: {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface WeeklyTrendChartProps {
  data: {
    day: string;
    operations: number;
    toolChanges: number;
    alerts: number;
  }[];
  className?: string;
}

export function WeeklyTrendChart({ data, className }: WeeklyTrendChartProps) {
  return (
    <div className={cn("industrial-card p-5", className)}>
      <h3 className="text-white font-medium text-lg mb-4">周运行趋势</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
            <XAxis
              dataKey="day"
              stroke="#94a3b8"
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              tickLine={{ stroke: "#475569" }}
            />
            <YAxis
              stroke="#94a3b8"
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              tickLine={{ stroke: "#475569" }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #475569",
                borderRadius: "8px",
                color: "#e2e8f0",
              }}
              labelStyle={{ color: "#94a3b8" }}
            />
            <Legend wrapperStyle={{ color: "#94a3b8" }} />
            <Line
              type="monotone"
              dataKey="operations"
              name="加工次数"
              stroke={CHART_COLORS.primary}
              strokeWidth={2}
              dot={{ fill: CHART_COLORS.primary, strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="toolChanges"
              name="刀具更换"
              stroke={CHART_COLORS.warning}
              strokeWidth={2}
              dot={{ fill: CHART_COLORS.warning, strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
            <Line
              type="monotone"
              dataKey="alerts"
              name="预警数量"
              stroke={CHART_COLORS.danger}
              strokeWidth={2}
              dot={{ fill: CHART_COLORS.danger, strokeWidth: 2 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export { CHART_COLORS };
