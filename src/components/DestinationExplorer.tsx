import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Map as GoogleMap,
  AdvancedMarker,
  InfoWindow,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Landmark,
  Utensils,
  BedDouble,
  Hospital,
  FileCheck2,
  Star,
  MapPin,
  ExternalLink,
  Phone,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Circle,
  ArrowDownWideNarrow,
  Ticket,
  Info,
  Plus,
} from 'lucide-react';
import {
  dispatchMapsQuotaExceeded,
  formatPriceLevel,
  HighlightPlace,
  isMapsQuotaError,
  LatLngPoint,
} from '../lib/maps';

type ExplorerTab = 'places' | 'food' | 'stays' | 'hospitals' | 'documents';
type SortMode = 'rating' | 'popular';

interface CategoryConfig {
  id: Exclude<ExplorerTab, 'documents'>;
  label: string;
  queryPrefix: string;
  pinBg: string;
  badgeClass: string;
  icon: React.ComponentType<{ className?: string }>;
  emptyNote: string;
  feeHint?: string;
}

const EXPLORER_CATEGORIES: CategoryConfig[] = [
  {
    id: 'places',
    label: 'Famous Places',
    queryPrefix: 'top famous tourist attractions sightseeing places',
    pinBg: 'bg-purple-600',
    badgeClass: 'text-purple-300 bg-purple-500/15 border-purple-500/30',
    icon: Landmark,
    emptyNote: 'Tap to load famous tourist spots sorted by rating & reviews.',
    feeHint: 'Check official entry fee on Maps (varies by age/nationality)',
  },
  {
    id: 'food',
    label: 'Food Places',
    queryPrefix: 'best restaurants cafes local food',
    pinBg: 'bg-amber-500',
    badgeClass: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
    icon: Utensils,
    emptyNote: 'Tap to load top-rated restaurants, cafes, and local eateries.',
  },
  {
    id: 'stays',
    label: 'Hotels & Dorms',
    queryPrefix: 'hotels hostels dormitories homestays',
    pinBg: 'bg-emerald-600',
    badgeClass: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
    icon: BedDouble,
    emptyNote: 'Tap to load hotels, hostels, dormitories, and homestays.',
  },
  {
    id: 'hospitals',
    label: 'Hospitals',
    queryPrefix: 'hospitals medical clinic emergency pharmacy',
    pinBg: 'bg-rose-600',
    badgeClass: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
    icon: Hospital,
    emptyNote: 'Tap to load nearby hospitals, clinics, and emergency care.',
  },
];

interface DocumentItem {
  id: string;
  title: string;
  detail: string;
  required: boolean;
}

function buildDocumentsChecklist(destination: string, travelMode: string): {
  note: string;
  items: DocumentItem[];
} {
  const lower = destination.toLowerCase();
  const isInternational = /nepal|kathmandu|pokhara|bali|indonesia|thailand|chiang mai|phuket|dubai|singapore|maldives|sri lanka|bhutan/.test(
    lower
  );
  const needsPermit = /ladakh|leh|spiti|sikkim|gangtok|arunachal|nagaland|mizoram|manipur|andaman|lakshadweep|rohtang|khardung/.test(
    lower
  );
  const isRoadTrip = /car|taxi|any|rental/.test(travelMode.toLowerCase());

  const items: DocumentItem[] = [
    {
      id: 'photo-id',
      title: 'Original Government Photo ID',
      detail: 'Aadhaar Card, Passport, Voter ID, or Driving License (required for hotel/dorm check-in & monument tickets).',
      required: true,
    },
    {
      id: 'booking-copy',
      title: 'Hotel / Dorm & Transport Bookings',
      detail: 'Printed or offline PDF confirmation for stays, trains, buses, or cab quote agreements.',
      required: true,
    },
    {
      id: 'health-ins',
      title: 'Health / Travel Insurance Card',
      detail: 'Keep policy number and emergency helpline accessible for hospital visits.',
      required: false,
    },
    {
      id: 'discount-id',
      title: 'Student / Senior Citizen ID (Optional)',
      detail: 'Many heritage monuments and museums offer reduced entry fees with valid ID proof.',
      required: false,
    },
    {
      id: 'emergency-card',
      title: 'Emergency Contact & Prescription Sheet',
      detail: 'List allergies, current medicines, blood group, and a family contact number.',
      required: true,
    },
  ];

  if (isRoadTrip) {
    items.push({
      id: 'vehicle-docs',
      title: 'Vehicle Documents (Road Trip)',
      detail: 'Valid Driving License, RC, PUC Certificate, and Vehicle Insurance (digital DigiLocker copies accepted in India).',
      required: true,
    });
  }

  if (needsPermit) {
    items.push({
      id: 'permit',
      title: 'Inner Line / Protected Area Permit',
      detail: 'Some restricted Himalayan or island zones require permits—verify online or at local district offices before traveling.',
      required: true,
    });
  }

  if (isInternational) {
    items.push({
      id: 'passport-visa',
      title: 'Passport, Visa / Entry Permit & Forex',
      detail: 'Check minimum passport validity (typically 6 months), visa rules, and local currency requirements.',
      required: true,
    });
  }

  const note = isInternational
    ? 'International destination detected — verify latest embassy visa rules before departure.'
    : needsPermit
      ? 'Restricted / permit-sensitive area detected — check official district permit requirements in advance.'
      : 'Carry both originals and offline digital copies (e.g., DigiLocker) for smooth hotel check-ins and entry tickets.';

  return { note, items };
}

