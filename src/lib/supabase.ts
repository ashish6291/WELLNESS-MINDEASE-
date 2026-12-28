import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  UserProfile,
  MoodLog,
  WellnessMetrics,
  HomeDashboardRPCResponse,
  JournalEntry,
  ProductItem,
  CartItem,
  AiChatMessage,
  WellnessSession,
  Achievement,
} from '../types';
import { INITIAL_PRODUCTS, INITIAL_SESSIONS, INITIAL_ACHIEVEMENTS } from '../data/initialData';

const supabaseUrl = ((import.meta as any).env?.VITE_SUPABASE_URL as string) || '';
const supabaseAnonKey = ((import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string) || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseUrl !== 'https://your-supabase-project.supabase.co' &&
    supabaseAnonKey &&
    supabaseAnonKey !== 'your-supabase-anon-key'
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Local fallback state
let localProfile: UserProfile = {
  id: 'user-ashish-123',
  email: 'ashish.sharma@mindease.app',
  full_name: 'Ashish Sharma',
  avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
  streak_days: 7,
  mind_garden_stage: 'Flourishing',
  plants_grown: 12,
  total_focus_hours: 148,
};

let localMoodLogs: MoodLog[] = [
  {
    id: 'mood-today',
    user_id: localProfile.id,
    mood: 'calm',
    note: 'Feeling grounded after morning meditation',
    created_at: new Date().toISOString(),
  },
];

let localJournalEntries: JournalEntry[] = [
  {
    id: 'j-1',
    user_id: localProfile.id,
    mood: 'calm',
    title: 'Morning reflection in nature',
    content: 'Took 15 minutes to practice deep diaphragmatic breathing. Noticed my mind letting go of early workday anxiety.',
    tags: ['Mindfulness', 'Gratitude', 'Breathing'],
    created_at: new Date().toISOString(),
  },
];

let localCart: CartItem[] = [];
let localWishlist: string[] = ['prod-1'];
let localAchievements: Achievement[] = [...INITIAL_ACHIEVEMENTS];
let localAiMessages: AiChatMessage[] = [
  {
    id: 'msg-init',
    sender: 'assistant',
    content: 'Hello Ashish! I am Lumina, your MindEase AI Coach. How are you feeling right now?',
    created_at: new Date().toISOString(),
  },
];

// Helper to get current authenticated user ID
async function getCurrentUserId(): Promise<string | null> {
  if (!supabase) return null;
  try {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.user?.id || null;
  } catch {
    return null;
  }
}

// User Profile Operations
export async function fetchUserProfile(): Promise<UserProfile> {
  if (supabase) {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const user = session.user;
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        if (profile && !error) {
          localProfile = {
            id: profile.id || user.id,
            email: profile.email || user.email || localProfile.email,
            full_name: profile.full_name || user.user_metadata?.full_name || localProfile.full_name,
            avatar_url: profile.avatar_url || localProfile.avatar_url,
            streak_days: profile.streak_days ?? localProfile.streak_days,
            mind_garden_stage: (profile.mind_garden_stage as UserProfile['mind_garden_stage']) || localProfile.mind_garden_stage,
            plants_grown: profile.plants_grown ?? localProfile.plants_grown,
            total_focus_hours: profile.total_focus_hours ?? localProfile.total_focus_hours,
            created_at: profile.created_at || user.created_at,
          };
          return localProfile;
        } else {
          const newProfile: UserProfile = {
            id: user.id,
            email: user.email || '',
            full_name: user.user_metadata?.full_name || 'MindEase Member',
            avatar_url: localProfile.avatar_url,
            streak_days: 7,
            mind_garden_stage: 'Flourishing',
            plants_grown: 12,
            total_focus_hours: 148,
          };
          await supabase.from('profiles').upsert(newProfile);
          localProfile = { ...newProfile, id: user.id };
          return localProfile;
        }
      }
    } catch (e) {
      console.warn('Error fetching Supabase profile:', e);
    }
  }
  return localProfile;
}

export async function updateUserProfile(updates: Partial<UserProfile>): Promise<UserProfile> {
  localProfile = { ...localProfile, ...updates };
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        await supabase.from('profiles').update(updates).eq('id', userId);
      }
    } catch (e) {
      console.warn('Error updating Supabase profile:', e);
    }
  }
  return localProfile;
}

// Home Dashboard Fetch
export async function fetchHomeDashboard(): Promise<HomeDashboardRPCResponse> {
  if (supabase) {
    try {
      const { data, error } = await supabase.rpc('get_home_dashboard');
      if (!error && data) {
        return data as HomeDashboardRPCResponse;
      }
    } catch (e) {
      console.warn('Supabase RPC get_home_dashboard failed, falling back to database table queries:', e);
    }
  }

  const profile = await fetchUserProfile();
  const moodLogs = await fetchMoodLogs();
  const achievements = await fetchAchievements();

  return {
    profile,
    today_mood: moodLogs[0] || null,
    metrics: {
      meditation_mins: 12,
      breathing_mins: 5,
      focus_mins: 25,
      sleep_hours: 7,
      sleep_mins: 20,
    },
    streak_days: profile.streak_days,
    garden_stage: profile.mind_garden_stage,
    recent_sessions: INITIAL_SESSIONS,
    achievements,
  };
}

// Mood Entries Operations
export async function fetchMoodLogs(): Promise<MoodLog[]> {
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        const { data, error } = await supabase
          .from('mood_entries')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (data && !error && data.length > 0) {
          localMoodLogs = data.map((item) => ({
            id: item.id || String(item.created_at),
            user_id: item.user_id,
            mood: item.mood,
            note: item.note,
            created_at: item.created_at,
          }));
        }
      }
    } catch (e) {
      console.warn('Error fetching mood_entries from Supabase:', e);
    }
  }
  return localMoodLogs;
}

