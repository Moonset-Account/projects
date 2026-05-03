import { useState, useCallback } from 'react'
import {
  Users,
  Bike,
  CheckSquare,
  Camera,
  FileText,
  Check,
  X,
  Plus,
  Minus,
  Trash2,
  Save,
  AlertCircle,
} from 'lucide-react'
import {
  useTechnicians,
  useCustomers,
  useVehicles,
  useFaultCategories,
  useParts,
} from '@/hooks/useData'
import { dbManager } from '@/lib/database'
import { generateId, generateOrderNumber, formatCurrency } from '@/utils/format'
import { cn } from '@/utils/cn'
import { Loading } from '@/components/ui/Loading'
import { Empty } from '@/components/ui/Empty'
import { ErrorState } from '@/components/ui/ErrorState'
import type { Customer, Vehicle, FaultItem, Part } from '@/types'

type Step = 'customer' | 'vehicle' | 'faults' | 'parts' | 'photos' | 'summary'

interface SelectedFault {
  item: FaultItem
  quantity: number
  price: number
}

interface SelectedPart {
  part: Part
  quantity: number
  unitPrice: number
}

export function CheckInPage() {
  const [currentStep, setCurrentStep] = useState<Step>('customer')
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null)
  const [selectedTechnicianId, setSelectedTechnicianId] = useState<string>('')
  const [selectedFaults, setSelectedFaults] = useState<SelectedFault[]>([])
  const [selectedParts, setSelectedParts] = useState<SelectedPart[]>([])
  const [description, setDescription] = useState('')
  const [customerNotes, setCustomerNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const { technicians, loading: techLoading } = useTechnicians()
  const { customers, loading: custLoading, error: custError } = useCustomers()
  const { vehicles, loading: vehLoading } = useVehicles(selectedCustomer?.id)
  const { categories, loading: catLoading } = useFaultCategories()
  const { parts, loading: partsLoading } = useParts()

  const handleSelectCustomer = useCallback((customer: Customer) => {
    setSelectedCustomer(customer)
    setSelectedVehicle(null)
  }, [])

  const handleSelectVehicle = useCallback((vehicle: Vehicle) => {
    setSelectedVehicle(vehicle)
  }, [])

  const handleToggleFault = useCallback((item: FaultItem) => {
    setSelectedFaults((prev) => {
      const existing = prev.find((f) => f.item.id === item.id)
      if (existing) {
        return prev.filter((f) => f.item.id !== item.id)
      }
      return [
        ...prev,
        {
          item,
          quantity: 1,
          price: item.defaultPrice,
        },
      ]
    })
  }, [])

  const handleUpdateFault = useCallback(
    (itemId: string, updates: Partial<SelectedFault>) => {
      setSelectedFaults((prev) =>
        prev.map((f) => (f.item.id === itemId ? { ...f, ...updates } : f))
      )
    },
    []
  )

  const handleAddPart = useCallback(
    (part: Part) => {
      setSelectedParts((prev) => {
        const existing = prev.find((p) => p.part.id === part.id)
        if (existing) {
          return prev.map((p) =>
            p.part.id === part.id
              ? { ...p, quantity: Math.min(p.quantity + 1, p.part.stockQuantity) }
              : p
          )
        }
        return [
          ...prev,
          {
            part,
            quantity: 1,
            unitPrice: part.sellingPrice,
          },
        ]
      })
    },
    []
  )

  const handleUpdatePart = useCallback(
    (partId: string, updates: Partial<SelectedPart>) => {
      setSelectedParts((prev) =>
        prev.map((p) => (p.part.id === partId ? { ...p, ...updates } : p))
      )
    },
    []
  )

  const handleRemovePart = useCallback((partId: string) => {
    setSelectedParts((prev) => prev.filter((p) => p.part.id !== partId))
  }, [])

  const laborTotal = selectedFaults.reduce(
    (sum, f) => sum + f.price * f.quantity,
    0
  )
  const partsTotal = selectedParts.reduce(
    (sum, p) => sum + p.unitPrice * p.quantity,
    0
  )
  const totalAmount = laborTotal + partsTotal

  const handleSaveWorkOrder = async () => {
    if (!selectedCustomer || !selectedVehicle || !selectedTechnicianId) return

    setSaving(true)
    try {
      const orderId = generateId('wo')
      const orderNumber = generateOrderNumber()
      const now = new Date().toISOString()

      const defaultStatus = dbManager.execute<{ id: string }>(
        'SELECT id FROM work_order_statuses WHERE isDefault = 1 LIMIT 1'
      )
      const statusId =
        defaultStatus.success && defaultStatus.data?.length
          ? defaultStatus.data[0].id
          : 'status-001'

      dbManager.execute(
        `INSERT INTO work_orders (
          id, orderNumber, customerId, vehicleId, technicianId, statusId,
          createdAt, updatedAt, description, customerNotes, totalAmount,
          isPaid, customerConfirmed
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0)`,
        [
          orderId,
          orderNumber,
          selectedCustomer.id,
          selectedVehicle.id,
          selectedTechnicianId,
          statusId,
          now,
          now,
          description,
          customerNotes,
          totalAmount,
        ]
      )

      for (const fault of selectedFaults) {
        const category = categories.find((c) => c.id === fault.item.categoryId)
        dbManager.execute(
          `INSERT INTO work_order_items (
            id, workOrderId, faultItemId, faultName, categoryName,
            price, quantity, estimatedHours, isCompleted
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`,
          [
            generateId('woi'),
            orderId,
            fault.item.id,
            fault.item.name,
            category?.name || '未分类',
            fault.price,
            fault.quantity,
            fault.item.estimatedHours,
          ]
        )
      }

      for (const part of selectedParts) {
        dbManager.execute(
          `INSERT INTO work_order_parts (
            id, workOrderId, partId, partName, sku,
            quantity, unitPrice, totalPrice, isConsumed
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0)`,
          [
            generateId('wop'),
            orderId,
            part.part.id,
            part.part.name,
            part.part.sku,
            part.quantity,
            part.unitPrice,
            part.unitPrice * part.quantity,
          ]
        )
      }

      await dbManager.saveToIndexedDB()

      setSaveSuccess(true)
      setTimeout(() => {
        setSaveSuccess(false)
        resetForm()
      }, 2000)
    } catch (error) {
      console.error('Failed to save work order:', error)
    } finally {
      setSaving(false)
    }
  }

  const resetForm = () => {
    setCurrentStep('customer')
    setSelectedCustomer(null)
    setSelectedVehicle(null)
    setSelectedTechnicianId('')
    setSelectedFaults([])
    setSelectedParts([])
    setDescription('')
    setCustomerNotes('')
  }

  const steps: { id: Step; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'customer', label: '客户', icon: Users },
    { id: 'vehicle', label: '车辆', icon: Bike },
    { id: 'faults', label: '故障', icon: CheckSquare },
    { id: 'parts', label: '配件', icon: FileText },
    { id: 'photos', label: '照片', icon: Camera },
    { id: 'summary', label: '确认', icon: Check },
  ]

  const currentStepIndex = steps.findIndex((s) => s.id === currentStep)

  const canProceed = () => {
    switch (currentStep) {
      case 'customer':
        return selectedCustomer !== null
      case 'vehicle':
        return selectedVehicle !== null && selectedTechnicianId !== ''
      case 'faults':
        return true
      case 'parts':
        return true
      case 'photos':
        return true
      case 'summary':
        return true
      default:
        return false
    }
  }

  if (techLoading || custLoading) {
    return <Loading text='加载中...' className='py-20' />
  }

  if (custError) {
    return <ErrorState message={custError.message} />
  }

  if (saveSuccess) {
    return (
      <div className='flex flex-col items-center justify-center py-20'>
        <div className='w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-4'>
          <Check className='w-10 h-10 text-green-600' />
        </div>
        <h2 className='text-xl font-semibold text-gray-900 mb-2'>工单创建成功</h2>
        <p className='text-gray-500'>正在跳转...</p>
      </div>
    )
  }

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h2 className='text-xl font-semibold text-gray-900'>维修接车检查</h2>
        <button
          onClick={resetForm}
          className='text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1'
        >
          <X className='w-4 h-4' />
          重置
        </button>
      </div>

      <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-4'>
        <div className='flex items-center justify-between'>
          {steps.map((step, index) => {
            const Icon = step.icon
            const isActive = step.id === currentStep
            const isCompleted = index < currentStepIndex

            return (
              <button
                key={step.id}
                onClick={() => index <= currentStepIndex && setCurrentStep(step.id)}
                disabled={index > currentStepIndex}
                className={cn(
                  'flex flex-col items-center gap-2 relative',
                  index > currentStepIndex && 'opacity-50 cursor-not-allowed'
                )}
              >
                <div
                  className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center transition-colors',
                    isCompleted
                      ? 'bg-green-500 text-white'
                      : isActive
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-400'
                  )}
                >
                  {isCompleted ? (
                    <Check className='w-5 h-5' />
                  ) : (
                    <Icon className='w-5 h-5' />
                  )}
                </div>
                <span
                  className={cn(
                    'text-xs font-medium',
                    isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-400'
                  )}
                >
                  {step.label}
                </span>
              </button>
            )
          })}
        </div>
        <div className='flex mt-4'>
          {steps.slice(0, -1).map((_, index) => (
            <div
              key={index}
              className={cn(
                'flex-1 h-1',
                index < currentStepIndex ? 'bg-green-500' : 'bg-gray-200'
              )}
            />
          ))}
        </div>
      </div>

      <div className='bg-white rounded-xl shadow-sm border border-gray-200'>
        {currentStep === 'customer' && (
          <div className='p-6'>
            <h3 className='text-lg font-medium text-gray-900 mb-4'>选择客户</h3>
            {customers.length === 0 ? (
              <Empty
                icon='users'
                title='暂无客户数据'
                description='请添加新客户信息'
              />
            ) : (
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                {customers.map((customer) => (
                  <button
                    key={customer.id}
                    onClick={() => handleSelectCustomer(customer)}
                    className={cn(
                      'p-4 rounded-lg border-2 text-left transition-all',
                      selectedCustomer?.id === customer.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <div className='flex items-center gap-3'>
                      <div className='w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center'>
                        <Users className='w-5 h-5 text-gray-500' />
                      </div>
                      <div>
                        <p className='font-medium text-gray-900'>{customer.name}</p>
                        <p className='text-sm text-gray-500'>{customer.phone}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {currentStep === 'vehicle' && (
          <div className='p-6 space-y-6'>
            <div>
              <h3 className='text-lg font-medium text-gray-900 mb-4'>选择车辆</h3>
              {vehLoading ? (
                <Loading text='加载车辆信息...' />
              ) : vehicles.length === 0 ? (
                <Empty
                  icon='wrench'
                  title='该客户暂无车辆'
                  description='请添加车辆信息'
                />
              ) : (
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  {vehicles.map((vehicle) => (
                    <button
                      key={vehicle.id}
                      onClick={() => handleSelectVehicle(vehicle)}
                      className={cn(
                        'p-4 rounded-lg border-2 text-left transition-all',
                        selectedVehicle?.id === vehicle.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      <div className='flex items-center gap-3'>
                        <div className='w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center'>
                          <Bike className='w-5 h-5 text-gray-500' />
                        </div>
                        <div>
                          <p className='font-medium text-gray-900'>
                            {vehicle.brand} {vehicle.model}
                          </p>
                          <p className='text-sm text-gray-500'>
                            {vehicle.year}年 · {vehicle.color}
                          </p>
                        </div>
                      </div>
                      {vehicle.lastMaintenanceDate && (
                        <p className='text-xs text-gray-400 mt-2'>
                          上次保养：{vehicle.lastMaintenanceDate}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className='text-lg font-medium text-gray-900 mb-4'>分配技师</h3>
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                {technicians.map((tech) => (
                  <button
                    key={tech.id}
                    onClick={() => setSelectedTechnicianId(tech.id)}
                    className={cn(
                      'p-4 rounded-lg border-2 text-left transition-all',
                      selectedTechnicianId === tech.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <div className='flex items-center gap-3'>
                      <div
                        className={cn(
                          'w-10 h-10 rounded-full flex items-center justify-center',
                          tech.status === 'available'
                            ? 'bg-green-100'
                            : tech.status === 'busy'
                              ? 'bg-yellow-100'
                              : 'bg-gray-100'
                        )}
                      >
                        <Users
                          className={cn(
                            'w-5 h-5',
                            tech.status === 'available'
                              ? 'text-green-600'
                              : tech.status === 'busy'
                                ? 'text-yellow-600'
                                : 'text-gray-400'
                          )}
                        />
                      </div>
                      <div>
                        <p className='font-medium text-gray-900'>{tech.name}</p>
                        <p className='text-sm text-gray-500'>
                          {tech.status === 'available'
                            ? '空闲'
                            : tech.status === 'busy'
                              ? '忙碌'
                              : '休息'}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h3 className='text-lg font-medium text-gray-900 mb-4'>问题描述</h3>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder='请输入客户描述的问题...'
                className='w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none'
                rows={3}
              />
            </div>
          </div>
        )}

        {currentStep === 'faults' && (
          <div className='p-6'>
            <h3 className='text-lg font-medium text-gray-900 mb-4'>选择故障项目</h3>
            {catLoading ? (
              <Loading text='加载故障项目...' />
            ) : (
              <div className='space-y-6'>
                {categories.map((category) => (
                  <div key={category.id}>
                    <h4 className='text-sm font-medium text-gray-700 mb-3 flex items-center gap-2'>
                      <span className='w-2 h-2 rounded-full bg-blue-500' />
                      {category.name}
                    </h4>
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3'>
                      {category.faults.map((item) => {
                        const selected = selectedFaults.find((f) => f.item.id === item.id)
                        return (
                          <div
                            key={item.id}
                            className={cn(
                              'p-3 rounded-lg border-2 transition-all cursor-pointer',
                              selected
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-200 hover:border-gray-300'
                            )}
                            onClick={() => handleToggleFault(item)}
                          >
                            <div className='flex items-center justify-between'>
                              <span className='font-medium text-gray-900 text-sm'>{item.name}</span>
                              <span className='text-blue-600 font-medium'>
                                {formatCurrency(item.defaultPrice)}
                              </span>
                            </div>
                            <p className='text-xs text-gray-500 mt-1'>
                              预计 {item.estimatedHours} 小时
                            </p>

                            {selected && (
                              <div
                                className='mt-3 pt-3 border-t border-blue-200'
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className='flex items-center justify-between gap-2'>
                                  <label className='text-xs text-gray-600'>数量</label>
                                  <div className='flex items-center gap-2'>
                                    <button
                                      onClick={() =>
                                        handleUpdateFault(item.id, {
                                          quantity: Math.max(1, selected.quantity - 1),
                                        })
                                      }
                                      className='w-6 h-6 rounded bg-white border border-gray-300 flex items-center justify-center'
                                    >
                                      <Minus className='w-3 h-3' />
                                    </button>
                                    <span className='w-8 text-center font-medium'>
                                      {selected.quantity}
                                    </span>
                                    <button
                                      onClick={() =>
                                        handleUpdateFault(item.id, {
                                          quantity: selected.quantity + 1,
                                        })
                                      }
                                      className='w-6 h-6 rounded bg-white border border-gray-300 flex items-center justify-center'
                                    >
                                      <Plus className='w-3 h-3' />
                                    </button>
                                  </div>
                                </div>
                                <div className='flex items-center justify-between gap-2 mt-2'>
                                  <label className='text-xs text-gray-600'>价格</label>
                                  <input
                                    type='number'
                                    value={selected.price}
                                    onChange={(e) =>
                                      handleUpdateFault(item.id, {
                                        price: Number(e.target.value),
                                      })
                                    }
                                    className='w-24 px-2 py-1 text-right border border-gray-300 rounded text-sm'
                                  />
                                </div>
                                <div className='text-right mt-2 text-sm font-medium text-blue-600'>
                                  小计：{formatCurrency(selected.price * selected.quantity)}
                                </div>
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {currentStep === 'parts' && (
          <div className='p-6'>
            <h3 className='text-lg font-medium text-gray-900 mb-4'>选择配件</h3>
            {partsLoading ? (
              <Loading text='加载配件...' />
            ) : (
              <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                <div>
                  <h4 className='text-sm font-medium text-gray-700 mb-3'>配件库存</h4>
                  <div className='space-y-2 max-h-96 overflow-y-auto'>
                    {parts.map((part) => (
                      <div
                        key={part.id}
                        className={cn(
                          'p-3 rounded-lg border transition-all',
                          part.stockQuantity < part.minStock
                            ? 'border-red-200 bg-red-50'
                            : 'border-gray-200'
                        )}
                      >
                        <div className='flex items-center justify-between'>
                          <div>
                            <p className='font-medium text-gray-900 text-sm'>{part.name}</p>
                            <p className='text-xs text-gray-500'>
                              {part.sku} · {part.category}
                            </p>
                          </div>
                          <div className='text-right'>
                            <p className='font-medium text-blue-600'>
                              {formatCurrency(part.sellingPrice)}
                            </p>
                            <p
                              className={cn(
                                'text-xs',
                                part.stockQuantity < part.minStock
                                  ? 'text-red-600'
                                  : 'text-gray-500'
                              )}
                            >
                              库存：{part.stockQuantity}{part.unit}
                              {part.stockQuantity < part.minStock && (
                                <span className='ml-1'>(低库存)</span>
                              )}
                            </p>
                          </div>
                        </div>
                        {part.stockQuantity > 0 && (
                          <button
                            onClick={() => handleAddPart(part)}
                            className='mt-2 w-full py-1.5 text-sm text-blue-600 border border-blue-200 rounded hover:bg-blue-50 transition-colors'
                          >
                            + 添加
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className='text-sm font-medium text-gray-700 mb-3'>已选配件</h4>
                  {selectedParts.length === 0 ? (
                    <Empty
                      icon='package'
                      title='暂无配件'
                      description='从左侧选择需要更换的配件'
                    />
                  ) : (
                    <div className='space-y-2'>
                      {selectedParts.map((sp) => (
                        <div
                          key={sp.part.id}
                          className='p-3 rounded-lg border border-blue-200 bg-blue-50'
                        >
                          <div className='flex items-center justify-between'>
                            <p className='font-medium text-gray-900 text-sm'>{sp.part.name}</p>
                            <button
                              onClick={() => handleRemovePart(sp.part.id)}
                              className='text-red-500 hover:text-red-600'
                            >
                              <Trash2 className='w-4 h-4' />
                            </button>
                          </div>
                          <div className='flex items-center justify-between gap-2 mt-2'>
                            <div className='flex items-center gap-2'>
                              <button
                                onClick={() =>
                                  handleUpdatePart(sp.part.id, {
                                    quantity: Math.max(1, sp.quantity - 1),
                                  })
                                }
                                className='w-6 h-6 rounded bg-white border border-gray-300 flex items-center justify-center'
                              >
                                <Minus className='w-3 h-3' />
                              </button>
                              <span className='w-8 text-center font-medium'>{sp.quantity}</span>
                              <button
                                onClick={() =>
                                  handleUpdatePart(sp.part.id, {
                                    quantity: Math.min(sp.quantity + 1, sp.part.stockQuantity),
                                  })
                                }
                                className='w-6 h-6 rounded bg-white border border-gray-300 flex items-center justify-center'
                              >
                                <Plus className='w-3 h-3' />
                              </button>
                              <span className='text-xs text-gray-500'>/{sp.part.stockQuantity}</span>
                            </div>
                            <div className='text-right'>
                              <span className='font-medium text-blue-600'>
                                {formatCurrency(sp.unitPrice * sp.quantity)}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {currentStep === 'photos' && (
          <div className='p-6'>
            <h3 className='text-lg font-medium text-gray-900 mb-4'>照片标注</h3>
            <div className='border-2 border-dashed border-gray-300 rounded-lg p-8 text-center'>
              <Camera className='w-12 h-12 text-gray-400 mx-auto mb-3' />
              <p className='text-gray-500 mb-2'>点击或拖拽图片到此处上传</p>
              <p className='text-xs text-gray-400'>支持 JPG、PNG 格式，每张图片可添加故障标注</p>
              <div className='mt-4 flex items-center justify-center gap-4'>
                <div className='w-32 h-24 bg-gray-100 rounded-lg flex items-center justify-center'>
                  <AlertCircle className='w-8 h-8 text-gray-300' />
                </div>
                <div className='w-32 h-24 bg-gray-100 rounded-lg flex items-center justify-center'>
                  <AlertCircle className='w-8 h-8 text-gray-300' />
                </div>
                <div className='w-32 h-24 bg-gray-100 rounded-lg flex items-center justify-center'>
                  <AlertCircle className='w-8 h-8 text-gray-300' />
                </div>
              </div>
              <p className='text-xs text-gray-400 mt-4'>示例功能：实际使用时可添加图片上传和标注功能</p>
            </div>

            <div className='mt-6'>
              <h4 className='text-sm font-medium text-gray-700 mb-2'>客户备注</h4>
              <textarea
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder='客户的特殊要求或注意事项...'
                className='w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none'
                rows={3}
              />
            </div>
          </div>
        )}

        {currentStep === 'summary' && (
          <div className='p-6'>
            <h3 className='text-lg font-medium text-gray-900 mb-4'>报价确认</h3>

            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
              <div className='space-y-4'>
                <div className='bg-gray-50 rounded-lg p-4'>
                  <h4 className='text-sm font-medium text-gray-700 mb-2'>客户信息</h4>
                  <p className='text-gray-900 font-medium'>{selectedCustomer?.name}</p>
                  <p className='text-sm text-gray-500'>{selectedCustomer?.phone}</p>
                </div>

                <div className='bg-gray-50 rounded-lg p-4'>
                  <h4 className='text-sm font-medium text-gray-700 mb-2'>车辆信息</h4>
                  <p className='text-gray-900 font-medium'>
                    {selectedVehicle?.brand} {selectedVehicle?.model}
                  </p>
                  <p className='text-sm text-gray-500'>
                    {selectedVehicle?.year}年 · {selectedVehicle?.color}
                  </p>
                </div>

                <div className='bg-gray-50 rounded-lg p-4'>
                  <h4 className='text-sm font-medium text-gray-700 mb-2'>分配技师</h4>
                  <p className='text-gray-900 font-medium'>
                    {technicians.find((t) => t.id === selectedTechnicianId)?.name}
                  </p>
                </div>

                {description && (
                  <div className='bg-gray-50 rounded-lg p-4'>
                    <h4 className='text-sm font-medium text-gray-700 mb-2'>问题描述</h4>
                    <p className='text-gray-900'>{description}</p>
                  </div>
                )}
              </div>

              <div className='space-y-4'>
                <div className='border border-gray-200 rounded-lg overflow-hidden'>
                  <div className='bg-gray-50 px-4 py-2 border-b border-gray-200'>
                    <h4 className='font-medium text-gray-900'>报价明细</h4>
                  </div>

                  {selectedFaults.length > 0 && (
                    <div className='px-4 py-3 border-b border-gray-100'>
                      <p className='text-xs font-medium text-gray-500 mb-2'>维修项目</p>
                      {selectedFaults.map((fault) => (
                        <div
                          key={fault.item.id}
                          className='flex items-center justify-between py-1'
                        >
                          <span className='text-sm text-gray-700'>
                            {fault.item.name} x{fault.quantity}
                          </span>
                          <span className='text-sm font-medium text-gray-900'>
                            {formatCurrency(fault.price * fault.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedParts.length > 0 && (
                    <div className='px-4 py-3 border-b border-gray-100'>
                      <p className='text-xs font-medium text-gray-500 mb-2'>配件费用</p>
                      {selectedParts.map((sp) => (
                        <div
                          key={sp.part.id}
                          className='flex items-center justify-between py-1'
                        >
                          <span className='text-sm text-gray-700'>
                            {sp.part.name} x{sp.quantity}
                          </span>
                          <span className='text-sm font-medium text-gray-900'>
                            {formatCurrency(sp.unitPrice * sp.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className='px-4 py-3 bg-blue-50'>
                    <div className='flex items-center justify-between'>
                      <span className='text-sm font-medium text-gray-700'>维修工时费</span>
                      <span className='text-sm font-medium text-gray-900'>
                        {formatCurrency(laborTotal)}
                      </span>
                    </div>
                    <div className='flex items-center justify-between mt-1'>
                      <span className='text-sm font-medium text-gray-700'>配件费用</span>
                      <span className='text-sm font-medium text-gray-900'>
                        {formatCurrency(partsTotal)}
                      </span>
                    </div>
                    <div className='flex items-center justify-between mt-3 pt-3 border-t border-blue-200'>
                      <span className='font-semibold text-gray-900'>总计</span>
                      <span className='text-xl font-bold text-blue-600'>
                        {formatCurrency(totalAmount)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className='bg-yellow-50 border border-yellow-200 rounded-lg p-4'>
                  <div className='flex items-start gap-2'>
                    <AlertCircle className='w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5' />
                    <div>
                      <p className='text-sm font-medium text-yellow-800'>客户确认</p>
                      <p className='text-xs text-yellow-600 mt-1'>
                        请向客户确认报价明细，客户确认后再创建工单
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className='flex items-center justify-between'>
        <button
          onClick={() => currentStepIndex > 0 && setCurrentStep(steps[currentStepIndex - 1].id)}
          disabled={currentStepIndex === 0}
          className={cn(
            'px-6 py-2 rounded-lg font-medium transition-colors',
            currentStepIndex === 0
              ? 'text-gray-400 cursor-not-allowed'
              : 'text-gray-700 bg-gray-100 hover:bg-gray-200'
          )}
        >
          上一步
        </button>

        {currentStep === 'summary' ? (
          <button
            onClick={handleSaveWorkOrder}
            disabled={saving}
            className='px-6 py-2 rounded-lg font-medium bg-green-600 text-white hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50'
          >
            <Save className='w-4 h-4' />
            {saving ? '保存中...' : '创建工单'}
          </button>
        ) : (
          <button
            onClick={() => currentStepIndex < steps.length - 1 && setCurrentStep(steps[currentStepIndex + 1].id)}
            disabled={!canProceed()}
            className={cn(
              'px-6 py-2 rounded-lg font-medium transition-colors',
              canProceed()
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            )}
          >
            下一步
          </button>
        )}
      </div>
    </div>
  )
}
