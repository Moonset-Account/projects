<template>
  <div class="min-h-screen bg-gray-50 pb-20 sm:pb-0 sm:pl-64">
    <AppHeader title="班级点名" subtitle="出勤趋势与点名管理" />
    
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">选择班级</label>
            <select 
              v-model="selectedClassId" 
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">请选择班级</option>
              <option v-for="cls in classes" :key="cls.id" :value="cls.id">
                {{ cls.name }} ({{ cls.dayName }} {{ cls.startTime }}-{{ cls.endTime }})
              </option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">点名日期</label>
            <input 
              v-model="attendanceDate" 
              type="date" 
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">时间范围</label>
            <select 
              v-model="dateRange" 
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              @change="loadStats"
            >
              <option value="week">本周</option>
              <option value="month">本月</option>
              <option value="quarter">本季度</option>
              <option value="year">本年</option>
            </select>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <SummaryCard 
          label="今日应到" 
          :value="todayStats.shouldAttend || 0"
          iconBgClass="bg-blue-50"
          iconColorClass="text-blue-600"
        >
          <template #icon>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </template>
        </SummaryCard>
        <SummaryCard 
          label="已到" 
          :value="todayStats.present || 0"
          iconBgClass="bg-green-50"
          iconColorClass="text-green-600"
        >
          <template #icon>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </template>
        </SummaryCard>
        <SummaryCard 
          label="缺勤" 
          :value="todayStats.absent || 0"
          iconBgClass="bg-red-50"
          iconColorClass="text-red-600"
        >
          <template #icon>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </template>
        </SummaryCard>
        <SummaryCard 
          label="请假" 
          :value="todayStats.leave || 0"
          iconBgClass="bg-amber-50"
          iconColorClass="text-amber-600"
        >
          <template #icon>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </template>
        </SummaryCard>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div class="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div class="p-4 border-b border-gray-100">
            <div class="flex items-center justify-between">
              <h2 class="text-lg font-semibold text-gray-900">点名操作</h2>
              <div class="flex items-center gap-2">
                <span class="text-sm text-gray-500">
                  已点名: {{ namedCount }} / {{ students.length }}
                </span>
              </div>
            </div>
            <div v-if="selectedClass" class="mt-2 flex items-center gap-4 text-sm text-gray-600">
              <span>班级: {{ selectedClass.name }}</span>
              <span>老师: {{ selectedClass.teacher?.user?.name }}</span>
              <span>时间: {{ selectedClass.dayName }} {{ selectedClass.startTime }}-{{ selectedClass.endTime }}</span>
            </div>
          </div>

          <div class="p-4">
            <LoadingState v-if="loading" message="加载学员列表..." />
            
            <ErrorState v-else-if="error" :message="error" />
            
            <EmptyState 
              v-else-if="!selectedClassId" 
              title="请选择班级" 
              description="请先选择一个班级来进行点名操作。"
            />

            <EmptyState 
              v-else-if="students.length === 0" 
              title="该班级暂无学员" 
              description="该班级还没有添加任何学员。"
            />

            <div v-else class="space-y-2">
              <div 
                v-for="student in students" 
                :key="student.id"
                class="flex items-center gap-3 p-3 rounded-lg border transition-all"
                :class="getStudentCardClass(student)"
              >
                <div 
                  class="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0"
                  :class="getAvatarClass(student)"
                >
                  {{ student.name.charAt(0) }}
                </div>
                <div class="flex-1 min-w-0">
                  <p class="font-medium text-gray-900 truncate">{{ student.name }}</p>
                  <p class="text-xs text-gray-500 truncate">
                    剩余课时: {{ getRemainingClasses(student) }} | 
                    家长: {{ student.parent?.user?.name }}
                  </p>
                </div>
                <div class="flex gap-1 sm:gap-2">
                  <button 
                    @click="markAttendance(student, 'PRESENT')"
                    class="w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center transition-all"
                    :class="getButtonClass(student, 'PRESENT')"
                  >
                    <svg class="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </button>
                  <button 
                    @click="markAttendance(student, 'ABSENT')"
                    class="w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center transition-all"
                    :class="getButtonClass(student, 'ABSENT')"
                  >
                    <svg class="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                  <button 
                    @click="markAttendance(student, 'LEAVE')"
                    class="w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center transition-all"
                    :class="getButtonClass(student, 'LEAVE')"
                  >
                    <svg class="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div v-if="students.length > 0" class="p-4 border-t border-gray-100 bg-gray-50">
            <div class="flex flex-col sm:flex-row gap-3">
              <button 
                @click="quickMarkAll('PRESENT')"
                class="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                全部出勤
              </button>
              <button 
                @click="submitAllAttendances"
                :disabled="submitting"
                class="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <svg v-if="submitting" class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>{{ submitting ? '提交中...' : '确认提交点名' }}</span>
              </button>
            </div>
          </div>
        </div>

        <div class="space-y-6">
          <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div class="p-4 border-b border-gray-100">
              <h2 class="text-lg font-semibold text-gray-900">缺勤排行</h2>
            </div>
            <div class="p-4">
              <LoadingState v-if="statsLoading" message="加载统计数据..." />
              
              <div v-else-if="topAbsentStudents && topAbsentStudents.length > 0" class="space-y-3">
                <div 
                  v-for="(student, index) in topAbsentStudents.slice(0, 5)" 
                  :key="student.id"
                  class="flex items-center gap-3"
                >
                  <div 
                    class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                    :class="index === 0 ? 'bg-amber-100 text-amber-700' : index === 1 ? 'bg-gray-200 text-gray-700' : index === 2 ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'"
                  >
                    {{ index + 1 }}
                  </div>
                  <div class="flex-1">
                    <p class="text-sm font-medium text-gray-900">{{ student.name }}</p>
                  </div>
                  <span class="text-sm font-medium text-red-600">
                    {{ student.absentCount }} 次
                  </span>
                </div>
              </div>
              
              <EmptyState 
                v-else 
                title="暂无缺勤数据" 
                description="当前时间范围内没有缺勤记录。"
              />
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div class="p-4 border-b border-gray-100">
              <h2 class="text-lg font-semibold text-gray-900">通知状态</h2>
            </div>
            <div class="p-4">
              <div class="space-y-4">
                <div class="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div class="flex items-center gap-2">
                    <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span class="text-sm font-medium text-green-700">已通知</span>
                  </div>
                  <span class="text-sm font-bold text-green-700">{{ notificationStats.sent }}</span>
                </div>
                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div class="flex items-center gap-2">
                    <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span class="text-sm font-medium text-gray-700">待通知</span>
                  </div>
                  <span class="text-sm font-bold text-gray-700">{{ notificationStats.pending }}</span>
                </div>
                <div class="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div class="flex items-center gap-2">
                    <svg class="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span class="text-sm font-medium text-red-700">发送失败</span>
                  </div>
                  <span class="text-sm font-bold text-red-700">{{ notificationStats.failed }}</span>
                </div>
              </div>

              <button 
                class="w-full mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                发送通知
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div class="p-4 border-b border-gray-100">
          <h2 class="text-lg font-semibold text-gray-900">出勤趋势</h2>
        </div>
        <div class="p-4">
          <LoadingState v-if="statsLoading" message="加载趋势数据..." />
          
          <div v-else-if="weeklyAttendance && weeklyAttendance.length > 0" class="h-64 flex items-end justify-around gap-2">
            <div 
              v-for="(week, index) in weeklyAttendance" 
              :key="week.week"
              class="flex-1 flex flex-col items-center gap-2"
            >
              <div class="w-full flex flex-col items-center gap-1 h-48 justify-end">
                <span class="text-xs text-green-600 font-medium">{{ week.present || 0 }}</span>
                <div 
                  class="w-full bg-green-500 rounded-t transition-all"
                  :style="{ height: `${(week.present / maxAttendance) * 100}%` }"
                />
              </div>
              <div class="w-full flex flex-col items-center gap-1 h-24 justify-end">
                <span class="text-xs text-red-600 font-medium">{{ week.absent || 0 }}</span>
                <div 
                  class="w-full bg-red-500 rounded-t transition-all"
                  :style="{ height: `${(week.absent / maxAttendance) * 100}%` }"
                />
              </div>
              <span class="text-xs text-gray-500 mt-1">第{{ parseInt(week.week.split('-')[1]) + 1 }}周</span>
            </div>
          </div>
          
          <div v-else class="flex flex-col items-center gap-4 py-8">
            <div class="grid grid-cols-3 gap-4 w-full max-w-md">
              <div class="text-center">
                <div class="text-3xl font-bold text-gray-900">{{ stats?.summary?.presentAttendances || 0 }}</div>
                <div class="text-sm text-gray-500">出勤次数</div>
              </div>
              <div class="text-center">
                <div class="text-3xl font-bold text-gray-900">{{ stats?.summary?.absentAttendances || 0 }}</div>
                <div class="text-sm text-gray-500">缺勤次数</div>
              </div>
              <div class="text-center">
                <div class="text-3xl font-bold text-gray-900">{{ stats?.summary?.attendanceRate || 0 }}%</div>
                <div class="text-sm text-gray-500">出勤率</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <AppNavigation />

    <UTooltip v-if="showSuccessToast" :text="'点名提交成功！'" />
  </div>
