import { api } from './api';
import type { OverviewStats, SubscriptionStatus, UserProfile } from '../types';

export const analyticsService = {
  getOverview: () => api.get<OverviewStats>('/analytics/overview'),
  ping: () => api.post<{ currentStreak: number; longestStreak: number }>('/activity/ping', {}),
};

export const billingService = {
  getStatus: () => api.get<SubscriptionStatus>('/billing/status'),
};

export const profileService = {
  get: () => api.get<UserProfile | null>('/profile'),
  update: (data: Partial<{ gradeLevel: string; gpa: number; goalGpa: number }>) =>
    api.patch<UserProfile>('/profile', data),
};
