<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="mb-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 mb-2">每日预估销量与采购清单</h1>
          <p class="text-gray-500">管理每日销量预估、库存扣减和采购计划</p>
        </div>
        <div class="flex items-center gap-3">
          <input
            v-model="selectedDate"
            type="date"
            class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            @click="printPreview"
            class="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2"
          >
            🖨️ 打印预览
          </button>
        </div>
      </div>
    </div>

    <div v-if="loading" class="space-y-6">
      <LoadingSpinner text="加载数据中..." />
    </div>

    <template v-else-if="error">
      <ErrorState @retry="fetchData" />
    </template>

    <template v-else>
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="bg-white rounded-lg shadow p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">今日预估总销量</p>
              <p class="text-2xl font-bold text-gray-900">{{ totalForecastQty }}</p>
            </div>
            <span class="text-3xl">📊</span>
          </div>
          <p class="text-sm text-blue-600 mt-2">
            {{ forecasts.length }} 个菜品
          </p>
        </div>
        <div class="bg-white rounded-lg shadow p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">采购总金额</p>
              <p class="text-2xl font-bold text-gray-900">
                {{ formatCurrency(purchaseSummary?.estimatedTotalCost || 0) }}
              </p>
            </div>
            <span class="text-3xl">💰</span>
          </div>
          <p class="text-sm text-green-600 mt-2">
            {{ purchaseItems.length }} 种原料
          </p>
        </div>
        <div class="bg-white rounded-lg shadow p-4" :class="purchaseSummary?.outOfStockItems > 0 ? 'border-2 border-red-300' : ''">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">缺货原料</p>
              <p class="text-2xl font-bold" :class="purchaseSummary?.outOfStockItems > 0 ? 'text-red-600' : 'text-gray-900'">
                {{ purchaseSummary?.outOfStockItems || 0 }}
              </p>
            </div>
            <span class="text-3xl">⚠️</span>
          </div>
          <p class="text-sm mt-2" :class="purchaseSummary?.outOfStockItems > 0 ? 'text-red-600' : 'text-gray-500'">
            需要紧急采购
          </p>
        </div>
        <div class="bg-white rounded-lg shadow p-4" :class="purchaseSummary?.lowStockItems > 0 ? 'border-2 border-yellow-300' : ''">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">库存不足</p>
              <p class="text-2xl font-bold" :class="purchaseSummary?.lowStockItems > 0 ? 'text-yellow-600' : 'text-gray-900'">
                {{ purchaseSummary?.lowStockItems || 0 }}
              </p>
            </div>
            <span class="text-3xl">📦</span>
          </div>
          <p class="text-sm mt-2" :class="purchaseSummary?.lowStockItems > 0 ? 'text-yellow-600' : 'text-gray-500'">
            需要补充库存
          </p>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow mb-6">
        <div class="p-4 border-b flex items-center justify-between">
          <h2 class="text-lg font-medium text-gray-900">每日销量预估</h2>
          <div class="flex items-center gap-3">
            <button
              @click="applyQuickForecast(0.5)"
              class="px-3 py-1 text-sm text-gray-600 hover:bg-gray-100 rounded transition-colors"
            >
              减半
            </button>
            <button
              @click="applyQuickForecast(1)"
              class="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors"
            >
              重置
            </button>
            <button
              @click="applyQuickForecast(1.5)"
              class="px-3 py-1 text-sm text-gray-600 hover:bg-gray-100 rounded transition-colors"
            >
              增加50%
            </button>
            <button
              @click="saveForecasts"
              :disabled="savingForecasts"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {{ savingForecasts ? '保存中...' : '保存预估' }}
            </button>
          </div>
        </div>

        <div v-if="activeDishes.length === 0" class="p-8">
          <EmptyState
            icon="🍽️"
            title="暂无在售菜品"
            description="还没有添加任何在售菜品，请先在菜品配方页面添加"
          >
            <template #action>
              <NuxtLink
                to="/"
                class="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                去添加菜品
              </NuxtLink>
            </template>
          </EmptyState>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  菜品
                </th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  分类
                </th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  售价
                </th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  预估销量
                </th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  过敏原
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr
                v-for="dish in activeDishes"
                :key="dish.id"
                class="hover:bg-gray-50"
              >
                <td class="px-4 py-3">
                  <div class="font-medium text-gray-900">{{ dish.name }}</div>
                  <div v-if="dish.nameEn" class="text-sm text-gray-500">{{ dish.nameEn }}</div>
                </td>
                <td class="px-4 py-3">
                  <span class="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                    {{ dish.category }}
                  </span>
                </td>
                <td class="px-4 py-3 text-gray-900 font-medium">
                  {{ formatCurrency(dish.price) }}
                </td>
                <td class="px-4 py-3 w-32">
                  <div class="flex items-center justify-center gap-2">
                    <button
                      @click="adjustForecast(dish.id, -1)"
                      class="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                    >
                      -
                    </button>
                    <input
                      :value="getForecastQty(dish.id)"
                      @change="(e: any) => setForecastQty(dish.id, parseInt(e.target.value) || 0)"
                      type="number"
                      min="0"
                      class="w-16 text-center px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      @click="adjustForecast(dish.id, 1)"
                      class="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                    >
                      +
                    </button>
                  </div>
                </td>
                <td class="px-4 py-3">
                  <div class="flex flex-wrap gap-1">
                    <AllergenBadge
                      v-for="allergen in getDishAllergens(dish)"
                      :key="allergen.id"
                      :name="allergen.name"
                      :icon="allergen.icon"
                      variant="warning"
                      show-icon
                    />
                    <span
                      v-if="getDishAllergens(dish).length === 0"
                      class="text-sm text-green-600"
                    >
                      无过敏原
                    </span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow">
        <div class="p-4 border-b flex items-center justify-between">
          <h2 class="text-lg font-medium text-gray-900">采购清单</h2>
          <button
            @click="calculatePurchaseList"
            :disabled="calculating"
            class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
          >
            {{ calculating ? '计算中...' : '重新计算' }}
          </button>
        </div>

        <div v-if="purchaseItems.length === 0" class="p-8">
          <EmptyState
            icon="📋"
            title="暂无采购建议"
            description="请先设置每日销量预估，然后点击重新计算"
          />
        </div>

        <div v-else class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  状态
                </th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  原料名称
                </th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  分类
                </th>
                <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  当前库存
                </th>
                <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  需要量
                </th>
                <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  缺口
                </th>
                <th class="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  建议采购量
                </th>
                <th class="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  预估成本
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr
                v-for="item in purchaseItems"
                :key="item.ingredientId"
                class="hover:bg-gray-50"
                :class="{
                  'bg-red-50': item.isOutOfStock,
                  'bg-yellow-50': item.isLowStock && !item.isOutOfStock,
                }"
              >
                <td class="px-4 py-3">
                  <span
                    v-if="item.isOutOfStock"
                    class="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium"
                  >
                    缺货
                  </span>
                  <span
                    v-else-if="item.isLowStock"
                    class="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium"
                  >
                    库存不足
                  </span>
                  <span v-else class="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                    正常
                  </span>
                </td>
                <td class="px-4 py-3">
                  <div class="font-medium text-gray-900">{{ item.ingredient?.name }}</div>
                  <div class="text-sm text-gray-500">
                    单位: {{ item.ingredient?.unit }}
                  </div>
                </td>
                <td class="px-4 py-3 text-gray-600">
                  {{ item.ingredient?.category }}
                </td>
                <td class="px-4 py-3 text-right">
                  <span :class="item.currentStock <= item.ingredient?.minStockThreshold ? 'text-red-600 font-medium' : ''">
                    {{ formatNumber(item.currentStock, 3) }}
                  </span>
                </td>
                <td class="px-4 py-3 text-right text-gray-900">
                  {{ formatNumber(item.requiredQty, 3) }}
                </td>
                <td class="px-4 py-3 text-right">
                  <span v-if="item.deficit > 0" class="text-red-600 font-medium">
                    -{{ formatNumber(item.deficit, 3) }}
                  </span>
                  <span v-else class="text-green-600">
                    充足
                  </span>
                </td>
                <td class="px-4 py-3 w-40">
                  <div class="flex items-center justify-center gap-2">
                    <input
                      v-model="item.purchaseQty"
                      type="number"
                      step="0.001"
                      min="0"
                      class="w-20 text-center px-2 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                      @change="updatePurchaseCost(item)"
                    />
                    <span class="text-gray-500 text-sm">{{ item.ingredient?.unit }}</span>
                  </div>
                </td>
                <td class="px-4 py-3 text-right text-gray-900 font-medium">
                  {{ formatCurrency(item.estimatedCost) }}
                </td>
              </tr>
            </tbody>
            <tfoot class="bg-gray-50">
              <tr>
                <td colspan="7" class="px-4 py-3 text-right font-medium text-gray-700">
                  总计:
                </td>
                <td class="px-4 py-3 text-right font-bold text-gray-900">
                  {{ formatCurrency(purchaseSummary?.estimatedTotalCost || 0) }}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div v-if="purchaseItems.length > 0" class="p-4 border-t flex items-center justify-between bg-gray-50">
          <div class="text-sm text-gray-500">
            缺货: <span class="text-red-600 font-medium">{{ purchaseSummary?.outOfStockItems || 0 }}</span> 项 |
            库存不足: <span class="text-yellow-600 font-medium">{{ purchaseSummary?.lowStockItems || 0 }}</span> 项
          </div>
          <button
            @click="confirmPurchase"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            确认采购清单
          </button>
        </div>
      </div>
    </template>

    <Teleport to="body">
      <div
        v-if="showPrintModal"
        class="fixed inset-0 z-50 overflow-y-auto"
      >
        <div class="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
          <div
            class="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
            @click="closePrintModal"
          ></div>

          <div
            class="relative inline-block w-full max-w-4xl p-6 my-8 text-left align-middle transition-all transform bg-white shadow-xl rounded-2xl max-h-screen overflow-y-auto"
          >
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-bold text-gray-900">打印预览</h2>
              <button
                @click="closePrintModal"
                class="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div class="space-y-6 print:space-y-4">
              <div class="text-center border-b pb-4">
                <h3 class="text-2xl font-bold text-gray-900">小餐馆采购清单</h3>
                <p class="text-gray-500 mt-1">{{ formatDate(selectedDateObj) }}</p>
              </div>

              <div>
                <h4 class="font-medium text-gray-900 mb-3">一、今日销量预估</h4>
                <table class="w-full border-collapse">
                  <thead>
                    <tr class="bg-gray-50">
                      <th class="px-3 py-2 text-left text-sm font-medium text-gray-700 border">菜品</th>
                      <th class="px-3 py-2 text-center text-sm font-medium text-gray-700 border">分类</th>
                      <th class="px-3 py-2 text-center text-sm font-medium text-gray-700 border">预估销量</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="dish in activeDishes" :key="dish.id">
                      <td class="px-3 py-2 text-sm border">{{ dish.name }}</td>
                      <td class="px-3 py-2 text-sm text-center border">{{ dish.category }}</td>
                      <td class="px-3 py-2 text-sm text-center border font-medium">{{ getForecastQty(dish.id) }}</td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr class="bg-gray-50 font-medium">
                      <td colspan="2" class="px-3 py-2 text-sm text-right border">总计</td>
                      <td class="px-3 py-2 text-sm text-center border">{{ totalForecastQty }}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div>
                <h4 class="font-medium text-gray-900 mb-3">二、采购清单</h4>
                <table class="w-full border-collapse">
                  <thead>
                    <tr class="bg-gray-50">
                      <th class="px-3 py-2 text-left text-sm font-medium text-gray-700 border">原料</th>
                      <th class="px-3 py-2 text-center text-sm font-medium text-gray-700 border">分类</th>
                      <th class="px-3 py-2 text-right text-sm font-medium text-gray-700 border">当前库存</th>
                      <th class="px-3 py-2 text-right text-sm font-medium text-gray-700 border">需要量</th>
                      <th class="px-3 py-2 text-right text-sm font-medium text-gray-700 border">采购量</th>
                      <th class="px-3 py-2 text-right text-sm font-medium text-gray-700 border">金额</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      v-for="item in purchaseItems"
                      :key="item.ingredientId"
                      :class="{ 'bg-red-50': item.isOutOfStock, 'bg-yellow-50': item.isLowStock && !item.isOutOfStock }"
                    >
                      <td class="px-3 py-2 text-sm border">
                        {{ item.ingredient?.name }}
                        <span class="text-gray-400 text-xs ml-1">({{ item.ingredient?.unit }})</span>
                      </td>
                      <td class="px-3 py-2 text-sm text-center border">{{ item.ingredient?.category }}</td>
                      <td class="px-3 py-2 text-sm text-right border">{{ formatNumber(item.currentStock, 3) }}</td>
                      <td class="px-3 py-2 text-sm text-right border">{{ formatNumber(item.requiredQty, 3) }}</td>
                      <td class="px-3 py-2 text-sm text-right border font-medium">{{ formatNumber(item.purchaseQty, 3) }}</td>
                      <td class="px-3 py-2 text-sm text-right border">{{ formatCurrency(item.estimatedCost) }}</td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr class="bg-gray-50 font-bold">
                      <td colspan="5" class="px-3 py-2 text-sm text-right border">总计</td>
                      <td class="px-3 py-2 text-sm text-right border">{{ formatCurrency(purchaseSummary?.estimatedTotalCost || 0) }}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div class="text-center text-sm text-gray-400 pt-4 border-t">
                打印时间: {{ formatDateTime(new Date()) }}
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 mt-6 pt-4 border-t">
              <button
                @click="closePrintModal"
                class="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                关闭
              </button>
              <button
                @click="doPrint"
                class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                🖨️ 打印
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const { formatCurrency, formatNumber, formatDate, formatDateTime } = useFormat();
const toast = useToast();

