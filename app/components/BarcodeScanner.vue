<template>
  <div class="barcode-scanner">
    <div class="scanner-header">
      <h3 class="scanner-title">扫码录入</h3>
      <p class="scanner-hint">扫描物料条码或手动输入编码</p>
    </div>
    
    <div class="scanner-input-group">
      <div class="input-with-icon">
        <svg class="scan-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
        </svg>
        <input 
          ref="inputRef"
          v-model="barcodeInput"
          type="text"
          class="scanner-input"
          placeholder="扫描条码或输入物料编码..."
          @keydown.enter="handleScan"
          @input="onInput"
          autocomplete="off"
        />
      </div>
      <button class="scan-btn" @click="handleScan">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 21l-4.35-4.35M10 18a8 8 0 110-16 8 8 0 010 16z" />
        </svg>
        搜索
      </button>
    </div>
    
    <div v-if="recentScans.length > 0" class="recent-scans">
      <div class="recent-header">
        <span class="recent-title">最近扫描</span>
        <button class="clear-btn" @click="clearRecent">清空</button>
      </div>
      <div class="recent-list">
        <div 
          v-for="scan in recentScans.slice(0, 5)" 
          :key="scan.id"
          class="recent-item"
          @click="selectRecent(scan)"
        >
          <span class="recent-barcode">{{ scan.barcode }}</span>
          <span class="recent-name">{{ scan.name }}</span>
          <span class="recent-time">{{ scan.time }}</span>
        </div>
      </div>
    </div>
    
    <div v-if="scanning" class="scanning-status">
      <AppLoading text="正在识别物料..." />
    </div>
    
    <div v-else-if="scanError" class="scan-error">
      <AppError :title="scanError.title" :message="scanError.message">
        <button class="retry-btn" @click="clearError">重新扫描</button>
      </AppError>
    </div>
    
    <div v-else-if="scannedMaterial" class="scan-success">
      <div class="success-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M8 12l3 3 5-5" />
        </svg>
      </div>
      <div class="material-info">
        <h4 class="material-name">{{ scannedMaterial.name }}</h4>
        <div class="material-details">
          <div class="detail-item">
            <span class="detail-label">物料编码</span>
            <span class="detail-value">{{ scannedMaterial.materialCode }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">条码</span>
            <span class="detail-value">{{ scannedMaterial.barcode }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">库存</span>
            <span class="detail-value" :class="{ 'stock-low': scannedMaterial.stock < scannedMaterial.minStock }">
              {{ scannedMaterial.stock }} {{ scannedMaterial.unit }}
              <StatusBadge v-if="scannedMaterial.stock < scannedMaterial.minStock" :status="scannedMaterial.status" status-type="material" />
            </span>
          </div>
          <div class="detail-item">
            <span class="detail-label">分类</span>
            <span class="detail-value">{{ scannedMaterial.category }}</span>
          </div>
        </div>
      </div>
      <div class="scan-actions">
        <button class="cancel-btn" @click="clearScan">取消</button>
        <button class="confirm-btn" @click="confirmAdd">添加到领料单</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Material, MaterialStatus } from '~/app/types'

const props = defineProps<{
  scanning?: boolean
}>()

const emit = defineEmits<{
  'scan': [barcode: string]
  'add': [material: Material, quantity: number]
  'error': [error: { title: string; message: string }]
}>()

const inputRef = ref<HTMLInputElement | null>(null)
const barcodeInput = ref('')
const scannedMaterial = ref<Material | null>(null)
const scanError = ref<{ title: string; message: string } | null>(null)
const recentScans = ref<{ id: string; barcode: string; name: string; time: string }[]>([])

onMounted(() => {
  nextTick(() => {
    inputRef.value?.focus()
  })
})

const onInput = () => {
  if (scannedMaterial.value) {
    clearScan()
  }
}

const handleScan = async () => {
  const barcode = barcodeInput.value.trim()
  if (!barcode) {
    scanError.value = {
      title: '请输入条码',
      message: '请扫描或输入物料条码'
    }
    return
  }
  
  emit('scan', barcode)
}

const selectRecent = (scan: typeof recentScans.value[0]) => {
  barcodeInput.value = scan.barcode
  handleScan()
}

const clearRecent = () => {
  recentScans.value = []
}

const clearScan = () => {
  scannedMaterial.value = null
  barcodeInput.value = ''
  scanError.value = null
  nextTick(() => {
    inputRef.value?.focus()
  })
}

const clearError = () => {
  scanError.value = null
  nextTick(() => {
    inputRef.value?.focus()
  })
}

const confirmAdd = () => {
  if (scannedMaterial.value) {
    emit('add', scannedMaterial.value, 1)
    
    recentScans.value.unshift({
      id: Date.now().toString(),
      barcode: scannedMaterial.value.barcode,
      name: scannedMaterial.value.name,
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    })
    
    if (recentScans.value.length > 10) {
      recentScans.value = recentScans.value.slice(0, 10)
    }
    
    clearScan()
  }
}

const setScannedMaterial = (material: Material) => {
  scannedMaterial.value = material
  scanError.value = null
}

const setScanError = (title: string, message: string) => {
  scanError.value = { title, message }
  scannedMaterial.value = null
}

defineExpose({
  setScannedMaterial,
  setScanError,
  clearScan
})
</script>

<style scoped>
.barcode-scanner {
  background: #fff;
  border-radius: 0.75rem;
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
}

.scanner-header {
  margin-bottom: 1rem;
}

.scanner-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 0.25rem 0;
}

