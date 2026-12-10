'use client'

import { useCallback, useState } from 'react'
import { CircleMarker, MapContainer, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import OfflineIndiaLayers from './OfflineIndiaLayers'

const INDIA_BOUNDS = [[6.5, 68.1], [37.1, 97.5]]

const metricConfig = {
  temperatureC: { label: 'Temperature', unit: '°C' },
  humidityPct: { label: 'Humidity', unit: '%' },
  windKph: { label: 'Wind speed', unit: ' km/h' },
  precipitationMm: { label: 'Rainfall', unit: ' mm' },
}


function colorForMetric(metric, value) {
  if (value == null) return '#64748b'
  if (metric === 'temperatureC') {
    if (value >= 34) return '#dc2626'
    if (value >= 29) return '#f59e0b'
    if (value >= 23) return '#10b981'
    return '#0ea5e9'
  }
  if (metric === 'humidityPct') {
    if (value >= 80) return '#1d4ed8'
    if (value >= 60) return '#0ea5e9'
    if (value >= 40) return '#10b981'
    return '#f59e0b'
  }
  if (metric === 'windKph') {
    if (value >= 30) return '#dc2626'
    if (value >= 20) return '#f59e0b'
    if (value >= 10) return '#0ea5e9'
    return '#10b981'
  }
  if (value >= 10) return '#1d4ed8'
  if (value >= 5) return '#0ea5e9'
  if (value > 0) return '#10b981'
  return '#94a3b8'
}

export default function IndiaWeatherMap({
  points = [],
  metric = 'temperatureC',
  showBoundaries = true,
  showRoads = true,
}) {
  const [mapDataError, setMapDataError] = useState('')
  const handleDataStatus = useCallback((status) => {
    setMapDataError(status.status === 'error' ? status.message : '')
  }, [])
  const { unit } = metricConfig[metric] || metricConfig.temperatureC

  return (
    <div className="relative">
      <MapContainer bounds={INDIA_BOUNDS} maxBounds={INDIA_BOUNDS} maxBoundsViscosity={1} minZoom={4} maxZoom={8} scrollWheelZoom style={{ height: '100%', minHeight: 430, width: '100%' }}>
        <OfflineIndiaLayers
          showBoundaries={showBoundaries}
          showRoads={showRoads}
          onStatus={handleDataStatus}
        />
        {points.map((point) => (
          <CircleMarker
            key={`${point.name}-${point.latitude}`}
            center={[point.latitude, point.longitude]}
            radius={10}
            pathOptions={{ color: '#ffffff', weight: 2, fillColor: colorForMetric(metric, point[metric]), fillOpacity: 0.9 }}
          >
            <Popup>
              <strong>{point.name}, {point.state}</strong>
              <br />
              {metricConfig[metric]?.label || metricConfig.temperatureC.label}: {point[metric] == null ? '—' : `${point[metric]}${unit}`}
              <br />
              {point.condition}
              <br />
              Humidity {point.humidityPct == null ? '—' : `${point.humidityPct}%`} · Wind {point.windKph == null ? '—' : `${point.windKph} km/h`}
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      {mapDataError && <p role="alert" className="absolute bottom-3 left-3 right-3 z-[1000] rounded-md border border-red-300 bg-white/95 px-3 py-2 text-sm text-red-800">{mapDataError}</p>}
    </div>
  )
}