export async function logUserMood(mood: MoodLog['mood'], note?: string): Promise<MoodLog> {
  const userId = (await getCurrentUserId()) || localProfile.id;
  const newLog: MoodLog = {
    id: 'mood-' + Date.now(),
    user_id: userId,
    mood,
    note,
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    try {
      await supabase.from('mood_entries').insert({
        user_id: userId,
        mood,
        note,
        created_at: newLog.created_at,
      });
    } catch (e) {
      console.warn('Error saving mood_entries to Supabase:', e);
    }
  }

  localMoodLogs.unshift(newLog);
  return newLog;
}

// Journal Entry Operations
export async function fetchJournalEntries(): Promise<JournalEntry[]> {
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        const { data, error } = await supabase
          .from('journal_entries')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (data && !error && data.length > 0) {
          localJournalEntries = data.map((item) => ({
            id: String(item.id),
            user_id: item.user_id,
            mood: item.mood || 'calm',
            title: item.title,
            content: item.content,
            tags: item.tags || [],
            created_at: item.created_at,
          }));
        }
      }
    } catch (e) {
      console.warn('Error fetching journal_entries from Supabase:', e);
    }
  }
  return localJournalEntries;
}

export async function saveJournalEntry(entry: { title: string; content: string; mood: MoodLog['mood']; tags: string[] }): Promise<JournalEntry> {
  const userId = (await getCurrentUserId()) || localProfile.id;
  const newEntry: JournalEntry = {
    id: 'journal-' + Date.now(),
    user_id: userId,
    title: entry.title,
    content: entry.content,
    mood: entry.mood,
    tags: entry.tags,
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    try {
      await supabase.from('journal_entries').insert({
        user_id: userId,
        title: entry.title,
        content: entry.content,
        mood: entry.mood,
        tags: entry.tags,
        created_at: newEntry.created_at,
      });
    } catch (e) {
      console.warn('Error saving journal_entries to Supabase:', e);
    }
  }

  localJournalEntries.unshift(newEntry);
  return newEntry;
}

export function getLocalJournalEntries(): JournalEntry[] {
  return localJournalEntries;
}

// Sessions, Focus, and Sleep Operations
export async function logSessionCompletion(session: WellnessSession): Promise<void> {
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        const targetTable =
          session.category === 'breathing'
            ? 'breathing_sessions'
            : session.category === 'meditation'
            ? 'meditation_sessions'
            : 'wellness_activities';

        await supabase.from(targetTable).insert({
          user_id: userId,
          session_id: session.id,
          title: session.title,
          duration_mins: session.duration_mins,
          created_at: new Date().toISOString(),
        });
      }
    } catch (e) {
      console.warn('Error logging session completion:', e);
    }
  }
}

export async function logFocusSession(durationMins: number): Promise<void> {
  localProfile.total_focus_hours += Math.round(durationMins / 60);
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        await supabase.from('focus_sessions').insert({
          user_id: userId,
          duration_mins: durationMins,
          created_at: new Date().toISOString(),
        });
        await supabase.from('profiles').update({
          total_focus_hours: localProfile.total_focus_hours,
        }).eq('id', userId);
      }
    } catch (e) {
      console.warn('Error logging focus_sessions:', e);
    }
  }
}

export async function logSleepEntry(sleepHours: number, sleepMins: number): Promise<void> {
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        await supabase.from('sleep_entries').insert({
          user_id: userId,
          sleep_hours: sleepHours,
          sleep_mins: sleepMins,
          created_at: new Date().toISOString(),
        });
      }
    } catch (e) {
      console.warn('Error logging sleep_entries:', e);
    }
  }
}

// Achievements Operations
export async function fetchAchievements(): Promise<Achievement[]> {
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        const { data, error } = await supabase
          .from('user_achievements')
          .select('*')
          .eq('user_id', userId);

        if (data && data.length > 0 && !error) {
          const unlockedIds = new Set(data.map((d) => d.achievement_id));
          localAchievements = INITIAL_ACHIEVEMENTS.map((ach) => ({
            ...ach,
            unlocked: unlockedIds.has(ach.id) || ach.unlocked,
          }));
        }
      }
    } catch (e) {
      console.warn('Error fetching user_achievements:', e);
    }
  }
  return localAchievements;
}

// Wishlists Operations
export async function fetchWishlist(): Promise<string[]> {
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        const { data, error } = await supabase
          .from('wishlists')
          .select('product_id')
          .eq('user_id', userId);

        if (data && !error) {
          localWishlist = data.map((item) => item.product_id);
        }
      }
    } catch (e) {
      console.warn('Error fetching wishlists from Supabase:', e);
    }
  }
  return localWishlist;
}

export function getWishlist(): string[] {
  return localWishlist;
}

export async function toggleWishlist(productId: string): Promise<string[]> {
  const isWishlisted = localWishlist.includes(productId);
  if (isWishlisted) {
    localWishlist = localWishlist.filter((id) => id !== productId);
  } else {
    localWishlist.push(productId);
  }

  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        if (isWishlisted) {
          await supabase.from('wishlists').delete().eq('user_id', userId).eq('product_id', productId);
        } else {
          await supabase.from('wishlists').insert({ user_id: userId, product_id: productId });
        }
      }
    } catch (e) {
      console.warn('Error toggling wishlists in Supabase:', e);
    }
  }
  return [...localWishlist];
}

// Products Operations
export async function fetchProducts(): Promise<ProductItem[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('products').select('*');
      if (data && !error && data.length > 0) {
        return data.map((p) => ({
          id: String(p.id),
          name: p.name || p.title,
          category: p.category || 'Wellness',
          price_inr: p.price_inr || p.price || 1299,
          rating: p.rating || 4.8,
          image_url: p.image_url || p.image || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
          description: p.description || 'Sanctuary wellness product',
          in_stock: p.in_stock ?? true,
        }));
      }
    } catch (e) {
      console.warn('Error fetching products from Supabase:', e);
    }
  }
  return INITIAL_PRODUCTS;
}