</template>

<script setup lang="ts">
import { AttendanceStatus } from '@prisma/client'

const { data: classes } = useFetch('/api/classes', {
  transform: (response: any) => response.data || []
})

const selectedClassId = ref('')
const attendanceDate = ref(new Date().toISOString().split('T')[0])
const dateRange = ref('month')

const loading = ref(false)
const error = ref<string | null>(null)
const submitting = ref(false)
const showSuccessToast = ref(false)

const students = ref<any[]>([])
const attendanceStatuses = ref<Record<string, string>>({})
const submittedStatuses = ref<Record<string, string>>({})

const statsLoading = ref(false)
const { data: stats } = useFetch('/api/stats', {
  query: computed(() => ({
    startDate: getDateRangeStart(),
    endDate: getDateRangeEnd(),
    classId: selectedClassId.value || undefined
  })),
  transform: (response: any) => response.data,
  lazy: true
})

const selectedClass = computed(() => {
  return classes.value?.find((c: any) => c.id === selectedClassId.value)
})

const topAbsentStudents = computed(() => stats.value?.topAbsentStudents || [])
const weeklyAttendance = computed(() => stats.value?.weeklyAttendance || [])

const maxAttendance = computed(() => {
  if (!weeklyAttendance.value || weeklyAttendance.value.length === 0) return 1
  const maxes = weeklyAttendance.value.map((w: any) => Math.max(w.present || 0, w.absent || 0, 1))
  return Math.max(...maxes)
})

