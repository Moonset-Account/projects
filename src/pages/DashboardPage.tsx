import { useState, useEffect, useMemo } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  Clock,
  User,
  Bike,
  AlertTriangle,
  Package,
  CheckCircle,
  X,
  ChevronRight,
  Bell,
} from 'lucide-react'
import {
  useWorkOrders,
  useWorkOrderStatuses,
  useTechnicians,
  useParts,
  useLowStockParts,
  useWorkOrderItems,
  useWorkOrderParts,
  useCustomers,
  useVehicles,
} from '@/hooks/useData'
import { dbManager } from '@/lib/database'
import { formatCurrency, formatDateTime, generateId } from '@/utils/format'
import { cn } from '@/utils/cn'
import { Loading } from '@/components/ui/Loading'
import { Empty } from '@/components/ui/Empty'
import type {
  WorkOrder,
  WorkOrderStatus,
  Technician,
  Part,
  WorkOrderItem,
  WorkOrderPart,
  Customer,
  Vehicle,
} from '@/types'

interface KanbanColumn {
  status: WorkOrderStatus
  orders: WorkOrder[]
}

interface SortableWorkOrderCardProps {
  order: WorkOrder
  customer: Customer | undefined
  vehicle: Vehicle | undefined
  technician: Technician | undefined
  onSelect: (order: WorkOrder) => void
}

function SortableWorkOrderCard({
  order,
  customer,
  vehicle,
  technician,
  onSelect,
}: SortableWorkOrderCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: order.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onSelect(order)}
      className='bg-white rounded-lg border border-gray-200 p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow'
    >
      <div className='flex items-start justify-between mb-2'>
        <span className='text-xs font-mono text-gray-500 bg-gray-100 px-2 py-0.5 rounded'>
          {order.orderNumber.split('-').pop()}
        </span>
        <span className='text-xs text-gray-400'>
          {formatDateTime(order.createdAt).split(' ')[0]}
        </span>
      </div>

      <div className='space-y-1.5'>
        <div className='flex items-center gap-1.5 text-sm'>
          <User className='w-3.5 h-3.5 text-gray-400' />
          <span className='text-gray-700 truncate'>{customer?.name || '未知客户'}</span>
        </div>
        <div className='flex items-center gap-1.5 text-sm'>
          <Bike className='w-3.5 h-3.5 text-gray-400' />
          <span className='text-gray-700 truncate'>
            {vehicle ? `${vehicle.brand} ${vehicle.model}` : '未知车辆'}
          </span>
        </div>
        <div className='flex items-center gap-1.5 text-sm'>
          <User className='w-3.5 h-3.5 text-gray-400' />
          <span className='text-gray-600 truncate'>{technician?.name || '未分配'}</span>
        </div>
      </div>

      {order.description && (
        <p className='text-xs text-gray-500 mt-2 line-clamp-2 border-t border-gray-100 pt-2'>
          {order.description}
        </p>
      )}

      <div className='flex items-center justify-between mt-2 pt-2 border-t border-gray-100'>
        <span className='text-xs text-gray-400 flex items-center gap-1'>
          <Clock className='w-3 h-3' />
          {formatDateTime(order.createdAt).split(' ')[1]}
        </span>
        <span className='text-sm font-semibold text-blue-600'>{formatCurrency(order.totalAmount)}</span>
      </div>
    </div>
  )
}

interface WorkOrderDetailModalProps {
  order: WorkOrder
  items: WorkOrderItem[]
  parts: WorkOrderPart[]
  customer: Customer | undefined
  vehicle: Vehicle | undefined
  technician: Technician | undefined
  onClose: () => void
  onUpdateStatus: (statusId: string) => void
  onConsumePart: (part: WorkOrderPart) => void
  onConfirmCustomer: () => void
  statuses: WorkOrderStatus[]
  allParts: Part[]
}

