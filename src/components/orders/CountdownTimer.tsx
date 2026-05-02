'use client';

import { useEffect, useState } from 'react';

interface CountdownTimerProps {
  deliveryTime: Date;
  isUrgent?: boolean;
}

interface TimeLeft {
  hours: number;
  minutes: number;
  seconds: number;
  isOverdue: boolean;
}

function calculateTimeLeft(deliveryTime: Date): TimeLeft {
  const now = new Date().getTime();
  const delivery = new Date(deliveryTime).getTime();
  const diff = delivery - now;

  if (diff <= 0) {
    return { hours: 0, minutes: 0, seconds: 0, isOverdue: true };
  }

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { hours, minutes, seconds, isOverdue: false };
}

export default function CountdownTimer({ deliveryTime, isUrgent = false }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calculateTimeLeft(deliveryTime));

  useEffect(() => {
    setTimeLeft(calculateTimeLeft(deliveryTime));

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(deliveryTime));
    }, 1000);

    return () => clearInterval(timer);
  }, [deliveryTime]);

  const isCritical = timeLeft.hours < 4 && !timeLeft.isOverdue;
  const showWarning = isCritical || isUrgent || timeLeft.isOverdue;

  return (
    <div className={`flex items-center space-x-2 ${
      showWarning ? 'text-red-600' : 'text-gray-600'
    }`}>
      <svg
        className={`w-4 h-4 ${showWarning ? 'animate-pulse' : ''}`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      <span className={`text-sm font-medium ${
        timeLeft.isOverdue
          ? 'text-red-600'
          : isCritical || isUrgent
          ? 'text-red-600'
          : ''
      }`}>
        {timeLeft.isOverdue ? (
          <span className="font-semibold">已逾期</span>
        ) : (
          <>
            {timeLeft.hours > 0 && `${timeLeft.hours}小时`}
            {timeLeft.minutes > 0 && `${timeLeft.minutes}分`}
            {timeLeft.hours === 0 && timeLeft.minutes === 0 && `${timeLeft.seconds}秒`}
            <span className="ml-1">后送达</span>
          </>
        )}
      </span>
      {isUrgent && (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
          加急
        </span>
      )}
    </div>
  );
}
