import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldAlert,
  HeartHandshake,
  Sparkles,
  Backpack,
  Phone,
  CheckCircle2,
  Circle,
  BookOpen,
  Sun,
  Compass,
  Info,
  Copy,
  Check,
} from 'lucide-react';

type GuideTab = 'safety' | 'etiquette' | 'wellness' | 'packing';

type DestinationArchetype =
  | 'mountain'
  | 'spiritual'
  | 'coastal'
  | 'desert'
  | 'nature'
  | 'city';

interface TouristGuideProfile {
  archetype: DestinationArchetype;
  badgeLabel: string;
  vibeSummary: string;
  greeting: string;
  safetyTips: { title: string; detail: string; priority: 'High' | 'Essential' }[];
  etiquetteTips: { title: string; detail: string }[];
  wellnessTips: { title: string; detail: string; timing: string }[];
  packingItems: string[];
}

function detectDestinationArchetype(destination: string): DestinationArchetype {
  const lower = destination.toLowerCase();
  if (
    /rishikesh|haridwar|varanasi|banaras|kashi|kedarnath|badrinath|tirupati|bodh gaya|puri|amrit|shirdi|pushkar|mathura|vrindavan|ayodhya|ujjain|dwarka|rameswaram|madurai|somnath/.test(
      lower
    )
  ) {
    return 'spiritual';
  }
  if (
    /manali|shimla|ladakh|leh|spiti|mussoorie|nainital|dharamshala|mcleod|darjeeling|gangtok|sikkim|gulmarg|kashmir|ooty|kodaikanal|munsiyari|kasol|bir|mountain|hill|valley|dehradun|kathmandu|pokhara/.test(
      lower
    )
  ) {
    return 'mountain';
  }
  if (
    /goa|varkala|gokarna|pondicherry|puducherry|kovalam|kochi|andaman|lakshadweep|puri|beach|coastal|bali|phuket|krabi|maldives|visakhapatnam/.test(
      lower
    )
  ) {
    return 'coastal';
  }
  if (
    /jaipur|udaipur|jaisalmer|jodhpur|bikaner|rajasthan|desert|ranthambore|hampi|agra|khajuraho|mysore|mysuru|ajanta|ellora/.test(
      lower
    )
  ) {
    return 'desert';
  }
  if (
    /munnar|wayanad|coorg|kodagu|alleppey|alappuzha|thekkady|chikmagalur|kaziranga|jim corbett|ubud|chiang mai|forest|tea|backwater/.test(
      lower
    )
  ) {
    return 'nature';
  }
  return 'city';
}

