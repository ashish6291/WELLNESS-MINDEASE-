import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { APIProvider } from '@vis.gl/react-google-maps';
import {
  Compass,
  Navigation,
  MapPin,
  Calendar,
  Users,
  DollarSign,
  Car,
  ShieldCheck,
  Phone,
  MessageSquare,
  Sparkles,
  ChevronRight,
  Search,
  Filter,
  CheckCircle,
  AlertTriangle,
  Send,
  Plus,
  ArrowRight,
  TrendingUp,
  Info,
  Clock,
  Heart,
  ExternalLink,
  UserCheck,
  Building,
  SlidersHorizontal,
  X,
  FileText,
  Calculator,
  ArrowUpDown,
  Bookmark,
  Trash2,
} from 'lucide-react';

import {
  ScreenType,
  TravelMode,
  VehicleCategory,
  TravelPartner,
  PartnerQuoteRequest,
  TravelDestinationDetail,
  TravelBuddyProfile,
  TripExpenseItem,
  BudgetEstimateResult,
} from '../types';

import {
  fetchTravelPartners,
  fetchDestinations,
  fetchTravelBuddies,
  toggleBuddyConnect,
  submitQuoteRequest,
  fetchQuoteRequests,
  fetchTripExpenses,
  addTripExpense,
  calculateBudgetExploration,
  analyzeFareQuote,
} from '../lib/supabase';

import { MindTravelRouteMap, LiveRouteSummary } from './MindTravelRouteMap';
import { LocationAutocompleteInput, SelectedPlacePayload } from './LocationAutocompleteInput';
import { RouteHighlightsPanel } from './RouteHighlightsPanel';
import { RouteCardHighlights } from './RouteCardHighlights';
import { TouristUserGuide } from './TouristUserGuide';
import { DestinationExplorer } from './DestinationExplorer';
import {
  calculateTravelFare,
  getGoogleMapsApiKey,
  HighlightPlace,
  LatLngPoint,
  loadSavedRoutes,
  RouteStepHighlight,
  RouteStop,
  SavedRoutePlan,
  saveRoutePlans,
} from '../lib/maps';

interface RouteCalculationResult {
  from: string;
  to: string;
  distanceKm: number;
  hours: number;
  minutes: number;
  costMin: number;
  costMax: number;
  perPersonMin: number;
  perPersonMax: number;
  travelMode: string;
  originCoords?: LatLngPoint;
  destinationCoords?: LatLngPoint;
  midpointCoords?: LatLngPoint;
  stops: RouteStop[];
  avoidTolls: boolean;
  avoidHighways: boolean;
  roundTrip: boolean;
  steps: RouteStepHighlight[];
  isLive?: boolean;
}

interface MindTravelViewProps {
  onNavigate: (screen: ScreenType) => void;
}

type TravelTab =
  | 'search'
  | 'budget'
  | 'partners'
  | 'farecheck'
  | 'destinations'
  | 'planner'
  | 'buddies'
  | 'ai';