// Cart & Orders Operations
export async function fetchCartItems(): Promise<CartItem[]> {
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        const { data, error } = await supabase
          .from('cart_items')
          .select('*')
          .eq('user_id', userId);

        if (data && !error && data.length > 0) {
          localCart = data.map((item) => {
            const product = INITIAL_PRODUCTS.find((p) => p.id === item.product_id) || {
              id: item.product_id,
              name: item.name || 'Sanctuary Item',
              category: 'Wellness',
              price_inr: item.price_inr || 1299,
              rating: 4.8,
              image_url: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
              description: 'Wellness product',
              in_stock: true,
            };
            return { product, quantity: item.quantity };
          });
        }
      }
    } catch (e) {
      console.warn('Error fetching cart_items from Supabase:', e);
    }
  }
  return localCart;
}

export function getCartItems(): CartItem[] {
  return localCart;
}

export async function addToCart(product: ProductItem): Promise<CartItem[]> {
  const existing = localCart.find((item) => item.product.id === product.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    localCart.push({ product, quantity: 1 });
  }

  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        const updatedQty = existing ? existing.quantity : 1;
        await supabase.from('cart_items').upsert({
          user_id: userId,
          product_id: product.id,
          quantity: updatedQty,
          name: product.name,
          price_inr: product.price_inr,
        });
      }
    } catch (e) {
      console.warn('Error updating cart_items in Supabase:', e);
    }
  }
  return [...localCart];
}

export async function updateCartQuantity(productId: string, delta: number): Promise<CartItem[]> {
  const item = localCart.find((i) => i.product.id === productId);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      localCart = localCart.filter((i) => i.product.id !== productId);
    }
  }

  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        if (!item || item.quantity <= 0) {
          await supabase.from('cart_items').delete().eq('user_id', userId).eq('product_id', productId);
        } else {
          await supabase.from('cart_items').update({ quantity: item.quantity }).eq('user_id', userId).eq('product_id', productId);
        }
      }
    } catch (e) {
      console.warn('Error updating cart_items in Supabase:', e);
    }
  }
  return [...localCart];
}

export async function clearCart(): Promise<CartItem[]> {
  localCart = [];
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        await supabase.from('cart_items').delete().eq('user_id', userId);
      }
    } catch (e) {
      console.warn('Error clearing cart_items in Supabase:', e);
    }
  }
  return [];
}

export async function placeOrder(items: CartItem[], totalINR: number): Promise<boolean> {
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        const { data: orderData } = await supabase.from('orders').insert({
          user_id: userId,
          total_price: totalINR,
          status: 'completed',
          created_at: new Date().toISOString(),
        }).select().maybeSingle();

        const orderId = orderData?.id || 'order-' + Date.now();
        if (items.length > 0) {
          const orderItems = items.map((i) => ({
            order_id: orderId,
            product_id: i.product.id,
            quantity: i.quantity,
            price: i.product.price_inr,
          }));
          await supabase.from('order_items').insert(orderItems);
        }
      }
    } catch (e) {
      console.warn('Error placing order in Supabase:', e);
    }
  }
  await clearCart();
  return true;
}

// AI Messages Operations
export async function fetchAiMessages(): Promise<AiChatMessage[]> {
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        const { data, error } = await supabase
          .from('ai_messages')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: true });

        if (data && !error && data.length > 0) {
          localAiMessages = data.map((msg) => ({
            id: String(msg.id),
            sender: msg.sender || msg.role || 'assistant',
            content: msg.content,
            created_at: msg.created_at,
          }));
        }
      }
    } catch (e) {
      console.warn('Error fetching ai_messages from Supabase:', e);
    }
  }
  return localAiMessages;
}

export function getAiMessages(): AiChatMessage[] {
  return localAiMessages;
}

export async function addAiMessage(sender: 'user' | 'assistant', content: string): Promise<AiChatMessage[]> {
  const userId = (await getCurrentUserId()) || localProfile.id;
  const msg: AiChatMessage = {
    id: 'msg-' + Date.now(),
    sender,
    content,
    created_at: new Date().toISOString(),
  };
  localAiMessages.push(msg);

  if (supabase) {
    try {
      await supabase.from('ai_messages').insert({
        user_id: userId,
        sender,
        content,
        created_at: msg.created_at,
      });
    } catch (e) {
      console.warn('Error inserting ai_messages in Supabase:', e);
    }
  }

  return [...localAiMessages];
}

import {
  INITIAL_COMMUNITIES,
  INITIAL_POSTS,
  INITIAL_COMMENTS,
  INITIAL_TRIPS,
  INITIAL_ITINERARIES,
  INITIAL_POLLS,
  INITIAL_CONVERSATIONS,
  INITIAL_MESSAGES,
} from '../data/initialMindConnectData';
import {
  MindConnectCommunity,
  MindConnectPost,
  MindConnectComment,
  MindConnectConversation,
  MindConnectMessage,
  MindTripItem,
  TripItineraryItem,
  TripPoll,
  ReportItem,
  BlockedUser,
} from '../types';

let localCommunities = [...INITIAL_COMMUNITIES];
let localPosts = [...INITIAL_POSTS];
let localComments = [...INITIAL_COMMENTS];
let localTrips = [...INITIAL_TRIPS];
let localItineraries = { ...INITIAL_ITINERARIES };
let localPolls = { ...INITIAL_POLLS };
let localConversations = [...INITIAL_CONVERSATIONS];
let localMessages = { ...INITIAL_MESSAGES };
let localReports: ReportItem[] = [];
let localBlockedUsers: BlockedUser[] = [];

// MindConnect: Communities
export async function fetchCommunities(): Promise<MindConnectCommunity[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('communities').select('*');
      if (data && !error && data.length > 0) {
        return data.map((c) => ({
          id: String(c.id),
          name: c.name || c.title,
          category: c.category || 'Mindfulness',
          description: c.description || '',
          image_url: c.image_url || c.cover_image || 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=800',
          members_count: c.members_count ?? 120,
          posts_count: c.posts_count ?? 15,
          is_joined: c.is_joined ?? true,
        }));
      }
    } catch (e) {
      console.warn('Error fetching communities from Supabase:', e);
    }
  }
  return localCommunities;
}

