<template>
  <div class="container">
    <div class="page-header">
      <div class="page-title-section">
        <h2 class="page-title">💰 当日价格配置</h2>
        <p class="page-subtitle">配置各类废料当日单价、阶梯返利规则，支持批量调整和价格生效时间设置</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" @click="openBatchModal">
          📊 批量调整价格
        </button>
      </div>
    </div>
    
    <div class="filter-section">
      <div class="filter-item">
        <label class="form-label">生效日期</label>
        <input type="date" v-model="effectiveDate" class="form-input" style="width: 200px;">
      </div>
      <button class="btn btn-default" @click="loadPriceConfigs">
        🔄 刷新
      </button>
    </div>
    
    <div v-if="loading">
      <Loading text="加载价格配置中..." />
    </div>
    
    <div v-else-if="error">
      <ErrorState :message="error">
        <template #action>
          <button class="btn btn-primary" @click="loadPriceConfigs">
            重试加载
          </button>
        </template>
      </ErrorState>
    </div>
    
    <div v-else-if="priceConfigs.length === 0">
      <Empty text="暂无价格配置，请先添加品类和价格配置">
        <template #action>
          <button class="btn btn-primary" @click="openAddModal">
            + 添加价格配置
          </button>
        </template>
      </Empty>
    </div>
    
    <div v-else class="price-cards-grid">
      <div v-for="config in priceConfigs" :key="config.id" class="price-card">
        <div class="price-card-header">
          <div class="price-card-title">{{ config.category?.name }}</div>
          <div class="price-card-code">{{ config.category?.code }}</div>
        </div>
        <div class="price-card-body">
          <div class="price-value">{{ formatCurrency(config.basePrice) }}</div>
          <div class="price-unit">元 / {{ config.category?.unit || 'kg' }}</div>
          
          <div class="price-effective">
            生效日期：{{ formatDate(config.effectiveDate) }}
          </div>
          
          <div v-if="config.rebateRules && config.rebateRules.length > 0" class="rebate-section">
            <div class="rebate-title">📈 阶梯返利</div>
            <div class="rebate-list">
              <div v-for="(rule, index) in config.rebateRules" :key="rule.id" class="rebate-item">
                <span class="rebate-range">
                  {{ formatWeight(rule.minWeight) }} 
                  <span v-if="rule.maxWeight">~ {{ formatWeight(rule.maxWeight) }}</span>
                  <span v-else>以上</span>
                </span>
                <span class="rebate-amount">
                  返利 {{ rule.rebateType === 'per_kg' ? formatCurrency(rule.rebateAmount) + '/kg' : formatCurrency(rule.rebateAmount) }}
                </span>
              </div>
            </div>
          </div>
          
          <div class="price-card-actions">
            <button class="btn btn-default btn-sm" @click="editConfig(config)">
              ✏️ 编辑
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <div v-if="showBatchModal || showEditModal" class="modal-overlay" @click.self="closeModals">
      <div class="modal-content">
        <div class="modal-header">
          <div class="modal-title">
            {{ showBatchModal ? '📊 批量调整价格' : (editingConfig ? '✏️ 编辑价格配置' : '➕ 添加价格配置') }}
          </div>
          <button class="modal-close" @click="closeModals">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="showBatchModal ? saveBatchConfig : saveSingleConfig">
            <div v-if="!showBatchModal" class="form-group">
              <label class="form-label">废料品类 *</label>
              <select v-model="singleForm.categoryId" class="form-select" required>
                <option value="">请选择品类</option>
                <option v-for="category in categories" :key="category.id" :value="category.id">
                  {{ category.name }} ({{ category.code }})
                </option>
              </select>
            </div>
            
            <div class="form-group">
              <label class="form-label">生效日期 *</label>
              <input 
                type="date" 
                v-model="showBatchModal ? batchForm.effectiveDate : singleForm.effectiveDate" 
                class="form-input" 
                required
              >
            </div>
            
            <div v-if="showBatchModal" class="batch-section">
              <div class="form-group">
                <label class="form-label">调整方式</label>
                <div class="adjustment-options">
                  <label class="adjustment-option">
                    <input type="radio" v-model="batchForm.adjustmentType" value="fixed"> 固定价格
                  </label>
                  <label class="adjustment-option">
                    <input type="radio" v-model="batchForm.adjustmentType" value="percentage"> 按比例调整
                  </label>
                  <label class="adjustment-option">
                    <input type="radio" v-model="batchForm.adjustmentType" value="amount"> 按金额调整
                  </label>
                </div>
              </div>
              
              <div class="form-group" v-if="batchForm.adjustmentType !== 'fixed'">
                <label class="form-label">调整值</label>
                <input 
                  type="number" 
                  v-model.number="batchForm.adjustmentValue" 
                  class="form-input" 
                  :placeholder="batchForm.adjustmentType === 'percentage' ? '例如：10 表示上涨10%，-5表示下跌5%' : '例如：0.5 表示每公斤上涨0.5元'"
                  step="0.01"
                >
              </div>
              
              <div class="form-group">
                <label class="form-label">选择品类</label>
                <div class="category-checkboxes">
                  <label v-for="category in categories" :key="category.id" class="category-checkbox">
                    <input 
                      type="checkbox" 
                      :value="category.id" 
                      v-model="batchForm.selectedCategoryIds"
                    >
                    <span>{{ category.name }}</span>
                    <span class="current-price" v-if="getCurrentPrice(category.id)">
                      (当前: {{ formatCurrency(getCurrentPrice(category.id)!) }})
                    </span>
                  </label>
                </div>
              </div>
            </div>
            
            <div v-else class="single-section">
              <div class="form-group">
                <label class="form-label">单价 (元/kg) *</label>
                <input 
                  type="number" 
                  v-model.number="singleForm.basePrice" 
                  class="form-input" 
                  placeholder="请输入单价" 
                  step="0.01" 
                  min="0"
                  required
                >
              </div>
              
              <div class="form-group">
                <label class="form-label">阶梯返利规则 (可选)</label>
                <div class="rebate-rules-editor">
                  <div v-for="(rule, index) in singleForm.rebateRules" :key="index" class="rebate-rule-row">
                    <div class="rule-input">
                      <label class="rule-label">起始重量 (kg)</label>
                      <input 
                        type="number" 
                        v-model.number="rule.minWeight" 
                        class="form-input" 
                        placeholder="0"
                        step="0.01"
                        min="0"
                      >
                    </div>
                    <div class="rule-input">
                      <label class="rule-label">结束重量 (kg)</label>
                      <input 
                        type="number" 
                        v-model.number="rule.maxWeight" 
                        class="form-input" 
                        placeholder="留空表示不限"
                        step="0.01"
                        min="0"
                      >
                    </div>
                    <div class="rule-input">
                      <label class="rule-label">返利金额</label>
                      <input 
                        type="number" 
                        v-model.number="rule.rebateAmount" 
                        class="form-input" 
                        placeholder="0.00"
                        step="0.01"
                        min="0"
                      >
                    </div>
                    <div class="rule-input">
                      <label class="rule-label">返利类型</label>
                      <select v-model="rule.rebateType" class="form-select">
                        <option value="per_kg">每公斤</option>
                        <option value="fixed">固定金额</option>
                      </select>
                    </div>
                    <button 
                      type="button" 
                      class="btn btn-danger btn-sm" 
                      @click="removeRebateRule(index)"
                      style="margin-top: 24px;"
                    >
                      删除
                    </button>
                  </div>
                  <button 
                    type="button" 
                    class="btn btn-default btn-sm" 
                    @click="addRebateRule"
                  >
                    + 添加返利规则
                  </button>
                </div>
              </div>
            </div>
            
            <div class="modal-footer">
              <button type="button" class="btn btn-default" @click="closeModals">
                取消
              </button>
              <button type="submit" class="btn btn-primary" :disabled="saving">
                {{ saving ? '保存中...' : '保存' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
    
    <div v-if="showSuccess" class="toast toast-success">
      ✅ {{ successMessage }}
    </div>
  </div>
</template>

<script setup lang="ts">
import type { PriceConfigWithCategory, ScrapCategory, RebateRule } from '~/types'

const loading = ref(false)
const error = ref<string | null>(null)
const priceConfigs = ref<PriceConfigWithCategory[]>([])
const categories = ref<ScrapCategory[]>([])

const effectiveDate = ref(new Date().toISOString().split('T')[0])
const saving = ref(false)

const showBatchModal = ref(false)
const showEditModal = ref(false)
const editingConfig = ref<PriceConfigWithCategory | null>(null)

const showSuccess = ref(false)
const successMessage = ref('')

interface BatchForm {
  effectiveDate: string
  adjustmentType: 'fixed' | 'percentage' | 'amount'
  adjustmentValue: number
  selectedCategoryIds: string[]
}

interface SingleForm {
  categoryId: string
  effectiveDate: string
  basePrice: number
  rebateRules: Array<{
    minWeight: number
    maxWeight: number | null
    rebateAmount: number
    rebateType: 'per_kg' | 'fixed'
  }>
}

const batchForm = ref<BatchForm>({
  effectiveDate: new Date().toISOString().split('T')[0],
  adjustmentType: 'percentage',
  adjustmentValue: 0,
  selectedCategoryIds: []
})

const singleForm = ref<SingleForm>({
  categoryId: '',
  effectiveDate: new Date().toISOString().split('T')[0],
  basePrice: 0,
  rebateRules: []
})

const { formatCurrency, formatDate, formatWeight } = useFormat()

function useFormat() {
  return {
    formatCurrency: (amount: number) => {
      return new Intl.NumberFormat('zh-CN', {
        style: 'currency',
        currency: 'CNY',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(amount)
    },
    formatDate: (date: string | Date) => {
      const d = new Date(date)
      return d.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      })
    },
    formatWeight: (weight: number) => {
      return new Intl.NumberFormat('zh-CN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(weight) + ' kg'
    }
  }
}

async function loadCategories() {
  try {
    const response = await $fetch('/api/categories')
    if (response.success) {
      categories.value = response.data as ScrapCategory[]
    }
  } catch (e) {
    console.error('Failed to load categories:', e)
  }
}

async function loadPriceConfigs() {
  loading.value = true
  error.value = null
  
  try {
    const response = await $fetch('/api/price-configs', {
      params: { date: effectiveDate.value }
    })
    
    if (response.success) {
      priceConfigs.value = response.data as PriceConfigWithCategory[]
    } else {
      error.value = response.error || '加载失败'
    }
  } catch (e) {
    error.value = '网络错误，请稍后重试'
    console.error('Failed to load price configs:', e)
  } finally {
    loading.value = false
  }
}

function getCurrentPrice(categoryId: string): number | null {
  const config = priceConfigs.value.find(c => c.categoryId === categoryId)
  return config ? config.basePrice : null
}

function openBatchModal() {
  batchForm.value = {
    effectiveDate: effectiveDate.value,
    adjustmentType: 'percentage',
    adjustmentValue: 0,
    selectedCategoryIds: []
  }
  showBatchModal.value = true
}

function openAddModal() {
  editingConfig.value = null
  singleForm.value = {
    categoryId: '',
    effectiveDate: effectiveDate.value,
    basePrice: 0,
    rebateRules: []
  }
  showEditModal.value = true
}

function editConfig(config: PriceConfigWithCategory) {
  editingConfig.value = config
  singleForm.value = {
    categoryId: config.categoryId,
    effectiveDate: config.effectiveDate,
    basePrice: config.basePrice,
    rebateRules: (config.rebateRules || []).map((r: RebateRule) => ({
      minWeight: r.minWeight,
      maxWeight: r.maxWeight || null,
      rebateAmount: r.rebateAmount,
      rebateType: r.rebateType as 'per_kg' | 'fixed'
    }))
  }
  showEditModal.value = true
}

function closeModals() {
  showBatchModal.value = false
  showEditModal.value = false
  editingConfig.value = null
}

function addRebateRule() {
  singleForm.value.rebateRules.push({
    minWeight: 0,
    maxWeight: null,
    rebateAmount: 0,
    rebateType: 'per_kg'
  })
}

function removeRebateRule(index: number) {
  singleForm.value.rebateRules.splice(index, 1)
}

async function saveBatchConfig() {
  if (batchForm.value.selectedCategoryIds.length === 0) {
    alert('请至少选择一个品类')
    return
  }
  
  saving.value = true
  
  try {
    const priceConfigsToUpdate = batchForm.value.selectedCategoryIds.map(categoryId => {
      const currentPrice = getCurrentPrice(categoryId) || 0
      let newPrice = currentPrice
      
      if (batchForm.value.adjustmentType === 'fixed') {
        newPrice = batchForm.value.adjustmentValue
      } else if (batchForm.value.adjustmentType === 'percentage') {
        newPrice = currentPrice * (1 + batchForm.value.adjustmentValue / 100)
      } else if (batchForm.value.adjustmentType === 'amount') {
        newPrice = currentPrice + batchForm.value.adjustmentValue
      }
      
      return {
        categoryId,
        basePrice: Math.max(0, newPrice),
        rebateRules: []
      }
    })
    
    const response = await $fetch('/api/price-configs/batch', {
      method: 'POST',
      body: {
        priceConfigs: priceConfigsToUpdate,
        effectiveDate: batchForm.value.effectiveDate
      }
    })
    
    if (response.success) {
      showSuccessToast('批量价格调整成功')
      closeModals()
      await loadPriceConfigs()
    } else {
      alert(response.error || '保存失败')
    }
  } catch (e) {
    console.error('Failed to save batch config:', e)
    alert('保存失败，请稍后重试')
  } finally {
    saving.value = false
  }
}

async function saveSingleConfig() {
  if (!singleForm.value.categoryId) {
    alert('请选择品类')
    return
  }
  
  if (singleForm.value.basePrice <= 0) {
    alert('请输入有效的单价')
    return
  }
  
  saving.value = true
  
  try {
    const response = await $fetch('/api/price-configs', {
      method: 'POST',
      body: {
        categoryId: singleForm.value.categoryId,
        basePrice: singleForm.value.basePrice,
        effectiveDate: singleForm.value.effectiveDate,
        rebateRules: singleForm.value.rebateRules
      }
    })
    
    if (response.success) {
      showSuccessToast(editingConfig.value ? '价格配置更新成功' : '价格配置创建成功')
      closeModals()
      await loadPriceConfigs()
    } else {
      alert(response.error || '保存失败')
    }
  } catch (e) {
    console.error('Failed to save single config:', e)
    alert('保存失败，请稍后重试')
  } finally {
    saving.value = false
  }
}

function showSuccessToast(message: string) {
  successMessage.value = message
  showSuccess.value = true
  setTimeout(() => {
    showSuccess.value = false
  }, 3000)
}

onMounted(async () => {
  await loadCategories()
  await loadPriceConfigs()
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.page-title-section {
  flex: 1;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.page-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
}

.page-actions {
  margin-left: 24px;
}

.filter-section {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
  padding: 16px;
  background: var(--bg-white);
  border-radius: var(--radius-md);
  border: 1px solid var(--border-color);
}

.filter-item {
  margin-bottom: 0;
}

.price-cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
}

.rebate-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px dashed var(--border-color);
}

.rebate-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.rebate-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rebate-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: var(--bg-color);
  border-radius: var(--radius-sm);
  font-size: 13px;
}

.rebate-range {
  color: var(--text-secondary);
}

.rebate-amount {
  color: var(--success-color);
  font-weight: 600;
}

.price-card-actions {
  margin-top: 16px;
  display: flex;
  gap: 8px;
}

.btn-sm {
  padding: 4px 12px;
  font-size: 13px;
}

.batch-section,
.single-section {
  min-height: 200px;
}

.adjustment-options {
  display: flex;
  gap: 24px;
}

.adjustment-option {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.category-checkboxes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.category-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: var(--bg-color);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: background 0.2s ease;
}

.category-checkbox:hover {
  background: #e6f7ff;
}

.current-price {
  margin-left: auto;
  font-size: 12px;
  color: var(--primary-color);
  font-weight: 500;
}

.rebate-rules-editor {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.rebate-rule-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  background: var(--bg-color);
  border-radius: var(--radius-md);
}

.rule-input {
  flex: 1;
  min-width: 120px;
}

.rule-label {
  display: block;
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.toast {
  position: fixed;
  top: 24px;
  right: 24px;
  padding: 16px 24px;
  border-radius: var(--radius-md);
  font-weight: 500;
  z-index: 2000;
  animation: slideIn 0.3s ease;
}

.toast-success {
  background: #f6ffed;
  color: var(--success-color);
  border: 1px solid #b7eb8f;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
</style>
