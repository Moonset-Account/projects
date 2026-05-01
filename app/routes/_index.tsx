import { useState } from "react";
import type { LoaderFunctionArgs, SerializeFrom } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData, useNavigate } from "@remix-run/react";
import { prisma } from "~/utils/db.server";
import { ViewToggle } from "~/components/ViewToggle";
import { SearchFilter } from "~/components/SearchFilter";
import { EmptyState } from "~/components/EmptyState";
import { ShipmentStatusBadge } from "~/components/StatusBadge";
import { Timeline, shipmentHistoryToTimeline } from "~/components/Timeline";
import { formatCurrency, formatDate, SHIPMENT_STATUS_CONFIG } from "~/utils";
import {
  FiPackage,
  FiPlus,
  FiEye,
  FiEdit,
  FiDollarSign,
  FiTag,
  FiBox,
  FiMapPin,
  FiCalendar,
  FiX,
} from "react-icons/fi";
import type { ShipmentStatus } from "@prisma/client";

export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const search = url.searchParams.get("search") || "";
  const status = url.searchParams.get("status") || "";
  const category = url.searchParams.get("category") || "";

  const where: any = {};

  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { sku: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { tags: { hasSome: search.split(",") } },
    ];
  }

  if (category) {
    where.category = category;
  }

  if (status) {
    where.shipment = { status: status as ShipmentStatus };
  }

  const samples = await prisma.sample.findMany({
    where,
    include: {
      shipment: {
        include: {
          statusHistory: {
            orderBy: { timestamp: "desc" },
          },
        },
      },
      customer: {
        select: { id: true, name: true, company: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const categories = await prisma.sample.findMany({
    where: { category: { not: null } },
    distinct: ["category"],
    select: { category: true },
  });

  return json({
    samples,
    categories: categories.filter((c) => c.category).map((c) => c.category!),
  });
}

type LoaderData = SerializeFrom<typeof loader>;
type SampleType = LoaderData["samples"][number];

export default function SamplesPage() {
  const data = useLoaderData<typeof loader>();
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  const [selectedSample, setSelectedSample] = useState<SampleType | null>(null);
  const navigate = useNavigate();

  const filters = [
    {
      label: "快递状态",
      key: "status",
      options: Object.entries(SHIPMENT_STATUS_CONFIG).map(([value, config]) => ({
        label: config.label,
        value,
      })),
    },
    {
      label: "产品分类",
      key: "category",
      options: data.categories.map((c) => ({ label: c, value: c })),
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
          <h1 className="text-2xl font-bold text-gray-900">样品管理</h1>
          <p className="text-sm text-gray-500 mt-1">
            管理样品寄送、快递追踪和成本记录
          </p>
        </div>
        <button className="btn-primary">
          <FiPlus className="w-4 h-4" />
          新增样品
        </button>
      </div>

      <div className="flex items-center justify-between mb-6">
        <div className="flex-1 max-w-3xl">
          <SearchFilter
            searchPlaceholder="搜索样品名称、SKU、描述或标签..."
            filters={filters}
            onSearch={handleSearch}
            onFilterChange={handleFilterChange}
          />
        </div>
        <div className="ml-4">
          <ViewToggle viewMode={viewMode} onChange={setViewMode} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={selectedSample ? "lg:col-span-2" : "lg:col-span-3"}>
          {data.samples.length === 0 ? (
            <EmptyState
              icon={FiPackage}
              title="暂无样品数据"
              description="点击下方按钮添加第一个样品"
              action={{ label: "新增样品", to: "#" }}
            />
          ) : viewMode === "card" ? (
            <SampleCardGrid
              samples={data.samples}
              selectedId={selectedSample?.id}
              onSelect={setSelectedSample}
            />
          ) : (
            <SampleTable
              samples={data.samples}
              selectedId={selectedSample?.id}
              onSelect={setSelectedSample}
            />
          )}
        </div>

        {selectedSample && (
          <div className="lg:col-span-1">
            <SampleDetailPanel
              sample={selectedSample}
              onClose={() => setSelectedSample(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function SampleCardGrid({
  samples,
  selectedId,
  onSelect,
}: {
  samples: SampleType[];
  selectedId?: string;
  onSelect: (sample: SampleType) => void;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {samples.map((sample) => (
        <SampleCard
          key={sample.id}
          sample={sample}
          isSelected={sample.id === selectedId}
          onClick={() => onSelect(sample)}
        />
      ))}
    </div>
  );
}

function SampleCard({
  sample,
  isSelected,
  onClick,
}: {
  sample: SampleType;
  isSelected: boolean;
  onClick: () => void;
}) {
  const totalCost =
    (sample.unitCost ? parseFloat(sample.unitCost.toString()) : 0) * sample.quantity +
    (sample.shipment?.shippingCost ? parseFloat(sample.shipment.shippingCost.toString()) : 0);

  return (
    <div
      onClick={onClick}
      className={`card p-6 cursor-pointer transition-all hover:shadow-md ${
        isSelected ? "ring-2 ring-primary-500 shadow-md" : ""
      }`}
    >
      <div className="flex gap-4 mb-4">
        <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
          {sample.imageUrl ? (
            <img
              src={sample.imageUrl}
              alt={sample.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <FiPackage className="w-8 h-8 text-gray-300" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{sample.name}</h3>
          {sample.sku && (
            <p className="text-xs text-gray-500 mt-0.5">SKU: {sample.sku}</p>
          )}
          {sample.customer && (
            <p className="text-xs text-gray-500 mt-0.5 truncate">
              客户: {sample.customer.name}
              {sample.customer.company && ` (${sample.customer.company})`}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {sample.shipment && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">快递状态</span>
            <ShipmentStatusBadge status={sample.shipment.status} />
          </div>
        )}

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500 flex items-center gap-1">
            <FiBox className="w-4 h-4" />
            数量
          </span>
          <span className="font-medium text-gray-900">{sample.quantity} 件</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500 flex items-center gap-1">
            <FiDollarSign className="w-4 h-4" />
            总成本
          </span>
          <span className="font-medium text-gray-900">{formatCurrency(totalCost)}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-500 flex items-center gap-1">
            <FiCalendar className="w-4 h-4" />
            创建时间
          </span>
          <span className="text-gray-600">{formatDate(sample.createdAt)}</span>
        </div>
      </div>

      {sample.tags.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex flex-wrap gap-1.5">
            {sample.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="badge-gray">
                <FiTag className="w-3 h-3" />
                {tag}
              </span>
            ))}
            {sample.tags.length > 3 && (
              <span className="badge-gray">+{sample.tags.length - 3}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SampleTable({
  samples,
  selectedId,
  onSelect,
}: {
  samples: SampleType[];
  selectedId?: string;
  onSelect: (sample: SampleType) => void;
}) {
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                样品
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                SKU
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                客户
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                数量
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                快递状态
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                总成本
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {samples.map((sample) => (
              <tr
                key={sample.id}
                onClick={() => onSelect(sample)}
                className={`cursor-pointer transition-colors hover:bg-gray-50 ${
                  sample.id === selectedId ? "bg-primary-50" : ""
                }`}
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      {sample.imageUrl ? (
                        <img
                          src={sample.imageUrl}
                          alt={sample.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <FiPackage className="w-5 h-5 text-gray-300" />
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{sample.name}</div>
                      {sample.category && (
                        <div className="text-xs text-gray-500">{sample.category}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{sample.sku || "-"}</td>
                <td className="px-6 py-4">
                  <div className="text-sm text-gray-900">
                    {sample.customer?.name || "-"}
                  </div>
                  {sample.customer?.company && (
                    <div className="text-xs text-gray-500">{sample.customer.company}</div>
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{sample.quantity} 件</td>
                <td className="px-6 py-4">
                  {sample.shipment ? (
                    <ShipmentStatusBadge status={sample.shipment.status} />
                  ) : (
                    <span className="text-xs text-gray-400">未发货</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm font-medium text-gray-900">
                    {formatCurrency(
                      (sample.unitCost ? parseFloat(sample.unitCost.toString()) : 0) *
                        sample.quantity +
                        (sample.shipment?.shippingCost
                          ? parseFloat(sample.shipment.shippingCost.toString())
                          : 0)
                    )}
                  </span>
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

function SampleDetailPanel({
  sample,
  onClose,
}: {
  sample: SampleType;
  onClose: () => void;
}) {
  const sampleCost =
    (sample.unitCost ? parseFloat(sample.unitCost.toString()) : 0) * sample.quantity;
  const shippingCost = sample.shipment?.shippingCost
    ? parseFloat(sample.shipment.shippingCost.toString())
    : 0;
  const totalCost = sampleCost + shippingCost;

  return (
    <div className="card h-full overflow-hidden flex flex-col">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="font-semibold text-gray-900">样品详情</h2>
        <button
          onClick={onClose}
          className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100"
        >
          <FiX className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        <div>
          <div className="w-full h-48 bg-gray-100 rounded-lg overflow-hidden mb-4">
            {sample.imageUrl ? (
              <img
                src={sample.imageUrl}
                alt={sample.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <FiPackage className="w-16 h-16 text-gray-300" />
              </div>
            )}
          </div>
          <h3 className="text-lg font-semibold text-gray-900">{sample.name}</h3>
          {sample.sku && (
            <p className="text-sm text-gray-500 mt-1">SKU: {sample.sku}</p>
          )}
        </div>

        {sample.tags.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">标签</h4>
            <div className="flex flex-wrap gap-1.5">
              {sample.tags.map((tag) => (
                <span key={tag} className="badge-primary">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="card p-3">
            <p className="text-xs text-gray-500 mb-1">类别</p>
            <p className="text-sm font-medium text-gray-900">{sample.category || "-"}</p>
          </div>
          <div className="card p-3">
            <p className="text-xs text-gray-500 mb-1">材质</p>
            <p className="text-sm font-medium text-gray-900">{sample.material || "-"}</p>
          </div>
          <div className="card p-3">
            <p className="text-xs text-gray-500 mb-1">颜色</p>
            <p className="text-sm font-medium text-gray-900">{sample.color || "-"}</p>
          </div>
          <div className="card p-3">
            <p className="text-xs text-gray-500 mb-1">尺寸</p>
            <p className="text-sm font-medium text-gray-900">{sample.size || "-"}</p>
          </div>
          <div className="card p-3">
            <p className="text-xs text-gray-500 mb-1">数量</p>
            <p className="text-sm font-medium text-gray-900">{sample.quantity} 件</p>
          </div>
          <div className="card p-3">
            <p className="text-xs text-gray-500 mb-1">重量</p>
            <p className="text-sm font-medium text-gray-900">
              {sample.weight ? `${sample.weight} kg` : "-"}
            </p>
          </div>
        </div>

        <div className="card p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
            <FiDollarSign className="w-4 h-4" />
            成本明细
          </h4>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">样品单价</span>
              <span className="text-gray-900">{formatCurrency(sample.unitCost)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">
                样品成本 ({sample.quantity} 件)
              </span>
              <span className="text-gray-900">{formatCurrency(sampleCost)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">快递成本</span>
              <span className="text-gray-900">{formatCurrency(shippingCost)}</span>
            </div>
            <div className="pt-2 border-t border-gray-100">
              <div className="flex justify-between text-sm font-semibold">
                <span className="text-gray-700">总成本</span>
                <span className="text-gray-900">{formatCurrency(totalCost)}</span>
              </div>
            </div>
          </div>
        </div>

        {sample.shipment && (
          <div className="card p-4">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <FiMapPin className="w-4 h-4" />
                快递追踪
              </h4>
              <ShipmentStatusBadge status={sample.shipment.status} />
            </div>

            <div className="space-y-2 mb-4 text-sm">
              {sample.shipment.trackingNumber && (
                <div className="flex justify-between">
                  <span className="text-gray-500">快递单号</span>
                  <span className="font-mono text-gray-900">
                    {sample.shipment.trackingNumber}
                  </span>
                </div>
              )}
              {sample.shipment.courier && (
                <div className="flex justify-between">
                  <span className="text-gray-500">快递公司</span>
                  <span className="text-gray-900">{sample.shipment.courier}</span>
                </div>
              )}
              {sample.shipment.shippingDate && (
                <div className="flex justify-between">
                  <span className="text-gray-500">发货日期</span>
                  <span className="text-gray-900">
                    {formatDate(sample.shipment.shippingDate)}
                  </span>
                </div>
              )}
              {sample.shipment.estimatedArrival && (
                <div className="flex justify-between">
                  <span className="text-gray-500">预计送达</span>
                  <span className="text-gray-900">
                    {formatDate(sample.shipment.estimatedArrival)}
                  </span>
                </div>
              )}
              {sample.shipment.actualArrival && (
                <div className="flex justify-between">
                  <span className="text-gray-500">实际送达</span>
                  <span className="text-gray-900">
                    {formatDate(sample.shipment.actualArrival)}
                  </span>
                </div>
              )}
            </div>

            {sample.shipment.statusHistory.length > 0 && (
              <div>
                <h5 className="text-xs font-medium text-gray-500 mb-3">状态时间线</h5>
                <Timeline
                  items={shipmentHistoryToTimeline(sample.shipment.statusHistory)}
                  variant="shipment"
                />
              </div>
            )}
          </div>
        )}

        {sample.description && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">描述</h4>
            <p className="text-sm text-gray-600">{sample.description}</p>
          </div>
        )}

        {sample.notes && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">备注</h4>
            <p className="text-sm text-gray-600">{sample.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}
