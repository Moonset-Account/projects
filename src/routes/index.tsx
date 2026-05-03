import { createSignal, For, Show, createResource } from 'solid-js'
import { Doctor, Chair, Patient, Treatment, Appointment, DeductionLog } from '@prisma/client'
import Drawer from '~/components/Drawer'
import Loading from '~/components/ui/Loading'
import Empty from '~/components/ui/Empty'
import ErrorComponent from '~/components/ui/Error'

type DeductionLogWithRelations = DeductionLog & {
  package?: any
  items?: any[]
}

type AppointmentWithRelations = Appointment & {
  doctor: Doctor
  chair: Chair
  patient: Patient
  treatment?: Treatment | null
  deductionLogs?: DeductionLogWithRelations[]
}

export default function SchedulePage() {
  const [selectedDate, setSelectedDate] = createSignal(new Date().toISOString().split('T')[0])
  const [selectedDoctor, setSelectedDoctor] = createSignal<number | null>(null)
  const [selectedAppointment, setSelectedAppointment] = createSignal<AppointmentWithRelations | null>(null)
  const [showAddModal, setShowAddModal] = createSignal(false)
  const [showConflictAlert, setShowConflictAlert] = createSignal(false)
  const [conflicts, setConflicts] = createSignal<any[]>([])
  const [isLoading, setIsLoading] = createSignal(false)
  const [error, setError] = createSignal<string | null>(null)

  const [formData, setFormData] = createSignal({
    patientId: '',
    doctorId: '',
    chairId: '',
    treatmentId: '',
    date: selectedDate(),
    startTime: '09:00',
    endTime: '09:30',
    notes: '',
  })

  const fetchData = async () => {
    const date = selectedDate()
    const doctorId = selectedDoctor()

    const [doctorsRes, chairsRes, patientsRes, treatmentsRes, appointmentsRes] = await Promise.all([
      fetch('/api/doctors'),
      fetch('/api/chairs'),
      fetch('/api/patients'),
      fetch('/api/treatments'),
      fetch(`/api/appointments?date=${date}${doctorId ? `&doctorId=${doctorId}` : ''}`),
    ])

    return {
      doctors: await doctorsRes.json(),
      chairs: await chairsRes.json(),
      patients: await patientsRes.json(),
      treatments: await treatmentsRes.json(),
      appointments: await appointmentsRes.json(),
      date,
      doctorId,
    }
  }

  const [data, { mutate, refetch }] = createResource(fetchData)

  const timeSlots = []
  for (let hour = 8; hour < 18; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      timeSlots.push({
        value: `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
        label: `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`,
      })
    }
  }

  const appointmentsByChair = (chairId: number) => {
    const apps = data()?.appointments || []
    return apps.filter((app: any) => app.chairId === chairId)
  }

  const getAppointmentStyle = (appointment: any) => {
    const startHour = appointment.startTime.getHours?.() || new Date(appointment.startTime).getHours()
    const startMinute = appointment.startTime.getMinutes?.() || new Date(appointment.startTime).getMinutes()
    const endHour = appointment.endTime.getHours?.() || new Date(appointment.endTime).getHours()
    const endMinute = appointment.endTime.getMinutes?.() || new Date(appointment.endTime).getMinutes()

    const startPercent = ((startHour - 8) * 60 + startMinute) / (10 * 60) * 100
    const duration = ((endHour - startHour) * 60 + (endMinute - startMinute)) / (10 * 60) * 100

    return {
      left: `${startPercent}%`,
      width: `${duration}%`,
      'background-color': appointment.doctor?.color || '#3B82F6',
    }
  }

  const formatTime = (date: any) => {
    const d = new Date(date)
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
  }

  const handleSubmit = async (e: Event) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setShowConflictAlert(false)

    try {
      const startDateTime = new Date(`${formData().date}T${formData().startTime}:00`)
      const endDateTime = new Date(`${formData().date}T${formData().endTime}:00`)

      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: parseInt(formData().patientId),
          doctorId: parseInt(formData().doctorId),
          chairId: parseInt(formData().chairId),
          treatmentId: formData().treatmentId ? parseInt(formData().treatmentId) : null,
          date: formData().date,
          startTime: startDateTime.toISOString(),
          endTime: endDateTime.toISOString(),
          notes: formData().notes,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        if (response.status === 409 && result.conflicts) {
          setConflicts(result.conflicts)
          setShowConflictAlert(true)
        } else {
          setError(result.error || '创建预约失败')
        }
        return
      }

      setShowAddModal(false)
      refetch()
    } catch (err) {
      setError('网络错误，请重试')
    } finally {
      setIsLoading(false)
    }
  }

  const updateAppointmentStatus = async (appointmentId: number, status: string) => {
    try {
      const response = await fetch(`/api/appointments?id=${appointmentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })

      if (response.ok) {
        refetch()
        setSelectedAppointment(null)
      }
    } catch (err) {
      console.error('更新状态失败:', err)
    }
  }

  return (
    <div class="max-w-7xl mx-auto px-4 py-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900 mb-2">椅位排班工作台</h1>
        <p class="text-gray-500 text-sm">管理患者预约、椅位排班和医生安排</p>
      </div>

      <div class="card p-4 mb-6">
        <div class="flex flex-wrap items-center gap-4">
          <div class="flex items-center gap-2">
            <label class="text-sm font-medium text-gray-700">日期：</label>
            <input
              type="date"
              value={selectedDate()}
              onChange={(e) => {
                setSelectedDate(e.target.value)
                setFormData({ ...formData(), date: e.target.value })
                refetch()
              }}
              class="input w-44"
            />
          </div>
          <div class="flex items-center gap-2">
            <label class="text-sm font-medium text-gray-700">医生筛选：</label>
            <select
              value={selectedDoctor() || ''}
              onChange={(e) => {
                setSelectedDoctor(e.target.value ? parseInt(e.target.value) : null)
                refetch()
              }}
              class="select w-40"
            >
              <option value="">全部医生</option>
              <For each={data()?.doctors || []}>
                {(doctor: any) => (
                  <option value={doctor.id}>{doctor.name}</option>
                )}
              </For>
            </select>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            class="btn-primary ml-auto flex items-center gap-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            新建预约
          </button>
        </div>
      </div>

      <div class="grid grid-cols-4 gap-4 mb-6">
        <div class="card p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">今日预约</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">
                {(data()?.appointments || []).length}
              </p>
            </div>
            <div class="bg-blue-100 p-3 rounded-xl">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>
        <div class="card p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">候诊中</p>
              <p class="text-2xl font-bold text-yellow-600 mt-1">
                {(data()?.appointments || []).filter((a: any) => a.status === 'waiting').length}
              </p>
            </div>
            <div class="bg-yellow-100 p-3 rounded-xl">
              <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
        <div class="card p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">治疗中</p>
              <p class="text-2xl font-bold text-green-600 mt-1">
                {(data()?.appointments || []).filter((a: any) => a.status === 'in-progress').length}
              </p>
            </div>
            <div class="bg-green-100 p-3 rounded-xl">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
        <div class="card p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">已完成</p>
              <p class="text-2xl font-bold text-gray-600 mt-1">
                {(data()?.appointments || []).filter((a: any) => a.status === 'completed').length}
              </p>
            </div>
            <div class="bg-gray-100 p-3 rounded-xl">
              <svg class="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div class="card overflow-hidden">
        <div class="px-4 py-3 border-b border-gray-200 bg-gray-50">
          <h2 class="font-semibold text-gray-900">椅位时间轴</h2>
        </div>
        <div class="overflow-x-auto timeline-scroll">
          <div class="min-w-[800px]">
            <div class="grid grid-cols-[120px_1fr] border-b border-gray-200">
              <div class="px-4 py-3 bg-gray-50 font-medium text-sm text-gray-700 border-r border-gray-200">
                椅位
              </div>
              <div class="grid grid-cols-10 gap-0">
                <For each={[8, 9, 10, 11, 12, 13, 14, 15, 16, 17]}>
                  {(hour) => (
                    <div class="px-2 py-3 text-center text-sm text-gray-500 border-l border-gray-100">
                      {hour}:00
                    </div>
                  )}
                </For>
              </div>
            </div>

            <Show
              when={(data()?.chairs || []).length > 0}
              fallback={<Empty message="暂无椅位数据" icon="clock" />}
            >
              <For each={data()?.chairs || []}>
                {(chair: any) => (
                  <div class="grid grid-cols-[120px_1fr] border-b border-gray-100">
                    <div class="px-4 py-4 bg-gray-50 border-r border-gray-200">
                      <div class="font-medium text-gray-900">{chair.name}</div>
                      <div class="text-xs text-gray-500 mt-0.5">{chair.room}</div>
                    </div>
                    <div class="relative py-4 px-2">
                      <div class="absolute inset-0 grid grid-cols-10">
                        <For each={Array.from({ length: 10 })}>
                          {() => <div class="border-l border-gray-100"></div>}
                        </For>
                      </div>
                      <div class="relative h-12">
                        <For each={appointmentsByChair(chair.id)}>
                          {(appointment: any) => (
                            <button
                              onClick={() => setSelectedAppointment(appointment)}
                              class="absolute top-0 bottom-0 rounded-lg shadow-sm border cursor-pointer hover:shadow-md transition-shadow overflow-hidden"
                              style={getAppointmentStyle(appointment)}
                            >
                              <div class="h-full flex flex-col justify-center px-2 text-white text-xs">
                                <div class="font-medium truncate">{appointment.patient?.name}</div>
                                <div class="opacity-90 truncate">
                                  {appointment.treatment?.name || '预约'}
                                </div>
                              </div>
                            </button>
                          )}
                        </For>
                      </div>
                    </div>
                  </div>
                )}
              </For>
            </Show>
          </div>
        </div>
      </div>

      <div class="card mt-6">
        <div class="px-4 py-3 border-b border-gray-200 bg-gray-50">
          <h2 class="font-semibold text-gray-900">今日预约列表</h2>
        </div>
        <div class="divide-y divide-gray-100">
          <Show
            when={(data()?.appointments || []).length > 0}
            fallback={<Empty message="今日暂无预约" icon="calendar" />}
          >
            <For each={data()?.appointments || []}>
              {(appointment: any) => (
                <div
                  class="px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors flex items-center justify-between"
                  onClick={() => setSelectedAppointment(appointment)}
                >
                  <div class="flex items-center gap-4">
                    <div class="w-12 h-12 rounded-full flex items-center justify-center text-white font-medium"
                      style={{ 'background-color': appointment.doctor?.color }}>
                      {appointment.patient?.name?.charAt(0)}
                    </div>
                    <div>
                      <div class="flex items-center gap-2">
                        <span class="font-medium text-gray-900">{appointment.patient?.name}</span>
                        <span class={`badge border ${statusColors[appointment.status]}`}>
                          {statusLabels[appointment.status]}
                        </span>
                      </div>
                      <div class="text-sm text-gray-500 mt-0.5">
                        {appointment.treatment?.name || '常规预约'} · {appointment.doctor?.name} · {appointment.chair?.name}
                      </div>
                    </div>
                  </div>
                  <div class="text-right">
                    <div class="font-medium text-gray-900">
                      {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}
                    </div>
                    <div class="text-sm text-gray-500">
                      {appointment.patient?.age ? `${appointment.patient.age}岁` : ''}
                      {appointment.patient?.gender ? ` · ${appointment.patient.gender}` : ''}
                    </div>
                  </div>
                </div>
              )}
            </For>
          </Show>
        </div>
      </div>

      <Drawer
        isOpen={showAddModal()}
        onClose={() => setShowAddModal(false)}
        title="新建预约"
      >
        <form onSubmit={handleSubmit} class="space-y-4">
          <Show when={showConflictAlert()}>
            <div class="bg-red-50 border border-red-200 rounded-lg p-4">
              <div class="flex items-start gap-2">
                <svg class="w-5 h-5 text-red-500 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div>
                  <p class="font-medium text-red-700">预约冲突</p>
                  <div class="mt-2 space-y-2">
                    <For each={conflicts()}>
                      {(conflict: any) => (
                        <div class="bg-white rounded p-2 text-sm">
                          <span class="text-red-600 font-medium">{conflict.conflictType}冲突</span>
                          <p class="text-gray-600 mt-1">
                            {conflict.patient} · {conflict.doctor} · {conflict.chair}
                          </p>
                          <p class="text-gray-500 text-xs mt-0.5">
                            {formatTime(conflict.startTime)} - {formatTime(conflict.endTime)}
                          </p>
                        </div>
                      )}
                    </For>
                  </div>
                </div>
              </div>
            </div>
          </Show>

          <Show when={error()}>
            <div class="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
              {error()}
            </div>
          </Show>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">患者 *</label>
            <select
              value={formData().patientId}
              onChange={(e) => setFormData({ ...formData(), patientId: e.target.value })}
              class="select"
              required
            >
              <option value="">请选择患者</option>
              <For each={data()?.patients || []}>
                {(patient: any) => (
                  <option value={patient.id}>
                    {patient.name} {patient.age ? `(${patient.age}岁)` : ''}
                  </option>
                )}
              </For>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">医生 *</label>
              <select
                value={formData().doctorId}
                onChange={(e) => setFormData({ ...formData(), doctorId: e.target.value })}
                class="select"
                required
              >
                <option value="">请选择医生</option>
                <For each={data()?.doctors || []}>
                  {(doctor: any) => (
                    <option value={doctor.id}>
                      {doctor.name} - {doctor.specialty}
                    </option>
                  )}
                </For>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">椅位 *</label>
              <select
                value={formData().chairId}
                onChange={(e) => setFormData({ ...formData(), chairId: e.target.value })}
                class="select"
                required
              >
                <option value="">请选择椅位</option>
                <For each={data()?.chairs || []}>
                  {(chair: any) => (
                    <option value={chair.id}>
                      {chair.name} ({chair.room})
                    </option>
                  )}
                </For>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">治疗项目</label>
            <select
              value={formData().treatmentId}
              onChange={(e) => {
                setFormData({ ...formData(), treatmentId: e.target.value })
                if (e.target.value) {
                  const treatment = (data()?.treatments || []).find((t: any) => t.id === parseInt(e.target.value))
                  if (treatment) {
                    const start = parseInt(formData().startTime.split(':')[0])
                    const startMin = parseInt(formData().startTime.split(':')[1])
                    const totalMinutes = start * 60 + startMin + treatment.duration
                    const endHour = Math.floor(totalMinutes / 60)
                    const endMin = totalMinutes % 60
                    setFormData({
                      ...formData(),
                      treatmentId: e.target.value,
                      endTime: `${endHour.toString().padStart(2, '0')}:${endMin.toString().padStart(2, '0')}`,
                    })
                  }
                }
              }}
              class="select"
            >
              <option value="">请选择治疗项目</option>
              <For each={data()?.treatments || []}>
                {(treatment: any) => (
                  <option value={treatment.id}>
                    {treatment.name} ({treatment.duration}分钟)
                  </option>
                )}
              </For>
            </select>
          </div>

          <div class="grid grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">日期</label>
              <input
                type="date"
                value={formData().date}
                onChange={(e) => setFormData({ ...formData(), date: e.target.value })}
                class="input"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">开始时间</label>
              <select
                value={formData().startTime}
                onChange={(e) => setFormData({ ...formData(), startTime: e.target.value })}
                class="select"
              >
                <For each={timeSlots}>
                  {(slot) => <option value={slot.value}>{slot.label}</option>}
                </For>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">结束时间</label>
              <select
                value={formData().endTime}
                onChange={(e) => setFormData({ ...formData(), endTime: e.target.value })}
                class="select"
              >
                <For each={timeSlots}>
                  {(slot) => <option value={slot.value}>{slot.label}</option>}
                </For>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">备注</label>
            <textarea
              value={formData().notes}
              onChange={(e) => setFormData({ ...formData(), notes: e.target.value })}
              rows={3}
              class="input"
              placeholder="输入备注信息..."
            />
          </div>

          <div class="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => {
                setShowAddModal(false)
                setShowConflictAlert(false)
                setError(null)
              }}
              class="btn-secondary"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={isLoading()}
              class="btn-primary flex items-center gap-2"
            >
              <Show when={isLoading()}>
                <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              </Show>
              确认预约
            </button>
          </div>
        </form>
      </Drawer>

      <Drawer
        isOpen={!!selectedAppointment()}
        onClose={() => setSelectedAppointment(null)}
        title="预约详情"
        footer={
          <Show when={selectedAppointment()}>
            {(appointment) => (
              <div class="flex justify-between">
                <div class="flex gap-2">
                  <Show when={appointment().status === 'scheduled'}>
                    <button
                      onClick={() => updateAppointmentStatus(appointment().id, 'waiting')}
                      class="btn-secondary"
                    >
                      开始候诊
                    </button>
                  </Show>
                  <Show when={appointment().status === 'waiting'}>
                    <button
                      onClick={() => updateAppointmentStatus(appointment().id, 'in-progress')}
                      class="btn-primary"
                    >
                      开始治疗
                    </button>
                  </Show>
                  <Show when={appointment().status === 'in-progress'}>
                    <button
                      onClick={() => updateAppointmentStatus(appointment().id, 'completed')}
                      class="btn-primary"
                    >
                      完成治疗
                    </button>
                  </Show>
                </div>
                <Show when={['scheduled', 'waiting', 'in-progress'].includes(appointment().status)}>
                  <button
                    onClick={() => updateAppointmentStatus(appointment().id, 'cancelled')}
                    class="btn-danger"
                  >
                    取消预约
                  </button>
                </Show>
              </div>
            )}
          </Show>
        }
      >
        <Show when={selectedAppointment()}>
          {(appointment) => (
            <div class="space-y-6">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <div
                    class="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-medium"
                    style={{ 'background-color': appointment().doctor?.color }}
                  >
                    {appointment().patient?.name?.charAt(0)}
                  </div>
                  <div>
                    <h3 class="text-lg font-semibold text-gray-900">{appointment().patient?.name}</h3>
                    <p class="text-sm text-gray-500">
                      {appointment().patient?.age ? `${appointment().patient.age}岁` : ''}
                      {appointment().patient?.gender ? ` · ${appointment().patient.gender}` : ''}
                    </p>
                  </div>
                </div>
                <span class={`badge border ${statusColors[appointment().status]}`}>
                  {statusLabels[appointment().status]}
                </span>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="bg-gray-50 rounded-lg p-4">
                  <p class="text-sm text-gray-500 mb-1">医生</p>
                  <p class="font-medium text-gray-900">{appointment().doctor?.name}</p>
                  <p class="text-sm text-gray-500">{appointment().doctor?.specialty}</p>
                </div>
                <div class="bg-gray-50 rounded-lg p-4">
                  <p class="text-sm text-gray-500 mb-1">椅位</p>
                  <p class="font-medium text-gray-900">{appointment().chair?.name}</p>
                  <p class="text-sm text-gray-500">{appointment().chair?.room}</p>
                </div>
              </div>

              <div class="bg-blue-50 rounded-lg p-4">
                <p class="text-sm text-blue-600 mb-1">治疗项目</p>
                <p class="font-medium text-blue-900">
                  {appointment().treatment?.name || '未指定'}
                </p>
                <Show when={appointment().treatment}>
                  <p class="text-sm text-blue-600">
                    预计 {appointment().treatment?.duration} 分钟
                  </p>
                </Show>
              </div>

              <div class="border-t border-gray-200 pt-4">
                <h4 class="font-medium text-gray-900 mb-3">时间信息</h4>
                <div class="space-y-2 text-sm">
                  <div class="flex justify-between">
                    <span class="text-gray-500">预约日期</span>
                    <span class="text-gray-900">
                      {new Date(appointment().date).toLocaleDateString('zh-CN')}
                    </span>
                  </div>
                  <div class="flex justify-between">
                    <span class="text-gray-500">预约时间</span>
                    <span class="text-gray-900">
                      {formatTime(appointment().startTime)} - {formatTime(appointment().endTime)}
                    </span>
                  </div>
                </div>
              </div>

              <Show when={appointment().notes}>
                <div class="border-t border-gray-200 pt-4">
                  <h4 class="font-medium text-gray-900 mb-2">备注</h4>
                  <p class="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                    {appointment().notes}
                  </p>
                </div>
              </Show>

              <Show when={(appointment().deductionLogs || []).length > 0}>
                <div class="border-t border-gray-200 pt-4">
                  <h4 class="font-medium text-gray-900 mb-3">耗材扣减记录</h4>
                  <For each={appointment().deductionLogs || []}>
                    {(log: any) => (
                      <div class="bg-gray-50 rounded-lg p-3 mb-2">
                        <div class="flex justify-between items-center">
                          <span class="font-medium text-gray-900">{log.package?.name}</span>
                          <span class="text-sm text-gray-500">
                            {new Date(log.createdAt).toLocaleString('zh-CN')}
                          </span>
                        </div>
                        <div class="mt-2 text-sm text-gray-600">
                          <For each={log.items || []}>
                            {(item: any) => (
                              <div class="flex justify-between">
                                <span>{item.batch?.supply?.name}</span>
                                <span>x{item.quantity}</span>
                              </div>
                            )}
                          </For>
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </Show>
            </div>
          )}
        </Show>
      </Drawer>
    </div>
  )
}

const statusColors: Record<string, string> = {
  'scheduled': 'bg-blue-100 text-blue-700 border-blue-200',
  'waiting': 'bg-yellow-100 text-yellow-700 border-yellow-200',
  'in-progress': 'bg-green-100 text-green-700 border-green-200',
  'completed': 'bg-gray-100 text-gray-600 border-gray-200',
  'cancelled': 'bg-red-50 text-red-500 border-red-200',
}

const statusLabels: Record<string, string> = {
  'scheduled': '已预约',
  'waiting': '候诊中',
  'in-progress': '治疗中',
  'completed': '已完成',
  'cancelled': '已取消',
}
