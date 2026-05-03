<template>
  <div class="cupping-page">
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">杯测评分与库存管理</h1>
        <p class="page-subtitle">专业杯测评分、风味轮标签、库存状态与复烘建议</p>
      </div>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="refreshData">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C15.5376 3 18.6566 5.06809 20.2 8.00021" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M21 3V8H16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          刷新
        </button>
        <button class="btn btn-primary" @click="showCreateModal = true">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 5V19M5 12H19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          新建杯测
        </button>
      </div>
    </div>

    <div v-if="loading" class="state-wrapper">
      <LoadingState message="加载数据中..." />
    </div>

    <div v-else-if="error" class="state-wrapper">
      <ErrorState :description="error">
        <template #action>
          <button class="btn btn-primary" @click="refreshData">重试</button>
        </template>
      </ErrorState>
    </div>

    <template v-else>
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon success">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 12L11 14L15 10M12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21C16.9706 21 21 16.9706 21 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ avgTotalScore }}</span>
            <span class="stat-label">平均总分</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon purple">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ cuppingCount }}</span>
            <span class="stat-label">杯测记录</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon warning">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 7L14 3H4C3.46957 3 2.96086 3.21071 2.58579 3.58579C2.21071 3.96086 2 4.46957 2 5V19C2 19.5304 2.21071 20.0391 2.58579 20.4142C2.96086 20.7893 3.46957 21 4 21H20C20.5304 21 21.0391 20.7893 21.4142 20.4142C21.7893 20.0391 22 19.5304 22 19V9C22 8.46957 21.7893 7.96086 21.4142 7.58579C21.0391 7.21071 20.5304 7 20 7ZM14 3V9H20" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ totalInventory }}g</span>
            <span class="stat-label">总库存</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon info">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 12L11 14L15 10M12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21C16.9706 21 21 16.9706 21 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ pendingOrders }}</span>
            <span class="stat-label">待处理订单</span>
          </div>
        </div>
      </div>

      <div class="main-content-grid">
        <div class="content-left">
          <div class="card">
            <div class="card-header">
              <h2 class="card-title">杯测评分记录</h2>
            </div>

            <div v-if="cuppingScores.length === 0" class="empty-list">
              <EmptyState 
                title="暂无杯测记录"
                description="创建您的第一条杯测评分"
              >
                <template #action>
                  <button class="btn btn-primary" @click="showCreateModal = true">新建杯测</button>
                </template>
              </EmptyState>
            </div>

            <div v-else class="cupping-list">
              <div 
                v-for="score in cuppingScores" 
                :key="score.id"
                class="cupping-item"
                :class="{ active: selectedScore?.id === score.id }"
                @click="selectScore(score)"
              >
                <div class="cupping-main">
                  <div class="cupping-header">
                    <span class="batch-number">{{ score.batch?.batchNumber }}</span>
                    <span 
                      class="badge"
                      :class="getScoreBadge(score.totalScore)"
                    >
                      {{ score.totalScore?.toFixed(1) || '-' }} 分
                    </span>
                  </div>
                  <div class="bean-info">
                    <span class="bean-name">{{ score.batch?.bean?.name }}</span>
                    <span class="bean-origin">{{ score.batch?.bean?.origin }}</span>
                  </div>
                  <div class="cupping-meta">
                    <span class="meta-item">
                      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 8V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                      {{ formatDate(score.cuppingDate) }}
                    </span>
                    <span class="meta-item">
                      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                      </svg>
                      {{ score.cupperName || '未记录' }}
                    </span>
                  </div>
                </div>

                <div v-if="score.flavorTags && score.flavorTags.length > 0" class="flavor-tags">
                  <span 
                    v-for="tag in score.flavorTags.slice(0, 4)" 
                    :key="tag.id"
                    class="flavor-tag"
                    :class="getFlavorTagClass(tag.category)"
                  >
                    {{ tag.name }}
                  </span>
                  <span v-if="score.flavorTags.length > 4" class="more-tags">
                    +{{ score.flavorTags.length - 4 }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h2 class="card-title">库存状态</h2>
              <div class="card-actions">
                <span class="badge badge-info">
                  {{ inventory.length }} 个批次
                </span>
              </div>
            </div>

            <div v-if="inventory.length === 0" class="empty-list">
              <EmptyState 
                title="暂无库存数据"
                description="库存数据将在批次创建后同步"
              />
            </div>

            <div v-else class="inventory-list">
              <div 
                v-for="item in inventory" 
                :key="item.id"
                class="inventory-item"
              >
                <div class="inventory-main">
                  <div class="inventory-header">
                    <span class="batch-number">{{ item.batch?.batchNumber }}</span>
                    <span 
                      class="badge"
                      :class="getInventoryStatusBadge(item.status)"
                    >
                      {{ getInventoryStatusLabel(item.status) }}
                    </span>
                  </div>
                  <div class="bean-info">
                    <span class="bean-name">{{ item.batch?.bean?.name }}</span>
                  </div>
                </div>

                <div class="inventory-stats">
                  <div class="stat-row">
                    <span class="stat-label">当前库存</span>
                    <span class="stat-value">{{ item.currentWeight }}g</span>
                  </div>
                  <div class="stat-row">
                    <span class="stat-label">已预订</span>
                    <span class="stat-value reserved">{{ item.reservedWeight }}g</span>
                  </div>
                  <div class="stat-row">
                    <span class="stat-label">可用</span>
                    <span class="stat-value available">{{ (item.currentWeight - item.reservedWeight) }}g</span>
                  </div>
                </div>

                <div class="progress-bar">
                  <div 
                    class="progress-fill"
                    :class="getProgressClass(item.currentWeight, item.reservedWeight)"
                    :style="{ width: getProgressWidth(item.currentWeight, item.reservedWeight) }"
                  ></div>
                </div>

                <div class="inventory-location">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <span>{{ item.location || '未指定位置' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="content-right">
          <div v-if="selectedScore" class="score-detail">
            <div class="card">
              <div class="card-header">
                <div>
                  <h2 class="card-title">杯测详情 - {{ selectedScore.batch?.batchNumber }}</h2>
                  <p class="card-subtitle">{{ selectedScore.batch?.bean?.name }}</p>
                </div>
                <div class="total-score-badge">
                  <span class="score-value">{{ selectedScore.totalScore?.toFixed(1) }}</span>
                  <span class="score-label">总分</span>
                </div>
              </div>

              <div class="detail-section">
                <h3 class="section-title">评分雷达图</h3>
                <div class="chart-container">
                  <div ref="radarChartRef" class="radar-chart"></div>
                </div>
              </div>

              <div class="detail-section">
                <h3 class="section-title">详细评分</h3>
                <div class="score-grid">
                  <div class="score-item">
                    <span class="score-label">香气 (Aroma)</span>
                    <div class="score-bar-wrapper">
                      <div class="score-bar">
                        <div 
                          class="score-fill"
                          :style="{ width: (selectedScore.aroma / 10) * 100 + '%' }"
                        ></div>
                      </div>
                      <span class="score-number">{{ selectedScore.aroma?.toFixed(1) }}</span>
                    </div>
                  </div>

                  <div class="score-item">
                    <span class="score-label">风味 (Flavor)</span>
                    <div class="score-bar-wrapper">
                      <div class="score-bar">
                        <div 
                          class="score-fill"
                          :style="{ width: (selectedScore.flavor / 10) * 100 + '%' }"
                        ></div>
                      </div>
                      <span class="score-number">{{ selectedScore.flavor?.toFixed(1) }}</span>
                    </div>
                  </div>

                  <div class="score-item">
                    <span class="score-label">余韵 (Aftertaste)</span>
                    <div class="score-bar-wrapper">
                      <div class="score-bar">
                        <div 
                          class="score-fill"
                          :style="{ width: (selectedScore.aftertaste / 10) * 100 + '%' }"
                        ></div>
                      </div>
                      <span class="score-number">{{ selectedScore.aftertaste?.toFixed(1) }}</span>
                    </div>
                  </div>

                  <div class="score-item">
                    <span class="score-label">酸度 (Acidity)</span>
                    <div class="score-bar-wrapper">
                      <div class="score-bar">
                        <div 
                          class="score-fill"
                          :style="{ width: (selectedScore.acidity / 10) * 100 + '%' }"
                        ></div>
                      </div>
                      <span class="score-number">{{ selectedScore.acidity?.toFixed(1) }}</span>
                    </div>
                  </div>

                  <div class="score-item">
                    <span class="score-label">醇厚度 (Body)</span>
                    <div class="score-bar-wrapper">
                      <div class="score-bar">
                        <div 
                          class="score-fill"
                          :style="{ width: (selectedScore.body / 10) * 100 + '%' }"
                        ></div>
                      </div>
                      <span class="score-number">{{ selectedScore.body?.toFixed(1) }}</span>
                    </div>
                  </div>

                  <div class="score-item">
                    <span class="score-label">一致性 (Uniformity)</span>
                    <div class="score-bar-wrapper">
                      <div class="score-bar">
                        <div 
                          class="score-fill"
                          :style="{ width: (selectedScore.uniformity / 10) * 100 + '%' }"
                        ></div>
                      </div>
                      <span class="score-number">{{ selectedScore.uniformity?.toFixed(1) }}</span>
                    </div>
                  </div>

                  <div class="score-item">
                    <span class="score-label">干净度 (Clean Cup)</span>
                    <div class="score-bar-wrapper">
                      <div class="score-bar">
                        <div 
                          class="score-fill"
                          :style="{ width: (selectedScore.cleanCup / 10) * 100 + '%' }"
                        ></div>
                      </div>
                      <span class="score-number">{{ selectedScore.cleanCup?.toFixed(1) }}</span>
                    </div>
                  </div>

                  <div class="score-item">
                    <span class="score-label">甜度 (Sweetness)</span>
                    <div class="score-bar-wrapper">
                      <div class="score-bar">
                        <div 
                          class="score-fill"
                          :style="{ width: (selectedScore.sweetness / 10) * 100 + '%' }"
                        ></div>
                      </div>
                      <span class="score-number">{{ selectedScore.sweetness?.toFixed(1) }}</span>
                    </div>
                  </div>

                  <div class="score-item">
                    <span class="score-label">整体评价 (Overall)</span>
                    <div class="score-bar-wrapper">
                      <div class="score-bar">
                        <div 
                          class="score-fill"
                          :style="{ width: (selectedScore.overall / 10) * 100 + '%' }"
                        ></div>
                      </div>
                      <span class="score-number">{{ selectedScore.overall?.toFixed(1) }}</span>
                    </div>
                  </div>

                  <div class="score-item defect">
                    <span class="score-label">缺陷扣分 (Defects)</span>
                    <div class="score-bar-wrapper">
                      <div class="score-bar">
                        <div 
                          class="score-fill defect"
                          :style="{ width: (selectedScore.defects / 10) * 100 + '%' }"
                        ></div>
                      </div>
                      <span class="score-number defect">{{ selectedScore.defects?.toFixed(1) }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div v-if="selectedScore.flavorTags && selectedScore.flavorTags.length > 0" class="detail-section">
                <h3 class="section-title">风味轮标签</h3>
                <div class="flavor-wheel">
                  <div 
                    v-for="tag in selectedScore.flavorTags" 
                    :key="tag.id"
                    class="flavor-wheel-tag"
                    :class="getFlavorTagClass(tag.category)"
                  >
                    <span class="tag-name">{{ tag.name }}</span>
                    <span class="tag-intensity" v-if="tag.intensity">
                      {{ '●'.repeat(tag.intensity) }}{{ '○'.repeat(3 - (tag.intensity || 0)) }}
                    </span>
                    <span class="tag-category">{{ getCategoryLabel(tag.category) }}</span>
                  </div>
                </div>
              </div>

              <div v-if="selectedScore.notes" class="detail-section">
                <h3 class="section-title">杯测备注</h3>
                <p class="cupping-notes">{{ selectedScore.notes }}</p>
              </div>

              <div v-if="selectedScore.reRoastSuggestion" class="detail-section">
                <h3 class="section-title">复烘建议</h3>
                <div class="suggestion-card" :class="getSuggestionClass(selectedScore.reRoastSuggestion.priority)">
                  <div class="suggestion-header">
                    <span class="suggestion-action">
                      {{ getSuggestionActionLabel(selectedScore.reRoastSuggestion.suggestedAction) }}
                    </span>
                    <span 
                      class="badge"
                      :class="getPriorityBadge(selectedScore.reRoastSuggestion.priority)"
                    >
                      {{ getPriorityLabel(selectedScore.reRoastSuggestion.priority) }}
                    </span>
                  </div>
                  <div class="suggestion-content">
                    <p v-if="selectedScore.reRoastSuggestion.reason">
                      <strong>原因:</strong> {{ selectedScore.reRoastSuggestion.reason }}
                    </p>
                    <p v-if="selectedScore.reRoastSuggestion.targetProfile">
                      <strong>目标曲线:</strong> {{ selectedScore.reRoastSuggestion.targetProfile }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="card empty-detail">
            <div class="empty-detail-content">
              <div class="empty-icon-large">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 12L11 14L15 10M12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21C16.9706 21 21 16.9706 21 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <h3>选择一条杯测记录查看详情</h3>
              <p>从左侧列表选择杯测记录查看评分雷达图和详细信息</p>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h2 class="card-title">订单占用</h2>
              <div class="card-actions">
                <span class="badge badge-warning">
                  {{ pendingOrders }} 条待处理
                </span>
              </div>
            </div>

            <div v-if="orders.length === 0" class="empty-list">
              <EmptyState 
                title="暂无订单"
                description="订单数据将在创建后显示"
              />
            </div>

            <div v-else class="order-list">
              <div 
                v-for="order in orders" 
                :key="order.id"
                class="order-item"
              >
                <div class="order-header">
                  <span class="order-number">{{ order.orderNumber }}</span>
                  <span 
                    class="badge"
                    :class="getOrderStatusBadge(order.status)"
                  >
                    {{ getOrderStatusLabel(order.status) }}
                  </span>
                </div>
                <div class="order-customer">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <span>{{ order.customerName || '未命名客户' }}</span>
                </div>
                <div class="order-meta">
                  <span class="meta-item">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 8V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    {{ formatDate(order.orderDate) }}
                  </span>
                  <span class="meta-item amount" v-if="order.totalAmount">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                    ¥{{ order.totalAmount }}
                  </span>
                </div>
                <div v-if="order.items && order.items.length > 0" class="order-items">
                  <div 
                    v-for="item in order.items" 
                    :key="item.id"
                    class="order-item-detail"
                  >
                    <span>{{ item.inventory?.batch?.bean?.name }}</span>
                    <span class="quantity">{{ item.quantity }}g</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <div v-if="showCreateModal" class="modal-overlay" @click.self="showCreateModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h2 class="modal-title">新建杯测评分</h2>
          <button class="modal-close" @click="showCreateModal = false">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="createCupping">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">关联批次 *</label>
                <select v-model="newCupping.batchId" class="form-input form-select" required>
                  <option value="">请选择批次</option>
                  <option v-for="batch in batches" :key="batch.id" :value="batch.id">
                    {{ batch.batchNumber }} - {{ batch.bean?.name }}
                  </option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">杯测日期</label>
                <input 
                  type="date" 
                  v-model="newCupping.cuppingDate" 
                  class="form-input"
                />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">杯测师</label>
              <input 
                type="text" 
                v-model="newCupping.cupperName" 
                class="form-input"
                placeholder="杯测师姓名"
              />
            </div>

            <div class="section-divider">
              <span class="divider-text">SCA 评分标准 (0-10)</span>
            </div>

            <div class="score-inputs">
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">香气 (Aroma)</label>
                  <input 
                    type="number" 
                    v-model.number="newCupping.aroma" 
                    class="form-input"
                    min="0"
                    max="10"
                    step="0.1"
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">风味 (Flavor)</label>
                  <input 
                    type="number" 
                    v-model.number="newCupping.flavor" 
                    class="form-input"
                    min="0"
                    max="10"
                    step="0.1"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">余韵 (Aftertaste)</label>
                  <input 
                    type="number" 
                    v-model.number="newCupping.aftertaste" 
                    class="form-input"
                    min="0"
                    max="10"
                    step="0.1"
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">酸度 (Acidity)</label>
                  <input 
                    type="number" 
                    v-model.number="newCupping.acidity" 
                    class="form-input"
                    min="0"
                    max="10"
                    step="0.1"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">醇厚度 (Body)</label>
                  <input 
                    type="number" 
                    v-model.number="newCupping.body" 
                    class="form-input"
                    min="0"
                    max="10"
                    step="0.1"
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">一致性 (Uniformity)</label>
                  <input 
                    type="number" 
                    v-model.number="newCupping.uniformity" 
                    class="form-input"
                    min="0"
                    max="10"
                    step="0.1"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">干净度 (Clean Cup)</label>
                  <input 
                    type="number" 
                    v-model.number="newCupping.cleanCup" 
                    class="form-input"
                    min="0"
                    max="10"
                    step="0.1"
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">甜度 (Sweetness)</label>
                  <input 
                    type="number" 
                    v-model.number="newCupping.sweetness" 
                    class="form-input"
                    min="0"
                    max="10"
                    step="0.1"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">整体评价 (Overall)</label>
                  <input 
                    type="number" 
                    v-model.number="newCupping.overall" 
                    class="form-input"
                    min="0"
                    max="10"
                    step="0.1"
                  />
                </div>
                <div class="form-group">
                  <label class="form-label">缺陷扣分 (Defects)</label>
                  <input 
                    type="number" 
                    v-model.number="newCupping.defects" 
                    class="form-input"
                    min="0"
                    max="10"
                    step="0.1"
                  />
                </div>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">杯测备注</label>
              <textarea 
                v-model="newCupping.notes" 
                class="form-input form-textarea"
                placeholder="记录杯测过程中的观察和评价..."
              ></textarea>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" @click="showCreateModal = false">取消</button>
              <button type="submit" class="btn btn-primary" :disabled="creating">
                {{ creating ? '创建中...' : '创建评分' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'

interface CuppingScore {
  id: string
  batchId: string
  cuppingDate: string
  cupperName?: string
  aroma: number
  flavor: number
  aftertaste: number
  acidity: number
  body: number
  uniformity: number
  cleanCup: number
  sweetness: number
  overall: number
  defects: number
  totalScore: number
  notes?: string
  batch?: {
    id: string
    batchNumber: string
    bean?: {
      id: string
      name: string
      origin: string
    }
  }
  flavorTags?: Array<{
    id: string
    name: string
    category?: string
    intensity?: number
  }>
  reRoastSuggestion?: {
    id: string
    suggestedAction?: string
    reason?: string
    targetProfile?: string
    priority: string
  }
}

interface Inventory {
  id: string
  batchId: string
  currentWeight: number
  reservedWeight: number
  status: string
  location?: string
  batch?: {
    id: string
    batchNumber: string
    bean?: {
      id: string
      name: string
    }
  }
}

interface Order {
  id: string
  orderNumber: string
  customerName?: string
  orderDate: string
  status: string
  totalAmount?: number
  notes?: string
  items?: Array<{
    id: string
    quantity: number
    inventory?: {
      batch?: {
        bean?: {
          name: string
        }
      }
    }
  }>
}

interface Batch {
  id: string
  batchNumber: string
  bean?: {
    name: string
  }
}

const loading = ref(true)
const error = ref('')
const cuppingScores = ref<CuppingScore[]>([])
const inventory = ref<Inventory[]>([])
const orders = ref<Order[]>([])
const batches = ref<Batch[]>([])
const selectedScore = ref<CuppingScore | null>(null)
const showCreateModal = ref(false)
const creating = ref(false)

const radarChartRef = ref<HTMLElement | null>(null)
let radarChartInstance: echarts.ECharts | null = null

const newCupping = ref({
  batchId: '',
  cuppingDate: new Date().toISOString().split('T')[0],
  cupperName: '',
  aroma: 0,
  flavor: 0,
  aftertaste: 0,
  acidity: 0,
  body: 0,
  uniformity: 0,
  cleanCup: 0,
  sweetness: 0,
  overall: 0,
  defects: 0,
  notes: ''
})

const avgTotalScore = computed(() => {
  if (cuppingScores.value.length === 0) return '0.0'
  const avg = cuppingScores.value.reduce((sum, s) => sum + (s.totalScore || 0), 0) / cuppingScores.value.length
  return avg.toFixed(1)
})

const cuppingCount = computed(() => cuppingScores.value.length)

const totalInventory = computed(() => {
  const total = inventory.value.reduce((sum, item) => sum + (item.currentWeight || 0), 0)
  return total
})

const pendingOrders = computed(() => {
  return orders.value.filter(o => o.status === 'pending' || o.status === 'confirmed').length
})

async function fetchCuppingScores() {
  try {
    const { data } = await useFetch('/api/cupping')
    const result = data.value as any
    if (result?.success) {
      cuppingScores.value = result.data || []
      if (cuppingScores.value.length > 0 && !selectedScore.value) {
        selectedScore.value = cuppingScores.value[0]
      }
    }
  } catch (e) {
    console.error('Failed to fetch cupping scores:', e)
  }
}

async function fetchInventory() {
  try {
    const { data } = await useFetch('/api/inventory')
    const result = data.value as any
    if (result?.success) {
      inventory.value = result.data || []
    }
  } catch (e) {
    console.error('Failed to fetch inventory:', e)
  }
}

async function fetchOrders() {
  try {
    const { data } = await useFetch('/api/orders')
    const result = data.value as any
    if (result?.success) {
      orders.value = result.data || []
    }
  } catch (e) {
    console.error('Failed to fetch orders:', e)
  }
}

async function fetchBatches() {
  try {
    const { data } = await useFetch('/api/batches')
    const result = data.value as any
    if (result?.success) {
      batches.value = result.data || []
    }
  } catch (e) {
    console.error('Failed to fetch batches:', e)
  }
}

async function refreshData() {
  loading.value = true
  error.value = ''
  try {
    await Promise.all([
      fetchCuppingScores(),
      fetchInventory(),
      fetchOrders(),
      fetchBatches()
    ])
  } catch (e) {
    error.value = '加载数据失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

function selectScore(score: CuppingScore) {
  selectedScore.value = score
  nextTick(() => {
    updateRadarChart()
  })
}

async function createCupping() {
  if (!newCupping.value.batchId) return
  
  creating.value = true
  try {
    const response = await $fetch('/api/cupping', {
      method: 'POST',
      body: newCupping.value
    }) as any
    
    if (response?.success) {
      showCreateModal.value = false
      newCupping.value = {
        batchId: '',
        cuppingDate: new Date().toISOString().split('T')[0],
        cupperName: '',
        aroma: 0,
        flavor: 0,
        aftertaste: 0,
        acidity: 0,
        body: 0,
        uniformity: 0,
        cleanCup: 0,
        sweetness: 0,
        overall: 0,
        defects: 0,
        notes: ''
      }
      await fetchCuppingScores()
    }
  } catch (e) {
    console.error('Failed to create cupping:', e)
  } finally {
    creating.value = false
  }
}

function formatDate(dateString: string) {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'short', day: 'numeric' })
}

function getScoreBadge(score?: number) {
  if (!score) return 'badge-purple'
  if (score >= 90) return 'badge-success'
  if (score >= 85) return 'badge-warning'
  return 'badge-danger'
}

function getFlavorTagClass(category?: string) {
  const map: Record<string, string> = {
    'fruity': 'fruity',
    'floral': 'floral',
    'nutty': 'nutty',
    'chocolate': 'chocolate',
    'spicy': 'spicy',
    'caramel': 'caramel'
  }
  return map[category || ''] || ''
}

function getCategoryLabel(category?: string) {
  const map: Record<string, string> = {
    'fruity': '水果类',
    'floral': '花香类',
    'nutty': '坚果类',
    'chocolate': '巧克力类',
    'spicy': '香料类',
    'caramel': '焦糖类'
  }
  return map[category || ''] || '其他'
}

function getInventoryStatusBadge(status: string) {
  const map: Record<string, string> = {
    'available': 'badge-success',
    'low_stock': 'badge-warning',
    'out_of_stock': 'badge-danger',
    'reserved': 'badge-info'
  }
  return map[status] || 'badge-purple'
}

function getInventoryStatusLabel(status: string) {
  const map: Record<string, string> = {
    'available': '库存充足',
    'low_stock': '库存不足',
    'out_of_stock': '已售罄',
    'reserved': '已预订'
  }
  return map[status] || '未知'
}

function getProgressClass(current: number, reserved: number) {
  const available = current - reserved
  const percentage = (available / current) * 100
  if (percentage > 50) return 'success'
  if (percentage > 20) return 'warning'
  return 'danger'
}

function getProgressWidth(current: number, reserved: number) {
  const available = current - reserved
  const percentage = (available / current) * 100
  return `${Math.max(0, percentage)}%`
}

function getSuggestionClass(priority: string) {
  const map: Record<string, string> = {
    'high': 'high',
    'medium': 'medium',
    'low': 'low'
  }
  return map[priority] || 'medium'
}

function getPriorityBadge(priority: string) {
  const map: Record<string, string> = {
    'high': 'badge-danger',
    'medium': 'badge-warning',
    'low': 'badge-info'
  }
  return map[priority] || 'badge-purple'
}

function getPriorityLabel(priority: string) {
  const map: Record<string, string> = {
    'high': '高优先级',
    'medium': '中优先级',
    'low': '低优先级'
  }
  return map[priority] || '中优先级'
}

function getSuggestionActionLabel(action?: string) {
  const map: Record<string, string> = {
    're-roast': '建议复烘',
    'adjust_profile': '调整曲线',
    'blend': '建议拼配',
    'no_action': '无需调整'
  }
  return map[action || ''] || '未知'
}

function getOrderStatusBadge(status: string) {
  const map: Record<string, string> = {
    'pending': 'badge-warning',
    'confirmed': 'badge-info',
    'shipped': 'badge-purple',
    'delivered': 'badge-success',
    'cancelled': 'badge-danger'
  }
  return map[status] || 'badge-purple'
}

function getOrderStatusLabel(status: string) {
  const map: Record<string, string> = {
    'pending': '待确认',
    'confirmed': '已确认',
    'shipped': '已发货',
    'delivered': '已送达',
    'cancelled': '已取消'
  }
  return map[status] || '未知'
}

function updateRadarChart() {
  if (!radarChartRef.value || !selectedScore.value) return
  
  if (!radarChartInstance) {
    radarChartInstance = echarts.init(radarChartRef.value)
  }
  
  const score = selectedScore.value
  
  const options: echarts.EChartsOption = {
    backgroundColor: 'transparent',
    radar: {
      indicator: [
        { name: '香气', max: 10 },
        { name: '风味', max: 10 },
        { name: '余韵', max: 10 },
        { name: '酸度', max: 10 },
        { name: '醇厚度', max: 10 },
        { name: '一致性', max: 10 },
        { name: '干净度', max: 10 },
        { name: '甜度', max: 10 }
      ],
      axisName: {
        color: '#a0a0b0',
        fontSize: 12
      },
      splitArea: {
        areaStyle: {
          color: ['rgba(139, 92, 246, 0.05)', 'rgba(139, 92, 246, 0.1)']
        }
      },
      axisLine: {
        lineStyle: {
          color: '#2a2a35'
        }
      },
      splitLine: {
        lineStyle: {
          color: '#2a2a35'
        }
      }
    },
    series: [{
      type: 'radar',
      data: [{
        value: [
          score.aroma,
          score.flavor,
          score.aftertaste,
          score.acidity,
          score.body,
          score.uniformity,
          score.cleanCup,
          score.sweetness
        ],
        name: score.batch?.batchNumber,
        areaStyle: {
          color: 'rgba(139, 92, 246, 0.3)'
        },
        lineStyle: {
          color: '#8b5cf6',
          width: 2
        },
        itemStyle: {
          color: '#8b5cf6'
        }
      }]
    }]
  }
  
  radarChartInstance.setOption(options)
}

function handleResize() {
  radarChartInstance?.resize()
}

onMounted(() => {
  refreshData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  radarChartInstance?.dispose()
})

watch(() => selectedScore.value, () => {
  nextTick(() => {
    updateRadarChart()
  })
})
</script>

<style scoped>
.cupping-page {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.5rem;
}

.header-left {
  flex: 1;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.25rem;
}

.page-subtitle {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.header-actions {
  display: flex;
  gap: 0.75rem;
}

.state-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
}

.stat-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon svg {
  width: 1.25rem;
  height: 1.25rem;
}

.stat-icon.success {
  background: rgba(16, 185, 129, 0.15);
  color: var(--success);
}

.stat-icon.purple {
  background: rgba(139, 92, 246, 0.15);
  color: var(--accent-primary);
}

.stat-icon.warning {
  background: rgba(245, 158, 11, 0.15);
  color: var(--warning);
}

.stat-icon.info {
  background: rgba(59, 130, 246, 0.15);
  color: var(--info);
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-primary);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.main-content-grid {
  display: grid;
  grid-template-columns: 420px 1fr;
  gap: 1.5rem;
}

.card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--border-color);
}

.card-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
}

.card-subtitle {
  font-size: 0.8125rem;
  color: var(--text-secondary);
  margin-top: 0.25rem;
}

.card-actions {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.total-score-badge {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.75rem 1.25rem;
  background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-dark) 100%);
  border-radius: var(--radius-md);
}

.score-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: white;
}

.score-label {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.7);
}

.empty-list {
  padding: 2rem;
}

.cupping-list {
  max-height: 400px;
  overflow-y: auto;
}

.cupping-item {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--border-color);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.cupping-item:hover {
  background: var(--bg-tertiary);
}

.cupping-item.active {
  background: rgba(139, 92, 246, 0.1);
  border-left: 3px solid var(--accent-primary);
}

.cupping-item:last-child {
  border-bottom: none;
}

.cupping-main {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.cupping-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.batch-number {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-primary);
}

.bean-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.bean-name {
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.bean-origin {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.cupping-meta {
  display: flex;
  gap: 1rem;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.meta-item svg {
  width: 0.875rem;
  height: 0.875rem;
}

.meta-item.amount {
  color: var(--success);
  font-weight: 600;
}

.flavor-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
}

.flavor-tag {
  padding: 0.25rem 0.625rem;
  border-radius: 9999px;
  font-size: 0.6875rem;
  font-weight: 500;
}

.flavor-tag.fruity {
  background: rgba(245, 158, 11, 0.15);
  color: var(--warning-light);
}

.flavor-tag.floral {
  background: rgba(139, 92, 246, 0.15);
  color: var(--accent-light);
}

.flavor-tag.nutty {
  background: rgba(16, 185, 129, 0.15);
  color: var(--success-light);
}

.flavor-tag.chocolate {
  background: rgba(107, 107, 122, 0.2);
  color: var(--text-secondary);
}

.flavor-tag.spicy {
  background: rgba(239, 68, 68, 0.15);
  color: var(--danger-light);
}

.flavor-tag.caramel {
  background: rgba(59, 130, 246, 0.15);
  color: var(--info-light);
}

.more-tags {
  font-size: 0.6875rem;
  color: var(--text-muted);
  padding: 0.25rem 0.5rem;
}

.content-left {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.content-right {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.detail-section {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--border-color);
}

.detail-section:last-child {
  border-bottom: none;
}

.section-title {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.75rem;
}

.chart-container {
  padding: 0.5rem 0;
}

.radar-chart {
  height: 280px;
  width: 100%;
}

.score-grid {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.score-item {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.score-label {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.score-bar-wrapper {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.score-bar {
  flex: 1;
  height: 0.5rem;
  background: var(--bg-secondary);
  border-radius: 9999px;
  overflow: hidden;
}

.score-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--accent-primary) 0%, var(--accent-secondary) 100%);
  border-radius: 9999px;
  transition: width var(--transition-normal);
}

.score-fill.defect {
  background: var(--danger);
}

.score-number {
  min-width: 2.5rem;
  text-align: right;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-primary);
}

.score-number.defect {
  color: var(--danger);
}

.flavor-wheel {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.flavor-wheel-tag {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  padding: 0.75rem 1rem;
  background: var(--bg-secondary);
  border-radius: var(--radius-md);
  min-width: 80px;
}

.flavor-wheel-tag.fruity {
  border-left: 3px solid var(--warning);
}

.flavor-wheel-tag.floral {
  border-left: 3px solid var(--accent-primary);
}

.flavor-wheel-tag.nutty {
  border-left: 3px solid var(--success);
}

.flavor-wheel-tag.chocolate {
  border-left: 3px solid var(--text-muted);
}

.flavor-wheel-tag.spicy {
  border-left: 3px solid var(--danger);
}

.flavor-wheel-tag.caramel {
  border-left: 3px solid var(--info);
}

.tag-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--text-primary);
}

.tag-intensity {
  font-size: 0.75rem;
  letter-spacing: 2px;
}

.tag-category {
  font-size: 0.6875rem;
  color: var(--text-muted);
}

.cupping-notes {
  font-size: 0.875rem;
  color: var(--text-secondary);
  line-height: 1.6;
}

.suggestion-card {
  padding: 1rem;
  border-radius: var(--radius-md);
}

.suggestion-card.high {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
}

.suggestion-card.medium {
  background: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.2);
}

.suggestion-card.low {
  background: rgba(59, 130, 246, 0.1);
  border: 1px solid rgba(59, 130, 246, 0.2);
}

.suggestion-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.suggestion-action {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-primary);
}

.suggestion-content {
  font-size: 0.8125rem;
  color: var(--text-secondary);
  line-height: 1.6;
}

.empty-detail {
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-detail-content {
  text-align: center;
}

.empty-icon-large {
  width: 4rem;
  height: 4rem;
  margin: 0 auto 1rem;
  background: var(--bg-tertiary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
}

.empty-icon-large svg {
  width: 2rem;
  height: 2rem;
}

.empty-detail-content h3 {
  font-size: 1rem;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
}

.empty-detail-content p {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.inventory-list {
  max-height: 350px;
  overflow-y: auto;
}

.inventory-item {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--border-color);
}

.inventory-item:last-child {
  border-bottom: none;
}

.inventory-main {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.inventory-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.inventory-stats {
  display: flex;
  gap: 1.5rem;
}

.stat-row {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
}

.stat-row .stat-label {
  font-size: 0.6875rem;
  color: var(--text-muted);
}

.stat-row .stat-value {
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--text-primary);
}

.stat-row .stat-value.reserved {
  color: var(--warning);
}

.stat-row .stat-value.available {
  color: var(--success);
}

.progress-bar {
  height: 0.375rem;
  background: var(--bg-secondary);
  border-radius: 9999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 9999px;
  transition: width var(--transition-normal);
}

.progress-fill.success {
  background: var(--success);
}

.progress-fill.warning {
  background: var(--warning);
}

.progress-fill.danger {
  background: var(--danger);
}

.inventory-location {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.inventory-location svg {
  width: 0.875rem;
  height: 0.875rem;
}

.order-list {
  max-height: 300px;
  overflow-y: auto;
}

.order-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--border-color);
}

.order-item:last-child {
  border-bottom: none;
}

.order-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.order-number {
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--text-primary);
}

.order-customer {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.order-customer svg {
  width: 0.875rem;
  height: 0.875rem;
}

.order-meta {
  display: flex;
  gap: 1rem;
}

.order-items {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding-top: 0.5rem;
  border-top: 1px dashed var(--border-color);
  margin-top: 0.5rem;
}

.order-item-detail {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.order-item-detail .quantity {
  color: var(--text-secondary);
  font-weight: 500;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  max-width: 700px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  border: 1px solid var(--border-color);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--border-color);
}

.modal-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
}

.modal-close {
  background: transparent;
  border: none;
  padding: 0.25rem;
  color: var(--text-muted);
  cursor: pointer;
  border-radius: var(--radius-md);
  transition: all var(--transition-fast);
}

.modal-close:hover {
  background: var(--bg-secondary);
  color: var(--text-primary);
}

.modal-close svg {
  width: 1.25rem;
  height: 1.25rem;
}

.modal-body {
  padding: 1.25rem;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border-color);
  margin-top: 1rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.form-label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--text-secondary);
}

.form-input {
  padding: 0.625rem 0.875rem;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  color: var(--text-primary);
  transition: all var(--transition-fast);
}

.form-input:focus {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.15);
}

.form-select {
  cursor: pointer;
}

.form-textarea {
  min-height: 80px;
  resize: vertical;
}

.section-divider {
  display: flex;
  align-items: center;
  margin: 1.25rem 0;
}

.section-divider::before,
.section-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border-color);
}

.divider-text {
  padding: 0 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--accent-primary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.score-inputs {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

@media (max-width: 1024px) {
  .main-content-grid {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .page-header {
    flex-direction: column;
    gap: 1rem;
  }

  .header-actions {
    width: 100%;
  }

  .header-actions .btn {
    flex: 1;
  }
}
</style>