export async function toggleCommunityMembership(communityId: string): Promise<MindConnectCommunity[]> {
  const comm = localCommunities.find((c) => c.id === communityId);
  if (comm) {
    comm.is_joined = !comm.is_joined;
    comm.members_count += comm.is_joined ? 1 : -1;
  }
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        if (comm?.is_joined) {
          await supabase.from('community_members').insert({ community_id: communityId, user_id: userId });
        } else {
          await supabase.from('community_members').delete().eq('community_id', communityId).eq('user_id', userId);
        }
      }
    } catch (e) {
      console.warn('Error updating community membership:', e);
    }
  }
  return [...localCommunities];
}

// MindConnect: Posts
export async function fetchPosts(communityId?: string): Promise<MindConnectPost[]> {
  if (supabase) {
    try {
      let query = supabase.from('posts').select('*').order('created_at', { ascending: false });
      if (communityId) {
        query = query.eq('community_id', communityId);
      }
      const { data, error } = await query;
      if (data && !error && data.length > 0) {
        return data.map((p) => ({
          id: String(p.id),
          community_id: p.community_id,
          community_name: p.community_name || 'MindConnect Guild',
          user_id: p.user_id,
          author_name: p.author_name || p.username || 'MindEase Member',
          author_avatar: p.author_avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
          title: p.title,
          content: p.content,
          tags: p.tags || ['Wellness'],
          likes_count: p.likes_count ?? 5,
          comments_count: p.comments_count ?? 0,
          is_liked: p.is_liked ?? false,
          created_at: p.created_at || 'Just now',
        }));
      }
    } catch (e) {
      console.warn('Error fetching posts:', e);
    }
  }
  if (communityId) {
    return localPosts.filter((p) => p.community_id === communityId);
  }
  return localPosts;
}

export async function createPost(postData: {
  community_id: string;
  community_name?: string;
  title: string;
  content: string;
  tags?: string[];
}): Promise<MindConnectPost[]> {
  const userId = (await getCurrentUserId()) || localProfile.id;
  const newPost: MindConnectPost = {
    id: 'post-' + Date.now(),
    community_id: postData.community_id,
    community_name: postData.community_name || 'Wellness Community',
    user_id: userId,
    author_name: localProfile.full_name || 'Ashish Sharma',
    author_avatar: localProfile.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    title: postData.title,
    content: postData.content,
    tags: postData.tags || ['Wellness'],
    likes_count: 1,
    comments_count: 0,
    is_liked: true,
    created_at: 'Just now',
  };

  localPosts.unshift(newPost);

  // Update community posts_count
  const comm = localCommunities.find((c) => c.id === postData.community_id);
  if (comm) comm.posts_count += 1;

  if (supabase) {
    try {
      await supabase.from('posts').insert({
        community_id: postData.community_id,
        user_id: userId,
        author_name: newPost.author_name,
        author_avatar: newPost.author_avatar,
        title: postData.title,
        content: postData.content,
        tags: postData.tags,
        created_at: new Date().toISOString(),
      });
    } catch (e) {
      console.warn('Error inserting post:', e);
    }
  }

  return [...localPosts];
}

export async function togglePostLike(postId: string): Promise<MindConnectPost[]> {
  const post = localPosts.find((p) => p.id === postId);
  if (post) {
    post.is_liked = !post.is_liked;
    post.likes_count += post.is_liked ? 1 : -1;
  }
  return [...localPosts];
}

// MindConnect: Comments
export async function fetchComments(postId: string): Promise<MindConnectComment[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('post_comments').select('*').eq('post_id', postId);
      if (data && !error && data.length > 0) {
        return data.map((c) => ({
          id: String(c.id),
          post_id: c.post_id,
          user_id: c.user_id,
          author_name: c.author_name || 'MindEase Member',
          author_avatar: c.author_avatar || 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
          content: c.content,
          created_at: c.created_at || 'Just now',
        }));
      }
    } catch (e) {
      console.warn('Error fetching comments:', e);
    }
  }
  return localComments.filter((c) => c.post_id === postId);
}

export async function addComment(postId: string, content: string): Promise<MindConnectComment[]> {
  const userId = (await getCurrentUserId()) || localProfile.id;
  const newComment: MindConnectComment = {
    id: 'comment-' + Date.now(),
    post_id: postId,
    user_id: userId,
    author_name: localProfile.full_name || 'Ashish Sharma',
    author_avatar: localProfile.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    content,
    created_at: 'Just now',
  };

  localComments.push(newComment);

  const post = localPosts.find((p) => p.id === postId);
  if (post) post.comments_count += 1;

  if (supabase) {
    try {
      await supabase.from('post_comments').insert({
        post_id: postId,
        user_id: userId,
        author_name: newComment.author_name,
        author_avatar: newComment.author_avatar,
        content,
        created_at: new Date().toISOString(),
      });
    } catch (e) {
      console.warn('Error inserting comment:', e);
    }
  }

  return localComments.filter((c) => c.post_id === postId);
}

// MindConnect: Conversations & Direct Messaging
export async function fetchConversations(): Promise<MindConnectConversation[]> {
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        const { data, error } = await supabase.from('conversations').select('*');
        if (data && !error && data.length > 0) {
          return data.map((c) => ({
            id: String(c.id),
            name: c.name || 'Conversation',
            type: c.type || 'direct',
            avatar_url: c.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
            last_message: c.last_message || 'Active conversation',
            last_message_time: c.last_message_time || 'Recent',
            unread_count: c.unread_count ?? 0,
            is_online: c.is_online ?? true,
            trip_id: c.trip_id,
          }));
        }
      }
    } catch (e) {
      console.warn('Error fetching conversations:', e);
    }
  }
  return localConversations;
}