export const MindTravelView: React.FC<MindTravelViewProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<TravelTab>('search');

  const mapsApiKey = getGoogleMapsApiKey();
  const hasValidMapsKey = Boolean(mapsApiKey);

  // Search State
  const [fromCity, setFromCity] = useState('New Delhi');
  const [toCity, setToCity] = useState('Rishikesh');
  const [fromCoords, setFromCoords] = useState<LatLngPoint | undefined>(undefined);
  const [toCoords, setToCoords] = useState<LatLngPoint | undefined>(undefined);
  const [departDate, setDepartDate] = useState('2026-11-15');
  const [returnDate, setReturnDate] = useState('');
  const [departTime, setDepartTime] = useState('07:00');
  const [budgetINR, setBudgetINR] = useState(12000);
  const [travelersCount, setTravelersCount] = useState(2);
  const [selectedTravelMode, setSelectedTravelMode] = useState<TravelMode>('Car / Taxi' as TravelMode);

  // Route Stops & Smart Options
  const [stops, setStops] = useState<RouteStop[]>([]);
  const [avoidTolls, setAvoidTolls] = useState(false);
  const [avoidHighways, setAvoidHighways] = useState(false);
  const [roundTrip, setRoundTrip] = useState(false);
  const [highlightPlaces, setHighlightPlaces] = useState<HighlightPlace[]>([]);
  const [savedRoutes, setSavedRoutes] = useState<SavedRoutePlan[]>(() => loadSavedRoutes());
  const [isCopied, setIsCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Route calculation & error state
  const [isCalculatingRoute, setIsCalculatingRoute] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [hasCalculatedRoute, setHasCalculatedRoute] = useState(false);
  const [calculatedRoute, setCalculatedRoute] = useState<RouteCalculationResult>({
    from: 'New Delhi',
    to: 'Rishikesh',
    distanceKm: 240,
    hours: 4,
    minutes: 30,
    costMin: 3400,
    costMax: 4300,
    perPersonMin: 1700,
    perPersonMax: 2150,
    travelMode: 'Car / Taxi',
    stops: [],
    avoidTolls: false,
    avoidHighways: false,
    roundTrip: false,
    steps: [],
    isLive: false,
  });

  // Partners State
  const [partners, setPartners] = useState<TravelPartner[]>([]);
  const [partnerSearch, setPartnerSearch] = useState('');
  const [vehicleFilter, setVehicleFilter] = useState('All');
  const [selectedPartner, setSelectedPartner] = useState<TravelPartner | null>(null);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);

  // Quote Request Form State
  const [quoteNotes, setQuoteNotes] = useState('');
  const [quoteRequests, setQuoteRequests] = useState<PartnerQuoteRequest[]>([]);

  // Destinations State
  const [destinations, setDestinations] = useState<TravelDestinationDetail[]>([]);
  const [destSearch, setDestSearch] = useState('');
  const [selectedDestCategory, setSelectedDestCategory] = useState('All');
  const [activeDestination, setActiveDestination] = useState<TravelDestinationDetail | null>(null);

  // Budget Explorer State
  const [explorerBudget, setExplorerBudget] = useState(15000);
  const [explorerTravelers, setExplorerTravelers] = useState(2);
  const [explorerDays, setExplorerDays] = useState(3);
  const [budgetResults, setBudgetResults] = useState<BudgetEstimateResult[]>([]);

  // Fare Check State
  const [fareDistance, setFareDistance] = useState(240);
  const [fareVehicle, setFareVehicle] = useState<VehicleCategory>('Sedan');
  const [fareQuotedPrice, setFareQuotedPrice] = useState(7500);
  const [fareAnalysis, setFareAnalysis] = useState<any>(null);

  // Travel Buddies State
  const [buddies, setBuddies] = useState<TravelBuddyProfile[]>([]);
  const [buddySearch, setBuddySearch] = useState('');

  // Trip Expenses State
  const [tripExpenses, setTripExpenses] = useState<TripExpenseItem[]>([]);
  const [newExpTitle, setNewExpTitle] = useState('');
  const [newExpAmount, setNewExpAmount] = useState('');
  const [newExpCategory, setNewExpCategory] = useState<'Transport' | 'Accommodation' | 'Food' | 'Activities' | 'Other'>('Transport');

  // AI Assistant State
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiChat, setAiChat] = useState<{ sender: 'user' | 'assistant'; text: string }[]>([
    {
      sender: 'assistant',
      text: 'Namaste! I am your MindTravel AI Assistant. Ask me anything about wellness retreats, road routes, transport quotes, packing essentials, or hidden serene spots in India & Asia.',
    },
  ]);

  // Load Data
  useEffect(() => {
    async function loadData() {
      const p = await fetchTravelPartners(partnerSearch, vehicleFilter);
      setPartners(p);

      const d = await fetchDestinations(destSearch, selectedDestCategory);
      setDestinations(d);

      const b = await fetchTravelBuddies(buddySearch);
      setBuddies(b);

      const q = await fetchQuoteRequests();
      setQuoteRequests(q);

      const exp = await fetchTripExpenses('trip-1');
      setTripExpenses(exp);

      // Initial budget calculation
      setBudgetResults(calculateBudgetExploration(explorerBudget, explorerTravelers, explorerDays));

      // Initial fare check
      setFareAnalysis(analyzeFareQuote(fareDistance, fareVehicle, fareQuotedPrice));
    }
    loadData();
  }, []);

  // Filter re-triggers
  useEffect(() => {
    fetchTravelPartners(partnerSearch, vehicleFilter).then(setPartners);
  }, [partnerSearch, vehicleFilter]);

  useEffect(() => {
    fetchDestinations(destSearch, selectedDestCategory).then(setDestinations);
  }, [destSearch, selectedDestCategory]);

  useEffect(() => {
    fetchTravelBuddies(buddySearch).then(setBuddies);
  }, [buddySearch]);

  const handleBudgetExplore = () => {
    const results = calculateBudgetExploration(explorerBudget, explorerTravelers, explorerDays);
    setBudgetResults(results);
  };

  const handleAnalyzeFare = () => {
    const analysis = analyzeFareQuote(fareDistance, fareVehicle, Number(fareQuotedPrice));
    setFareAnalysis(analysis);
  };

  const handleOpenQuoteModal = (partner: TravelPartner) => {
    setSelectedPartner(partner);
    setQuoteSubmitted(false);
    setQuoteModalOpen(true);
  };

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartner) return;

    await submitQuoteRequest({
      partner_id: selectedPartner.id,
      partner_name: selectedPartner.company_name,
      from_location: fromCity,
      to_destination: toCity,
      travel_date: departDate,
      return_date: returnDate,
      travelers_count: travelersCount,
      vehicle_preference: selectedPartner.vehicle_types[0] || 'Any',
      budget_inr: budgetINR,
      special_notes: quoteNotes,
    });

    setQuoteSubmitted(true);
    const updated = await fetchQuoteRequests();
    setQuoteRequests(updated);
    setTimeout(() => {
      setQuoteModalOpen(false);
    }, 1800);
  };

  const handleToggleBuddy = async (buddyId: string) => {
    const updated = await toggleBuddyConnect(buddyId);
    setBuddies(updated);
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpTitle || !newExpAmount) return;

    const amt = parseFloat(newExpAmount);
    const updated = await addTripExpense({
      trip_id: 'trip-1',
      title: newExpTitle,
      amount_inr: amt,
      category: newExpCategory,
      paid_by_name: 'Ashish Sharma',
      shares: [
        { user_name: 'Ashish Sharma', amount: amt / 2 },
        { user_name: 'Priya Sharma', amount: amt / 2 },
      ],
    });

    setTripExpenses(updated);
    setNewExpTitle('');
    setNewExpAmount('');
  };

  const handleSendAiMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    const userText = aiPrompt;
    setAiPrompt('');
    setAiChat((prev) => [...prev, { sender: 'user', text: userText }]);

    setTimeout(() => {
      let reply = `Great choice exploring ${toCity || 'wellness destinations'}! `;
      if (userText.toLowerCase().includes('budget') || userText.toLowerCase().includes('cost')) {
        reply += `For a ${travelersCount}-person trip, road transport by Sedan costs around ₹14-16/km, while local homestays range from ₹2,000-4,000/night. Requesting custom quotes directly from verified partners in MindTravel can save up to 20%.`;
      } else if (userText.toLowerCase().includes('route') || userText.toLowerCase().includes('cab')) {
        reply += `The route from ${fromCity} to ${toCity} is scenic and best traveled early morning to avoid traffic bottleneck points. Verified MindTravel partners offer background-checked drivers with hill experience.`;
      } else {
        reply += `I recommend planning a 3 to 4-day itinerary balancing morning meditation, organic farm-to-table dining, and nature trails. You can also match with Travel Buddies heading to ${toCity} in our Buddies tab!`;
      }
      setAiChat((prev) => [...prev, { sender: 'assistant', text: reply }]);
    }, 800);
  };

  const handleFromPlaceSelect = useCallback((place: SelectedPlacePayload) => {
    setFromCoords(place.coords);
  }, []);

  const handleToPlaceSelect = useCallback((place: SelectedPlacePayload) => {
    setToCoords(place.coords);
  }, []);

  const handleSwapLocations = () => {
    const prevFrom = fromCity;
    const prevFromCoords = fromCoords;
    setFromCity(toCity);
    setFromCoords(toCoords);
    setToCity(prevFrom);
    setToCoords(prevFromCoords);
    setRouteError(null);
  };

  const handleAddEmptyStop = () => {
    if (stops.length >= 4) return;
    setStops((prev) => [...prev, { id: `stop-${Date.now()}-${prev.length}`, name: '' }]);
  };

  const handleUpdateStop = (id: string, name: string, coords?: LatLngPoint) => {
    setStops((prev) =>
      prev.map((s) => (s.id === id ? { ...s, name, coords } : s))
    );
  };

  const handleRemoveStop = (id: string) => {
    setStops((prev) => prev.filter((s) => s.id !== id));
  };

  const handleAddStopFromHighlight = useCallback((place: HighlightPlace) => {
    setStops((prev) => {
      if (prev.length >= 4) return prev;
      const alreadyExists = prev.some(
        (s) => s.name.toLowerCase() === place.name.toLowerCase()
      );
      if (alreadyExists) return prev;
      const nextStops = [
        ...prev,
        { id: `stop-${place.id}`, name: place.name, coords: place.coords },
      ];
      setCalculatedRoute((routePrev) => ({ ...routePrev, stops: nextStops }));
      return nextStops;
    });
  }, []);

  const handleSaveRoute = () => {
    const plan: SavedRoutePlan = {
      id: `route-${Date.now()}`,
      from: calculatedRoute.from,
      to: calculatedRoute.to,
      stops: calculatedRoute.stops.map((s) => s.name).filter(Boolean),
      travelersCount,
      travelMode: calculatedRoute.travelMode,
      roundTrip: calculatedRoute.roundTrip,
      avoidTolls: calculatedRoute.avoidTolls,
      avoidHighways: calculatedRoute.avoidHighways,
      departTime,
      savedAt: new Date().toLocaleDateString('en-IN'),
    };
    const next = [
      plan,
      ...savedRoutes.filter(
        (r) => !(r.from.toLowerCase() === plan.from.toLowerCase() && r.to.toLowerCase() === plan.to.toLowerCase())
      ),
    ].slice(0, 6);
    setSavedRoutes(next);
    saveRoutePlans(next);
    setIsSaved(true);
    window.setTimeout(() => setIsSaved(false), 2000);
  };

  const handleLoadSavedRoute = (plan: SavedRoutePlan) => {
    setFromCity(plan.from);
    setFromCoords(undefined);
    setToCity(plan.to);
    setToCoords(undefined);
    setStops(plan.stops.map((name, idx) => ({ id: `saved-${plan.id}-${idx}`, name })));
    setTravelersCount(plan.travelersCount);
    setSelectedTravelMode(plan.travelMode as TravelMode);
    setRoundTrip(plan.roundTrip);
    setAvoidTolls(plan.avoidTolls);
    setAvoidHighways(plan.avoidHighways);
    setDepartTime(plan.departTime || '07:00');
    setRouteError(null);
  };

  const handleDeleteSavedRoute = (id: string) => {
    const next = savedRoutes.filter((r) => r.id !== id);
    setSavedRoutes(next);
    saveRoutePlans(next);
  };

  const handleCopySummary = () => {
    const stopList = calculatedRoute.stops.filter((s) => s.name.trim()).map((s) => s.name.trim());
    const waypointsParam =
      stopList.length > 0 ? `&waypoints=${encodeURIComponent(stopList.join('|'))}` : '';
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
      calculatedRoute.from
    )}&destination=${encodeURIComponent(calculatedRoute.to)}${waypointsParam}&travelmode=${
      calculatedRoute.travelMode.toLowerCase().includes('bus') ||
      calculatedRoute.travelMode.toLowerCase().includes('train')
        ? 'transit'
        : 'driving'
    }`;

    const text = [
      `MindTravel Route Plan`,
      `${calculatedRoute.from}${stopList.length ? ` -> ${stopList.join(' -> ')}` : ''} -> ${calculatedRoute.to}`,
      `Distance: ${calculatedRoute.roundTrip ? calculatedRoute.distanceKm * 2 : calculatedRoute.distanceKm} km (${calculatedRoute.roundTrip ? 'Round Trip' : 'One Way'})`,
      `Est. Travel Time: ${calculatedRoute.hours}h ${calculatedRoute.minutes}m`,
      `Travelers: ${travelersCount} | Mode: ${calculatedRoute.travelMode}`,
      `Est. Cost: ₹${calculatedRoute.costMin.toLocaleString('en-IN')} - ₹${calculatedRoute.costMax.toLocaleString('en-IN')}`,
      `Google Maps: ${mapsUrl}`,
    ].join('\n');

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setIsCopied(true);
    window.setTimeout(() => setIsCopied(false), 2000);
  };

  const handleLiveRouteSummary = useCallback(
    (summary: LiveRouteSummary) => {
      const distanceKm = Math.max(1, Math.round(summary.distanceMeters / 1000));
      const totalMinutes = Math.max(1, Math.round(summary.durationMillis / 60000));
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;

      setCalculatedRoute((prev) => {
        const fares = calculateTravelFare(distanceKm, prev.travelMode, travelersCount, prev.roundTrip);
        return {
          ...prev,
          distanceKm,
          hours,
          minutes,
          costMin: fares.costMin,
          costMax: fares.costMax,
          perPersonMin: fares.perPersonMin,
          perPersonMax: fares.perPersonMax,
          originCoords: summary.originCoords ?? prev.originCoords,
          destinationCoords: summary.destinationCoords ?? prev.destinationCoords,
          midpointCoords: summary.midpointCoords ?? prev.midpointCoords,
          steps: summary.steps,
          isLive: true,
        };
      });
      setIsCalculatingRoute(false);
    },
    [travelersCount]
  );

  const handleLiveRouteError = useCallback(() => {
    setIsCalculatingRoute(false);
  }, []);

  const handlePlanRoute = () => {
    setRouteError(null);

    const fromTrimmed = fromCity.trim();
    const toTrimmed = toCity.trim();

    if (!fromTrimmed) {
      setRouteError('Please enter a starting location (Origin).');
      return;
    }

    if (!toTrimmed) {
      setRouteError('Please enter a destination.');
      return;
    }

    if (fromTrimmed.toLowerCase() === toTrimmed.toLowerCase()) {
      setRouteError('Origin and destination cannot be the same place.');
      return;
    }

    setIsCalculatingRoute(true);
    setHighlightPlaces([]);
    setIsSaved(false);

    const activeStops = stops.filter((s) => s.name.trim().length > 0);
    const estimateDistance = hasValidMapsKey ? calculatedRoute.distanceKm : 240;
    const totalMins = Math.round((estimateDistance / 52) * 60);
    const fares = calculateTravelFare(estimateDistance, selectedTravelMode, travelersCount, roundTrip);

    setCalculatedRoute({
      from: fromTrimmed,
      to: toTrimmed,
      distanceKm: estimateDistance,
      hours: Math.floor(totalMins / 60),
      minutes: totalMins % 60,
      costMin: fares.costMin,
      costMax: fares.costMax,
      perPersonMin: fares.perPersonMin,
      perPersonMax: fares.perPersonMax,
      travelMode: selectedTravelMode,
      originCoords: fromCoords,
      destinationCoords: toCoords,
      midpointCoords: undefined,
      stops: activeStops,
      avoidTolls,
      avoidHighways,
      roundTrip,
      steps: [],
      isLive: false,
    });

    setHasCalculatedRoute(true);
    window.setTimeout(() => setIsCalculatingRoute(false), 600);
  };

  const viewContent = (
    <div className="min-h-screen bg-[#0a0e1a] text-slate-100 pb-24">
      {/* MindTravel Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#121829] via-[#1a1c38] to-[#0f1322] border-b border-purple-500/20 px-5 pt-6 pb-6">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 rounded-full bg-purple-600/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-48 h-48 rounded-full bg-blue-600/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center text-white shadow-lg shadow-purple-500/20">
                <Compass className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2.5 py-0.5 rounded-full">
                MindEase Ecosystem
              </span>
            </div>

            <button
              onClick={() => onNavigate('mindconnect')}
              className="text-xs text-purple-300 hover:text-purple-200 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 flex items-center gap-1.5 transition-all"
            >
              <Users className="w-3.5 h-3.5" />
              <span>MindConnect</span>
            </button>
          </div>

          <h2 className="text-2xl font-bold text-slate-100 tracking-tight">
            MINDTRAVEL
          </h2>
          <p className="text-xs font-medium text-purple-300/90 italic">
            "Plan smarter. Travel better. Discover more."
          </p>
          <p className="text-xs text-slate-400 max-w-sm">
            Wellness travel discovery, route intelligence, and quote matching with verified local transport partners.
          </p>
        </div>

        {/* Tab Selector Navigation */}
        <div className="flex items-center gap-2 mt-5 overflow-x-auto no-scrollbar pb-1">
          {[
            { id: 'search', label: 'Route Search', icon: Search },
            { id: 'budget', label: 'Budget Explorer', icon: Calculator },
            { id: 'partners', label: 'Transport Partners', icon: Car },
            { id: 'farecheck', label: 'Fare Check', icon: TrendingUp },
            { id: 'destinations', label: 'Destinations', icon: MapPin },
            { id: 'planner', label: 'Trip Planner', icon: Calendar },
            { id: 'buddies', label: 'Travel Buddies', icon: UserCheck },
            { id: 'ai', label: 'AI Travel Assistant', icon: Sparkles },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TravelTab)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition-all active:scale-95 ${
                  isActive
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-600/30'
                    : 'bg-[#151c2e] hover:bg-[#1c263d] text-slate-300 border border-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Tab Content Container */}
      <div className="p-4 sm:p-5 space-y-6">
        {/* ==================== TAB 1: ROUTE SEARCH ==================== */}
        {activeTab === 'search' && (
          <div className="space-y-6">
            {/* Route Search & Calculation Form */}
            <div className="bg-[#13192b] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-4 shadow-lg shadow-black/20">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <Navigation className="w-4 h-4 text-purple-400" />
                  <span>Plan Your Route & Find Transport</span>
                </h3>
                <span className={`text-[10px] border px-2 py-0.5 rounded-full font-medium ${
                  hasValidMapsKey
                    ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20'
                    : 'text-amber-300/80 bg-amber-500/10 border-amber-500/20'
                }`}>
                  {hasValidMapsKey ? 'Google Maps Connected' : 'Setup Needed'}
                </span>
              </div>

              {/* Error Banner */}
              {routeError && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-start justify-between gap-2 animate-fadeIn">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{routeError}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRouteError(null)}
                    className="p-1 hover:text-white transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Saved Routes Quick Load */}
              {savedRoutes.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 flex items-center gap-1">
                    <Bookmark className="w-3 h-3 text-purple-400" />
                    <span>Saved Routes</span>
                  </p>
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {savedRoutes.map((plan) => (
                      <div
                        key={plan.id}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0a0e1a] border border-white/10 shrink-0 text-[11px]"
                      >
                        <button
                          type="button"
                          onClick={() => handleLoadSavedRoute(plan)}
                          className="text-slate-200 hover:text-purple-300 font-medium whitespace-nowrap"
                        >
                          {plan.from} → {plan.to}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSavedRoute(plan.id)}
                          title="Remove saved route"
                          className="text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                {/* FROM LOCATION */}
                <LocationAutocompleteInput
                  label="From (Origin)"
                  value={fromCity}
                  onChange={(val) => {
                    setFromCity(val);
                    setFromCoords(undefined);
                    if (routeError) setRouteError(null);
                  }}
                  onPlaceSelect={handleFromPlaceSelect}
                  placeholder="e.g. New Delhi, Bengaluru, Mumbai..."
                  iconColorClass="text-emerald-400"
                  allowCurrentLocation={true}
                  mapsEnabled={hasValidMapsKey}
                />

                {/* TO DESTINATION */}
                <LocationAutocompleteInput
                  label="To (Destination)"
                  value={toCity}
                  onChange={(val) => {
                    setToCity(val);
                    setToCoords(undefined);
                    if (routeError) setRouteError(null);
                  }}
                  onPlaceSelect={handleToPlaceSelect}
                  placeholder="e.g. Rishikesh, Munnar, Manali, Goa..."
                  iconColorClass="text-purple-400"
                  allowCurrentLocation={false}
                  mapsEnabled={hasValidMapsKey}
                />

                {/* Swap & Add Stop Row */}
                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleSwapLocations}
                    className="px-3 py-1.5 rounded-lg bg-[#0a0e1a] hover:bg-white/5 border border-white/10 text-[11px] font-medium text-slate-300 flex items-center gap-1.5 transition-colors"
                  >
                    <ArrowUpDown className="w-3.5 h-3.5 text-purple-400" />
                    <span>Swap Origin & Destination</span>
                  </button>

                  <button
                    type="button"
                    disabled={stops.length >= 4}
                    onClick={handleAddEmptyStop}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-[11px] font-medium text-amber-300 flex items-center gap-1 transition-colors disabled:opacity-40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Stop ({stops.length}/4)</span>
                  </button>
                </div>

                {/* Intermediate Stops / Waypoints */}
                {stops.length > 0 && (
                  <div className="sm:col-span-2 space-y-2 p-3 rounded-xl bg-[#0a0e1a]/60 border border-amber-500/20">
                    <p className="text-[10px] uppercase tracking-wider font-semibold text-amber-300">
                      Stops Along Route
                    </p>
                    {stops.map((stop, idx) => (
                      <div key={stop.id} className="flex items-end gap-2">
                        <div className="flex-1 min-w-0">
                          <LocationAutocompleteInput
                            label={`Stop ${idx + 1}`}
                            value={stop.name}
                            onChange={(val) => handleUpdateStop(stop.id, val, undefined)}
                            onPlaceSelect={(place) =>
                              handleUpdateStop(stop.id, place.name, place.coords)
                            }
                            placeholder="Add city, cafe, temple, or landmark..."
                            iconColorClass="text-amber-400"
                            mapsEnabled={hasValidMapsKey}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveStop(stop.id)}
                          title="Remove stop"
                          className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-300 shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* DEPARTURE DATE */}
                <div className="space-y-1">
                  <label className="text-slate-300 text-xs font-semibold block">Departure Date</label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="date"
                      value={departDate}
                      onChange={(e) => setDepartDate(e.target.value)}
                      className="w-full bg-[#0a0e1a] border border-white/10 hover:border-white/20 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-purple-500 transition-colors"
                    />
                  </div>
                </div>

                {/* RETURN DATE (OPTIONAL) */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-slate-300 text-xs font-semibold block">
                      Return Date <span className="text-slate-500 font-normal">(Optional)</span>
                    </label>
                    {returnDate && (
                      <button
                        type="button"
                        onClick={() => setReturnDate('')}
                        className="text-[10px] text-slate-400 hover:text-slate-200"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="date"
                      value={returnDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full bg-[#0a0e1a] border border-white/10 hover:border-white/20 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-purple-500 transition-colors"
                    />
                  </div>
                </div>

                {/* NUMBER OF TRAVELERS */}
                <div className="space-y-1">
                  <label className="text-slate-300 text-xs font-semibold block">Travelers Count</label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={travelersCount}
                      onChange={(e) => setTravelersCount(Number(e.target.value))}
                      className="w-full bg-[#0a0e1a] border border-white/10 hover:border-white/20 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-purple-500 transition-colors"
                    >
                      {[1, 2, 3, 4, 5, 6, 8, 10, 12, 16].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'Traveler' : 'Travelers'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* TRAVEL MODE */}
                <div className="space-y-1">
                  <label className="text-slate-300 text-xs font-semibold block">Travel Mode</label>
                  <div className="relative">
                    <Car className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={selectedTravelMode}
                      onChange={(e) => setSelectedTravelMode(e.target.value as TravelMode)}
                      className="w-full bg-[#0a0e1a] border border-white/10 hover:border-white/20 rounded-xl pl-9 pr-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-purple-500 transition-colors"
                    >
                      {['Car / Taxi', 'Bus', 'Train', 'Any'].map((mode) => (
                        <option key={mode} value={mode}>
                          {mode}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Smart Route Options */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setAvoidTolls((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-medium border transition-all ${
                    avoidTolls
                      ? 'bg-purple-600/25 border-purple-400/50 text-purple-200'
                      : 'bg-[#0a0e1a] border-white/10 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {avoidTolls ? '✓ ' : ''}Avoid Tolls
                </button>
                <button
                  type="button"
                  onClick={() => setAvoidHighways((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-medium border transition-all ${
                    avoidHighways
                      ? 'bg-purple-600/25 border-purple-400/50 text-purple-200'
                      : 'bg-[#0a0e1a] border-white/10 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {avoidHighways ? '✓ ' : ''}Avoid Highways
                </button>
                <button
                  type="button"
                  onClick={() => setRoundTrip((prev) => !prev)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-medium border transition-all ${
                    roundTrip
                      ? 'bg-emerald-600/25 border-emerald-400/50 text-emerald-200'
                      : 'bg-[#0a0e1a] border-white/10 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {roundTrip ? '✓ ' : ''}Round Trip (2x)
                </button>
              </div>

              {/* TARGET BUDGET SLIDER */}
              <div className="pt-2">
                <div className="flex justify-between text-xs text-slate-300 mb-1.5">
                  <span className="font-medium text-slate-400">Target Budget Preference:</span>
                  <span className="font-bold text-purple-300">₹{budgetINR.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min={3000}
                  max={50000}
                  step={1000}
                  value={budgetINR}
                  onChange={(e) => setBudgetINR(Number(e.target.value))}
                  className="w-full accent-purple-500 h-1.5 bg-[#0a0e1a] rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* PLAN MY ROUTE BUTTON */}
              <button
                type="button"
                onClick={handlePlanRoute}
                disabled={isCalculatingRoute}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 transition-all active:scale-98 disabled:opacity-60"
              >
                {isCalculatingRoute ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Calculating Route & Fares...</span>
                  </>
                ) : (
                  <>
                    <Navigation className="w-4 h-4" />
                    <span>Plan My Route & Find Transport</span>
                  </>
                )}
              </button>
            </div>

            {/* ROUTE RESULT CARD */}
            {hasCalculatedRoute && calculatedRoute && (
              <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="bg-[#13192b] border border-purple-500/30 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl shadow-purple-950/20"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-100">
                        Route Summary & Estimated Fares
                      </h4>
                      <p className="text-[11px] text-purple-300/80">
                        {travelersCount} traveler{travelersCount > 1 ? 's' : ''} • {calculatedRoute.travelMode}
                        {calculatedRoute.roundTrip ? ' • Round Trip' : ''}
                        {calculatedRoute.stops.length > 0 ? ` • ${calculatedRoute.stops.length} stop${calculatedRoute.stops.length > 1 ? 's' : ''}` : ''}
                      </p>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider">
                    {calculatedRoute.isLive ? 'Live Route' : 'Estimated'}
                  </span>
                </div>

                {/* Structured Result Fields */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="bg-[#0a0e1a] p-3 rounded-xl border border-white/5 space-y-1">
                    <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">FROM</p>
                    <p className="font-bold text-emerald-400 truncate text-xs">{calculatedRoute.from}</p>
                  </div>

                  <div className="bg-[#0a0e1a] p-3 rounded-xl border border-white/5 space-y-1">
                    <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">TO</p>
                    <p className="font-bold text-purple-400 truncate text-xs">{calculatedRoute.to}</p>
                  </div>

                  <div className="bg-[#0a0e1a] p-3 rounded-xl border border-white/5 space-y-1">
                    <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                      {calculatedRoute.roundTrip ? 'Total Distance' : 'Distance'}
                    </p>
                    <p className="font-bold text-slate-100 text-sm">
                      {calculatedRoute.roundTrip ? calculatedRoute.distanceKm * 2 : calculatedRoute.distanceKm} km
                    </p>
                  </div>

                  <div className="bg-[#0a0e1a] p-3 rounded-xl border border-white/5 space-y-1">
                    <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Estimated time</p>
                    <p className="font-bold text-slate-100 text-sm">
                      {calculatedRoute.hours}h {calculatedRoute.minutes}m
                    </p>
                  </div>
                </div>

                {/* Price Estimates */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="bg-gradient-to-r from-purple-900/30 to-indigo-900/30 p-3.5 rounded-xl border border-purple-500/30 space-y-0.5">
                    <p className="text-[11px] text-purple-300 font-medium">Total Estimated Travel Cost</p>
                    <p className="text-lg font-extrabold text-white">
                      ₹{calculatedRoute.costMin.toLocaleString('en-IN')} – ₹{calculatedRoute.costMax.toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="bg-gradient-to-r from-indigo-900/30 to-blue-900/30 p-3.5 rounded-xl border border-blue-500/30 space-y-0.5">
                    <p className="text-[11px] text-blue-300 font-medium">Estimated Cost Per Person</p>
                    <p className="text-lg font-extrabold text-emerald-400">
                      ₹{calculatedRoute.perPersonMin.toLocaleString('en-IN')} – ₹{calculatedRoute.perPersonMax.toLocaleString('en-IN')} <span className="text-xs text-slate-400 font-normal">/ person</span>
                    </p>
                  </div>
                </div>

                {/* Cost Disclaimer Note */}
                <div className="p-3 rounded-xl bg-[#0a0e1a] border border-amber-500/20 text-[11px] text-amber-300/90 flex items-start gap-2">
                  <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    <strong>Note:</strong> Estimated travel cost may vary depending on vehicle type, fuel, tolls, date, traffic, provider and other charges.
                  </p>
                </div>

                {/* Scenic Viewpoints, Rest Stops, Wellness Retreats & Local Highlights */}
                <RouteCardHighlights
                  originName={calculatedRoute.from}
                  destinationName={calculatedRoute.to}
                  midpointCoords={calculatedRoute.midpointCoords}
                  mapsEnabled={hasValidMapsKey}
                  onSyncMapHighlights={setHighlightPlaces}
                  onAddStopFromHighlight={handleAddStopFromHighlight}
                  canAddMoreStops={stops.length < 4}
                />

                {/* Action Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const mapElem = document.getElementById('mindtravel-map-preview');
                      if (mapElem) mapElem.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-3 py-2.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <MapPin className="w-3.5 h-3.5 text-purple-400" />
                    <span>View Route</span>
                  </button>

                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(calculatedRoute.from)}&destination=${encodeURIComponent(calculatedRoute.to)}${
                      calculatedRoute.stops.filter((s) => s.name.trim()).length > 0
                        ? `&waypoints=${encodeURIComponent(calculatedRoute.stops.filter((s) => s.name.trim()).map((s) => s.name.trim()).join('|'))}`
                        : ''
                    }&travelmode=${
                      calculatedRoute.travelMode.toLowerCase().includes('bus') || calculatedRoute.travelMode.toLowerCase().includes('train')
                        ? 'transit'
                        : 'driving'
                    }`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-purple-600/20"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setPartnerSearch(calculatedRoute.to);
                      setActiveTab('partners');
                    }}
                    className="px-3 py-2.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Car className="w-3.5 h-3.5 text-blue-400" />
                    <span>Find Partners</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (partners.length > 0) {
                        handleOpenQuoteModal(partners[0]);
                      } else {
                        setActiveTab('partners');
                      }
                    }}
                    className="px-3 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Request Quote</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* Interactive Google Maps Route Preview */}
            {hasCalculatedRoute && calculatedRoute && (
              <MindTravelRouteMap
                originName={calculatedRoute.from}
                destinationName={calculatedRoute.to}
                originCoords={calculatedRoute.originCoords}
                destinationCoords={calculatedRoute.destinationCoords}
                stops={calculatedRoute.stops}
                avoidTolls={calculatedRoute.avoidTolls}
                avoidHighways={calculatedRoute.avoidHighways}
                distanceKm={calculatedRoute.distanceKm}
                estimatedTime={`${calculatedRoute.hours} Hours ${calculatedRoute.minutes} Mins`}
                travelMode={calculatedRoute.travelMode}
                hasValidKey={hasValidMapsKey}
                highlightPlaces={highlightPlaces}
                onAddStopFromHighlight={handleAddStopFromHighlight}
                canAddMoreStops={stops.length < 4}
                onRouteSummary={handleLiveRouteSummary}
                onRouteError={handleLiveRouteError}
              />
            )}

            {/* Route Highlights, Stops Finder, Turn Steps, Arrival & Fuel Calculators */}
            {hasCalculatedRoute && calculatedRoute && (
              <RouteHighlightsPanel
                from={calculatedRoute.from}
                to={calculatedRoute.to}
                distanceKm={calculatedRoute.distanceKm}
                durationMinutes={calculatedRoute.hours * 60 + calculatedRoute.minutes}
                travelersCount={travelersCount}
                roundTrip={calculatedRoute.roundTrip}
                departTime={departTime}
                onDepartTimeChange={setDepartTime}
                routeSteps={calculatedRoute.steps}
                midpointCoords={calculatedRoute.midpointCoords}
                mapsEnabled={hasValidMapsKey}
                highlights={highlightPlaces}
                onHighlightsFound={setHighlightPlaces}
                onAddStopFromHighlight={handleAddStopFromHighlight}
                onSaveRoute={handleSaveRoute}
                onCopySummary={handleCopySummary}
                isCopied={isCopied}
                isSaved={isSaved}
                canAddMoreStops={stops.length < 4}
              />
            )}

            {/* Destination Explorer: Map + Rating-Sorted Places, Food, Hotels & Dorms, Hospitals & Documents */}
            {toCity.trim() && (
              <DestinationExplorer
                destination={toCity.trim()}
                destinationCoords={
                  calculatedRoute.to.toLowerCase() === toCity.trim().toLowerCase()
                    ? toCoords || calculatedRoute.destinationCoords
                    : toCoords
                }
                travelMode={selectedTravelMode}
                mapsEnabled={hasValidMapsKey}
                onAddStopFromHighlight={handleAddStopFromHighlight}
                canAddMoreStops={stops.length < 4}
              />
            )}

            {/* Comprehensive Tourist User Guide tailored to destination */}
            {hasCalculatedRoute && calculatedRoute && (
              <TouristUserGuide
                origin={calculatedRoute.from}
                destination={calculatedRoute.to}
              />
            )}

            {/* Road Transport & Cost Estimate Summary */}
            {hasCalculatedRoute && (
              <div className="bg-[#13192b] border border-white/10 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4 text-emerald-400" />
                    <span>Estimated Road Transport Benchmarks</span>
                  </h4>
                  <span className="text-[11px] text-slate-400">Based on regional drivers</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                  <div className="bg-[#0a0e1a] p-3 rounded-xl border border-white/5 space-y-1">
                    <p className="text-slate-400 text-[11px]">Sedan (4 Seater)</p>
                    <p className="font-bold text-emerald-400 text-sm">₹3,200 - ₹3,800</p>
                    <p className="text-[10px] text-slate-500">₹14/km + Tolls</p>
                  </div>

                  <div className="bg-[#0a0e1a] p-3 rounded-xl border border-white/5 space-y-1">
                    <p className="text-slate-400 text-[11px]">SUV (Innova/Ertiga)</p>
                    <p className="font-bold text-purple-400 text-sm">₹4,500 - ₹5,800</p>
                    <p className="text-[10px] text-slate-500">₹18/km + Driver Allow.</p>
                  </div>

                  <div className="bg-[#0a0e1a] p-3 rounded-xl border border-white/5 col-span-2 sm:col-span-1 space-y-1">
                    <p className="text-slate-400 text-[11px]">Tempo (12-16 Seater)</p>
                    <p className="font-bold text-blue-400 text-sm">₹8,500 - ₹10,500</p>
                    <p className="text-[10px] text-slate-500">₹24/km for groups</p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-200 flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">Direct Provider Quote Request</p>
                    <p className="text-[11px] text-purple-300/80">
                      MindTravel lets you request quotes directly from verified local cab & transport operators without upfront commissions or hidden surges.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Matching Verified Partners Preview */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                  <Car className="w-4 h-4 text-purple-400" />
                  <span>Verified Transport Partners for this Route</span>
                </h3>

                <button
                  onClick={() => setActiveTab('partners')}
                  className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1 font-medium"
                >
                  <span>View All ({partners.length})</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {partners.slice(0, 2).map((partner) => (
                  <div
                    key={partner.id}
                    className="bg-[#13192b] border border-white/10 hover:border-purple-500/40 rounded-2xl p-4 transition-all space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <img
                          src={partner.logo_url}
                          alt={partner.company_name}
                          className="w-10 h-10 rounded-xl object-cover ring-1 ring-white/10"
                        />
                        <div>
                          <h4 className="text-xs font-semibold text-slate-100 flex items-center gap-1">
                            <span>{partner.company_name}</span>
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                          </h4>
                          <p className="text-[11px] text-slate-400">{partner.service_area}</p>
                        </div>
                      </div>

                      <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                        ★ {partner.rating}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-300 pt-2 border-t border-white/5">
                      <div>
                        <span className="text-slate-400 text-[11px]">Starts from: </span>
                        <span className="font-bold text-slate-100">₹{partner.starting_price_inr}</span>
                        <span className="text-[10px] text-slate-400">/{partner.price_type}</span>
                      </div>

                      <button
                        onClick={() => handleOpenQuoteModal(partner)}
                        className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium transition-transform active:scale-95 shadow-sm shadow-purple-600/30"
                      >
                        Request Quote
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: BUDGET EXPLORER ==================== */}
        {activeTab === 'budget' && (
          <div className="space-y-5">
            <div className="bg-[#13192b] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-purple-400" />
                  <span>Where Can I Go With My Budget?</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Enter your planned budget to discover matching wellness destinations categorized by feasibility.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Total Budget (INR)</label>
                  <input
                    type="number"
                    value={explorerBudget}
                    onChange={(e) => setExplorerBudget(Number(e.target.value))}
                    className="w-full bg-[#0a0e1a] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Number of Travelers</label>
                  <select
                    value={explorerTravelers}
                    onChange={(e) => setExplorerTravelers(Number(e.target.value))}
                    className="w-full bg-[#0a0e1a] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-purple-500"
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'Person' : 'People'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Trip Duration</label>
                  <select
                    value={explorerDays}
                    onChange={(e) => setExplorerDays(Number(e.target.value))}
                    className="w-full bg-[#0a0e1a] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-purple-500"
                  >
                    <option value={2}>Weekend (2 Days)</option>
                    <option value={3}>3 Days Retreat</option>
                    <option value={4}>4 Days Journey</option>
                    <option value={5}>5 Days Escape</option>
                    <option value={7}>1 Week Sanctuary</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleBudgetExplore}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Analyze Feasible Destinations</span>
              </button>
            </div>

            {/* Results Grid */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Destination Feasibility Results ({budgetResults.length})
              </h4>

              <div className="space-y-3">
                {budgetResults.map((item) => {
                  const isComfortable = item.feasibility_status === 'Comfortable';
                  const isTight = item.feasibility_status === 'Possible / Tight';

                  return (
                    <div
                      key={item.destination_id}
                      className="bg-[#13192b] border border-white/10 rounded-2xl overflow-hidden hover:border-purple-500/40 transition-all flex flex-col sm:flex-row"
                    >
                      <div className="sm:w-36 h-32 sm:h-auto relative">
                        <img
                          src={item.image_url}
                          alt={item.destination_name}
                          className="w-full h-full object-cover"
                        />
                        <span
                          className={`absolute top-2 left-2 text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-md ${
                            isComfortable
                              ? 'bg-emerald-500 text-slate-950'
                              : isTight
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-rose-500/80 text-white'
                          }`}
                        >
                          {item.feasibility_status}
                        </span>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="text-sm font-bold text-slate-100">{item.destination_name}</h4>
                              <p className="text-xs text-slate-400">{item.state_or_country}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-bold text-purple-300">
                                ~₹{item.per_person_cost.toLocaleString('en-IN')}{' '}
                                <span className="text-[10px] text-slate-400 font-normal">/person</span>
                              </p>
                              <p className="text-[10px] text-slate-500">
                                Distance: {item.distance_km} km
                              </p>
                            </div>
                          </div>
                          <p className="text-xs text-slate-300 mt-1 line-clamp-1">{item.description}</p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs">
                          <span className="text-slate-400 text-[11px]">
                            Total Est: ₹{item.estimated_cost_min.toLocaleString('en-IN')} - ₹
                            {item.estimated_cost_max.toLocaleString('en-IN')}
                          </span>

                          <button
                            onClick={() => {
                              const match = destinations.find((d) => d.id === item.destination_id);
                              if (match) setActiveDestination(match);
                            }}
                            className="text-purple-400 hover:text-purple-300 font-medium flex items-center gap-1"
                          >
                            <span>View Guide</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: TRANSPORT PARTNERS MARKETPLACE ==================== */}
        {activeTab === 'partners' && (
          <div className="space-y-5">
            {/* Search & Filter Header */}
            <div className="bg-[#13192b] border border-white/10 rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={partnerSearch}
                    onChange={(e) => setPartnerSearch(e.target.value)}
                    placeholder="Search cab operators, cities, routes..."
                    className="w-full bg-[#0a0e1a] border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <select
                  value={vehicleFilter}
                  onChange={(e) => setVehicleFilter(e.target.value)}
                  className="bg-[#0a0e1a] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                >
                  <option value="All">All Vehicles</option>
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                  <option value="Tempo Traveller">Tempo Traveller</option>
                  <option value="Bus">Minibus / Bus</option>
                </select>
              </div>

              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                <span>
                  MindTravel is not a car rental company. Operators are independent verified partners offering custom quotes.
                </span>
              </p>
            </div>

            {/* Active Quote Requests Tracker */}
            {quoteRequests.length > 0 && (
              <div className="bg-[#13192b] border border-purple-500/30 rounded-2xl p-4 space-y-3">
                <h4 className="text-xs font-semibold text-purple-300 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-purple-400" />
                  <span>My Partner Quote Requests ({quoteRequests.length})</span>
                </h4>

                <div className="space-y-2">
                  {quoteRequests.map((req) => (
                    <div
                      key={req.id}
                      className="bg-[#0a0e1a] p-3 rounded-xl border border-white/5 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-100">{req.partner_name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-medium text-[10px]">
                          {req.status}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px]">
                        Route: {req.from_location} → {req.to_destination} ({req.travelers_count} travelers)
                      </p>
                      {req.provider_quote_inr && (
                        <p className="text-emerald-400 font-bold">
                          Received Quote: ₹{req.provider_quote_inr.toLocaleString('en-IN')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Partner Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {partners.map((partner) => (
                <div
                  key={partner.id}
                  className="bg-[#13192b] border border-white/10 hover:border-purple-500/40 rounded-2xl p-4 sm:p-5 space-y-4 transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={partner.logo_url}
                        alt={partner.company_name}
                        className="w-12 h-12 rounded-xl object-cover ring-2 ring-white/10"
                      />
                      <div>
                        <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                          <span>{partner.company_name}</span>
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        </h4>
                        <p className="text-xs text-slate-400">{partner.service_area}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="inline-block bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold px-2.5 py-0.5 rounded-full">
                        ★ {partner.rating}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-1">{partner.completed_trips}+ trips</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2">{partner.business_description}</p>

                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    {partner.vehicle_types.map((v) => (
                      <span
                        key={v}
                        className="bg-white/5 border border-white/10 text-slate-300 px-2 py-0.5 rounded-md"
                      >
                        {v}
                      </span>
                    ))}
                    <span className="bg-purple-500/10 text-purple-300 border border-purple-500/20 px-2 py-0.5 rounded-md">
                      {partner.passenger_capacity}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] text-slate-400">Rates from</p>
                      <p className="text-sm font-bold text-slate-100">
                        ₹{partner.starting_price_inr}{' '}
                        <span className="text-[10px] text-slate-400 font-normal">/{partner.price_type}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={`https://wa.me/${partner.whatsapp}?text=${encodeURIComponent(
                          `Hello ${partner.company_name}, I saw your transport listing on MindEase MindTravel and would like to request details.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 text-xs font-medium flex items-center gap-1.5 transition-all"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>

                      <button
                        onClick={() => handleOpenQuoteModal(partner)}
                        className="px-3 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md transition-transform active:scale-95"
                      >
                        Request Quote
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 4: FARE CHECK / COST ANALYZER ==================== */}
        {activeTab === 'farecheck' && (
          <div className="space-y-5">
            <div className="bg-[#13192b] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-purple-400" />
                  <span>Travel Cost Analyzer & Fare Check</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Got a price quote from a local cab driver or transport agency? Check if it is fair value.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Distance (km)</label>
                  <input
                    type="number"
                    value={fareDistance}
                    onChange={(e) => setFareDistance(Number(e.target.value))}
                    className="w-full bg-[#0a0e1a] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Vehicle Category</label>
                  <select
                    value={fareVehicle}
                    onChange={(e) => setFareVehicle(e.target.value as VehicleCategory)}
                    className="w-full bg-[#0a0e1a] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-purple-500"
                  >
                    <option value="Sedan">Sedan (4 Seater)</option>
                    <option value="SUV">SUV (Innova / Ertiga)</option>
                    <option value="Tempo Traveller">Tempo Traveller (12-16 Seater)</option>
                    <option value="Bus">Minibus / Bus</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1 font-medium">Quoted Price (INR)</label>
                  <input
                    type="number"
                    value={fareQuotedPrice}
                    onChange={(e) => setFareQuotedPrice(Number(e.target.value))}
                    className="w-full bg-[#0a0e1a] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <button
                onClick={handleAnalyzeFare}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Calculator className="w-4 h-4" />
                <span>Analyze Fare Transparency</span>
              </button>
            </div>

            {/* Analysis Output */}
            {fareAnalysis && (
              <div className="bg-[#13192b] border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400">Analysis Result</span>
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      fareAnalysis.value_indicator === 'good'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : fareAnalysis.value_indicator === 'typical'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        : fareAnalysis.value_indicator === 'higher'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    {fareAnalysis.indicator_label}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-[#0a0e1a] border border-white/5 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Estimated Market Range:</span>
                    <span className="font-bold text-slate-200">
                      ₹{fareAnalysis.estimated_range_min.toLocaleString('en-IN')} - ₹
                      {fareAnalysis.estimated_range_max.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Your Quote:</span>
                    <span className="font-bold text-purple-300">
                      ₹{fareAnalysis.quoted_price.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 pt-2 border-t border-white/5">
                    {fareAnalysis.explanation}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 5: DESTINATION GUIDES ==================== */}
        {activeTab === 'destinations' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={destSearch}
                  onChange={(e) => setDestSearch(e.target.value)}
                  placeholder="Search destinations, yoga retreats, attractions..."
                  className="w-full bg-[#13192b] border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
                />
              </div>

              <select
                value={selectedDestCategory}
                onChange={(e) => setSelectedDestCategory(e.target.value)}
                className="bg-[#13192b] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
              >
                <option value="All">All Categories</option>
                <option value="Meditation">Spiritual & Yoga</option>
                <option value="Nature">Nature & Hills</option>
                <option value="Adventure">Alpine Adventure</option>
                <option value="Peace">Beach & Relaxation</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {destinations.map((dest) => (
                <div
                  key={dest.id}
                  onClick={() => setActiveDestination(dest)}
                  className="bg-[#13192b] border border-white/10 hover:border-purple-500/50 rounded-2xl overflow-hidden cursor-pointer transition-all hover:scale-[1.01] group space-y-3"
                >
                  <div className="h-44 relative overflow-hidden">
                    <img
                      src={dest.hero_image}
                      alt={dest.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#13192b] via-transparent to-transparent" />
                    <span className="absolute top-3 left-3 bg-purple-600/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                      {dest.category}
                    </span>
                  </div>

                  <div className="p-4 space-y-2">
                    <h4 className="text-base font-bold text-slate-100 group-hover:text-purple-300 transition-colors">
                      {dest.name}
                    </h4>
                    <p className="text-xs text-purple-300/90 font-medium italic">{dest.tagline}</p>
                    <p className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>{dest.estimated_time}</span>
                    </p>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {dest.attractions.slice(0, 3).map((a) => (
                        <span
                          key={a}
                          className="bg-white/5 text-slate-300 text-[10px] px-2 py-0.5 rounded-md border border-white/5"
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 6: TRIP PLANNER & EXPENSE SPLITTER ==================== */}
        {activeTab === 'planner' && (
          <div className="space-y-6">
            <div className="bg-[#13192b] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-purple-400" />
                    <span>Group Trip Expense Splitter</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Log trip expenses and calculate equal shares automatically.
                  </p>
                </div>
              </div>

              <form onSubmit={handleAddExpense} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <input
                  type="text"
                  placeholder="Expense Title (e.g. Cab Fare)"
                  value={newExpTitle}
                  onChange={(e) => setNewExpTitle(e.target.value)}
                  className="bg-[#0a0e1a] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-purple-500"
                />

                <input
                  type="number"
                  placeholder="Amount (INR)"
                  value={newExpAmount}
                  onChange={(e) => setNewExpAmount(e.target.value)}
                  className="bg-[#0a0e1a] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-purple-500"
                />

                <button
                  type="submit"
                  className="py-2 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-all flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Expense</span>
                </button>
              </form>

              <div className="space-y-2 pt-2 border-t border-white/5">
                {tripExpenses.map((exp) => (
                  <div
                    key={exp.id}
                    className="p-3 rounded-xl bg-[#0a0e1a] border border-white/5 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-200">{exp.title}</p>
                      <p className="text-[11px] text-slate-400">
                        Paid by {exp.paid_by_name} • {exp.date}
                      </p>
                    </div>
                    <p className="font-bold text-emerald-400 text-sm">
                      ₹{exp.amount_inr.toLocaleString('en-IN')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 7: TRAVEL BUDDIES ==================== */}
        {activeTab === 'buddies' && (
          <div className="space-y-5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={buddySearch}
                onChange={(e) => setBuddySearch(e.target.value)}
                placeholder="Find travel buddies by destination or interests..."
                className="w-full bg-[#13192b] border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {buddies.map((buddy) => (
                <div
                  key={buddy.id}
                  className="bg-[#13192b] border border-white/10 hover:border-purple-500/40 rounded-2xl p-4 space-y-3 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={buddy.avatar_url}
                      alt={buddy.name}
                      className="w-11 h-11 rounded-full object-cover ring-2 ring-purple-500/30"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-slate-100">{buddy.name}</h4>
                      <p className="text-[11px] text-purple-300 font-medium">
                        Heading to {buddy.destination}
                      </p>
                      <p className="text-[10px] text-slate-400">{buddy.travel_dates}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 text-[10px]">
                    {buddy.interests.map((interest) => (
                      <span
                        key={interest}
                        className="bg-white/5 border border-white/10 text-slate-300 px-2 py-0.5 rounded-md"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-medium">
                      Budget: {buddy.budget_range}
                    </span>

                    <button
                      onClick={() => {
                        handleToggleBuddy(buddy.id);
                        onNavigate('mindconnect');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium flex items-center gap-1 transition-all"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Connect & Chat</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 8: AI TRAVEL ASSISTANT ==================== */}
        {activeTab === 'ai' && (
          <div className="bg-[#13192b] border border-white/10 rounded-2xl p-4 space-y-4 flex flex-col h-[500px]">
            <div className="flex items-center gap-2 pb-3 border-b border-white/5">
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-100">MindTravel AI Assistant</h3>
                <p className="text-[10px] text-slate-400">Powered by MindEase Gemini AI</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1 text-xs no-scrollbar">
              {aiChat.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3 rounded-2xl ${
                      msg.sender === 'user'
                        ? 'bg-purple-600 text-white rounded-br-none'
                        : 'bg-[#0a0e1a] border border-white/10 text-slate-200 rounded-bl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendAiMessage} className="flex items-center gap-2 pt-2 border-t border-white/5">
              <input
                type="text"
                placeholder="Ask about travel routes, costs, itineraries..."
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                className="flex-1 bg-[#0a0e1a] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
              />
              <button
                type="submit"
                className="p-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Quote Request Modal */}
      {quoteModalOpen && selectedPartner && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#13192b] border border-purple-500/30 rounded-2xl max-w-md w-full p-5 space-y-4 relative">
            <button
              onClick={() => setQuoteModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-100">
                Request Quote: {selectedPartner.company_name}
              </h3>
              <p className="text-xs text-slate-400">
                Route: {fromCity} → {toCity}
              </p>
            </div>

            {quoteSubmitted ? (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs text-center space-y-1">
                <CheckCircle className="w-6 h-6 mx-auto text-emerald-400" />
                <p className="font-bold">Quote Request Sent Successfully!</p>
                <p className="text-[11px] text-emerald-300/80">
                  The transport operator will review and provide a custom quote in your active requests tab.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitQuote} className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Travelers</label>
                  <input
                    type="text"
                    disabled
                    value={`${travelersCount} Travelers (${departDate} to ${returnDate})`}
                    className="w-full bg-[#0a0e1a] border border-white/10 rounded-xl px-3 py-2 text-slate-300"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Target Budget (INR)</label>
                  <input
                    type="number"
                    value={budgetINR}
                    onChange={(e) => setBudgetINR(Number(e.target.value))}
                    className="w-full bg-[#0a0e1a] border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Special Notes / Preferences</label>
                  <textarea
                    rows={3}
                    placeholder="e.g., Need luggage rack, preferred pickup time, hill driver required..."
                    value={quoteNotes}
                    onChange={(e) => setQuoteNotes(e.target.value)}
                    className="w-full bg-[#0a0e1a] border border-white/10 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold shadow-md transition-all"
                >
                  Send Quote Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Destination Detail Modal */}
      {activeDestination && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#13192b] border border-purple-500/30 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 space-y-4 relative my-auto">
            <button
              onClick={() => setActiveDestination(null)}
              className="absolute top-4 right-4 z-10 p-1 rounded-full bg-black/50 text-slate-300 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="h-48 rounded-xl overflow-hidden relative">
              <img
                src={activeDestination.hero_image}
                alt={activeDestination.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#13192b] via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3">
                <h3 className="text-lg font-bold text-white">{activeDestination.name}</h3>
                <p className="text-xs text-purple-300">{activeDestination.state_or_country}</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 font-medium italic">{activeDestination.tagline}</p>

            <div className="space-y-3 text-xs">
              <div>
                <h4 className="font-bold text-slate-100 mb-1">Top Attractions</h4>
                <ul className="list-disc list-inside text-slate-300 space-y-0.5">
                  {activeDestination.attractions.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-slate-100 mb-1">Recommended Hotels / Homestays</h4>
                <div className="space-y-1">
                  {activeDestination.hotels.map((h) => (
                    <div
                      key={h.name}
                      className="p-2 rounded-lg bg-[#0a0e1a] border border-white/5 flex justify-between"
                    >
                      <div>
                        <p className="font-medium text-slate-200">{h.name}</p>
                        <p className="text-[10px] text-slate-400">{h.type}</p>
                      </div>
                      <span className="text-purple-300 font-bold">{h.price_range}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-100 mb-1">Travel & Safety Tips</h4>
                <ul className="list-disc list-inside text-slate-300 space-y-0.5">
                  {activeDestination.travel_tips.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return hasValidMapsKey ? (
    <APIProvider apiKey={mapsApiKey} version="weekly" language="en" region="IN">
      {viewContent}
    </APIProvider>
  ) : (
    viewContent
  );
};