const loading = ref(true);
const error = ref(false);
const savingForecasts = ref(false);
const calculating = ref(false);

const dishes = ref<any[]>([]);
const forecasts = ref<any[]>([]);
const allergens = ref<any[]>([]);
const purchaseItems = ref<any[]>([]);

const selectedDate = ref(formatDateForInput(new Date()));
const forecastMap = ref<Map<string, number>>(new Map());

const showPrintModal = ref(false);

function formatDateForInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const selectedDateObj = computed(() => new Date(selectedDate.value));

const activeDishes = computed(() => {
  return dishes.value.filter(d => d.isActive);
});

const totalForecastQty = computed(() => {
  let total = 0;
  activeDishes.value.forEach(dish => {
    total += getForecastQty(dish.id);
  });
  return total;
});

const purchaseSummary = computed(() => {
  const totalCost = purchaseItems.value.reduce((sum, item) => sum + (item.estimatedCost || 0), 0);
  const outOfStock = purchaseItems.value.filter(i => i.isOutOfStock).length;
  const lowStock = purchaseItems.value.filter(i => i.isLowStock).length;
  return {
    estimatedTotalCost: totalCost,
    outOfStockItems: outOfStock,
    lowStockItems: lowStock,
  };
});

function getForecastQty(dishId: string): number {
  return forecastMap.value.get(dishId) || 0;
}

