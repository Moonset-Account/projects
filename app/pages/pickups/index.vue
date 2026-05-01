<template>
  <div class="pickups-page">
    <div class="page-header">
      <div class="header-info">
        <h1 class="page-title">领料清单扫码申请</h1>
        <p class="page-subtitle">通过扫码快速录入物料，支持 BOM 关联和数量校验</p>
      </div>
      <div class="header-actions">
        <button 
          class="btn-secondary"
          @click="showList = !showList"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <line x1="3" y1="9" x2="21" y2="9" />
            <line x1="9" y1="21" x2="9" y2="9" />
          </svg>
          {{ showList ? '新建申请' : '历史记录' }}
        </button>
      </div>
    </div>

    <div v-if="showList" class="list-view">
      <div class="filter-bar">
        <div class="filter-row">
          <div class="filter-item">
            <label class="filter-label">状态</label>
            <select v-model="filterStatus" class="filter-select">
              <option value="">全部状态</option>
              <option v-for="(config, key) in statusOptions" :key="key" :value="key">
                {{ config.label }}
              </option>
            </select>
          </div>
          <div class="filter-item">
            <label class="filter-label">类型</label>
            <select v-model="filterType" class="filter-select">
              <option value="">全部类型</option>
              <option v-for="(config, key) in typeOptions" :key="key" :value="key">
                {{ config.label }}
              </option>
            </select>
          </div>
          <div class="filter-item">
            <label class="filter-label">开始日期</label>
            <input v-model="filterStartDate" type="date" class="filter-input" />
          </div>
          <div class="filter-item">
            <label class="filter-label">结束日期</label>
            <input v-model="filterEndDate" type="date" class="filter-input" />
          </div>
          <div class="filter-actions">
            <button class="btn-filter" @click="applyFilters">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              筛选
            </button>
            <button class="btn-filter-secondary" @click="resetFilters">
              重置
            </button>
          </div>
        </div>
        <div class="search-row">
          <div class="search-input-wrapper">
            <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
            <input 
              v-model="searchQuery" 
              type="text" 
              class="search-input"
              placeholder="搜索领料单号、员工姓名、备注..."
              @keyup.enter="applyFilters"
            />
          </div>
        </div>
      </div>

      <DataTable
        :items="orders"
        :columns="orderColumns"
        :loading="listLoading"
        :pagination="true"
        :total="pagination.total"
        v-model:page="pagination.page"
        :page-size="pagination.pageSize"
        @update:page="onPageChange"
        @row-click="viewOrder"
      >
        <template #actions="{ item }">
          <button 
            v-if="item.status === 'DRAFT'"
            class="table-action-btn action-edit"
            @click="editOrder(item)"
          >
            编辑
          </button>
          <button 
            v-if="item.status === 'DRAFT'"
            class="table-action-btn action-submit"
            @click="submitOrder(item.id)"
          >
            提交
          </button>
          <button 
            v-if="item.status === 'PENDING_APPROVAL'"
            class="table-action-btn action-approve"
            @click="approveOrder(item.id)"
          >
            批准
          </button>
          <button 
            v-if="item.status === 'PENDING_APPROVAL'"
            class="table-action-btn action-reject"
            @click="rejectOrder(item.id)"
          >
            拒绝
          </button>
          <button 
            v-if="item.status === 'APPROVED'"
            class="table-action-btn action-start"
            @click="startOrder(item.id)"
          >
            开始
          </button>
          <button 
            v-if="item.status === 'IN_PROGRESS'"
            class="table-action-btn action-complete"
            @click="completeOrder(item.id)"
          >
            完成
          </button>
          <button 
            class="table-action-btn action-view"
            @click="viewOrder(item)"
          >
            详情
          </button>
        </template>
      </DataTable>
    </div>

    <div v-else class="form-view">
      <div class="form-layout">
        <div class="form-left">
          <BarcodeScanner
            ref="scannerRef"
            @scan="onScan"
            @add="onAddMaterial"
          />
          
          <div class="bom-section">
            <div class="section-header">
              <h3 class="section-title">关联 BOM</h3>
              <button 
                v-if="selectedBOM"
                class="btn-clear"
                @click="clearBOM"
              >
                清除
              </button>
            </div>
            <div class="bom-selector">
              <select 
                v-model="selectedBOMId" 
                class="bom-select"
                @change="onBOMSelect"
              >
                <option value="">选择 BOM（可选）</option>
                <option v-for="bom in boms" :key="bom.id" :value="bom.id">
                  {{ bom.bomCode }} - {{ bom.productName }}
                </option>
              </select>
              <div v-if="selectedBOM" class="bom-details">
                <div class="bom-info">
                  <span class="bom-label">产品名称</span>
                  <span class="bom-value">{{ selectedBOM.productName }}</span>
                </div>
                <div class="bom-info">
                  <span class="bom-label">物料数量</span>
                  <span class="bom-value">{{ selectedBOM.items?.length || 0 }} 种</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="form-right">
          <div class="form-section">
            <div class="section-header">
              <h3 class="section-title">领料单详情</h3>
              <span v-if="orderNo" class="order-no">单号: {{ orderNo }}</span>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">领用人 <span class="required">*</span></label>
                <select v-model="selectedEmployeeId" class="form-select" required>
                  <option value="">请选择领用人</option>
                  <optgroup v-for="group in employeeGroups" :key="group.department" :label="group.department">
                    <option v-for="emp in group.employees" :key="emp.id" :value="emp.id">
                      {{ emp.employeeId }} - {{ emp.name }}
                    </option>
                  </optgroup>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">领料类型</label>
                <select v-model="pickupType" class="form-select">
                  <option v-for="(config, key) in typeOptions" :key="key" :value="key">
                    {{ config.label }}
                  </option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">备注</label>
              <textarea 
                v-model="pickupRemark" 
                class="form-textarea"
                placeholder="输入备注信息..."
                rows="2"
              />
            </div>
          </div>

          <div class="items-section">
            <div class="section-header">
              <h3 class="section-title">领料物料</h3>
              <span class="items-count">{{ pickupItems.length }} 项</span>
            </div>

            <div v-if="pickupItems.length === 0" class="empty-items">
              <AppEmpty 
                title="暂无物料" 
                description="请扫描条码或手动添加物料"
              />
            </div>

            <div v-else class="items-table">
              <table class="items-data-table">
                <thead>
                  <tr>
                    <th class="th-material">物料信息</th>
                    <th class="th-quantity">申请数量</th>
                    <th class="th-unit">单位</th>
                    <th class="th-stock">库存</th>
                    <th class="th-actions">操作</th>
                  </tr>
                </thead>
                <tbody>
                  <tr 
                    v-for="(item, index) in pickupItems" 
                    :key="item.materialId"
                    :class="{ 'row-warning': item.requestedQty > item.material.stock }"
                  >
                    <td class="td-material">
                      <div class="material-info">
                        <span class="material-name">{{ item.material.name }}</span>
                        <span class="material-code">{{ item.material.materialCode }} | {{ item.material.barcode }}</span>
                      </div>
                    </td>
                    <td class="td-quantity">
                      <div class="quantity-input-wrapper">
                        <button 
                          class="qty-btn"
                          @click="decrementQty(index)"
                        >
                          -
                        </button>
                        <input 
                          v-model.number="item.requestedQty"
                          type="number"
                          min="1"
                          class="qty-input"
                          @change="validateQuantity(index)"
                        />
                        <button 
                          class="qty-btn"
                          @click="incrementQty(index)"
                        >
                          +
                        </button>
                      </div>
                      <div v-if="item.requestedQty > item.material.stock" class="stock-warning">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                          <line x1="12" y1="9" x2="12" y2="13" />
                          <line x1="12" y1="17" x2="12.01" y2="17" />
                        </svg>
                        库存不足
                      </div>
                    </td>
                    <td class="td-unit">
                      {{ item.unit }}
                    </td>
                    <td class="td-stock">
                      <span :class="{ 'stock-low': item.material.stock < item.material.minStock }">
                        {{ item.material.stock }}
                      </span>
                    </td>
                    <td class="td-actions">
                      <button 
                        class="remove-btn"
                        @click="removeItem(index)"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="summary-row">
              <div class="summary-item">
                <span class="summary-label">物料种类</span>
                <span class="summary-value">{{ pickupItems.length }} 种</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">总数量</span>
                <span class="summary-value">{{ totalQuantity }} {{ pickupItems[0]?.unit || '' }}</span>
              </div>
              <div class="summary-item error" v-if="hasQuantityError">
                <span class="summary-label">库存警告</span>
                <span class="summary-value">{{ quantityErrorCount }} 项物料库存不足</span>
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button class="btn-cancel" @click="resetForm">
              重置
            </button>
            <button 
              class="btn-save"
              :disabled="!canSave"
              @click="saveDraft"
            >
              保存草稿
            </button>
            <button 
              class="btn-submit"
              :disabled="!canSubmit"
              @click="submitNewOrder"
            >
              提交申请
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showOrderDetail" class="modal-overlay" @click.self="closeOrderDetail">
      <div class="modal-content large">
        <div class="modal-header">
          <h2 class="modal-title">领料单详情</h2>
          <button class="modal-close" @click="closeOrderDetail">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div v-if="orderDetailLoading" class="modal-body">
          <AppLoading text="加载中..." />
        </div>
        <div v-else-if="orderDetail" class="modal-body">
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-label">领料单号</span>
              <span class="detail-value">{{ orderDetail.orderNo }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">状态</span>
              <span class="detail-value">
                <StatusBadge :status="orderDetail.status" />
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">类型</span>
              <span class="detail-value">
                <StatusBadge :type="orderDetail.type" status-type="type" />
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-label">领用人</span>
              <span class="detail-value">{{ orderDetail.employee?.name }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">部门</span>
              <span class="detail-value">{{ orderDetail.employee?.department }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">申请时间</span>
              <span class="detail-value">{{ formatDateTime(orderDetail.createdAt) }}</span>
            </div>
            <div v-if="orderDetail.remark" class="detail-item full">
              <span class="detail-label">备注</span>
              <span class="detail-value">{{ orderDetail.remark }}</span>
            </div>
            <div v-if="orderDetail.exceptionNote" class="detail-item full">
              <span class="detail-label">异常备注</span>
              <span class="detail-value exception">{{ orderDetail.exceptionNote }}</span>
            </div>
          </div>

          <div class="detail-section">
            <h3 class="section-title">物料明细</h3>
            <table class="detail-table">
              <thead>
                <tr>
                  <th>物料编码</th>
                  <th>物料名称</th>
                  <th>申请数量</th>
                  <th>批准数量</th>
                  <th>实际发放</th>
                  <th>退回数量</th>
                  <th>单位</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in orderDetail.items" :key="item.id">
                  <td>{{ item.material?.materialCode }}</td>
                  <td>{{ item.material?.name }}</td>
                  <td>{{ item.requestedQty }}</td>
                  <td>{{ item.approvedQty ?? '-' }}</td>
                  <td>{{ item.actualIssuedQty ?? '-' }}</td>
                  <td>{{ item.returnedQty }}</td>
                  <td>{{ item.unit }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-if="orderDetail.status === 'PENDING_APPROVAL'" class="detail-actions">
            <button class="btn-approve" @click="approveOrder(orderDetail.id)">
              批准
            </button>
            <button class="btn-reject" @click="showRejectModal = true">
              拒绝
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showRejectModal" class="modal-overlay" @click.self="showRejectModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h2 class="modal-title">拒绝领料单</h2>
          <button class="modal-close" @click="showRejectModal = false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label class="form-label">拒绝原因 <span class="required">*</span></label>
            <textarea 
              v-model="rejectReason"
              class="form-textarea"
              placeholder="请输入拒绝原因..."
              rows="3"
            />
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" @click="showRejectModal = false">
            取消
          </button>
          <button 
            class="btn-reject"
            :disabled="!rejectReason.trim()"
            @click="confirmReject"
          >
            确认拒绝
          </button>
        </div>
      </div>
    </div>

    <div v-if="toast.show" class="toast" :class="toast.type">
      <div class="toast-icon">
        <svg v-if="toast.type === 'success'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M8 12l3 3 5-5" />
        </svg>
        <svg v-else-if="toast.type === 'error'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M15 9l-6 6M9 9l6 6" />
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4M12 8h.01" />
        </svg>
      </div>
      <div class="toast-content">
        <span class="toast-message">{{ toast.message }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Material, Employee, BOM, PickupOrder, PickupStatus, PickupType } from '~/app/types'
import { PICKUP_STATUS_CONFIG, PICKUP_TYPE_CONFIG } from '~/app/types'
import dayjs from 'dayjs'

const materialsStore = useMaterials()
const employeesStore = useEmployees()
const bomStore = useBOM()
const pickupStore = usePickupOrders()

const showList = ref(false)
const listLoading = ref(false)

const scannerRef = ref<any>(null)

const filterStatus = ref('')
const filterType = ref('')
const filterStartDate = ref(dayjs().subtract(30, 'day').format('YYYY-MM-DD'))
const filterEndDate = ref(dayjs().format('YYYY-MM-DD'))
const searchQuery = ref('')

const orders = ref<PickupOrder[]>([])
const pagination = ref({
  page: 1,
  pageSize: 20,
  total: 0
})

const selectedEmployeeId = ref('')
const pickupType = ref<PickupType>('NORMAL')
const pickupRemark = ref('')
const selectedBOMId = ref('')
const selectedBOM = ref<BOM | null>(null)
const pickupItems = ref<any[]>([])
const orderNo = ref('')
const editingOrderId = ref<string | null>(null)

const employees = ref<Employee[]>([])
const boms = ref<BOM[]>([])
const materials = ref<Material[]>([])

const showOrderDetail = ref(false)
const orderDetail = ref<PickupOrder | null>(null)
const orderDetailLoading = ref(false)

const showRejectModal = ref(false)
const rejectReason = ref('')

const toast = ref({
  show: false,
  message: '',
  type: 'success' as 'success' | 'error' | 'info'
})

const statusOptions = computed(() => PICKUP_STATUS_CONFIG)
const typeOptions = computed(() => PICKUP_TYPE_CONFIG)

const employeeGroups = computed(() => {
  const groups: Record<string, Employee[]> = {}
  employees.value.forEach(emp => {
    if (!groups[emp.department]) {
      groups[emp.department] = []
    }
    groups[emp.department].push(emp)
  })
  return Object.entries(groups).map(([department, employees]) => ({
    department,
    employees
  }))
})

const totalQuantity = computed(() => {
  return pickupItems.value.reduce((sum, item) => sum + item.requestedQty, 0)
})

const hasQuantityError = computed(() => {
  return pickupItems.value.some(item => item.requestedQty > item.material.stock)
})

const quantityErrorCount = computed(() => {
  return pickupItems.value.filter(item => item.requestedQty > item.material.stock).length
})

const canSave = computed(() => {
  return selectedEmployeeId.value && pickupItems.value.length > 0
})

const canSubmit = computed(() => {
  return canSave.value && !hasQuantityError.value
})

const orderColumns = ref([
  {
    key: 'orderNo',
    title: '领料单号',
    width: '140px',
    sortable: true
  },
  {
    key: 'type',
    title: '类型',
    width: '100px',
    render: (item: any) => h(StatusBadge, { type: item.type, statusType: 'type' })
  },
  {
    key: 'status',
    title: '状态',
    width: '100px',
    render: (item: any) => h(StatusBadge, { status: item.status })
  },
  {
    key: 'employee',
    title: '领用人',
    width: '100px',
    formatter: (val: any, row: any) => row.employee?.name || '-'
  },
  {
    key: 'totalQuantity',
    title: '总数量',
    width: '80px',
    sortable: true
  },
  {
    key: 'createdAt',
    title: '创建时间',
    width: '160px',
    sortable: true,
    formatter: (val: string) => formatDateTime(val)
  }
])

const formatDateTime = (date: string | Date) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm:ss')
}

const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
  toast.value = { show: true, message, type }
  setTimeout(() => {
    toast.value.show = false
  }, 3000)
}

const fetchInitialData = async () => {
  try {
    await Promise.all([
      employeesStore.fetchEmployees({ isActive: true }),
      bomStore.fetchBOMs({ isActive: true })
    ])
    employees.value = employeesStore.employees.value
    boms.value = bomStore.boms.value
  } catch (e) {
    console.error('Failed to fetch initial data:', e)
  }
}

const applyFilters = async () => {
  listLoading.value = true
  pagination.value.page = 1
  
  const filters: any = {
    page: pagination.value.page,
    pageSize: pagination.value.pageSize,
    search: searchQuery.value,
    startDate: filterStartDate.value,
    endDate: filterEndDate.value
  }
  
  if (filterStatus.value) {
    filters.status = [filterStatus.value]
  }
  if (filterType.value) {
    filters.type = [filterType.value]
  }
  
  const result = await pickupStore.fetchOrders(filters)
  if (result.success && result.data) {
    orders.value = result.data.items
    pagination.value.total = result.data.total
  }
  listLoading.value = false
}

const resetFilters = () => {
  filterStatus.value = ''
  filterType.value = ''
  filterStartDate.value = dayjs().subtract(30, 'day').format('YYYY-MM-DD')
  filterEndDate.value = dayjs().format('YYYY-MM-DD')
  searchQuery.value = ''
  applyFilters()
}

const onPageChange = (page: number) => {
  pagination.value.page = page
  applyFilters()
}

const onScan = async (barcode: string) => {
  const result = await materialsStore.getMaterialByBarcode(barcode)
  if (result.success && result.data) {
    scannerRef.value?.setScannedMaterial(result.data)
  } else {
    scannerRef.value?.setScanError('物料未找到', `条码 ${barcode} 对应的物料不存在`)
  }
}

const onAddMaterial = (material: Material, quantity: number) => {
  const existingIndex = pickupItems.value.findIndex(item => item.materialId === material.id)
  
  if (existingIndex > -1) {
    pickupItems.value[existingIndex].requestedQty += quantity
    validateQuantity(existingIndex)
  } else {
    pickupItems.value.push({
      materialId: material.id,
      material,
      requestedQty: quantity,
      unit: material.unit
    })
  }
  
  showToast(`已添加 ${material.name}`, 'success')
}

const onBOMSelect = async () => {
  if (!selectedBOMId.value) {
    clearBOM()
    return
  }
  
  const result = await bomStore.getBOMById(selectedBOMId.value)
  if (result.success && result.data) {
    selectedBOM.value = result.data
    
    if (result.data.items) {
      for (const bomItem of result.data.items) {
        const existingIndex = pickupItems.value.findIndex(item => item.materialId === bomItem.materialId)
        
        if (existingIndex > -1) {
          pickupItems.value[existingIndex].requestedQty = Math.max(
            pickupItems.value[existingIndex].requestedQty,
            bomItem.quantity
          )
        } else if (bomItem.material) {
          pickupItems.value.push({
            materialId: bomItem.materialId,
            material: bomItem.material,
            requestedQty: bomItem.quantity,
            unit: bomItem.material.unit
          })
        }
      }
      
      showToast(`已加载 BOM 物料`, 'info')
    }
  }
}

const clearBOM = () => {
  selectedBOMId.value = ''
  selectedBOM.value = null
}

const incrementQty = (index: number) => {
  pickupItems.value[index].requestedQty++
  validateQuantity(index)
}

const decrementQty = (index: number) => {
  if (pickupItems.value[index].requestedQty > 1) {
    pickupItems.value[index].requestedQty--
    validateQuantity(index)
  }
}

const validateQuantity = (index: number) => {
  const item = pickupItems.value[index]
  if (item.requestedQty < 1) {
    item.requestedQty = 1
  }
}

const removeItem = (index: number) => {
  pickupItems.value.splice(index, 1)
}

const resetForm = () => {
  selectedEmployeeId.value = ''
  pickupType.value = 'NORMAL'
  pickupRemark.value = ''
  selectedBOMId.value = ''
  selectedBOM.value = null
  pickupItems.value = []
  orderNo.value = ''
  editingOrderId.value = null
}

const saveDraft = async () => {
  const data = {
    employeeId: selectedEmployeeId.value,
    type: pickupType.value,
    bomId: selectedBOMId.value || undefined,
    remark: pickupRemark.value || undefined,
    items: pickupItems.value.map(item => ({
      materialId: item.materialId,
      requestedQty: item.requestedQty,
      unit: item.unit
    }))
  }
  
  const result = await pickupStore.createOrder(data)
  if (result.success) {
    showToast('草稿保存成功', 'success')
    orderNo.value = result.data?.orderNo || ''
    editingOrderId.value = result.data?.id || null
  } else {
    showToast(result.error || '保存失败', 'error')
  }
}

const submitNewOrder = async () => {
  const data = {
    employeeId: selectedEmployeeId.value,
    type: pickupType.value,
    bomId: selectedBOMId.value || undefined,
    remark: pickupRemark.value || undefined,
    items: pickupItems.value.map(item => ({
      materialId: item.materialId,
      requestedQty: item.requestedQty,
      unit: item.unit
    }))
  }
  
  const createResult = await pickupStore.createOrder(data)
  if (!createResult.success || !createResult.data) {
    showToast(createResult.error || '创建失败', 'error')
    return
  }
  
  const submitResult = await pickupStore.updateOrderStatus(createResult.data.id, 'PENDING_APPROVAL')
  if (submitResult.success) {
    showToast('提交成功，等待审批', 'success')
    orderNo.value = createResult.data.orderNo
    editingOrderId.value = createResult.data.id
    resetForm()
  } else {
    showToast(submitResult.error || '提交失败', 'error')
  }
}

const submitOrder = async (id: string) => {
  const result = await pickupStore.updateOrderStatus(id, 'PENDING_APPROVAL')
  if (result.success) {
    showToast('提交成功', 'success')
    applyFilters()
  } else {
    showToast(result.error || '提交失败', 'error')
  }
}

const approveOrder = async (id: string) => {
  const result = await pickupStore.updateOrderStatus(id, 'APPROVED')
  if (result.success) {
    showToast('批准成功', 'success')
    closeOrderDetail()
    applyFilters()
  } else {
    showToast(result.error || '批准失败', 'error')
  }
}

const rejectOrder = async (id: string) => {
  showRejectModal.value = true
}

const confirmReject = async () => {
  if (!editingOrderId.value) return
  
  const result = await pickupStore.updateOrderStatus(editingOrderId.value, 'REJECTED', rejectReason.value)
  if (result.success) {
    showToast('已拒绝', 'success')
    showRejectModal.value = false
    closeOrderDetail()
    applyFilters()
  } else {
    showToast(result.error || '操作失败', 'error')
  }
}

const startOrder = async (id: string) => {
  const result = await pickupStore.updateOrderStatus(id, 'IN_PROGRESS')
  if (result.success) {
    showToast('已开始', 'success')
    applyFilters()
  } else {
    showToast(result.error || '操作失败', 'error')
  }
}

const completeOrder = async (id: string) => {
  const result = await pickupStore.updateOrderStatus(id, 'COMPLETED')
  if (result.success) {
    showToast('已完成', 'success')
    applyFilters()
  } else {
    showToast(result.error || '操作失败', 'error')
  }
}

const viewOrder = async (order: PickupOrder) => {
  showOrderDetail.value = true
  orderDetailLoading.value = true
  
  const result = await pickupStore.getOrderById(order.id)
  if (result.success && result.data) {
    orderDetail.value = result.data
    editingOrderId.value = result.data.id
  }
  
  orderDetailLoading.value = false
}

const editOrder = async (order: PickupOrder) => {
  const result = await pickupStore.getOrderById(order.id)
  if (result.success && result.data) {
    editingOrderId.value = result.data.id
    selectedEmployeeId.value = result.data.employeeId
    pickupType.value = result.data.type
    pickupRemark.value = result.data.remark || ''
    selectedBOMId.value = result.data.bomId || ''
    orderNo.value = result.data.orderNo
    
    pickupItems.value = result.data.items?.map(item => ({
      materialId: item.materialId,
      material: item.material,
      requestedQty: item.requestedQty,
      unit: item.unit
    })) || []
    
    if (result.data.bomId) {
      selectedBOMId.value = result.data.bomId
    }
    
    showList.value = false
  }
}

const closeOrderDetail = () => {
  showOrderDetail.value = false
  orderDetail.value = null
  editingOrderId.value = null
  rejectReason.value = ''
}

watch(showList, (val) => {
  if (val) {
    applyFilters()
  }
})

onMounted(() => {
  fetchInitialData()
})
</script>

<style scoped>
.pickups-page {
  max-width: 1600px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.5rem;
}

.header-info h1 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 0.25rem 0;
}

.header-info p {
  font-size: 0.875rem;
  color: #64748b;
  margin: 0;
}

.btn-secondary {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1rem;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  color: #475569;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-secondary:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}

.btn-secondary svg {
  width: 1rem;
  height: 1rem;
}

.list-view {
  background: #fff;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
  overflow: hidden;
}

.filter-bar {
  padding: 1rem 1.5rem;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 0.75rem;
  align-items: flex-end;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.filter-label {
  font-size: 0.75rem;
  font-weight: 500;
  color: #64748b;
}

.filter-select,
.filter-input {
  padding: 0.5rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: #fff;
  min-width: 120px;
}

.filter-select:focus,
.filter-input:focus {
  outline: none;
  border-color: #2563eb;
}

.filter-actions {
  display: flex;
  gap: 0.5rem;
  margin-left: auto;
}

.btn-filter {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.5rem 1rem;
  background: #2563eb;
  border: none;
  border-radius: 0.375rem;
  color: #fff;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
}

.btn-filter:hover {
  background: #1d4ed8;
}

.btn-filter svg {
  width: 1rem;
  height: 1rem;
}

.btn-filter-secondary {
  padding: 0.5rem 1rem;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  color: #64748b;
  font-size: 0.875rem;
  cursor: pointer;
}

.btn-filter-secondary:hover {
  background: #f8fafc;
}

.search-row {
  display: flex;
}

.search-input-wrapper {
  position: relative;
  flex: 1;
  max-width: 400px;
}

.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  width: 1rem;
  height: 1rem;
  color: #94a3b8;
}

.search-input {
  width: 100%;
  padding: 0.625rem 1rem 0.625rem 2.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background: #fff;
}

.search-input:focus {
  outline: none;
  border-color: #2563eb;
}

.table-action-btn {
  padding: 0.25rem 0.5rem;
  border: none;
  background: none;
  font-size: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  border-radius: 0.25rem;
  margin: 0 0.125rem;
}

.action-edit { color: #2563eb; }
.action-edit:hover { background: #eff6ff; }

.action-submit { color: #10b981; }
.action-submit:hover { background: #ecfdf5; }

.action-approve { color: #10b981; }
.action-approve:hover { background: #ecfdf5; }

.action-reject { color: #ef4444; }
.action-reject:hover { background: #fef2f2; }

.action-start { color: #8b5cf6; }
.action-start:hover { background: #f5f3ff; }

.action-complete { color: #059669; }
.action-complete:hover { background: #f0fdf4; }

.action-view { color: #64748b; }
.action-view:hover { background: #f1f5f9; }

.form-view {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-layout {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 1.5rem;
}

.form-left {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.bom-section {
  background: #fff;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
  padding: 1.5rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.section-title {
  font-size: 1rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.items-count {
  font-size: 0.875rem;
  color: #64748b;
}

.btn-clear {
  padding: 0.375rem 0.75rem;
  background: none;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  color: #64748b;
  font-size: 0.75rem;
  cursor: pointer;
}

.btn-clear:hover {
  background: #f8fafc;
}

.bom-selector {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.bom-select {
  width: 100%;
  padding: 0.625rem 0.875rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  background: #fff;
}

.bom-select:focus {
  outline: none;
  border-color: #2563eb;
}

.bom-details {
  display: flex;
  gap: 1.5rem;
  padding: 0.75rem 1rem;
  background: #f8fafc;
  border-radius: 0.375rem;
}

.bom-info {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.bom-label {
  font-size: 0.75rem;
  color: #64748b;
}

.bom-value {
  font-size: 0.875rem;
  font-weight: 500;
  color: #334155;
}

.form-right {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-section {
  background: #fff;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
  padding: 1.5rem;
}

.order-no {
  font-size: 0.875rem;
  font-family: monospace;
  color: #2563eb;
  background: #eff6ff;
  padding: 0.25rem 0.75rem;
  border-radius: 0.25rem;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.form-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #475569;
}

.required {
  color: #ef4444;
}

.form-select,
.form-input {
  padding: 0.625rem 0.875rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  background: #fff;
}

.form-select:focus,
.form-input:focus {
  outline: none;
  border-color: #2563eb;
}

.form-textarea {
  padding: 0.625rem 0.875rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  background: #fff;
  resize: vertical;
  font-family: inherit;
}

.form-textarea:focus {
  outline: none;
  border-color: #2563eb;
}

.items-section {
  background: #fff;
  border-radius: 0.75rem;
  border: 1px solid #e2e8f0;
  padding: 1.5rem;
}

.empty-items {
  padding: 1rem;
}

.items-table {
  overflow-x: auto;
}

.items-data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.items-data-table thead {
  background: #f8fafc;
}

.items-data-table th {
  padding: 0.75rem 1rem;
  text-align: left;
  font-weight: 600;
  color: #475569;
  border-bottom: 2px solid #e2e8f0;
}

.th-material { min-width: 200px; }
.th-quantity { width: 140px; }
.th-unit { width: 80px; }
.th-stock { width: 80px; }
.th-actions { width: 60px; }

.items-data-table td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e2e8f0;
  vertical-align: middle;
}

.row-warning {
  background: #fffbeb;
}

.material-info {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.material-name {
  font-weight: 500;
  color: #1e293b;
}

.material-code {
  font-size: 0.75rem;
  color: #64748b;
  font-family: monospace;
}

.quantity-input-wrapper {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.qty-btn {
  width: 1.75rem;
  height: 1.75rem;
  border: 1px solid #e2e8f0;
  background: #fff;
  border-radius: 0.375rem;
  font-size: 1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.qty-btn:hover {
  background: #f8fafc;
}

.qty-input {
  width: 60px;
  padding: 0.375rem 0.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  text-align: center;
}

.qty-input:focus {
  outline: none;
  border-color: #2563eb;
}

.stock-warning {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin-top: 0.25rem;
  font-size: 0.75rem;
  color: #d97706;
}

.stock-warning svg {
  width: 0.875rem;
  height: 0.875rem;
}

.stock-low {
  color: #dc2626;
  font-weight: 500;
}

.remove-btn {
  width: 1.75rem;
  height: 1.75rem;
  border: none;
  background: none;
  color: #94a3b8;
  cursor: pointer;
  border-radius: 0.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.remove-btn:hover {
  background: #fef2f2;
  color: #ef4444;
}

.remove-btn svg {
  width: 1rem;
  height: 1rem;
}

.summary-row {
  display: flex;
  gap: 2rem;
  padding: 1rem;
  margin-top: 1rem;
  background: #f8fafc;
  border-radius: 0.5rem;
}

.summary-item {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
}

.summary-item.error {
  color: #dc2626;
}

.summary-label {
  font-size: 0.875rem;
  color: #64748b;
}

.summary-value {
  font-size: 0.875rem;
  font-weight: 600;
  color: #1e293b;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1rem 0;
}

.btn-cancel {
  padding: 0.75rem 1.5rem;
  border: 1px solid #e2e8f0;
  background: #fff;
  border-radius: 0.5rem;
  color: #475569;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-cancel:hover {
  background: #f8fafc;
}

.btn-save {
  padding: 0.75rem 1.5rem;
  border: 1px solid #2563eb;
  background: #fff;
  border-radius: 0.5rem;
  color: #2563eb;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn-save:hover:not(:disabled) {
  background: #eff6ff;
}

.btn-save:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-submit {
  padding: 0.75rem 1.5rem;
  border: none;
  background: #2563eb;
  border-radius: 0.5rem;
  color: #fff;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease;
}

.btn-submit:hover:not(:disabled) {
  background: #1d4ed8;
}

.btn-submit:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #fff;
  border-radius: 0.75rem;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-content.large {
  max-width: 900px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.modal-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0;
}

.modal-close {
  width: 2rem;
  height: 2rem;
  border: none;
  background: none;
  cursor: pointer;
  border-radius: 0.375rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
}

.modal-close:hover {
  background: #f1f5f9;
  color: #334155;
}

.modal-body {
  padding: 1.5rem;
  overflow-y: auto;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding: 1rem 1.5rem;
  border-top: 1px solid #e2e8f0;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.detail-item.full {
  grid-column: 1 / -1;
}

.detail-label {
  font-size: 0.75rem;
  color: #64748b;
}

.detail-value {
  font-size: 0.875rem;
  font-weight: 500;
  color: #1e293b;
}

.detail-value.exception {
  color: #dc2626;
}

.detail-section {
  margin-top: 1.5rem;
}

.detail-section h3 {
  font-size: 0.875rem;
  font-weight: 600;
  color: #475569;
  margin: 0 0 0.75rem 0;
}

.detail-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.detail-table th {
  padding: 0.625rem 0.875rem;
  text-align: left;
  font-weight: 600;
  color: #475569;
  background: #f8fafc;
  border-bottom: 2px solid #e2e8f0;
}

.detail-table td {
  padding: 0.625rem 0.875rem;
  border-bottom: 1px solid #e2e8f0;
  color: #334155;
}

.detail-actions {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #e2e8f0;
}

.btn-approve {
  padding: 0.625rem 1.25rem;
  border: none;
  background: #10b981;
  border-radius: 0.375rem;
  color: #fff;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
}

.btn-approve:hover {
  background: #059669;
}

.btn-reject {
  padding: 0.625rem 1.25rem;
  border: none;
  background: #ef4444;
  border-radius: 0.375rem;
  color: #fff;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
}

.btn-reject:hover {
  background: #dc2626;
}

.btn-reject:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.toast {
  position: fixed;
  top: 1.5rem;
  right: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.875rem 1rem;
  border-radius: 0.5rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 2000;
  animation: slideIn 0.3s ease;
}

.toast.success {
  background: #ecfdf5;
  border: 1px solid #a7f3d0;
  color: #065f46;
}

.toast.error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
}

.toast.info {
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #1e40af;
}

.toast-icon {
  width: 1.25rem;
  height: 1.25rem;
  flex-shrink: 0;
}

.toast-icon svg {
  width: 100%;
  height: 100%;
}

.toast-message {
  font-size: 0.875rem;
  font-weight: 500;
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