const todayStats = computed(() => {
  const statusCounts: Record<string, number> = {
    PRESENT: 0,
    ABSENT: 0,
    LEAVE: 0,
    PENDING: 0
  }
  
  for (const status of Object.values(attendanceStatuses.value)) {
    statusCounts[status] = (statusCounts[status] || 0) + 1
  }
  
  return {
    shouldAttend: students.value.length,
    present: statusCounts.PRESENT,
    absent: statusCounts.ABSENT,
    leave: statusCounts.LEAVE
  }
})

const namedCount = computed(() => {
  return Object.values(attendanceStatuses.value).filter(s => s !== 'PENDING').length
})

const notificationStats = computed(() => ({
  sent: todayStats.value.present,
  pending: todayStats.value.absent,
  failed: 0
}))

function getDateRangeStart() {
  const now = new Date()
  switch (dateRange.value) {
    case 'week':
      const weekStart = new Date(now)
      weekStart.setDate(now.getDate() - now.getDay())
      return weekStart.toISOString()
    case 'month':
      return new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
    case 'quarter':
      const quarter = Math.floor(now.getMonth() / 3)
      return new Date(now.getFullYear(), quarter * 3, 1).toISOString()
    case 'year':
      return new Date(now.getFullYear(), 0, 1).toISOString()
    default:
      return new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
  }
}