function setForecastQty(dishId: string, qty: number) {
  forecastMap.value.set(dishId, Math.max(0, qty));
}

function adjustForecast(dishId: string, delta: number) {
  const current = getForecastQty(dishId);
  setForecastQty(dishId, Math.max(0, current + delta));
}

function applyQuickForecast(multiplier: number) {
  activeDishes.value.forEach(dish => {
    const baseQty = 10;
    setForecastQty(dish.id, Math.round(baseQty * multiplier));
  });
}

function getDishAllergens(dish: any) {
  const allergenIds = new Set<string>();
  if (dish.ingredients) {
    dish.ingredients.forEach((di: any) => {
      if (di.ingredient?.allergens) {
        di.ingredient.allergens.forEach((ia: any) => {
          allergenIds.add(ia.allergen.id);
        });
      }
    });
  }
  return allergens.value.filter(a => allergenIds.has(a.id));
}

async function fetchData() {
  loading.value = true;
  error.value = false;

  try {
    const [dishesRes, allergensRes] = await Promise.all([
      useApiFetch<any>('/dishes'),
      useApiFetch<any>('/allergens'),
    ]);

    if (dishesRes.data.value?.success) {
      dishes.value = dishesRes.data.value.data;
    }

    if (allergensRes.data.value?.success) {
      allergens.value = allergensRes.data.value.data;
    }

    await fetchForecasts();
  } catch (e) {
    error.value = true;
  } finally {
    loading.value = false;
  }
}

