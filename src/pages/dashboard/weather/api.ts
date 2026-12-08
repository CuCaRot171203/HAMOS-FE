export const weatherLocations = [
  { value: 'hanoi', label: 'Hà Nội, Việt Nam', latitude: 21.0285, longitude: 105.8542 },
  { value: 'hcm', label: 'TP. Hồ Chí Minh', latitude: 10.8231, longitude: 106.6297 },
  { value: 'danang', label: 'Đà Nẵng', latitude: 16.0544, longitude: 108.2022 },
] as const
export type WeatherHour = { time: string; temperature: number; code: number; isDay: boolean; rainChance: number | null }
export type WeatherData = { temperature: number; feelsLike: number; humidity: number; wind: number; code: number; isDay: boolean; low: number; high: number; time: string; hours: WeatherHour[]; sunrise: string | null; sunset: string | null; uvMax: number | null }
export function weatherCondition(code: number, isDay = true): { label: string; icon: string } {
  if (code === 0) return { label: isDay ? 'Trời quang, có nắng' : 'Đêm quang đãng', icon: isDay ? 'sun' : 'moon' }
  if (code >= 1 && code <= 3) return { label: code === 3 ? 'Nhiều mây' : 'Có mây', icon: code === 3 || !isDay ? 'cloud' : 'partly-cloudy' }
  if ([45, 48].includes(code)) return { label: 'Sương mù', icon: 'cloud' }
  if ([51, 53, 55, 56, 57].includes(code)) return { label: 'Mưa phùn', icon: 'rain' }
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { label: 'Có mưa', icon: 'rain' }
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { label: 'Có tuyết', icon: 'snow' }
  if ([95, 96, 97, 99].includes(code)) return { label: 'Mưa dông', icon: 'storm' }
  return { label: 'Chưa rõ trạng thái', icon: 'cloud' }
}
export function parseWeather(payload: unknown): WeatherData {
  const body = payload as { current?: Record<string, unknown>; daily?: Record<string, unknown[]>; hourly?: Record<string, unknown[]> }
  const current = body?.current
  const values = [current?.temperature_2m, current?.apparent_temperature, current?.relative_humidity_2m, current?.wind_speed_10m, current?.weather_code, current?.is_day, body?.daily?.temperature_2m_min?.[0], body?.daily?.temperature_2m_max?.[0]]
  if (!values.every((value) => typeof value === 'number' && Number.isFinite(value)) || typeof current?.time !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(current.time)) throw new Error('Dữ liệu thời tiết chưa đầy đủ. Vui lòng thử lại.')
  const [temperature, feelsLike, humidity, wind, code, day, low, high] = values as number[]
  const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
  const isoTime = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)
  const hourly = body.hourly
  const hours: WeatherHour[] = Array.isArray(hourly?.time) ? hourly.time.flatMap((time, index) => {
    const temp = hourly.temperature_2m?.[index], condition = hourly.weather_code?.[index], isDay = hourly.is_day?.[index], rain = hourly.precipitation_probability?.[index]
    if (!isoTime(time) || time < (current.time as string) || !finite(temp) || !finite(condition) || (isDay !== 0 && isDay !== 1)) return []
    return [{ time, temperature: temp, code: condition, isDay: isDay === 1, rainChance: finite(rain) && rain >= 0 && rain <= 100 ? rain : null }]
  }).slice(0, 6) : []
  const sunrise = body.daily?.sunrise?.[0], sunset = body.daily?.sunset?.[0], uv = body.daily?.uv_index_max?.[0]
  return { temperature, feelsLike, humidity, wind, code, isDay: day === 1, low, high, time: current.time, hours, sunrise: isoTime(sunrise) ? sunrise : null, sunset: isoTime(sunset) ? sunset : null, uvMax: finite(uv) && uv >= 0 ? uv : null }
}
export async function getWeather(locationId: string, signal: AbortSignal): Promise<WeatherData> {
  const location = weatherLocations.find((item) => item.value === locationId)
  if (!location) throw new Error('Vị trí thời tiết không hợp lệ.')
  const params = new URLSearchParams({ latitude: String(location.latitude), longitude: String(location.longitude), current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day', hourly: 'temperature_2m,weather_code,is_day,precipitation_probability', daily: 'temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max', timezone: 'Asia/Ho_Chi_Minh', forecast_days: '2', temperature_unit: 'celsius', wind_speed_unit: 'kmh' })
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]), credentials: 'omit' })
  if (!response.ok) throw new Error('Dịch vụ thời tiết đang bận. Vui lòng thử lại sau.')
  return parseWeather(await response.json())
}
