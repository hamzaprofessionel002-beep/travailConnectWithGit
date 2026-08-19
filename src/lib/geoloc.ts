/**
 * Phase 3 — Géolocalisation : haversine + helpers de filtre par rayon (km).
 */
export interface Coords { lat: number; lng: number }

const R = 6371; // rayon Terre en km

export function haversineKm(a: Coords, b: Coords): number {
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.sqrt(x));
}

export function withinRadius<T extends { coords?: Coords | null }>(
  items: T[], center: Coords, radiusKm: number,
): T[] {
  return items.filter((it) => it.coords && haversineKm(it.coords, center) <= radiusKm);
}

/** Promise-wrapped getCurrentPosition (10s timeout). */
export function getBrowserCoords(): Promise<Coords> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) return reject(new Error("Géolocalisation indisponible"));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      (e) => reject(new Error(e.message || "Position refusée")),
      { timeout: 10_000, enableHighAccuracy: false, maximumAge: 60_000 },
    );
  });
}