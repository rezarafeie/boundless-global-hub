import React, { createContext, useContext, useEffect } from 'react';
import { useBlackFriday } from '@/hooks/useBlackFriday';
import type { CampaignTheme } from '@/lib/campaign';

interface BlackFridayContextType {
  isActive: boolean;
  campaign: CampaignTheme;
  settings: any;
  discounts: any[];
  getCourseDiscount: (courseId: string) => number;
}

const BlackFridayContext = createContext<BlackFridayContextType | undefined>(undefined);

export const BlackFridayProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isActive, settings, discounts, getCourseDiscount, campaign } = useBlackFriday();

  // Color-changing functionality removed as per user request

  return (
    <BlackFridayContext.Provider value={{ isActive: !!isActive, campaign, settings, discounts: discounts || [], getCourseDiscount }}>
      {children}
    </BlackFridayContext.Provider>
  );
};

export const useBlackFridayContext = () => {
  const context = useContext(BlackFridayContext);
  if (context === undefined) {
    throw new Error('useBlackFridayContext must be used within BlackFridayProvider');
  }
  return context;
};