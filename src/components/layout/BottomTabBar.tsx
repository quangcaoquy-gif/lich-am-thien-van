import React from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, ListTodo, LucideIcon, Moon, Orbit } from 'lucide-react';
import { TABS, TabId } from '../../types/navigation';

interface BottomTabBarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const TAB_ICONS: Record<TabId, LucideIcon> = {
  today: Moon,
  calendar: CalendarDays,
  astronomy: Orbit,
  events: ListTodo,
};

export const BottomTabBar: React.FC<BottomTabBarProps> = ({ activeTab, onSelectTab }) => {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(10px,env(safe-area-inset-bottom))]">
      <nav
        aria-label="Điều hướng chính"
        className="pointer-events-auto clay-card w-full max-w-[406px] rounded-[28px] px-2 py-1.5"
      >
        <ul className="grid grid-cols-4 gap-1">
          {TABS.map((tab) => {
            const Icon = TAB_ICONS[tab.id];
            const isActive = activeTab === tab.id;

            return (
              <li key={tab.id}>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94, y: 1 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                  onClick={() => onSelectTab(tab.id)}
                  aria-label={tab.title}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex min-h-[48px] min-w-[44px] w-full flex-col items-center justify-center gap-1 rounded-[20px] py-1.5 px-1 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/40 ${
                    isActive
                      ? 'text-[#B83B24] dark:text-[#FFE6A7]'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="bottomTabActivePill"
                      transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                      className="absolute inset-0 rounded-[20px] bg-[#D95338]/12 dark:bg-[#FFE6A7]/14 border border-[#D95338]/20 dark:border-[#FFE6A7]/20"
                      style={{
                        boxShadow:
                          'inset 0 2px 3px rgba(255,255,255,0.65), inset 0 -2px 4px rgba(184,59,36,0.12)',
                      }}
                    />
                  )}
                  <motion.span
                    animate={isActive ? { y: -1.5, scale: 1.08 } : { y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                    className="relative z-10 flex items-center justify-center"
                  >
                    <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.25 : 1.8} />
                  </motion.span>
                  <span
                    className={`relative z-10 text-[10.5px] leading-none tracking-tight ${
                      isActive ? 'font-extrabold' : 'font-semibold'
                    }`}
                  >
                    {tab.shortLabel}
                  </span>
                </motion.button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
};
