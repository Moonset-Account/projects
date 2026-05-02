import { Component, createSignal, createEffect, Show, For, Match, Switch } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { Layout } from "~/components/Layout";
import { Loading } from "~/components/Loading";
import { EmptyCustomers } from "~/components/EmptyState";
import { ErrorState } from "~/components/ErrorState";
import { generateAvatar, formatDate, formatRelativeDate } from "~/lib/utils";
import type { Customer } from "~/types";

interface CustomerListItem extends Customer {
  services: any[];
  _count: { services: number };
}

export default function CustomersPage() {
  const [customers, setCustomers] = createSignal<CustomerListItem[]>([]);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [searchQuery, setSearchQuery] = createSignal("");
  const [showAddModal, setShowAddModal] = createSignal(false);
  const navigate = useNavigate();

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch("/api/customers");
      if (!response.ok) throw new Error("获取顾客列表失败");
      const data = await response.json();
      setCustomers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "未知错误");
    } finally {
      setLoading(false);
    }
  };

  createEffect(() => {
    fetchCustomers();
  });

  const filteredCustomers = () => {
    const query = searchQuery().toLowerCase();
    if (!query) return customers();
    return customers().filter(
      (c) => c.name.toLowerCase().includes(query) || c.phone.includes(query)
    );
  };

  return (
    <Layout>
      <div class="space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 class="text-2xl font-bold text-gray-800">顾客档案</h2>
            <p class="text-gray-500 text-sm mt-1">
              共 {customers().length} 位顾客
            </p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            class="flex items-center justify-center gap-2 px-6 py-3 bg-pink-500 text-white rounded-xl hover:bg-pink-600 transition-colors font-medium shadow-lg shadow-pink-200"
          >
            <span class="text-xl">+</span>
            <span>添加顾客</span>
          </button>
        </div>

        <div class="relative">
          <input
            type="text"
            placeholder="搜索顾客姓名或电话..."
            value={searchQuery()}
            onInput={(e) => setSearchQuery(e.currentTarget.value)}
            class="w-full px-4 py-3 pl-12 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent"
          />
          <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
            🔍
          </span>
        </div>

        <Switch>
          <Match when={loading()}>
            <Loading text="加载顾客列表中..." />
          </Match>
          <Match when={error()}>
            <ErrorState
              title="加载失败"
              message={error() || ""}
              onRetry={fetchCustomers}
            />
          </Match>
          <Match when={filteredCustomers().length === 0 && !loading() && !error()}>
            <EmptyCustomers />
          </Match>
          <Match when={true}>
            <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <For each={filteredCustomers()}>
                {(customer) => (
                  <CustomerCard customer={customer} onClick={() => navigate(`/customers/${customer.id}`)} />
                )}
              </For>
            </div>
          </Match>
        </Switch>
      </div>

      <Show when={showAddModal()}>
        <AddCustomerModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            fetchCustomers();
          }}
        />
      </Show>
    </Layout>
  );
}

const CustomerCard: Component<{
  customer: CustomerListItem;
  onClick: () => void;
}> = (props) => {
  const avatar = generateAvatar(props.customer.name);
  const lastService = props.customer.services[0];

  return (
    <button
      onClick={props.onClick}
      class="w-full text-left bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-lg hover:border-pink-200 transition-all duration-200"
    >
      <div class="flex items-start gap-4">
        <div
          class="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-md flex-shrink-0"
          style={{ background: avatar.color }}
        >
          {avatar.initial}
        </div>
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2">
            <h3 class="font-semibold text-gray-800 truncate">{props.customer.name}</h3>
            <Show when={props.customer.allergyNote}>
              <span class="flex-shrink-0 px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full">
                ⚠️ 过敏
              </span>
            </Show>
          </div>
          <p class="text-gray-500 text-sm mt-1">{props.customer.phone}</p>
          <div class="flex items-center gap-4 mt-3 text-sm text-gray-400">
            <span class="flex items-center gap-1">
              <span>💅</span>
              <span>{props.customer._count.services} 次服务</span>
            </span>
            <Show when={lastService}>
              <span class="flex items-center gap-1">
                <span>🕐</span>
                <span>{formatRelativeDate(lastService.serviceDate)}</span>
              </span>
            </Show>
          </div>
        </div>
        <span class="text-gray-300 text-xl">›</span>
      </div>

      <Show when={lastService}>
        <div class="mt-4 pt-4 border-t border-gray-100">
          <p class="text-xs text-gray-400 mb-2">最近服务</p>
          <p class="text-sm text-gray-600 truncate">{lastService.styleName}</p>
          <Show when={lastService.gelPolishCodes?.length > 0}>
            <div class="flex flex-wrap gap-1 mt-2">
              <For each={lastService.gelPolishCodes.slice(0, 3)}>
                {(code) => (
                  <span class="px-2 py-0.5 bg-pink-50 text-pink-600 text-xs rounded-full">
                    {code}
                  </span>
                )}
              </For>
              <Show when={lastService.gelPolishCodes.length > 3}>
                <span class="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded-full">
                  +{lastService.gelPolishCodes.length - 3}
                </span>
              </Show>
            </div>
          </Show>
        </div>
      </Show>
    </button>
  );
};

const AddCustomerModal: Component<{
  onClose: () => void;
  onSuccess: () => void;
}> = (props) => {
  const [name, setName] = createSignal("");
  const [phone, setPhone] = createSignal("");
  const [allergyNote, setAllergyNote] = createSignal("");
  const [saving, setSaving] = createSignal(false);
  const [error, setError] = createSignal("");

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!name() || !phone()) {
      setError("请填写姓名和电话");
      return;
    }

    try {
      setSaving(true);
      setError("");
      const response = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name(),
          phone: phone(),
          allergyNote: allergyNote() || null,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "添加失败");
      }

      props.onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "添加失败");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div class="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50" onClick={props.onClose}>
      <div
        class="w-full sm:w-[480px] sm:rounded-2xl rounded-t-3xl bg-white p-6 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div class="flex items-center justify-between mb-6">
          <h3 class="text-xl font-bold text-gray-800">添加新顾客</h3>
          <button
            onClick={props.onClose}
            class="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} class="space-y-4">
          <Show when={error()}>
            <div class="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error()}
            </div>
          </Show>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              姓名 <span class="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name()}
              onInput={(e) => setName(e.currentTarget.value)}
              placeholder="请输入顾客姓名"
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              电话 <span class="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={phone()}
              onInput={(e) => setPhone(e.currentTarget.value)}
              placeholder="请输入手机号码"
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              过敏备注
              <span class="text-xs text-gray-400 ml-2">（如有甲油胶过敏请填写）</span>
            </label>
            <textarea
              value={allergyNote()}
              onInput={(e) => setAllergyNote(e.currentTarget.value)}
              placeholder="例如：对某品牌甲油胶过敏"
              rows={3}
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving()}
            class="w-full py-3 bg-pink-500 text-white rounded-xl hover:bg-pink-600 disabled:bg-pink-300 transition-colors font-medium"
          >
            {saving() ? "添加中..." : "确认添加"}
          </button>
        </form>
      </div>
    </div>
  );
};
