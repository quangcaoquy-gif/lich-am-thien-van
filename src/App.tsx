import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MobileShell } from './components/layout/MobileShell';
import { PersonalEventsProvider } from './hooks/usePersonalEvents';
import { TABS, TabId } from './types/navigation';
import { AstronomyView } from './views/AstronomyView';
import { CalendarView } from './views/CalendarView';
import { EventsView } from './views/EventsView';
import { TodayView } from './views/TodayView';

export function App() {
  const [activeTabId, setActiveTabId] = useState<TabId>('today');
  const [jumpTarget, setJumpTarget] = useState<{ jd: number; nonce: number } | null>(null);

  const activeTab = useMemo(
    () => TABS.find((t) => t.id === activeTabId) ?? TABS[0],
    [activeTabId]
  );

  const handleNavigateToDay = useCallback((jd: number) => {
    setJumpTarget((prev) => ({ jd, nonce: (prev?.nonce ?? 0) + 1 }));
    setActiveTabId('today');
  }, []);

  const renderView = () => {
    switch (activeTabId) {
      case 'today':
        return <TodayView jumpTarget={jumpTarget} />;
      case 'calendar':
        return <CalendarView onNavigateToDay={handleNavigateToDay} />;
      case 'astronomy':
        return <AstronomyView />;
      case 'events':
        return <EventsView />;
      default:
        return <TodayView jumpTarget={jumpTarget} />;
    }
  };

  return (
    <PersonalEventsProvider>
      <MobileShell activeTab={activeTab} onSelectTab={setActiveTabId}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTabId}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </MobileShell>
    </PersonalEventsProvider>
  );
}

export default App;
