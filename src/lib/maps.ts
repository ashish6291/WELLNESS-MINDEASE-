export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface RouteStepHighlight {
  instruction: string;
  distanceMeters: number;
  durationMillis: number;
  maneuver?: string | null;
}

export interface HighlightPlace {
  id: string;
  name: string;
  address: string;
  coords: LatLngPoint;
  rating?: number | null;
  ratingCount?: number | null;
  googleMapsUri?: string | null;
  priceLevel?: string | null;
  phone?: string | null;
  summary?: string | null;
  category: string;
}

export function formatPriceLevel(level?: string | null): string | null {
  switch (level) {
    case 'FREE':
      return 'Free entry';
    case 'INEXPENSIVE':
      return 'Budget-friendly (₹)';
    case 'MODERATE':
      return 'Moderate (₹₹)';
    case 'EXPENSIVE':
      return 'Premium (₹₹₹)';
    case 'VERY_EXPENSIVE':
      return 'Luxury (₹₹₹₹)';
    default:
      return null;
  }
}

export interface RouteStop {
  id: string;
  name: string;
  coords?: LatLngPoint;
}

export interface SavedRoutePlan {
  id: string;
  from: string;
  to: string;
  stops: string[];
  travelersCount: number;
  travelMode: string;
  roundTrip: boolean;
  avoidTolls: boolean;
  avoidHighways: boolean;
  departTime: string;
  savedAt: string;
}

export function getGoogleMapsApiKey(): string {
  const key =
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
    process.env.GOOGLE_MAPS_PLATFORM_KEY ||
    '';
  return key && key !== 'YOUR_API_KEY' ? key : '';
}

export function isMapsQuotaError(err: unknown): boolean {
  if (!err) return false;
  const text =
    err instanceof Error
      ? `${err.name} ${err.message}`
      : typeof err === 'object'
        ? JSON.stringify(err)
        : String(err);
  return (
    text.includes('RESOURCE_EXHAUSTED') ||
    text.includes('OVER_QUERY_LIMIT') ||
    text.includes('QuotaExceededError') ||
    text.includes('OverQuotaMapError') ||
    text.includes('429')
  );
}

export function dispatchMapsQuotaExceeded(): void {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
}

export function calculateTravelFare(
  distanceKm: number,
  travelMode: string,
  travelersCount: number,
  roundTrip = false
) {
  const totalDistance = roundTrip ? distanceKm * 2 : distanceKm;
  let minRate = 14;
  let maxRate = 18;

  if (travelMode.includes('Bus')) {
    minRate = 2.5 * travelersCount;
    maxRate = 4.0 * travelersCount;
  } else if (travelMode.includes('Train')) {
    minRate = 1.5 * travelersCount;
    maxRate = 3.0 * travelersCount;
  } else if (travelMode.includes('Car') || travelMode.includes('Taxi')) {
    minRate = 14;
    maxRate = 18;
  } else {
    minRate = 10;
    maxRate = 15;
  }

  const costMin = Math.max(400, Math.round((totalDistance * minRate) / 100) * 100);
  const costMax = Math.max(700, Math.round((totalDistance * maxRate) / 100) * 100);

  return {
    costMin,
    costMax,
    perPersonMin: Math.round(costMin / travelersCount),
    perPersonMax: Math.round(costMax / travelersCount),
  };
}

export function formatDistanceLabel(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(meters >= 10000 ? 0 : 1)} km`;
  }
  return `${Math.round(meters)} m`;
}

export function formatDurationLabel(millis: number): string {
  const totalMinutes = Math.max(1, Math.round(millis / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function estimateFuelMetrics(
  distanceKm: number,
  mileageKmPerL: number,
  fuelPricePerL: number,
  travelersCount: number
) {
  const safeMileage = Math.max(1, mileageKmPerL);
  const liters = distanceKm / safeMileage;
  const fuelCost = Math.round(liters * fuelPricePerL);
  const co2Kg = Math.round(liters * 2.31); // Standard petrol CO2 factor (~2.31 kg/L)
  const splitCost = Math.round(fuelCost / Math.max(1, travelersCount));
  return { liters: Number(liters.toFixed(1)), fuelCost, co2Kg, splitCost };
}

export function computeArrivalTime(
  departTime: string,
  durationMinutes: number,
  breakMinutes: number
): string {
  const [hStr, mStr] = departTime.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return '--:--';

  const startTotal = h * 60 + m;
  const endTotal = startTotal + durationMinutes + breakMinutes;
  const daysLater = Math.floor(endTotal / 1440);
  const modMins = ((endTotal % 1440) + 1440) % 1440;
  const endH = Math.floor(modMins / 60);
  const endM = modMins % 60;
  const formatted = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
  return daysLater > 0 ? `${formatted} (+${daysLater}d)` : formatted;
}

const SAVED_ROUTES_KEY = 'mindease_saved_routes_v1';

export function loadSavedRoutes(): SavedRoutePlan[] {
  try {
    const raw = localStorage.getItem(SAVED_ROUTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function saveRoutePlans(plans: SavedRoutePlan[]): void {
  try {
    localStorage.setItem(SAVED_ROUTES_KEY, JSON.stringify(plans.slice(0, 6)));
  } catch {
    // Ignore storage errors silently
  }
}
