import { Clock, CheckCircle, AlertCircle, XCircle, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDateTime } from '@/lib/utils';

export interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  timestamp: Date | string;
  status: 'pending' | 'completed' | 'warning' | 'error';
  icon?: React.ReactNode;
  user?: string;
}

interface TimelineProps {
  items: TimelineItem[];
  title?: string;
}

export default function Timeline({ items, title }: TimelineProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="card">
      {title && (
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      )}
      <div className="relative">
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />
        <div className="space-y-6">
          {items.map((item, index) => (
            <TimelineEntry key={item.id} item={item} isLast={index === items.length - 1} />
          ))}
        </div>
      </div>
    </div>
  );
}

interface TimelineEntryProps {
  item: TimelineItem;
  isLast: boolean;
}

function TimelineEntry({ item, isLast }: TimelineEntryProps) {
  const getStatusConfig = () => {
    switch (item.status) {
      case 'completed':
        return {
          color: 'bg-success-500',
          icon: item.icon || <CheckCircle className="w-5 h-5 text-white" />,
          borderColor: 'border-success-200',
        };
      case 'warning':
        return {
          color: 'bg-warning-500',
          icon: item.icon || <AlertCircle className="w-5 h-5 text-white" />,
          borderColor: 'border-warning-200',
        };
      case 'error':
        return {
          color: 'bg-danger-500',
          icon: item.icon || <XCircle className="w-5 h-5 text-white" />,
          borderColor: 'border-danger-200',
        };
      default:
        return {
          color: 'bg-gray-400',
          icon: item.icon || <Clock className="w-5 h-5 text-white" />,
          borderColor: 'border-gray-200',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div className="relative pl-10">
      <div
        className={cn(
          'absolute left-2 w-8 h-8 rounded-full flex items-center justify-center',
          config.color
        )}
      >
        {config.icon}
      </div>
      {!isLast && (
        <div className="absolute left-5 top-8 bottom-0 w-0.5 bg-gray-200" />
      )}
      <div className={cn('pt-1', item.description ? 'pb-4' : '')}>
        <div className="flex items-start justify-between">
          <h4 className="text-sm font-medium text-gray-900">{item.title}</h4>
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {formatDateTime(item.timestamp)}
          </span>
        </div>
        {item.description && (
          <p className="mt-1 text-sm text-gray-600">{item.description}</p>
        )}
        {item.user && (
          <p className="mt-1 text-xs text-gray-500">操作人：{item.user}</p>
        )}
      </div>
    </div>
  );
}

export function createInterviewTimeline(interview: any): TimelineItem[] {
  const items: TimelineItem[] = [];

  items.push({
    id: 'created',
    title: '面试预约创建',
    description: `预约时间：${formatDateTime(interview.scheduledAt)}`,
    timestamp: interview.createdAt,
    status: 'completed',
    user: '系统',
  });

  if (interview.status === 'CONFIRMED') {
    items.push({
      id: 'confirmed',
      title: '面试已确认',
      description: '客户已确认面试时间',
      timestamp: interview.updatedAt,
      status: 'completed',
      user: '客户',
    });
  }

  if (interview.status === 'IN_PROGRESS') {
    items.push({
      id: 'in_progress',
      title: '面试进行中',
      description: '面试已开始',
      timestamp: interview.actualAt || interview.updatedAt,
      status: 'warning',
    });
  }

  if (interview.status === 'COMPLETED') {
    items.push({
      id: 'completed',
      title: '面试已完成',
      description: interview.feedback
        ? `客户评价：${interview.feedback.overallRating}分`
        : '等待客户反馈',
      timestamp: interview.actualAt || interview.updatedAt,
      status: 'completed',
    });
    
    if (interview.feedback) {
      items.push({
        id: 'feedback',
        title: '客户反馈已提交',
        description: interview.feedback.comments,
        timestamp: interview.feedback.createdAt,
        status: 'completed',
        user: '客户',
      });
    }
  }

  if (interview.status === 'CANCELLED') {
    items.push({
      id: 'cancelled',
      title: '面试已取消',
      timestamp: interview.updatedAt,
      status: 'error',
    });
  }

  if (interview.status === 'NO_SHOW') {
    items.push({
      id: 'no_show',
      title: '面试未出席',
      timestamp: interview.updatedAt,
      status: 'error',
    });
  }

  return items;
}

export function createNannyTimeline(nanny: any): TimelineItem[] {
  const items: TimelineItem[] = [];

  items.push({
    id: 'created',
    title: '档案创建',
    description: `姓名：${nanny.name}，年龄：${nanny.age}岁`,
    timestamp: nanny.createdAt,
    status: 'completed',
    user: '管理员',
  });

  if (nanny.ocrResult) {
    items.push({
      id: 'ocr',
      title: 'OCR 识别完成',
      description: nanny.ocrResult.verifiedName ? '信息已核实' : '等待核实',
      timestamp: nanny.ocrResult.createdAt,
      status: nanny.ocrResult.verifiedName ? 'completed' : 'warning',
    });
  }

  if (nanny.medicalExam) {
    items.push({
      id: 'medical',
      title: '体检报告提交',
      description: `医院：${nanny.medicalExam.hospital || '未知'}`,
      timestamp: nanny.medicalExam.createdAt,
      status: nanny.medicalExam.overallStatus === 'APPROVED' ? 'completed' : 'warning',
    });
  }

  if (nanny.status === 'VERIFIED') {
    items.push({
      id: 'verified',
      title: '背调核实通过',
      timestamp: nanny.updatedAt,
      status: 'completed',
      user: '审核员',
    });
  }

  if (nanny.status === 'REJECTED') {
    items.push({
      id: 'rejected',
      title: '背调核实不通过',
      timestamp: nanny.updatedAt,
      status: 'error',
      user: '审核员',
    });
  }

  return items;
}
