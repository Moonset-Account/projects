import { createSignal, createEffect, Show, For } from "solid-js";
import { useNavigate } from "@solidjs/router";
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
    remainingSessions: number;
    totalSessions: number;
  }>;
  careRecords: Array<{
    id: string;
    date: string;
  }>;
}

function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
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

function getDaysAway(dateStr: string | undefined): number {
  if (!dateStr) return -1;
  const date = new Date(dateStr);
  const now = new Date();
  const diff = date.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export default function Members() {
  const navigate = useNavigate();
  const [members, setMembers] = createSignal<Member[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [search, setSearch] = createSignal("");
  const [skinTagFilter, setSkinTagFilter] = createSignal("");

  const skinTags = ["干性", "油性", "混合性", "敏感性", "缺水", "暗沉", "色斑", "细纹", "松弛", "痘痘肌"];

  createEffect(() => {
    const searchTerm = search();
    const tagFilter = skinTagFilter();
    
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (searchTerm) params.set("search", searchTerm);
    if (tagFilter) params.set("skinTag", tagFilter);

    fetch(`/api/members?${params.toString()}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to fetch members");
        const data = await res.json();
        setMembers(data.members);
      })
      .catch((err) => {
        console.error("Error fetching members:", err);
        setError("加载会员列表失败");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [search, skinTagFilter]);

  return (
    <div>
      <Navbar />
      <main class="container py-6">
        <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h1 class="text-2xl font-bold">会员档案</h1>
            <p class="text-gray-500 text-sm">管理会员信息、疗程核销和护理记录</p>
          </div>
          <div class="flex gap-2 flex-wrap">
            <div class="relative">
              <input
                type="text"
                placeholder="搜索会员姓名、电话..."
                class="border border-gray-300 rounded-lg px-4 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-pink-400"
                value={search()}
                onInput={(e) => setSearch(e.target.value)}
              />
              <span class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
            </div>
            <select
              class="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-400"
              value={skinTagFilter()}
              onChange={(e) => setSkinTagFilter(e.target.value)}
            >
              <option value="">所有皮肤类型</option>
              <For each={skinTags}>
                {(tag) => <option value={tag}>{tag}</option>}
              </For>
            </select>
          </div>
        </div>

        <Show when={loading()}>
          <Loading message="加载会员列表中..." />
        </Show>

        <Show when={error()}>
          <ErrorState message={error() || ""} />
        </Show>

        <Show when={!loading() && !error()}>
          <Show when={members().length > 0} fallback={<Empty message="暂无会员数据" icon="👥" />}>
            <div class="grid gap-4">
              <For each={members()}>
                {(member) => {
                  const daysAway = getDaysAway(member.nextVisitDate);
                  const skinTagsList = member.skinTags.split(",").filter(Boolean);
                  const activePackages = member.treatmentPackages.filter((p) => p.remainingSessions > 0);
                  const totalRemaining = member.treatmentPackages.reduce((sum, p) => sum + p.remainingSessions, 0);

                  return (
                    <div
                      class="card hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => navigate(`/members/${member.id}`)}
                    >
                      <div class="card-body">
                        <div class="flex flex-col md:flex-row gap-4">
                          <div class="flex items-start gap-4 flex-1">
                            <div class="w-14 h-14 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                              {member.name.charAt(0)}
                            </div>
                            <div class="flex-1 min-w-0">
                              <div class="flex items-center gap-2 mb-1">
                                <h3 class="font-semibold text-lg">{member.name}</h3>
                                {daysAway >= 0 && daysAway <= 3 && (
                                  <span class="badge badge-warning">
                                    {daysAway === 0 ? "今天" : `${daysAway}天后`}
                                  </span>
                                )}
                                {daysAway < 0 && (
                                  <span class="badge badge-error">已逾期</span>
                                )}
                              </div>
                              <p class="text-sm text-gray-500 mb-2">
                                {member.phone}
                                {member.email && ` · ${member.email}`}
                              </p>
                              <div class="flex flex-wrap gap-1">
                                <For each={skinTagsList}>
                                  {(tag) => <span class={getSkinTagClass(tag)}>{tag}</span>}
                                </For>
                              </div>
                            </div>
                          </div>

                          <div class="flex gap-6 md:gap-8 flex-wrap">
                            <div class="text-center">
                              <div class="text-2xl font-bold text-pink-500">¥{member.totalSpent.toLocaleString()}</div>
                              <div class="text-xs text-gray-500">累计消费</div>
                            </div>
                            <div class="text-center">
                              <div class="text-2xl font-bold text-rose-500">{totalRemaining}</div>
                              <div class="text-xs text-gray-500">剩余次数</div>
                            </div>
                            <div class="text-center">
                              <div class="text-sm font-medium">{formatDate(member.lastVisitDate)}</div>
                              <div class="text-xs text-gray-500">上次到店</div>
                            </div>
                            <div class="text-center">
                              <div class="text-sm font-medium">{formatDate(member.nextVisitDate)}</div>
                              <div class="text-xs text-gray-500">下次预约</div>
                            </div>
                          </div>
                        </div>

                        <Show when={activePackages.length > 0}>
                          <div class="mt-4 pt-4 border-t border-gray-100">
                            <div class="text-sm font-medium text-gray-700 mb-2">进行中的疗程包</div>
                            <div class="flex flex-wrap gap-3">
                              <For each={activePackages}>
                                {(pkg) => {
                                  const progress = ((pkg.totalSessions - pkg.remainingSessions) / pkg.totalSessions) * 100;
                                  return (
                                    <div class="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                                      <span class="text-sm font-medium">{pkg.name}</span>
                                      <div class="w-20">
                                        <div class="progress-bar">
                                          <div class="progress-fill" style={`width: ${progress}%`}></div>
                                        </div>
                                      </div>
                                      <span class="text-xs text-gray-500">
                                        {pkg.remainingSessions}/{pkg.totalSessions}次
                                      </span>
                                    </div>
                                  );
                                }}
                              </For>
                            </div>
                          </div>
                        </Show>
                      </div>
                    </div>
                  );
                }}
              </For>
            </div>
          </Show>
        </Show>
      </main>
    </div>
  );
}
