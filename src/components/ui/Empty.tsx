import { Package, Inbox, FileText, Users, Wrench } from 'lucide-react'
import { cn } from '@/utils/cn'

interface EmptyProps {
  icon?: 'package' | 'inbox' | 'file' | 'users' | 'wrench'
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}

const iconMap = {
  package: Package,
  inbox: Inbox,
  file: FileText,
  users: Users,
  wrench: Wrench,
}

export function Empty({ icon = 'inbox', title, description, action, className }: EmptyProps) {
  const Icon = iconMap[icon]

  return (
    <div className={cn('flex flex-col items-center justify-center py-12 px-4 text-center', className)}>
      <div className='w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4'>
        <Icon className='w-8 h-8 text-gray-400' />
      </div>
      <h3 className='text-gray-700 font-medium mb-1'>{title}</h3>
      {description && <p className='text-gray-500 text-sm mb-4'>{description}</p>}
      {action}
    </div>
  )
}
