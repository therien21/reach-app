// Stub: expo-health is not available on npm. Return zeroed data for cross-platform compatibility.
import type { SleepData, ActivityData } from '@/types';

export const isHealthKitAvailable = false;

export const requestPermissions = async (): Promise<boolean> => false;
export const requestHealthPermissions = requestPermissions;

export const readTodaySleep = async (): Promise<SleepData | null> => null;

export const readTodayActivity = async (): Promise<ActivityData | null> => null;

export const readRestingHeartRate = async (): Promise<null> => null;

export const readSleepForDays = async (_days: number): Promise<(SleepData | null)[]> => [];

export const readActivityForDays = async (_days: number): Promise<(ActivityData | null)[]> => [];

export const readWeeklyData = async (): Promise<{ sleep: never[]; activity: never[]; heartRate: never[] }> => ({
  sleep: [],
  activity: [],
  heartRate: [],
});
