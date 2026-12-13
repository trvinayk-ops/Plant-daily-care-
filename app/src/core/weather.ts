import type { WeatherDay } from './types';
import { addDays } from './dates';

export interface WeatherAdjustment {
  postponeOutdoorWater: boolean;
  shortenWaterBy: number; // days
  reason?: string;
  rainToday: number; rainYesterday: number; maxTemp: number | null;
}

export const RAIN_TODAY_MM = 5;
export const RAIN_YESTERDAY_MM = 10;
export const HEAT_C = 38;

/** Pure rules: rain postpones outdoor watering, heat waves shorten the interval by a day. */
export function weatherAdjustment(days: WeatherDay[] | undefined, todayISO: string): WeatherAdjustment {
  const none: WeatherAdjustment = { postponeOutdoorWater: false, shortenWaterBy: 0, rainToday: 0, rainYesterday: 0, maxTemp: null };
  if (!days || days.length === 0) return none;
  const t = days.find((d) => d.date === todayISO);
  const y = days.find((d) => d.date === addDays(todayISO, -1));
  const rainToday = t?.rainMm ?? 0;
  const rainYesterday = y?.rainMm ?? 0;
  const maxTemp = t?.maxTempC ?? null;
  if (rainToday >= RAIN_TODAY_MM || rainYesterday >= RAIN_YESTERDAY_MM) {
    return { postponeOutdoorWater: true, shortenWaterBy: 0, rainToday, rainYesterday, maxTemp,
      reason: rainToday >= RAIN_TODAY_MM ? `Rain expected today (${rainToday.toFixed(0)} mm)` : `Heavy rain yesterday (${rainYesterday.toFixed(0)} mm)` };
  }
  if (maxTemp !== null && maxTemp >= HEAT_C) {
    return { postponeOutdoorWater: false, shortenWaterBy: 1, rainToday, rainYesterday, maxTemp, reason: `Heat wave: ${maxTemp.toFixed(0)}°C today` };
  }
  return { ...none, rainToday, rainYesterday, maxTemp };
}
