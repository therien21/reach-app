/**
 * HealthKit integration for REACH
 *
 * Uses expo-health (which wraps Apple HealthKit on iOS).
 * On Android or web, all functions return null gracefully.
 *
 * Data read:
 *  - Sleep analysis: total hours, bedtime, wake time, deep sleep, REM
 *  - Activity: active minutes (exercise time), steps, calories burned
 *  - Vitals: resting heart rate
 */

import { Platform } from 'react-native';
import { deriveSleepQuality } from '@/constants/reach';
import type { SleepData, ActivityData } from '@/types';

// Lazy-import expo-health only on iOS to avoid Android bundling issues
let Health: typeof import('expo-health') | null = null;

if (Platform.OS === 'ios') {
  try {
    Health = require('expo-health');
  } catch {
    console.warn('[HealthKit] expo-health not available');
  }
}

export const isHealthKitAvailable = Platform.OS === 'ios' && Health !== null;

// ─── Permissions ──────────────────────────────────────────────────────────────

export const requestHealthPermissions = async (): Promise<boolean> => {
  if (!isHealthKitAvailable || !Health) return false;

  try {
    const permissions = {
      read: [
        Health.HealthDataType.SleepAnalysis,
        Health.HealthDataType.StepCount,
        Health.HealthDataType.ActiveEnergyBurned,
        Health.HealthDataType.AppleExerciseTime,
        Health.HealthDataType.RestingHeartRate,
        Health.HealthDataType.HeartRate,
      ],
      write: [],
    };

    await Health.requestPermissionsAsync(permissions);
    return true;
  } catch (error) {
    console.error('[HealthKit] Permission request failed:', error);
    return false;
  }
};

// ─── Date helpers ─────────────────────────────────────────────────────────────

const startOfDay = (date: Date): Date => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const endOfDay = (date: Date): Date => {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
};

const daysAgo = (n: number): Date => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};

// ─── Sleep ────────────────────────────────────────────────────────────────────

export const readTodaySleep = async (): Promise<SleepData | null> => {
  if (!isHealthKitAvailable || !Health) return null;

  try {
    // Sleep is typically read for the previous night (yesterday 6pm → today noon)
    const sleepStart = new Date();
    sleepStart.setDate(sleepStart.getDate() - 1);
    sleepStart.setHours(18, 0, 0, 0);

    const sleepEnd = new Date();
    sleepEnd.setHours(12, 0, 0, 0);

    const samples = await Health.queryAsync(Health.HealthDataType.SleepAnalysis, {
      from: sleepStart,
      to: sleepEnd,
      limit: 100,
    });

    if (!samples || samples.length === 0) return null;

    let totalMs = 0;
    let deepMs = 0;
    let remMs = 0;
    let earliestStart: Date | null = null;
    let latestEnd: Date | null = null;

    for (const s of samples) {
      const start = new Date(s.startDate);
      const end = new Date(s.endDate);
      const durationMs = end.getTime() - start.getTime();

      // Only count "asleep" categories (not in-bed time)
      const category = s.value as string;
      if (
        category === 'ASLEEP' ||
        category === 'ASLEEPCORE' ||
        category === 'ASLEEPDEEP' ||
        category === 'ASLEEPREM'
      ) {
        totalMs += durationMs;

        if (!earliestStart || start < earliestStart) earliestStart = start;
        if (!latestEnd || end > latestEnd) latestEnd = end;

        if (category === 'ASLEEPDEEP') deepMs += durationMs;
        if (category === 'ASLEEPREM')  remMs  += durationMs;
      }
    }

    const hours    = totalMs / 3600000;
    const deepHours = deepMs / 3600000;
    const remHours  = remMs  / 3600000;

    if (hours < 0.5) return null;

    return {
      hours:    Math.round(hours * 10) / 10,
      quality:  deriveSleepQuality(hours, deepHours, remHours),
      bedtime:  earliestStart?.toISOString() ?? null,
      wakeTime: latestEnd?.toISOString() ?? null,
      deepHours: Math.round(deepHours * 10) / 10,
      remHours:  Math.round(remHours  * 10) / 10,
    };
  } catch (error) {
    console.error('[HealthKit] readTodaySleep:', error);
    return null;
  }
};

