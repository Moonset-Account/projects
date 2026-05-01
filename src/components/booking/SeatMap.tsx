'use client';

import { useState, useMemo } from 'react';
import { cn, formatCurrency } from '@/lib/utils';
import type { Seat, Section, Booking } from '@/types';
import { PowerStatus, BookingStatus } from '@prisma/client';
import { Badge, PowerStatusBadge, BookingStatusBadge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Zap, Clock, User, ChevronDown, ChevronUp } from 'lucide-react';

interface SeatMapProps {
  seats: Seat[];
  sections: Section[];
  activeBookings: Booking[];
  selectedSectionId?: string;
  onSectionChange?: (sectionId: string | null) => void;
  selectedSeatId?: string;
  onSeatSelect?: (seat: Seat | null) => void;
}

interface SeatItemProps {
  seat: Seat;
  booking?: Booking | null;
  isSelected: boolean;
  onSelect: (seat: Seat) => void;
}

function SeatItem({ seat, booking, isSelected, onSelect }: SeatItemProps) {
  const [showDetail, setShowDetail] = useState(false);

  const getSeatStatus = () => {
    if (booking?.status === BookingStatus.ACTIVE) return 'active';
    if (booking?.status === BookingStatus.PENDING) return 'occupied';
    if (isSelected) return 'selected';
    if (seat.powerStatus === PowerStatus.ON) return 'power-on';
    return 'available';
  };

  const status = getSeatStatus();

  const getSeatClasses = () => {
    const baseClasses = 'relative w-12 h-12 sm:w-14 sm:h-14 rounded-lg flex flex-col items-center justify-center cursor-pointer transition-all duration-200';
    
    switch (status) {
      case 'active':
        return cn(baseClasses, 'bg-success-100 border-2 border-success-400 shadow-lg shadow-success-200/50');
      case 'occupied':
        return cn(baseClasses, 'bg-gray-100 border-2 border-gray-300 opacity-60 cursor-not-allowed');
      case 'selected':
        return cn(baseClasses, 'bg-primary-500 border-2 border-primary-600 shadow-lg shadow-primary-200/50');
      case 'power-on':
        return cn(baseClasses, 'bg-white border-2 border-success-300 hover:border-primary-400 hover:bg-primary-50 shadow-sm shadow-success-200/30');
      default:
        return cn(baseClasses, 'bg-white border-2 border-gray-200 hover:border-primary-400 hover:bg-primary-50 hover:shadow-md');
    }
  };

  const getTextClasses = () => {
    if (status === 'selected') return 'text-white';
    if (status === 'active') return 'text-success-700';
    return 'text-gray-700';
  };

  const handleClick = () => {
    if (status === 'occupied') return;
    if (status === 'active') {
      setShowDetail(!showDetail);
    } else {
      onSelect(seat);
    }
  };

  return (
    <div className="relative">
      <div
        className={getSeatClasses()}
        onClick={handleClick}
        onMouseEnter={() => status !== 'occupied' && setShowDetail(true)}
        onMouseLeave={() => status !== 'active' && setShowDetail(false)}
      >
        <span className={cn('text-xs font-bold', getTextClasses())}>{seat.name}</span>
        <span className={cn('text-[10px]', getTextClasses())}>
          {formatCurrency(seat.pricePerHour)}/h
        </span>
        
        {seat.powerStatus === PowerStatus.ON && (
          <div className="absolute -top-1 -right-1">
            <Zap className="w-3 h-3 text-success-500 fill-success-500 animate-pulse" />
          </div>
        )}
        
        {booking?.status === BookingStatus.ACTIVE && (
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-success-500 rounded-full border-2 border-white" />
        )}
      </div>

      {showDetail && (
        <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-56">
          <Card className="p-3 shadow-xl border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-gray-900">座位 {seat.name}</span>
              <PowerStatusBadge status={seat.powerStatus} />
            </div>
            
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">区域</span>
                <span className="text-gray-900">{seat.section?.name || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">单价</span>
                <span className="text-gray-900 font-medium">{formatCurrency(seat.pricePerHour)}/小时</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">充电口</span>
                <span className={cn(seat.hasSocket ? 'text-success-600' : 'text-gray-400')}>
                  {seat.hasSocket ? '有' : '无'}
                </span>
              </div>
            </div>

            {booking && (
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-500">当前预订</span>
                  <BookingStatusBadge status={booking.status} />
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-1 text-gray-600">
                    <User className="w-3 h-3" />
                    <span>{booking.user?.name || '用户'}</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-600">
                    <Clock className="w-3 h-3" />
                    <span>{booking.startTime.toLocaleTimeString()} - {booking.endTime.toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
            )}
          </Card>
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-r border-b border-gray-200 rotate-45 -mt-1.5" />
        </div>
      )}
    </div>
  );
}

export function SeatMap({
  seats,
  sections,
  activeBookings,
  selectedSectionId,
  onSectionChange,
  selectedSeatId,
  onSeatSelect,
}: SeatMapProps) {
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const filteredSeats = selectedSectionId
    ? seats.filter(s => s.sectionId === selectedSectionId)
    : seats;

  const seatsBySection = useMemo(() => {
    const grouped: Record<string, Seat[]> = {};
    sections.forEach(s => {
      grouped[s.id] = [];
    });
    filteredSeats.forEach(seat => {
      if (grouped[seat.sectionId]) {
        grouped[seat.sectionId].push(seat);
      }
    });
    return grouped;
  }, [filteredSeats, sections]);

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  const getBookingForSeat = (seatId: string) => {
    return activeBookings.find(b => b.seatId === seatId) || null;
  };

  const availableCount = seats.filter(s => !activeBookings.find(b => b.seatId === s.id)).length;
  const occupiedCount = activeBookings.length;
  const powerOnCount = seats.filter(s => s.powerStatus === PowerStatus.ON).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-500">状态：</span>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-white border-2 border-gray-200" />
            <span className="text-xs text-gray-600">可用</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-success-100 border-2 border-success-400" />
            <span className="text-xs text-gray-600">使用中</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-gray-100 border-2 border-gray-300 opacity-60" />
            <span className="text-xs text-gray-600">已预约</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-3 h-3 text-success-500 fill-success-500" />
            <span className="text-xs text-gray-600">通电</span>
          </div>
        </div>

        <div className="flex items-center gap-4 ml-auto">
          <div className="text-sm">
            <span className="text-gray-500">可用：</span>
            <span className="font-semibold text-success-600">{availableCount}</span>
          </div>
          <div className="text-sm">
            <span className="text-gray-500">使用中：</span>
            <span className="font-semibold text-primary-600">{occupiedCount}</span>
          </div>
          <div className="text-sm">
            <span className="text-gray-500">通电：</span>
            <span className="font-semibold text-success-600">{powerOnCount}</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {sections.map(section => {
          const sectionSeats = seatsBySection[section.id] || [];
          if (sectionSeats.length === 0) return null;

          const isExpanded = expandedSections.size === 0 || expandedSections.has(section.id);

          const seatsByRow = sectionSeats.reduce((acc, seat) => {
            if (!acc[seat.rowNumber]) acc[seat.rowNumber] = [];
            acc[seat.rowNumber].push(seat);
            return acc;
          }, {} as Record<number, Seat[]>);

          return (
            <Card key={section.id}>
              <button
                className="w-full px-4 py-3 flex items-center justify-between"
                onClick={() => toggleSection(section.id)}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: section.color || '#6b7280' }}
                  />
                  <span className="font-semibold text-gray-900">{section.name}</span>
                  {section.description && (
                    <span className="text-xs text-gray-500 hidden sm:inline">{section.description}</span>
                  )}
                  <Badge variant="secondary">{sectionSeats.length} 个座位</Badge>
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </button>

              {isExpanded && (
                <div className="px-4 pb-4">
                  <div className="space-y-3">
                    {Object.entries(seatsByRow)
                      .sort(([a], [b]) => Number(a) - Number(b))
                      .map(([rowNum, rowSeats]) => (
                        <div key={rowNum} className="flex items-center gap-2">
                          <span className="w-8 text-xs text-gray-400 text-right">第{rowNum}排</span>
                          <div className="flex flex-wrap gap-2">
                            {rowSeats
                              .sort((a, b) => a.columnNumber - b.columnNumber)
                              .map(seat => (
                                <SeatItem
                                  key={seat.id}
                                  seat={seat}
                                  booking={getBookingForSeat(seat.id)}
                                  isSelected={selectedSeatId === seat.id}
                                  onSelect={(s) => onSeatSelect?.(selectedSeatId === s.id ? null : s)}
                                />
                              ))}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
