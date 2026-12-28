import React, { useEffect, useRef, useState } from 'react';
import {
  Map as GoogleMap,
  AdvancedMarker,
  InfoWindow,
  Pin,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, AlertCircle, Sparkles, Loader2, Star, Plus } from 'lucide-react';
import {
  dispatchMapsQuotaExceeded,
  HighlightPlace,
  isMapsQuotaError,
  LatLngPoint,
  RouteStepHighlight,
  RouteStop,
} from '../lib/maps';

export interface LiveRouteSummary {
  distanceMeters: number;
  durationMillis: number;
  originCoords?: LatLngPoint;
  destinationCoords?: LatLngPoint;
  midpointCoords?: LatLngPoint;
  steps: RouteStepHighlight[];
}

interface MindTravelRouteMapProps {
  originName: string;
  destinationName: string;
  originCoords?: LatLngPoint;
  destinationCoords?: LatLngPoint;
  stops?: RouteStop[];
  avoidTolls?: boolean;
  avoidHighways?: boolean;
  distanceKm?: number;
  estimatedTime?: string;
  travelMode?: string;
  hasValidKey: boolean;
  highlightPlaces?: HighlightPlace[];
  onAddStopFromHighlight?: (place: HighlightPlace) => void;
  canAddMoreStops?: boolean;
  onRouteSummary?: (summary: LiveRouteSummary) => void;
  onRouteError?: () => void;
}

type ComputeRoutesPromise = ReturnType<typeof google.maps.routes.Route.computeRoutes>;

function serializeEndpoint(value: string | LatLngPoint): string {
  if (typeof value === 'string') return value.trim();
  return `${value.lat},${value.lng}`;
}

function toLatLngLiteral(
  pt: google.maps.LatLng | google.maps.LatLngLiteral | null | undefined
): LatLngPoint | undefined {
  if (!pt) return undefined;
  const lat = typeof pt.lat === 'function' ? pt.lat() : pt.lat;
  const lng = typeof pt.lng === 'function' ? pt.lng() : pt.lng;
  if (typeof lat !== 'number' || typeof lng !== 'number') return undefined;
  return { lat, lng };
}

function resolveSdkTravelMode(travelMode: string): google.maps.TravelModeString {
  const lower = travelMode.toLowerCase();
  if (lower.includes('bus') || lower.includes('train')) {
    return 'TRANSIT';
  }
  return 'DRIVING';
}