/** Auto-fits the explorer map bounds whenever the active place list changes. */
const ExplorerBoundsController: React.FC<{
  places: HighlightPlace[];
  focusPlace: HighlightPlace | null;
}> = ({ places, focusPlace }) => {
  const map = useMap();
  const lastFitKeyRef = useRef<string>('');

  useEffect(() => {
    if (!map) return;
    if (focusPlace) {
      map.panTo(focusPlace.coords);
      if ((map.getZoom() ?? 0) < 14) {
        map.setZoom(14);
      }
      return;
    }
    if (places.length === 0) return;

    const key = places.map((p) => p.id).join('|');
    if (lastFitKeyRef.current === key) return;
    lastFitKeyRef.current = key;

    if (places.length === 1) {
      map.panTo(places[0].coords);
      map.setZoom(14);
      return;
    }

    const bounds = new google.maps.LatLngBounds();
    places.forEach((p) => bounds.extend(p.coords));
    map.fitBounds(bounds, 44);
  }, [map, places, focusPlace]);

  return null;
};

interface DestinationExplorerProps {
  destination: string;
  destinationCoords?: LatLngPoint;
  travelMode: string;
  mapsEnabled: boolean;
  onAddStopFromHighlight: (place: HighlightPlace) => void;
  canAddMoreStops: boolean;
}