function buildGuideProfile(destination: string): TouristGuideProfile {
  const archetype = detectDestinationArchetype(destination);

  const sharedPacking = [
    'Government photo ID & digital backup',
    'Reusable water bottle & electrolytes',
    'Personal first-aid kit & motion sickness tabs',
    'Power bank & offline maps saved on phone',
    'Small cash in low denominations',
  ];

  switch (archetype) {
    case 'mountain':
      return {
        archetype,
        badgeLabel: 'Mountain & Hill Guide',
        vibeSummary: 'Cool air, winding roads, and restorative panoramic pace.',
        greeting: 'Namaste / Julley — Greet gently with palms together.',
        safetyTips: [
          {
            title: 'Prefer daylight mountain driving',
            detail: 'Aim to finish hill climbs before sunset when fog, curves, and low visibility increase.',
            priority: 'High',
          },
          {
            title: 'Acclimatize slowly at altitude',
            detail: 'Hydrate steadily, avoid heavy exertion on arrival day, and descend if dizziness persists.',
            priority: 'High',
          },
          {
            title: 'Check weather & road status',
            detail: 'Landslides or sudden showers can delay routes—share your ETA with a trusted contact.',
            priority: 'Essential',
          },
          {
            title: 'Keep extra warm layers accessible',
            detail: 'Evening temperatures drop rapidly once the sun clears the ridge, even in warmer months.',
            priority: 'Essential',
          },
        ],
        etiquetteTips: [
          {
            title: 'Pack out every wrapper',
            detail: 'Hill waste systems are fragile—carry reusable bags and bring plastic back to town bins.',
          },
          {
            title: 'Yield politely on narrow trails',
            detail: 'Give right of way to uphill hikers, porters, and local pack animals.',
          },
          {
            title: 'Ask before photographing locals',
            detail: 'Monks, elders, and village artisans appreciate a friendly smile and verbal permission.',
          },
          {
            title: 'Keep music low in quiet valleys',
            detail: 'Preserve the natural soundscape near monasteries, forests, and viewpoints.',
          },
        ],
        wellnessTips: [
          {
            title: 'Warm sunrise breathwork',
            detail: 'Practice 5 minutes of slow nasal breathing (box breathing) overlooking open sky.',
            timing: 'Morning',
          },
          {
            title: 'Herbal warmth & light meals',
            detail: 'Choose warm soups, ginger tea, and light carbs while your body adjusts to elevation.',
            timing: 'Afternoon',
          },
          {
            title: 'Screen-free dusk wind-down',
            detail: 'Watch twilight settle into the hills and journal three calm observations before sleep.',
            timing: 'Evening',
          },
        ],
        packingItems: [
          ...sharedPacking,
          'Warm fleece or lightweight down jacket',
          'Anti-slip trekking or walking shoes',
          'SPF 50 sunscreen, sunglasses & lip balm',
          'Light rain poncho or shell layer',
        ],
      };

    case 'spiritual':
      return {
        archetype,
        badgeLabel: 'Spiritual & Sacred Town Guide',
        vibeSummary: 'Serene rituals, riverbanks, and deeply rooted local traditions.',
        greeting: 'Namaste / Hari Om — Remove footwear before entering inner sanctums.',
        safetyTips: [
          {
            title: 'Mind steps and river currents',
            detail: 'Ghat stairs can be slick—hold chains or railings and keep a safe margin near flowing water.',
            priority: 'High',
          },
          {
            title: 'Protect belongings in dense gatherings',
            detail: 'Keep phones and wallets in a zipped front pouch during evening ceremonies and festivals.',
            priority: 'High',
          },
          {
            title: 'Use registered guides & verified cabs',
            detail: 'Confirm fares in advance and rely on official counters or vetted partners.',
            priority: 'Essential',
          },
          {
            title: 'Stay hydrated & pace temple visits',
            detail: 'Midday stone courtyards heat quickly—carry socks for hot floors and drink sealed water.',
            priority: 'Essential',
          },
        ],
        etiquetteTips: [
          {
            title: 'Dress modestly at sacred sites',
            detail: 'Cover shoulders and knees, and carry a light scarf or shawl for shrines and ashrams.',
          },
          {
            title: 'Respect prayer & silence zones',
            detail: 'Silence phones inside meditation halls and refrain from flash photography during rituals.',
          },
          {
            title: 'Honor vegetarian & alcohol-free norms',
            detail: 'Many pilgrimage towns prohibit alcohol and non-vegetarian food within town boundaries.',
          },
          {
            title: 'Remove footwear gracefully',
            detail: 'Use designated shoe racks and walk with quiet mindfulness inside temple courtyards.',
          },
        ],
        wellnessTips: [
          {
            title: 'Early dawn reflection walk',
            detail: 'Visit riverbanks or courtyards at sunrise before peak crowds for deep stillness.',
            timing: 'Dawn',
          },
          {
            title: 'Sattvic midday nourishment',
            detail: 'Simple, freshly cooked local vegetarian meals help sustain steady energy all day.',
            timing: 'Midday',
          },
          {
            title: 'Gratitude & sound meditation',
            detail: 'Close your eyes during evening bells or chants and notice every exhale soften.',
            timing: 'Evening',
          },
        ],
        packingItems: [
          ...sharedPacking,
          'Light scarf/shawl for covering shoulders',
          'Slip-on sandals for easy temple entry',
          'Cotton socks for warm courtyard stones',
          'Modest breathable cotton attire',
        ],
      };

    case 'coastal':
      return {
        archetype,
        badgeLabel: 'Coastal & Beach Guide',
        vibeSummary: 'Ocean rhythm, sunlit horizons, and relaxed restorative days.',
        greeting: 'Friendly wave & smile — Respect tides, reefs, and coastal villages.',
        safetyTips: [
          {
            title: 'Respect rip currents & warning flags',
            detail: 'Swim only in lifeguarded zones and avoid entering the water during strong surf alerts.',
            priority: 'High',
          },
          {
            title: 'Guard against strong UV & heat',
            detail: 'Reapply reef-safe sunscreen every 2 hours and seek shade between 12 PM and 3 PM.',
            priority: 'High',
          },
          {
            title: 'Secure electronics & valuables on shore',
            detail: 'Never leave bags unattended while swimming; use dry pouches near sea spray.',
            priority: 'Essential',
          },
          {
            title: 'Ride scooters with helmets & valid license',
            detail: 'Keep speed gentle on sandy bends and unlit coastal lanes after dark.',
            priority: 'Essential',
          },
        ],
        etiquetteTips: [
          {
            title: 'Wear cover-ups away from the sand',
            detail: 'Swap swimwear for casual clothes when walking through town markets or cafes.',
          },
          {
            title: 'Keep beaches plastic-free',
            detail: 'Avoid single-use bottles and never disturb shells, corals, or nesting wildlife.',
          },
          {
            title: 'Support local artisans & fisheries',
            detail: 'Tip kindly and bargain with respect rather than aggressively lowering fair prices.',
          },
          {
            title: 'Observe quiet hours near stays',
            detail: 'Keep beachfront speakers considerate around residential cottages after late evening.',
          },
        ],
        wellnessTips: [
          {
            title: 'Barefoot grounding shoreline walk',
            detail: 'Take 20 minutes along wet sand at sunrise to synchronize your breath with wave rhythm.',
            timing: 'Morning',
          },
          {
            title: 'Electrolyte & coconut water reset',
            detail: 'Replace salt and fluids steadily during sunny excursions before fatigue sets in.',
            timing: 'Afternoon',
          },
          {
            title: 'Sunset horizon gazing',
            detail: 'Unwind without your phone as light shifts across the water—let your eyes rest wide.',
            timing: 'Sunset',
          },
        ],
        packingItems: [
          ...sharedPacking,
          'Reef-safe SPF 50 sunscreen & aloe gel',
          'Polarized sunglasses & wide-brim hat',
          'Quick-dry towel & waterproof phone pouch',
          'Breathable cover-up & sandals',
        ],
      };

    case 'desert':
      return {
        archetype,
        badgeLabel: 'Heritage & Desert Guide',
        vibeSummary: 'Golden architecture, rich crafts, and star-filled night skies.',
        greeting: 'Khamma Ghani / Namaste — A warm traditional welcome goes a long way.',
        safetyTips: [
          {
            title: 'Beat the desert peak heat',
            detail: 'Explore forts and dunes early morning or late afternoon; rest indoors during peak sun.',
            priority: 'High',
          },
          {
            title: 'Hydrate proactively with minerals',
            detail: 'Dry air hides sweat loss—sip water with ORS/electrolytes even before feeling thirsty.',
            priority: 'High',
          },
          {
            title: 'Dress for sun-to-night temperature swings',
            detail: 'Arid regions feel hot by noon and surprisingly chilly after sunset.',
            priority: 'Essential',
          },
          {
            title: 'Use official guides inside monuments',
            detail: 'Confirm entry fees and transport rates upfront to avoid unnecessary confusion.',
            priority: 'Essential',
          },
        ],
        etiquetteTips: [
          {
            title: 'Preserve historic stone surfaces',
            detail: 'Do not lean, carve, or climb on delicate frescoes, carvings, or heritage balustrades.',
          },
          {
            title: 'Respect local family homes & workshops',
            detail: 'Many heritage lanes are living neighborhoods—keep voices polite and seek photo consent.',
          },
          {
            title: 'Choose ethical animal experiences',
            detail: 'Prioritize well-cared-for sanctuary visits and shaded rest hours for working animals.',
          },
          {
            title: 'Dress modestly in markets & shrines',
            detail: 'Light, loose full-length fabrics protect from sun while honoring local customs.',
          },
        ],
        wellnessTips: [
          {
            title: 'Golden-hour courtyard stillness',
            detail: 'Find a shaded terrace at dawn and absorb the cool silence before streets awaken.',
            timing: 'Morning',
          },
          {
            title: 'Cooling afternoon rest pause',
            detail: 'Schedule a slow lunch and brief nap or breathing reset during the hottest hours.',
            timing: 'Midday',
          },
          {
            title: 'Stargazing eye-relaxation',
            detail: 'Look up under clear desert skies and take 10 long exhales to release travel tension.',
            timing: 'Night',
          },
        ],
        packingItems: [
          ...sharedPacking,
          'Loose breathable linen/cotton clothing',
          'Wide hat, UV sunglasses & scarf for dust',
          'Electrolyte sachets & lip moisturizer',
          'Light jacket or shawl for cool evenings',
        ],
      };

    case 'nature':
      return {
        archetype,
        badgeLabel: 'Nature & Forest Retreat Guide',
        vibeSummary: 'Lush greenery, soothing rain sounds, and unhurried eco-living.',
        greeting: 'Walk softly — Keep paths undisturbed and voices gentle for wildlife.',
        safetyTips: [
          {
            title: 'Stay on marked trails & hire local trackers',
            detail: 'Forest paths can change quickly in mist or rain; let your stay host know your trail route.',
            priority: 'High',
          },
          {
            title: 'Prepare for insects & damp footing',
            detail: 'Use repellent on exposed skin and wear grippy shoes over mossy stones.',
            priority: 'Essential',
          },
          {
            title: 'Respect wildlife distance strictly',
            detail: 'Never feed wild animals, block crossings, or step outside vehicles in reserve zones.',
            priority: 'High',
          },
          {
            title: 'Check evening mist & travel timing',
            detail: 'Plan plantation or forest drives early so you return before thick fog settles.',
            priority: 'Essential',
          },
        ],
        etiquetteTips: [
          {
            title: 'Keep eco-reserves plastic & noise free',
            detail: 'Avoid loud Bluetooth speakers and bring reusable water containers everywhere.',
          },
          {
            title: 'Honor estate & homestay rhythms',
            detail: 'Local hosts value punctuality for home-cooked meals and early quiet hours.',
          },
          {
            title: 'Do not pick wild flora or souvenirs',
            detail: 'Leave wildflowers, ferns, and stones intact so habitats thrive naturally.',
          },
        ],
        wellnessTips: [
          {
            title: 'Forest-bathing sensory pause',
            detail: 'Pause for 10 minutes noticing five shades of green, three nature sounds, and crisp air.',
            timing: 'Morning',
          },
          {
            title: 'Warm spiced tea & reading break',
            detail: 'Unplug from notifications and savor unhurried conversation or quiet reading.',
            timing: 'Afternoon',
          },
          {
            title: 'Deep sleep soundscape',
            detail: 'Crack a window slightly (with net/screen) and let crickets or rain lull you to rest.',
            timing: 'Night',
          },
        ],
        packingItems: [
          ...sharedPacking,
          'Natural insect repellent & soothing balm',
          'Grippy waterproof walking shoes',
          'Umbrella or compact rain jacket',
          'Binoculars & lightweight daypack',
        ],
      };

    default:
      return {
        archetype: 'city',
        badgeLabel: 'Smart Traveler Guide',
        vibeSummary: 'Balanced sightseeing, smooth transit, and mindful urban exploration.',
        greeting: 'Namaste — A polite tone and patience make every journey smoother.',
        safetyTips: [
          {
            title: 'Use verified transit & share live trip links',
            detail: 'Confirm license plates and keep route sharing on when traveling solo or after dusk.',
            priority: 'High',
          },
          {
            title: 'Keep key documents backed up digitally',
            detail: 'Save ID copies securely on your phone and keep cash split across two pockets.',
            priority: 'Essential',
          },
          {
            title: 'Choose busy, well-lit evening areas',
            detail: 'Ask your host for recommended streets and dining districts for night walks.',
            priority: 'Essential',
          },
          {
            title: 'Stay mindful of street traffic & crossings',
            detail: 'Pause phones while crossing roads and confirm signals before stepping off curbs.',
            priority: 'High',
          },
        ],
        etiquetteTips: [
          {
            title: 'Respect local queues & quiet spaces',
            detail: 'Use earphones on transit and keep voices soft in cafés, museums, and parks.',
          },
          {
            title: 'Verify photography rules indoors',
            detail: 'Some galleries and heritage sites restrict flash or tripod use.',
          },
          {
            title: 'Support neighborhood makers',
            detail: 'Dining at local family-run spots enriches your trip and supports the community.',
          },
        ],
        wellnessTips: [
          {
            title: 'Pace your itinerary intentionally',
            detail: 'Limit major stops to 2–3 per day so exploration feels energizing, not rushed.',
            timing: 'All Day',
          },
          {
            title: 'Green-park midday reset',
            detail: 'Slip into a quiet garden or park for 15 minutes of deep breathing between sights.',
            timing: 'Midday',
          },
          {
            title: 'Gentle evening stretch',
            detail: 'Release walking fatigue with light calf, hip, and shoulder stretches before bed.',
            timing: 'Evening',
          },
        ],
        packingItems: [
          ...sharedPacking,
          'Comfortable cushioned walking shoes',
          'Universal charger & crossbody day bag',
          'Light scarf or overshirt for AC venues',
          'Pocket hand sanitizer & tissues',
        ],
      };
  }
}

