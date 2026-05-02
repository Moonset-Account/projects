import { useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { PlannerPage } from '@/components/PlannerPage';
import { LogsPage } from '@/components/LogsPage';

export function App() {
  const [currentPage, setCurrentPage] = useState<'planner' | 'logs'>('planner');

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <Navigation currentPage={currentPage} onPageChange={setCurrentPage} />
      
      <main className="ml-16 flex-1 flex flex-col h-screen">
        {currentPage === 'planner' ? (
          <PlannerPage />
        ) : (
          <LogsPage />
        )}
      </main>
    </div>
  );
}
