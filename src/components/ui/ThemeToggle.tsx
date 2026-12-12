import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

export const ThemeToggle: React.FC = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      whileTap={{ scale: 0.94, y: 1.5 }}
      transition={{ type: 'spring', stiffness: 450, damping: 18 }}
      aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
      title={isDark ? 'Nắng Mai Sân Quê (Sáng)' : 'Đêm Trăng Thanh Bình (Tối)'}
      className="clay-button relative flex h-11 min-w-[68px] items-center rounded-full p-1.5 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-terracotta/50"
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 450, damping: 22 }}
        className={`flex h-8 w-8 items-center justify-center rounded-full shadow-sm ${
          isDark
            ? 'ml-auto bg-[#2D3B56] text-[#FFE6A7] border border-[#FFE6A7]/25'
            : 'mr-auto bg-[#FFF4DC] text-[#D95338] border border-[#F2A93B]/35'
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.span
              key="moon"
              initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-center"
            >
              <Moon className="h-4 w-4" strokeWidth={2.2} />
            </motion.span>
          ) : (
            <motion.span
              key="sun"
              initial={{ opacity: 0, rotate: 45, scale: 0.7 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: -45, scale: 0.7 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-center"
            >
              <Sun className="h-4 w-4" strokeWidth={2.2} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.span>
    </motion.button>
  );
};
