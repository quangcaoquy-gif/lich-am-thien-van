import React from 'react';
import { TabDefinition, TabId } from '../../types/navigation';
import { BottomTabBar } from './BottomTabBar';
import { TopHeader } from './TopHeader';

interface MobileShellProps {
  activeTab: TabDefinition;
  onSelectTab: (tab: TabId) => void;
  children: React.ReactNode;
}

export const MobileShell: React.FC<MobileShellProps> = ({
  activeTab,
  onSelectTab,
  children,
}) => {
  return (
    <div className="min-h-[100dvh] w-full flex justify-center">
      {/* Mobile-First Container: edge-to-edge on mobile, max-w 430px centered on desktop */}
      <div className="app-shell relative flex min-h-[100dvh] w-full max-w-[430px] flex-col sm:border-x sm:border-hairline sm:shadow-[0_0_64px_rgba(92,55,28,0.12)] dark:sm:shadow-[0_0_80px_rgba(4,8,18,0.65)]">
        {/* Subtle 3% Dó paper grain texture */}
        <div
          aria-hidden="true"
          className="paper-grain-overlay pointer-events-none fixed inset-0 z-0 mx-auto max-w-[430px]"
        />

        <TopHeader activeTab={activeTab} />

        <main className="relative z-10 flex-1 px-4 pt-4 pb-tabbar-safe">
          {children}
        </main>

        <BottomTabBar activeTab={activeTab.id} onSelectTab={onSelectTab} />
      </div>
    </div>
  );
};
