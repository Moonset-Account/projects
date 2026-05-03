import { createSignal, createEffect, Show, For } from "solid-js";
import { useParams, useNavigate } from "@solidjs/router";
import { Navbar } from "~/components/Navbar";
import { Loading } from "~/components/Loading";
import { Empty } from "~/components/Empty";
import { ErrorState } from "~/components/ErrorState";

interface Member {
  id: string;
  name: string;
  phone: string;
  email?: string;
  gender?: string;
  birthDate?: string;
  joinDate: string;
  skinTags: string;
  totalSpent: number;
  lastVisitDate?: string;
  nextVisitDate?: string;
  consultant?: {
    id: string;
    name: string;
  };
  treatmentPackages: Array<{
    id: string;
    name: string;
    description?: string;
    totalSessions: number;
    remainingSessions: number;
    originalPrice: number;
    discountedPrice?: number;
    purchaseDate: string;
    validFrom: string;
    validTo?: string;
  }>;
  careRecords: Array<{
    id: string;
    treatmentName: string;
    date: string;
    notes?: string;
    skinCondition?: string;
    productsUsed: string;
    nextReminder?: string;
  }>;
  followUps: Array<{
    id: string;
    title: string;
    notes?: string;
    status: string;
    priority: string;
    scheduledAt: string;
    completedAt?: string;
  }>;
  purchases: Array<{
    id: string;
    name: string;
    amount: number;
    date: string;
    notes?: string;
  }>;
}

function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatDateTime(dateStr: string | undefined): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function getSkinTagClass(tag: string): string {
  const tagMap: Record<string, string> = {
    "干性": "tag-info",
    "油性": "tag-warning",
    "混合性": "tag-primary",
    "敏感性": "tag-error",
    "缺水": "tag-info",
    "暗沉": "tag",
    "色斑": "tag-warning",
    "细纹": "tag",
    "松弛": "tag-error",
    "痘痘肌": "tag-warning",
    "毛孔粗大": "tag",
    "泛红": "tag-error",
    "薄角质": "tag",
  };
  return tagMap[tag] || "tag";
}

function getPriorityClass(priority: string): string {
  const classMap: Record<string, string> = {
    high: "tag-error",
    medium: "tag-warning",
    normal: "tag-info",
  };
  return classMap[priority] || "tag";
}

function getPriorityLabel(priority: string): string {
  const labelMap: Record<string, string> = {
    high: "高优先级",
    medium: "中优先级",
    normal: "普通",
  };
  return labelMap[priority] || priority;
}

