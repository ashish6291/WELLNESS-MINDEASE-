export type ScreenType =
  | 'splash'
  | 'onboarding'
  | 'login'
  | 'signup'
  | 'home'
  | 'explore'
  | 'shop'
  | 'cart'
  | 'meditation'
  | 'exercise'
  | 'nature'
  | 'communication'
  | 'reels'
  | 'ai-coach'
  | 'journal'
  | 'profile'
  | 'mindconnect'
  | 'mindtravel';

export type MoodType = 'happy' | 'calm' | 'neutral' | 'sad' | 'anxious';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  streak_days: number;
  mind_garden_stage: 'Seed' | 'Sprout' | 'Grow' | 'Bloom' | 'Flourishing';
  plants_grown: number;
  total_focus_hours: number;
  created_at?: string;
}

export interface MoodLog {
  id: string;
  user_id?: string;
  mood: MoodType;
  note?: string;
  created_at: string;
}

export interface WellnessMetrics {
  meditation_mins: number;
  breathing_mins: number;
  focus_mins: number;
  sleep_hours: number;
  sleep_mins: number;
}

export interface WellnessSession {
  id: string;
  title: string;
  category: 'meditation' | 'breathing' | 'focus' | 'sleep' | 'nature';
  duration_mins: number;
  image_url: string;
  audio_url?: string;
  instructor?: string;
  description?: string;
  participants_count?: number;
  is_live?: boolean;
}

export interface ExerciseItem {
  id: string;
  title: string;
  category: 'Yoga' | 'Pilates' | 'Stretching' | 'Cardio';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration_mins: number;
  calories_burned: number;
  instructor: string;
  thumbnail_url: string;
  video_url?: string;
  is_live?: boolean;
  live_participants?: number;
}

export interface PlantGuide {
  id: string;
  title: string;
  subtitle: string;
  category: 'hydration' | 'sunlight' | 'soil' | 'guide';
  image_url: string;
  content: string;
}

export interface CommunicationExercise {
  id: string;
  title: string;
  subtitle: string;
  steps: string[];
  duration_mins: number;
  icon_name: string;
}

export interface ReelItem {
  id: string;
  username: string;
  user_avatar: string;
  video_url: string;
  poster_url: string;
  caption: string;
  audio_track: string;
  likes_count: number;
  comments_count: number;
  is_liked?: boolean;
  is_saved?: boolean;
}

export interface ProductItem {
  id: string;
  name: string;
  category: 'Books' | 'Organic' | 'Wellness' | 'Yoga Gear';
  price_inr: number;
  rating: number;
  image_url: string;
  description: string;
  in_stock: boolean;
}

export interface CartItem {
  product: ProductItem;
  quantity: number;
}

export interface JournalEntry {
  id: string;
  user_id?: string;
  mood: MoodType;
  title: string;
  content: string;
  tags: string[];
  created_at: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progress: number;
}

export interface AiChatMessage {
  id: string;
  conversation_id?: string;
  sender: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface HomeDashboardRPCResponse {
  profile: UserProfile;
  today_mood: MoodLog | null;
  metrics: WellnessMetrics;
  streak_days: number;
  garden_stage: string;
  recent_sessions: WellnessSession[];
  achievements: Achievement[];
}

export type CommunityCategory =
  | 'Mindfulness'
  | 'Meditation'
  | 'Fitness'
  | 'Study & Focus'
  | 'Mental Wellness'
  | 'Travel & Retreats';

export interface MindConnectCommunity {
  id: string;
  name: string;
  category: CommunityCategory;
  description: string;
  image_url: string;
  members_count: number;
  posts_count: number;
  is_joined?: boolean;
}

export interface MindConnectPost {
  id: string;
  community_id: string;
  community_name?: string;
  user_id: string;
  author_name: string;
  author_avatar?: string;
  title: string;
  content: string;
  tags?: string[];
  likes_count: number;
  comments_count: number;
  is_liked?: boolean;
  created_at: string;
}

export interface MindConnectComment {
  id: string;
  post_id: string;
  user_id: string;
  author_name: string;
  author_avatar?: string;
  content: string;
  created_at: string;
}

export interface MindConnectConversation {
  id: string;
  name: string;
  type: 'direct' | 'group' | 'trip';
  avatar_url?: string;
  last_message?: string;
  last_message_time?: string;
  unread_count: number;
  is_online?: boolean;
  trip_id?: string;
  members?: { id: string; name: string; avatar?: string; is_online?: boolean }[];
}

export interface MindConnectMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_name: string;
  sender_avatar?: string;
  content: string;
  reply_to_id?: string;
  reply_to_content?: string;
  reactions?: { emoji: string; count: number; user_reacted?: boolean }[];
  is_announcement?: boolean;
  created_at: string;
}