const EMERGENCY_CONTACTS = [
  { label: 'National Emergency', number: '112' },
  { label: 'Police', number: '100' },
  { label: 'Ambulance', number: '108' },
  { label: 'Tourist Helpline', number: '1363' },
];

interface TouristUserGuideProps {
  destination: string;
  origin?: string;
}

export const TouristUserGuide: React.FC<TouristUserGuideProps> = ({
  destination,
  origin,
}) => {
  const [activeTab, setActiveTab] = useState<GuideTab>('safety');
  const [copiedGuide, setCopiedGuide] = useState(false);

  const profile = useMemo(() => buildGuideProfile(destination), [destination]);
  const storageKey = `mindease_packing_${profile.archetype}`;

  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setCheckedItems(saved ? JSON.parse(saved) : {});
    } catch {
      setCheckedItems({});
    }
  }, [storageKey]);

  const toggleItem = (item: string) => {
    setCheckedItems((prev) => {
      const next = { ...prev, [item]: !prev[item] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const packedCount = profile.packingItems.filter((item) => checkedItems[item]).length;
  const packPct = Math.round((packedCount / profile.packingItems.length) * 100);

  const handleCopyGuide = () => {
    const lines = [
      `MindTravel Tourist Guide: ${destination} (${profile.badgeLabel})`,
      origin ? `Route: ${origin} -> ${destination}` : '',
      '',
      'SAFETY TIPS:',
      ...profile.safetyTips.map((t) => `- ${t.title}: ${t.detail}`),
      '',
      'LOCAL ETIQUETTE:',
      ...profile.etiquetteTips.map((t) => `- ${t.title}: ${t.detail}`),
      '',
      'WELLNESS TIPS:',
      ...profile.wellnessTips.map((t) => `- [${t.timing}] ${t.title}: ${t.detail}`),
      '',
      'EMERGENCY (India): 112 (All), 100 (Police), 108 (Ambulance), 1363 (Tourist Helpline)',
    ].filter(Boolean);

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(lines.join('\n')).catch(() => {});
    }
    setCopiedGuide(true);
    window.setTimeout(() => setCopiedGuide(false), 2000);
  };

  const tabs: { id: GuideTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'safety', label: 'Safety', icon: ShieldAlert },
    { id: 'etiquette', label: 'Etiquette', icon: HeartHandshake },
    { id: 'wellness', label: 'Wellness', icon: Sparkles },
    { id: 'packing', label: 'Packing', icon: Backpack },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="bg-[#13192b] border border-emerald-500/25 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl shadow-emerald-950/15"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-[#042f2e] shadow-md shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h4 className="text-sm font-bold text-slate-100">Tourist User Guide</h4>
              <span className="text-[10px] font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 rounded-full">
                {profile.badgeLabel}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5 truncate">
              Tailored for <span className="text-slate-200 font-medium">{destination}</span> — {profile.vibeSummary}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyGuide}
          className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-semibold text-slate-200 flex items-center gap-1 shrink-0 transition-colors"
        >
          {copiedGuide ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3 text-cyan-300" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Greeting ribbon */}
      <div className="px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-purple-500/10 border border-white/10 text-[11px] text-slate-200 flex items-center gap-2">
        <Compass className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span>{profile.greeting}</span>
      </div>

      {/* Animated Tab Switcher */}
      <div className="grid grid-cols-4 gap-1.5 bg-[#0a0e1a] p-1 rounded-xl border border-white/5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative py-2 px-1 rounded-lg text-[11px] font-semibold flex flex-col sm:flex-row items-center justify-center gap-1 transition-colors z-10 ${
                isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="touristGuideActiveTab"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-gradient-to-r from-emerald-600/80 to-cyan-600/80 shadow-md -z-10"
                />
              )}
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Animated Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${profile.archetype}-${activeTab}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="space-y-3"
        >
          {activeTab === 'safety' && (
            <>
              <div className="space-y-2">
                {profile.safetyTips.map((tip, idx) => (
                  <motion.div
                    key={tip.title}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="p-3 rounded-xl bg-[#0a0e1a] border border-white/5 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-100">{tip.title}</p>
                      <span
                        className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 ${
                          tip.priority === 'High'
                            ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {tip.priority}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{tip.detail}</p>
                  </motion.div>
                ))}
              </div>

              {/* Emergency Contacts */}
              <div className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/20 space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                  <Phone className="w-3 h-3" />
                  <span>Emergency Helplines (India)</span>
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {EMERGENCY_CONTACTS.map((c) => (
                    <a
                      key={c.number}
                      href={`tel:${c.number}`}
                      className="flex items-center justify-between px-2.5 py-2 rounded-lg bg-[#0a0e1a] border border-white/10 hover:border-rose-400/40 text-xs transition-colors"
                    >
                      <span className="text-[11px] text-slate-300 truncate">{c.label}</span>
                      <span className="font-bold text-rose-300 ml-1">{c.number}</span>
                    </a>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'etiquette' && (
            <div className="space-y-2">
              {profile.etiquetteTips.map((tip, idx) => (
                <motion.div
                  key={tip.title}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="p-3 rounded-xl bg-[#0a0e1a] border border-white/5 flex items-start gap-2.5"
                >
                  <div className="w-5 h-5 rounded-full bg-cyan-500/15 text-cyan-300 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-slate-100">{tip.title}</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{tip.detail}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {activeTab === 'wellness' && (
            <div className="space-y-2">
              {profile.wellnessTips.map((tip, idx) => (
                <motion.div
                  key={tip.title}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  className="p-3.5 rounded-xl bg-gradient-to-r from-[#0a0e1a] to-emerald-950/20 border border-emerald-500/20 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-emerald-200 flex items-center gap-1.5">
                      <Sun className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{tip.title}</span>
                    </p>
                    <span className="text-[10px] font-medium text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded-full shrink-0">
                      {tip.timing}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300/90 leading-relaxed">{tip.detail}</p>
                </motion.div>
              ))}
            </div>
          )}

          {activeTab === 'packing' && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-300 font-medium">
                    Checklist Progress: {packedCount}/{profile.packingItems.length} packed
                  </span>
                  <span className="text-emerald-400 font-bold">{packPct}%</span>
                </div>
                <div className="h-2 bg-[#0a0e1a] rounded-full overflow-hidden border border-white/5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${packPct}%` }}
                    transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                    className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                {profile.packingItems.map((item) => {
                  const checked = Boolean(checkedItems[item]);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleItem(item)}
                      className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-center gap-2.5 transition-all ${
                        checked
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                          : 'bg-[#0a0e1a] border-white/5 text-slate-200 hover:border-white/15'
                      }`}
                    >
                      {checked ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                      <span className={checked ? 'line-through opacity-75' : ''}>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* General Guidance Note */}
      <div className="flex items-start gap-1.5 text-[10px] text-slate-500 pt-1 border-t border-white/5">
        <Info className="w-3 h-3 shrink-0 mt-0.5" />
        <span>
          General travel guidance tailored to destination type. Always verify current local advisories and weather conditions before departure.
        </span>
      </div>
    </motion.div>
  );
};
