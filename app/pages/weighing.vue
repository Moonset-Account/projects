<template>
  <div class="container">
    <div class="page-header">
      <div class="page-title-section">
        <h2 class="page-title">⚖️ 过磅结算管理</h2>
        <p class="page-subtitle">实时重量同步、自动计算结算金额、打印预览结算单、查询历史记录</p>
      </div>
    </div>
    
    <div class="weighing-layout">
      <div class="weighing-left">
        <div class="card">
          <div class="card-header">
            <span>📋 新建过磅记录</span>
          </div>
          <div class="card-body">
            <div class="weight-display-section">
              <div class="weight-display">
                <div class="weight-label">当前重量 (模拟)</div>
                <div class="weight-value">
                  {{ currentWeight.toFixed(2) }}
                  <span class="weight-unit">kg</span>
                </div>
              </div>
              <div class="weight-controls">
                <button class="btn btn-default" @click="setTareWeight">
                  🚚 设置皮重
                </button>
                <button class="btn btn-primary" @click="setGrossWeight">
                  📦 设置毛重
                </button>
                <button class="btn btn-success" @click="startSimulation" :disabled="simulating">
                  {{ simulating ? '⏸️ 停止' : '▶️ 模拟称重' }}
                </button>
              </div>
            </div>
            
            <form @submit.prevent="createWeighingRecord">
              <div class="form-row">
                <div class="form-group form-half">
                  <label class="form-label">废料品类 *</label>
                  <select v-model="weighingForm.categoryId" class="form-select" required>
                    <option value="">请选择品类</option>
                    <option v-for="category in categories" :key="category.id" :value="category.id">
                      {{ category.name }} 
                      <span v-if="getCategoryPrice(category.id)">
                        ({{ formatCurrency(getCategoryPrice(category.id)!) }}/kg)
                      </span>
                    </option>
                  </select>
                </div>
                <div class="form-group form-half">
                  <label class="form-label">车牌号</label>
                  <input 
                    type="text" 
                    v-model="weighingForm.vehicleNo" 
                    class="form-input" 
                    placeholder="请输入车牌号"
                  >
                </div>
              </div>
              
              <div class="form-row">
                <div class="form-group form-half">
                  <label class="form-label">司机姓名</label>
                  <input 
                    type="text" 
                    v-model="weighingForm.driverName" 
                    class="form-input" 
                    placeholder="请输入司机姓名"
                  >
                </div>
                <div class="form-group form-half">
                  <label class="form-label">操作员</label>
                  <input 
                    type="text" 
                    v-model="weighingForm.operatorName" 
                    class="form-input" 
                    placeholder="请输入操作员姓名"
                  >
                </div>
              </div>
              
              <div class="form-row">
                <div class="form-group form-half">
                  <label class="form-label">皮重 (kg) *</label>
                  <input 
                    type="number" 
                    v-model.number="weighingForm.tareWeight" 
                    class="form-input" 
                    placeholder="请输入皮重"
                    step="0.01"
                    min="0"
                    required
                    @input="calculateAmount"
                  >
                </div>
                <div class="form-group form-half">
                  <label class="form-label">毛重 (kg) *</label>
                  <input 
                    type="number" 
                    v-model.number="weighingForm.grossWeight" 
                    class="form-input" 
                    placeholder="请输入毛重"
                    step="0.01"
                    min="0"
                    required
                    @input="calculateAmount"
                  >
                </div>
              </div>
              
              <div class="amount-summary" v-if="calculatedAmount.netWeight > 0">
                <div class="amount-item">
                  <span class="amount-label">净重</span>
                  <span class="amount-value">{{ formatWeight(calculatedAmount.netWeight) }}</span>
                </div>
                <div class="amount-item">
                  <span class="amount-label">单价</span>
                  <span class="amount-value">{{ formatCurrency(calculatedAmount.unitPrice) }}/kg</span>
                </div>
                <div class="amount-item">
                  <span class="amount-label">基础金额</span>
                  <span class="amount-value">{{ formatCurrency(calculatedAmount.totalAmount) }}</span>
                </div>
                <div class="amount-item" v-if="calculatedAmount.rebateAmount > 0">
                  <span class="amount-label">返利金额</span>
                  <span class="amount-value">+ {{ formatCurrency(calculatedAmount.rebateAmount) }}</span>
                </div>
                <div class="amount-item amount-total">
                  <span class="amount-label">应付金额</span>
                  <span class="amount-value">{{ formatCurrency(calculatedAmount.finalAmount) }}</span>
                </div>
              </div>
              
              <div class="form-group">
                <label class="form-label">备注</label>
                <textarea 
                  v-model="weighingForm.notes" 
                  class="form-input" 
                  placeholder="请输入备注信息"
                  rows="2"
                ></textarea>
              </div>
              
              <div class="form-actions">
                <button type="button" class="btn btn-default" @click="resetForm">
                  🔄 重置
                </button>
                <button type="submit" class="btn btn-primary" :disabled="saving || !canSubmit">
                  {{ saving ? '保存中...' : '💾 保存过磅记录' }}
                </button>
              </div>
            </form>
          </div>
        </div>
        
        <div v-if="selectedRecord" class="card settlement-card">
          <div class="card-header">
            <span>📝 结算单生成</span>
            <button class="btn btn-default btn-sm" @click="closeSettlement">
              ✕ 关闭
            </button>
          </div>
          <div class="card-body">
            <div class="record-info">
              <div class="info-row">
                <span class="info-label">过磅单号：</span>
                <span class="info-value">{{ selectedRecord.recordNo }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">废料品类：</span>
                <span class="info-value">{{ selectedRecord.category?.name }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">净重：</span>
                <span class="info-value">{{ formatWeight(selectedRecord.netWeight) }}</span>
              </div>
              <div class="info-row">
                <span class="info-label">应付金额：</span>
                <span class="info-value highlight">{{ formatCurrency(selectedRecord.finalAmount) }}</span>
              </div>
            </div>
            
            <form @submit.prevent="createSettlement">
              <div class="form-row">
                <div class="form-group form-half">
                  <label class="form-label">客户姓名 *</label>
                  <input 
                    type="text" 
                    v-model="settlementForm.customerName" 
                    class="form-input" 
                    placeholder="请输入客户姓名"
                    required
                  >
                </div>
                <div class="form-group form-half">
                  <label class="form-label">联系电话</label>
                  <input 
                    type="tel" 
                    v-model="settlementForm.customerPhone" 
                    class="form-input" 
                    placeholder="请输入联系电话"
                  >
                </div>
              </div>
              
              <div class="form-row">
                <div class="form-group form-half">
                  <label class="form-label">身份证号</label>
                  <input 
                    type="text" 
                    v-model="settlementForm.idCardNo" 
                    class="form-input" 
                    placeholder="请输入身份证号"
                  >
                </div>
                <div class="form-group form-half">
                  <label class="form-label">支付方式 *</label>
                  <select v-model="settlementForm.paymentMethod" class="form-select" required>
                    <option value="cash">现金</option>
                    <option value="bank">银行转账</option>
                    <option value="wechat">微信支付</option>
                    <option value="alipay">支付宝</option>
                  </select>
                </div>
              </div>
              
              <div v-if="settlementForm.paymentMethod === 'bank'" class="form-row">
                <div class="form-group form-half">
                  <label class="form-label">开户银行</label>
                  <input 
                    type="text" 
                    v-model="settlementForm.bankName" 
                    class="form-input" 
                    placeholder="请输入开户银行"
                  >
                </div>
                <div class="form-group form-half">
                  <label class="form-label">银行账号</label>
                  <input 
                    type="text" 
                    v-model="settlementForm.bankAccount" 
                    class="form-input" 
                    placeholder="请输入银行账号"
                  >
                </div>
              </div>
              
              <div class="form-group">
                <label class="form-label">备注</label>
                <textarea 
                  v-model="settlementForm.notes" 
                  class="form-input" 
                  placeholder="请输入备注信息"
                  rows="2"
                ></textarea>
              </div>
              
              <div class="form-actions">
                <button type="button" class="btn btn-default" @click="previewPrint">
                  🖨️ 打印预览
                </button>
                <button type="submit" class="btn btn-success" :disabled="savingSettlement">
                  {{ savingSettlement ? '生成中...' : '✅ 生成结算单' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
      
      <div class="weighing-right">
        <div class="card">
          <div class="card-header">
            <span>📋 过磅记录历史</span>
            <button class="btn btn-default btn-sm" @click="loadRecords">
              🔄 刷新
            </button>
          </div>
          <div class="card-body">
            <div class="filter-row">
              <div class="form-group" style="margin-bottom: 0; flex: 1;">
                <label class="form-label">开始日期</label>
                <input 
                  type="date" 
                  v-model="filterForm.startDate" 
                  class="form-input"
                  @change="loadRecords"
                >
              </div>
              <div class="form-group" style="margin-bottom: 0; flex: 1;">
                <label class="form-label">结束日期</label>
                <input 
                  type="date" 
                  v-model="filterForm.endDate" 
                  class="form-input"
                  @change="loadRecords"
                >
              </div>
            </div>
            
            <div v-if="recordsLoading">
              <Loading text="加载记录中..." />
            </div>
            
            <div v-else-if="recordsError">
              <ErrorState :message="recordsError">
                <template #action>
                  <button class="btn btn-primary" @click="loadRecords">
                    重试加载
                  </button>
                </template>
              </ErrorState>
            </div>
            
            <div v-else-if="records.length === 0">
              <Empty text="暂无过磅记录" />
            </div>
            
            <div v-else class="records-list">
              <div 
                v-for="record in records" 
                :key="record.id" 
                class="record-item"
                :class="{ active: selectedRecord?.id === record.id }"
                @click="selectRecord(record)"
              >
                <div class="record-header">
                  <span class="record-no">{{ record.recordNo }}</span>
                  <span class="badge" :class="getSettlementBadgeClass(record)">
                    {{ getSettlementStatus(record) }}
                  </span>
                </div>
                <div class="record-body">
                  <div class="record-info">
                    <span class="info-item">{{ record.category?.name }}</span>
                    <span class="info-item">{{ formatWeight(record.netWeight) }}</span>
                  </div>
                  <div class="record-amount">
                    {{ formatCurrency(record.finalAmount) }}
                  </div>
                </div>
                <div class="record-footer">
                  <span class="record-time">{{ formatDateTime(record.weighingTime) }}</span>
                  <div class="record-actions">
                    <button 
                      v-if="!hasSettlement(record)" 
                      type="button" 
                      class="btn btn-primary btn-sm"
                      @click.stop="selectRecord(record)"
                    >
                      结算
                    </button>
                    <button 
                      type="button" 
                      class="btn btn-default btn-sm"
                      @click.stop="viewRecordDetail(record)"
                    >
                      详情
                    </button>
                  </div>
                </div>
              </div>
              
              <div class="pagination" v-if="pagination.total > 0">
                <span class="pagination-info">
                  共 {{ pagination.total }} 条记录
                </span>
                <div class="pagination-controls">
                  <button 
                    class="btn btn-default btn-sm" 
                    @click="prevPage"
                    :disabled="pagination.page <= 1"
                  >
                    上一页
                  </button>
                  <span class="page-info">
                    {{ pagination.page }} / {{ Math.ceil(pagination.total / pagination.pageSize) }}
                  </span>
                  <button 
                    class="btn btn-default btn-sm" 
                    @click="nextPage"
                    :disabled="pagination.page >= Math.ceil(pagination.total / pagination.pageSize)"
                  >
                    下一页
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div v-if="showPrintModal" class="modal-overlay" @click.self="closePrintModal">
      <div class="modal-content" style="max-width: 900px;">
        <div class="modal-header">
          <div class="modal-title">🖨️ 结算单打印预览</div>
          <button class="modal-close" @click="closePrintModal">&times;</button>
        </div>
        <div class="modal-body">
          <div class="print-container" id="print-content">
            <div class="print-header">
              <div class="print-title">废品回收站过磅结算单</div>
              <div class="print-subtitle">Scrap Yard Weighing Settlement</div>
            </div>
            
            <div class="print-section">
              <div class="print-section-title">基本信息</div>
              <div class="print-row">
                <span class="print-label">结算单号：</span>
                <span class="print-value">{{ printData.settlementNo || '待生成' }}</span>
              </div>
              <div class="print-row">
                <span class="print-label">过磅单号：</span>
                <span class="print-value">{{ printData.recordNo }}</span>
              </div>
              <div class="print-row">
                <span class="print-label">过磅时间：</span>
                <span class="print-value">{{ printData.weighingTime }}</span>
              </div>
              <div class="print-row">
                <span class="print-label">客户姓名：</span>
                <span class="print-value">{{ printData.customerName }}</span>
              </div>
              <div class="print-row">
                <span class="print-label">联系电话：</span>
                <span class="print-value">{{ printData.customerPhone || '-' }}</span>
              </div>
              <div class="print-row">
                <span class="print-label">支付方式：</span>
                <span class="print-value">{{ getPaymentMethodText(printData.paymentMethod) }}</span>
              </div>
            </div>
            
            <div class="print-section">
              <div class="print-section-title">过磅明细</div>
              <table class="table" style="width: 100%;">
                <thead>
                  <tr>
                    <th>废料品类</th>
                    <th>皮重 (kg)</th>
                    <th>毛重 (kg)</th>
                    <th>净重 (kg)</th>
                    <th>单价 (元/kg)</th>
                    <th>金额 (元)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{{ printData.categoryName }}</td>
                    <td>{{ printData.tareWeight.toFixed(2) }}</td>
                    <td>{{ printData.grossWeight.toFixed(2) }}</td>
                    <td>{{ printData.netWeight.toFixed(2) }}</td>
                    <td>{{ printData.unitPrice.toFixed(2) }}</td>
                    <td>{{ printData.totalAmount.toFixed(2) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div class="print-section">
              <div class="print-section-title">结算金额</div>
              <div class="print-row">
                <span class="print-label">基础金额：</span>
                <span class="print-value">{{ formatCurrency(printData.totalAmount) }}</span>
              </div>
              <div class="print-row" v-if="printData.rebateAmount > 0">
                <span class="print-label">返利金额：</span>
                <span class="print-value">+ {{ formatCurrency(printData.rebateAmount) }}</span>
              </div>
              <div class="print-row" style="font-size: 18px; font-weight: 700; margin-top: 12px;">
                <span class="print-label">应付金额：</span>
                <span class="print-value" style="color: var(--error-color);">{{ formatCurrency(printData.finalAmount) }}</span>
              </div>
            </div>
            
            <div class="print-footer">
              <div class="print-signature">
                <div class="print-signature-label">操作员签字</div>
                <div class="print-signature-line"></div>
              </div>
              <div class="print-signature">
                <div class="print-signature-label">客户签字</div>
                <div class="print-signature-line"></div>
              </div>
              <div class="print-signature">
                <div class="print-signature-label">结算日期</div>
                <div class="print-signature-line">{{ new Date().toLocaleDateString('zh-CN') }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-default" @click="closePrintModal">
            关闭
          </button>
          <button class="btn btn-primary" @click="printDocument">
            🖨️ 打印
          </button>
        </div>
      </div>
    </div>
    
    <div v-if="showSuccess" class="toast toast-success">
      ✅ {{ successMessage }}
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ScrapCategory, PriceConfigWithCategory, WeighingRecordWithDetails } from '~/types'

const { formatCurrency, formatWeight, formatDateTime, calculateNetWeight, calculateTotalAmount, calculateRebate } = useFormatUtils()

function useFormatUtils() {
  return {
    formatCurrency: (amount: number) => {
      return new Intl.NumberFormat('zh-CN', {
        style: 'currency',
        currency: 'CNY',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(amount)
    },
    formatWeight: (weight: number, unit: string = 'kg') => {
      return new Intl.NumberFormat('zh-CN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(weight) + ` ${unit}`
    },
    formatDateTime: (date: string | Date) => {
      const d = new Date(date)
      return d.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    },
    calculateNetWeight: (grossWeight: number, tareWeight: number) => {
      return Math.max(0, grossWeight - tareWeight)
    },
    calculateTotalAmount: (netWeight: number, unitPrice: number) => {
      return netWeight * unitPrice
    },
    calculateRebate: (netWeight: number, rebateRules: any[]) => {
      for (const rule of rebateRules) {
        const isInRange = netWeight >= rule.minWeight && 
          (rule.maxWeight === null || rule.maxWeight === undefined || netWeight < rule.maxWeight)
        
        if (isInRange) {
          if (rule.rebateType === 'per_kg') {
            return netWeight * rule.rebateAmount
          }
          return rule.rebateAmount
        }
      }
      return 0
    }
  }
}

const simulating = ref(false)
const currentWeight = ref(0)
const simulationInterval = ref<ReturnType<typeof setInterval> | null>(null)

const categories = ref<ScrapCategory[]>([])
const priceConfigs = ref<PriceConfigWithCategory[]>([])

const recordsLoading = ref(false)
const recordsError = ref<string | null>(null)
const records = ref<WeighingRecordWithDetails[]>([])
const pagination = ref({
  page: 1,
  pageSize: 10,
  total: 0
})

const selectedRecord = ref<WeighingRecordWithDetails | null>(null)
const showPrintModal = ref(false)
const showSuccess = ref(false)
const successMessage = ref('')

const saving = ref(false)
const savingSettlement = ref(false)

interface WeighingForm {
  categoryId: string
  vehicleNo: string
  driverName: string
  tareWeight: number
  grossWeight: number
  operatorName: string
  notes: string
}

interface SettlementForm {
  customerName: string
  customerPhone: string
  idCardNo: string
  bankName: string
  bankAccount: string
  paymentMethod: string
  notes: string
}

interface FilterForm {
  startDate: string
  endDate: string
}

interface PrintData {
  settlementNo: string
  recordNo: string
  weighingTime: string
  customerName: string
  customerPhone: string
  paymentMethod: string
  categoryName: string
  tareWeight: number
  grossWeight: number
  netWeight: number
  unitPrice: number
  totalAmount: number
  rebateAmount: number
  finalAmount: number
}

const weighingForm = ref<WeighingForm>({
  categoryId: '',
  vehicleNo: '',
  driverName: '',
  tareWeight: 0,
  grossWeight: 0,
  operatorName: '',
  notes: ''
})

const settlementForm = ref<SettlementForm>({
  customerName: '',
  customerPhone: '',
  idCardNo: '',
  bankName: '',
  bankAccount: '',
  paymentMethod: 'cash',
  notes: ''
})

const filterForm = ref<FilterForm>({
  startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  endDate: new Date().toISOString().split('T')[0]
})

const calculatedAmount = ref({
  netWeight: 0,
  unitPrice: 0,
  totalAmount: 0,
  rebateAmount: 0,
  finalAmount: 0
})

const printData = ref<PrintData>({
  settlementNo: '',
  recordNo: '',
  weighingTime: '',
  customerName: '',
  customerPhone: '',
  paymentMethod: 'cash',
  categoryName: '',
  tareWeight: 0,
  grossWeight: 0,
  netWeight: 0,
  unitPrice: 0,
  totalAmount: 0,
  rebateAmount: 0,
  finalAmount: 0
})

const canSubmit = computed(() => {
  return weighingForm.value.categoryId && 
         weighingForm.value.tareWeight > 0 && 
         weighingForm.value.grossWeight > weighingForm.value.tareWeight
})

function startSimulation() {
  if (simulating.value) {
    stopSimulation()
    return
  }
  
  simulating.value = true
  let baseWeight = Math.random() * 5000 + 1000
  
  simulationInterval.value = setInterval(() => {
    const variation = (Math.random() - 0.5) * 50
    baseWeight = Math.max(0, baseWeight + variation)
    currentWeight.value = Math.round(baseWeight * 100) / 100
  }, 500)
}

function stopSimulation() {
  simulating.value = false
  if (simulationInterval.value) {
    clearInterval(simulationInterval.value)
    simulationInterval.value = null
  }
}

function setTareWeight() {
  weighingForm.value.tareWeight = currentWeight.value
  calculateAmount()
}

function setGrossWeight() {
  weighingForm.value.grossWeight = currentWeight.value
  calculateAmount()
}

function calculateAmount() {
  const netWeight = calculateNetWeight(weighingForm.value.grossWeight, weighingForm.value.tareWeight)
  const priceConfig = priceConfigs.value.find(p => p.categoryId === weighingForm.value.categoryId)
  const unitPrice = priceConfig?.basePrice || 0
  
  const totalAmount = calculateTotalAmount(netWeight, unitPrice)
  const rebateAmount = priceConfig?.rebateRules ? calculateRebate(netWeight, priceConfig.rebateRules) : 0
  const finalAmount = totalAmount + rebateAmount
  
  calculatedAmount.value = {
    netWeight,
    unitPrice,
    totalAmount,
    rebateAmount,
    finalAmount
  }
}

function getCategoryPrice(categoryId: string): number | null {
  const config = priceConfigs.value.find(p => p.categoryId === categoryId)
  return config ? config.basePrice : null
}

function getSettlementStatus(record: WeighingRecordWithDetails): string {
  if (!record.settlements || record.settlements.length === 0) {
    return '待结算'
  }
  const settlement = record.settlements[0]
  switch (settlement.status) {
    case 'DRAFT': return '待确认'
    case 'CONFIRMED': return '已确认'
    case 'PAID': return '已付款'
    case 'CANCELLED': return '已取消'
    default: return settlement.status
  }
}

function getSettlementBadgeClass(record: WeighingRecordWithDetails): string {
  if (!record.settlements || record.settlements.length === 0) {
    return 'badge-warning'
  }
  const settlement = record.settlements[0]
  switch (settlement.status) {
    case 'DRAFT': return 'badge-primary'
    case 'CONFIRMED': return 'badge-primary'
    case 'PAID': return 'badge-success'
    case 'CANCELLED': return 'badge-error'
    default: return 'badge-primary'
  }
}

function hasSettlement(record: WeighingRecordWithDetails): boolean {
  return record.settlements && record.settlements.length > 0 && 
         record.settlements.some(s => s.status !== 'CANCELLED')
}

function getPaymentMethodText(method: string): string {
  const map: Record<string, string> = {
    'cash': '现金',
    'bank': '银行转账',
    'wechat': '微信支付',
    'alipay': '支付宝'
  }
  return map[method] || method
}

function resetForm() {
  weighingForm.value = {
    categoryId: '',
    vehicleNo: '',
    driverName: '',
    tareWeight: 0,
    grossWeight: 0,
    operatorName: '',
    notes: ''
  }
  calculatedAmount.value = {
    netWeight: 0,
    unitPrice: 0,
    totalAmount: 0,
    rebateAmount: 0,
    finalAmount: 0
  }
}

function selectRecord(record: WeighingRecordWithDetails) {
  selectedRecord.value = record
  settlementForm.value = {
    customerName: '',
    customerPhone: '',
    idCardNo: '',
    bankName: '',
    bankAccount: '',
    paymentMethod: 'cash',
    notes: ''
  }
}

function closeSettlement() {
  selectedRecord.value = null
}

function viewRecordDetail(record: WeighingRecordWithDetails) {
  alert(`过磅单号: ${record.recordNo}\n品类: ${record.category?.name}\n净重: ${record.netWeight} kg\n金额: ¥${record.finalAmount}`)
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
  try {
    const response = await $fetch('/api/price-configs')
    if (response.success) {
      priceConfigs.value = response.data as PriceConfigWithCategory[]
    }
  } catch (e) {
    console.error('Failed to load price configs:', e)
  }
}

async function loadRecords() {
  recordsLoading.value = true
  recordsError.value = null
  
  try {
    const response = await $fetch('/api/weighing-records', {
      params: {
        page: pagination.value.page,
        pageSize: pagination.value.pageSize,
        startDate: filterForm.value.startDate,
        endDate: filterForm.value.endDate
      }
    })
    
    if (response.success) {
      records.value = response.data.records
      pagination.value.total = response.data.total
    } else {
      recordsError.value = response.error || '加载失败'
    }
  } catch (e) {
    recordsError.value = '网络错误，请稍后重试'
    console.error('Failed to load records:', e)
  } finally {
    recordsLoading.value = false
  }
}

async function createWeighingRecord() {
  if (!canSubmit.value) {
    alert('请填写完整的过磅信息')
    return
  }
  
  saving.value = true
  
  try {
    const priceConfig = priceConfigs.value.find(p => p.categoryId === weighingForm.value.categoryId)
    const unitPrice = priceConfig?.basePrice || 0
    const priceConfigId = priceConfig?.id
    
    const response = await $fetch('/api/weighing-records', {
      method: 'POST',
      body: {
        ...weighingForm.value,
        priceConfigId,
        unitPrice
      }
    })
    
    if (response.success) {
      showSuccessToast('过磅记录创建成功')
      resetForm()
      await loadRecords()
    } else {
      alert(response.error || '创建失败')
    }
  } catch (e) {
    console.error('Failed to create weighing record:', e)
    alert('创建失败，请稍后重试')
  } finally {
    saving.value = false
  }
}

async function createSettlement() {
  if (!selectedRecord.value) return
  if (!settlementForm.value.customerName) {
    alert('请输入客户姓名')
    return
  }
  
  savingSettlement.value = true
  
  try {
    const response = await $fetch('/api/settlements', {
      method: 'POST',
      body: {
        recordId: selectedRecord.value.id,
        ...settlementForm.value
      }
    })
    
    if (response.success) {
      showSuccessToast('结算单生成成功')
      previewPrint()
      await loadRecords()
      closeSettlement()
    } else {
      alert(response.error || '生成失败')
    }
  } catch (e) {
    console.error('Failed to create settlement:', e)
    alert('生成失败，请稍后重试')
  } finally {
    savingSettlement.value = false
  }
}

function previewPrint() {
  if (selectedRecord.value) {
    printData.value = {
      settlementNo: '',
      recordNo: selectedRecord.value.recordNo,
      weighingTime: formatDateTime(selectedRecord.value.weighingTime),
      customerName: settlementForm.value.customerName,
      customerPhone: settlementForm.value.customerPhone,
      paymentMethod: settlementForm.value.paymentMethod,
      categoryName: selectedRecord.value.category?.name || '',
      tareWeight: selectedRecord.value.tareWeight,
      grossWeight: selectedRecord.value.grossWeight,
      netWeight: selectedRecord.value.netWeight,
      unitPrice: selectedRecord.value.unitPrice,
      totalAmount: selectedRecord.value.totalAmount,
      rebateAmount: selectedRecord.value.rebateAmount,
      finalAmount: selectedRecord.value.finalAmount
    }
    showPrintModal.value = true
  }
}

function closePrintModal() {
  showPrintModal.value = false
}

function printDocument() {
  window.print()
}

function prevPage() {
  if (pagination.value.page > 1) {
    pagination.value.page--
    loadRecords()
  }
}

function nextPage() {
  const totalPages = Math.ceil(pagination.value.total / pagination.value.pageSize)
  if (pagination.value.page < totalPages) {
    pagination.value.page++
    loadRecords()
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
  await loadRecords()
})

onUnmounted(() => {
  stopSimulation()
})
</script>

<style scoped>
.weighing-layout {
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 24px;
}

.page-header {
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

.weight-display-section {
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--border-color);
}

.weight-controls {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  flex-wrap: wrap;
}

.form-row {
  display: flex;
  gap: 16px;
}

.form-half {
  flex: 1;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
}

.settlement-card {
  margin-top: 24px;
}

.settlement-card .card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.record-info {
  padding: 16px;
  background: var(--bg-color);
  border-radius: var(--radius-md);
  margin-bottom: 16px;
}

.info-row {
  display: flex;
  margin-bottom: 8px;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-label {
  color: var(--text-secondary);
  width: 100px;
  flex-shrink: 0;
}

.info-value {
  flex: 1;
  font-weight: 500;
}

.info-value.highlight {
  color: var(--error-color);
  font-size: 18px;
  font-weight: 700;
}

.filter-row {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.records-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 600px;
  overflow-y: auto;
}

.record-item {
  padding: 16px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.2s ease;
}

.record-item:hover {
  border-color: var(--primary-color);
  box-shadow: var(--shadow-sm);
}

.record-item.active {
  border-color: var(--primary-color);
  background: #e6f7ff;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.record-no {
  font-weight: 600;
  color: var(--text-primary);
}

.record-body {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.record-info {
  display: flex;
  gap: 16px;
  padding: 0;
  background: none;
  margin-bottom: 0;
}

.info-item {
  font-size: 14px;
  color: var(--text-secondary);
}

.record-amount {
  font-size: 16px;
  font-weight: 700;
  color: var(--error-color);
}

.record-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 8px;
  border-top: 1px dashed var(--border-color);
}

.record-time {
  font-size: 12px;
  color: var(--text-tertiary);
}

.record-actions {
  display: flex;
  gap: 8px;
}

.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
  margin-top: 16px;
  border-top: 1px solid var(--border-color);
}

.pagination-info {
  font-size: 14px;
  color: var(--text-secondary);
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-info {
  font-size: 14px;
  color: var(--text-secondary);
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

@media (max-width: 1200px) {
  .weighing-layout {
    grid-template-columns: 1fr;
  }
}

@media print {
  .modal-overlay {
    position: static;
    background: none;
  }
  
  .modal-content {
    max-width: none;
    border: none;
    box-shadow: none;
  }
  
  .modal-header,
  .modal-footer {
    display: none;
  }
}
</style>
