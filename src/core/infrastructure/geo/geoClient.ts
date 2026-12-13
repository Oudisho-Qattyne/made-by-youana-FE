import { apiClient } from '@core/infrastructure/api'

/** One place from OpenStreetMap, shaped for the address form. */
export interface GeoPlace {
  label: string
  street: string
  city: string
  postalCode: string
  country: string
  latitude: number
  longitude: number
}

export async function searchPlaces(query: string): Promise<GeoPlace[]> {
  const text = query.trim()
  if (text.length < 3) return []
  const response = await apiClient.get<{ results: GeoPlace[] }>('/geo/search/', {
    query: { q: text },
  })
  return response.results
}

export async function reversePlace(
  latitude: number,
  longitude: number,
): Promise<GeoPlace | null> {
  try {
    return await apiClient.get<GeoPlace>('/geo/reverse/', {
      query: { lat: latitude, lon: longitude },
    })
  } catch {
    // A failed reverse lookup must never block the form: the pin still counts.
    return null
  }
}
