import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { MapPin, Navigation, X, Loader2, Compass, RotateCcw } from 'lucide-react';
import { dispatchMapsQuotaExceeded, isMapsQuotaError, LatLngPoint } from '../lib/maps';

export interface SelectedPlacePayload {
  name: string;
  coords?: LatLngPoint;
}

interface LocationAutocompleteInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onPlaceSelect?: (place: SelectedPlacePayload) => void;
  placeholder: string;
  iconColorClass?: string;
  allowCurrentLocation?: boolean;
  error?: string | null;
  mapsEnabled?: boolean;
}

interface AutocompleteDropdownProps {
  query: string;
  isOpen: boolean;
  onSelect: (payload: SelectedPlacePayload) => void;
}

/**
 * Queries Places API (New) AutocompleteSuggestion with session tokens,
 * debouncing, request-key deduplication, and no automatic retries.
 */
const PlacesSuggestionsDropdown: React.FC<AutocompleteDropdownProps> = ({
  query,
  isOpen,
  onSelect,
}) => {
  const placesLib = useMapsLibrary('places');
  const sessionTokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const lastFetchedKeyRef = useRef<string | null>(null);

  const [suggestions, setSuggestions] = useState<google.maps.places.AutocompleteSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const trimmed = query.trim();

  useEffect(() => {
    if (!placesLib || !isOpen) return;

    if (trimmed.length < 2) {
      lastFetchedKeyRef.current = null;
      setSuggestions((prev) => (prev.length > 0 ? [] : prev));
      setFetchError(null);
      setIsLoading(false);
      return;
    }

    const requestKey = `${trimmed}::${retryCount}`;
    if (lastFetchedKeyRef.current === requestKey) return;

    let cancelled = false;
    let completed = false;

    const timerId = window.setTimeout(() => {
      if (cancelled) return;
      lastFetchedKeyRef.current = requestKey;

      const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib;
      if (!sessionTokenRef.current) {
        sessionTokenRef.current = new AutocompleteSessionToken();
      }

      setIsLoading(true);
      setFetchError(null);

      AutocompleteSuggestion.fetchAutocompleteSuggestions({
        input: trimmed,
        sessionToken: sessionTokenRef.current,
      })
        .then((res) => {
          if (cancelled) return;
          completed = true;
          setSuggestions(res.suggestions ?? []);
          setIsLoading(false);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          // Latch lastFetchedKeyRef so failed requests never auto-retry
          completed = true;
          setSuggestions([]);
          setIsLoading(false);
          if (isMapsQuotaError(err)) {
            dispatchMapsQuotaExceeded();
            setFetchError('Daily suggestion limit reached. You can still type any location.');
            console.warn('Google Maps Autocomplete quota reached.');
            return;
          }
          setFetchError('Unable to load suggestions right now.');
          console.warn('Autocomplete request unavailable:', err);
        });
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
      if (!completed && lastFetchedKeyRef.current === requestKey) {
        lastFetchedKeyRef.current = null;
        setIsLoading(false);
      }
    };
  }, [placesLib, isOpen, trimmed, retryCount]);

  const handleRetry = useCallback(() => {
    lastFetchedKeyRef.current = null;
    setFetchError(null);
    setRetryCount((c) => c + 1);
  }, []);

  const handlePickSuggestion = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      const pred = suggestion.placePrediction;
      if (!pred) return;

      const fallbackLabel = pred.text.text;
      try {
        const place = pred.toPlace();
        await place.fetchFields({
          fields: ['formattedAddress', 'displayName', 'location'],
        });

        const coords: LatLngPoint | undefined = place.location
          ? { lat: place.location.lat(), lng: place.location.lng() }
          : undefined;
        const name = place.formattedAddress || place.displayName || fallbackLabel;

        onSelect({ name, coords });
      } catch (err: unknown) {
        if (isMapsQuotaError(err)) {
          dispatchMapsQuotaExceeded();
          console.warn('Google Maps Place details quota reached.');
        } else {
          console.warn('Place detail fetch unavailable:', err);
        }
        onSelect({ name: fallbackLabel });
      } finally {
        // Consume/reset session token after selection
        sessionTokenRef.current = null;
        lastFetchedKeyRef.current = null;
        setSuggestions([]);
      }
    },
    [onSelect]
  );

  if (!isOpen || trimmed.length < 2) return null;
  if (!isLoading && !fetchError && suggestions.length === 0) return null;

  return (
    <div className="absolute z-50 left-0 right-0 mt-1 bg-[#151c2e] border border-purple-500/30 rounded-xl shadow-xl overflow-hidden max-h-56 overflow-y-auto divide-y divide-white/5">
      <div className="px-3 py-1.5 bg-[#0e1322] text-[10px] uppercase tracking-wider text-slate-400 font-semibold flex items-center justify-between">
        <span>Google Maps Suggestions</span>
        {isLoading ? (
          <Loader2 className="w-3 h-3 text-purple-400 animate-spin" />
        ) : (
          <Compass className="w-3 h-3 text-purple-400" />
        )}
      </div>

      {fetchError && (
        <div className="px-3 py-2.5 text-[11px] text-amber-300 flex items-center justify-between gap-2">
          <span>{fetchError}</span>
          <button
            type="button"
            onClick={handleRetry}
            className="text-purple-300 hover:text-purple-200 flex items-center gap-1 font-semibold shrink-0"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {suggestions.map((suggestion) => {
        const pred = suggestion.placePrediction;
        if (!pred) return null;
        const label = pred.text.text;
        return (
          <button
            key={pred.placeId || label}
            type="button"
            onClick={() => {
              void handlePickSuggestion(suggestion);
            }}
            className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-purple-600/20 hover:text-purple-300 flex items-center gap-2 transition-colors"
          >
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{label}</span>
          </button>
        );
      })}
    </div>
  );
};

export const LocationAutocompleteInput: React.FC<LocationAutocompleteInputProps> = ({
  label,
  value,
  onChange,
  onPlaceSelect,
  placeholder,
  iconColorClass = 'text-purple-400',
  allowCurrentLocation = false,
  error,
  mapsEnabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectPlace = useCallback(
    (payload: SelectedPlacePayload) => {
      onChange(payload.name);
      onPlaceSelect?.(payload);
      setIsOpen(false);
    },
    [onChange, onPlaceSelect]
  );

  const handleClear = () => {
    onChange('');
    onPlaceSelect?.({ name: '', coords: undefined });
    setLocationError(null);
  };

  const handleGetCurrentLocation = () => {
    setLocationError(null);
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const coords: LatLngPoint = { lat: latitude, lng: longitude };
        let resolvedName = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;

        try {
          const res = await fetch(
            `/api/reverse-geocode?lat=${encodeURIComponent(latitude)}&lng=${encodeURIComponent(longitude)}`
          );
          if (res.status === 429) {
            dispatchMapsQuotaExceeded();
          } else if (res.ok) {
            const data = (await res.json()) as { address?: string };
            if (data.address) {
              resolvedName = data.address;
            }
          }
        } catch (err) {
          console.warn('Reverse geocoding unavailable:', err);
        } finally {
          setIsLocating(false);
          onChange(resolvedName);
          onPlaceSelect?.({ name: resolvedName, coords });
          setIsOpen(false);
        }
      },
      (err) => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError('Location permission denied. Please enter city manually.');
        } else {
          setLocationError('Unable to detect current location.');
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div ref={containerRef} className="relative space-y-1">
      <div className="flex items-center justify-between">
        <label className="text-slate-300 text-xs font-semibold flex items-center gap-1.5">
          <span>{label}</span>
        </label>

        {allowCurrentLocation && (
          <button
            type="button"
            onClick={handleGetCurrentLocation}
            disabled={isLocating}
            className="text-[11px] text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors disabled:opacity-50"
          >
            {isLocating ? (
              <Loader2 className="w-3 h-3 animate-spin text-purple-400" />
            ) : (
              <Navigation className="w-3 h-3 text-purple-400" />
            )}
            <span>{isLocating ? 'Locating...' : 'Use Current Location'}</span>
          </button>
        )}
      </div>

      <div className="relative">
        <MapPin className={`w-4 h-4 ${iconColorClass} absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none`} />

        <input
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className={`w-full bg-[#0a0e1a] border ${
            error ? 'border-rose-500' : 'border-white/10 hover:border-white/20'
          } rounded-xl pl-9 pr-8 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-colors`}
        />

        {value && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200 transition-colors"
            title="Clear location"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {error && <p className="text-[11px] text-rose-400 mt-0.5">{error}</p>}
      {locationError && <p className="text-[11px] text-amber-400 mt-0.5">{locationError}</p>}

      {mapsEnabled && (
        <PlacesSuggestionsDropdown
          query={value}
          isOpen={isOpen}
          onSelect={handleSelectPlace}
        />
      )}
    </div>
  );
};
