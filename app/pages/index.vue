<template>
  <div class="min-h-screen bg-gray-50 pb-20 sm:pb-0 sm:pl-64">
    <AppHeader title="学员档案" subtitle="课包消耗与剩余课时管理" />
    
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <SummaryCard 
          label="在籍学员" 
          :value="stats?.summary?.totalStudents || 0"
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
          label="有效课包" 
          :value="stats?.summary?.activePackages || 0"
          iconBgClass="bg-green-50"
          iconColorClass="text-green-600"
        >
          <template #icon>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </template>
        </SummaryCard>
        <SummaryCard 
          label="即将到期" 
          :value="stats?.summary?.expiringPackages || 0"
          subtitle="7天内到期"
          iconBgClass="bg-amber-50"
          iconColorClass="text-amber-600"
        >
          <template #icon>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </template>
        </SummaryCard>
        <SummaryCard 
          label="本月出勤率" 
          :value="`${stats?.summary?.attendanceRate || 0}%`"
          iconBgClass="bg-purple-50"
          iconColorClass="text-purple-600"
        >
          <template #icon>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </template>
        </SummaryCard>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
        <div class="flex flex-col sm:flex-row gap-4">
          <div class="flex-1">
            <label class="block text-sm font-medium text-gray-700 mb-1">搜索学员</label>
            <input 
              v-model="searchQuery" 
              type="text" 
              placeholder="输入学员姓名或家长姓名搜索..."
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <div class="sm:w-64">
            <label class="block text-sm font-medium text-gray-700 mb-1">筛选班级</label>
            <select 
              v-model="selectedClassId" 
              class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">全部班级</option>
              <option v-for="cls in classes" :key="cls.id" :value="cls.id">
                {{ cls.name }} ({{ cls.dayName }} {{ cls.startTime }})
              </option>
            </select>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <LoadingState v-if="loading" />
        
        <ErrorState v-else-if="error" :message="error" />
        
        <EmptyState 
          v-else-if="students.length === 0" 
          title="暂无学员" 
          description="还没有添加任何学员，请先添加学员信息。"
        />

        <div v-else class="divide-y divide-gray-100">
          <div 
            v-for="student in students" 
            :key="student.id"
            class="p-4 hover:bg-gray-50 transition-colors cursor-pointer"
            @click="showStudentDetail(student)"
          >
            <div class="flex items-start gap-4">
              <div class="w-12 h-12 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                {{ student.name.charAt(0) }}
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-1">
                  <h3 class="font-semibold text-gray-900">{{ student.name }}</h3>
                  <span class="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600">
                    {{ student.age }}岁
                  </span>
                  <span class="px-2 py-0.5 text-xs rounded-full" :class="student.gender === '女' ? 'bg-pink-50 text-pink-600' : 'bg-blue-50 text-blue-600'">
                    {{ student.gender }}
                  </span>
                </div>
                <p class="text-sm text-gray-500 mb-2">
                  家长：{{ student.parent?.user?.name }} | 
                  班级：{{ student.class?.name || '未分配' }}
                </p>
                
                <div class="flex flex-wrap gap-2">
                  <div 
                    v-for="pkg in student.packages" 
                    :key="pkg.id"
                    class="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm"
                    :class="getPackageStatusClass(pkg)"
                  >
                    <span class="font-medium">{{ pkg.packageType?.name }}</span>
                    <span class="text-xs">
                      剩余 {{ pkg.totalClasses - pkg.usedClasses }} / {{ pkg.totalClasses }} 课时
                    </span>
                    <div class="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        class="h-full rounded-full transition-all"
                        :class="getProgressBarClass(pkg)"
                        :style="{ width: `${((pkg.totalClasses - pkg.usedClasses) / pkg.totalClasses) * 100}%` }"
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div class="flex gap-2 flex-shrink-0">
                <button 
                  @click.stop="openLeaveModal(student)"
                  class="px-3 py-1.5 text-sm bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 transition-colors"
                >
                  请假
                </button>
                <button 
                  @click.stop="openMakeupModal(student)"
                  class="px-3 py-1.5 text-sm bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
                >
                  补课
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <AppNavigation />

    <div v-if="showDetailModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div v-if="selectedStudent" class="p-6">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-xl font-bold text-gray-900">{{ selectedStudent.name }} 的详细信息</h2>
            <button @click="showDetailModal = false" class="p-2 hover:bg-gray-100 rounded-lg">
              <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div class="bg-gray-50 rounded-xl p-4 mb-6">
            <div class="flex items-center gap-4">
              <div class="w-16 h-16 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white font-bold text-2xl">
                {{ selectedStudent.name.charAt(0) }}
              </div>
              <div>
                <h3 class="font-semibold text-lg text-gray-900">{{ selectedStudent.name }}</h3>
                <p class="text-gray-600">{{ selectedStudent.age }}岁 · {{ selectedStudent.gender }}</p>
                <p class="text-sm text-gray-500">家长：{{ selectedStudent.parent?.user?.name }}</p>
                <p class="text-sm text-gray-500">班级：{{ selectedStudent.class?.name || '未分配' }}</p>
              </div>
            </div>
          </div>

          <div class="mb-6">
            <h3 class="font-semibold text-gray-900 mb-3">课包信息</h3>
            <div class="space-y-3">
              <div 
                v-for="pkg in selectedStudent.packages" 
                :key="pkg.id"
                class="border border-gray-200 rounded-xl p-4"
              >
                <div class="flex items-center justify-between mb-2">
                  <span class="font-medium text-gray-900">{{ pkg.packageType?.name }}</span>
                  <span class="px-2 py-0.5 text-xs rounded-full" :class="getPackageStatusClass(pkg)">
                    {{ pkg.status }}
                  </span>
                </div>
                <div class="flex items-center justify-between text-sm text-gray-600 mb-3">
                  <span>已用 {{ pkg.usedClasses }} / {{ pkg.totalClasses }} 课时</span>
                  <span>剩余 {{ pkg.totalClasses - pkg.usedClasses }} 课时</span>
                </div>
                <div class="w-full h-2 bg-gray-200 rounded-full overflow-hidden mb-3">
                  <div 
                    class="h-full rounded-full transition-all"
                    :class="getProgressBarClass(pkg)"
                    :style="{ width: `${(pkg.usedClasses / pkg.totalClasses) * 100}%` }"
                  />
                </div>
                <div class="flex justify-between text-xs text-gray-500">
                  <span>购买日期：{{ formatDate(pkg.purchaseDate) }}</span>
                  <span>到期日期：{{ formatDate(pkg.expireDate) }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="mb-6">
            <h3 class="font-semibold text-gray-900 mb-3">最近考勤记录</h3>
            <div class="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
              <div 
                v-for="attendance in selectedStudent.attendances" 
                :key="attendance.id"
                class="flex items-center justify-between p-3"
              >
                <div>
                  <p class="text-sm font-medium text-gray-900">{{ attendance.class?.name }}</p>
                  <p class="text-xs text-gray-500">{{ formatDate(attendance.date) }}</p>
                </div>
                <span 
                  class="px-2 py-1 text-xs rounded-full"
                  :class="getAttendanceStatusClass(attendance.status)"
                >
                  {{ getAttendanceStatusText(attendance.status) }}
                </span>
              </div>
              <div v-if="selectedStudent.attendances?.length === 0" class="p-4 text-center text-gray-500 text-sm">
                暂无考勤记录
              </div>
            </div>
          </div>

          <div class="flex gap-3">
            <button 
              @click="openBuyPackageModal"
              class="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
            >
              购买课包
            </button>
            <button 
              @click="showDetailModal = false"
              class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showLeaveModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full">
        <div class="p-6">
          <h2 class="text-lg font-bold text-gray-900 mb-4">请假登记</h2>
          <p class="text-gray-600 mb-4">学员：{{ selectedStudent?.name }}</p>
          
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">请假日期</label>
              <input 
                v-model="leaveForm.date" 
                type="date" 
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">请假原因</label>
              <textarea 
                v-model="leaveForm.reason" 
                rows="3"
                placeholder="请输入请假原因..."
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
              />
            </div>
          </div>

          <div class="flex gap-3 mt-6">
            <button 
              @click="submitLeave"
              :disabled="leaveLoading"
              class="flex-1 px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors disabled:opacity-50"
            >
              {{ leaveLoading ? '提交中...' : '确认请假' }}
            </button>
            <button 
              @click="showLeaveModal = false"
              class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showMakeupModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full">
        <div class="p-6">
          <h2 class="text-lg font-bold text-gray-900 mb-4">补课登记</h2>
          <p class="text-gray-600 mb-4">学员：{{ selectedStudent?.name }}</p>
          
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">原上课日期</label>
              <input 
                v-model="makeupForm.originalDate" 
                type="date" 
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">补课日期</label>
              <input 
                v-model="makeupForm.makeupDate" 
                type="date" 
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">补课班级</label>
              <select 
                v-model="makeupForm.toClassId" 
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="">请选择班级</option>
                <option v-for="cls in classes" :key="cls.id" :value="cls.id">
                  {{ cls.name }}
                </option>
              </select>
            </div>
          </div>

          <div class="flex gap-3 mt-6">
            <button 
              @click="submitMakeup"
              :disabled="makeupLoading"
              class="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
            >
              {{ makeupLoading ? '提交中...' : '确认登记' }}
            </button>
            <button 
              @click="showMakeupModal = false"
              class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showBuyPackageModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-md w-full">
        <div class="p-6">
          <h2 class="text-lg font-bold text-gray-900 mb-4">购买课包</h2>
          <p class="text-gray-600 mb-4">学员：{{ selectedStudent?.name }}</p>
          
          <div class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">选择课包</label>
              <select 
                v-model="buyPackageForm.packageTypeId" 
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="">请选择课包类型</option>
                <option v-for="pkg in packageTypes" :key="pkg.id" :value="pkg.id">
                  {{ pkg.name }} - {{ pkg.totalClasses }}课时 ¥{{ pkg.price }}
                </option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">购买日期</label>
              <input 
                v-model="buyPackageForm.purchaseDate" 
                type="date" 
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>

          <div class="flex gap-3 mt-6">
            <button 
              @click="submitBuyPackage"
              :disabled="buyPackageLoading"
              class="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
              {{ buyPackageLoading ? '处理中...' : '确认购买' }}
            </button>
            <button 
              @click="showBuyPackageModal = false"
              class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { data: students, pending: loading, error: fetchError, refresh } = useFetch('/api/students', {
  query: computed(() => ({
    search: searchQuery.value,
    classId: selectedClassId.value
  })),
  transform: (response: any) => response.data || []
})

const { data: classes } = useFetch('/api/classes', {
  transform: (response: any) => response.data || []
})

const { data: packageTypes } = useFetch('/api/package-types', {
  transform: (response: any) => response.data || []
})

const { data: stats } = useFetch('/api/stats', {
  transform: (response: any) => response.data
})

const searchQuery = ref('')
const selectedClassId = ref('')
const error = ref<string | null>(null)

const showDetailModal = ref(false)
const showLeaveModal = ref(false)
const showMakeupModal = ref(false)
const showBuyPackageModal = ref(false)
const selectedStudent = ref<any>(null)

const leaveLoading = ref(false)
const makeupLoading = ref(false)
const buyPackageLoading = ref(false)

const leaveForm = ref({
  date: '',
  reason: ''
})

const makeupForm = ref({
  originalDate: '',
  makeupDate: '',
  fromClassId: '',
  toClassId: ''
})

const buyPackageForm = ref({
  packageTypeId: '',
  purchaseDate: ''
})

const showStudentDetail = (student: any) => {
  selectedStudent.value = student
  showDetailModal.value = true
}

const openLeaveModal = (student: any) => {
  selectedStudent.value = student
  leaveForm.value = {
    date: new Date().toISOString().split('T')[0],
    reason: ''
  }
  showLeaveModal.value = true
}

const openMakeupModal = (student: any) => {
  selectedStudent.value = student
  makeupForm.value = {
    originalDate: '',
    makeupDate: new Date().toISOString().split('T')[0],
    fromClassId: student.classId || '',
    toClassId: ''
  }
  showMakeupModal.value = true
}

const openBuyPackageModal = () => {
  buyPackageForm.value = {
    packageTypeId: '',
    purchaseDate: new Date().toISOString().split('T')[0]
  }
  showBuyPackageModal.value = true
}

const submitLeave = async () => {
  if (!leaveForm.value.date || !leaveForm.value.reason) {
    alert('请填写完整的请假信息')
    return
  }

  leaveLoading.value = true
  try {
    await $fetch('/api/leaves', {
      method: 'POST',
      body: {
        studentId: selectedStudent.value.id,
        date: leaveForm.value.date,
        reason: leaveForm.value.reason
      }
    })
    alert('请假登记成功！')
    showLeaveModal.value = false
  } catch (err) {
    alert('请假登记失败，请重试')
  } finally {
    leaveLoading.value = false
  }
}

const submitMakeup = async () => {
  if (!makeupForm.value.originalDate || !makeupForm.value.makeupDate || !makeupForm.value.toClassId) {
    alert('请填写完整的补课信息')
    return
  }

  makeupLoading.value = true
  try {
    await $fetch('/api/makeups', {
      method: 'POST',
      body: {
        studentId: selectedStudent.value.id,
        originalDate: makeupForm.value.originalDate,
        makeupDate: makeupForm.value.makeupDate,
        fromClassId: makeupForm.value.fromClassId || selectedStudent.value.classId,
        toClassId: makeupForm.value.toClassId
      }
    })
    alert('补课登记成功！')
    showMakeupModal.value = false
  } catch (err) {
    alert('补课登记失败，请重试')
  } finally {
    makeupLoading.value = false
  }
}

const submitBuyPackage = async () => {
  if (!buyPackageForm.value.packageTypeId) {
    alert('请选择课包类型')
    return
  }

  buyPackageLoading.value = true
  try {
    await $fetch('/api/student-packages', {
      method: 'POST',
      body: {
        studentId: selectedStudent.value.id,
        packageTypeId: buyPackageForm.value.packageTypeId,
        purchaseDate: buyPackageForm.value.purchaseDate
      }
    })
    alert('课包购买成功！')
    showBuyPackageModal.value = false
    await refresh()
  } catch (err) {
    alert('课包购买失败，请重试')
  } finally {
    buyPackageLoading.value = false
  }
}

const formatDate = (date: any) => {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleDateString('zh-CN')
}

const getPackageStatusClass = (pkg: any) => {
  const remaining = pkg.totalClasses - pkg.usedClasses
  const percentage = (remaining / pkg.totalClasses) * 100
  
  if (percentage <= 10) {
    return 'bg-red-50 text-red-700'
  } else if (percentage <= 30) {
    return 'bg-amber-50 text-amber-700'
  }
  return 'bg-green-50 text-green-700'
}

const getProgressBarClass = (pkg: any) => {
  const remaining = pkg.totalClasses - pkg.usedClasses
  const percentage = (remaining / pkg.totalClasses) * 100
  
  if (percentage <= 10) {
    return 'bg-red-500'
  } else if (percentage <= 30) {
    return 'bg-amber-500'
  }
  return 'bg-green-500'
}

const getAttendanceStatusClass = (status: string) => {
  switch (status) {
    case 'PRESENT':
      return 'bg-green-100 text-green-700'
    case 'ABSENT':
      return 'bg-red-100 text-red-700'
    case 'LEAVE':
      return 'bg-amber-100 text-amber-700'
    case 'MAKEUP':
      return 'bg-blue-100 text-blue-700'
    default:
      return 'bg-gray-100 text-gray-700'
  }
}

const getAttendanceStatusText = (status: string) => {
  switch (status) {
    case 'PRESENT':
      return '出勤'
    case 'ABSENT':
      return '缺勤'
    case 'LEAVE':
      return '请假'
    case 'MAKEUP':
      return '补课'
    default:
      return '待处理'
  }
}
</script>
