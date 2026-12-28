import React, { useState, useCallback, useEffect } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  Mountain,
  Coffee,
  Flower2,
  Landmark,
  ExternalLink,
  Loader2,
  Plus,
  Star,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import {
  dispatchMapsQuotaExceeded,
  HighlightPlace,
  isMapsQuotaError,
  LatLngPoint,
} from '../lib/maps';

interface HighlightCategoryConfig {
  id: 'viewpoints' | 'rest' | 'wellness' | 'local';
  title: string;
  subtitle: string;
  query: string;
  colorClass: string;
  borderClass: string;
  bgClass: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROUTE_HIGHLIGHT_CATEGORIES: HighlightCategoryConfig[] = [
  {
    id: 'viewpoints',
    title: 'Scenic Viewpoints',
    subtitle: 'Lookouts & photo stops',
    query: 'scenic viewpoint lookout',
    colorClass: 'text-cyan-300',
    borderClass: 'border-cyan-500/30',
    bgClass: 'bg-cyan-500/10',
    icon: Mountain,
  },
  {
    id: 'rest',
    title: 'Rest Stops',
    subtitle: 'Cafes, breaks & fuel',
    query: 'highway rest stop cafe dhaba',
    colorClass: 'text-amber-300',
    borderClass: 'border-amber-500/30',
    bgClass: 'bg-amber-500/10',
    icon: Coffee,
  },
  {
    id: 'wellness',
    title: 'Wellness Retreats',
    subtitle: 'Yoga, ashrams & calm stays',
    query: 'wellness retreat yoga ashram meditation',
    colorClass: 'text-emerald-300',
    borderClass: 'border-emerald-500/30',
    bgClass: 'bg-emerald-500/10',
    icon: Flower2,
  },
  {
    id: 'local',
    title: 'Local Highlights',
    subtitle: 'Culture & landmarks',
    query: 'local attraction heritage landmark',
    colorClass: 'text-purple-300',
    borderClass: 'border-purple-500/30',
    bgClass: 'bg-purple-500/10',
    icon: Landmark,
  },
];

interface RouteCardHighlightsProps {
  originName: string;
  destinationName: string;
  midpointCoords?: LatLngPoint;
  mapsEnabled: boolean;
  onSyncMapHighlights: (places: HighlightPlace[]) => void;
  onAddStopFromHighlight: (place: HighlightPlace) => void;
  canAddMoreStops: boolean;
}

const RouteCardHighlightsLive: React.FC<RouteCardHighlightsProps> = ({
  originName,
  destinationName,
  midpointCoords,
  onSyncMapHighlights,
  onAddStopFromHighlight,
  canAddMoreStops,
}) => {
  const placesLib = useMapsLibrary('places');
  const [resultsByCat, setResultsByCat] = useState<Record<string, HighlightPlace[]>>({});
  const [loadingCat, setLoadingCat] = useState<string | null>(null);
  const [isLoadingAll, setIsLoadingAll] = useState(false);
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [errorByCat, setErrorByCat] = useState<Record<string, string>>({});
  const [quotaReached, setQuotaReached] = useState(false);

  // Reset cached category results when origin or destination changes
  useEffect(() => {
    setResultsByCat({});
    setErrorByCat({});
    setActiveCat(null);
    setQuotaReached(false);
  }, [originName, destinationName]);

  const buildMapsSearchUrl = (query: string) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${query} between ${originName} and ${destinationName}`
    )}`;

  const fetchCategory = useCallback(
    async (
      cat: HighlightCategoryConfig
    ): Promise<{ places: HighlightPlace[]; quotaHit: boolean }> => {
      if (!placesLib) {
        setErrorByCat((prev) => ({
          ...prev,
          [cat.id]: 'Google Maps is still loading. Try again in a moment.',
        }));
        return { places: [], quotaHit: false };
      }

      try {
        const request: google.maps.places.SearchByTextRequest = {
          textQuery: `${cat.query} between ${originName} and ${destinationName}`,
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'rating',
            'userRatingCount',
            'googleMapsURI',
          ],
          maxResultCount: 3,
          ...(midpointCoords
            ? {
                locationBias: {
                  center: midpointCoords,
                  radius: 50000,
                },
              }
            : {}),
        };

        const { places } = await placesLib.Place.searchByText(request);
        const mapped: HighlightPlace[] = (places ?? [])
          .filter((p) => p.location)
          .map((p, idx) => ({
            id: p.id || `${cat.id}-${idx}`,
            name: p.displayName || cat.title,
            address: p.formattedAddress || '',
            coords: {
              lat: p.location!.lat(),
              lng: p.location!.lng(),
            },
            rating: p.rating ?? null,
            ratingCount: p.userRatingCount ?? null,
            googleMapsUri: p.googleMapsURI ?? null,
            category: cat.title,
          }));

        setResultsByCat((prev) => ({ ...prev, [cat.id]: mapped }));
        if (mapped.length === 0) {
          setErrorByCat((prev) => ({
            ...prev,
            [cat.id]: `No ${cat.title.toLowerCase()} returned for this corridor.`,
          }));
        } else {
          setErrorByCat((prev) => {
            const copy = { ...prev };
            delete copy[cat.id];
            return copy;
          });
        }
        return { places: mapped, quotaHit: false };
      } catch (err: unknown) {
        if (isMapsQuotaError(err)) {
          dispatchMapsQuotaExceeded();
          setQuotaReached(true);
          console.warn(`Google Maps quota reached while searching ${cat.title}.`);
          setErrorByCat((prev) => ({
            ...prev,
            [cat.id]: 'Daily limit reached. Use the Google Maps link below to explore.',
          }));
          return { places: [], quotaHit: true };
        }
        console.warn(`Places search unavailable for ${cat.title}:`, err);
        setErrorByCat((prev) => ({
          ...prev,
          [cat.id]: 'Unable to load spots right now. Open in Google Maps below.',
        }));
        return { places: [], quotaHit: false };
      }
    },
    [placesLib, originName, destinationName, midpointCoords]
  );

