import { format, isToday, isYesterday, isTomorrow, addDays, differenceInDays } from "date-fns";
import { zhCN } from "date-fns/locale";
import type { ReminderStatus } from "~/types";

export const formatDate = (date: Date | string, formatStr: string = "yyyy-MM-dd") => {
  const d = typeof date === "string" ? new Date(date) : date;
  return format(d, formatStr, { locale: zhCN });
};

export const formatDateTime = (date: Date | string) => {
  return formatDate(date, "yyyy年MM月dd日 HH:mm");
};

export const formatRelativeDate = (date: Date | string) => {
  const d = typeof date === "string" ? new Date(date) : date;
  const today = new Date();

  if (isToday(d)) {
    return "今天";
  } else if (isYesterday(d)) {
    return "昨天";
  } else if (isTomorrow(d)) {
    return "明天";
  } else {
    const diff = differenceInDays(d, today);
    if (diff < 0) {
      return `${Math.abs(diff)}天前`;
    } else if (diff < 7) {
      return `${diff}天后`;
    } else {
      return formatDate(d, "MM月dd日");
    }
  }
};

export const getReminderStatusColor = (status: ReminderStatus) => {
  switch (status) {
    case "PENDING":
      return "bg-yellow-100 text-yellow-800";
    case "IN_PROGRESS":
      return "bg-blue-100 text-blue-800";
    case "COMPLETED":
      return "bg-green-100 text-green-800";
    case "CANCELLED":
      return "bg-gray-100 text-gray-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

export const getReminderStatusText = (status: ReminderStatus) => {
  switch (status) {
    case "PENDING":
      return "待处理";
    case "IN_PROGRESS":
      return "进行中";
    case "COMPLETED":
      return "已完成";
    case "CANCELLED":
      return "已取消";
    default:
      return "未知";
  }
};

export const getReminderTypeText = (type: string) => {
  switch (type) {
    case "FOLLOW_UP":
      return "回访";
    case "REPURCHASE":
      return "复购";
    case "BIRTHDAY":
      return "生日";
    case "CUSTOM":
      return "自定义";
    default:
      return "未知";
  }
};

export const getUrgencyLevel = (scheduledDate: Date | string) => {
  const date = typeof scheduledDate === "string" ? new Date(scheduledDate) : scheduledDate;
  const today = new Date();
  const diff = differenceInDays(date, today);

  if (diff < 0) {
    return "overdue";
  } else if (diff === 0) {
    return "today";
  } else if (diff <= 3) {
    return "soon";
  } else {
    return "normal";
  }
};

export const formatPrice = (price: number | string) => {
  const num = typeof price === "string" ? parseFloat(price) : price;
  return `¥${num.toFixed(2)}`;
};

export const generateAvatar = (name: string) => {
  const colors = [
    "#f472b6",
    "#c084fc",
    "#818cf8",
    "#60a5fa",
    "#4ade80",
    "#facc15",
    "#fb923c",
    "#f87171",
  ];
  const index = name.charCodeAt(0) % colors.length;
  const initial = name.charAt(0).toUpperCase();

  return {
    color: colors[index],
    initial,
  };
};

export const maskPhone = (phone: string) => {
  if (phone.length <= 4) return phone;
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`;
};