async function fetchForecasts() {
  try {
    const res = await useApiFetch<any>(`/forecasts?date=${selectedDate.value}`);
    if (res.data.value?.success) {
      forecasts.value = res.data.value.data;

      forecastMap.value.clear();
      forecasts.value.forEach(fc => {
        forecastMap.value.set(fc.dishId, fc.forecastQty);
      });

      activeDishes.value.forEach(dish => {
        if (!forecastMap.value.has(dish.id)) {
          forecastMap.value.set(dish.id, 0);
        }
      });

      if (forecasts.value.length > 0) {
        await calculatePurchaseList();
      }
    }
  } catch (e) {
    console.error('Failed to fetch forecasts:', e);
  }
}

async function saveForecasts() {
  savingForecasts.value = true;
  try {
    const forecastData = activeDishes.value.map(dish => ({
      dishId: dish.id,
      forecastQty: getForecastQty(dish.id),
    }));

    const result = await useApiPost('/forecasts/batch', {
      forecasts: forecastData,
      date: selectedDate.value,
    });

    if (result?.success) {
      toast.success('销量预估保存成功');
      await fetchForecasts();
    } else {
      toast.error('保存失败，请重试');
    }
  } catch (e) {
    toast.error('保存失败，请重试');
  } finally {
    savingForecasts.value = false;
  }
}

