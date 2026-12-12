import React from 'react';
import { motion } from 'framer-motion';
import { TabDefinition } from '../../types/navigation';
import { ThemeToggle } from '../ui/ThemeToggle';

interface TopHeaderProps {
  activeTab: TabDefinition;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ activeTab }) => {
  return (
    <header className="glass-surface sticky top-0 z-30 border-b border-hairline pt-safe px-5 pb-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {/* Warm terracotta lantern bead */}
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{
                background: 'radial-gradient(circle at 35% 30%, #F27D63, #D95338)',
                boxShadow: '0 0 8px rgba(217, 83, 56, 0.45)',
              }}
            />
            <span className="font-serif-vn italic text-[11.5px] font-medium tracking-wide text-ink-secondary">
              Lịch Âm Thiên Văn
            </span>
          </div>
          <motion.h1
            key={activeTab.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="mt-0.5 truncate text-[21px] font-extrabold tracking-tight text-ink-primary"
          >
            {activeTab.title}
          </motion.h1>
        </div>

        <ThemeToggle />
      </div>
    </header>
  );
};