const GoogleMapsRoutePolylines: React.FC<{
  origin: string | LatLngPoint;
  destination: string | LatLngPoint;
  intermediates: Array<string | LatLngPoint>;
  travelMode: google.maps.TravelModeString;
  avoidTolls: boolean;
  avoidHighways: boolean;
  onRouteSummary?: (summary: LiveRouteSummary) => void;
  onStatusChange?: (status: { loading: boolean; error: string | null }) => void;
}> = ({
  origin,
  destination,
  intermediates,
  travelMode,
  avoidTolls,
  avoidHighways,
  onRouteSummary,
  onStatusChange,
}) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: ComputeRoutesPromise } | null>(null);
  const originRef = useRef(origin);
  const destinationRef = useRef(destination);
  const intermediatesRef = useRef(intermediates);
  const onRouteSummaryRef = useRef(onRouteSummary);
  const onStatusChangeRef = useRef(onStatusChange);

  useEffect(() => {
    originRef.current = origin;
    destinationRef.current = destination;
    intermediatesRef.current = intermediates;
    onRouteSummaryRef.current = onRouteSummary;
    onStatusChangeRef.current = onStatusChange;
  });

  const originKey = serializeEndpoint(origin);
  const destinationKey = serializeEndpoint(destination);
  const intermediatesKey = intermediates.map(serializeEndpoint).filter(Boolean).join('|');
  const modifiersKey = travelMode === 'DRIVING' ? `${avoidTolls ? 'T' : ''}${avoidHighways ? 'H' : ''}` : '';

  useEffect(() => {
    if (!originKey || !destinationKey) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;
      inFlightRef.current = null;
      onStatusChangeRef.current?.({ loading: false, error: null });
      return;
    }

    if (!routesLib || !map) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      return;
    }

    const requestKey = `${originKey}->${intermediatesKey}->${destinationKey}:${travelMode}:${modifiersKey}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      onStatusChangeRef.current?.({ loading: false, error: null });
      return;
    }

    let cancelled = false;
    let activePromise: ComputeRoutesPromise;

    if (inFlightRef.current?.key === requestKey) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      const validStops = intermediatesRef.current.filter((wp) => serializeEndpoint(wp) !== '');
      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: originRef.current,
        destination: destinationRef.current,
        travelMode,
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
        ...(travelMode === 'DRIVING' && validStops.length > 0
          ? {
              intermediates: validStops.map((location) => ({ location })),
            }
          : {}),
        ...(travelMode === 'DRIVING' && (avoidTolls || avoidHighways)
          ? {
              routeModifiers: {
                avoidTolls,
                avoidHighways,
              },
            }
          : {}),
      };

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    onStatusChangeRef.current?.({ loading: true, error: null });

    activePromise
      .then(({ routes }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        const primaryRoute = routes?.[0];
        if (!primaryRoute) {
          onStatusChangeRef.current?.({
            loading: false,
            error: `No ${travelMode.toLowerCase()} route found between these locations.`,
          });
          return;
        }

        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#8b5cf6',
            strokeWeight: 5,
            strokeOpacity: 0.9,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport);
        }

        const legs = primaryRoute.legs ?? [];
        const firstLeg = legs[0];
        const lastLeg = legs[legs.length - 1];
        const originPt = toLatLngLiteral(firstLeg?.startLocation);
        const destPt = toLatLngLiteral(lastLeg?.endLocation);
        const midpointPt =
          originPt && destPt
            ? {
                lat: (originPt.lat + destPt.lat) / 2,
                lng: (originPt.lng + destPt.lng) / 2,
              }
            : originPt || destPt;

        const steps: RouteStepHighlight[] = [];
        for (const leg of legs) {
          for (const step of leg.steps ?? []) {
            if (step.instructions) {
              steps.push({
                instruction: step.instructions,
                distanceMeters: step.distanceMeters ?? 0,
                durationMillis: step.staticDurationMillis ?? 0,
                maneuver: step.maneuver ?? null,
              });
            }
          }
        }

        const summary: LiveRouteSummary = {
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          originCoords: originPt,
          destinationCoords: destPt,
          midpointCoords: midpointPt,
          steps,
        };

        onStatusChangeRef.current?.({ loading: false, error: null });
        onRouteSummaryRef.current?.(summary);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        // Latch key so failed requests never auto-retry inside useEffect
        lastFetchedKeyRef.current = requestKey;
        if (isMapsQuotaError(err)) {
          dispatchMapsQuotaExceeded();
          console.warn('Google Maps Routes quota reached; showing estimated trip view.');
          onStatusChangeRef.current?.({
            loading: false,
            error: 'Daily route limit reached. Open turn-by-turn directions in Google Maps or use the estimated fares above.',
          });
          return;
        }
        console.warn('Google Maps computeRoutes unavailable:', err);
        onStatusChangeRef.current?.({
          loading: false,
          error: 'Unable to calculate live route right now. Try opening in Google Maps.',
        });
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, originKey, destinationKey, intermediatesKey, travelMode, modifiersKey, avoidTolls, avoidHighways]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
};

export const MindTravelRouteMap: React.FC<MindTravelRouteMapProps> = ({
  originName,
  destinationName,
  originCoords,
  destinationCoords,
  stops = [],
  avoidTolls = false,
  avoidHighways = false,
  distanceKm,
  estimatedTime,
  travelMode = 'Car / Taxi',
  hasValidKey,
  highlightPlaces = [],
  onAddStopFromHighlight,
  canAddMoreStops = true,
  onRouteSummary,
  onRouteError,
}) => {
  const [routeStatus, setRouteStatus] = useState<{ loading: boolean; error: string | null }>({
    loading: false,
    error: null,
  });
  const [resolvedPins, setResolvedPins] = useState<{
    origin?: LatLngPoint;
    destination?: LatLngPoint;
  }>({});
  const [selectedHighlight, setSelectedHighlight] = useState<HighlightPlace | null>(null);

  const sdkTravelMode = resolveSdkTravelMode(travelMode);
  const validStops = stops.filter((s) => s.name.trim().length > 0);
  const intermediates = validStops.map((s) => s.coords || s.name.trim());

  const waypointsParam =
    validStops.length > 0
      ? `&waypoints=${encodeURIComponent(validStops.map((s) => s.name.trim()).join('|'))}`
      : '';

  const googleMapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    originName
  )}&destination=${encodeURIComponent(destinationName)}${waypointsParam}&travelmode=${
    sdkTravelMode === 'TRANSIT' ? 'transit' : 'driving'
  }`;

  const originPin = originCoords || resolvedPins.origin;
  const destinationPin = destinationCoords || resolvedPins.destination;

  const defaultCenter: LatLngPoint =
    originPin && destinationPin
      ? {
          lat: (originPin.lat + destinationPin.lat) / 2,
          lng: (originPin.lng + destinationPin.lng) / 2,
        }
      : originPin || destinationPin || { lat: 22.9734, lng: 78.6569 };

  const handleSummary = (summary: LiveRouteSummary) => {
    if (summary.originCoords || summary.destinationCoords) {
      setResolvedPins({
        origin: summary.originCoords,
        destination: summary.destinationCoords,
      });
    }
    onRouteSummary?.(summary);
  };

  const handleStatusChange = (status: { loading: boolean; error: string | null }) => {
    setRouteStatus(status);
    if (!status.loading && status.error) {
      onRouteError?.();
    }
  };

  if (!hasValidKey) {
    return (
      <div id="mindtravel-map-preview" className="bg-[#13192b] border border-amber-500/30 rounded-2xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-100">
                Google Maps integration is not configured yet.
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Route from <span className="text-emerald-400 font-medium">{originName}</span> to{' '}
                <span className="text-purple-400 font-medium">{destinationName}</span>
                {distanceKm ? ` (${distanceKm} km` : ''}
                {estimatedTime ? ` • ~${estimatedTime})` : distanceKm ? ')' : ''}
              </p>
            </div>
          </div>

          <a
            href={googleMapsDirectionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium flex items-center gap-1.5 transition-all shrink-0 shadow-md shadow-purple-600/30"
          >
            <span>Open in Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div id="mindtravel-map-preview" className="bg-[#13192b] border border-purple-500/30 rounded-2xl p-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>Interactive Route Map</span>
            {routeStatus.loading && <Loader2 className="w-3.5 h-3.5 text-purple-300 animate-spin" />}
          </h4>
          <p className="text-xs text-slate-400">
            {originName}
            {validStops.length > 0 ? ` → ${validStops.length} stop${validStops.length > 1 ? 's' : ''}` : ''} → {destinationName}
            {distanceKm ? ` (${distanceKm} km` : ''}
            {estimatedTime ? ` • ${estimatedTime})` : distanceKm ? ')' : ''}
          </p>
        </div>

        <a
          href={googleMapsDirectionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300 text-xs font-medium flex items-center gap-1.5 transition-all self-start sm:self-auto"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Pin Legend */}
      <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-400">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> Origin
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-purple-500 inline-block" /> Destination
        </span>
        {validStops.length > 0 && (
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" /> Stops ({validStops.length})
          </span>
        )}
        {highlightPlaces.length > 0 && (
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" /> Highlights ({highlightPlaces.length})
          </span>
        )}
      </div>

      {routeStatus.error && (
        <div className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{routeStatus.error}</span>
        </div>
      )}

      <div className="h-72 w-full rounded-xl overflow-hidden border border-white/10 relative">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          style={{ width: '100%', height: '100%' }}
          defaultCenter={defaultCenter}
          defaultZoom={6}
          gestureHandling="greedy"
          disableDefaultUI={false}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        >
          {originPin && (
            <AdvancedMarker position={originPin} title={`Origin: ${originName}`}>
              <Pin background="#10b981" glyphColor="#ffffff" borderColor="#059669" />
            </AdvancedMarker>
          )}

          {validStops.map((stop, idx) =>
            stop.coords ? (
              <AdvancedMarker key={stop.id} position={stop.coords} title={`Stop ${idx + 1}: ${stop.name}`}>
                <div className="w-6 h-6 rounded-full bg-amber-500 text-white text-[11px] font-bold flex items-center justify-center border-2 border-white shadow-lg">
                  {idx + 1}
                </div>
              </AdvancedMarker>
            ) : null
          )}

          {destinationPin && (
            <AdvancedMarker position={destinationPin} title={`Destination: ${destinationName}`}>
              <Pin background="#8b5cf6" glyphColor="#ffffff" borderColor="#6d28d9" />
            </AdvancedMarker>
          )}

          {highlightPlaces.map((place) => (
            <AdvancedMarker
              key={place.id}
              position={place.coords}
              title={place.name}
              onClick={() => setSelectedHighlight(place)}
            >
              <div className="w-5 h-5 rounded-full bg-cyan-400 border-2 border-white shadow-md cursor-pointer transition-transform hover:scale-125" />
            </AdvancedMarker>
          ))}

          {selectedHighlight && (
            <InfoWindow
              position={selectedHighlight.coords}
              onCloseClick={() => setSelectedHighlight(null)}
            >
              <div className="text-slate-900 space-y-1.5 max-w-[200px] p-0.5">
                <p className="text-xs font-bold leading-snug">{selectedHighlight.name}</p>
                <p className="text-[10px] text-slate-600">{selectedHighlight.category}</p>
                {selectedHighlight.address && (
                  <p className="text-[10px] text-slate-500 line-clamp-2">{selectedHighlight.address}</p>
                )}
                {typeof selectedHighlight.rating === 'number' && (
                  <p className="text-[10px] font-semibold text-amber-600 flex items-center gap-0.5">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    {selectedHighlight.rating.toFixed(1)}
                    {selectedHighlight.ratingCount ? ` (${selectedHighlight.ratingCount})` : ''}
                  </p>
                )}
                <div className="flex items-center gap-2 pt-1">
                  {onAddStopFromHighlight && (
                    <button
                      type="button"
                      disabled={!canAddMoreStops}
                      onClick={() => {
                        onAddStopFromHighlight(selectedHighlight);
                        setSelectedHighlight(null);
                      }}
                      className="px-2 py-1 rounded bg-purple-600 text-white text-[10px] font-semibold flex items-center gap-0.5 disabled:opacity-40"
                    >
                      <Plus className="w-2.5 h-2.5" />
                      Add Stop
                    </button>
                  )}
                  {selectedHighlight.googleMapsUri && (
                    <a
                      href={selectedHighlight.googleMapsUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-semibold text-blue-600 underline"
                    >
                      Details
                    </a>
                  )}
                </div>
              </div>
            </InfoWindow>
          )}

          <GoogleMapsRoutePolylines
            origin={originCoords || originName}
            destination={destinationCoords || destinationName}
            intermediates={intermediates}
            travelMode={sdkTravelMode}
            avoidTolls={avoidTolls}
            avoidHighways={avoidHighways}
            onRouteSummary={handleSummary}
            onStatusChange={handleStatusChange}
          />
        </GoogleMap>
      </div>
    </div>
  );
};
