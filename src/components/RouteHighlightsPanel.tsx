import React, { useState, useCallback } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  Coffee,
  Fuel,
  Bed,
  Landmark,
  Mountain,
  ParkingSquare,
  ChevronDown,
  ChevronUp,
  Clock,
  Leaf,
  ExternalLink,
  Plus,
  Loader2,
  AlertCircle,
  Star,
  Route,
  Users,
  Bookmark,
  Check,
  Share2,
} from 'lucide-react';
import {
  computeArrivalTime,
  dispatchMapsQuotaExceeded,
  estimateFuelMetrics,
  formatDistanceLabel,
  formatDurationLabel,
  HighlightPlace,
  isMapsQuotaError,
  LatLngPoint,
  RouteStepHighlight,
} from '../lib/maps';

interface RouteHighlightsPanelProps {
  from: string;
  to: string;
  distanceKm: number;
  durationMinutes: number;
  travelersCount: number;
  roundTrip: boolean;
  departTime: string;
  onDepartTimeChange: (time: string) => void;
  routeSteps: RouteStepHighlight[];
  midpointCoords?: LatLngPoint;
  mapsEnabled: boolean;
  highlights: HighlightPlace[];
  onHighlightsFound: (places: HighlightPlace[]) => void;
  onAddStopFromHighlight: (place: HighlightPlace) => void;
  onSaveRoute: () => void;
  onCopySummary: () => void;
  isCopied: boolean;
  isSaved: boolean;
  canAddMoreStops: boolean;
}

const HIGHLIGHT_CATEGORIES = [
  { id: 'fuel', label: 'Fuel & EV', query: 'petrol pump EV charging station', icon: Fuel },
  { id: 'hotels', label: 'Stays', query: 'hotel homestay', icon: Bed },
  { id: 'cafes', label: 'Dining', query: 'restaurant cafe', icon: Coffee },
];

const VEHICLE_EFFICIENCY_PRESETS = [
  { label: 'Hatchback', mileage: 20 },
  { label: 'Sedan', mileage: 16 },
  { label: 'SUV', mileage: 12 },
  { label: 'Tempo', mileage: 8 },
];

interface PlacesHighlightSearchProps {
  originName: string;
  destinationName: string;
  midpointCoords?: LatLngPoint;
  onResults: (places: HighlightPlace[]) => void;
  onAddStop: (place: HighlightPlace) => void;
  highlights: HighlightPlace[];
  canAddMoreStops: boolean;
}

/**
 * On-demand Places API (New) Text Search for highlights along the route.
 * Only executes when the user explicitly clicks a category button.
 */
