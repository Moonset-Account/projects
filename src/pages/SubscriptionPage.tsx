import React, { useState, useEffect, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { 
  Calendar, 
  MapPin, 
  Pause, 
  Play, 
  Gift, 
  ChevronLeft, 
  ChevronRight, 
  User,
  Phone,
  Star,
  Check,
  AlertCircle
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, addMonths, subMonths, getDay, isSameMonth } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import db from '../db';
import type { Address } from '../db/types';
import Loading from '../components/Loading';
import Empty from '../components/Empty';
import Error from '../components/Error';
import { Badge, SubscriptionStatusBadge, DeliveryStatusBadge } from '../components/Badge';
import Button from '../components/Button';

const frequencyLabels: Record<string, string> = {
  weekly: '每周',
  biweekly: '双周',
  monthly: '每月',
};

const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

export const SubscriptionPage: React.FC = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [activeTab, setActiveTab] = useState<'plans' | 'calendar' | 'addresses' | 'anniversaries'>('plans');

  const plans = useLiveQuery(() => db.subscriptionPlans.filter(p => p.isActive).toArray());
  const subscriptions = useLiveQuery(() => db.customerSubscriptions.toArray());
  const deliveries = useLiveQuery(() => db.deliveryCalendars.toArray());
  const addresses = useLiveQuery(() => db.addresses.toArray());
  const pauseRecords = useLiveQuery(() => db.pauseRecords.filter(p => p.isActive).toArray());
  const anniversaries = useLiveQuery(() => db.anniversaries.filter(a => a.isActive).toArray());
  const customers = useLiveQuery(() => db.customers.toArray());
  const routeGroups = useLiveQuery(() => db.routeGroups.orderBy('order').toArray());

  useEffect(() => {
    const initializeDB = async () => {
      try {
        await db.initialize();
        setLoading(false);
      } catch (err) {
        setError(err as Error);
        setLoading(false);
      }
    };
    initializeDB();
  }, []);

  const calendarDays = useMemo(() => {
    const firstDay = startOfMonth(currentMonth);
    const lastDay = endOfMonth(currentMonth);
    const paddingDays = getDay(firstDay);
    const startPadding = Array.from({ length: paddingDays }, (_, _i) => ({
      date: addMonths(firstDay, -1),
      isPadding: true,
    }));
    
    const monthDays = eachDayOfInterval({ start: firstDay, end: lastDay }).map(date => ({
      date,
      isPadding: false,
    }));
    
    return [...startPadding, ...monthDays];
  }, [currentMonth]);

  const getDeliveriesForDay = (date: Date) => {
    return deliveries?.filter(d => isSameDay(d.date, date)) || [];
  };

  const getAddressById = (id: number) => addresses?.find(a => a.id === id);
  const getCustomerById = (id: number) => customers?.find(c => c.id === id);
  const getPlanById = (id: number) => plans?.find(p => p.id === id);
  const getSubscriptionById = (id: number) => subscriptions?.find(s => s.id === id);

  const groupedAddresses = useMemo(() => {
    if (!addresses || !routeGroups) return {};
    
    const groups: Record<string, Address[]> = {};
    
    routeGroups.forEach(group => {
      groups[group.name] = addresses.filter(a => a.routeGroup === group.name);
    });
    
    const ungrouped = addresses.filter(a => !a.routeGroup || !routeGroups.find(g => g.name === a.routeGroup));
    if (ungrouped.length > 0) {
      groups['未分组'] = ungrouped;
    }
    
    return groups;
  }, [addresses, routeGroups]);

  const upcomingAnniversaries = useMemo(() => {
    if (!anniversaries) return [];
    
    const today = new Date();
    const next30Days = addMonths(today, 1);
    
    return anniversaries
      .filter(a => {
        const anniversaryThisYear = new Date(today.getFullYear(), a.date.getMonth(), a.date.getDate());
        return anniversaryThisYear >= today && anniversaryThisYear <= next30Days;
      })
      .sort((a, b) => {
        const dateA = new Date(today.getFullYear(), a.date.getMonth(), a.date.getDate());
        const dateB = new Date(today.getFullYear(), b.date.getMonth(), b.date.getDate());
        return dateA.getTime() - dateB.getTime();
      });
  }, [anniversaries]);

  if (loading) {
    return <Loading text="正在加载订阅数据..." fullPage />;
  }

  if (error) {
    return <Error title="加载失败" message={error.message} fullPage />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">客户订阅管理</h1>
          <p className="text-gray-500 mt-1">管理周花订阅、配送日历和客户信息</p>
        </div>
        <div className="flex gap-3">
          <div className="flex bg-gray-100 rounded-lg p-1">
            {[
              { key: 'plans', label: '套餐卡片', icon: <Star className="w-4 h-4" /> },
              { key: 'calendar', label: '配送日历', icon: <Calendar className="w-4 h-4" /> },
              { key: 'addresses', label: '地址分组', icon: <MapPin className="w-4 h-4" /> },
              { key: 'anniversaries', label: '纪念日', icon: <Gift className="w-4 h-4" /> },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === tab.key
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {activeTab === 'plans' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-primary-50 to-pink-50 rounded-xl p-5 border border-primary-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">活跃订阅</p>
                  <p className="text-3xl font-bold text-primary-600 mt-1">
                    {subscriptions?.filter(s => s.status === 'active').length || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <Star className="w-6 h-6 text-primary-500" />
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-5 border border-yellow-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">暂停订阅</p>
                  <p className="text-3xl font-bold text-yellow-600 mt-1">
                    {subscriptions?.filter(s => s.status === 'paused').length || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <Pause className="w-6 h-6 text-yellow-500" />
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">本周配送</p>
                  <p className="text-3xl font-bold text-green-600 mt-1">
                    {deliveries?.filter(d => {
                      const today = new Date();
                      const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
                      const weekEnd = new Date(weekStart);
                      weekEnd.setDate(weekEnd.getDate() + 6);
                      return d.date >= weekStart && d.date <= weekEnd;
                    }).length || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <Calendar className="w-6 h-6 text-green-500" />
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">即将到来纪念日</p>
                  <p className="text-3xl font-bold text-blue-600 mt-1">
                    {upcomingAnniversaries?.length || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                  <Gift className="w-6 h-6 text-blue-500" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">订阅套餐</h3>
            {!plans || plans.length === 0 ? (
              <Empty
                title="暂无订阅套餐"
                description="请添加订阅套餐供客户选择"
                type="add"
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {plans.map(plan => {
                  const planSubscriptions = subscriptions?.filter(s => s.planId === plan.id) || [];
                  const activeCount = planSubscriptions.filter(s => s.status === 'active').length;
                  
                  return (
                    <div key={plan.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                      <div className="h-32 bg-gradient-to-r from-primary-100 to-pink-100 flex items-center justify-center">
                        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg">
                          <Star className="w-10 h-10 text-primary-500" />
                        </div>
                      </div>
                      <div className="p-6">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="text-xl font-bold text-gray-900">{plan.name}</h4>
                            <Badge variant="info" size="md">
                              {frequencyLabels[plan.frequency]}配送
                            </Badge>
                          </div>
                          <div className="text-right">
                            <p className="text-3xl font-bold text-primary-600">¥{plan.price}</p>
                            <p className="text-xs text-gray-500">/{frequencyLabels[plan.frequency]}</p>
                          </div>
                        </div>
                        <p className="text-gray-600 text-sm mb-4">{plan.description}</p>
                        <div className="space-y-2 mb-4">
                          {plan.features.map((feature, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                              <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                              {feature}
                            </div>
                          ))}
                        </div>
                        <div className="pt-4 border-t border-gray-100">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-500">当前订阅</span>
                            <span className="font-medium text-gray-900">{activeCount} 人</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">客户订阅列表</h3>
            {!subscriptions || subscriptions.length === 0 ? (
              <Empty
                title="暂无订阅记录"
                description="客户还没有订阅任何套餐"
                type="add"
              />
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">客户信息</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">订阅套餐</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">配送地址</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">开始日期</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">下次配送</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">状态</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {subscriptions.map(subscription => {
                        const customer = getCustomerById(subscription.customerId);
                        const plan = getPlanById(subscription.planId);
                        const address = getAddressById(subscription.addressId);
                        const isPaused = subscription.status === 'paused';
                        
                        return (
                          <tr key={subscription.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                                  <User className="w-5 h-5 text-gray-500" />
                                </div>
                                <div>
                                  <p className="font-medium text-gray-900">{customer?.name || '未知'}</p>
                                  <p className="text-sm text-gray-500 flex items-center gap-1">
                                    <Phone className="w-3 h-3" />
                                    {customer?.phone || '-'}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div>
                                <p className="font-medium text-gray-900">{plan?.name || '未知套餐'}</p>
                                <p className="text-sm text-gray-500">
                                  ¥{plan?.price || 0}/{frequencyLabels[plan?.frequency || 'weekly']}
                                </p>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="max-w-xs">
                                <p className="text-sm text-gray-900 font-medium">{address?.label || '默认地址'}</p>
                                <p className="text-sm text-gray-500 truncate">
                                  {address?.province}{address?.city}{address?.district}{address?.detail}
                                </p>
                                {address?.routeGroup && (
                                  <Badge variant="default" size="sm">
                                    <MapPin className="w-3 h-3" />
                                    {address.routeGroup}
                                  </Badge>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                              {format(subscription.startDate, 'yyyy-MM-dd')}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-primary-500" />
                                <span className="text-sm font-medium text-gray-900">
                                  {format(subscription.nextDeliveryDate, 'yyyy-MM-dd')}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <SubscriptionStatusBadge status={subscription.status} />
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                {isPaused ? (
                                  <Button variant="secondary" size="sm" leftIcon={<Play className="w-4 h-4" />}>
                                    恢复订阅
                                  </Button>
                                ) : (
                                  <Button variant="ghost" size="sm" leftIcon={<Pause className="w-4 h-4" />}>
                                    暂停订阅
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'calendar' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">
                {format(currentMonth, 'yyyy年MM月', { locale: zhCN })}
              </h3>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
                <Button variant="primary" size="sm" onClick={() => setCurrentMonth(new Date())}>
                  今天
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {weekDays.map(day => (
                <div key={day} className="text-center py-2 text-sm font-medium text-gray-500">
                  周{day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map(({ date, isPadding }, index) => {
                const dayDeliveries = getDeliveriesForDay(date);
                const hasDeliveries = dayDeliveries.length > 0;
                const isCurrentMonth = !isPadding && isSameMonth(date, currentMonth);
                
                return (
                  <div
                    key={index}
                    className={`min-h-24 p-2 rounded-lg transition-all ${
                      isToday(date)
                        ? 'bg-primary-50 border-2 border-primary-200'
                        : isCurrentMonth
                        ? 'bg-white hover:bg-gray-50 border border-gray-100'
                        : 'bg-gray-50 border border-gray-50 opacity-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-sm font-medium ${
                        isToday(date) ? 'text-primary-600' : isCurrentMonth ? 'text-gray-900' : 'text-gray-400'
                      }`}>
                        {format(date, 'd')}
                      </span>
                      {hasDeliveries && (
                        <Badge variant="info" size="sm">
                          {dayDeliveries.length}
                        </Badge>
                      )}
                    </div>
                    
                    {hasDeliveries && (
                      <div className="space-y-1">
                        {dayDeliveries.slice(0, 3).map(delivery => {
                          const customer = getCustomerById(delivery.customerId);
                          return (
                            <div
                              key={delivery.id}
                              className="text-xs p-1.5 rounded-md bg-white shadow-sm border border-gray-100"
                            >
                              <div className="flex items-center justify-between mb-0.5">
                                <span className="font-medium text-gray-800 truncate">
                                  {customer?.name || '客户'}
                                </span>
                                <DeliveryStatusBadge status={delivery.status} />
                              </div>
                              {delivery.routeGroup && (
                                <div className="text-xs text-gray-500 flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {delivery.routeGroup}
                                </div>
                              )}
                            </div>
                          );
                        })}
                        {dayDeliveries.length > 3 && (
                          <div className="text-xs text-gray-500 text-center">
                            还有 {dayDeliveries.length - 3} 个配送
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">今日配送任务</h3>
            {(() => {
              const todayDeliveries = deliveries?.filter(d => isToday(d.date)) || [];
              if (todayDeliveries.length === 0) {
                return (
                  <Empty
                    title="今日暂无配送任务"
                    description="今天没有安排鲜花配送"
                    type="default"
                  />
                );
              }
              return (
                <div className="space-y-3">
                  {todayDeliveries.map(delivery => {
                    const customer = getCustomerById(delivery.customerId);
                    const address = getAddressById(delivery.addressId);
                    const subscription = getSubscriptionById(delivery.subscriptionId);
                    const plan = subscription ? getPlanById(subscription.planId) : null;
                    
                    return (
                      <div
                        key={delivery.id}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
                            <User className="w-6 h-6 text-gray-500" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-gray-900">{customer?.name || '未知客户'}</p>
                              <DeliveryStatusBadge status={delivery.status} />
                            </div>
                            <p className="text-sm text-gray-500">
                              {plan?.name || '未知套餐'} | {address?.district}{address?.detail}
                            </p>
                            {delivery.routeGroup && (
                              <div className="flex items-center gap-1 mt-1">
                                <MapPin className="w-3 h-3 text-primary-500" />
                                <span className="text-xs text-gray-500">{delivery.routeGroup}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          {delivery.status === 'scheduled' && (
                            <Button variant="primary" size="sm">
                              开始配送
                            </Button>
                          )}
                          {delivery.status === 'in_transit' && (
                            <Button variant="primary" size="sm">
                              确认送达
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {activeTab === 'addresses' && (
        <div className="space-y-6">
          {!routeGroups || routeGroups.length === 0 ? (
            <Empty
              title="暂无配送路线"
              description="请先设置配送路线分组"
              type="add"
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {Object.entries(groupedAddresses).map(([groupName, groupAddresses]) => {
                const routeGroup = routeGroups?.find(g => g.name === groupName);
                const count = groupAddresses.length;
                
                return (
                  <div key={groupName} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div 
                      className="p-4 border-b border-gray-100 flex items-center justify-between"
                      style={{ backgroundColor: routeGroup?.color ? `${routeGroup.color}15` : undefined }}
                    >
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: routeGroup?.color || '#9CA3AF' }}
                        >
                          <MapPin className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{groupName}</h4>
                          <p className="text-sm text-gray-500">{count} 个配送地址</p>
                        </div>
                      </div>
                      <Badge variant="info" size="md">
                        {count}
                      </Badge>
                    </div>
                    
                    <div className="p-4 max-h-96 overflow-y-auto">
                      {groupAddresses.length === 0 ? (
                        <Empty
                          title="该路线暂无地址"
                          description="还没有客户地址分配到该路线"
                          type="search"
                        />
                      ) : (
                        <div className="space-y-3">
                          {groupAddresses.map(address => {
                            const customer = getCustomerById(address.customerId);
                            return (
                              <div
                                key={address.id}
                                className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                              >
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium text-gray-900">{customer?.name || '未知客户'}</span>
                                    {address.isDefault && (
                                      <Badge variant="success" size="sm">默认</Badge>
                                    )}
                                    <Badge variant="default" size="sm">{address.label}</Badge>
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <p className="text-sm text-gray-600 flex items-center gap-1">
                                    <Phone className="w-3 h-3" />
                                    {address.recipientPhone}
                                  </p>
                                  <p className="text-sm text-gray-600 flex items-center gap-1">
                                    <MapPin className="w-3 h-3" />
                                    {address.province}{address.city}{address.district}{address.detail}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'anniversaries' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800">即将到来的纪念日</h3>
              {!upcomingAnniversaries || upcomingAnniversaries.length === 0 ? (
                <Empty
                  title="暂无即将到来的纪念日"
                  description="30天内没有需要提醒的纪念日"
                  type="default"
                />
              ) : (
                <div className="space-y-3">
                  {upcomingAnniversaries.map(anniversary => {
                    const customer = getCustomerById(anniversary.customerId);
                    const today = new Date();
                    const anniversaryDate = new Date(today.getFullYear(), anniversary.date.getMonth(), anniversary.date.getDate());
                    const daysUntil = Math.ceil((anniversaryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                    
                    return (
                      <div
                        key={anniversary.id}
                        className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-gradient-to-br from-pink-100 to-red-100 rounded-xl flex items-center justify-center">
                              <Gift className="w-7 h-7 text-red-500" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-semibold text-gray-900">{anniversary.title}</h4>
                                {daysUntil <= 3 && (
                                  <Badge variant="danger" size="sm">
                                    <AlertCircle className="w-3 h-3" />
                                    紧急
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-gray-500">
                                {customer?.name || '未知客户'} | {format(anniversary.date, 'MM月dd日')}
                              </p>
                              {anniversary.notes && (
                                <p className="text-sm text-gray-600 mt-1">
                                  备注：{anniversary.notes}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-3xl font-bold text-primary-600">
                              {daysUntil === 0 ? '今天' : daysUntil}
                            </p>
                            <p className="text-sm text-gray-500">
                              {daysUntil === 0 ? '' : daysUntil === 1 ? '天后' : '天后'}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800">所有纪念日提醒</h3>
              {!anniversaries || anniversaries.length === 0 ? (
                <Empty
                  title="暂无纪念日记录"
                  description="还没有添加任何纪念日提醒"
                  type="add"
                />
              ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="divide-y divide-gray-100">
                    {anniversaries.map(anniversary => {
                      const customer = getCustomerById(anniversary.customerId);
                      
                      return (
                        <div
                          key={anniversary.id}
                          className="p-4 hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-pink-50 rounded-lg flex items-center justify-center">
                                <Gift className="w-5 h-5 text-pink-500" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-medium text-gray-900">{anniversary.title}</p>
                                  {anniversary.isActive ? (
                                    <Badge variant="success" size="sm">开启提醒</Badge>
                                  ) : (
                                    <Badge variant="default" size="sm">已关闭</Badge>
                                  )}
                                </div>
                                <p className="text-sm text-gray-500">
                                  {customer?.name || '未知客户'} | {format(anniversary.date, 'yyyy年MM月dd日')}
                                </p>
                              </div>
                            </div>
                            <div className="text-sm text-gray-500">
                              提前 {anniversary.reminderDaysBefore} 天提醒
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {pauseRecords && pauseRecords.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800">暂停中的订阅</h3>
              <div className="bg-white rounded-xl shadow-sm border border-yellow-100 overflow-hidden">
                <div className="p-4 bg-yellow-50 border-b border-yellow-100">
                  <div className="flex items-center gap-2 text-yellow-700">
                    <Pause className="w-5 h-5" />
                    <span className="font-medium">以下订阅当前处于暂停状态</span>
                  </div>
                </div>
                <div className="divide-y divide-gray-100">
                  {pauseRecords.map(record => {
                    const subscription = getSubscriptionById(record.subscriptionId);
                    const customer = subscription ? getCustomerById(subscription.customerId) : null;
                    const plan = subscription ? getPlanById(subscription.planId) : null;
                    
                    return (
                      <div key={record.id} className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-yellow-50 rounded-full flex items-center justify-center">
                            <User className="w-6 h-6 text-yellow-600" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-gray-900">{customer?.name || '未知客户'}</p>
                              <SubscriptionStatusBadge status="paused" />
                            </div>
                            <p className="text-sm text-gray-500">
                              {plan?.name || '未知套餐'} | 暂停原因：{record.reason}
                            </p>
                            <p className="text-sm text-gray-500">
                              暂停自：{format(record.startDate, 'yyyy-MM-dd')}
                              {record.endDate && ` 至 ${format(record.endDate, 'yyyy-MM-dd')}`}
                            </p>
                          </div>
                        </div>
                        <Button variant="primary" size="sm" leftIcon={<Play className="w-4 h-4" />}>
                          恢复订阅
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SubscriptionPage;