export async function fetchMessages(conversationId: string): Promise<MindConnectMessage[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (data && !error && data.length > 0) {
        return data.map((m) => ({
          id: String(m.id),
          conversation_id: m.conversation_id,
          sender_id: m.sender_id,
          sender_name: m.sender_name || 'Member',
          sender_avatar: m.sender_avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
          content: m.content,
          reply_to_id: m.reply_to_id,
          reply_to_content: m.reply_to_content,
          reactions: m.reactions || [],
          is_announcement: m.is_announcement || false,
          created_at: m.created_at || 'Just now',
        }));
      }
    } catch (e) {
      console.warn('Error fetching messages:', e);
    }
  }
  return localMessages[conversationId] || [];
}

export async function sendMessage(
  conversationId: string,
  content: string,
  replyTo?: { id: string; content: string }
): Promise<MindConnectMessage[]> {
  const userId = (await getCurrentUserId()) || localProfile.id;
  const newMsg: MindConnectMessage = {
    id: 'msg-' + Date.now(),
    conversation_id: conversationId,
    sender_id: userId,
    sender_name: localProfile.full_name || 'Ashish Sharma',
    sender_avatar: localProfile.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    content,
    reply_to_id: replyTo?.id,
    reply_to_content: replyTo?.content,
    created_at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };

  if (!localMessages[conversationId]) {
    localMessages[conversationId] = [];
  }
  localMessages[conversationId].push(newMsg);

  // Update conversation last_message
  const conv = localConversations.find((c) => c.id === conversationId);
  if (conv) {
    conv.last_message = `${newMsg.sender_name.split(' ')[0]}: ${content}`;
    conv.last_message_time = 'Just now';
    conv.unread_count = 0;
  }

  if (supabase) {
    try {
      await supabase.from('messages').insert({
        conversation_id: conversationId,
        sender_id: userId,
        sender_name: newMsg.sender_name,
        sender_avatar: newMsg.sender_avatar,
        content,
        reply_to_id: replyTo?.id,
        reply_to_content: replyTo?.content,
        created_at: new Date().toISOString(),
      });
    } catch (e) {
      console.warn('Error inserting message:', e);
    }
  }

  return [...localMessages[conversationId]];
}

export async function addReactionToMessage(
  conversationId: string,
  messageId: string,
  emoji: string
): Promise<MindConnectMessage[]> {
  const msgs = localMessages[conversationId];
  if (msgs) {
    const msg = msgs.find((m) => m.id === messageId);
    if (msg) {
      if (!msg.reactions) msg.reactions = [];
      const existing = msg.reactions.find((r) => r.emoji === emoji);
      if (existing) {
        existing.user_reacted = !existing.user_reacted;
        existing.count += existing.user_reacted ? 1 : -1;
      } else {
        msg.reactions.push({ emoji, count: 1, user_reacted: true });
      }
    }
  }
  return [...(localMessages[conversationId] || [])];
}

// MindTrip: Travel & Retreat Operations
export async function fetchTrips(searchQuery?: string, categoryFilter?: string): Promise<MindTripItem[]> {
  if (supabase) {
    try {
      let query = supabase.from('trips').select('*').order('created_at', { ascending: false });
      if (categoryFilter && categoryFilter !== 'All') {
        query = query.eq('category', categoryFilter);
      }
      const { data, error } = await query;
      if (data && !error && data.length > 0) {
        return data.map((t) => ({
          id: String(t.id),
          name: t.name,
          destination: t.destination,
          start_date: t.start_date,
          end_date: t.end_date,
          budget_range: t.budget_range || '₹8,000–₹12,000',
          max_members: t.max_members || 6,
          current_members_count: t.current_members_count || 3,
          category: t.category || 'Wellness Retreat',
          description: t.description || '',
          cover_image: t.cover_image || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&q=80&w=800',
          creator_id: t.creator_id,
          creator_name: t.creator_name || 'MindEase Organizer',
          creator_avatar: t.creator_avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=800',
          user_status: t.user_status || 'none',
          conversation_id: t.conversation_id || 'conv-trip-1',
        }));
      }
    } catch (e) {
      console.warn('Error fetching trips:', e);
    }
  }

  let result = [...localTrips];
  if (searchQuery && searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    result = result.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.destination.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    );
  }
  if (categoryFilter && categoryFilter !== 'All') {
    result = result.filter((t) => t.category === categoryFilter);
  }
  return result;
}

