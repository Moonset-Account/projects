import { Component, createSignal, createEffect, Show, For, Match, Switch } from "solid-js";
import { useParams, useNavigate } from "@solidjs/router";
import { Layout } from "~/components/Layout";
import { Loading } from "~/components/Loading";
import { EmptyServices } from "~/components/EmptyState";
import { ErrorState } from "~/components/ErrorState";
import {
  generateAvatar,
  formatDate,
  formatRelativeDate,
  formatPrice,
} from "~/lib/utils";
import type { CustomerWithDetails, ServiceRecord } from "~/types";

export default function CustomerDetailPage() {
  const params = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = createSignal<CustomerWithDetails | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  const [expandedServiceId, setExpandedServiceId] = createSignal<string | null>(null);
  const [showAddServiceModal, setShowAddServiceModal] = createSignal(false);
  const [selectedImageIndex, setSelectedImageIndex] = createSignal<{
    serviceId: string;
    index: number;
  } | null>(null);

  const fetchCustomer = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/customers/${params.id}`);
      if (!response.ok) throw new Error("获取顾客信息失败");
      const data = await response.json();
      setCustomer(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "未知错误");
    } finally {
      setLoading(false);
    }
  };

  createEffect(() => {
    fetchCustomer();
  });

  return (
    <Layout>
      <div class="space-y-6">
        <button
          onClick={() => navigate("/")}
          class="flex items-center gap-2 text-gray-600 hover:text-pink-600 transition-colors"
        >
          <span>←</span>
          <span>返回顾客列表</span>
        </button>

        <Switch>
          <Match when={loading()}>
            <Loading text="加载顾客信息中..." />
          </Match>
          <Match when={error()}>
            <ErrorState
              title="加载失败"
              message={error() || ""}
              onRetry={fetchCustomer}
            />
          </Match>
          <Match when={customer()}>
            {(c) => (
              <>
                <CustomerHeader
                  customer={c()}
                  onAddService={() => setShowAddServiceModal(true)}
                />

                <div>
                  <div class="flex items-center justify-between mb-4">
                    <h3 class="text-lg font-bold text-gray-800">服务历史时间线</h3>
                    <span class="text-sm text-gray-500">
                      共 {c().services.length} 次服务
                    </span>
                  </div>

                  <Show when={c().services.length === 0}>
                    <EmptyServices />
                  </Show>

                  <Show when={c().services.length > 0}>
                    <div class="relative">
                      <div class="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-200" />
                      <For each={c().services}>
                        {(service, index) => (
                          <ServiceTimelineItem
                            service={service}
                            isFirst={index() === 0}
                            isExpanded={expandedServiceId() === service.id}
                            onToggle={() =>
                              setExpandedServiceId(
                                expandedServiceId() === service.id ? null : service.id
                              )
                            }
                            onImageClick={(idx) =>
                              setSelectedImageIndex({ serviceId: service.id, index: idx })
                            }
                            customer={c()}
                          />
                        )}
                      </For>
                    </div>
                  </Show>
                </div>
              </>
            )}
          </Match>
        </Switch>
      </div>

      <Show when={showAddServiceModal() && customer()}>
        {(c) => (
          <AddServiceModal
            customer={c()}
            onClose={() => setShowAddServiceModal(false)}
            onSuccess={() => {
              setShowAddServiceModal(false);
              fetchCustomer();
            }}
          />
        )}
      </Show>

      <Show
        when={selectedImageIndex() && customer()}
      >
        {(data) => {
          const selected = selectedImageIndex();
          const cust = customer();
          if (!selected || !cust) return null;

          const service = cust.services.find((s) => s.id === selected.serviceId);
          if (!service) return null;

          return (
            <ImageViewer
              images={service.styleImages}
              initialIndex={selected.index}
              onClose={() => setSelectedImageIndex(null)}
            />
          );
        }}
      </Show>
    </Layout>
  );
}

const CustomerHeader: Component<{
  customer: CustomerWithDetails;
  onAddService: () => void;
}> = (props) => {
  const avatar = generateAvatar(props.customer.name);

  return (
    <div class="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
      <div class="flex flex-col sm:flex-row sm:items-center gap-4">
        <div
          class="w-20 h-20 rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-md"
          style={{ background: avatar.color }}
        >
          {avatar.initial}
        </div>
        <div class="flex-1">
          <div class="flex flex-wrap items-center gap-2 mb-1">
            <h2 class="text-2xl font-bold text-gray-800">{props.customer.name}</h2>
            <Show when={props.customer.allergyNote}>
              <span class="px-3 py-1 bg-red-100 text-red-700 text-sm rounded-full">
                ⚠️ 过敏体质
              </span>
            </Show>
          </div>
          <p class="text-gray-500">{props.customer.phone}</p>
          <Show when={props.customer.allergyNote}>
            <p class="text-red-500 text-sm mt-2">
              过敏备注：{props.customer.allergyNote}
            </p>
          </Show>
        </div>
        <div class="flex gap-2">
          <div class="text-center px-4 py-2 bg-pink-50 rounded-xl">
            <p class="text-2xl font-bold text-pink-600">{props.customer._count.services}</p>
            <p class="text-xs text-gray-500">服务次数</p>
          </div>
          <button
            onClick={props.onAddService}
            class="px-6 py-3 bg-pink-500 text-white rounded-xl hover:bg-pink-600 transition-colors font-medium flex items-center gap-2"
          >
            <span>+</span>
            <span>添加服务</span>
          </button>
        </div>
      </div>
    </div>
  );
};

const ServiceTimelineItem: Component<{
  service: ServiceRecord;
  isFirst: boolean;
  isExpanded: boolean;
  onToggle: () => void;
  onImageClick: (index: number) => void;
  customer: CustomerWithDetails;
}> = (props) => {
  return (
    <div class="relative pl-12 pb-8 last:pb-0">
      <div
        class={`absolute left-3 w-4 h-4 rounded-full border-4 ${
          props.isFirst ? "bg-pink-500 border-pink-200" : "bg-gray-300 border-white"
        }`}
      />

      <div
        class={`bg-white rounded-2xl shadow-sm border transition-all duration-200 ${
          props.isFirst ? "border-pink-200" : "border-gray-100"
        }`}
      >
        <button
          onClick={props.onToggle}
          class="w-full text-left p-5"
        >
          <div class="flex items-start justify-between gap-4">
            <div class="flex-1">
              <div class="flex flex-wrap items-center gap-2 mb-2">
                <h4 class="font-semibold text-gray-800">{props.service.styleName}</h4>
                {props.isFirst && (
                  <span class="px-2 py-0.5 bg-pink-100 text-pink-700 text-xs rounded-full">
                    最新
                  </span>
                )}
              </div>
              <div class="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                <span class="flex items-center gap-1">
                  <span>📅</span>
                  <span>{formatDate(props.service.serviceDate, "yyyy年MM月dd日")}</span>
                </span>
                <span class="flex items-center gap-1">
                  <span>💰</span>
                  <span class="font-medium text-pink-600">
                    {formatPrice(props.service.price)}
                  </span>
                </span>
              </div>
            </div>
            <span
              class={`text-gray-400 transition-transform ${
                props.isExpanded ? "rotate-90" : ""
              }`}
            >
              ›
            </span>
          </div>

          <Show when={props.service.gelPolishCodes.length > 0}>
            <div class="flex flex-wrap gap-2 mt-3">
              <For each={props.service.gelPolishCodes}>
                {(code) => (
                  <span class="px-3 py-1 bg-gradient-to-r from-pink-50 to-purple-50 text-pink-700 text-sm rounded-full border border-pink-100">
                    💅 {code}
                  </span>
                )}
              </For>
            </div>
          </Show>
        </button>

        <Show when={props.isExpanded}>
          <div class="border-t border-gray-100 p-5 space-y-4">
            <Show when={props.service.notes}>
              <div>
                <h5 class="text-sm font-medium text-gray-700 mb-2">备注说明</h5>
                <p class="text-gray-600 text-sm bg-gray-50 rounded-lg p-3">
                  {props.service.notes}
                </p>
              </div>
            </Show>

            <Show when={props.service.styleImages.length > 0}>
              <div>
                <h5 class="text-sm font-medium text-gray-700 mb-3">款式图片</h5>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <For each={props.service.styleImages}>
                    {(img, idx) => (
                      <button
                        onClick={() => props.onImageClick(idx())}
                        class="aspect-square rounded-xl overflow-hidden hover:opacity-90 transition-opacity"
                      >
                        <img
                          src={img}
                          alt={`款式图片 ${idx() + 1}`}
                          class="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </button>
                    )}
                  </For>
                </div>
              </div>
            </Show>
          </div>
        </Show>
      </div>
    </div>
  );
};

const ImageViewer: Component<{
  images: string[];
  initialIndex: number;
  onClose: () => void;
}> = (props) => {
  const [currentIndex, setCurrentIndex] = createSignal(props.initialIndex);

  return (
    <div
      class="fixed inset-0 bg-black/90 z-50 flex items-center justify-center"
      onClick={props.onClose}
    >
      <button
        onClick={props.onClose}
        class="absolute top-4 right-4 w-10 h-10 flex items-center justify-center text-white text-2xl hover:bg-white/10 rounded-full transition-colors"
      >
        ✕
      </button>

      <Show when={props.images.length > 1}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setCurrentIndex((prev) => (prev - 1 + props.images.length) % props.images.length);
          }}
          class="absolute left-4 w-12 h-12 flex items-center justify-center text-white text-3xl hover:bg-white/10 rounded-full transition-colors"
        >
          ‹
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setCurrentIndex((prev) => (prev + 1) % props.images.length);
          }}
          class="absolute right-4 w-12 h-12 flex items-center justify-center text-white text-3xl hover:bg-white/10 rounded-full transition-colors"
        >
          ›
        </button>
      </Show>

      <img
        src={props.images[currentIndex()]}
        alt={`款式图片 ${currentIndex() + 1}`}
        class="max-w-full max-h-[80vh] object-contain rounded-lg"
        onClick={(e) => e.stopPropagation()}
      />

      <div class="absolute bottom-4 text-white/70 text-sm">
        {currentIndex() + 1} / {props.images.length}
      </div>
    </div>
  );
};

const AddServiceModal: Component<{
  customer: CustomerWithDetails;
  onClose: () => void;
  onSuccess: () => void;
}> = (props) => {
  const [styleName, setStyleName] = createSignal("");
  const [styleImages, setStyleImages] = createSignal<string[]>([]);
  const [gelPolishCodes, setGelPolishCodes] = createSignal<string[]>([]);
  const [notes, setNotes] = createSignal("");
  const [price, setPrice] = createSignal("");
  const [serviceDate, setServiceDate] = createSignal(new Date().toISOString().split("T")[0]);
  const [newCode, setNewCode] = createSignal("");
  const [newImageUrl, setNewImageUrl] = createSignal("");
  const [createReminder, setCreateReminder] = createSignal(true);
  const [saving, setSaving] = createSignal(false);
  const [error, setError] = createSignal("");

  const addGelCode = () => {
    if (newCode().trim()) {
      setGelPolishCodes((prev) => [...prev, newCode().trim()]);
      setNewCode("");
    }
  };

  const removeGelCode = (code: string) => {
    setGelPolishCodes((prev) => prev.filter((c) => c !== code));
  };

  const addImageUrl = () => {
    if (newImageUrl().trim()) {
      setStyleImages((prev) => [...prev, newImageUrl().trim()]);
      setNewImageUrl("");
    }
  };

  const removeImage = (url: string) => {
    setStyleImages((prev) => prev.filter((u) => u !== url));
  };

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (!styleName()) {
      setError("请输入款式名称");
      return;
    }

    try {
      setSaving(true);
      setError("");
      const response = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: props.customer.id,
          styleName: styleName(),
          styleImages: styleImages(),
          gelPolishCodes: gelPolishCodes(),
          notes: notes() || null,
          price: parseFloat(price()) || 0,
          serviceDate: serviceDate(),
          createReminder: createReminder(),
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
        class="w-full sm:w-[560px] sm:rounded-2xl rounded-t-3xl bg-white max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div class="sticky top-0 bg-white p-6 border-b border-gray-100">
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-bold text-gray-800">添加服务记录</h3>
            <button
              onClick={props.onClose}
              class="w-8 h-8 flex items-center justify-center hover:bg-gray-100 rounded-full transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} class="p-6 space-y-4">
          <Show when={error()}>
            <div class="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error()}
            </div>
          </Show>

          <div class="p-3 bg-pink-50 rounded-lg">
            <p class="text-sm text-gray-600">
              为 <span class="font-medium text-pink-600">{props.customer.name}</span> 添加服务
            </p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              款式名称 <span class="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={styleName()}
              onInput={(e) => setStyleName(e.currentTarget.value)}
              placeholder="例如：法式渐变、猫眼款..."
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              服务日期
            </label>
            <input
              type="date"
              value={serviceDate()}
              onInput={(e) => setServiceDate(e.currentTarget.value)}
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              价格（元）
            </label>
            <input
              type="number"
              value={price()}
              onInput={(e) => setPrice(e.currentTarget.value)}
              placeholder="例如：298"
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              甲油胶编号
            </label>
            <div class="flex gap-2 mb-2">
              <input
                type="text"
                value={newCode()}
                onInput={(e) => setNewCode(e.currentTarget.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addGelCode())}
                placeholder="输入编号后按回车添加"
                class="flex-1 px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent"
              />
              <button
                type="button"
                onClick={addGelCode}
                class="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
              >
                添加
              </button>
            </div>
            <Show when={gelPolishCodes().length > 0}>
              <div class="flex flex-wrap gap-2">
                <For each={gelPolishCodes()}>
                  {(code) => (
                    <span class="flex items-center gap-1 px-3 py-1 bg-pink-50 text-pink-700 text-sm rounded-full">
                      {code}
                      <button
                        type="button"
                        onClick={() => removeGelCode(code)}
                        class="hover:text-red-500"
                      >
                        ✕
                      </button>
                    </span>
                  )}
                </For>
              </div>
            </Show>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              款式图片（URL）
            </label>
            <div class="flex gap-2 mb-2">
              <input
                type="url"
                value={newImageUrl()}
                onInput={(e) => setNewImageUrl(e.currentTarget.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addImageUrl())}
                placeholder="输入图片URL后按回车添加"
                class="flex-1 px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent"
              />
              <button
                type="button"
                onClick={addImageUrl}
                class="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
              >
                添加
              </button>
            </div>
            <Show when={styleImages().length > 0}>
              <div class="grid grid-cols-4 gap-2">
                <For each={styleImages()}>
                  {(url) => (
                    <div class="relative aspect-square rounded-lg overflow-hidden group">
                      <img src={url} alt="款式" class="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(url)}
                        class="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </For>
              </div>
            </Show>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              备注
            </label>
            <textarea
              value={notes()}
              onInput={(e) => setNotes(e.currentTarget.value)}
              placeholder="服务备注、特殊要求等..."
              rows={3}
              class="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-300 focus:border-transparent resize-none"
            />
          </div>

          <label class="flex items-center gap-3">
            <input
              type="checkbox"
              checked={createReminder()}
              onInput={(e) => setCreateReminder(e.currentTarget.checked)}
              class="w-5 h-5 text-pink-600 rounded focus:ring-pink-300"
            />
            <span class="text-sm text-gray-700">
              自动创建 30 天后的复购提醒
            </span>
          </label>

          <button
            type="submit"
            disabled={saving()}
            class="w-full py-3 bg-pink-500 text-white rounded-xl hover:bg-pink-600 disabled:bg-pink-300 transition-colors font-medium"
          >
            {saving() ? "保存中..." : "确认添加"}
          </button>
        </form>
      </div>
    </div>
  );
};
