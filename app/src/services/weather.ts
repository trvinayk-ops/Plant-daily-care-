import type { WeatherDay } from '../core/types';

/** Free Open-Meteo APIs (no key). */
export async function geocodeCity(name: string): Promise<{ name: string; lat: number; lon: number } | null> {
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&name=${encodeURIComponent(name)}`);
  if (!r.ok) return null;
  const j = await r.json();
  const g = j.results?.[0];
  return g ? { name: `${g.name}${g.admin1 ? ', ' + g.admin1 : ''}`, lat: g.latitude, lon: g.longitude } : null;
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherDay[]> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=precipitation_sum,temperature_2m_max&past_days=1&forecast_days=3&timezone=auto`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Weather unavailable (${r.status})`);
  const j = await r.json();
  const d = j.daily;
  return (d.time as string[]).map((date, i) => ({ date, rainMm: d.precipitation_sum[i] ?? 0, maxTempC: d.temperature_2m_max[i] ?? 0 }));
}
