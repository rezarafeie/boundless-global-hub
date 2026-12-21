export type CampaignType = 'blackfriday' | 'yalda';

export interface CampaignTheme {
  type: CampaignType;
  /** Persian campaign name used in sentences and admin. */
  name: string;
  /** Short label printed on badges and strips. */
  badge: string;
  path: string;
}

export const campaigns: Record<CampaignType, CampaignTheme> = {
  blackfriday: { type: 'blackfriday', name: 'بلک فرایدی', badge: 'BLACK FRIDAY', path: '/blackfriday' },
  yalda: { type: 'yalda', name: 'یلدا', badge: 'جشنواره یلدا', path: '/yalda' },
};

export const campaignTheme = (type?: string | null): CampaignTheme =>
  campaigns[(type as CampaignType)] ?? campaigns.blackfriday;