  const handleSelectCategory = async (cat: HighlightCategoryConfig) => {
    setActiveCat(cat.id);
    const existing = resultsByCat[cat.id];
    if (existing && existing.length > 0) {
      onSyncMapHighlights(existing);
      return;
    }

    setLoadingCat(cat.id);
    const { places: fetched } = await fetchCategory(cat);
    setLoadingCat(null);
    if (fetched.length > 0) {
      onSyncMapHighlights(fetched);
    }
  };

  const handleDiscoverAll = async () => {
    if (isLoadingAll || loadingCat) return;
    setIsLoadingAll(true);
    const collected: HighlightPlace[] = [];

    for (const cat of ROUTE_HIGHLIGHT_CATEGORIES) {
      const existing = resultsByCat[cat.id];
      if (existing && existing.length > 0) {
        collected.push(...existing);
        continue;
      }
      const { places: fetched, quotaHit } = await fetchCategory(cat);
      if (fetched.length > 0) {
        collected.push(...fetched);
      }
      if (!activeCat) {
        setActiveCat(cat.id);
      }
      if (quotaHit) break;
    }

    if (collected.length > 0) {
      onSyncMapHighlights(collected);
    }
    setIsLoadingAll(false);
  };

  const currentCat = ROUTE_HIGHLIGHT_CATEGORIES.find((c) => c.id === activeCat);
  const currentPlaces = activeCat ? resultsByCat[activeCat] ?? [] : [];
  const currentError = activeCat ? errorByCat[activeCat] : undefined;

