import React from 'react';
import { CaseStatus, PrintJobStatus, PrinterStatus } from '~/types';
import { getStatusBadgeClass, getStatusLabel, cn } from '~/utils';

interface StatusBadgeProps {
  status: CaseStatus | PrintJobStatus | PrinterStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span className={cn('status-badge', getStatusBadgeClass(status), className)}>
      {getStatusLabel(status)}
    </span>
  );
}