async function calculatePurchaseList() {
  calculating.value = true;
  try {
    const result = await useApiPost('/purchases/calculate', {
      date: selectedDate.value,
    });

    if (result?.success) {
      purchaseItems.value = result.data.items.map((item: any) => ({
        ...item,
        purchaseQty: item.purchaseQty || 0,
        estimatedCost: item.estimatedCost || 0,
      }));
      toast.success('采购清单计算完成');
    } else {
      toast.error('计算失败，请重试');
    }
  } catch (e) {
    toast.error('计算失败，请重试');
  } finally {
    calculating.value = false;
  }
}

function updatePurchaseCost(item: any) {
  if (item.ingredient?.unitPrice) {
    item.estimatedCost = Math.round((item.purchaseQty || 0) * item.ingredient.unitPrice * 100) / 100;
  }
}

async function confirmPurchase() {
  if (purchaseItems.value.length === 0) {
    toast.warning('没有需要采购的项目');
    return;
  }

  try {
    const result = await useApiPost('/purchases/confirm', {
      items: purchaseItems.value,
      date: selectedDate.value,
    });

    if (result?.success) {
      toast.success('采购清单已确认');
    } else {
      toast.error('确认失败，请重试');
    }
  } catch (e) {
    toast.error('确认失败，请重试');
  }
}

function printPreview() {
  if (purchaseItems.value.length === 0) {
    toast.warning('请先计算采购清单');
    return;
  }
  showPrintModal.value = true;
}

function closePrintModal() {
  showPrintModal.value = false;
}

function doPrint() {
  window.print();
}

watch(selectedDate, () => {
  fetchForecasts();
});

onMounted(() => {
  fetchData();
});
</script>