export async function createTrip(tripData: {
  name: string;
  destination: string;
  start_date: string;
  end_date: string;
  budget_range: string;
  max_members: number;
  category: MindTripItem['category'];
  description: string;
  cover_image: string;
}): Promise<MindTripItem[]> {
  const userId = (await getCurrentUserId()) || localProfile.id;
  const tripId = 'trip-' + Date.now();
  const convId = 'conv-' + tripId;

  const newTrip: MindTripItem = {
    id: tripId,
    name: tripData.name,
    destination: tripData.destination,
    start_date: tripData.start_date,
    end_date: tripData.end_date,
    budget_range: tripData.budget_range,
    max_members: tripData.max_members,
    current_members_count: 1,
    category: tripData.category,
    description: tripData.description,
    cover_image: tripData.cover_image || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&q=80&w=800',
    creator_id: userId,
    creator_name: localProfile.full_name || 'Ashish Sharma',
    creator_avatar: localProfile.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    user_status: 'creator',
    conversation_id: convId,
    members: [
      { id: userId, name: localProfile.full_name || 'Ashish Sharma', avatar: localProfile.avatar_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200', role: 'creator' },
    ],
  };

  localTrips.unshift(newTrip);

  // Create corresponding trip conversation
  const newConv: MindConnectConversation = {
    id: convId,
    name: `${tripData.name} Group`,
    type: 'trip',
    avatar_url: newTrip.cover_image,
    last_message: 'Group created for ' + tripData.name,
    last_message_time: 'Just now',
    unread_count: 0,
    trip_id: tripId,
  };
  localConversations.unshift(newConv);

  // Create default initial itinerary
  localItineraries[tripId] = [
    { id: 'itin-' + Date.now(), trip_id: tripId, day_number: 1, time: '10:00 AM', activity: 'Arrival & Welcome Refreshments', location: tripData.destination, notes: 'Gathering & intro circle' },
    { id: 'itin-' + (Date.now() + 1), trip_id: tripId, day_number: 1, time: '06:00 PM', activity: 'Evening Grounding Meditation', location: 'Retreat Sanctuary', notes: 'Setting shared journey goals' },
  ];

  if (supabase) {
    try {
      await supabase.from('trips').insert({
        id: tripId,
        name: tripData.name,
        destination: tripData.destination,
        start_date: tripData.start_date,
        end_date: tripData.end_date,
        budget_range: tripData.budget_range,
        max_members: tripData.max_members,
        current_members_count: 1,
        category: tripData.category,
        description: tripData.description,
        cover_image: newTrip.cover_image,
        creator_id: userId,
        creator_name: newTrip.creator_name,
        creator_avatar: newTrip.creator_avatar,
        conversation_id: convId,
        created_at: new Date().toISOString(),
      });
    } catch (e) {
      console.warn('Error inserting trip:', e);
    }
  }

  return [...localTrips];
}

export async function requestJoinTrip(tripId: string): Promise<MindTripItem[]> {
  const trip = localTrips.find((t) => t.id === tripId);
  if (trip) {
    trip.user_status = 'requested';
  }
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        await supabase.from('trip_join_requests').insert({ trip_id: tripId, user_id: userId });
      }
    } catch (e) {
      console.warn('Error requesting join trip:', e);
    }
  }
  return [...localTrips];
}

export async function cancelTripRequest(tripId: string): Promise<MindTripItem[]> {
  const trip = localTrips.find((t) => t.id === tripId);
  if (trip) {
    trip.user_status = 'none';
  }
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        await supabase.from('trip_join_requests').delete().eq('trip_id', tripId).eq('user_id', userId);
      }
    } catch (e) {
      console.warn('Error canceling trip request:', e);
    }
  }
  return [...localTrips];
}

export async function leaveTrip(tripId: string): Promise<MindTripItem[]> {
  const trip = localTrips.find((t) => t.id === tripId);
  if (trip) {
    trip.user_status = 'none';
    trip.current_members_count = Math.max(1, trip.current_members_count - 1);
  }
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        await supabase.from('trip_members').delete().eq('trip_id', tripId).eq('user_id', userId);
      }
    } catch (e) {
      console.warn('Error leaving trip:', e);
    }
  }
  return [...localTrips];
}

// MindTrip: Itinerary Operations
export async function fetchTripItinerary(tripId: string): Promise<TripItineraryItem[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('trip_itinerary').select('*').eq('trip_id', tripId).order('day_number', { ascending: true });
      if (data && !error && data.length > 0) {
        return data.map((i) => ({
          id: String(i.id),
          trip_id: i.trip_id,
          day_number: i.day_number,
          time: i.time,
          activity: i.activity,
          location: i.location,
          notes: i.notes,
        }));
      }
    } catch (e) {
      console.warn('Error fetching itinerary:', e);
    }
  }
  return localItineraries[tripId] || [];
}

export async function addTripItineraryItem(item: {
  trip_id: string;
  day_number: number;
  time: string;
  activity: string;
  location?: string;
  notes?: string;
}): Promise<TripItineraryItem[]> {
  const newItem: TripItineraryItem = {
    id: 'itin-' + Date.now(),
    trip_id: item.trip_id,
    day_number: item.day_number,
    time: item.time,
    activity: item.activity,
    location: item.location,
    notes: item.notes,
  };

  if (!localItineraries[item.trip_id]) {
    localItineraries[item.trip_id] = [];
  }
  localItineraries[item.trip_id].push(newItem);

  if (supabase) {
    try {
      await supabase.from('trip_itinerary').insert({
        trip_id: item.trip_id,
        day_number: item.day_number,
        time: item.time,
        activity: item.activity,
        location: item.location,
        notes: item.notes,
      });
    } catch (e) {
      console.warn('Error inserting itinerary item:', e);
    }
  }

  return [...localItineraries[item.trip_id]];
}

// MindTrip: Polls Operations
export async function fetchTripPolls(tripId: string): Promise<TripPoll[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('trip_polls').select('*').eq('trip_id', tripId);
      if (data && !error && data.length > 0) {
        return data;
      }
    } catch (e) {
      console.warn('Error fetching polls:', e);
    }
  }
  return localPolls[tripId] || [];
}

export async function voteTripPoll(tripId: string, pollId: string, optionId: string): Promise<TripPoll[]> {
  const polls = localPolls[tripId];
  if (polls) {
    const poll = polls.find((p) => p.id === pollId);
    if (poll) {
      poll.options.forEach((opt) => {
        if (opt.id === optionId) {
          if (!opt.user_voted) {
            opt.votes += 1;
            opt.user_voted = true;
          }
        } else if (opt.user_voted) {
          opt.votes = Math.max(0, opt.votes - 1);
          opt.user_voted = false;
        }
      });
    }
  }
  return [...(localPolls[tripId] || [])];
}

// Safety & Moderation Operations
export async function reportItem(
  targetType: 'user' | 'post' | 'comment' | 'trip',
  targetId: string,
  reason: string
): Promise<boolean> {
  const newReport: ReportItem = {
    id: 'rep-' + Date.now(),
    target_type: targetType,
    target_id: targetId,
    reason,
    created_at: new Date().toISOString(),
  };
  localReports.push(newReport);

  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      await supabase.from('reports').insert({
        user_id: userId,
        target_type: targetType,
        target_id: targetId,
        reason,
        created_at: newReport.created_at,
      });
    } catch (e) {
      console.warn('Error inserting report:', e);
    }
  }
  return true;
}