export default function MemberDetail() {
  const params = useParams();
  const navigate = useNavigate();
  const [member, setMember] = createSignal<Member | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [activeTab, setActiveTab] = createSignal<"overview" | "packages" | "records" | "followups">("overview");
  const [showRedeemModal, setShowRedeemModal] = createSignal(false);
  const [selectedPackage, setSelectedPackage] = createSignal<string>("");
  const [redeemNotes, setRedeemNotes] = createSignal("");
  const [redeemSkinCondition, setRedeemSkinCondition] = createSignal("");
  const [redeemProductsUsed, setRedeemProductsUsed] = createSignal("");
  const [redeemNextReminder, setRedeemNextReminder] = createSignal("");
  const [redeeming, setRedeeming] = createSignal(false);
  const [activePackages, setActivePackages] = createSignal<Array<{ id: string; name: string; remainingSessions: number }>>([]);

  createEffect(() => {
    setLoading(true);
    setError(null);

    fetch(`/api/members/${params.id}`)
      .then(async (res) => {
        if (!res.ok) {
          if (res.status === 404) {
            throw new Error("会员不存在");
          }
          throw new Error("Failed to fetch member");
        }
        const data = await res.json();
        setMember(data.member);
        const active = data.member.treatmentPackages.filter((p: any) => p.remainingSessions > 0);
        setActivePackages(active);
        if (active.length > 0) {
          setSelectedPackage(active[0].id);
        }
      })
      .catch((err) => {
        console.error("Error fetching member:", err);
        setError(err.message || "加载会员信息失败");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [params.id]);

  const handleRedeem = async () => {
    if (!selectedPackage()) return;

    setRedeeming(true);
    try {
      const response = await fetch("/api/redeem", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          packageId: selectedPackage(),
          memberId: params.id,
          notes: redeemNotes() || null,
          skinCondition: redeemSkinCondition() || null,
          productsUsed: redeemProductsUsed() ? redeemProductsUsed().split(",").map((s) => s.trim()) : [],
          nextReminder: redeemNextReminder() || null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "核销失败");
      }

      setShowRedeemModal(false);
      setRedeemNotes("");
      setRedeemSkinCondition("");
      setRedeemProductsUsed("");
      setRedeemNextReminder("");

      setLoading(true);
      const res = await fetch(`/api/members/${params.id}`);
      const data = await res.json();
      setMember(data.member);
      const active = data.member.treatmentPackages.filter((p: any) => p.remainingSessions > 0);
      setActivePackages(active);
      if (active.length > 0 && !active.find((p: any) => p.id === selectedPackage())) {
        setSelectedPackage(active[0].id);
      }
    } catch (err) {
      console.error("Error redeeming session:", err);
      alert(err instanceof Error ? err.message : "核销失败");
    } finally {
      setRedeeming(false);
      setLoading(false);
    }
  };

  const getAge = (birthDateStr: string | undefined): number => {
    if (!birthDateStr) return 0;
    const birthDate = new Date(birthDateStr);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const getTotalRemaining = (): number => {
    const m = member();
    if (!m) return 0;
    return m.treatmentPackages.reduce((sum, p) => sum + p.remainingSessions, 0);
  };

  return (
    <div>
      <Navbar />
      <main class="container py-6">
        <Show when={loading()}>
          <Loading message="加载会员详情中..." />
        </Show>

        <Show when={error()}>
          <ErrorState message={error() || ""} onRetry={() => window.location.reload()} />
        </Show>

        <Show when={!loading() && !error() && member()}>
          <div>
            <div class="flex items-center gap-2 mb-6">
              <button class="btn btn-secondary" onClick={() => navigate("/members")}>
                ← 返回列表
              </button>
              <h1 class="text-xl font-semibold">会员详情</h1>
            </div>

            <div class="card mb-6">
              <div class="card-body">
                <div class="flex flex-col md:flex-row gap-6">
                  <div class="flex items-start gap-4">
                    <div class="w-20 h-20 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                      {member()!.name.charAt(0)}
                    </div>
                    <div>
                      <div class="flex items-center gap-2 mb-1">
                        <h2 class="text-xl font-bold">{member()!.name}</h2>
                        {member()!.gender && <span class="tag tag-info">{member()!.gender}</span>}
                        {member()!.birthDate && <span class="tag">{getAge(member()!.birthDate)}岁</span>}
                      </div>
                      <p class="text-gray-600 mb-2">
                        {member()!.phone}
                        {member()!.email && ` · ${member()!.email}`}
                      </p>
                      <div class="flex flex-wrap gap-1">
                        <For each={member()!.skinTags.split(",").filter(Boolean)}>
                          {(tag) => <span class={getSkinTagClass(tag)}>{tag}</span>}
                        </For>
                      </div>
                    </div>
                  </div>

                  <div class="flex gap-6 md:gap-8 md:ml-auto flex-wrap">
                    <div class="text-center">
                      <div class="text-3xl font-bold text-pink-500">¥{member()!.totalSpent.toLocaleString()}</div>
                      <div class="text-sm text-gray-500">累计消费</div>
                    </div>
                    <div class="text-center">
                      <div class="text-3xl font-bold text-rose-500">{getTotalRemaining()}</div>
                      <div class="text-sm text-gray-500">剩余次数</div>
                    </div>
                    <div class="text-center">
                      <div class="text-lg font-medium">{formatDate(member()!.joinDate)}</div>
                      <div class="text-sm text-gray-500">加入日期</div>
                    </div>
                    <div class="text-center">
                      <div class="text-lg font-medium">{formatDate(member()!.lastVisitDate)}</div>
                      <div class="text-sm text-gray-500">上次到店</div>
                    </div>
                  </div>
                </div>

                <div class="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <span class="text-gray-500">下次预约：</span>
                    <span class="font-medium">{formatDate(member()!.nextVisitDate) || "未设置"}</span>
                    {member()!.consultant && (
                      <>
                        <span class="text-gray-300">|</span>
                        <span class="text-gray-500">顾问：</span>
                        <span class="font-medium">{member()!.consultant.name}</span>
                      </>
                    )}
                  </div>
                  <Show when={activePackages().length > 0}>
                    <button class="btn btn-primary" onClick={() => setShowRedeemModal(true)}>
                      ✅ 核销疗程
                    </button>
                  </Show>
                </div>
              </div>
            </div>

            <div class="flex gap-1 mb-6 border-b border-gray-200">
              <button
                class={`px-4 py-2 font-medium border-b-2 transition-colors ${activeTab() === "overview" ? "border-pink-500 text-pink-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
                onClick={() => setActiveTab("overview")}
              >
                概览
              </button>
              <button
                class={`px-4 py-2 font-medium border-b-2 transition-colors ${activeTab() === "packages" ? "border-pink-500 text-pink-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
                onClick={() => setActiveTab("packages")}
              >
                疗程包 ({member()!.treatmentPackages.length})
              </button>
              <button
                class={`px-4 py-2 font-medium border-b-2 transition-colors ${activeTab() === "records" ? "border-pink-500 text-pink-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
                onClick={() => setActiveTab("records")}
              >
                护理记录 ({member()!.careRecords.length})
              </button>
              <button
                class={`px-4 py-2 font-medium border-b-2 transition-colors ${activeTab() === "followups" ? "border-pink-500 text-pink-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
                onClick={() => setActiveTab("followups")}
              >
                跟进记录 ({member()!.followUps.length})
              </button>
            </div>

            <Show when={activeTab() === "overview"}>
              <div class="grid md:grid-cols-2 gap-6">
                <Show when={member()!.treatmentPackages.length > 0}>
                  <div class="card">
                    <div class="card-header">
                      <h3 class="font-semibold">进行中的疗程包</h3>
                    </div>
                    <div class="card-body">
                      <div class="space-y-4">
                        <For each={member()!.treatmentPackages.filter((p) => p.remainingSessions > 0)}>
                          {(pkg) => {
                            const progress = ((pkg.totalSessions - pkg.remainingSessions) / pkg.totalSessions) * 100;
                            return (
                              <div class="border border-gray-200 rounded-lg p-4">
                                <div class="flex items-center justify-between mb-2">
                                  <h4 class="font-medium">{pkg.name}</h4>
                                  <span class="badge badge-success">{pkg.remainingSessions}次剩余</span>
                                </div>
                                <div class="mb-2">
                                  <div class="progress-bar">
                                    <div class="progress-fill" style={`width: ${progress}%`}></div>
                                  </div>
                                </div>
                                <div class="flex justify-between text-sm text-gray-500">
                                  <span>已使用 {pkg.totalSessions - pkg.remainingSessions}/{pkg.totalSessions} 次</span>
                                  <span>有效期至 {formatDate(pkg.validTo)}</span>
                                </div>
                              </div>
                            );
                          }}
                        </For>
                      </div>
                    </div>
                  </div>
                </Show>

                <Show when={member()!.careRecords.length > 0}>
                  <div class="card">
                    <div class="card-header">
                      <h3 class="font-semibold">最近护理记录</h3>
                    </div>
                    <div class="card-body">
                      <div class="timeline">
                        <For each={member()!.careRecords.slice(0, 3)}>
                          {(record) => (
                            <div class="timeline-item">
                              <div class="flex items-start gap-2">
                                <div class="flex-1">
                                  <div class="flex items-center justify-between mb-1">
                                    <h4 class="font-medium">{record.treatmentName}</h4>
                                    <span class="text-sm text-gray-500">{formatDate(record.date)}</span>
                                  </div>
                                  {record.notes && <p class="text-sm text-gray-600">{record.notes}</p>}
                                  {record.skinCondition && (
                                    <p class="text-sm text-gray-500 mt-1">
                                      <span class="font-medium">皮肤状态：</span>
                                      {record.skinCondition}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </For>
                      </div>
                    </div>
                  </div>
                </Show>

                <Show when={member()!.purchases.length > 0}>
                  <div class="card">
                    <div class="card-header">
                      <h3 class="font-semibold">购买记录</h3>
                    </div>
                    <div class="card-body">
                      <div class="space-y-3">
                        <For each={member()!.purchases.slice(0, 5)}>
                          {(purchase) => (
                            <div class="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                              <div>
                                <h4 class="font-medium">{purchase.name}</h4>
                                <span class="text-sm text-gray-500">{formatDate(purchase.date)}</span>
                              </div>
                              <span class="font-semibold text-pink-600">¥{purchase.amount.toLocaleString()}</span>
                            </div>
                          )}
                        </For>
                      </div>
                    </div>
                  </div>
                </Show>
              </div>
            </Show>

            <Show when={activeTab() === "packages"}>
              <Show
                when={member()!.treatmentPackages.length > 0}
                fallback={<Empty message="暂无疗程包数据" icon="📦" />}
              >
                <div class="grid gap-4">
                  <For each={member()!.treatmentPackages}>
                    {(pkg) => {
                      const progress = ((pkg.totalSessions - pkg.remainingSessions) / pkg.totalSessions) * 100;
                      const isActive = pkg.remainingSessions > 0;

                      return (
                        <div class="card">
                          <div class="card-body">
                            <div class="flex flex-col md:flex-row md:items-center gap-4">
                              <div class="flex-1">
                                <div class="flex items-center gap-2 mb-1">
                                  <h3 class="font-semibold text-lg">{pkg.name}</h3>
                                  <span class={`badge ${isActive ? "badge-success" : "badge-error"}`}>
                                    {isActive ? "进行中" : "已完成"}
                                  </span>
                                </div>
                                {pkg.description && <p class="text-gray-500 text-sm mb-2">{pkg.description}</p>}
                                <div class="flex flex-wrap gap-4 text-sm text-gray-600">
                                  <span>总次数：{pkg.totalSessions}次</span>
                                  <span>剩余：{pkg.remainingSessions}次</span>
                                  <span>
                                    金额：<span class="font-medium text-pink-600">¥{pkg.discountedPrice?.toLocaleString() || pkg.originalPrice.toLocaleString()}</span>
                                  </span>
                                </div>
                              </div>
                              <div class="w-full md:w-48">
                                <div class="mb-2">
                                  <div class="progress-bar">
                                    <div class="progress-fill" style={`width: ${progress}%`}></div>
                                  </div>
                                </div>
                                <div class="flex justify-between text-sm text-gray-500">
                                  <span>{pkg.totalSessions - pkg.remainingSessions}次已使用</span>
                                  <span>{pkg.remainingSessions}次剩余</span>
                                </div>
                              </div>
                            </div>
                            <div class="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-4 text-sm text-gray-500">
                              <span>购买日期：{formatDate(pkg.purchaseDate)}</span>
                              <span>有效期：{formatDate(pkg.validFrom)} ~ {formatDate(pkg.validTo)}</span>
                            </div>
                          </div>
                        </div>
                      );
                    }}
                  </For>
                </div>
              </Show>
            </Show>

            <Show when={activeTab() === "records"}>
              <Show
                when={member()!.careRecords.length > 0}
                fallback={<Empty message="暂无护理记录" icon="📝" />}
              >
                <div class="card">
                  <div class="card-body">
                    <div class="timeline">
                      <For each={member()!.careRecords}>
                        {(record) => (
                          <div class="timeline-item">
                            <div class="border border-gray-200 rounded-lg p-4">
                              <div class="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-3">
                                <div class="flex items-center gap-2">
                                  <h4 class="font-semibold">{record.treatmentName}</h4>
                                  <span class="tag tag-primary">{formatDate(record.date)}</span>
                                </div>
                                {record.nextReminder && (
                                  <span class="tag tag-warning">下次提醒：{formatDate(record.nextReminder)}</span>
                                )}
                              </div>

                              {record.notes && (
                                <div class="mb-3">
                                  <div class="text-sm font-medium text-gray-700 mb-1">护理备注</div>
                                  <p class="text-gray-600">{record.notes}</p>
                                </div>
                              )}

                              {record.skinCondition && (
                                <div class="mb-3">
                                  <div class="text-sm font-medium text-gray-700 mb-1">皮肤状态</div>
                                  <p class="text-gray-600">{record.skinCondition}</p>
                                </div>
                              )}

                              {record.productsUsed && (
                                <div>
                                  <div class="text-sm font-medium text-gray-700 mb-1">使用产品</div>
                                  <div class="flex flex-wrap gap-1">
                                    <For each={record.productsUsed.split(",").filter(Boolean)}>
                                      {(product) => <span class="tag tag-info">{product}</span>}
                                    </For>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </For>
                    </div>
                  </div>
                </div>
              </Show>
            </Show>

            <Show when={activeTab() === "followups"}>
              <Show
                when={member()!.followUps.length > 0}
                fallback={<Empty message="暂无跟进记录" icon="📞" />}
              >
                <div class="grid gap-4">
                  <For each={member()!.followUps}>
                    {(followup) => (
                      <div class="card">
                        <div class="card-body">
                          <div class="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                            <div class="flex items-center gap-2">
                              <h4 class="font-semibold">{followup.title}</h4>
                              <span class={getPriorityClass(followup.priority)}>{getPriorityLabel(followup.priority)}</span>
                              <span
                                class={`badge ${followup.status === "completed" ? "badge-success" : "badge-warning"}`}
                              >
                                {followup.status === "completed" ? "已完成" : "待跟进"}
                              </span>
                            </div>
                            <span class="text-sm text-gray-500">
                              预约时间：{formatDateTime(followup.scheduledAt)}
                            </span>
                          </div>

                          {followup.notes && <p class="text-gray-600 mb-2">{followup.notes}</p>}

                          {followup.completedAt && (
                            <p class="text-sm text-gray-500">完成时间：{formatDateTime(followup.completedAt)}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </Show>
            </Show>
          </div>
        </Show>

        <Show when={showRedeemModal()}>
          <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div class="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
              <div class="p-6 border-b border-gray-200">
                <div class="flex items-center justify-between">
                  <h3 class="text-xl font-bold">核销疗程</h3>
                  <button class="text-gray-400 hover:text-gray-600" onClick={() => setShowRedeemModal(false)}>
                    ✕
                  </button>
                </div>
              </div>

              <div class="p-6 space-y-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">选择疗程包</label>
                  <select
                    class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-400"
                    value={selectedPackage()}
                    onChange={(e) => setSelectedPackage(e.target.value)}
                  >
                    <For each={activePackages()}>
                      {(pkg) => (
                        <option value={pkg.id}>
                          {pkg.name}（剩余{pkg.remainingSessions}次）
                        </option>
                      )}
                    </For>
                  </select>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">护理备注</label>
                  <textarea
                    class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-400"
                    rows={3}
                    placeholder="记录本次护理的详细情况..."
                    value={redeemNotes()}
                    onInput={(e) => setRedeemNotes(e.target.value)}
                  ></textarea>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">皮肤状态</label>
                  <input
                    type="text"
                    class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-400"
                    placeholder="记录客户本次的皮肤状态"
                    value={redeemSkinCondition()}
                    onInput={(e) => setRedeemSkinCondition(e.target.value)}
                  />
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">使用产品（用逗号分隔）</label>
                  <input
                    type="text"
                    class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-400"
                    placeholder="例如：洁面乳,精华液,面膜"
                    value={redeemProductsUsed()}
                    onInput={(e) => setRedeemProductsUsed(e.target.value)}
                  />
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">下次提醒日期</label>
                  <input
                    type="date"
                    class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-400"
                    value={redeemNextReminder()}
                    onInput={(e) => setRedeemNextReminder(e.target.value)}
                  />
                </div>
              </div>

              <div class="p-6 border-t border-gray-200 flex justify-end gap-3">
                <button
                  class="btn btn-secondary"
                  onClick={() => setShowRedeemModal(false)}
                  disabled={redeeming()}
                >
                  取消
                </button>
                <button class="btn btn-primary" onClick={handleRedeem} disabled={redeeming() || !selectedPackage()}>
                  {redeeming() ? "核销中..." : "确认核销"}
                </button>
              </div>
            </div>
          </div>
        </Show>
      </main>
    </div>
  );
}
