import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  areaHectares,
  boundaryBounds,
  combineLayers,
  formatHectares,
  fromFeatures,
  parseGeoJson,
  toFeatures
} from '../src/features/areas/lib'
import { areaFormSchema } from '../src/features/areas/schemas'

const polygon = {
  type: 'Polygon' as const,
  coordinates: [
    [
      [107, -6],
      [107.01, -6],
      [107.01, -6.01],
      [107, -6.01],
      [107, -6]
    ]
  ]
}

test('area creation needs information only, without SK or geometry', () => {
  assert.equal(areaFormSchema.safeParse({ name: 'Kawasan Baru', description: '', org_id: '' }).success, true)
  assert.equal(areaFormSchema.safeParse({ name: 'A', description: '', org_id: '' }).success, false)
})
test('GeoJSON import preserves every feature and accepts a single geometry or feature', () => {
  const result = parseGeoJson({
    type: 'FeatureCollection',
    features: [
      { type: 'Feature', geometry: polygon },
      { type: 'Feature', geometry: polygon }
    ]
  })
  assert.equal(result.type, 'MultiPolygon')
  assert.equal(result.coordinates.length, 2)
  assert.deepEqual(parseGeoJson(polygon), polygon)
  assert.deepEqual(parseGeoJson({ type: 'Feature', geometry: polygon }), polygon)
})
test('import rejects lines, unclosed rings, unknown CRS and out-of-range coordinates', () => {
  assert.throws(() =>
    parseGeoJson({
      type: 'LineString',
      coordinates: [
        [107, -6],
        [108, -6]
      ]
    })
  )
  assert.throws(() =>
    parseGeoJson({
      type: 'Polygon',
      coordinates: [
        [
          [107, -6],
          [108, -6],
          [108, -7],
          [107, -7]
        ]
      ]
    })
  )
  assert.throws(() => parseGeoJson({ ...polygon, crs: { type: 'name', properties: { name: 'EPSG:3857' } } }))
  assert.throws(() =>
    parseGeoJson({
      type: 'Polygon',
      coordinates: [
        [
          [100000, -6],
          [108, -6],
          [108, -7],
          [100000, -6]
        ]
      ]
    })
  )
  assert.throws(() => parseGeoJson({ type: 'FeatureCollection', features: [] }))
})
test('empty boundaries never fabricate a polygon or area', () => {
  assert.deepEqual(toFeatures(null).features, [])
  assert.equal(fromFeatures(toFeatures(null)), null)
  assert.equal(boundaryBounds(null), null)
  assert.equal(areaHectares(null), null)
  assert.equal(formatHectares(null), 'Batas belum dibuat')
})
test('drawing conversion retains holes and disconnected polygon parts', () => {
  const geometry = parseGeoJson({ type: 'MultiPolygon', coordinates: [polygon.coordinates, polygon.coordinates] })
  assert.deepEqual(fromFeatures(toFeatures(geometry)), geometry)
  assert.deepEqual(boundaryBounds(geometry), [
    [107, -6.01],
    [107.01, -6]
  ])
  assert.ok((areaHectares(geometry) ?? 0) > 0)
  assert.equal(
    combineLayers([
      { name: 'one', geometry: { type: 'MultiPolygon', coordinates: [polygon.coordinates] } },
      { name: 'two', geometry: { type: 'MultiPolygon', coordinates: [polygon.coordinates] } }
    ]).coordinates.length,
    2
  )
})
