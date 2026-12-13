import { useEffect, useMemo, useState } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet'

import { reversePlace, searchPlaces } from '@core/infrastructure/geo/geoClient'
import type { GeoPlace } from '@core/infrastructure/geo/geoClient'
import { useLanguage } from '@core/infrastructure/i18n'

import 'leaflet/dist/leaflet.css'

export interface MapPin {
  latitude: number
  longitude: number
  street?: string
  city?: string
  postalCode?: string
}

const DEFAULT_CENTER: [number, number] = [52.37, 4.89]

const pinIcon = L.divIcon({
  className: '',
  html: '<span style="display:block;width:18px;height:18px;border-radius:9999px;background:#c96a81;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35)"></span>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

function ClickHandler({
  onPick,
}: {
  onPick: (latitude: number, longitude: number) => void
}) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng)
    },
  })
  return null
}

/**
 * Free map from OpenStreetMap. Search a street, drag the pin to the door, or
 * click the map. The address fields fill themselves from the pin. If the tiles
 * do not load, typing the address still works.
 */
export function AddressMap({
  latitude,
  longitude,
  onPick,
}: {
  latitude: number | null
  longitude: number | null
  onPick: (pin: MapPin) => void
}) {
  const { t } = useLanguage()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GeoPlace[]>([])
  const [searching, setSearching] = useState(false)
  const [pin, setPin] = useState<[number, number] | null>(
    latitude !== null && longitude !== null ? [latitude, longitude] : null,
  )

  useEffect(() => {
    if (latitude === null || longitude === null) {
      setPin(null)
      return
    }
    setPin((current) => {
      if (current && current[0] === latitude && current[1] === longitude) {
        return current
      }
      return [latitude, longitude]
    })
  }, [latitude, longitude])

  useEffect(() => {
    const text = query.trim()
    if (text.length < 3) {
      setResults([])
      setSearching(false)
      return
    }
    let alive = true
    setSearching(true)
    const timer = window.setTimeout(() => {
      searchPlaces(text)
        .then((found) => {
          if (alive) setResults(found)
        })
        .catch(() => {
          if (alive) setResults([])
        })
        .finally(() => {
          if (alive) setSearching(false)
        })
    }, 500)
    return () => {
      alive = false
      window.clearTimeout(timer)
    }
  }, [query])

  const center = useMemo<[number, number]>(() => pin ?? DEFAULT_CENTER, [pin])

  const moveTo = (next: [number, number], place?: GeoPlace) => {
    setPin(next)
    setResults([])
    setQuery('')
    if (place) {
      onPick({
        latitude: next[0],
        longitude: next[1],
        street: place.street || undefined,
        city: place.city || undefined,
        postalCode: place.postalCode || undefined,
      })
      return
    }
    onPick({ latitude: next[0], longitude: next[1] })
    void reversePlace(next[0], next[1]).then((found) => {
      if (!found) return
      onPick({
        latitude: next[0],
        longitude: next[1],
        street: found.street || undefined,
        city: found.city || undefined,
        postalCode: found.postalCode || undefined,
      })
    })
  }

  return (
    <div className="relative isolate">
      <label className="text-xs font-medium text-muted-foreground" htmlFor="map-search">
        {t('checkout.address.mapSearch')}
      </label>
      <input
        id="map-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t('checkout.address.mapSearchPlaceholder')}
        className="mt-1 h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-primary/15"
      />
      {searching ? (
        <p className="mt-1 text-xs text-muted-foreground">
          {t('checkout.address.mapSearching')}
        </p>
      ) : null}
      {results.length > 0 ? (
        <ul className="absolute inset-x-0 top-16 z-[500] max-h-56 overflow-auto rounded-xl border border-border bg-surface shadow-lg">
          {results.map((place, index) => (
            <li key={`${place.latitude}-${place.longitude}-${index}`}>
              <button
                type="button"
                onClick={() =>
                  moveTo([place.latitude, place.longitude], place)
                }
                className="block w-full px-3 py-2 text-start text-xs text-foreground hover:bg-surface-muted"
              >
                {place.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-2 h-56 w-full overflow-hidden rounded-xl border border-border">
        <MapContainer
          center={center}
          zoom={pin ? 16 : 12}
          scrollWheelZoom
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
          <ClickHandler
            onPick={(lat, lng) => moveTo([lat, lng])}
          />
          {pin ? (
            <Marker
              position={pin}
              icon={pinIcon}
              draggable
              eventHandlers={{
                dragend: (event) => {
                  const marker = event.target as L.Marker
                  const point = marker.getLatLng()
                  moveTo([point.lat, point.lng])
                },
              }}
            />
          ) : null}
        </MapContainer>
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">
        {pin ? t('checkout.address.mapPinned') : t('checkout.address.mapHint')}
      </p>
    </div>
  )
}
