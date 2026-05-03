<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900 mb-2">菜品配方与过敏原维护</h1>
      <p class="text-gray-500">管理菜品配方、原料清单、过敏原标签和成本估算</p>
    </div>

    <div v-if="loadingSummary || loadingDishes || loadingAllergens" class="space-y-6">
      <LoadingSpinner text="加载数据中..." />
    </div>

    <template v-else-if="errorSummary || errorDishes">
      <ErrorState @retry="fetchData" />
    </template>

    <template v-else>
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="bg-white rounded-lg shadow p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">菜品总数</p>
              <p class="text-2xl font-bold text-gray-900">{{ summary?.dishes?.total || 0 }}</p>
            </div>
            <span class="text-3xl">🍽️</span>
          </div>
          <p class="text-sm text-green-600 mt-2">
            在售: {{ summary?.dishes?.active || 0 }} / 停售: {{ summary?.dishes?.inactive || 0 }}
          </p>
        </div>
        <div class="bg-white rounded-lg shadow p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">原料总数</p>
              <p class="text-2xl font-bold text-gray-900">{{ summary?.ingredients?.total || 0 }}</p>
            </div>
            <span class="text-3xl">🥬</span>
          </div>
          <p class="text-sm text-red-600 mt-2">
            库存不足: {{ summary?.ingredients?.lowStock || 0 }} 种
          </p>
        </div>
        <div class="bg-white rounded-lg shadow p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">过敏原类型</p>
              <p class="text-2xl font-bold text-gray-900">{{ summary?.allergens?.total || 0 }}</p>
            </div>
            <span class="text-3xl">⚠️</span>
          </div>
          <p class="text-sm text-blue-600 mt-2">
            已标记 {{ allergens?.length || 0 }} 种过敏原
          </p>
        </div>
        <div class="bg-white rounded-lg shadow p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">今日预估</p>
              <p class="text-2xl font-bold text-gray-900">{{ summary?.todayForecast?.totalQty || 0 }}</p>
            </div>
            <span class="text-3xl">📊</span>
          </div>
          <p class="text-sm text-purple-600 mt-2">
            {{ summary?.todayForecast?.items || 0 }} 个菜品
          </p>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow mb-6">
        <div class="p-4 border-b">
          <h2 class="text-lg font-medium text-gray-900 mb-3">筛选条件</h2>
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">按过敏原筛选</label>
              <TagFilter
                :tags="allergensWithCount"
                v-model="selectedAllergens"
                show-icon
                show-count
                value-key="id"
                label-key="name"
                icon-key="icon"
                count-key="count"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">按分类筛选</label>
              <TagFilter
                :tags="categories"
                v-model="selectedCategories"
                value-key="name"
                label-key="name"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg shadow">
        <div class="p-4 border-b flex items-center justify-between">
          <h2 class="text-lg font-medium text-gray-900">菜品列表</h2>
          <button
            @click="openDishModal()"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <span>+</span>
            添加菜品
          </button>
        </div>

        <div v-if="filteredDishes.length === 0" class="p-8">
          <EmptyState
            icon="🍽️"
            title="暂无菜品"
            description="还没有添加任何菜品，点击上方按钮添加第一个菜品"
          >
            <template #action>
              <button
                @click="openDishModal()"
                class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                添加菜品
              </button>
            </template>
          </EmptyState>
        </div>

        <div v-else class="divide-y">
          <div
            v-for="dish in filteredDishes"
            :key="dish.id"
            class="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
            @click="openDishModal(dish)"
          >
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <div class="flex items-center gap-3">
                  <h3 class="text-lg font-medium text-gray-900">{{ dish.name }}</h3>
                  <span
                    class="px-2 py-0.5 text-xs rounded-full"
                    :class="dish.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'"
                  >
                    {{ dish.isActive ? '在售' : '停售' }}
                  </span>
                  <span class="text-sm text-gray-500">{{ dish.category }}</span>
                </div>
                <p class="text-sm text-gray-500 mt-1 line-clamp-1">
                  {{ dish.description || '暂无描述' }}
                </p>
                <div class="flex items-center gap-4 mt-2">
                  <span class="text-lg font-bold text-blue-600">
                    {{ formatCurrency(dish.price) }}
                  </span>
                  <span v-if="dish.prepTimeMins || dish.cookTimeMins" class="text-sm text-gray-500">
                    准备: {{ dish.prepTimeMins || 0 }}分钟 | 烹饪: {{ dish.cookTimeMins || 0 }}分钟
                  </span>
                  <span class="text-sm text-gray-500">
                    {{ dish.ingredients?.length || 0 }} 种原料
                  </span>
                </div>
                <div v-if="getDishAllergens(dish).length > 0" class="flex flex-wrap gap-1 mt-2">
                  <AllergenBadge
                    v-for="allergen in getDishAllergens(dish)"
                    :key="allergen.id"
                    :name="allergen.name"
                    :icon="allergen.icon"
                    variant="warning"
                  />
                </div>
              </div>
              <div class="flex items-center gap-2 ml-4">
                <button
                  @click.stop="openDishModal(dish)"
                  class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="编辑"
                >
                  ✏️
                </button>
                <button
                  @click.stop="deleteDish(dish)"
                  class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="删除"
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <Teleport to="body">
      <div
        v-if="showDishModal"
        class="fixed inset-0 z-50 overflow-y-auto"
      >
        <div class="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
          <div
            class="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
            @click="closeDishModal"
          ></div>

          <div
            class="relative inline-block w-full max-w-4xl p-6 my-8 text-left align-middle transition-all transform bg-white shadow-xl rounded-2xl"
          >
            <div class="flex items-center justify-between mb-6">
              <h2 class="text-xl font-bold text-gray-900">
                {{ editingDish ? '编辑菜品' : '添加菜品' }}
              </h2>
              <button
                @click="closeDishModal"
                class="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div class="space-y-6 max-h-96 overflow-y-auto pr-2">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">菜品名称 *</label>
                  <input
                    v-model="dishForm.name"
                    type="text"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="请输入菜品名称"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">英文名称</label>
                  <input
                    v-model="dishForm.nameEn"
                    type="text"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="请输入英文名称"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">分类 *</label>
                  <select
                    v-model="dishForm.category"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">请选择分类</option>
                    <option value="主菜">主菜</option>
                    <option value="前菜">前菜</option>
                    <option value="甜点">甜点</option>
                    <option value="饮品">饮品</option>
                  </select>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">售价 *</label>
                  <div class="relative">
                    <span class="absolute left-3 top-2 text-gray-500">¥</span>
                    <input
                      v-model.number="dishForm.price"
                      type="number"
                      step="0.01"
                      min="0"
                      class="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">准备时间 (分钟)</label>
                  <input
                    v-model.number="dishForm.prepTimeMins"
                    type="number"
                    min="0"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">烹饪时间 (分钟)</label>
                  <input
                    v-model.number="dishForm.cookTimeMins"
                    type="number"
                    min="0"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="0"
                  />
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">描述</label>
                <textarea
                  v-model="dishForm.description"
                  rows="3"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="请输入菜品描述"
                ></textarea>
              </div>
              <div class="flex items-center gap-2">
                <input
                  v-model="dishForm.isActive"
                  type="checkbox"
                  id="isActive"
                  class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label for="isActive" class="text-sm font-medium text-gray-700">在售</label>
              </div>

              <div class="border-t pt-4">
                <div class="flex items-center justify-between mb-4">
                  <h3 class="text-lg font-medium text-gray-900">原料清单</h3>
                  <button
                    @click="addIngredient"
                    class="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    + 添加原料
                  </button>
                </div>

                <div v-if="dishForm.ingredients.length === 0" class="text-center py-8 text-gray-500">
                  暂无原料，请添加原料
                </div>

                <div v-else class="space-y-2">
                  <div
                    v-for="(ing, index) in dishForm.ingredients"
                    :key="index"
                    class="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                  >
                    <div class="flex-1">
                      <select
                        v-model="ing.ingredientId"
                        class="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">请选择原料</option>
                        <option
                          v-for="ingredient in ingredients"
                          :key="ingredient.id"
                          :value="ingredient.id"
                        >
                          {{ ingredient.name }} ({{ ingredient.unit }})
                        </option>
                      </select>
                    </div>
                    <div class="w-24">
                      <input
                        v-model.number="ing.quantity"
                        type="number"
                        step="0.001"
                        min="0"
                        class="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500"
                        placeholder="用量"
                      />
                    </div>
                    <div class="w-32">
                      <input
                        v-model="ing.notes"
                        type="text"
                        class="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500"
                        placeholder="备注"
                      />
                    </div>
                    <div class="flex items-center gap-1">
                      <input
                        v-model="ing.isOptional"
                        type="checkbox"
                        :id="`optional-${index}`"
                        class="w-4 h-4 text-blue-600 border-gray-300 rounded"
                      />
                      <label :for="`optional-${index}`" class="text-xs text-gray-500">可选</label>
                    </div>
                    <button
                      @click="removeIngredient(index)"
                      class="p-1 text-red-600 hover:bg-red-50 rounded"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="editingDish" class="border-t mt-6 pt-6">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div class="p-4 bg-blue-50 rounded-lg">
                  <h4 class="text-sm font-medium text-blue-800 mb-2">成本估算</h4>
                  <p class="text-2xl font-bold text-blue-600">
                    {{ formatCurrency(calculateCostEstimate()) }}
                  </p>
                  <p class="text-xs text-blue-600 mt-1">
                    毛利率: {{ formatPercentage(dishForm.price - calculateCostEstimate(), dishForm.price) }}
                  </p>
                </div>
                <div class="p-4 bg-yellow-50 rounded-lg">
                  <h4 class="text-sm font-medium text-yellow-800 mb-2">过敏原标签</h4>
                  <div class="flex flex-wrap gap-1">
                    <AllergenBadge
                      v-for="allergen in currentDishAllergens"
                      :key="allergen.id"
                      :name="allergen.name"
                      :icon="allergen.icon"
                      variant="warning"
                      show-icon
                    />
                    <span
                      v-if="currentDishAllergens.length === 0"
                      class="text-sm text-yellow-600"
                    >
                      无过敏原
                    </span>
                  </div>
                </div>
                <div class="p-4 bg-green-50 rounded-lg">
                  <h4 class="text-sm font-medium text-green-800 mb-2">菜单预览</h4>
                  <div class="text-center">
                    <p class="text-lg font-bold text-gray-900">{{ dishForm.name }}</p>
                    <p class="text-sm text-gray-500">{{ dishForm.category }}</p>
                    <p class="text-xl font-bold text-green-600 mt-2">
                      {{ formatCurrency(dishForm.price) }}
                    </p>
                  </div>
                </div>
              </div>

              <div v-if="currentDishAlternatives.length > 0" class="mt-4 p-4 bg-gray-50 rounded-lg">
                <h4 class="text-sm font-medium text-gray-800 mb-2">替换方案</h4>
                <div class="space-y-2">
                  <div
                    v-for="alt in currentDishAlternatives"
                    :key="alt.id"
                    class="flex items-center gap-3 p-2 bg-white rounded"
                  >
                    <span class="text-gray-600">{{ alt.original?.name }}</span>
                    <span class="text-blue-600">→</span>
                    <span class="text-green-600">{{ alt.alternative?.name }}</span>
                    <span v-if="alt.additionalCost > 0" class="text-xs text-red-500">
                      +{{ formatCurrency(alt.additionalCost) }}
                    </span>
                    <span v-else-if="alt.additionalCost < 0" class="text-xs text-green-500">
                      {{ formatCurrency(alt.additionalCost) }}
                    </span>
                    <span v-if="alt.notes" class="text-xs text-gray-400">
                      ({{ alt.notes }})
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 mt-6 pt-4 border-t">
              <button
                @click="closeDishModal"
                class="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                @click="saveDish"
                :disabled="saving"
                class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {{ saving ? '保存中...' : '保存' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

const { formatCurrency, formatPercentage } = useFormat();
const toast = useToast();

const loadingSummary = ref(true);
const loadingDishes = ref(true);
const loadingAllergens = ref(true);
const loadingIngredients = ref(true);
const errorSummary = ref(false);
const errorDishes = ref(false);
const saving = ref(false);

const summary = ref<any>(null);
const dishes = ref<any[]>([]);
const allergens = ref<any[]>([]);
const ingredients = ref<any[]>([]);

const selectedAllergens = ref<string[]>([]);
const selectedCategories = ref<string[]>([]);

const showDishModal = ref(false);
const editingDish = ref<any>(null);

const dishForm = ref({
  id: null as string | null,
  name: '',
  nameEn: '',
  category: '',
  description: '',
  price: 0,
  isActive: true,
  prepTimeMins: null as number | null,
  cookTimeMins: null as number | null,
  ingredients: [] as any[],
});

const categories = computed(() => {
  const cats = new Set<string>();
  dishes.value.forEach(d => cats.add(d.category));
  return Array.from(cats).map(c => ({ name: c }));
});

const allergensWithCount = computed(() => {
  return allergens.value.map(a => {
    let count = 0;
    dishes.value.forEach(d => {
      const dishAllergens = getDishAllergens(d);
      if (dishAllergens.some((da: any) => da.id === a.id)) {
        count++;
      }
    });
    return { ...a, count };
  });
});

const filteredDishes = computed(() => {
  return dishes.value.filter(dish => {
    if (selectedAllergens.value.length > 0) {
      const dishAllergens = getDishAllergens(dish);
      const hasMatch = selectedAllergens.value.some(sel =>
        dishAllergens.some((da: any) => da.id === sel)
      );
      if (!hasMatch) return false;
    }

    if (selectedCategories.value.length > 0) {
      if (!selectedCategories.value.includes(dish.category)) return false;
    }

    return true;
  });
});

const currentDishAllergens = computed(() => {
  const allergenIds = new Set<string>();
  dishForm.value.ingredients.forEach((di: any) => {
    const ingredient = ingredients.value.find(i => i.id === di.ingredientId);
    if (ingredient?.allergens) {
      ingredient.allergens.forEach((ia: any) => {
        allergenIds.add(ia.allergen.id);
      });
    }
  });
  return allergens.value.filter(a => allergenIds.has(a.id));
});

const currentDishAlternatives = computed(() => {
  const alternatives: any[] = [];
  dishForm.value.ingredients.forEach((di: any) => {
    const ingredient = ingredients.value.find(i => i.id === di.ingredientId);
    if (ingredient?.alternativeFor) {
      ingredient.alternativeFor.forEach((alt: any) => {
        alternatives.push(alt);
      });
    }
  });
  return alternatives;
});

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

function calculateCostEstimate() {
  return dishForm.value.ingredients.reduce((total: number, di: any) => {
    const ingredient = ingredients.value.find(i => i.id === di.ingredientId);
    if (ingredient) {
      return total + (ingredient.unitPrice || 0) * (di.quantity || 0);
    }
    return total;
  }, 0);
}

async function fetchData() {
  loadingSummary.value = true;
  loadingDishes.value = true;
  loadingAllergens.value = true;
  loadingIngredients.value = true;
  errorSummary.value = false;
  errorDishes.value = false;

  try {
    const [summaryRes, dishesRes, allergensRes, ingredientsRes] = await Promise.all([
      useApiFetch<any>('/summary'),
      useApiFetch<any>('/dishes'),
      useApiFetch<any>('/allergens'),
      useApiFetch<any>('/ingredients'),
    ]);

    if (summaryRes.data.value?.success) {
      summary.value = summaryRes.data.value.data;
    } else {
      errorSummary.value = true;
    }

    if (dishesRes.data.value?.success) {
      dishes.value = dishesRes.data.value.data;
    } else {
      errorDishes.value = true;
    }

    if (allergensRes.data.value?.success) {
      allergens.value = allergensRes.data.value.data;
    }

    if (ingredientsRes.data.value?.success) {
      ingredients.value = ingredientsRes.data.value.data;
    }
  } catch (e) {
    errorSummary.value = true;
    errorDishes.value = true;
  } finally {
    loadingSummary.value = false;
    loadingDishes.value = false;
    loadingAllergens.value = false;
    loadingIngredients.value = false;
  }
}

function openDishModal(dish?: any) {
  editingDish.value = dish || null;
  if (dish) {
    dishForm.value = {
      id: dish.id,
      name: dish.name,
      nameEn: dish.nameEn || '',
      category: dish.category,
      description: dish.description || '',
      price: dish.price,
      isActive: dish.isActive,
      prepTimeMins: dish.prepTimeMins,
      cookTimeMins: dish.cookTimeMins,
      ingredients: dish.ingredients?.map((di: any) => ({
        ingredientId: di.ingredientId,
        quantity: di.quantity,
        notes: di.notes || '',
        isOptional: di.isOptional || false,
      })) || [],
    };
  } else {
    dishForm.value = {
      id: null,
      name: '',
      nameEn: '',
      category: '',
      description: '',
      price: 0,
      isActive: true,
      prepTimeMins: null,
      cookTimeMins: null,
      ingredients: [],
    };
  }
  showDishModal.value = true;
}

function closeDishModal() {
  showDishModal.value = false;
  editingDish.value = null;
}

function addIngredient() {
  dishForm.value.ingredients.push({
    ingredientId: '',
    quantity: 0,
    notes: '',
    isOptional: false,
  });
}

function removeIngredient(index: number) {
  dishForm.value.ingredients.splice(index, 1);
}

async function saveDish() {
  if (!dishForm.value.name || !dishForm.value.category) {
    toast.error('请填写必填字段');
    return;
  }

  saving.value = true;
  try {
    const dishData = {
      name: dishForm.value.name,
      nameEn: dishForm.value.nameEn || dishForm.value.name,
      category: dishForm.value.category,
      description: dishForm.value.description,
      price: dishForm.value.price,
      isActive: dishForm.value.isActive,
      prepTimeMins: dishForm.value.prepTimeMins,
      cookTimeMins: dishForm.value.cookTimeMins,
      ingredients: dishForm.value.ingredients.filter((i: any) => i.ingredientId),
    };

    let result;
    if (editingDish.value) {
      result = await useApiPut(`/dishes/${editingDish.value.id}`, dishData);
    } else {
      result = await useApiPost('/dishes', dishData);
    }

    if (result?.success) {
      toast.success(editingDish.value ? '菜品更新成功' : '菜品添加成功');
      closeDishModal();
      await fetchData();
    } else {
      toast.error('保存失败，请重试');
    }
  } catch (e) {
    toast.error('保存失败，请重试');
  } finally {
    saving.value = false;
  }
}

async function deleteDish(dish: any) {
  if (!confirm(`确定要删除菜品「${dish.name}」吗？`)) {
    return;
  }

  try {
    const result = await useApiDelete(`/dishes/${dish.id}`);
    if (result?.success) {
      toast.success('菜品删除成功');
      await fetchData();
    } else {
      toast.error('删除失败，请重试');
    }
  } catch (e) {
    toast.error('删除失败，请重试');
  }
}

onMounted(() => {
  fetchData();
});
</script>
