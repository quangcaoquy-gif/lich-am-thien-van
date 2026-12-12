import React from 'react';
import { motion } from 'framer-motion';
import { NGU_HANH_MAP, NguHanhKey } from '../../theme/elements';

interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const BentoCard: React.FC<BentoCardProps> = ({
  children,
  className = '',
  delay = 0,
}) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`clay-card rounded-[28px] p-5 ${className}`}
    >
      {children}
    </motion.section>
  );
};

interface ElementBadgeProps {
  element: NguHanhKey;
  label?: string;
  serif?: boolean;
}

export const ElementBadge: React.FC<ElementBadgeProps> = ({
  element,
  label,
  serif = false,
}) => {
  const meta = NGU_HANH_MAP[element];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold tracking-tight shadow-sm ${
        serif ? 'font-serif-vn' : ''
      }`}
      style={{
        backgroundColor: meta.softBg,
        border: `1px solid ${meta.softBorder}`,
        color: meta.hex,
        boxShadow: `inset 0 1px 1px rgba(255,255,255,0.55), 0 2px 6px -2px ${meta.softBorder}`,
      }}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{
          background: `radial-gradient(circle at 35% 30%, ${meta.highlightHex}, ${meta.hex})`,
        }}
      />
      <span>{label ?? `${meta.name} (${meta.enName})`}</span>
    </span>
  );
};
