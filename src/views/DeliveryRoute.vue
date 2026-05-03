<template>
  <div class="delivery-route">
    <div class="page-header">
      <h1>会员配送路线</h1>
      <div class="filter-controls">
        <select v-model="selectedRouteId" class="select-control">
          <option :value="null">全部路线</option>
          <option v-for="route in routes" :key="route.id" :value="route.id">
            {{ route.name }}
          </option>
        </select>
        <select v-model="selectedStatus" class="select-control">
          <option value="all">全部状态</option>
          <option value="pending">待配送</option>
          <option value="out_for_delivery">配送中</option>
          <option value="delivered">已签收</option>
          <option value="failed">配送失败</option>
        </select>
      </div>
    </div>

    <div v-if="loading" class="content-section">
      <Loading text="正在加载配送数据..." />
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
          <div class="stat-icon pending-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/>
            </svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.pending }}</div>
            <div class="stat-label">待配送</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon delivering-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 7c0-1.1-.9-2-2-2h-3v2h3v2.65L13.52 14H10V9H6c-2.21 0-4 1.79-4 4v3h2c0 1.66 1.34 3 3 3s3-1.34 3-3h4.48L19 10.35V7zM7 17c-.55 0-1-.45-1-1h2c0 .55-.45 1-1 1z" fill="currentColor"/>
              <path d="M5 6h5v2H5zm14 7c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zm0 4c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z" fill="currentColor"/>
            </svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.out_for_delivery }}</div>
            <div class="stat-label">配送中</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon delivered-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="currentColor"/>
            </svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ stats.delivered }}</div>
            <div class="stat-label">已签收</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon satisfaction-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z" fill="currentColor"/>
            </svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ avgSatisfaction }}</div>
            <div class="stat-label">平均满意度</div>
          </div>
        </div>
      </div>

      <div v-if="routes.length === 0" class="content-section">
        <Empty 
          title="暂无配送路线" 
          description="还没有添加任何配送路线"
        />
      </div>

      <div v-else class="routes-container">
        <div 
          v-for="route in filteredRoutes" 
          :key="route.id" 
          class="route-section"
        >
          <div class="route-header" :style="{ borderLeftColor: route.color }">
            <div class="route-info">
              <h2 class="route-name">
                <span class="color-dot" :style="{ backgroundColor: route.color }"></span>
                {{ route.name }}
              </h2>
              <p class="route-description">{{ route.description }}</p>
              <div class="route-meta">
                <span class="driver" v-if="route.driverName">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" fill="currentColor"/>
                  </svg>
                  {{ route.driverName }}
                </span>
                <span class="time" v-if="route.estimatedDeliveryTime">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z" fill="currentColor"/>
                  </svg>
                  {{ route.estimatedDeliveryTime }}
                </span>
              </div>
            </div>
            <div class="route-stats">
              <div class="route-stat">
                <span class="count">{{ getRouteDeliveries(route.id!).length }}</span>
                <span class="label">配送单</span>
              </div>
              <div class="route-stat delivered">
                <span class="count">{{ getRouteDeliveredCount(route.id!) }}</span>
                <span class="label">已签收</span>
              </div>
            </div>
          </div>

          <div class="deliveries-list">
            <div 
              v-for="delivery in getRouteDeliveries(route.id!)" 
              :key="delivery.id" 
              class="delivery-card"
              :class="`status-${delivery.status}`"
            >
              <div class="delivery-header">
                <div class="member-info">
                  <h3 class="member-name">{{ getMemberName(delivery.memberId) }}</h3>
                  <p class="member-address">{{ getMemberAddress(delivery.memberId) }}</p>
                  <p class="member-phone">{{ getMemberPhone(delivery.memberId) }}</p>
                </div>
                <div class="status-badge" :class="delivery.status">
                  {{ getStatusText(delivery.status) }}
                </div>
              </div>

              <div class="delivery-details">
                <div class="box-info">
                  <span class="box-type">箱型: {{ getBoxTemplateName(delivery.boxTemplateId) }}</span>
                  <span class="items-count">共 {{ delivery.actualItems.length }} 种蔬菜</span>
                </div>

                <div class="items-list" v-if="delivery.actualItems.length > 0">
                  <div class="item" v-for="(item, index) in delivery.actualItems" :key="index">
                    <span class="item-name">{{ item.cropName }}</span>
                    <span class="item-quantity">{{ item.quantity }} {{ item.unit }}</span>
                  </div>
                </div>

                <div class="substitutions" v-if="delivery.substitutedItems.length > 0">
                  <h4>替换说明:</h4>
                  <div class="sub-item" v-for="(sub, index) in delivery.substitutedItems" :key="index">
                    <span class="original">{{ sub.originalCropName }}</span>
                    <span class="arrow">→</span>
                    <span class="replacement">{{ sub.substitutedCropName }}</span>
                    <span class="reason">({{ sub.reason }})</span>
                  </div>
                </div>
              </div>

              <div class="delivery-actions" v-if="delivery.status === 'out_for_delivery'">
                <button class="btn btn-primary" @click="showDeliveryModal(delivery)">
                  签收确认
                </button>
                <button class="btn btn-danger" @click="markFailed(delivery)">
                  配送失败
                </button>
              </div>

              <div class="feedback-section" v-if="delivery.feedback">
                <div class="feedback-header">
                  <h4>签收反馈</h4>
                  <div class="satisfaction-stars">
                    <span 
                      v-for="i in 5" 
                      :key="i" 
                      class="star"
                      :class="{ filled: i <= (delivery.feedback?.satisfaction || 0) }"
                    >★</span>
                    <span class="score">{{ delivery.feedback.satisfaction }}分</span>
                  </div>
                </div>
                <div class="feedback-tags" v-if="delivery.feedback.tags.length > 0">
                  <span v-for="(tag, index) in delivery.feedback.tags" :key="index" class="tag">
                    {{ tag }}
                  </span>
                </div>
                <p class="feedback-comments" v-if="delivery.feedback.comments">
                  {{ delivery.feedback.comments }}
                </p>
                <p class="feedback-time">
                  提交时间: {{ formatDateTime(delivery.feedback.submittedAt) }}
                </p>
              </div>

              <div class="photo-placeholder" v-if="delivery.status === 'delivered' && !delivery.feedback">
                <div class="placeholder-content">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" fill="currentColor"/>
                  </svg>
                  <p>签收照片占位</p>
                </div>
              </div>

              <div class="delivery-time" v-if="delivery.deliveryTime">
                <span>签收时间: {{ formatDateTime(delivery.deliveryTime) }}</span>
              </div>
            </div>
          </div>

          <div v-if="getRouteDeliveries(route.id!).length === 0" class="empty-route">
            <Empty 
              title="该路线暂无配送单" 
              description="当前筛选条件下没有配送单"
            />
          </div>
        </div>
      </div>

      <div class="satisfaction-summary" v-if="feedbacks.length > 0">
        <div class="section-title">
          <h2>满意度统计</h2>
        </div>
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-label">总评价数</div>
            <div class="stat-number">{{ feedbacks.length }}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">平均满意度</div>
            <div class="stat-number highlight">{{ avgSatisfaction }}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">5星好评</div>
            <div class="stat-number">{{ fiveStarCount }}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">好评率</div>
            <div class="stat-number highlight">{{ goodRate }}%</div>
          </div>
        </div>
        <div class="tags-cloud" v-if="popularTags.length > 0">
          <h3>热门标签</h3>
          <div class="tags-list">
            <span 
              v-for="tag in popularTags" 
              :key="tag.name" 
              class="popular-tag"
              :style="{ fontSize: `${Math.min(1.2 + (tag.count / 5) * 0.2, 1.6)}rem` }"
            >
              {{ tag.name }} ({{ tag.count }})
            </span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>签收确认</h2>
          <button class="close-btn" @click="closeModal">×</button>
        </div>
        <div class="modal-body">
          <div class="member-preview">
            <p><strong>会员:</strong> {{ getMemberName(selectedDelivery?.memberId || 0) }}</p>
            <p><strong>地址:</strong> {{ getMemberAddress(selectedDelivery?.memberId || 0) }}</p>
          </div>

          <div class="form-group">
            <label>满意度评分</label>
            <div class="stars-input">
              <button 
                v-for="i in 5" 
                :key="i" 
                class="star-btn"
                :class="{ active: i <= satisfaction }"
                @click="satisfaction = i as 1 | 2 | 3 | 4 | 5"
                type="button"
              >★</button>
            </div>
          </div>

          <div class="form-group">
            <label>反馈标签</label>
            <div class="tags-select">
              <label 
                v-for="tag in availableTags" 
                :key="tag" 
                class="tag-option"
                :class="{ selected: selectedTags.includes(tag) }"
              >
                <input 
                  type="checkbox" 
                  :value="tag"
                  :checked="selectedTags.includes(tag)"
                  @change="toggleTag(tag)"
                  style="display: none;"
                >
                {{ tag }}
              </label>
            </div>
          </div>

          <div class="form-group">
            <label>备注 (可选)</label>
            <textarea 
              v-model="feedbackComments"
              placeholder="请输入补充说明..."
              rows="3"
            ></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeModal">取消</button>
          <button class="btn btn-primary" @click="confirmDelivery">确认签收</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { db } from '../db';