export async function blockUser(userIdToBlock: string, userName: string): Promise<BlockedUser[]> {
  const newBlock: BlockedUser = {
    id: 'block-' + Date.now(),
    user_id: userIdToBlock,
    user_name: userName,
    blocked_at: new Date().toISOString(),
  };
  localBlockedUsers.push(newBlock);

  if (supabase) {
    try {
      const currentUserId = await getCurrentUserId();
      await supabase.from('blocked_users').insert({
        user_id: currentUserId,
        blocked_user_id: userIdToBlock,
        blocked_at: newBlock.blocked_at,
      });
    } catch (e) {
      console.warn('Error inserting blocked user:', e);
    }
  }
  return [...localBlockedUsers];
}

export async function fetchBlockedUsers(): Promise<BlockedUser[]> {
  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        const { data } = await supabase.from('blocked_users').select('*').eq('user_id', userId);
        if (data && data.length > 0) {
          return data.map((b) => ({
            id: String(b.id),
            user_id: b.blocked_user_id || b.user_id,
            user_name: b.user_name || 'Blocked Member',
            blocked_at: b.blocked_at || 'Recently',
          }));
        }
      }
    } catch (e) {
      console.warn('Error fetching blocked users:', e);
    }
  }
  return localBlockedUsers;
}

// Mind Garden Operations
export async function waterMindGarden(): Promise<UserProfile> {
  localProfile.total_focus_hours += 1;
  localProfile.plants_grown += 1;

  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      if (userId) {
        await supabase.from('profiles').update({
          total_focus_hours: localProfile.total_focus_hours,
          plants_grown: localProfile.plants_grown,
        }).eq('id', userId);

        await supabase.from('mind_gardens').upsert({
          user_id: userId,
          plants_grown: localProfile.plants_grown,
          stage: localProfile.mind_garden_stage,
          updated_at: new Date().toISOString(),
        });
      }
    } catch (e) {
      console.warn('Error updating mind_gardens in Supabase:', e);
    }
  }
  return localProfile;
}

// MindTravel Operations & Helpers
import {
  INITIAL_TRAVEL_PARTNERS,
  INITIAL_DESTINATIONS,
  INITIAL_TRAVEL_BUDDIES,
  INITIAL_QUOTE_REQUESTS,
  INITIAL_TRIP_EXPENSES,
} from '../data/initialMindTravelData';
import {
  TravelPartner,
  TravelDestinationDetail,
  TravelBuddyProfile,
  PartnerQuoteRequest,
  TripExpenseItem,
  BudgetEstimateResult,
  VehicleCategory,
} from '../types';

let localPartners = [...INITIAL_TRAVEL_PARTNERS];
let localDestinations = [...INITIAL_DESTINATIONS];
let localBuddies = [...INITIAL_TRAVEL_BUDDIES];
let localQuoteRequests = [...INITIAL_QUOTE_REQUESTS];
let localTripExpenses = [...INITIAL_TRIP_EXPENSES];

export async function fetchTravelPartners(
  searchQuery?: string,
  vehicleFilter?: string,
  cityFilter?: string
): Promise<TravelPartner[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase.from('travel_partners').select('*');
      if (data && !error && data.length > 0) {
        localPartners = data;
      }
    } catch (e) {
      console.warn('Error fetching travel_partners from Supabase:', e);
    }
  }

  let result = [...localPartners];
  if (searchQuery && searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    result = result.filter(
      (p) =>
        p.company_name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.service_area.toLowerCase().includes(q) ||
        p.available_routes.some((r) => r.toLowerCase().includes(q))
    );
  }
  if (vehicleFilter && vehicleFilter !== 'All') {
    result = result.filter((p) => p.vehicle_types.includes(vehicleFilter as VehicleCategory));
  }
  if (cityFilter && cityFilter !== 'All') {
    result = result.filter((p) => p.city.toLowerCase().includes(cityFilter.toLowerCase()));
  }

  return result;
}

export async function fetchDestinations(
  searchQuery?: string,
  categoryFilter?: string
): Promise<TravelDestinationDetail[]> {
  let result = [...localDestinations];
  if (searchQuery && searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    result = result.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.state_or_country.toLowerCase().includes(q) ||
        d.tagline.toLowerCase().includes(q) ||
        d.attractions.some((a) => a.toLowerCase().includes(q))
    );
  }
  if (categoryFilter && categoryFilter !== 'All') {
    result = result.filter((d) => d.category.toLowerCase().includes(categoryFilter.toLowerCase()));
  }
  return result;
}

export async function fetchTravelBuddies(searchQuery?: string): Promise<TravelBuddyProfile[]> {
  let result = [...localBuddies];
  if (searchQuery && searchQuery.trim()) {
    const q = searchQuery.toLowerCase().trim();
    result = result.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.destination.toLowerCase().includes(q) ||
        b.interests.some((i) => i.toLowerCase().includes(q))
    );
  }
  return result;
}

export async function toggleBuddyConnect(buddyId: string): Promise<TravelBuddyProfile[]> {
  const buddy = localBuddies.find((b) => b.id === buddyId);
  if (buddy) {
    if (buddy.connection_status === 'none') {
      buddy.connection_status = 'pending';
    } else if (buddy.connection_status === 'pending') {
      buddy.connection_status = 'connected';
    } else {
      buddy.connection_status = 'none';
    }
  }
  return [...localBuddies];
}