export type TripCategory =
  | 'Wellness Retreat'
  | 'Nature'
  | 'Adventure'
  | 'Peace & Meditation'
  | 'Weekend Trip'
  | 'Backpacking';

export interface MindTripItem {
  id: string;
  name: string;
  destination: string;
  start_date: string;
  end_date: string;
  budget_range: string;
  max_members: number;
  current_members_count: number;
  category: TripCategory;
  description: string;
  cover_image: string;
  creator_id: string;
  creator_name: string;
  creator_avatar?: string;
  user_status?: 'none' | 'requested' | 'joined' | 'creator';
  conversation_id?: string;
  members?: { id: string; name: string; avatar?: string; role: 'creator' | 'member' }[];
}

export interface TripItineraryItem {
  id: string;
  trip_id: string;
  day_number: number;
  time: string;
  activity: string;
  location?: string;
  notes?: string;
}

export interface TripPollOption {
  id: string;
  text: string;
  votes: number;
  user_voted?: boolean;
}

export interface TripPoll {
  id: string;
  trip_id: string;
  question: string;
  options: TripPollOption[];
  created_at: string;
}

export interface ReportItem {
  id: string;
  target_type: 'user' | 'post' | 'comment' | 'trip';
  target_id: string;
  reason: string;
  created_at: string;
}

export interface BlockedUser {
  id: string;
  user_id: string;
  user_name: string;
  avatar_url?: string;
  blocked_at: string;
}

export type TravelMode =
  | 'Car / Taxi'
  | 'Bus'
  | 'Train'
  | 'Shared Travel'
  | 'Rental'
  | 'Any'
  | 'Local Travel';

export type VehicleCategory =
  | 'Sedan'
  | 'SUV'
  | 'Hatchback'
  | 'MPV'
  | 'Tempo Traveller'
  | 'Bus'
  | 'Other';

export interface TravelPartner {
  id: string;
  company_name: string;
  logo_url: string;
  service_area: string;
  city: string;
  contact_phone: string;
  whatsapp: string;
  vehicle_types: VehicleCategory[];
  passenger_capacity: string;
  available_routes: string[];
  starting_price_inr: number;
  price_type: string;
  availability: 'Available' | 'Busy';
  rating: number;
  reviews_count: number;
  completed_trips: number;
  verification_status: 'Verified Partner' | 'Pending Verification';
  business_description: string;
  working_hours: string;
}

export interface PartnerQuoteRequest {
  id: string;
  partner_id: string;
  partner_name: string;
  from_location: string;
  to_destination: string;
  travel_date: string;
  return_date?: string;
  travelers_count: number;
  vehicle_preference: VehicleCategory | 'Any';
  budget_inr: number;
  special_notes?: string;
  status: 'Pending' | 'Responded' | 'Accepted' | 'Declined';
  provider_quote_inr?: number;
  provider_response_notes?: string;
  created_at: string;
}

export interface BudgetEstimateResult {
  destination_id: string;
  destination_name: string;
  estimated_cost_min: number;
  estimated_cost_max: number;
  feasibility_status: 'Comfortable' | 'Possible / Tight' | 'Over Budget';
  per_person_cost: number;
  distance_km: number;
  travel_time_hours: string;
  image_url: string;
  category: string;
  state_or_country: string;
  description: string;
}

export interface TravelDestinationDetail {
  id: string;
  name: string;
  state_or_country: string;
  hero_image: string;
  tagline: string;
  category: string;
  distance_from_hubs: string;
  estimated_time: string;
  attractions: string[];
  hotels: { name: string; rating: number; price_range: string; type: string }[];
  restaurants: { name: string; cuisine: string; specialty: string }[];
  local_transport: string[];
  recommended_duration: string;
  estimated_budget_range: string;
  popular_activities: string[];
  weather_summary: string;
  travel_tips: string[];
  safety_notes: string[];
  coords: { lat: number; lng: number };
}

export interface TravelBuddyProfile {
  id: string;
  name: string;
  avatar_url: string;
  destination: string;
  travel_dates: string;
  budget_range: string;
  interests: string[];
  travel_style: 'Backpacker' | 'Relaxed' | 'Adventure' | 'Nature' | 'Photography' | 'Budget' | 'Luxury' | 'Wellness';
  connection_status: 'none' | 'connected' | 'pending';
}

export interface TripExpenseItem {
  id: string;
  trip_id: string;
  title: string;
  category: 'Transport' | 'Accommodation' | 'Food' | 'Activities' | 'Other';
  amount_inr: number;
  paid_by_name: string;
  date: string;
  shares: { user_name: string; amount: number }[];
}