import type { Route, Delivery, Member, BoxTemplate, Feedback } from '../types';
import Loading from '../components/Loading.vue';
import Empty from '../components/Empty.vue';
import Error from '../components/Error.vue';

const loading = ref(true);
const error = ref<string | null>(null);
const routes = ref<Route[]>([]);
const deliveries = ref<Delivery[]>([]);
const members = ref<Member[]>([]);
const boxTemplates = ref<BoxTemplate[]>([]);

const selectedRouteId = ref<number | null>(null);
const selectedStatus = ref<string>('all');

const showModal = ref(false);
const selectedDelivery = ref<Delivery | null>(null);
const satisfaction = ref<1 | 2 | 3 | 4 | 5>(5);
const selectedTags = ref<string[]>([]);
const feedbackComments = ref('');

const availableTags = ['新鲜', '包装好', '配送准时', '品种丰富', '性价比高', '蔬菜质量好', '配送员态度好', '需要更多绿叶菜', '份量充足', '建议增加水果'];

const feedbacks = computed(() => {
  return deliveries.value
    .filter(d => d.feedback)
    .map(d => d.feedback!);
});

const stats = computed(() => {
  const filtered = filteredDeliveries.value;
  return {
    pending: filtered.filter(d => d.status === 'pending').length,
    out_for_delivery: filtered.filter(d => d.status === 'out_for_delivery').length,
    delivered: filtered.filter(d => d.status === 'delivered').length,
    failed: filtered.filter(d => d.status === 'failed').length,
  };
});

