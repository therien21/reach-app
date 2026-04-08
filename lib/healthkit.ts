// Stub: expo-health is not available on npm. Return zeroed data for cross-platform compatibility.
export const isHealthKitAvailable = false;

export const requestPermissions = async (): Promise<boolean> => false;

export const readTodaySleep = async (): Promise<null> => null;

export const readTodayActivity = async (): Promise<{ active_minutes: number; steps: number; calories: number }> => ({
  active_minutes: 0,
  steps: 0,
  calories: 0,
});

export const readRestingHeartRate = async (): Promise<null> => null;

export const readWeeklyData = async (): Promise<{ sleep: never[]; activity: never[]; heartRate: never[] }> => ({
  sleep: [],
  activity: [],
  heartRate: [],
});
