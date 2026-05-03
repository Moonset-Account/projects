import { Routes, Route } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { CheckInPage } from '@/pages/CheckInPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { useDB } from '@/lib/dbContext'
import { Loading } from '@/components/ui/Loading'
import { ErrorState } from '@/components/ui/ErrorState'

function App() {
  const { isInitialized, isLoading, error } = useDB()

  if (isLoading) {
    return <Loading text='正在初始化数据库...' fullScreen />
  }

  if (error) {
    return (
      <ErrorState
        title='数据库初始化失败'
        message={error.message}
        fullScreen
      />
    )
  }

  if (!isInitialized) {
    return <Loading text='正在准备数据...' fullScreen />
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path='/' element={<CheckInPage />} />
        <Route path='/dashboard' element={<DashboardPage />} />
      </Route>
    </Routes>
  )
}

export default App
