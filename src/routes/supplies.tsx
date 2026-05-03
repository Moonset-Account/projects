import { createSignal, For, Show, createResource } from 'solid-js'
import { Supply, SupplyPackage, SupplyBatch, DeductionLog } from '@prisma/client'
import Drawer from '~/components/Drawer'
import Loading from '~/components/ui/Loading'
import Empty from '~/components/ui/Empty'
import ErrorComponent from '~/components/ui/Error'

type SupplyWithStock = Supply & {
  totalStock: number
  isLowStock: boolean
  batches: SupplyBatch[]
}

type PackageWithItems = SupplyPackage & {
  items: any[]
  deductionLogs: any[]
}

export default function SuppliesPage() {
  const [selectedTab, setSelectedTab] = createSignal<'packages' | 'inventory' | 'deductions'>('packages')
  const [selectedPackage, setSelectedPackage] = createSignal<PackageWithItems | null>(null)
  const [selectedSupply, setSelectedSupply] = createSignal<SupplyWithStock | null>(null)
  const [showDeductionModal, setShowDeductionModal] = createSignal(false)
  const [isLoading, setIsLoading] = createSignal(false)
  const [error, setError] = createSignal<string | null>(null)
  const [insufficientSupplies, setInsufficientSupplies] = createSignal<any[]>([])

  const [deductionForm, setDeductionForm] = createSignal({
    packageId: '',
    appointmentId: '',
    notes: '',
  })

  const fetchData = async () => {
    const [suppliesRes, packagesRes, deductionsRes, appointmentsRes] = await Promise.all([
      fetch('/api/supplies'),
      fetch('/api/supply-packages'),
      fetch('/api/deductions?limit=20'),
      fetch('/api/appointments'),
    ])

    return {
      supplies: await suppliesRes.json(),
      packages: await packagesRes.json(),
      deductions: await deductionsRes.json(),
      appointments: (await appointmentsRes.json()).filter((a: any) => 
        ['waiting', 'in-progress', 'scheduled'].includes(a.status)
      ),
    }
  }

  const [data, { mutate, refetch }] = createResource(fetchData)

  const lowStockSupplies = () => (data()?.supplies || []).filter((s: any) => s.isLowStock)

  const handleDeduction = async (e: Event) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setInsufficientSupplies([])

    try {
      const response = await fetch('/api/deductions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          packageId: parseInt(deductionForm().packageId),
          appointmentId: deductionForm().appointmentId ? parseInt(deductionForm().appointmentId) : null,
          notes: deductionForm().notes,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        if (response.status === 409 && result.insufficientSupplies) {
          setInsufficientSupplies(result.insufficientSupplies)
          setError('库存不足')
        } else {
          setError(result.error || '扣减失败')
        }
        return
      }

      setShowDeductionModal(false)
      refetch()
      setDeductionForm({ packageId: '', appointmentId: '', notes: '' })
    } catch (err) {
      setError('网络错误，请重试')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div class="max-w-7xl mx-auto px-4 py-6">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-gray-900 mb-2">耗材管理工作台</h1>
        <p class="text-gray-500 text-sm">管理耗材套餐、库存扣减和库存预警</p>
      </div>

      <Show when={lowStockSupplies().length > 0}>
        <div class="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <div class="flex items-start gap-3">
            <div class="bg-red-100 p-2 rounded-lg">
              <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div class="flex-1">
              <h3 class="font-semibold text-red-800 mb-2">
                低库存预警 ({lowStockSupplies().length} 项)
              </h3>
              <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
                <For each={lowStockSupplies()}>
                  {(supply: any) => (
                    <button
                      onClick={() => setSelectedSupply(supply)}
                      class="bg-white rounded-lg p-3 text-left hover:bg-red-50 transition-colors border border-red-100"
                    >
                      <div class="font-medium text-gray-900">{supply.name}</div>
                      <div class="text-sm mt-1">
                        <span class="text-red-600 font-medium">剩余 {supply.totalStock} {supply.unit}</span>
                        <span class="text-gray-400 ml-1">/ 预警线 {supply.threshold}</span>
                      </div>
                    </button>
                  )}
                </For>
              </div>
            </div>
          </div>
        </div>
      </Show>

      <div class="grid grid-cols-4 gap-4 mb-6">
        <div class="card p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">耗材品类</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">
                {(data()?.supplies || []).length}
              </p>
            </div>
            <div class="bg-blue-100 p-3 rounded-xl">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          </div>
        </div>
        <div class="card p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">耗材套餐</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">
                {(data()?.packages || []).length}
              </p>
            </div>
            <div class="bg-green-100 p-3 rounded-xl">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
          </div>
        </div>
        <div class="card p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">低库存项</p>
              <p class="text-2xl font-bold text-red-600 mt-1">
                {lowStockSupplies().length}
              </p>
            </div>
            <div class="bg-red-100 p-3 rounded-xl">
              <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
          </div>
        </div>
        <div class="card p-4">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">今日扣减</p>
              <p class="text-2xl font-bold text-gray-900 mt-1">
                {(data()?.deductions || []).length}
              </p>
            </div>
            <div class="bg-yellow-100 p-3 rounded-xl">
              <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div class="card mb-6">
        <div class="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50">
          <div class="flex gap-1">
            <button
              onClick={() => setSelectedTab('packages')}
              class={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedTab() === 'packages'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              耗材套餐
            </button>
            <button
              onClick={() => setSelectedTab('inventory')}
              class={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedTab() === 'inventory'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              库存管理
            </button>
            <button
              onClick={() => setSelectedTab('deductions')}
              class={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedTab() === 'deductions'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              扣减记录
            </button>
          </div>
          <button
            onClick={() => setShowDeductionModal(true)}
            class="btn-primary flex items-center gap-2"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            耗材扣减
          </button>
        </div>

        <div class="p-4">
          <Show when={selectedTab() === 'packages'}>
            <Show
              when={(data()?.packages || []).length > 0}
              fallback={<Empty message="暂无耗材套餐" icon="box" />}
            >
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <For each={data()?.packages || []}>
                  {(pkg: PackageWithItems) => (
                    <button
                      onClick={() => setSelectedPackage(pkg)}
                      class="card p-4 text-left hover:border-blue-300 transition-colors"
                    >
                      <div class="flex items-start justify-between">
                        <div>
                          <h3 class="font-semibold text-gray-900">{pkg.name}</h3>
                          <p class="text-sm text-gray-500 mt-1">{pkg.description}</p>
                        </div>
                        <span class="bg-blue-100 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full">
                          {pkg.items?.length || 0} 项
                        </span>
                      </div>
                      <div class="mt-3 flex flex-wrap gap-2">
                        <For each={pkg.items?.slice(0, 3) || []}>
                          {(item: any) => (
                            <span class="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                              {item.supply?.name} x{item.quantity}
                            </span>
                          )}
                        </For>
                        <Show when={(pkg.items?.length || 0) > 3}>
                          <span class="text-xs text-gray-400 px-2 py-1">
                            +{(pkg.items?.length || 0) - 3} 项
                          </span>
                        </Show>
                      </div>
                      <div class="mt-3 text-xs text-gray-500">
                        已使用 {pkg.deductionLogs?.length || 0} 次
                      </div>
                    </button>
                  )}
                </For>
              </div>
            </Show>
          </Show>

          <Show when={selectedTab() === 'inventory'}>
            <Show
              when={(data()?.supplies || []).length > 0}
              fallback={<Empty message="暂无耗材库存" icon="box" />}
            >
              <div class="overflow-x-auto">
                <table class="w-full">
                  <thead>
                    <tr class="border-b border-gray-200">
                      <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">耗材名称</th>
                      <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">编码</th>
                      <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">单位</th>
                      <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">当前库存</th>
                      <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">预警线</th>
                      <th class="text-left py-3 px-4 text-sm font-medium text-gray-500">状态</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100">
                    <For each={data()?.supplies || []}>
                      {(supply: SupplyWithStock) => (
                        <tr
                          onClick={() => setSelectedSupply(supply)}
                          class="hover:bg-gray-50 cursor-pointer transition-colors"
                        >
                          <td class="py-3 px-4">
                            <div class="font-medium text-gray-900">{supply.name}</div>
                            {supply.description && (
                              <div class="text-xs text-gray-500">{supply.description}</div>
                            )}
                          </td>
                          <td class="py-3 px-4 text-sm text-gray-600">{supply.code}</td>
                          <td class="py-3 px-4 text-sm text-gray-600">{supply.unit}</td>
                          <td class="py-3 px-4">
                            <span class={`font-medium ${
                              supply.isLowStock ? 'text-red-600' : 'text-gray-900'
                            }`}>
                              {supply.totalStock}
                            </span>
                          </td>
                          <td class="py-3 px-4 text-sm text-gray-600">{supply.threshold}</td>
                          <td class="py-3 px-4">
                            <span class={`badge ${
                              supply.isLowStock
                                ? 'bg-red-100 text-red-700'
                                : 'bg-green-100 text-green-700'
                            }`}>
                              {supply.isLowStock ? '低库存' : '正常'}
                            </span>
                          </td>
                        </tr>
                      )}
                    </For>
                  </tbody>
                </table>
              </div>
            </Show>
          </Show>

          <Show when={selectedTab() === 'deductions'}>
            <Show
              when={(data()?.deductions || []).length > 0}
              fallback={<Empty message="暂无扣减记录" icon="clock" />}
            >
              <div class="divide-y divide-gray-100">
                <For each={data()?.deductions || []}>
                  {(log: any) => (
                    <div class="py-4">
                      <div class="flex items-center justify-between">
                        <div>
                          <h4 class="font-medium text-gray-900">{log.package?.name}</h4>
                          <p class="text-sm text-gray-500 mt-1">
                            {log.appointment?.patient?.name && `患者: ${log.appointment.patient.name}`}
                            {log.notes && ` · ${log.notes}`}
                          </p>
                        </div>
                        <div class="text-right">
                          <div class="text-sm font-medium text-gray-900">
                            ¥{log.totalPrice?.toFixed(2)}
                          </div>
                          <div class="text-xs text-gray-500">
                            {new Date(log.createdAt).toLocaleString('zh-CN')}
                          </div>
                        </div>
                      </div>
                      <Show when={log.items?.length > 0}>
                        <div class="mt-3 bg-gray-50 rounded-lg p-3">
                          <div class="text-xs text-gray-500 mb-2">扣减明细:</div>
                          <div class="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                            <For each={log.items}>
                              {(item: any) => (
                                <div class="flex justify-between bg-white px-3 py-2 rounded">
                                  <span class="text-gray-600">{item.batch?.supply?.name}</span>
                                  <span class="text-gray-900 font-medium">x{item.quantity}</span>
                                </div>
                              )}
                            </For>
                          </div>
                        </div>
                      </Show>
                    </div>
                  )}
                </For>
              </div>
            </Show>
          </Show>
        </div>
      </div>

      <Show when={lowStockSupplies().length > 0}>
        <div class="card">
          <div class="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <h2 class="font-semibold text-gray-900">采购建议</h2>
          </div>
          <div class="p-4">
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 class="font-medium text-blue-800 mb-3">建议采购清单</h3>
              <div class="space-y-3">
                <For each={lowStockSupplies()}>
                  {(supply: any) => (
                    <div class="bg-white rounded-lg p-3 flex items-center justify-between">
                      <div>
                        <div class="font-medium text-gray-900">{supply.name}</div>
                        <div class="text-sm text-gray-500">
                          当前库存: {supply.totalStock} {supply.unit} · 预警线: {supply.threshold}
                        </div>
                      </div>
                      <div class="text-right">
                        <div class="text-sm text-gray-600">建议采购量</div>
                        <div class="text-lg font-semibold text-blue-600">
                          {Math.max(supply.threshold * 2 - supply.totalStock, supply.threshold)} {supply.unit}
                        </div>
                      </div>
                    </div>
                  )}
                </For>
              </div>
              <div class="mt-4 pt-3 border-t border-blue-200 text-sm text-blue-700">
                <p>💡 建议按预警线的 2 倍进行采购，确保库存安全。</p>
              </div>
            </div>
          </div>
        </div>
      </Show>

      <Drawer
        isOpen={showDeductionModal()}
        onClose={() => {
          setShowDeductionModal(false)
          setError(null)
          setInsufficientSupplies([])
        }}
        title="耗材扣减"
      >
        <form onSubmit={handleDeduction} class="space-y-4">
          <Show when={error()}>
            <div class="bg-red-50 border border-red-200 rounded-lg p-4">
              <p class="font-medium text-red-700">{error()}</p>
              <Show when={insufficientSupplies().length > 0}>
                <div class="mt-2 space-y-2">
                  <For each={insufficientSupplies()}>
                    {(item: any) => (
                      <div class="text-sm text-red-600">
                        {item.supplyName}: 需要 {item.required}，可用 {item.available}
                      </div>
                    )}
                  </For>
                </div>
              </Show>
            </div>
          </Show>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">耗材套餐 *</label>
            <select
              value={deductionForm().packageId}
              onChange={(e) => setDeductionForm({ ...deductionForm(), packageId: e.target.value })}
              class="select"
              required
            >
              <option value="">请选择套餐</option>
              <For each={data()?.packages || []}>
                {(pkg: any) => (
                  <option value={pkg.id}>{pkg.name}</option>
                )}
              </For>
            </select>
          </div>

          <Show when={deductionForm().packageId}>
            {(pkgId) => {
              const pkg = (data()?.packages || []).find((p: any) => p.id === parseInt(pkgId()))
              return pkg ? (
                <div class="bg-gray-50 rounded-lg p-4">
                  <h4 class="font-medium text-gray-700 mb-2">套餐包含:</h4>
                  <div class="space-y-2">
                    <For each={pkg.items || []}>
                      {(item: any) => {
                        const supply = (data()?.supplies || []).find((s: any) => s.id === item.supplyId)
                        const available = supply?.totalStock || 0
                        const isEnough = available >= item.quantity
                        return (
                          <div class="flex justify-between items-center text-sm">
                            <span class="text-gray-600">{item.supply?.name}</span>
                            <span class={`${isEnough ? 'text-green-600' : 'text-red-600'}`}>
                              {item.quantity} / {available}
                              {!isEnough && ' (不足)'}
                            </span>
                          </div>
                        )
                      }}
                    </For>
                  </div>
                </div>
              ) : null
            }}
          </Show>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">关联预约 (可选)</label>
            <select
              value={deductionForm().appointmentId}
              onChange={(e) => setDeductionForm({ ...deductionForm(), appointmentId: e.target.value })}
              class="select"
            >
              <option value="">不关联预约</option>
              <For each={data()?.appointments || []}>
                {(app: any) => (
                  <option value={app.id}>
                    {app.patient?.name} - {app.treatment?.name || '预约'}
                  </option>
                )}
              </For>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">备注</label>
            <textarea
              value={deductionForm().notes}
              onChange={(e) => setDeductionForm({ ...deductionForm(), notes: e.target.value })}
              rows={3}
              class="input"
              placeholder="输入扣减说明..."
            />
          </div>

          <div class="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => {
                setShowDeductionModal(false)
                setError(null)
                setInsufficientSupplies([])
              }}
              class="btn-secondary"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={isLoading() || !deductionForm().packageId}
              class="btn-primary flex items-center gap-2"
            >
              <Show when={isLoading()}>
                <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              </Show>
              确认扣减
            </button>
          </div>
        </form>
      </Drawer>

      <Drawer
        isOpen={!!selectedPackage()}
        onClose={() => setSelectedPackage(null)}
        title="套餐详情"
      >
        <Show when={selectedPackage()}>
          {(pkg) => (
            <div class="space-y-6">
              <div>
                <h3 class="text-lg font-semibold text-gray-900">{pkg().name}</h3>
                <p class="text-gray-500 mt-1">{pkg().description}</p>
              </div>

              <div class="border-t border-gray-200 pt-4">
                <h4 class="font-medium text-gray-900 mb-3">套餐内容</h4>
                <div class="space-y-2">
                  <For each={pkg().items || []}>
                    {(item: any) => (
                      <div class="bg-gray-50 rounded-lg p-3 flex justify-between items-center">
                        <div>
                          <div class="font-medium text-gray-900">{item.supply?.name}</div>
                          <div class="text-sm text-gray-500">{item.supply?.code}</div>
                        </div>
                        <div class="text-right">
                          <div class="font-medium text-gray-900">x{item.quantity}</div>
                          <div class="text-sm text-gray-500">{item.supply?.unit}</div>
                        </div>
                      </div>
                    )}
                  </For>
                </div>
              </div>

              <Show when={(pkg().deductionLogs?.length || 0) > 0}>
                <div class="border-t border-gray-200 pt-4">
                  <h4 class="font-medium text-gray-900 mb-3">使用记录</h4>
                  <div class="space-y-2 max-h-64 overflow-y-auto">
                    <For each={pkg().deductionLogs || []}>
                      {(log: any) => (
                        <div class="bg-gray-50 rounded-lg p-3">
                          <div class="flex justify-between items-center">
                            <span class="font-medium text-gray-900">
                              {log.appointment?.patient?.name || '无关联患者'}
                            </span>
                            <span class="text-sm text-gray-500">
                              {new Date(log.createdAt).toLocaleString('zh-CN')}
                            </span>
                          </div>
                          <Show when={log.items?.length > 0}>
                            <div class="mt-2 text-xs text-gray-500 flex flex-wrap gap-2">
                              <For each={log.items}>
                                {(item: any) => (
                                  <span class="bg-white px-2 py-1 rounded">
                                    {item.batch?.supply?.name} x{item.quantity}
                                  </span>
                                )}
                              </For>
                            </div>
                          </Show>
                        </div>
                      )}
                    </For>
                  </div>
                </div>
              </Show>
            </div>
          )}
        </Show>
      </Drawer>

      <Drawer
        isOpen={!!selectedSupply()}
        onClose={() => setSelectedSupply(null)}
        title="耗材详情"
      >
        <Show when={selectedSupply()}>
          {(supply) => (
            <div class="space-y-6">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="text-lg font-semibold text-gray-900">{supply().name}</h3>
                  <p class="text-gray-500 mt-1">{supply().code}</p>
                </div>
                <span class={`badge ${
                  supply().isLowStock
                    ? 'bg-red-100 text-red-700'
                    : 'bg-green-100 text-green-700'
                }`}>
                  {supply().isLowStock ? '低库存' : '正常'}
                </span>
              </div>

              <div class="grid grid-cols-2 gap-4">
                <div class="bg-gray-50 rounded-lg p-4">
                  <p class="text-sm text-gray-500">当前库存</p>
                  <p class={`text-2xl font-bold mt-1 ${
                    supply().isLowStock ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {supply().totalStock}
                  </p>
                  <p class="text-sm text-gray-500">{supply().unit}</p>
                </div>
                <div class="bg-gray-50 rounded-lg p-4">
                  <p class="text-sm text-gray-500">预警线</p>
                  <p class="text-2xl font-bold text-gray-900 mt-1">{supply().threshold}</p>
                  <p class="text-sm text-gray-500">{supply().unit}</p>
                </div>
              </div>

              <Show when={supply().description}>
                <div class="border-t border-gray-200 pt-4">
                  <h4 class="font-medium text-gray-900 mb-2">描述</h4>
                  <p class="text-gray-600 bg-gray-50 p-3 rounded-lg">{supply().description}</p>
                </div>
              </Show>

              <div class="border-t border-gray-200 pt-4">
                <h4 class="font-medium text-gray-900 mb-3">批次库存</h4>
                <Show
                  when={(supply().batches?.length || 0) > 0}
                  fallback={<p class="text-gray-500 text-sm">暂无批次记录</p>}
                >
                  <div class="space-y-2">
                    <For each={supply().batches || []}>
                      {(batch: SupplyBatch) => (
                        <div class="bg-gray-50 rounded-lg p-3">
                          <div class="flex justify-between items-center">
                            <span class="font-medium text-gray-900">批次: {batch.batchNo}</span>
                            <span class={`font-medium ${
                              batch.quantity === 0 ? 'text-gray-400' :
                              batch.quantity <= 5 ? 'text-red-600' : 'text-green-600'
                            }`}>
                              {batch.quantity} {supply().unit}
                            </span>
                          </div>
                          <div class="text-xs text-gray-500 mt-1 flex gap-4">
                            <span>入库: {new Date(batch.receivedAt).toLocaleDateString('zh-CN')}</span>
                            <span>单价: ¥{batch.price.toFixed(2)}</span>
                          </div>
                        </div>
                      )}
                    </For>
                  </div>
                </Show>
              </div>

              <Show when={supply().isLowStock}>
                <div class="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h4 class="font-medium text-red-800 mb-2">采购建议</h4>
                  <p class="text-red-700">
                    建议采购 <span class="font-bold">{
                      Math.max(supply().threshold * 2 - supply().totalStock, supply().threshold)
                    }</span> {supply().unit}
                  </p>
                  <p class="text-sm text-red-600 mt-1">
                    (按预警线 2 倍采购，确保库存安全)
                  </p>
                </div>
              </Show>
            </div>
          )}
        </Show>
      </Drawer>
    </div>
  )
}