export async function submitQuoteRequest(
  requestData: Omit<PartnerQuoteRequest, 'id' | 'status' | 'created_at'>
): Promise<PartnerQuoteRequest> {
  const newReq: PartnerQuoteRequest = {
    ...requestData,
    id: 'quote-' + Date.now(),
    status: 'Pending',
    created_at: new Date().toISOString(),
  };

  localQuoteRequests.unshift(newReq);

  if (supabase) {
    try {
      const userId = await getCurrentUserId();
      await supabase.from('partner_quote_requests').insert({
        user_id: userId,
        partner_id: newReq.partner_id,
        partner_name: newReq.partner_name,
        from_location: newReq.from_location,
        to_destination: newReq.to_destination,
        travel_date: newReq.travel_date,
        return_date: newReq.return_date,
        travelers_count: newReq.travelers_count,
        vehicle_preference: newReq.vehicle_preference,
        budget_inr: newReq.budget_inr,
        special_notes: newReq.special_notes,
        status: newReq.status,
        created_at: newReq.created_at,
      });
    } catch (e) {
      console.warn('Error saving partner_quote_requests in Supabase:', e);
    }
  }

  return newReq;
}

export async function fetchQuoteRequests(): Promise<PartnerQuoteRequest[]> {
  return localQuoteRequests;
}

export async function fetchTripExpenses(tripId: string): Promise<TripExpenseItem[]> {
  return localTripExpenses.filter((e) => e.trip_id === tripId);
}

export async function addTripExpense(expense: Partial<TripExpenseItem>): Promise<TripExpenseItem[]> {
  const newExp: TripExpenseItem = {
    id: 'exp-' + Date.now(),
    trip_id: expense.trip_id || 'trip-1',
    title: expense.title || 'General Expense',
    category: expense.category || 'Other',
    amount_inr: expense.amount_inr || 0,
    paid_by_name: expense.paid_by_name || 'Ashish Sharma',
    date: 'Just now',
    shares: expense.shares || [],
  };

  localTripExpenses.unshift(newExp);
  return localTripExpenses.filter((e) => e.trip_id === newExp.trip_id);
}

export function calculateBudgetExploration(
  budgetINR: number,
  travelersCount: number = 1,
  durationDays: number = 3
): BudgetEstimateResult[] {
  const perPersonTotalBudget = budgetINR / Math.max(1, travelersCount);

  return localDestinations.map((dest) => {
    // Rough estimate logic based on destination distance and category
    let minCost = 3500;
    let maxCost = 9000;

    if (dest.name === 'Rishikesh') {
      minCost = 4500 * durationDays * 0.4;
      maxCost = 8500 * durationDays * 0.5;
    } else if (dest.name === 'Munnar') {
      minCost = 5500 * durationDays * 0.45;
      maxCost = 11000 * durationDays * 0.55;
    } else if (dest.name === 'Manali & Solang Valley') {
      minCost = 6500 * durationDays * 0.5;
      maxCost = 13500 * durationDays * 0.6;
    } else if (dest.name === 'Wayanad') {
      minCost = 5000 * durationDays * 0.45;
      maxCost = 10000 * durationDays * 0.55;
    } else {
      minCost = 6000 * durationDays * 0.5;
      maxCost = 12000 * durationDays * 0.55;
    }

    const perPersonCost = Math.round((minCost + maxCost) / 2);

    let feasibility_status: BudgetEstimateResult['feasibility_status'] = 'Comfortable';
    if (perPersonTotalBudget < minCost) {
      feasibility_status = 'Over Budget';
    } else if (perPersonTotalBudget < maxCost) {
      feasibility_status = 'Possible / Tight';
    }

    return {
      destination_id: dest.id,
      destination_name: dest.name,
      estimated_cost_min: Math.round(minCost),
      estimated_cost_max: Math.round(maxCost),
      feasibility_status,
      per_person_cost: perPersonCost,
      distance_km: dest.name.includes('Manali') ? 530 : dest.name.includes('Rishikesh') ? 240 : dest.name.includes('Munnar') ? 125 : dest.name.includes('Wayanad') ? 275 : 180,
      travel_time_hours: dest.estimated_time,
      image_url: dest.hero_image,
      category: dest.category,
      state_or_country: dest.state_or_country,
      description: dest.tagline,
    };
  });
}

export function analyzeFareQuote(
  distanceKm: number,
  vehicleType: string,
  quotedPriceINR: number
) {
  let ratePerKmMin = 12;
  let ratePerKmMax = 16;

  if (vehicleType === 'SUV') {
    ratePerKmMin = 16;
    ratePerKmMax = 22;
  } else if (vehicleType === 'Tempo Traveller') {
    ratePerKmMin = 22;
    ratePerKmMax = 30;
  } else if (vehicleType === 'Bus') {
    ratePerKmMin = 35;
    ratePerKmMax = 55;
  }

  const baseFuelTollMin = Math.round(distanceKm * ratePerKmMin);
  const baseFuelTollMax = Math.round(distanceKm * ratePerKmMax);

  let value_indicator: 'good' | 'typical' | 'higher' | 'significantly_higher' = 'typical';
  let indicator_label = 'Fair Market Price';
  let explanation = 'This quote is aligned with regional driver and fuel benchmarks.';

  if (quotedPriceINR <= baseFuelTollMin * 1.05) {
    value_indicator = 'good';
    indicator_label = 'Great Value Quote';
    explanation = 'This quote is very competitive and below average market rates for this route.';
  } else if (quotedPriceINR <= baseFuelTollMax * 1.1) {
    value_indicator = 'typical';
    indicator_label = 'Standard Market Rate';
    explanation = 'This is a normal competitive price range including tolls and driver allowance.';
  } else if (quotedPriceINR <= baseFuelTollMax * 1.35) {
    value_indicator = 'higher';
    indicator_label = 'Slightly Above Average';
    explanation = 'This quote is around 15-25% above average. Consider negotiating or requesting quotes from verified MindTravel partners.';
  } else {
    value_indicator = 'significantly_higher';
    indicator_label = 'High / Surge Pricing';
    explanation = 'This price is significantly above normal rates. We recommend comparing with local transport providers in the marketplace.';
  }

  return {
    route_distance_km: distanceKm,
    vehicle_type: vehicleType,
    quoted_price: quotedPriceINR,
    estimated_range_min: baseFuelTollMin,
    estimated_range_max: baseFuelTollMax,
    value_indicator,
    indicator_label,
    explanation,
  };
}


