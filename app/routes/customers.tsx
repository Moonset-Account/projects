import { useState } from "react";
import type { LoaderFunctionArgs, SerializeFrom } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData, useNavigate, Link } from "@remix-run/react";
import { prisma } from "~/utils/db.server";
import { ViewToggle } from "~/components/ViewToggle";
import { SearchFilter } from "~/components/SearchFilter";
import { EmptyState } from "~/components/EmptyState";
import {
  CustomerStageBadge,
  IntentLevelBadge,
  PriorityBadge,
} from "~/components/StatusBadge";
import { Timeline } from "~/components/Timeline";
import {
  formatDate,
  formatDateTime,
  CUSTOMER_STAGE_CONFIG,
  STAGE_FUNNEL_ORDER,
  getDaysAhead,
} from "~/utils";
import {
  FiUsers,
  FiPlus,
  FiEye,
  FiEdit,
  FiBell,
  FiMessageSquare,
  FiCalendar,
  FiMail,
  FiPhone,
  FiGlobe,
  FiArrowRight,
  FiX,
  FiCheck,
  FiClock,
  FiPackage,
} from "react-icons/fi";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { CustomerStage, IntentLevel } from "@prisma/client";

type LoaderData = SerializeFrom<typeof loader>;
type CustomerType = LoaderData["customers"][number];
type ReminderType = LoaderData["reminders"][number];
type FunnelDataType = LoaderData["funnelData"];

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const search = url.searchParams.get("search") || "";
  const stage = url.searchParams.get("stage") || "";
  const intent = url.searchParams.get("intent") || "";

  const where: any = {};

  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { company: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { notes: { contains: search, mode: "insensitive" } },
    ];
  }

  if (stage) {
    where.stage = stage as CustomerStage;
  }

  if (intent) {
    where.intentLevel = intent as IntentLevel;
  }

  const customers = await prisma.customer.findMany({
    where,
    include: {
      samples: {
        include: {
          shipment: {
            select: { status: true },
          },
        },
      },
      followups: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
      reminders: {
        where: { isCompleted: false },
        orderBy: { dueAt: "asc" },
      },
      _count: {
        select: { samples: true, followups: true },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const reminders = await prisma.reminder.findMany({
    where: { isCompleted: false },
    include: {
      customer: { select: { id: true, name: true } },
    },
    orderBy: { dueAt: "asc" },
  });

  const stageCounts = await prisma.customer.groupBy({
    by: ["stage"],
    _count: { id: true },
  });

  const funnelData = STAGE_FUNNEL_ORDER.map((stage) => {
    const count = stageCounts.find((s) => s.stage === stage)?._count.id || 0;
    return {
      stage,
      label: CUSTOMER_STAGE_CONFIG[stage].label,
      count,
      fullMark: customers.length || 1,
    };
  }).filter((d) => d.count > 0);

  return json({
    customers,
    reminders,
    funnelData,
    stats: {
      total: customers.length,
      byStage: stageCounts.reduce((acc, s) => {
        acc[s.stage] = s._count.id;
        return acc;
      }, {} as Record<string, number>),
    },
  });
}

const FUNNEL_COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#a855f7",
  "#d946ef",
  "#ec4899",
  "#22c55e",
];

export default function CustomersPage() {
  const data = useLoaderData<typeof loader>();
  const [viewMode, setViewMode] = useState<"card" | "table" | "funnel">("funnel");
  const [selectedCustomer, setSelectedCustomer] = useState<
    typeof data.customers[0] | null
  >(null);
  const navigate = useNavigate();

  const filters = [
    {
      label: "客户阶段",
      key: "stage",
      options: Object.entries(CUSTOMER_STAGE_CONFIG)
        .filter(([key]) => key !== "CLOSED_LOST")
        .map(([value, config]) => ({
          label: config.label,
          value,
        })),
    },
    {
      label: "意向度",
      key: "intent",
      options: [
        { label: "低意向", value: "LOW" },
        { label: "中意向", value: "MEDIUM" },
        { label: "高意向", value: "HIGH" },
        { label: "极高意向", value: "VERY_HIGH" },
      ],
    },
  ];

  const handleFilterChange = (filters: Record<string, string>) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    navigate(`?${params.toString()}`, { replace: true });
  };

  const handleSearch = (search: string) => {
    const params = new URLSearchParams(window.location.search);
    if (search) {
      params.set("search", search);
    } else {
      params.delete("search");
    }
    navigate(`?${params.toString()}`, { replace: true });
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">客户管理</h1>
          <p className="text-sm text-gray-500 mt-1">
            管理客户生命周期、跟进记录和提醒
          </p>
        </div>
        <button className="btn-primary">
          <FiPlus className="w-4 h-4" />
          新增客户
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {STAGE_FUNNEL_ORDER.slice(0, 4).map((stage, index) => {
          const count = data.stats.byStage[stage] || 0;
          const config = CUSTOMER_STAGE_CONFIG[stage];
          return (
            <div key={stage} className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">{config.label}</span>
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: FUNNEL_COLORS[index % FUNNEL_COLORS.length] }}
                />
              </div>
              <p className="text-2xl font-bold text-gray-900">{count}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={selectedCustomer ? "lg:col-span-2" : "lg:col-span-3"}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex-1 max-w-3xl">
              <SearchFilter
                searchPlaceholder="搜索客户名称、公司、邮箱或备注..."
                filters={filters}
                onSearch={handleSearch}
                onFilterChange={handleFilterChange}
              />
            </div>
            <div className="ml-4">
              <ViewToggleExtended viewMode={viewMode} onChange={setViewMode} />
            </div>
          </div>

          {data.customers.length === 0 ? (
            <EmptyState
              icon={FiUsers}
              title="暂无客户数据"
              description="点击下方按钮添加第一个客户"
              action={{ label: "新增客户", to: "#" }}
            />
          ) : viewMode === "funnel" ? (
            <FunnelView
              funnelData={data.funnelData}
              customers={data.customers}
              onSelect={setSelectedCustomer}
              selectedId={selectedCustomer?.id}
            />
          ) : viewMode === "card" ? (
            <CustomerCardGrid
              customers={data.customers}
              selectedId={selectedCustomer?.id}
              onSelect={setSelectedCustomer}
            />
          ) : (
            <CustomerTable
              customers={data.customers}
              selectedId={selectedCustomer?.id}
              onSelect={setSelectedCustomer}
            />
          )}
        </div>

        {selectedCustomer ? (
          <div className="lg:col-span-1">
            <CustomerDetailPanel
              customer={selectedCustomer}
              onClose={() => setSelectedCustomer(null)}
            />
          </div>
        ) : (
          <div className="lg:col-span-1">
            <RemindersPanel reminders={data.reminders} />
          </div>
        )}
      </div>
    </div>
  );
}

type ViewMode = "card" | "table" | "funnel";

function ViewToggleExtended({
  viewMode,
  onChange,
}: {
  viewMode: ViewMode;
  onChange: (mode: ViewMode) => void;
}) {
  return (
    <div className="flex items-center bg-gray-100 rounded-lg p-1">
      <button
        onClick={() => onChange("funnel")}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
          viewMode === "funnel"
            ? "bg-white text-primary-600 shadow-sm"
            : "text-gray-500 hover:text-gray-700"
        }`}
      >
        漏斗
      </button>
      <button
        onClick={() => onChange("card")}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
          viewMode === "card"
            ? "bg-white text-primary-600 shadow-sm"
            : "text-gray-500 hover:text-gray-700"
        }`}
      >
        卡片
      </button>
      <button
        onClick={() => onChange("table")}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
          viewMode === "table"
            ? "bg-white text-primary-600 shadow-sm"
            : "text-gray-500 hover:text-gray-700"
        }`}
      >
        列表
      </button>
    </div>
  );
}

function FunnelView({
  funnelData,
  customers,
  onSelect,
  selectedId,
}: {
  funnelData: FunnelDataType;
  customers: LoaderData["customers"];
  onSelect: (customer: CustomerType) => void;
  selectedId?: string;
}) {
  const [activeStage, setActiveStage] = useState<string | null>(null);

  const filteredCustomers = activeStage
    ? customers.filter((c) => c.stage === activeStage)
    : customers;

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <h3 className="text-sm font-medium text-gray-700 mb-4">销售漏斗</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={funnelData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" hide />
              <YAxis
                dataKey="label"
                type="category"
                width={80}
                tick={{ fontSize: 12, fill: "#6b7280" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
                formatter={(value: number) => [`${value} 个客户`, "数量"]}
              />
              <Bar dataKey="count" radius={[0, 6, 6, 0]} cursor="pointer">
                {funnelData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={FUNNEL_COLORS[index % FUNNEL_COLORS.length]}
                    onClick={() => setActiveStage(activeStage === entry.stage ? null : entry.stage)}
                    opacity={activeStage && activeStage !== entry.stage ? 0.5 : 1}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        {activeStage && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-500">
                当前筛选: {CUSTOMER_STAGE_CONFIG[activeStage as CustomerStage]?.label}
              </span>
              <button
                onClick={() => setActiveStage(null)}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                清除筛选
              </button>
            </div>
          </div>
        )}
      </div>

      {filteredCustomers.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">
            客户列表 ({filteredCustomers.length})
          </h3>
          <div className="space-y-3">
            {filteredCustomers.map((customer) => (
              <CustomerMiniCard
                key={customer.id}
                customer={customer}
                isSelected={customer.id === selectedId}
                onClick={() => onSelect(customer)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function CustomerMiniCard({
  customer,
  isSelected,
  onClick,
}: {
  customer: CustomerType;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`card p-4 cursor-pointer transition-all hover:shadow-md ${
        isSelected ? "ring-2 ring-primary-500 shadow-md" : ""
      }`}
    >
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-primary-600 font-medium text-sm">
            {customer.name.charAt(0).toUpperCase()}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium text-gray-900 truncate">{customer.name}</h4>
            <CustomerStageBadge stage={customer.stage} />
          </div>
          {customer.company && (
            <p className="text-xs text-gray-500 truncate">{customer.company}</p>
          )}
        </div>
        <div className="flex flex-col items-end gap-1">
          <IntentLevelBadge level={customer.intentLevel} />
          <span className="text-xs text-gray-400">
            {customer._count.samples} 样品 · {customer._count.followups} 跟进
          </span>
        </div>
      </div>
    </div>
  );
}

function CustomerCardGrid({
  customers,
  selectedId,
  onSelect,
}: {
  customers: LoaderData["customers"];
  selectedId?: string;
  onSelect: (customer: CustomerType) => void;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {customers.map((customer) => (
        <CustomerCard
          key={customer.id}
          customer={customer}
          isSelected={customer.id === selectedId}
          onClick={() => onSelect(customer)}
        />
      ))}
    </div>
  );
}

function CustomerCard({
  customer,
  isSelected,
  onClick,
}: {
  customer: CustomerType;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`card p-6 cursor-pointer transition-all hover:shadow-md ${
        isSelected ? "ring-2 ring-primary-500 shadow-md" : ""
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-600 font-semibold">
              {customer.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{customer.name}</h3>
            {customer.company && (
              <p className="text-sm text-gray-500">{customer.company}</p>
            )}
          </div>
        </div>
        <CustomerStageBadge stage={customer.stage} />
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <FiMail className="w-4 h-4 text-gray-400" />
          <span className="text-gray-600">{customer.email}</span>
        </div>
        {customer.phone && (
          <div className="flex items-center gap-2 text-sm">
            <FiPhone className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">{customer.phone}</span>
          </div>
        )}
        {customer.country && (
          <div className="flex items-center gap-2 text-sm">
            <FiGlobe className="w-4 h-4 text-gray-400" />
            <span className="text-gray-600">{customer.country}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center gap-4">
          <div className="text-center">
            <p className="text-lg font-semibold text-gray-900">{customer._count.samples}</p>
            <p className="text-xs text-gray-500">样品</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-semibold text-gray-900">{customer._count.followups}</p>
            <p className="text-xs text-gray-500">跟进</p>
          </div>
        </div>
        <IntentLevelBadge level={customer.intentLevel} />
      </div>
    </div>
  );
}

function CustomerTable({
  customers,
  selectedId,
  onSelect,
}: {
  customers: LoaderData["customers"];
  selectedId?: string;
  onSelect: (customer: CustomerType) => void;
}) {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                客户
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                联系方式
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                阶段
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                意向度
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                样品/跟进
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {customers.map((customer) => (
              <tr
                key={customer.id}
                onClick={() => onSelect(customer)}
                className={`cursor-pointer transition-colors hover:bg-gray-50 ${
                  customer.id === selectedId ? "bg-primary-50" : ""
                }`}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-primary-600 font-medium text-sm">
                        {customer.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{customer.name}</div>
                      {customer.company && (
                        <div className="text-xs text-gray-500">{customer.company}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900">{customer.email}</div>
                  {customer.phone && (
                    <div className="text-xs text-gray-500">{customer.phone}</div>
                  )}
                </td>
                <td className="px-6 py-4">
                  <CustomerStageBadge stage={customer.stage} />
                </td>
                <td className="px-6 py-4">
                  <IntentLevelBadge level={customer.intentLevel} />
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <FiPackage className="w-3 h-3" />
                      {customer._count.samples}
                    </span>
                    <span className="text-gray-300">/</span>
                    <span className="flex items-center gap-1">
                      <FiMessageSquare className="w-3 h-3" />
                      {customer._count.followups}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <button
                      className="p-1.5 text-gray-400 hover:text-primary-600 rounded-md hover:bg-primary-50"
                      title="查看详情"
                    >
                      <FiEye className="w-4 h-4" />
                    </button>
                    <button
                      className="p-1.5 text-gray-400 hover:text-primary-600 rounded-md hover:bg-primary-50"
                      title="编辑"
                    >
                      <FiEdit className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CustomerDetailPanel({
  customer,
  onClose,
}: {
  customer: CustomerType;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState<"overview" | "followup" | "reminder">(
    "overview"
  );

  const followupTimelineItems = customer.followups.map((f) => ({
    id: f.id,
    title: f.content,
    description: f.nextAction || undefined,
    timestamp: f.createdAt,
    location: f.method || undefined,
  }));

  return (
    <div className="card h-full overflow-hidden flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">客户详情</h2>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-600 font-semibold text-lg">
              {customer.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{customer.name}</h3>
            {customer.company && (
              <p className="text-sm text-gray-500">{customer.company}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 mb-2">
          <CustomerStageBadge stage={customer.stage} />
          <IntentLevelBadge level={customer.intentLevel} />
        </div>

        {customer.source && (
          <p className="text-xs text-gray-500">来源: {customer.source}</p>
        )}
      </div>

      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab("overview")}
          className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "overview"
              ? "border-primary-600 text-primary-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          概览
        </button>
        <button
          onClick={() => setActiveTab("followup")}
          className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "followup"
              ? "border-primary-600 text-primary-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          跟进记录
        </button>
        <button
          onClick={() => setActiveTab("reminder")}
          className={`flex-1 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
            activeTab === "reminder"
              ? "border-primary-600 text-primary-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          提醒
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-gray-700">联系方式</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <FiMail className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">{customer.email}</span>
                </div>
                {customer.phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <FiPhone className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">{customer.phone}</span>
                  </div>
                )}
                {customer.country && (
                  <div className="flex items-center gap-2 text-sm">
                    <FiGlobe className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">{customer.country}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="card p-3 text-center">
                <p className="text-2xl font-bold text-gray-900">{customer._count.samples}</p>
                <p className="text-xs text-gray-500">样品数量</p>
              </div>
              <div className="card p-3 text-center">
                <p className="text-2xl font-bold text-gray-900">{customer._count.followups}</p>
                <p className="text-xs text-gray-500">跟进次数</p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-medium text-gray-700">时间线</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">创建时间</span>
                  <span className="text-gray-900">{formatDate(customer.createdAt)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">最后更新</span>
                  <span className="text-gray-900">{formatDate(customer.updatedAt)}</span>
                </div>
                {customer.lastContactedAt && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">最后联系</span>
                    <span className="text-gray-900">{formatDate(customer.lastContactedAt)}</span>
                  </div>
                )}
                {customer.nextFollowupAt && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">下次跟进</span>
                    <span className="text-primary-600">{formatDate(customer.nextFollowupAt)}</span>
                  </div>
                )}
              </div>
            </div>

            {customer.notes && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-gray-700">备注</h4>
                <p className="text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
                  {customer.notes}
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "followup" && (
          <div className="space-y-4">
            <button className="btn-primary w-full">
              <FiPlus className="w-4 h-4" />
              添加跟进记录
            </button>

            {customer.followups.length > 0 ? (
              <Timeline items={followupTimelineItems} variant="followup" />
            ) : (
              <div className="text-center py-8">
                <FiMessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-500">暂无跟进记录</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "reminder" && (
          <div className="space-y-4">
            <button className="btn-primary w-full">
              <FiPlus className="w-4 h-4" />
              添加提醒
            </button>

            {customer.reminders.length > 0 ? (
              <div className="space-y-3">
                {customer.reminders.map((reminder) => {
                  const daysAhead = getDaysAhead(reminder.dueAt);
                  return (
                    <div
                      key={reminder.id}
                      className="card p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <h5 className="font-medium text-gray-900 text-sm">{reminder.title}</h5>
                          {reminder.description && (
                            <p className="text-xs text-gray-500 mt-1">{reminder.description}</p>
                          )}
                          <div className="flex items-center gap-2 mt-2">
                            <FiCalendar className="w-3 h-3 text-gray-400" />
                            <span
                              className={`text-xs ${
                                daysAhead < 0
                                  ? "text-danger-600"
                                  : daysAhead <= 2
                                  ? "text-warning-600"
                                  : "text-gray-500"
                              }`}
                            >
                              {formatDateTime(reminder.dueAt)}
                              {daysAhead < 0 && ` (已逾期 ${Math.abs(daysAhead)} 天)`}
                              {daysAhead >= 0 && daysAhead <= 2 && ` (${daysAhead} 天后)`}
                            </span>
                            <PriorityBadge priority={reminder.priority} />
                          </div>
                        </div>
                        <button className="p-1.5 text-gray-400 hover:text-success-600 rounded hover:bg-success-50">
                          <FiCheck className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <FiBell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-gray-500">暂无待办提醒</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function RemindersPanel({
  reminders,
}: {
  reminders: LoaderData["reminders"];
}) {
  const urgentReminders = reminders.filter((r) => getDaysAhead(r.dueAt) <= 2);
  const upcomingReminders = reminders.filter((r) => getDaysAhead(r.dueAt) > 2);

  return (
    <div className="card h-full overflow-hidden flex flex-col">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="font-semibold text-gray-900 flex items-center gap-2">
          <FiBell className="w-4 h-4" />
          待办提醒
        </h2>
        <span className="badge-warning">{reminders.length} 待处理</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {reminders.length === 0 ? (
          <div className="text-center py-16">
            <FiBell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm text-gray-500">暂无待办提醒</p>
          </div>
        ) : (
          <div className="space-y-4">
            {urgentReminders.length > 0 && (
              <div>
                <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                  紧急 ({urgentReminders.length})
                </h3>
                <div className="space-y-2">
                  {urgentReminders.map((reminder) => (
                    <ReminderItem key={reminder.id} reminder={reminder} isUrgent />
                  ))}
                </div>
              </div>
            )}

            {upcomingReminders.length > 0 && (
              <div>
                <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                  即将到来 ({upcomingReminders.length})
                </h3>
                <div className="space-y-2">
                  {upcomingReminders.map((reminder) => (
                    <ReminderItem key={reminder.id} reminder={reminder} isUrgent={false} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ReminderItem({
  reminder,
  isUrgent,
}: {
  reminder: ReminderType;
  isUrgent: boolean;
}) {
  const daysAhead = getDaysAhead(reminder.dueAt);

  return (
    <div
      className={`card p-3 ${
        isUrgent ? "border-warning-300 bg-warning-50/50" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-gray-900 text-sm truncate">{reminder.title}</h4>
          {reminder.customer && (
            <p className="text-xs text-gray-500 mt-0.5">
              客户: {reminder.customer.name}
            </p>
          )}
          <div className="flex items-center gap-2 mt-1.5">
            <span
              className={`text-xs flex items-center gap-1 ${
                daysAhead < 0
                  ? "text-danger-600"
                  : daysAhead <= 2
                  ? "text-warning-600"
                  : "text-gray-500"
              }`}
            >
              <FiClock className="w-3 h-3" />
              {daysAhead < 0
                ? `已逾期 ${Math.abs(daysAhead)} 天`
                : daysAhead === 0
                ? "今天"
                : `${daysAhead} 天后`}
            </span>
            <PriorityBadge priority={reminder.priority} />
          </div>
        </div>
        <button className="p-1.5 text-gray-400 hover:text-success-600 rounded hover:bg-success-50 flex-shrink-0">
          <FiCheck className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