const PlacesHighlightSearch: React.FC<PlacesHighlightSearchProps> = ({
  originName,
  destinationName,
  midpointCoords,
  onResults,
  onAddStop,
  highlights,
  canAddMoreStops,
}) => {
  const placesLib = useMapsLibrary('places');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [loadingCategory, setLoadingCategory] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  const handleCategoryClick = useCallback(
    async (categoryId: string, queryTerm: string, label: string) => {
      if (!placesLib) {
        setSearchError('Google Maps Places is still loading. Please try again.');
        return;
      }

      if (activeCategory === categoryId && highlights.length > 0) {
        setActiveCategory(null);
        onResults([]);
        setSearchError(null);
        return;
      }

      setLoadingCategory(categoryId);
      setActiveCategory(categoryId);
      setSearchError(null);

      try {
        const textQuery = `${queryTerm} between ${originName} and ${destinationName}`;
        const request: google.maps.places.SearchByTextRequest = {
          textQuery,
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'rating',
            'userRatingCount',
            'googleMapsURI',
          ],
          maxResultCount: 5,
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
            id: p.id || `${categoryId}-${idx}`,
            name: p.displayName || label,
            address: p.formattedAddress || '',
            coords: {
              lat: p.location!.lat(),
              lng: p.location!.lng(),
            },
            rating: p.rating ?? null,
            ratingCount: p.userRatingCount ?? null,
            googleMapsUri: p.googleMapsURI ?? null,
            category: label,
          }));

        if (mapped.length === 0) {
          setSearchError(`No ${label.toLowerCase()} found along this route.`);
        }
        onResults(mapped);
      } catch (err: unknown) {
        onResults([]);
        if (isMapsQuotaError(err)) {
          dispatchMapsQuotaExceeded();
          setSearchError('Daily Places search limit reached. Open Google Maps to explore stops.');
          console.warn('Google Maps Place.searchByText quota reached.');
        } else {
          setSearchError('Unable to load route highlights right now.');
          console.warn('Google Maps Place.searchByText unavailable:', err);
        }
      } finally {
        setLoadingCategory(null);
      }
    },
    [placesLib, activeCategory, highlights.length, originName, destinationName, midpointCoords, onResults]
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {HIGHLIGHT_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isSelected = activeCategory === cat.id;
          const isLoading = loadingCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              disabled={loadingCategory !== null}
              onClick={() => {
                void handleCategoryClick(cat.id, cat.query, cat.label);
              }}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-medium border flex items-center gap-1.5 transition-all disabled:opacity-60 ${
                isSelected
                  ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                  : 'bg-[#0a0e1a] border-white/10 hover:border-cyan-500/30 text-slate-300'
              }`}
            >
              {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-300" />
              ) : (
                <Icon className="w-3.5 h-3.5 text-cyan-400" />
              )}
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {searchError && (
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-300 flex items-center gap-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{searchError}</span>
        </div>
      )}

      {highlights.length > 0 && (
        <div className="space-y-2">
          {highlights.map((place) => (
            <div
              key={place.id}
              className="p-3 rounded-xl bg-[#0a0e1a] border border-cyan-500/20 flex items-start justify-between gap-2.5"
            >
              <div className="min-w-0 space-y-0.5">
                <p className="text-xs font-semibold text-slate-100 truncate">{place.name}</p>
                {place.address && (
                  <p className="text-[11px] text-slate-400 line-clamp-1">{place.address}</p>
                )}
                <div className="flex items-center gap-2 pt-0.5 text-[10px] text-slate-400">
                  {typeof place.rating === 'number' && (
                    <span className="text-amber-300 font-semibold flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {place.rating.toFixed(1)}
                      {place.ratingCount ? ` (${place.ratingCount})` : ''}
                    </span>
                  )}
                  <span className="text-cyan-300/80">{place.category}</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={!canAddMoreStops}
                  onClick={() => onAddStop(place)}
                  title={canAddMoreStops ? 'Add as route stop' : 'Maximum 4 stops reached'}
                  className="px-2.5 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-200 text-[10px] font-semibold flex items-center gap-1 disabled:opacity-40"
                >
                  <Plus className="w-3 h-3" />
                  <span>Stop</span>
                </button>
                {place.googleMapsUri && (
                  <a
                    href={place.googleMapsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open in Google Maps"
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10"
                  >
                    <ExternalLink className="w-3 h-3" />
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

export const RouteHighlightsPanel: React.FC<RouteHighlightsPanelProps> = ({
  from,
  to,
  distanceKm,
  durationMinutes,
  travelersCount,
  roundTrip,
  departTime,
  onDepartTimeChange,
  routeSteps,
  midpointCoords,
  mapsEnabled,
  highlights,
  onHighlightsFound,
  onAddStopFromHighlight,
  onSaveRoute,
  onCopySummary,
  isCopied,
  isSaved,
  canAddMoreStops,
}) => {
  const [showSteps, setShowSteps] = useState(false);
  const [mileage, setMileage] = useState(16);
  const [fuelPrice, setFuelPrice] = useState(100);

  const effectiveDistanceKm = roundTrip ? distanceKm * 2 : distanceKm;
  const recommendedBreakMins = durationMinutes >= 180 ? Math.floor(durationMinutes / 180) * 20 : 0;
  const arrivalTime = computeArrivalTime(departTime, durationMinutes, recommendedBreakMins);
  const fuel = estimateFuelMetrics(effectiveDistanceKm, mileage, fuelPrice, travelersCount);

  return (
    <div className="space-y-4">
      {/* Quick Actions: Save & Share */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onSaveRoute}
          className={`px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            isSaved
              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
              : 'bg-[#13192b] hover:bg-[#1a223a] border-white/10 text-slate-200'
          }`}
        >
          {isSaved ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5 text-purple-400" />}
          <span>{isSaved ? 'Route Saved' : 'Save Route'}</span>
        </button>

        <button
          type="button"
          onClick={onCopySummary}
          className={`px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
            isCopied
              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
              : 'bg-[#13192b] hover:bg-[#1a223a] border-white/10 text-slate-200'
          }`}
        >
          {isCopied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5 text-blue-400" />}
          <span>{isCopied ? 'Plan Copied!' : 'Copy & Share Plan'}</span>
        </button>
      </div>

      {/* Highlights Along Route (On-Demand Google Places Search) */}
      {mapsEnabled && (
        <div className="bg-[#13192b] border border-cyan-500/25 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                <Fuel className="w-4 h-4 text-cyan-400" />
                <span>Extra Essentials Along Route</span>
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Find fuel/EV chargers, stays, or dining spots to pin on your map.
              </p>
            </div>
          </div>

          <PlacesHighlightSearch
            originName={from}
            destinationName={to}
            midpointCoords={midpointCoords}
            onResults={onHighlightsFound}
            onAddStop={onAddStopFromHighlight}
            highlights={highlights}
            canAddMoreStops={canAddMoreStops}
          />
        </div>
      )}

      {/* Turn-by-Turn Route Highlights (from Routes API legs.steps) */}
      {routeSteps.length > 0 && (
        <div className="bg-[#13192b] border border-white/10 rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowSteps((prev) => !prev)}
            className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Route className="w-4 h-4 text-purple-400" />
              <div>
                <h4 className="text-xs font-bold text-slate-100">Route Steps & Turn Highlights</h4>
                <p className="text-[11px] text-slate-400">{routeSteps.length} key segments from Google Maps</p>
              </div>
            </div>
            {showSteps ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {showSteps && (
            <div className="px-4 pb-4 max-h-64 overflow-y-auto space-y-2 border-t border-white/5 pt-3">
              {routeSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 text-xs p-2.5 rounded-xl bg-[#0a0e1a] border border-white/5"
                >
                  <span className="w-5 h-5 rounded-full bg-purple-600/20 text-purple-300 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="text-slate-200 leading-snug">{step.instruction}</p>
                    <p className="text-[10px] text-slate-400">
                      {formatDistanceLabel(step.distanceMeters)}
                      {step.durationMillis > 0 ? ` • ${formatDurationLabel(step.durationMillis)}` : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Departure & Arrival Planner */}
      <div className="bg-[#13192b] border border-white/10 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-blue-400" />
            <span>Departure & Arrival Planner</span>
          </h4>
          {recommendedBreakMins > 0 && (
            <span className="text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
              +{recommendedBreakMins}m rest break
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] text-slate-400 block">Leave At</label>
            <input
              type="time"
              value={departTime}
              onChange={(e) => onDepartTimeChange(e.target.value)}
              className="w-full bg-[#0a0e1a] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="bg-[#0a0e1a] border border-white/5 rounded-xl px-3 py-2 flex flex-col justify-center">
            <span className="text-[10px] uppercase tracking-wider text-slate-400">Est. Arrival</span>
            <span className="text-base font-extrabold text-emerald-400">{arrivalTime}</span>
          </div>
        </div>
      </div>

      {/* Fuel, Eco Footprint & Cost Split Calculator */}
      <div className="bg-[#13192b] border border-white/10 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
            <Leaf className="w-4 h-4 text-emerald-400" />
            <span>Fuel, Eco & Split Calculator</span>
          </h4>
          <span className="text-[10px] text-slate-400">
            {roundTrip ? 'Round trip' : 'One way'} ({effectiveDistanceKm} km)
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {VEHICLE_EFFICIENCY_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setMileage(preset.mileage)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-medium border transition-colors ${
                mileage === preset.mileage
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-[#0a0e1a] border-white/10 text-slate-400 hover:text-slate-200'
              }`}
            >
              {preset.label} ({preset.mileage} km/L)
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 block">Mileage (km/L)</label>
            <input
              type="number"
              min={1}
              max={60}
              value={mileage}
              onChange={(e) => setMileage(Math.max(1, Number(e.target.value) || 1))}
              className="w-full bg-[#0a0e1a] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 block">Fuel Price (₹/L)</label>
            <input
              type="number"
              min={10}
              max={300}
              value={fuelPrice}
              onChange={(e) => setFuelPrice(Math.max(10, Number(e.target.value) || 10))}
              className="w-full bg-[#0a0e1a] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center pt-1">
          <div className="bg-[#0a0e1a] border border-white/5 rounded-xl p-2.5">
            <p className="text-[10px] text-slate-400">Fuel Needed</p>
            <p className="text-xs font-bold text-slate-100 mt-0.5">{fuel.liters} L</p>
            <p className="text-[10px] text-amber-300">₹{fuel.fuelCost.toLocaleString('en-IN')}</p>
          </div>
          <div className="bg-[#0a0e1a] border border-white/5 rounded-xl p-2.5">
            <p className="text-[10px] text-slate-400 flex items-center justify-center gap-0.5">
              <Users className="w-3 h-3" />
              Split / Person
            </p>
            <p className="text-xs font-bold text-emerald-400 mt-0.5">
              ₹{fuel.splitCost.toLocaleString('en-IN')}
            </p>
            <p className="text-[10px] text-slate-500">{travelersCount} pax</p>
          </div>
          <div className="bg-[#0a0e1a] border border-white/5 rounded-xl p-2.5">
            <p className="text-[10px] text-slate-400">Est. CO₂</p>
            <p className="text-xs font-bold text-cyan-300 mt-0.5">{fuel.co2Kg} kg</p>
            <p className="text-[10px] text-slate-500">Petrol avg.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
