'use client'

import { useEffect } from 'react'
import { useMap } from 'react-leaflet'
import L from 'leaflet'

const assets = {
  boundaries: '/maps/india-states.geojson.gz',
  roads: '/maps/india-national-highways.geojson.gz',
}

const geoJSONCache = new Map()

function loadGeoJSON(url) {
  if (!geoJSONCache.has(url)) {
    const request = (async () => {
      try {
        if (typeof DecompressionStream === 'undefined') {
          throw new Error('This browser does not support loading compressed offline map data.')
        }

        const response = await fetch(url)
        if (!response.ok) throw new Error(`Unable to load offline map data (${response.status}).`)
        if (!response.body) throw new Error('Offline map data response was empty.')

        const stream = response.body.pipeThrough(new DecompressionStream('gzip'))
        return await new Response(stream).json()
      } catch (error) {
        geoJSONCache.delete(url)
        throw error
      }
    })()
    geoJSONCache.set(url, request)
  }

  return geoJSONCache.get(url)
}

export default function OfflineIndiaLayers({ showBoundaries = true, showRoads = true, onStatus }) {
  const map = useMap()

  useEffect(() => {
    let active = true
    const layers = []
    const requestedAssets = [
      showBoundaries ? loadGeoJSON(assets.boundaries) : null,
      showRoads ? loadGeoJSON(assets.roads) : null,
    ]

    Promise.all(requestedAssets).then(([boundaries, roads]) => {
      if (!active) return

      const renderer = L.canvas({ padding: 0.25 })
      if (boundaries) {
        layers.push(L.geoJSON(boundaries, {
          renderer,
          style: { color: '#38bdf8', weight: 1.2, opacity: 0.85, fillColor: '#1d4ed8', fillOpacity: 0.025 },
          onEachFeature: (feature, layer) => {
            if (feature.properties?.name) layer.bindTooltip(feature.properties.name)
          },
        }).addTo(map))
      }
      if (roads) {
        layers.push(L.geoJSON(roads, {
          attribution: '&copy; OpenStreetMap contributors',
          renderer,
          style: { color: '#fbbf24', weight: 1.4, opacity: 0.82 },
        }).addTo(map))
      }
      onStatus?.({ status: 'ready' })
    }).catch((error) => {
      if (active) onStatus?.({ status: 'error', message: error.message })
    })

    return () => {
      active = false
      layers.forEach((layer) => map.removeLayer(layer))
    }
  }, [map, showBoundaries, showRoads, onStatus])

  return null
}
