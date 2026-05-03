import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Wrench, LayoutDashboard, Bell } from 'lucide-react'
import { useNotifications } from '@/hooks/useData'
import { cn } from '@/utils/cn'

export function Layout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { unreadCount } = useNotifications()

  const navItems = [
    {
      path: '/',
      label: '接车检查',
      icon: Wrench,
    },
    {
      path: '/dashboard',
      label: '进度看板',
      icon: LayoutDashboard,
    },
  ]

  return (
    <div className='min-h-screen bg-gray-50 flex flex-col'>
      <header className='bg-white border-b border-gray-200 sticky top-0 z-40'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex items-center justify-between h-16'>
            <div className='flex items-center gap-3'>
              <div className='w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center'>
                <Wrench className='w-6 h-6 text-white' />
              </div>
              <div>
                <h1 className='text-lg font-semibold text-gray-900'>单车维修管理系统</h1>
                <p className='text-xs text-gray-500'>Bike Repair Shop System</p>
              </div>
            </div>

            <nav className='hidden md:flex items-center gap-1'>
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive =
                  item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path)
                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                      isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-100'
                    )}
                  >
                    <Icon className='w-4 h-4' />
                    {item.label}
                  </button>
                )
              })}
            </nav>

            <div className='flex items-center gap-4'>
              <button className='relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors'>
                <Bell className='w-5 h-5' />
                {unreadCount > 0 && (
                  <span className='absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center'>
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <nav className='md:hidden bg-white border-b border-gray-200 sticky top-16 z-30'>
        <div className='flex'>
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive =
              item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path)
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={cn(
                  'flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium transition-colors',
                  isActive ? 'text-blue-600 bg-blue-50' : 'text-gray-500'
                )}
              >
                <Icon className='w-5 h-5' />
                {item.label}
              </button>
            )
          })}
        </div>
      </nav>

      <main className='flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6'>
        <Outlet />
      </main>
    </div>
  )
}