const avgSatisfaction = computed(() => {
  if (feedbacks.value.length === 0) return '-';
  const total = feedbacks.value.reduce((sum, f) => sum + f.satisfaction, 0);
  return (total / feedbacks.value.length).toFixed(1);
});

const fiveStarCount = computed(() => {
  return feedbacks.value.filter(f => f.satisfaction >= 5).length;
});

const goodRate = computed(() => {
  if (feedbacks.value.length === 0) return 0;
  const goodCount = feedbacks.value.filter(f => f.satisfaction >= 4).length;
  return Math.round((goodCount / feedbacks.value.length) * 100);
});

const popularTags = computed(() => {
  const tagCounts: Record<string, number> = {};
  feedbacks.value.forEach(f => {
    f.tags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });
  return Object.entries(tagCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
});

const filteredRoutes = computed(() => {
  if (selectedRouteId.value === null) {
    return routes.value;
  }
  return routes.value.filter(r => r.id === selectedRouteId.value);
});

const filteredDeliveries = computed(() => {
  let result = deliveries.value;
  if (selectedRouteId.value !== null) {
    result = result.filter(d => d.routeId === selectedRouteId.value);
  }
  if (selectedStatus.value !== 'all') {
    result = result.filter(d => d.status === selectedStatus.value);
  }
  return result;
});

const getRouteDeliveries = (routeId: number) => {
  return filteredDeliveries.value.filter(d => d.routeId === routeId);
};

const getRouteDeliveredCount = (routeId: number) => {
  return deliveries.value.filter(d => d.routeId === routeId && d.status === 'delivered').length;
};

const getMemberName = (memberId: number) => {
  const member = members.value.find(m => m.id === memberId);
  return member?.name || '未知会员';
};

const getMemberAddress = (memberId: number) => {
  const member = members.value.find(m => m.id === memberId);
  return member?.address || '';
};

const getMemberPhone = (memberId: number) => {
  const member = members.value.find(m => m.id === memberId);
  return member?.phone || '';
};

const getBoxTemplateName = (templateId: number) => {
  const template = boxTemplates.value.find(t => t.id === templateId);
  return template?.name || '未知箱型';
};

const getStatusText = (status: string): string => {
  const map: Record<string, string> = {
    pending: '待配送',
    out_for_delivery: '配送中',
    delivered: '已签收',
    failed: '配送失败',
  };
  return map[status] || status;
};

const formatDateTime = (date: Date): string => {
  const d = new Date(date);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
};

const showDeliveryModal = (delivery: Delivery) => {
  selectedDelivery.value = delivery;
  satisfaction.value = 5;
  selectedTags.value = [];
  feedbackComments.value = '';
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  selectedDelivery.value = null;
};

const toggleTag = (tag: string) => {
  const index = selectedTags.value.indexOf(tag);
  if (index > -1) {
    selectedTags.value.splice(index, 1);
  } else {
    selectedTags.value.push(tag);
  }
};

const confirmDelivery = async () => {
  if (!selectedDelivery.value || !selectedDelivery.value.id) return;

  const feedback: Feedback = {
    satisfaction: satisfaction.value,
    tags: [...selectedTags.value],
    comments: feedbackComments.value || undefined,
    submittedAt: new Date(),
  };

  await db.deliveries.update(selectedDelivery.value.id, {
    status: 'delivered',
    deliveryTime: new Date(),
    feedback,
  });

  await loadData();
  closeModal();
};

const markFailed = async (delivery: Delivery) => {
  if (!delivery.id) return;
  await db.deliveries.update(delivery.id, {
    status: 'failed',
    deliveryTime: new Date(),
  });
  await loadData();
};

const loadData = async () => {
  loading.value = true;
  error.value = null;

  try {
    const [routesData, deliveriesData, membersData, templatesData] = await Promise.all([
      db.routes.orderBy('name').toArray(),
      db.deliveries.orderBy('memberId').toArray(),
      db.members.orderBy('name').toArray(),
      db.boxTemplates.orderBy('name').toArray(),
    ]);

    routes.value = routesData;
    deliveries.value = deliveriesData;
    members.value = membersData;
    boxTemplates.value = templatesData;
  } catch (e) {
    error.value = e instanceof Error ? e.message : '未知错误';
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadData();
});
</script>

<style scoped>
.delivery-route {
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

.filter-controls {
  display: flex;
  gap: 12px;
}

.select-control {
  padding: 8px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  color: #2d3748;
  cursor: pointer;
  min-width: 120px;
}

.select-control:focus {
  outline: none;
  border-color: #4CAF50;
}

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

.pending-icon { background: linear-gradient(135deg, #9E9E9E, #BDBDBD); }
.delivering-icon { background: linear-gradient(135deg, #2196F3, #42A5F5); }
.delivered-icon { background: linear-gradient(135deg, #4CAF50, #66BB6A); }
.satisfaction-icon { background: linear-gradient(135deg, #FF9800, #FFB74D); }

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

.routes-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.route-section {
  background: white;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.route-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 20px 24px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-left: 4px solid;
}

.route-info {
  flex: 1;
}

.route-name {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 6px 0;
  font-size: 18px;
  font-weight: 600;
  color: #2d3748;
}

.color-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.route-description {
  margin: 0 0 10px 0;
  font-size: 14px;
  color: #718096;
}

.route-meta {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #718096;
}

.route-meta span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.route-meta svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
}

.route-stats {
  display: flex;
  gap: 24px;
}

.route-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.route-stat .count {
  font-size: 24px;
  font-weight: 700;
  color: #2d3748;
}

.route-stat.delivered .count {
  color: #4CAF50;
}

.route-stat .label {
  font-size: 12px;
  color: #718096;
}

.deliveries-list {
  padding: 16px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.delivery-card {
  padding: 20px;
  border-radius: 12px;
  border: 1px solid #e0e0e0;
  background: white;
  transition: all 0.2s;
}

.delivery-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.delivery-card.status-out_for_delivery {
  border-color: #2196F3;
  background: rgba(33, 150, 243, 0.02);
}

.delivery-card.status-delivered {
  border-color: #4CAF50;
  background: rgba(76, 175, 80, 0.02);
}

.delivery-card.status-failed {
  border-color: #f44336;
  background: rgba(244, 67, 54, 0.02);
}

.delivery-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.member-info {
  flex: 1;
}

.member-name {
  margin: 0 0 4px 0;
  font-size: 16px;
  font-weight: 600;
  color: #2d3748;
}

.member-address {
  margin: 0 0 2px 0;
  font-size: 13px;
  color: #718096;
}

.member-phone {
  margin: 0;
  font-size: 13px;
  color: #4CAF50;
  font-weight: 500;
}

.status-badge {
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.pending { background: #f5f5f5; color: #757575; }
.status-badge.out_for_delivery { background: #e3f2fd; color: #1976d2; }
.status-badge.delivered { background: #e8f5e9; color: #388e3c; }
.status-badge.failed { background: #ffebee; color: #d32f2f; }

.delivery-details {
  padding: 12px;
  background: #fafafa;
  border-radius: 8px;
  margin-bottom: 12px;
}

.box-info {
  display: flex;
  gap: 16px;
  margin-bottom: 10px;
  font-size: 13px;
  color: #718096;
}

.items-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.items-list .item {
  display: flex;
  gap: 4px;
  padding: 4px 8px;
  background: white;
  border-radius: 6px;
  font-size: 12px;
}

.items-list .item-name {
  font-weight: 500;
  color: #2d3748;
}

.items-list .item-quantity {
  color: #718096;
}

.substitutions {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed #e0e0e0;
}

.substitutions h4 {
  margin: 0 0 8px 0;
  font-size: 12px;
  font-weight: 500;
  color: #f57c00;
}

.sub-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  padding: 4px 0;
}

.sub-item .original {
  color: #f44336;
  text-decoration: line-through;
}

.sub-item .arrow {
  color: #9e9e9e;
  font-weight: 600;
}

.sub-item .replacement {
  color: #4CAF50;
  font-weight: 500;
}

.sub-item .reason {
  color: #9e9e9e;
}

.delivery-actions {
  display: flex;
  gap: 12px;
  margin-top: 12px;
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

.btn-danger {
  background: linear-gradient(135deg, #f44336, #ef5350);
  color: white;
}

.btn-danger:hover {
  background: linear-gradient(135deg, #e53935, #e53935);
}

.btn-secondary {
  background: #f5f5f5;
  color: #666;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

.feedback-section {
  margin-top: 16px;
  padding: 16px;
  background: linear-gradient(135deg, #e8f5e9 0%, #f1f8e9 100%);
  border-radius: 10px;
}

.feedback-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.feedback-header h4 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #2d3748;
}

.satisfaction-stars {
  display: flex;
  align-items: center;
  gap: 4px;
}

.satisfaction-stars .star {
  font-size: 18px;
  color: #e0e0e0;
}

.satisfaction-stars .star.filled {
  color: #FFC107;
}

.satisfaction-stars .score {
  margin-left: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #FFC107;
}

.feedback-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.feedback-tags .tag {
  padding: 4px 10px;
  background: white;
  border-radius: 12px;
  font-size: 12px;
  color: #4CAF50;
  border: 1px solid #c8e6c9;
}

.feedback-comments {
  margin: 0 0 8px 0;
  font-size: 13px;
  color: #4a5568;
  padding: 8px;
  background: white;
  border-radius: 6px;
}

.feedback-time {
  margin: 0;
  font-size: 11px;
  color: #9e9e9e;
}

.photo-placeholder {
  margin-top: 12px;
  padding: 40px 20px;
  background: #f5f5f5;
  border-radius: 10px;
  border: 2px dashed #e0e0e0;
  text-align: center;
}

.placeholder-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #9e9e9e;
}

.placeholder-content svg {
  width: 40px;
  height: 40px;
  fill: currentColor;
}

.placeholder-content p {
  margin: 0;
  font-size: 13px;
}

.delivery-time {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #e0e0e0;
  font-size: 12px;
  color: #9e9e9e;
}

.empty-route {
  padding: 20px;
}

.satisfaction-summary {
  margin-top: 24px;
  padding: 24px;
  background: white;
  border-radius: 16px;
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

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-item {
  text-align: center;
  padding: 16px;
  background: #fafafa;
  border-radius: 10px;
}

.stat-item .stat-label {
  font-size: 13px;
  color: #718096;
  margin-bottom: 6px;
}

.stat-item .stat-number {
  font-size: 28px;
  font-weight: 700;
  color: #2d3748;
}

.stat-item .stat-number.highlight {
  color: #4CAF50;
}

.tags-cloud h3 {
  margin: 0 0 12px 0;
  font-size: 15px;
  font-weight: 600;
  color: #4a5568;
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.popular-tag {
  padding: 8px 16px;
  background: linear-gradient(135deg, #e8f5e9 0%, #f1f8e9 100%);
  border-radius: 20px;
  color: #388e3c;
  font-weight: 500;
  transition: transform 0.2s;
  cursor: default;
}

.popular-tag:hover {
  transform: scale(1.05);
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
  width: 100%;
  max-width: 500px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #2d3748;
}

.close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: #f5f5f5;
  border-radius: 50%;
  font-size: 20px;
  color: #718096;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: #e0e0e0;
}

.modal-body {
  padding: 24px;
}

.member-preview {
  padding: 12px;
  background: #fafafa;
  border-radius: 8px;
  margin-bottom: 20px;
}

.member-preview p {
  margin: 4px 0;
  font-size: 14px;
  color: #4a5568;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #2d3748;
}

.stars-input {
  display: flex;
  gap: 4px;
}

.star-btn {
  background: none;
  border: none;
  font-size: 28px;
  cursor: pointer;
  color: #e0e0e0;
  padding: 0;
  transition: color 0.2s;
}

.star-btn.active {
  color: #FFC107;
}

.star-btn:hover {
  color: #FFD54F;
}

.tags-select {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-option {
  padding: 6px 14px;
  background: #f5f5f5;
  border: 1px solid #e0e0e0;
  border-radius: 20px;
  font-size: 13px;
  color: #666;
  cursor: pointer;
  transition: all 0.2s;
  user-select: none;
}

.tag-option:hover {
  background: #e8f5e9;
  border-color: #c8e6c9;
}

.tag-option.selected {
  background: #4CAF50;
  border-color: #4CAF50;
  color: white;
}

.form-group textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  resize: vertical;
  font-family: inherit;
}

.form-group textarea:focus {
  outline: none;
  border-color: #4CAF50;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #f0f0f0;
}

@media (max-width: 768px) {
  .delivery-route {
    padding: 16px;
  }

  .page-header {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .filter-controls {
    flex-direction: column;
  }

  .select-control {
    width: 100%;
  }

  .route-header {
    flex-direction: column;
    gap: 12px;
  }

  .route-stats {
    width: 100%;
    justify-content: space-around;
  }

  .delivery-header {
    flex-direction: column;
    gap: 12px;
  }

  .delivery-actions {
    flex-direction: column;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .modal-content {
    margin: 16px;
    max-height: calc(100vh - 32px);
  }
}
</style>