function WorkOrderDetailModal({
  order,
  items,
  parts,
  customer,
  vehicle,
  technician,
  onClose,
  onUpdateStatus,
  onConsumePart,
  onConfirmCustomer,
  statuses,
  allParts,
}: WorkOrderDetailModalProps) {
  const currentStatus = statuses.find((s) => s.id === order.statusId)
  const nextStatus = statuses.find((s) => s.order === (currentStatus?.order || 0) + 1)

  const handleToggleItemComplete = (item: WorkOrderItem) => {
    const result = dbManager.execute(
      'UPDATE work_order_items SET isCompleted = ?, completedAt = ? WHERE id = ?',
      [!item.isCompleted, !item.isCompleted ? new Date().toISOString() : null, item.id]
    )
    if (result.success) {
      dbManager.saveToIndexedDB()
    }
  }

  return (
    <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4'>
      <div className='bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col'>
        <div className='flex items-center justify-between p-4 border-b border-gray-200'>
          <div>
            <h3 className='text-lg font-semibold text-gray-900'>工单详情</h3>
            <p className='text-sm text-gray-500'>{order.orderNumber}</p>
          </div>
          <button
            onClick={onClose}
            className='p-2 hover:bg-gray-100 rounded-lg transition-colors'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        <div className='flex-1 overflow-y-auto p-4 space-y-4'>
          <div className='grid grid-cols-2 gap-4'>
            <div className='bg-gray-50 rounded-lg p-3'>
              <p className='text-xs text-gray-500 mb-1'>客户</p>
              <p className='font-medium text-gray-900'>{customer?.name || '未知'}</p>
              <p className='text-sm text-gray-500'>{customer?.phone}</p>
            </div>
            <div className='bg-gray-50 rounded-lg p-3'>
              <p className='text-xs text-gray-500 mb-1'>车辆</p>
              <p className='font-medium text-gray-900'>
                {vehicle ? `${vehicle.brand} ${vehicle.model}` : '未知'}
              </p>
              <p className='text-sm text-gray-500'>
                {vehicle ? `${vehicle.year}年 · ${vehicle.color}` : ''}
              </p>
            </div>
            <div className='bg-gray-50 rounded-lg p-3'>
              <p className='text-xs text-gray-500 mb-1'>技师</p>
              <p className='font-medium text-gray-900'>{technician?.name || '未分配'}</p>
            </div>
            <div className='bg-gray-50 rounded-lg p-3'>
              <p className='text-xs text-gray-500 mb-1'>状态</p>
              <span
                className='inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium'
                style={{ backgroundColor: `${currentStatus?.color}20`, color: currentStatus?.color }}
              >
                {currentStatus?.name}
              </span>
            </div>
          </div>

          {order.description && (
            <div className='bg-yellow-50 border border-yellow-200 rounded-lg p-3'>
              <p className='text-xs text-yellow-600 mb-1 font-medium'>问题描述</p>
              <p className='text-sm text-yellow-800'>{order.description}</p>
            </div>
          )}

          <div>
            <h4 className='text-sm font-medium text-gray-700 mb-2'>维修项目</h4>
            {items.length === 0 ? (
              <Empty
                icon='file'
                title='暂无维修项目'
                description='该工单还没有添加维修项目'
              />
            ) : (
              <div className='space-y-2'>
                {items.map((item) => (
                  <div
                    key={item.id}
                    className={cn(
                      'flex items-center justify-between p-3 rounded-lg border',
                      item.isCompleted ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'
                    )}
                  >
                    <div className='flex items-center gap-3'>
                      <button
                        onClick={() => handleToggleItemComplete(item)}
                        className={cn(
                          'w-5 h-5 rounded border-2 flex items-center justify-center transition-colors',
                          item.isCompleted
                            ? 'bg-green-500 border-green-500'
                            : 'border-gray-300 hover:border-blue-400'
                        )}
                      >
                        {item.isCompleted && <CheckCircle className='w-3 h-3 text-white' />}
                      </button>
                      <div>
                        <p
                          className={cn(
                            'text-sm font-medium',
                            item.isCompleted ? 'text-green-700 line-through' : 'text-gray-900'
                          )}
                        >
                          {item.faultName}
                        </p>
                        <p className='text-xs text-gray-500'>
                          {item.categoryName} · 预计 {item.estimatedHours} 小时
                        </p>
                      </div>
                    </div>
                    <span className='font-medium text-gray-900'>
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h4 className='text-sm font-medium text-gray-700 mb-2'>配件消耗</h4>
            {parts.length === 0 ? (
              <Empty
                icon='package'
                title='暂无配件'
                description='该工单还没有添加配件'
              />
            ) : (
              <div className='space-y-2'>
                {parts.map((part) => {
                  const inventoryPart = allParts.find((p) => p.id === part.partId)
                  const isLowStock = inventoryPart && inventoryPart.stockQuantity < inventoryPart.minStock
                  return (
                    <div
                      key={part.id}
                      className={cn(
                        'flex items-center justify-between p-3 rounded-lg border',
                        part.isConsumed
                          ? 'bg-green-50 border-green-200'
                          : isLowStock
                            ? 'bg-red-50 border-red-200'
                            : 'bg-white border-gray-200'
                      )}
                    >
                      <div className='flex items-center gap-3'>
                        <div
                          className={cn(
                            'w-2 h-2 rounded-full',
                            part.isConsumed ? 'bg-green-500' : isLowStock ? 'bg-red-500' : 'bg-gray-400'
                          )}
                        />
                        <div>
                          <p className='text-sm font-medium text-gray-900'>{part.partName}</p>
                          <p className='text-xs text-gray-500'>
                            {part.sku} · {part.quantity}{part.unit || '个'}
                            {inventoryPart && ` (库存: ${inventoryPart.stockQuantity})`}
                          </p>
                        </div>
                      </div>
                      <div className='flex items-center gap-3'>
                        <span className='font-medium text-gray-900'>
                          {formatCurrency(part.totalPrice)}
                        </span>
                        {!part.isConsumed && inventoryPart && inventoryPart.stockQuantity >= part.quantity && (
                          <button
                            onClick={() => onConsumePart(part)}
                            className='px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors'
                          >
                            扣减库存
                          </button>
                        )}
                        {part.isConsumed && (
                          <span className='text-xs text-green-600 flex items-center gap-1'>
                            <CheckCircle className='w-3 h-3' />
                            已消耗
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        <div className='p-4 border-t border-gray-200 bg-gray-50'>
          <div className='flex items-center justify-between mb-4'>
            <span className='text-gray-600'>工单总额</span>
            <span className='text-2xl font-bold text-blue-600'>{formatCurrency(order.totalAmount)}</span>
          </div>

          <div className='flex items-center gap-3'>
            {!order.customerConfirmed && (
              <button
                onClick={onConfirmCustomer}
                className='flex-1 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors font-medium'
              >
                客户确认报价
              </button>
            )}
            {order.customerConfirmed && (
              <span className='flex-1 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-center font-medium'>
                <CheckCircle className='w-4 h-4 inline mr-1' />
                客户已确认
              </span>
            )}

            {nextStatus && !currentStatus?.isFinal && (
              <button
                onClick={() => onUpdateStatus(nextStatus.id)}
                className='flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium flex items-center justify-center gap-2'
              >
                推进至 {nextStatus.name}
                <ChevronRight className='w-4 h-4' />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export function DashboardPage() {
  const { workOrders, loading: ordersLoading, refetch: refetchOrders } = useWorkOrders()
  const { statuses, loading: statusesLoading } = useWorkOrderStatuses()
  const { technicians } = useTechnicians()
  const { parts, refetch: refetchParts } = useParts()
  const { parts: lowStockParts, refetch: refetchLowStock } = useLowStockParts()
  const { customers } = useCustomers()
  const { vehicles } = useVehicles()

  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null)
  const [showDetail, setShowDetail] = useState(false)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const kanbanColumns = useMemo<KanbanColumn[]>(() => {
    return statuses
      .map((status) => ({
        status,
        orders: workOrders.filter((o) => o.statusId === status.id),
      }))
      .sort((a, b) => a.status.order - b.status.order)
  }, [statuses, workOrders])

  const handleDragStart = (_event: DragStartEvent) => {
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (!over) return

    const activeOrder = workOrders.find((o) => o.id === active.id)
    if (!activeOrder) return

    let targetStatusId: string | undefined

    const overColumn = kanbanColumns.find((col) => col.status.id === over.id)
    if (overColumn) {
      targetStatusId = overColumn.status.id
    } else {
      const overOrder = workOrders.find((o) => o.id === over.id)
      if (overOrder) {
        targetStatusId = overOrder.statusId
      }
    }

    if (targetStatusId && targetStatusId !== activeOrder.statusId) {
      const result = dbManager.execute(
        'UPDATE work_orders SET statusId = ?, updatedAt = ? WHERE id = ?',
        [targetStatusId, new Date().toISOString(), activeOrder.id]
      )
      if (result.success) {
        dbManager.saveToIndexedDB()
        refetchOrders()
      }
    }
  }

  const handleSelectOrder = (order: WorkOrder) => {
    setSelectedOrder(order)
    setShowDetail(true)
  }

  const handleUpdateStatus = (statusId: string) => {
    if (!selectedOrder) return
    const result = dbManager.execute(
      'UPDATE work_orders SET statusId = ?, updatedAt = ? WHERE id = ?',
      [statusId, new Date().toISOString(), selectedOrder.id]
    )
    if (result.success) {
      dbManager.saveToIndexedDB()
      refetchOrders()
      setShowDetail(false)
      setSelectedOrder(null)
    }
  }

  const handleConsumePart = async (part: WorkOrderPart) => {
    if (!selectedOrder) return

    const success = await dbManager.runTransaction(() => {
      dbManager.execute(
        'UPDATE work_order_parts SET isConsumed = 1, consumedAt = ? WHERE id = ?',
        [new Date().toISOString(), part.id]
      )

      dbManager.execute(
        'UPDATE parts SET stockQuantity = stockQuantity - ? WHERE id = ?',
        [part.quantity, part.partId]
      )

      const checkPart = dbManager.execute<{ stockQuantity: number; minStock: number }>(
        'SELECT stockQuantity, minStock FROM parts WHERE id = ?',
        [part.partId]
      )

      if (checkPart.success && checkPart.data && checkPart.data[0]) {
        const { stockQuantity, minStock } = checkPart.data[0]
        if (stockQuantity < minStock) {
          const existingNotif = dbManager.execute<{ id: string }>(
            'SELECT id FROM notifications WHERE relatedId = ? AND type = ?',
            [part.partId, 'low_stock']
          )

          if (!existingNotif.data?.length) {
            dbManager.execute(
              `INSERT INTO notifications (id, type, title, message, isRead, createdAt, relatedId)
               VALUES (?, ?, ?, ?, 0, ?, ?)`,
              [
                generateId('notif'),
                'low_stock',
                '库存预警',
                `${part.partName} 库存不足，请及时补货`,
                new Date().toISOString(),
                part.partId,
              ]
            )
          }
        }
      }
    })

    if (success) {
      refetchParts()
      refetchLowStock()
      refetchOrders()
      setShowDetail(false)
      setSelectedOrder(null)
    }
  }

  const handleConfirmCustomer = () => {
    if (!selectedOrder) return
    const result = dbManager.execute(
      'UPDATE work_orders SET customerConfirmed = 1, confirmedAt = ? WHERE id = ?',
      [new Date().toISOString(), selectedOrder.id]
    )
    if (result.success) {
      dbManager.saveToIndexedDB()
      refetchOrders()
      setShowDetail(false)
      setSelectedOrder(null)
    }
  }

  const { items: selectedOrderItems, refetch: refetchItems } = useWorkOrderItems(selectedOrder?.id || '')
  const { parts: selectedOrderParts, refetch: refetchPartsWo } = useWorkOrderParts(selectedOrder?.id || '')

  useEffect(() => {
    if (selectedOrder) {
      refetchItems()
      refetchPartsWo()
    }
  }, [selectedOrder, refetchItems, refetchPartsWo])

  if (ordersLoading || statusesLoading) {
    return <Loading text='加载看板数据...' className='py-20' />
  }

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h2 className='text-xl font-semibold text-gray-900'>维修进度看板</h2>
        <div className='flex items-center gap-4'>
          <div className='text-sm text-gray-500'>
            共 <span className='font-medium text-gray-900'>{workOrders.length}</span> 个工单
          </div>
        </div>
      </div>

      {lowStockParts.length > 0 && (
        <div className='bg-red-50 border border-red-200 rounded-lg p-4'>
          <div className='flex items-start gap-3'>
            <AlertTriangle className='w-5 h-5 text-red-500 flex-shrink-0 mt-0.5' />
            <div className='flex-1'>
              <h4 className='font-medium text-red-800 mb-2'>库存预警</h4>
              <div className='grid grid-cols-2 md:grid-cols-4 gap-2'>
                {lowStockParts.slice(0, 4).map((part) => (
                  <div key={part.id} className='bg-white rounded px-3 py-2 text-sm'>
                    <p className='font-medium text-gray-900'>{part.name}</p>
                    <p className='text-red-600'>
                      库存: {part.stockQuantity}/{part.minStock}
                    </p>
                  </div>
                ))}
              </div>
              {lowStockParts.length > 4 && (
                <p className='text-xs text-red-600 mt-2'>
                  还有 {lowStockParts.length - 4} 个配件库存不足...
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
        {kanbanColumns.map((column) => (
          <div
            key={column.status.id}
            className='bg-gray-100 rounded-xl p-3 min-h-[400px]'
          >
            <div className='flex items-center justify-between mb-3 px-1'>
              <div className='flex items-center gap-2'>
                <div
                  className='w-3 h-3 rounded-full'
                  style={{ backgroundColor: column.status.color }}
                />
                <h3 className='font-medium text-gray-700'>{column.status.name}</h3>
              </div>
              <span className='text-xs bg-gray-200 px-2 py-0.5 rounded-full text-gray-600'>
                {column.orders.length}
              </span>
            </div>

            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={column.orders.map((o) => o.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className='space-y-2'>
                  {column.orders.length === 0 ? (
                    <div className='py-8 text-center'>
                      <Package className='w-8 h-8 text-gray-300 mx-auto mb-2' />
                      <p className='text-sm text-gray-400'>暂无工单</p>
                    </div>
                  ) : (
                    column.orders.map((order) => (
                      <SortableWorkOrderCard
                        key={order.id}
                        order={order}
                        customer={customers.find((c) => c.id === order.customerId)}
                        vehicle={vehicles.find((v) => v.id === order.vehicleId)}
                        technician={technicians.find((t) => t.id === order.technicianId)}
                        onSelect={handleSelectOrder}
                      />
                    ))
                  )}
                </div>
              </SortableContext>
            </DndContext>
          </div>
        ))}
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-4'>
          <h3 className='text-lg font-medium text-gray-900 mb-4'>技师排班</h3>
          <div className='space-y-3'>
            {technicians.map((tech) => (
              <div
                key={tech.id}
                className='flex items-center justify-between p-3 bg-gray-50 rounded-lg'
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
                    <User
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
                    <p className='text-xs text-gray-500'>
                      {tech.skills.slice(0, 2).join('、')}
                      {tech.skills.length > 2 && '...'}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    'px-3 py-1 text-xs font-medium rounded-full',
                    tech.status === 'available'
                      ? 'bg-green-100 text-green-700'
                      : tech.status === 'busy'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-gray-100 text-gray-600'
                  )}
                >
                  {tech.status === 'available' ? '空闲' : tech.status === 'busy' ? '忙碌' : '休息'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-4'>
          <h3 className='text-lg font-medium text-gray-900 mb-4 flex items-center gap-2'>
            <Bell className='w-5 h-5' />
            通知中心
          </h3>
          <div className='space-y-2 max-h-64 overflow-y-auto'>
            {(() => {
              const pendingOrders = workOrders.filter((o) => {
                const status = statuses.find((s) => s.id === o.statusId)
                return !status?.isFinal
              })
              const lowStockNotifs = lowStockParts.map((part) => ({
                id: `low-${part.id}`,
                type: 'low_stock' as const,
                title: '库存预警',
                message: `${part.name} 库存不足，当前: ${part.stockQuantity}/${part.minStock}`,
                isRead: false,
                createdAt: new Date().toISOString(),
              }))
              const unconfirmedOrders = pendingOrders
                .filter((o) => !o.customerConfirmed)
                .map((o) => ({
                  id: `confirm-${o.id}`,
                  type: 'work_order' as const,
                  title: '待客户确认',
                  message: `工单 ${o.orderNumber} 等待客户确认报价`,
                  isRead: false,
                  createdAt: o.createdAt,
                }))

              const allNotifs = [...lowStockNotifs, ...unconfirmedOrders]

              if (allNotifs.length === 0) {
                return (
                  <Empty
                    icon='inbox'
                    title='暂无通知'
                    description='所有事情都处理得很顺利！'
                  />
                )
              }

              return allNotifs.map((notif) => (
                <div
                  key={notif.id}
                  className={cn(
                    'p-3 rounded-lg border',
                    notif.isRead
                      ? 'bg-gray-50 border-gray-200'
                      : notif.type === 'low_stock'
                        ? 'bg-red-50 border-red-200'
                        : 'bg-blue-50 border-blue-200'
                  )}
                >
                  <div className='flex items-start gap-2'>
                    <div
                      className={cn(
                        'w-2 h-2 rounded-full mt-2 flex-shrink-0',
                        notif.type === 'low_stock' ? 'bg-red-500' : 'bg-blue-500'
                      )}
                    />
                    <div>
                      <p className='text-sm font-medium text-gray-900'>{notif.title}</p>
                      <p className='text-xs text-gray-600 mt-0.5'>{notif.message}</p>
                    </div>
                  </div>
                </div>
              ))
            })()}
          </div>
        </div>
      </div>

      {showDetail && selectedOrder && (
        <WorkOrderDetailModal
          order={selectedOrder}
          items={selectedOrderItems}
          parts={selectedOrderParts}
          customer={customers.find((c) => c.id === selectedOrder.customerId)}
          vehicle={vehicles.find((v) => v.id === selectedOrder.vehicleId)}
          technician={technicians.find((t) => t.id === selectedOrder.technicianId)}
          onClose={() => {
            setShowDetail(false)
            setSelectedOrder(null)
          }}
          onUpdateStatus={handleUpdateStatus}
          onConsumePart={handleConsumePart}
          onConfirmCustomer={handleConfirmCustomer}
          statuses={statuses}
          allParts={parts}
        />
      )}
    </div>
  )
}
