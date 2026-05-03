import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { dbManager } from './database'

interface DBContextType {
  isInitialized: boolean
  isLoading: boolean
  error: Error | null
}

const DBContext = createContext<DBContextType | null>(null)

export function DBProvider({ children }: { children: ReactNode }) {
  const [isInitialized, setIsInitialized] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const init = async () => {
      try {
        setIsLoading(true)
        await dbManager.initialize()
        setIsInitialized(true)
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to initialize database'))
      } finally {
        setIsLoading(false)
      }
    }

    init()

    return () => {
      dbManager.close()
    }
  }, [])

  return (
    <DBContext.Provider value={{ isInitialized, isLoading, error }}>
      {children}
    </DBContext.Provider>
  )
}

export function useDB() {
  const context = useContext(DBContext)
  if (!context) {
    throw new Error('useDB must be used within a DBProvider')
  }
  return context
}
