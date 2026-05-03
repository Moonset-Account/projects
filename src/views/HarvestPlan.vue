<template>
  <div class="harvest-plan">
    <div class="page-header">
      <h1>本周采摘计划</h1>
      <div class="batch-info" v-if="currentBatch">
        <span class="week-number">第 {{ currentBatch.weekNumber }} 周</span>
        <span class="dates">{{ formatDate(currentBatch.startDate) }} - {{ formatDate(currentBatch.endDate) }}</span>
        <span class="status" :class="currentBatch.status">{{ getStatusText(currentBatch.status) }}</span>
      </div>
    </div>

    <div v-if="loading" class="content-section">
      <Loading text="正在加载数据..." />
    </div>

    <div v-else-if="error" class="content-section">
      <Error 
        title="加载失败" 
        :message="error"
      >
        <template #action>
          <button class="btn btn-primary" @click="loadData">重新加载</button>
        </template>
      </Error>
    </div>

    <div v-else class="content">
      <div class="stats-cards">
        <div class="stat-card">
          <div class="stat-icon crops-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/>
            </svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ crops.length }}</div>
            <div class="stat-label">可采摘作物</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon boxes-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 7l5 3-5 3-5-3 5-3z" fill="currentColor"/>
            </svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ currentBatch?.totalBoxes || 0 }}</div>
            <div class="stat-label">总装箱数</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon packed-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="currentColor"/>
            </svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ currentBatch?.packedBoxes || 0 }}</div>
            <div class="stat-label">已装箱</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon alert-icon" :class="{ 'has-alerts': outOfStockAlerts.length > 0 }">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" fill="currentColor"/>
            </svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ outOfStockAlerts.length }}</div>
            <div class="stat-label">缺货提醒</div>
          </div>
        </div>
      </div>

      <div class="main-grid">
        <div class="left-section">
          <div class="section-title">
            <h2>作物成熟度</h2>
          </div>

          <div v-if="crops.length === 0" class="content-section">
            <Empty 
              title="暂无作物数据" 
              description="还没有添加任何作物信息"
            />
          </div>

          <div v-else class="crops-list">
            <div 
              v-for="crop in crops" 
              :key="crop.id" 
              class="crop-card"
              :class="`maturity-${crop.maturity}`"
            >
              <div class="crop-header">
                <div class="crop-name">
                  <span class="name">{{ crop.name }}</span>
                  <span class="variety">{{ crop.variety }}</span>
                </div>
                <div class="maturity-badge" :class="crop.maturity">
                  {{ getMaturityText(crop.maturity) }}
                </div>
              </div>
              <div class="crop-details">
                <div class="yield-info">
                  <span class="label">预估产量</span>
                  <span class="value">{{ crop.estimatedYield }} {{ crop.unit }}</span>
                </div>
                <div class="yield-info">
                  <span class="label">实际产量</span>
                  <span class="value" :class="{ 'zero': !crop.actualYield }">
                    {{ crop.actualYield || 0 }} {{ crop.unit }}
                  </span>
                </div>
                <div class="progress-bar">
                  <div 
                    class="progress-fill" 
                    :style="{ width: `${Math.min(100, (crop.actualYield || 0) / crop.estimatedYield * 100)}%` }"
                  ></div>
                </div>
              </div>
              <div v-if="crop.notes" class="crop-notes">
                <small>{{ crop.notes }}</small>
              </div>
            </div>
          </div>
        </div>

        <div class="right-section">
          <div class="section-title">
            <h2>箱型模板</h2>
          </div>

          <div v-if="boxTemplates.length === 0" class="content-section">
            <Empty 
              title="暂无箱型模板" 
              description="还没有添加任何蔬菜箱模板"
            />
          </div>

          <div v-else class="templates-list">
            <div 
              v-for="template in boxTemplates" 
              :key="template.id" 
              class="template-card"
            >
              <div class="template-header">
                <div class="template-name">
                  <span class="name">{{ template.name }}</span>
                  <span class="size-badge" :class="template.size">
                    {{ getSizeText(template.size) }}
                  </span>
                </div>
                <div class="template-price">
                  ¥{{ template.price }}
                </div>
              </div>
              <p class="template-description">{{ template.description }}</p>
              <div class="template-items">
                <h4>包含蔬菜：</h4>
                <ul>
                  <li v-for="(item, index) in template.defaultItems" :key="index">
                    <span class="item-name">{{ item.cropName }}</span>
                    <span class="item-quantity">{{ item.quantity }} {{ item.unit }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div class="section-title" style="margin-top: 32px;">
            <h2>替换规则</h2>
          </div>

          <div v-if="replacementRules.length === 0" class="content-section">
            <Empty 
              title="暂无替换规则" 
              description="还没有设置任何蔬菜替换规则"
            />
          </div>

          <div v-else class="rules-list">
            <div 
              v-for="rule in replacementRules" 
              :key="rule.id" 
              class="rule-card"
            >
              <div class="rule-flow">
                <div class="crop-item from">
                  <span class="label">原蔬菜</span>
                  <span class="name">{{ getCropName(rule.fromCropId) }}</span>
                </div>
                <div class="arrow">→</div>
                <div class="crop-item to">
                  <span class="label">替换为</span>
                  <span class="name">{{ getCropName(rule.toCropId) }}</span>
                </div>
              </div>
              <div class="rule-details">
                <span class="priority">优先级: {{ rule.priority }}</span>
                <p class="reason">{{ rule.reason }}</p>
                <small class="effective">
                  有效期: {{ formatDate(rule.effectiveFrom) }} - {{ rule.effectiveTo ? formatDate(rule.effectiveTo) : '长期有效' }}
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="alerts-section" v-if="outOfStockAlerts.length > 0">
        <div class="section-title">
          <h2>缺货提醒</h2>
        </div>
        <div class="alerts-list">
          <div 
            v-for="alert in outOfStockAlerts" 
            :key="alert.id" 
            class="alert-card"
            :class="alert.status"
          >
            <div class="alert-icon">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" fill="currentColor"/>
              </svg>
            </div>
            <div class="alert-content">
              <div class="alert-header">
                <span class="crop-name">{{ alert.cropName }}</span>
                <span class="alert-status" :class="alert.status">
                  {{ alert.status === 'active' ? '待处理' : '已解决' }}
                </span>
              </div>
              <div class="alert-details">
                <span>需要: {{ alert.requiredQuantity }} {{ alert.unit }}</span>
                <span>可用: {{ alert.availableQuantity }} {{ alert.unit }}</span>
                <span class="deficit">缺口: {{ alert.requiredQuantity - alert.availableQuantity }} {{ alert.unit }}</span>
              </div>
              <small class="alert-time">
                创建时间: {{ formatDateTime(alert.createdAt) }}
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { db } from '../db';
import type { Crop, BoxTemplate, ReplacementRule, HarvestBatch, OutOfStockAlert } from '../types';
import Loading from '../components/Loading.vue';
import Empty from '../components/Empty.vue';
import Error from '../components/Error.vue';

const loading = ref(true);
const error = ref<string | null>(null);
const crops = ref<Crop[]>([]);
const boxTemplates = ref<BoxTemplate[]>([]);
const replacementRules = ref<ReplacementRule[]>([]);
const currentBatch = ref<HarvestBatch | null>(null);
const outOfStockAlerts = ref<OutOfStockAlert[]>([]);

const loadData = async () => {
  loading.value = true;
  error.value = null;
  
  try {
    const [cropsData, templatesData, rulesData, batchesData, alertsData] = await Promise.all([
      db.crops.orderBy('name').toArray(),
      db.boxTemplates.orderBy('name').toArray(),
      db.replacementRules.orderBy('priority').toArray(),
      db.harvestBatches.orderBy('weekNumber').reverse().toArray(),
      db.outOfStockAlerts.where('status').equals('active').toArray(),
    ]);

    crops.value = cropsData;
    boxTemplates.value = templatesData;
    replacementRules.value = rulesData;
    currentBatch.value = batchesData[0] || null;
    outOfStockAlerts.value = alertsData;
  } catch (e) {
    error.value = e instanceof Error ? e.message : '未知错误';
  } finally {
    loading.value = false;
  }
};

const getMaturityText = (maturity: string): string => {
  const map: Record<string, string> = {
    unripe: '未成熟',
    ripening: '成熟中',
    ready: '可采摘',
    overripe: '过熟',
  };
  return map[maturity] || maturity;
};

const getStatusText = (status: string): string => {
  const map: Record<string, string> = {
    planning: '计划中',
    harvesting: '采摘中',
    packing: '装箱中',
    completed: '已完成',
  };
  return map[status] || status;
};

const getSizeText = (size: string): string => {
  const map: Record<string, string> = {
    small: '小箱',
    medium: '中箱',
    large: '大箱',
    custom: '定制',
  };
  return map[size] || size;
};

const getCropName = (cropId: number): string => {
  const crop = crops.value.find(c => c.id === cropId);
  return crop?.name || `未知作物 (${cropId})`;
};

const formatDate = (date: Date): string => {
  const d = new Date(date);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
};

const formatDateTime = (date: Date): string => {
  const d = new Date(date);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.harvest-plan {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4f5e9 100%);
  padding: 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 20px 24px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.page-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #2d3748;
}

.batch-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.week-number {
  font-weight: 600;
  color: #4CAF50;
}

.dates {
  color: #718096;
  font-size: 14px;
}

.status {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.status.planning { background: #e3f2fd; color: #1976d2; }
.status.harvesting { background: #fff3e0; color: #f57c00; }
.status.packing { background: #f3e5f5; color: #7b1fa2; }
.status.completed { background: #e8f5e9; color: #388e3c; }

.content-section {
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-icon svg {
  width: 24px;
  height: 24px;
}

.crops-icon { background: linear-gradient(135deg, #4CAF50, #66BB6A); }
.boxes-icon { background: linear-gradient(135deg, #2196F3, #42A5F5); }
.packed-icon { background: linear-gradient(135deg, #9C27B0, #BA68C8); }
.alert-icon { background: linear-gradient(135deg, #FF9800, #FFB74D); }
.alert-icon.has-alerts { background: linear-gradient(135deg, #f44336, #ef5350); }

.stat-content {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #2d3748;
}

.stat-label {
  font-size: 13px;
  color: #718096;
  margin-top: 2px;
}

.main-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 24px;
}

.left-section, .right-section {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.section-title {
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.section-title h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #2d3748;
}

.crops-list, .templates-list, .rules-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.crop-card {
  padding: 16px;
  border-radius: 12px;
  border-left: 4px solid #e0e0e0;
  background: #fafafa;
  transition: all 0.2s;
}

.crop-card:hover {
  background: #f5f5f5;
}

.crop-card.maturity-ready {
  border-left-color: #4CAF50;
  background: rgba(76, 175, 80, 0.05);
}

.crop-card.maturity-ripening {
  border-left-color: #FF9800;
  background: rgba(255, 152, 0, 0.05);
}

.crop-card.maturity-unripe {
  border-left-color: #9E9E9E;
}

.crop-card.maturity-overripe {
  border-left-color: #f44336;
  background: rgba(244, 67, 54, 0.05);
}

.crop-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.crop-name {
  display: flex;
  flex-direction: column;
}

.crop-name .name {
  font-size: 16px;
  font-weight: 600;
  color: #2d3748;
}

.crop-name .variety {
  font-size: 12px;
  color: #718096;
}

.maturity-badge {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.maturity-badge.unripe { background: #f5f5f5; color: #757575; }
.maturity-badge.ripening { background: #fff3e0; color: #f57c00; }
.maturity-badge.ready { background: #e8f5e9; color: #388e3c; }
.maturity-badge.overripe { background: #ffebee; color: #d32f2f; }

.crop-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.yield-info {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}

.yield-info .label {
  color: #718096;
}

.yield-info .value {
  font-weight: 500;
  color: #2d3748;
}

.yield-info .value.zero {
  color: #9e9e9e;
}

.progress-bar {
  height: 6px;
  background: #e0e0e0;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #4CAF50, #66BB6A);
  border-radius: 3px;
  transition: width 0.3s;
}

.crop-notes {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px dashed #e0e0e0;
}

.crop-notes small {
  color: #9e9e9e;
}

.template-card {
  padding: 16px;
  border-radius: 12px;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4f5e9 100%);
  border: 1px solid #e0e0e0;
}

.template-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.template-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.template-name .name {
  font-size: 16px;
  font-weight: 600;
  color: #2d3748;
}

.size-badge {
  padding: 2px 8px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 500;
}

.size-badge.small { background: #e3f2fd; color: #1976d2; }
.size-badge.medium { background: #fff3e0; color: #f57c00; }
.size-badge.large { background: #f3e5f5; color: #7b1fa2; }
.size-badge.custom { background: #f5f5f5; color: #757575; }

.template-price {
  font-size: 20px;
  font-weight: 700;
  color: #4CAF50;
}

.template-description {
  margin: 0 0 12px 0;
  font-size: 13px;
  color: #718096;
}

.template-items h4 {
  margin: 0 0 8px 0;
  font-size: 13px;
  font-weight: 500;
  color: #4a5568;
}

.template-items ul {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.template-items li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 10px;
  background: white;
  border-radius: 8px;
  font-size: 12px;
  gap: 8px;
}

.template-items .item-name {
  font-weight: 500;
  color: #2d3748;
}

.template-items .item-quantity {
  color: #718096;
}

.rule-card {
  padding: 16px;
  border-radius: 12px;
  background: #fafafa;
  border: 1px dashed #e0e0e0;
}

.rule-flow {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.crop-item {
  display: flex;
  flex-direction: column;
  padding: 8px 12px;
  background: white;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
}

.crop-item .label {
  font-size: 11px;
  color: #718096;
  margin-bottom: 2px;
}

.crop-item .name {
  font-size: 14px;
  font-weight: 500;
  color: #2d3748;
}

.crop-item.from {
  border-color: #ffcdd2;
  background: #ffebee;
}

.crop-item.to {
  border-color: #c8e6c9;
  background: #e8f5e9;
}

.arrow {
  font-size: 20px;
  font-weight: 700;
  color: #9e9e9e;
}

.rule-details {
  padding-top: 12px;
  border-top: 1px dashed #e0e0e0;
}

.rule-details .priority {
  font-size: 12px;
  color: #718096;
  margin-bottom: 4px;
}

.rule-details .reason {
  margin: 0 0 8px 0;
  font-size: 13px;
  color: #4a5568;
}

.rule-details .effective {
  font-size: 11px;
  color: #9e9e9e;
}

.alerts-section {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.alerts-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.alert-card {
  display: flex;
  gap: 16px;
  padding: 16px;
  border-radius: 12px;
  background: #fff8e1;
  border-left: 4px solid #ff9800;
}

.alert-card.resolved {
  background: #e8f5e9;
  border-left-color: #4CAF50;
}

.alert-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: rgba(255, 152, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #ff9800;
}

.alert-card.resolved .alert-icon {
  background: rgba(76, 175, 80, 0.1);
  color: #4CAF50;
}

.alert-icon svg {
  width: 20px;
  height: 20px;
}

.alert-content {
  flex: 1;
}

.alert-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.alert-header .crop-name {
  font-size: 15px;
  font-weight: 600;
  color: #2d3748;
}

.alert-status {
  padding: 2px 8px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 500;
}

.alert-status.active { background: #ffebee; color: #d32f2f; }
.alert-status.resolved { background: #e8f5e9; color: #388e3c; }

.alert-details {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #718096;
}

.alert-details .deficit {
  color: #f44336;
  font-weight: 500;
}

.alert-time {
  display: block;
  margin-top: 6px;
  font-size: 11px;
  color: #9e9e9e;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-primary {
  background: linear-gradient(135deg, #4CAF50, #66BB6A);
  color: white;
}

.btn-primary:hover {
  background: linear-gradient(135deg, #43A047, #5CB85C);
}

@media (max-width: 1024px) {
  .main-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .harvest-plan {
    padding: 16px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .batch-info {
    flex-wrap: wrap;
  }

  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }

  .stat-value {
    font-size: 24px;
  }
}
</style>
