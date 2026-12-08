import { useEffect, useState } from 'react'
import { HMAlert, HMButton, HMCard, HMDrawer, HMIcon, HMSelect, HMWeatherArt } from '../../../common'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import { fetchWeather } from '../../../store/weatherSlice'
import { weatherCondition, weatherLocations } from '../weather/api'

export function WeatherWidget() {
  const dispatch = useAppDispatch()
  const [sourceOpen, setSourceOpen] = useState(false)
  const { location, data, status, error } = useAppSelector((state) => state.weather)
  useEffect(() => {
    const refresh = () => { if (document.visibilityState !== 'hidden') void dispatch(fetchWeather({ location })) }
    refresh()
    const timer = window.setInterval(refresh, 10 * 60 * 1000)
    document.addEventListener('visibilitychange', refresh)
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', refresh) }
  }, [dispatch, location])
  const condition = data ? weatherCondition(data.code, data.isDay) : null
  return <><HMCard className="dash-weather" aria-labelledby="weather-title" aria-busy={status === 'loading'}>
    <div className="dash-weather-header"><h2 id="weather-title"><HMIcon name="sun" />Thời tiết hôm nay</h2><div className="dash-weather-controls">
      <HMSelect aria-label="Vị trí thời tiết" value={location} options={weatherLocations.map(({ value, label }) => ({ value, label }))} onChange={(value) => void dispatch(fetchWeather({ location: value }))} />
      <HMButton type="text" aria-label="Cập nhật thời tiết" loading={status === 'loading'} icon={<HMIcon name="refresh" />} onClick={() => void dispatch(fetchWeather({ location, force: true }))} />
    </div></div>
    {data && condition ? <div className="dash-weather-content">
      <div className="dash-weather-summary">
        <div className="dash-weather-primary">
          <div className="dash-weather-current"><HMWeatherArt kind={condition.icon} /><div><strong>{Math.round(data.temperature)}°C · {condition.label}</strong><p>Thấp {Math.round(data.low)}° · Cao {Math.round(data.high)}°</p></div></div>
          <dl className="dash-weather-metrics"><div><dt><HMIcon name="thermometer" className="weather-warm" />Cảm giác như</dt><dd>{Math.round(data.feelsLike)}°C</dd></div><div><dt><HMIcon name="humidity" className="weather-water" />Độ ẩm</dt><dd>{Math.round(data.humidity)}%</dd></div><div><dt><HMIcon name="wind" className="weather-wind" />Gió</dt><dd>{Math.round(data.wind)} km/h</dd></div></dl>
        </div>
        <dl className="dash-weather-extra"><div><dt><HMIcon name="rain" className="weather-water" />Mưa giờ tới</dt><dd>{data.hours?.[0]?.rainChance == null ? '—' : `${Math.round(data.hours[0].rainChance)}%`}</dd></div><div><dt><HMIcon name="sun" className="weather-warm" />UV cao nhất hôm nay</dt><dd>{data.uvMax == null ? '—' : data.uvMax.toFixed(1)}</dd></div><div><dt><HMIcon name="sunrise" className="weather-warm" />Bình minh</dt><dd>{data.sunrise?.slice(11, 16) || '—'}</dd></div><div><dt><HMIcon name="sunset" className="weather-warm" />Hoàng hôn</dt><dd>{data.sunset?.slice(11, 16) || '—'}</dd></div></dl>
      </div>
      {Boolean(data.hours?.length) && <div className="dash-weather-forecast"><h3>Những giờ tới</h3><div className="dash-weather-hours">{data.hours.map((hour) => {
        const description = weatherCondition(hour.code, hour.isDay)
        return <div key={hour.time} className="dash-weather-hour" title={`${hour.time.slice(0, 10).split('-').reverse().join('/')} · ${description.label}`}><span>{hour.time.slice(11, 16)}</span><HMWeatherArt kind={description.icon} /><strong>{Math.round(hour.temperature)}°</strong><span className="dash-weather-rain">{hour.rainChance == null ? '—' : `${Math.round(hour.rainChance)}%`}</span></div>
      })}</div></div>}
    </div> : <p className="dash-weather-status" role="status">{status === 'loading' ? 'Đang tải thời tiết…' : 'Chưa có dữ liệu thời tiết.'}</p>}
    {error && <HMAlert type="warning" title={error} />}
    <div className="dash-weather-footer"><span>{data ? `${status === 'error' ? 'Dữ liệu lần trước · ' : ''}${data.time.slice(11, 16)} · ${data.time.slice(0, 10).split('-').reverse().join('/')} (GMT+7)` : 'Thời tiết theo khu vực đã chọn'}</span><HMButton type="text" aria-label="Thông tin nguồn thời tiết" icon={<HMIcon name="info" />} onClick={() => setSourceOpen(true)} /></div>
  </HMCard>{sourceOpen && <HMDrawer open title="Thông tin thời tiết" size={420} onClose={() => setSourceOpen(false)}>
    <p>Dữ liệu dự báo được cung cấp bởi <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>.</p>
    <p>Thời tiết theo khu vực đã chọn, cập nhật tự động mỗi 10 phút. Giờ hiển thị theo Việt Nam (GMT+7).</p>
  </HMDrawer>}</>
}