const DestinationExplorerLive: React.FC<DestinationExplorerProps> = ({
  destination,
  destinationCoords,
  travelMode,
  onAddStopFromHighlight,
  canAddMoreStops,
}) => {
  const placesLib = useMapsLibrary('places');
  const [activeTab, setActiveTab] = useState<ExplorerTab>('places');
  const [sortMode, setSortMode] = useState<SortMode>('rating');
  const [resultsByTab, setResultsByTab] = useState<Record<string, HighlightPlace[]>>({});
  const [loadingTab, setLoadingTab] = useState<string | null>(null);
  const [errorByTab, setErrorByTab] = useState<Record<string, string>>({});
  const [selectedPlace, setSelectedPlace] = useState<HighlightPlace | null>(null);

  const docData = useMemo(
    () => buildDocumentsChecklist(destination, travelMode),
    [destination, travelMode]
  );

  const docStorageKey = `mindease_docs_${destination.trim().toLowerCase().slice(0, 40)}`;
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(docStorageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(docStorageKey);
      setCheckedDocs(saved ? JSON.parse(saved) : {});
    } catch {
      setCheckedDocs({});
    }
  }, [docStorageKey]);

  // Reset cached places whenever destination changes
  useEffect(() => {
    setResultsByTab({});
    setErrorByTab({});
    setSelectedPlace(null);
  }, [destination]);

  const toggleDoc = (id: string) => {
    setCheckedDocs((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(docStorageKey, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const fetchCategoryPlaces = useCallback(
    async (cat: CategoryConfig) => {
      if (!destination.trim()) return;
      if (resultsByTab[cat.id] && resultsByTab[cat.id].length > 0) {
        return;
      }
      if (!placesLib) {
        setErrorByTab((prev) => ({
          ...prev,
          [cat.id]: 'Google Maps is still loading. Please tap again in a moment.',
        }));
        return;
      }

      setLoadingTab(cat.id);
      setErrorByTab((prev) => {
        const copy = { ...prev };
        delete copy[cat.id];
        return copy;
      });

      try {
        const request: google.maps.places.SearchByTextRequest = {
          textQuery: `${cat.queryPrefix} in ${destination}`,
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'rating',
            'userRatingCount',
            'priceLevel',
            'googleMapsURI',
            'nationalPhoneNumber',
            'editorialSummary',
          ],
          maxResultCount: 10,
          ...(destinationCoords
            ? {
                locationBias: {
                  center: destinationCoords,
                  radius: 25000,
                },
              }
            : {}),
        };

        const { places } = await placesLib.Place.searchByText(request);
        const mapped: HighlightPlace[] = (places ?? [])
          .filter((p) => p.location)
          .map((p, idx) => ({
            id: p.id || `${cat.id}-${idx}`,
            name: p.displayName || cat.label,
            address: p.formattedAddress || '',
            coords: {
              lat: p.location!.lat(),
              lng: p.location!.lng(),
            },
            rating: p.rating ?? null,
            ratingCount: p.userRatingCount ?? null,
            priceLevel: p.priceLevel ?? null,
            phone: p.nationalPhoneNumber ?? null,
            summary: p.editorialSummary ?? null,
            googleMapsUri: p.googleMapsURI ?? null,
            category: cat.label,
          }));

        setResultsByTab((prev) => ({ ...prev, [cat.id]: mapped }));
        if (mapped.length === 0) {
          setErrorByTab((prev) => ({
            ...prev,
            [cat.id]: `No ${cat.label.toLowerCase()} found for ${destination}.`,
          }));
        }
      } catch (err: unknown) {
        if (isMapsQuotaError(err)) {
          dispatchMapsQuotaExceeded();
          console.warn(`Google Maps quota reached for ${cat.label} in ${destination}.`);
          setErrorByTab((prev) => ({
            ...prev,
            [cat.id]: 'Daily search limit reached. Use the Google Maps link below to explore.',
          }));
        } else {
          console.warn(`Places lookup unavailable for ${cat.label}:`, err);
          setErrorByTab((prev) => ({
            ...prev,
            [cat.id]: 'Unable to load places right now. Open in Google Maps below.',
          }));
        }
      } finally {
        setLoadingTab(null);
      }
    },
    [destination, destinationCoords, placesLib, resultsByTab]
  );

  const handleTabClick = (tabId: ExplorerTab) => {
    setActiveTab(tabId);
    setSelectedPlace(null);
    if (tabId !== 'documents') {
      const cat = EXPLORER_CATEGORIES.find((c) => c.id === tabId);
      if (cat) {
        void fetchCategoryPlaces(cat);
      }
    }
  };

  const activeCategory = EXPLORER_CATEGORIES.find((c) => c.id === activeTab);
  const rawPlaces = activeTab !== 'documents' ? resultsByTab[activeTab] ?? [] : [];

  const sortedPlaces = useMemo(() => {
    const copy = [...rawPlaces];
    copy.sort((a, b) => {
      if (sortMode === 'popular') {
        const diffCount = (b.ratingCount ?? 0) - (a.ratingCount ?? 0);
        if (diffCount !== 0) return diffCount;
        return (b.rating ?? 0) - (a.rating ?? 0);
      }
      const diffRating = (b.rating ?? 0) - (a.rating ?? 0);
      if (diffRating !== 0) return diffRating;
      return (b.ratingCount ?? 0) - (a.ratingCount ?? 0);
    });
    return copy;
  }, [rawPlaces, sortMode]);

  const docsCheckedCount = docData.items.filter((i) => checkedDocs[i.id]).length;
  const activeError = activeTab !== 'documents' ? errorByTab[activeTab] : undefined;
  const defaultMapCenter: LatLngPoint =
    selectedPlace?.coords ||
    sortedPlaces[0]?.coords ||
    destinationCoords || { lat: 22.9734, lng: 78.6569 };

  const googleMapsSearchUrl = activeCategory
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${activeCategory.queryPrefix} in ${destination}`
      )}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="bg-[#13192b] border border-cyan-500/30 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl shadow-cyan-950/15"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-3">
        <div>
          <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-cyan-400" />
            <span>Explore {destination}</span>
          </h4>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Famous spots (rating-wise), food, hotels &amp; dorms, hospitals, entry fees &amp; documents
          </p>
        </div>
        <a
          href={googleMapsSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-semibold text-cyan-300 flex items-center gap-1 shrink-0"
        >
          <span>Open Maps</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {EXPLORER_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeTab === cat.id;
          const isLoading = loadingTab === cat.id;
          const count = resultsByTab[cat.id]?.length ?? 0;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => handleTabClick(cat.id)}
              className={`px-3 py-2 rounded-xl text-[11px] font-semibold whitespace-nowrap border flex items-center gap-1.5 transition-all shrink-0 ${
                isActive
                  ? `${cat.badgeClass} shadow-sm`
                  : 'bg-[#0a0e1a] border-white/10 text-slate-300 hover:border-white/20'
              }`}
            >
              {isLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Icon className="w-3.5 h-3.5" />
              )}
              <span>{cat.label}</span>
              {count > 0 && (
                <span className="text-[10px] opacity-80">({count})</span>
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => handleTabClick('documents')}
          className={`px-3 py-2 rounded-xl text-[11px] font-semibold whitespace-nowrap border flex items-center gap-1.5 transition-all shrink-0 ${
            activeTab === 'documents'
              ? 'text-sky-200 bg-sky-500/20 border-sky-400/40 shadow-sm'
              : 'bg-[#0a0e1a] border-white/10 text-slate-300 hover:border-white/20'
          }`}
        >
          <FileCheck2 className="w-3.5 h-3.5" />
          <span>Documents</span>
          <span className="text-[10px] opacity-80">
            ({docsCheckedCount}/{docData.items.length})
          </span>
        </button>
      </div>

      {/* Places Map + Rating-Sorted List */}
      <AnimatePresence mode="wait">
        {activeTab !== 'documents' && activeCategory ? (
          <motion.div
            key={`${destination}-${activeTab}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            {/* Interactive Destination Pins Map */}
            <div className="h-60 w-full rounded-xl overflow-hidden border border-white/10 relative">
              <GoogleMap
                mapId="DEMO_MAP_ID"
                style={{ width: '100%', height: '100%' }}
                defaultCenter={defaultMapCenter}
                defaultZoom={12}
                gestureHandling="greedy"
                disableDefaultUI={false}
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              >
                <ExplorerBoundsController places={sortedPlaces} focusPlace={selectedPlace} />

                {sortedPlaces.map((place, idx) => (
                  <AdvancedMarker
                    key={place.id}
                    position={place.coords}
                    title={`#${idx + 1} ${place.name}`}
                    onClick={() => setSelectedPlace(place)}
                  >
                    <div
                      className={`w-6 h-6 rounded-full ${activeCategory.pinBg} text-white text-[11px] font-bold flex items-center justify-center border-2 border-white shadow-lg cursor-pointer transition-transform ${
                        selectedPlace?.id === place.id ? 'scale-125 ring-2 ring-cyan-300' : 'hover:scale-110'
                      }`}
                    >
                      {idx + 1}
                    </div>
                  </AdvancedMarker>
                ))}

                {selectedPlace && (
                  <InfoWindow
                    position={selectedPlace.coords}
                    onCloseClick={() => setSelectedPlace(null)}
                  >
                    <div className="text-slate-900 max-w-[210px] space-y-1 p-0.5">
                      <p className="text-xs font-bold leading-snug">{selectedPlace.name}</p>
                      {typeof selectedPlace.rating === 'number' && (
                        <p className="text-[10px] font-semibold text-amber-600 flex items-center gap-0.5">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          {selectedPlace.rating.toFixed(1)}
                          {selectedPlace.ratingCount ? ` (${selectedPlace.ratingCount})` : ''}
                        </p>
                      )}
                      {selectedPlace.address && (
                        <p className="text-[10px] text-slate-600 line-clamp-2">{selectedPlace.address}</p>
                      )}
                      {selectedPlace.googleMapsUri && (
                        <a
                          href={selectedPlace.googleMapsUri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] font-semibold text-blue-600 underline inline-block pt-0.5"
                        >
                          Open details &amp; fee info
                        </a>
                      )}
                    </div>
                  </InfoWindow>
                )}
              </GoogleMap>
            </div>

            {/* Sort Bar & Count */}
            {sortedPlaces.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="text-slate-300 font-medium">
                  Showing {sortedPlaces.length} {activeCategory.label.toLowerCase()} in {destination}
                </span>
                <div className="flex items-center gap-1 bg-[#0a0e1a] border border-white/10 rounded-lg p-0.5">
                  <ArrowDownWideNarrow className="w-3 h-3 text-slate-400 ml-1" />
                  <button
                    type="button"
                    onClick={() => setSortMode('rating')}
                    className={`px-2 py-1 rounded text-[10px] font-semibold transition-colors ${
                      sortMode === 'rating' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Top Rated
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortMode('popular')}
                    className={`px-2 py-1 rounded text-[10px] font-semibold transition-colors ${
                      sortMode === 'popular' ? 'bg-purple-600 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Most Famous
                  </button>
                </div>
              </div>
            )}

            {/* Empty / Load Prompt */}
            {sortedPlaces.length === 0 && !activeError && loadingTab !== activeTab && (
              <div className="p-4 rounded-xl bg-[#0a0e1a] border border-white/10 text-center space-y-2.5">
                <p className="text-xs text-slate-300">{activeCategory.emptyNote}</p>
                <button
                  type="button"
                  onClick={() => {
                    void fetchCategoryPlaces(activeCategory);
                  }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-purple-600 text-white text-xs font-semibold shadow-md"
                >
                  Load {activeCategory.label} in {destination}
                </button>
              </div>
            )}

            {loadingTab === activeTab && (
              <div className="p-4 rounded-xl bg-[#0a0e1a] border border-white/10 flex items-center justify-center gap-2 text-xs text-cyan-300">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Searching Google Maps for {activeCategory.label.toLowerCase()} in {destination}...</span>
              </div>
            )}

            {activeError && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-300 flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{activeError}</span>
                </span>
                <a
                  href={googleMapsSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold whitespace-nowrap"
                >
                  Search Maps
                </a>
              </div>
            )}

            {/* Fee / Ticket note for Famous Places */}
            {activeTab === 'places' && sortedPlaces.length > 0 && (
              <div className="p-2.5 rounded-xl bg-[#0a0e1a] border border-purple-500/20 text-[10px] text-slate-300 flex items-start gap-2">
                <Ticket className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                <span>
                  Entry fees vary by age, nationality, camera charges, and season. Tap <strong>Details</strong> on any spot below to check current timings and official ticket prices on Google Maps.
                </span>
              </div>
            )}

            {/* Numbered Rating-Sorted List */}
            {sortedPlaces.length > 0 && (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-0.5">
                {sortedPlaces.map((place, idx) => {
                  const isSelected = selectedPlace?.id === place.id;
                  const priceText = formatPriceLevel(place.priceLevel);

                  return (
                    <div
                      key={place.id}
                      onClick={() => setSelectedPlace(place)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all space-y-1.5 ${
                        isSelected
                          ? 'bg-cyan-500/10 border-cyan-400/50'
                          : 'bg-[#0a0e1a] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className={`w-6 h-6 rounded-full ${activeCategory.pinBg} text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5`}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-xs font-bold text-slate-100 leading-snug">{place.name}</p>
                            <div className="flex flex-wrap items-center gap-2 text-[10px]">
                              {typeof place.rating === 'number' ? (
                                <span className="text-amber-300 font-semibold flex items-center gap-0.5">
                                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                  {place.rating.toFixed(1)}
                                  {place.ratingCount ? ` (${place.ratingCount.toLocaleString('en-IN')})` : ''}
                                </span>
                              ) : (
                                <span className="text-slate-500">No rating yet</span>
                              )}
                              {priceText && (
                                <span className="text-emerald-300 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                                  {priceText}
                                </span>
                              )}
                              {!priceText && activeTab === 'places' && (
                                <span className="text-purple-300/90 flex items-center gap-0.5">
                                  <Ticket className="w-2.5 h-2.5" />
                                  Fee: see details
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={!canAddMoreStops}
                            onClick={(e) => {
                              e.stopPropagation();
                              onAddStopFromHighlight(place);
                            }}
                            title={canAddMoreStops ? 'Add as route stop' : 'Max 4 stops reached'}
                            className="px-2 py-1 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-200 text-[10px] font-semibold flex items-center gap-0.5 disabled:opacity-40"
                          >
                            <Plus className="w-2.5 h-2.5" />
                            <span>Stop</span>
                          </button>
                        </div>
                      </div>

                      {place.summary && (
                        <p className="text-[11px] text-slate-300/90 pl-8 leading-snug">{place.summary}</p>
                      )}
                      {place.address && (
                        <p className="text-[10px] text-slate-400 pl-8 truncate">{place.address}</p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pl-8 pt-0.5">
                        {place.phone && (
                          <a
                            href={`tel:${place.phone.replace(/\s+/g, '')}`}
                            onClick={(e) => e.stopPropagation()}
                            className="px-2 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-200 text-[10px] font-medium flex items-center gap-1"
                          >
                            <Phone className="w-2.5 h-2.5" />
                            <span>{place.phone}</span>
                          </a>
                        )}
                        {place.googleMapsUri && (
                          <a
                            href={place.googleMapsUri}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="px-2 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-cyan-300 text-[10px] font-medium flex items-center gap-1"
                          >
                            <span>Details &amp; Fees</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        ) : (
          /* Documents & Permits Checklist Tab */
          <motion.div
            key={`${destination}-documents`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/25 text-[11px] text-sky-200 flex items-start gap-2">
              <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <span>{docData.note}</span>
            </div>

            <div className="space-y-1.5">
              {docData.items.map((doc) => {
                const checked = Boolean(checkedDocs[doc.id]);
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => toggleDoc(doc.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-2.5 ${
                      checked
                        ? 'bg-emerald-500/10 border-emerald-500/30'
                        : 'bg-[#0a0e1a] border-white/10 hover:border-white/20'
                    }`}
                  >
                    {checked ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className={`text-xs font-semibold ${checked ? 'text-emerald-200 line-through opacity-80' : 'text-slate-100'}`}>
                          {doc.title}
                        </p>
                        <span
                          className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full shrink-0 ${
                            doc.required
                              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              : 'bg-white/5 text-slate-400 border border-white/10'
                          }`}
                        >
                          {doc.required ? 'Carry' : 'Optional'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug">{doc.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const DestinationExplorer: React.FC<DestinationExplorerProps> = (props) => {
  if (!props.destination.trim()) return null;

  if (!props.mapsEnabled) {
    const docData = buildDocumentsChecklist(props.destination, props.travelMode);
    return (
      <div className="bg-[#13192b] border border-cyan-500/25 rounded-2xl p-4 space-y-3">
        <h4 className="text-sm font-bold text-slate-100">Explore {props.destination}</h4>
        <div className="grid grid-cols-2 gap-2">
          {EXPLORER_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              `${cat.queryPrefix} in ${props.destination}`
            )}`;
            return (
              <a
                key={cat.id}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl bg-[#0a0e1a] border border-white/10 text-xs text-slate-200 flex items-center justify-between gap-2"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Icon className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate">{cat.label}</span>
                </span>
                <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
              </a>
            );
          })}
        </div>
        <p className="text-[11px] text-slate-400">{docData.note}</p>
      </div>
    );
  }

  return <DestinationExplorerLive {...props} />;
};
