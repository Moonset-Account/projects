<template>
  <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
    <h3 class="text-lg font-medium text-gray-900 mb-4">新建订单</h3>
    
    <form @submit.prevent="handleSubmit" class="space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">客户姓名 *</label>
          <input 
            v-model="form.customerName"
            type="text"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="请输入客户姓名"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">联系电话</label>
          <input 
            v-model="form.customerPhone"
            type="tel"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="请输入联系电话"
          />
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">宽度 *</label>
          <input 
            v-model.number="form.width"
            type="number"
            required
            min="0"
            step="0.1"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="宽度"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">高度 *</label>
          <input 
            v-model.number="form.height"
            type="number"
            required
            min="0"
            step="0.1"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="高度"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">单位</label>
          <select 
            v-model="form.unit"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="mm">毫米 (mm)</option>
            <option value="cm">厘米 (cm)</option>
            <option value="m">米 (m)</option>
            <option value="inch">英寸 (inch)</option>
          </select>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">数量</label>
          <input 
            v-model.number="form.quantity"
            type="number"
            min="1"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="数量"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">材质</label>
          <input 
            v-model="form.material"
            type="text"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="如：铜版纸、不干胶等"
          />
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">优先级</label>
          <select 
            v-model="form.priority"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="LOW">低</option>
            <option value="NORMAL">普通</option>
            <option value="HIGH">高</option>
            <option value="URGENT">加急</option>
          </select>
        </div>
        
        <div class="flex items-end">
          <label class="flex items-center space-x-2">
            <input 
              v-model="form.isUrgent"
              type="checkbox"
              class="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
            />
            <span class="text-sm font-medium text-gray-700">标记为加急订单 🔥</span>
          </label>
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">工艺标签</label>
        <div class="flex flex-wrap gap-2 mb-2">
          <span 
            v-for="tag in availableTags" 
            :key="tag"
            @click="toggleTag(tag)"
            :class="[
              'inline-flex items-center px-3 py-1 rounded-full text-sm cursor-pointer transition-colors',
              form.processTags.includes(tag) 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            ]"
          >
            {{ tag }}
          </span>
        </div>
        <input 
          v-model="customTag"
          @keyup.enter="addCustomTag"
          type="text"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="输入自定义标签后按回车添加"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">备注</label>
        <textarea 
          v-model="form.notes"
          rows="2"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="输入备注信息"
        ></textarea>
      </div>

      <div class="flex justify-end space-x-3 pt-4">
        <button 
          type="button"
          @click="resetForm"
          class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          重置
        </button>
        <button 
          type="submit"
          :disabled="submitting"
          class="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ submitting ? '创建中...' : '创建订单' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import type { CreateOrderInput, Priority } from '~/types'

const emit = defineEmits<{
  (e: 'submit', form: CreateOrderInput): void
}>()

const submitting = ref(false)
const customTag = ref('')

const availableTags = [
  '彩色印刷',
  '黑白印刷',
  '覆膜',
  '过胶',
  '烫金',
  '烫银',
  '骑马钉',
  '胶装',
  '精装',
  '裁切',
  '折叠',
  '压痕'
]

const form = ref<CreateOrderInput>({
  customerName: '',
  customerPhone: '',
  width: 0,
  height: 0,
  unit: 'mm',
  quantity: 1,
  material: '',
  processTags: [],
  isUrgent: false,
  priority: 'NORMAL' as Priority,
  notes: ''
})

const toggleTag = (tag: string) => {
  const index = form.value.processTags.indexOf(tag)
  if (index > -1) {
    form.value.processTags.splice(index, 1)
  } else {
    form.value.processTags.push(tag)
  }
}

const addCustomTag = () => {
  if (customTag.value.trim() && !form.value.processTags.includes(customTag.value.trim())) {
    form.value.processTags.push(customTag.value.trim())
    customTag.value = ''
  }
}

const resetForm = () => {
  form.value = {
    customerName: '',
    customerPhone: '',
    width: 0,
    height: 0,
    unit: 'mm',
    quantity: 1,
    material: '',
    processTags: [],
    isUrgent: false,
    priority: 'NORMAL' as Priority,
    notes: ''
  }
}

const handleSubmit = async () => {
  if (!form.value.customerName || !form.value.width || !form.value.height) {
    return
  }
  
  submitting.value = true
  emit('submit', { ...form.value })
  submitting.value = false
  resetForm()
}
</script>
