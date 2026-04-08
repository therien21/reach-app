/**
 * useHealthKit — React hook that reads Apple HealthKit data for today
 * and returns 7-day history arrays for charts.
 *
 * Returns null values gracefully on Android / web.
 */

import { useState, useEffect, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import {
  requestHealthPermissions,
  readTodaySleep,
  readTodayActivity,
  readSleepForDays,
  readActivityForDays,
  isHealthKitAvailable,
} from '@/lib/healthkit';
import type { SleepData, ActivityData } from '@/types';

export interface HealthKitHookResult {
  // Today's values
  sleep:    SleepData   | null;
  activity: ActivityData | null;
  // 7-day arrays (index 0 = oldest)
  sleepHistory:    (SleepData    | null)[];
  activityHistory: (ActivityData | null)[];
  // Meta
  isAvailable:  boolean;
  isLoading:    boolean;
  hasPermission: boolean;
  lastUpdated:  Date | null;
  refresh:      () => Promise<void>;
  requestPermissions: () => Promise<boolean>;
}

export const useHealthKit = (): HealthKitHookResult => {
  const [sleep,           setSleep]           = useState<SleepData   | null>(null);
  const [activity,        setActivity]        = useState<ActivityData | null>(null);
  const [sleepHistory,    setSleepHistory]    = useState<(SleepData   | null)[]>([]);
  const [activityHistory, setActivityHistory] = useState<(ActivityData | null)[]>([]);
  const [isLoading,       setIsLoading]       = useState(false);
  const [hasPermission,   setHasPermission]   = useState(false);
  const [lastUpdated,     setLastUpdated]     = useState<Date | null>(null);

  const requestPermissions = useCallback(async (): Promise<boolean> => {
    const granted = await requestHealthPermissions();
    setHasPermission(granted);
    return granted;
  }, []);

  const refresh = useCallback(async () => {
    if (!isHealthKitAvailable) return;
    setIsLoading(true);
    try {
      const [todaySleep, todayActivity, sleepHist, activityHist] =
        await Promise.all([
          readTodaySleep(),
          readTodayActivity(),
          readSleepForDays(7),
          readActivityForDays(7),
        ]);

      setSleep(todaySleep);
      setActivity(todayActivity);
      setSleepHistory(sleepHist);
      setActivityHistory(activityHist);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('[useHealthKit] refresh error:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    if (!isHealthKitAvailable) return;

    (async () => {
      const granted = await requestPermissions();
      if (granted) await refresh();
    })();
  }, []);

  // Refresh when app comes to foreground
  useEffect(() => {
    if (!isHealthKitAvailable) return;

    const subscription = AppState.addEventListener(
      'change',
      (nextState: AppStateStatus) => {
        if (nextState === 'active') {
          refresh();
        }
      }
    );
    return () => subscription.remove();
  }, [refresh]);

  return {
    sleep,
    activity,
    sleepHistory,
    activityHistory,
    isAvailable:  isHealthKitAvailable,
    isLoading,
    hasPermission,
    lastUpdated,
    refresh,
    requestPermissions,
  };
};
