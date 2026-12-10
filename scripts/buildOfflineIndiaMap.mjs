import { mkdir, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'

const sourceRoot = 'https://raw.githubusercontent.com/datta07/INDIAN-SHAPEFILES/08490eaab1b9bb4b55addfb1d2c742586c8d22e0/INDIA'
const toleranceMeters = 120
const roadsPerFeature = 1000

async function downloadGeoJSON(path) {
  const response = await fetch(`${sourceRoot}/${path}`)
  if (!response.ok) throw new Error(`Unable to download ${path}: HTTP ${response.status}`)
  return response.json()
}

function distanceToSegmentSquared(point, start, end) {
  const latitudeScale = Math.cos(((start[1] + end[1] + point[1]) / 3) * Math.PI / 180)
  const pointX = point[0] * 111320 * latitudeScale
  const pointY = point[1] * 110540
  const startX = start[0] * 111320 * latitudeScale
  const startY = start[1] * 110540
  const endX = end[0] * 111320 * latitudeScale
  const endY = end[1] * 110540
  const dx = endX - startX
  const dy = endY - startY
  const lengthSquared = dx * dx + dy * dy
  if (!lengthSquared) return (pointX - startX) ** 2 + (pointY - startY) ** 2
  const projection = Math.max(0, Math.min(1, ((pointX - startX) * dx + (pointY - startY) * dy) / lengthSquared))
  const nearestX = startX + projection * dx
  const nearestY = startY + projection * dy
  return (pointX - nearestX) ** 2 + (pointY - nearestY) ** 2
}

function simplifyLine(coordinates) {
  if (coordinates.length <= 2) return coordinates
  const keep = new Uint8Array(coordinates.length)
  const stack = [[0, coordinates.length - 1]]
  const toleranceSquared = toleranceMeters * toleranceMeters
  keep[0] = 1
  keep[coordinates.length - 1] = 1

  while (stack.length) {
    const [startIndex, endIndex] = stack.pop()
    let farthestIndex = -1
    let farthestDistance = toleranceSquared
    for (let index = startIndex + 1; index < endIndex; index += 1) {
      const distance = distanceToSegmentSquared(coordinates[index], coordinates[startIndex], coordinates[endIndex])
      if (distance > farthestDistance) {
        farthestDistance = distance
        farthestIndex = index
      }
    }
    if (farthestIndex !== -1) {
      keep[farthestIndex] = 1
      stack.push([startIndex, farthestIndex], [farthestIndex, endIndex])
    }
  }

  return coordinates.filter((_, index) => keep[index]).map(([longitude, latitude]) => [longitude, latitude])
}

function compressGeoJSON(collection) {
  return gzipSync(Buffer.from(JSON.stringify(collection)), { level: 9 })
}

const [states, roads] = await Promise.all([
  downloadGeoJSON('INDIA_STATES.geojson'),
  downloadGeoJSON('INDIA_NATIONAL_HIGHWAY.geojson'),
])

const stateMap = {
  type: 'FeatureCollection',
  features: states.features.map((feature) => ({
    type: 'Feature',
    properties: {
      name: feature.properties?.STNAME_SH || feature.properties?.STNAME || 'India state/territory',
      code: feature.properties?.STCODE11 || null,
    },
    geometry: feature.geometry,
  })),
}

const roadLines = []
let sourceRoadCount = 0
for (const feature of roads.features || []) {
  const geometry = feature.geometry
  if (geometry?.type === 'LineString') {
    roadLines.push(simplifyLine(geometry.coordinates))
    sourceRoadCount += 1
  } else if (geometry?.type === 'MultiLineString') {
    for (const line of geometry.coordinates) roadLines.push(simplifyLine(line))
    sourceRoadCount += 1
  }
}

const roadMap = {
  type: 'FeatureCollection',
  features: [],
}
for (let index = 0; index < roadLines.length; index += roadsPerFeature) {
  roadMap.features.push({
    type: 'Feature',
    properties: { kind: 'national-highway' },
    geometry: {
      type: 'MultiLineString',
      coordinates: roadLines.slice(index, index + roadsPerFeature),
    },
  })
}

const outputDirectory = new URL('../web/public/maps/', import.meta.url)
await mkdir(outputDirectory, { recursive: true })
await Promise.all([
  writeFile(new URL('india-states.geojson.gz', outputDirectory), compressGeoJSON(stateMap)),
  writeFile(new URL('india-national-highways.geojson.gz', outputDirectory), compressGeoJSON(roadMap)),
])

console.log(`Built offline India map: ${stateMap.features.length} state/territory boundaries, ${sourceRoadCount} national highways`)