  return (
    <div className="bg-[#0a0e1a] border border-white/10 rounded-xl p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h5 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Highlights Along This Route</span>
          </h5>
          <p className="text-[10px] text-slate-400">
            Scenic viewpoints, rest stops, wellness retreats &amp; local highlights
          </p>
        </div>

        <button
          type="button"
          disabled={isLoadingAll || loadingCat !== null || quotaReached}
          onClick={() => {
            void handleDiscoverAll();
          }}
          className="px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-200 text-[10px] font-semibold flex items-center gap-1 transition-all disabled:opacity-45"
        >
          {isLoadingAll && <Loader2 className="w-3 h-3 animate-spin" />}
          <span>{isLoadingAll ? 'Loading...' : 'Load All 4'}</span>
        </button>
      </div>

      {/* 2x2 Category Grid */}
      <div className="grid grid-cols-2 gap-2">
        {ROUTE_HIGHLIGHT_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isSelected = activeCat === cat.id;
          const isLoading = loadingCat === cat.id;
          const count = resultsByCat[cat.id]?.length ?? 0;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                void handleSelectCategory(cat);
              }}
              className={`p-2.5 rounded-xl border text-left transition-all flex items-start gap-2 ${
                isSelected
                  ? `${cat.bgClass} ${cat.borderClass}`
                  : 'bg-[#13192b] border-white/10 hover:border-white/20'
              }`}
            >
              <div className={`w-7 h-7 rounded-lg ${cat.bgClass} flex items-center justify-center shrink-0`}>
                {isLoading ? (
                  <Loader2 className={`w-3.5 h-3.5 animate-spin ${cat.colorClass}`} />
                ) : (
                  <Icon className={`w-3.5 h-3.5 ${cat.colorClass}`} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-slate-100 truncate">
                  {cat.title}
                </p>
                <p className="text-[10px] text-slate-400 truncate">
                  {count > 0 ? `${count} found` : cat.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Category Details */}
      {currentCat && (
        <div className="space-y-2 pt-1 border-t border-white/5">
          <div className="flex items-center justify-between text-[10px]">
            <span className={`font-semibold uppercase tracking-wider ${currentCat.colorClass}`}>
              {currentCat.title}
            </span>
            <a
              href={buildMapsSearchUrl(currentCat.query)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 hover:text-white flex items-center gap-1"
            >
              <span>Search in Google Maps</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>

          {currentError && (
            <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/25 text-[10px] text-amber-300 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{currentError}</span>
            </div>
          )}

          {currentPlaces.map((place) => (
            <div
              key={place.id}
              className="p-2.5 rounded-xl bg-[#13192b] border border-white/10 flex items-start justify-between gap-2"
            >
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-slate-100 truncate">{place.name}</p>
                {place.address && (
                  <p className="text-[10px] text-slate-400 line-clamp-1">{place.address}</p>
                )}
                {typeof place.rating === 'number' && (
                  <span className="text-[10px] text-amber-300 font-semibold inline-flex items-center gap-0.5">
                    <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                    {place.rating.toFixed(1)}
                    {place.ratingCount ? ` (${place.ratingCount})` : ''}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={!canAddMoreStops}
                  onClick={() => onAddStopFromHighlight(place)}
                  title={canAddMoreStops ? 'Add as route stop' : 'Max 4 stops reached'}
                  className="px-2 py-1 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-200 text-[10px] font-semibold flex items-center gap-0.5 disabled:opacity-40"
                >
                  <Plus className="w-2.5 h-2.5" />
                  <span>Stop</span>
                </button>
                {place.googleMapsUri && (
                  <a
                    href={place.googleMapsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open in Google Maps"
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300"
                  >
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const RouteCardHighlights: React.FC<RouteCardHighlightsProps> = (props) => {
  if (!props.mapsEnabled) {
    return (
      <div className="bg-[#0a0e1a] border border-white/10 rounded-xl p-3.5 space-y-2.5">
        <p className="text-xs font-bold text-slate-100">Highlights Along This Route</p>
        <div className="grid grid-cols-2 gap-2">
          {ROUTE_HIGHLIGHT_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const searchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${cat.query} between ${props.originName} and ${props.destinationName}`
            )}`;
            return (
              <a
                key={cat.id}
                href={searchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl bg-[#13192b] border border-white/10 hover:border-white/20 flex items-center justify-between gap-2 text-[11px] text-slate-200"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${cat.colorClass}`} />
                  <span className="truncate">{cat.title}</span>
                </span>
                <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
              </a>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <RouteCardHighlightsLive
      originName={props.originName}
      destinationName={props.destinationName}
      midpointCoords={props.midpointCoords}
      onSyncMapHighlights={props.onSyncMapHighlights}
      onAddStopFromHighlight={props.onAddStopFromHighlight}
      canAddMoreStops={props.canAddMoreStops}
    />
  );
};