.scanner-hint {
  font-size: 0.875rem;
  color: #64748b;
  margin: 0;
}

.scanner-input-group {
  display: flex;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.input-with-icon {
  flex: 1;
  position: relative;
}

.scan-icon {
  position: absolute;
  left: 0.875rem;
  top: 50%;
  transform: translateY(-50%);
  width: 1.25rem;
  height: 1.25rem;
  color: #94a3b8;
}

.scanner-input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 3rem;
  border: 2px solid #e2e8f0;
  border-radius: 0.5rem;
  font-size: 1rem;
  transition: border-color 0.15s ease;
}

.scanner-input:focus {
  outline: none;
  border-color: #2563eb;
}

.scan-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  background: #2563eb;
  color: #fff;
  border: none;
  border-radius: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease;
}

.scan-btn:hover {
  background: #1d4ed8;
}

.scan-btn svg {
  width: 1rem;
  height: 1rem;
}

.recent-scans {
  margin-bottom: 1rem;
}

.recent-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.recent-title {
  font-size: 0.75rem;
  font-weight: 500;
  color: #64748b;
}

.clear-btn {
  font-size: 0.75rem;
  color: #94a3b8;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}

.clear-btn:hover {
  color: #64748b;
}

.recent-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.recent-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.15s ease;
}

.recent-item:hover {
  background: #f1f5f9;
  border-color: #cbd5e1;
}

.recent-barcode {
  font-family: monospace;
  color: #475569;
}

.recent-name {
  color: #64748b;
}

.recent-time {
  color: #94a3b8;
}

.scanning-status {
  padding: 1.5rem;
}

.scan-error {
  padding: 1rem;
}

.scan-success {
  background: #f0fdf4;
  border: 1px solid #bbf7d0;
  border-radius: 0.5rem;
  padding: 1rem;
  margin-top: 1rem;
}

.success-icon {
  width: 2.5rem;
  height: 2.5rem;
  color: #16a34a;
  margin: 0 auto 1rem;
}

.success-icon svg {
  width: 100%;
  height: 100%;
}

.material-name {
  font-size: 1rem;
  font-weight: 600;
  color: #14532d;
  margin: 0 0 1rem 0;
  text-align: center;
}

.material-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.detail-label {
  font-size: 0.75rem;
  color: #64748b;
}

.detail-value {
  font-size: 0.875rem;
  font-weight: 500;
  color: #166534;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.stock-low {
  color: #dc2626;
}

.scan-actions {
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
}

.cancel-btn {
  padding: 0.625rem 1.25rem;
  border: 1px solid #cbd5e1;
  background: #fff;
  color: #475569;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.15s ease;
}

.cancel-btn:hover {
  background: #f8fafc;
}

.confirm-btn {
  padding: 0.625rem 1.25rem;
  border: none;
  background: #16a34a;
  color: #fff;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s ease;
}

.confirm-btn:hover {
  background: #15803d;
}

.retry-btn {
  padding: 0.5rem 1rem;
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #dc2626;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  cursor: pointer;
}
</style>