function getDateRangeEnd() {
  return new Date().toISOString()
}

async function loadStudents() {
  if (!selectedClassId.value) {
    students.value = []
    attendanceStatuses.value = {}
    return
  }

  loading.value = true
  error.value = null
  
  try {
    const response = await $fetch('/api/students', {
      query: {
        classId: selectedClassId.value
      }
    }) as any
    
    students.value = response.data || []
    
    for (const student of students.value) {
      attendanceStatuses.value[student.id] = submittedStatuses.value[student.id] || 'PENDING'
    }
  } catch (err) {
    error.value = '加载学员列表失败，请重试'
    console.error(err)
  } finally {
    loading.value = false
  }
}

async function loadStats() {
  statsLoading.value = true
  try {
    await (stats as any).refresh?.()
  } finally {
    statsLoading.value = false
  }
}

watch(selectedClassId, () => {
  loadStudents()
  loadStats()
})

watch(dateRange, () => {
  loadStats()
})

function markAttendance(student: any, status: string) {
  if (attendanceStatuses.value[student.id] === status) {
    attendanceStatuses.value[student.id] = 'PENDING'
  } else {
    attendanceStatuses.value[student.id] = status
  }
}

function quickMarkAll(status: string) {
  for (const student of students.value) {
    attendanceStatuses.value[student.id] = status
  }
}

async function submitAllAttendances() {
  const pendingAttendances = students.value
    .filter(s => attendanceStatuses.value[s.id] !== 'PENDING')
    .map(s => ({
      studentId: s.id,
      status: attendanceStatuses.value[s.id]
    }))

  if (pendingAttendances.length === 0) {
    alert('请先选择至少一个学员的考勤状态')
    return
  }

  submitting.value = true
  
  try {
    await $fetch('/api/attendances/batch', {
      method: 'POST',
      body: {
        classId: selectedClassId.value,
        date: attendanceDate.value,
        attendances: pendingAttendances,
        autoDeduct: true
      }
    })

    for (const item of pendingAttendances) {
      submittedStatuses.value[item.studentId] = item.status
    }

    showSuccessToast.value = true
    setTimeout(() => {
      showSuccessToast.value = false
    }, 3000)
    
    await loadStats()
  } catch (err) {
    alert('提交点名失败，请重试')
    console.error(err)
  } finally {
    submitting.value = false
  }
}

function getRemainingClasses(student: any) {
  const activePackage = student.packages?.find((p: any) => p.status === 'ACTIVE')
  if (!activePackage) return 0
  return activePackage.totalClasses - activePackage.usedClasses
}

function getStudentCardClass(student: any) {
  const status = attendanceStatuses.value[student.id]
  switch (status) {
    case 'PRESENT':
      return 'border-green-200 bg-green-50'
    case 'ABSENT':
      return 'border-red-200 bg-red-50'
    case 'LEAVE':
      return 'border-amber-200 bg-amber-50'
    default:
      return 'border-gray-200 hover:border-gray-300'
  }
}

function getAvatarClass(student: any) {
  const status = attendanceStatuses.value[student.id]
  switch (status) {
    case 'PRESENT':
      return 'bg-green-500'
    case 'ABSENT':
      return 'bg-red-500'
    case 'LEAVE':
      return 'bg-amber-500'
    default:
      return 'bg-gradient-to-br from-pink-400 to-purple-500'
  }
}

function getButtonClass(student: any, buttonStatus: string) {
  const currentStatus = attendanceStatuses.value[student.id]
  const isActive = currentStatus === buttonStatus
  
  const baseClass = 'transition-all '
  
  if (isActive) {
    switch (buttonStatus) {
      case 'PRESENT':
        return baseClass + 'bg-green-500 text-white'
      case 'ABSENT':
        return baseClass + 'bg-red-500 text-white'
      case 'LEAVE':
        return baseClass + 'bg-amber-500 text-white'
    }
  }
  
  return baseClass + 'bg-gray-100 text-gray-600 hover:bg-gray-200'
}

onMounted(() => {
  loadStats()
})
</script>