export const readSleepForDays = async (days = 7): Promise<(SleepData | null)[]> => {
  if (!isHealthKitAvailable || !Health) return Array(days).fill(null);

  const results: (SleepData | null)[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = daysAgo(i);
    // For historical days, use midnight-to-midnight approach
    const sleepStart = new Date(date);
    sleepStart.setDate(sleepStart.getDate() - 1);
    sleepStart.setHours(18, 0, 0, 0);
    const sleepEnd = new Date(date);
    sleepEnd.setHours(12, 0, 0, 0);

    try {
      const samples = await Health.queryAsync(Health.HealthDataType.SleepAnalysis, {
        from: sleepStart,
        to: sleepEnd,
        limit: 100,
      });

      if (!samples || samples.length === 0) {
        results.push(null);
        continue;
      }

      let totalMs = 0, deepMs = 0, remMs = 0;
      for (const s of samples) {
        const category = s.value as string;
        if (category?.startsWith('ASLEEP')) {
          const dur = new Date(s.endDate).getTime() - new Date(s.startDate).getTime();
          totalMs += dur;
          if (category === 'ASLEEPDEEP') deepMs += dur;
          if (category === 'ASLEEPREM')  remMs  += dur;
        }
      }

      const hours     = totalMs / 3600000;
      const deepHours = deepMs  / 3600000;
      const remHours  = remMs   / 3600000;

      results.push(
        hours >= 0.5
          ? { hours: Math.round(hours * 10) / 10, quality: deriveSleepQuality(hours, deepHours, remHours), bedtime: null, wakeTime: null, deepHours, remHours }
          : null
      );
    } catch {
      results.push(null);
    }
  }
  return results;
};

// ─── Activity ─────────────────────────────────────────────────────────────────

export const readTodayActivity = async (): Promise<ActivityData | null> => {
  if (!isHealthKitAvailable || !Health) return null;

  try {
    const today = new Date();
    const from  = startOfDay(today);
    const to    = endOfDay(today);

    const [stepsSamples, exerciseSamples, calorieSamples, hrSamples] =
      await Promise.all([
        Health.queryAsync(Health.HealthDataType.StepCount,           { from, to, limit: 1000 }),
        Health.queryAsync(Health.HealthDataType.AppleExerciseTime,   { from, to, limit: 1000 }),
        Health.queryAsync(Health.HealthDataType.ActiveEnergyBurned,  { from, to, limit: 1000 }),
        Health.queryAsync(Health.HealthDataType.RestingHeartRate,    { from, to, limit: 10 }),
      ]);

    const steps          = stepsSamples.reduce((sum, s) => sum + (s.value as number), 0);
    const activeMinutes  = exerciseSamples.reduce((sum, s) => sum + (s.value as number), 0);
    const caloriesBurned = calorieSamples.reduce((sum, s) => sum + (s.value as number), 0);
    const restingHR      = hrSamples.length > 0
      ? (hrSamples[hrSamples.length - 1].value as number)
      : null;

    return {
      steps:          Math.round(steps),
      activeMinutes:  Math.round(activeMinutes),
      caloriesBurned: Math.round(caloriesBurned),
      restingHR:      restingHR ? Math.round(restingHR) : null,
    };
  } catch (error) {
    console.error('[HealthKit] readTodayActivity:', error);
    return null;
  }
};

export const readActivityForDays = async (days = 7): Promise<(ActivityData | null)[]> => {
  if (!isHealthKitAvailable || !Health) return Array(days).fill(null);

  const results: (ActivityData | null)[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = daysAgo(i);
    const from = startOfDay(date);
    const to   = endOfDay(date);

    try {
      const [stepsSamples, exerciseSamples] = await Promise.all([
        Health.queryAsync(Health.HealthDataType.StepCount,         { from, to, limit: 1000 }),
        Health.queryAsync(Health.HealthDataType.AppleExerciseTime, { from, to, limit: 1000 }),
      ]);

      const steps         = stepsSamples.reduce((sum, s) => sum + (s.value as number), 0);
      const activeMinutes = exerciseSamples.reduce((sum, s) => sum + (s.value as number), 0);

      results.push({ steps: Math.round(steps), activeMinutes: Math.round(activeMinutes), caloriesBurned: 0, restingHR: null });
    } catch {
      results.push(null);
    }
  }
  return results;
};
