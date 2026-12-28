import React, { useState, useEffect } from 'react';
import {
  Users,
  MessageSquare,
  Plane,
  Plus,
  Search,
  Heart,
  MessageCircle,
  Send,
  MapPin,
  Calendar,
  DollarSign,
  UserCheck,
  UserPlus,
  ShieldAlert,
  Flag,
  X,
  ChevronRight,
  Sparkles,
  Clock,
  Filter,
  CheckCircle2,
  Smile,
  CornerUpLeft,
  MoreVertical,
  Radio,
  Vote,
  FileText,
  AlertTriangle,
  LogOut,
  UserX,
} from 'lucide-react';
import {
  CommunityCategory,
  MindConnectCommunity,
  MindConnectPost,
  MindConnectComment,
  MindConnectConversation,
  MindConnectMessage,
  MindTripItem,
  TripCategory,
  TripItineraryItem,
  TripPoll,
  BlockedUser,
  ScreenType,
} from '../types';
import {
  fetchCommunities,
  toggleCommunityMembership,
  fetchPosts,
  createPost,
  togglePostLike,
  fetchComments,
  addComment,
  fetchConversations,
  fetchMessages,
  sendMessage,
  addReactionToMessage,
  fetchTrips,
  createTrip,
  requestJoinTrip,
  cancelTripRequest,
  leaveTrip,
  fetchTripItinerary,
  addTripItineraryItem,
  fetchTripPolls,
  voteTripPoll,
  reportItem,
  blockUser,
  fetchBlockedUsers,
} from '../lib/supabase';

interface MindConnectViewProps {
  onNavigate?: (screen: ScreenType) => void;
  initialTab?: 'community' | 'chats' | 'trips' | 'safety';
}

export const MindConnectView: React.FC<MindConnectViewProps> = ({
  onNavigate,
  initialTab = 'community',
}) => {
  const [activeTab, setActiveTab] = useState<'community' | 'chats' | 'trips' | 'safety'>(initialTab);

  // Community State
  const [communities, setCommunities] = useState<MindConnectCommunity[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<CommunityCategory | 'All'>('All');
  const [posts, setPosts] = useState<MindConnectPost[]>([]);
  const [searchPostQuery, setSearchPostQuery] = useState('');
  const [selectedCommunity, setSelectedCommunity] = useState<MindConnectCommunity | null>(null);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostTag, setNewPostTag] = useState('');
  const [newPostCommId, setNewPostCommId] = useState('');
  
  // Post Comments Modal
  const [activeCommentPost, setActiveCommentPost] = useState<MindConnectPost | null>(null);
  const [comments, setComments] = useState<MindConnectComment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');

  // Chat State
  const [conversations, setConversations] = useState<MindConnectConversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<MindConnectConversation | null>(null);
  const [chatMessages, setChatMessages] = useState<MindConnectMessage[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [replyingToMessage, setReplyingToMessage] = useState<MindConnectMessage | null>(null);
  const [emojiPickerMsgId, setEmojiPickerMsgId] = useState<string | null>(null);

  // MindTrip State
  const [trips, setTrips] = useState<MindTripItem[]>([]);
  const [tripSearchQuery, setTripSearchQuery] = useState('');
  const [tripCategoryFilter, setTripCategoryFilter] = useState<TripCategory | 'All'>('All');
  const [tripTab, setTripTab] = useState<'recommended' | 'nearby' | 'upcoming' | 'mytrips'>('recommended');
  const [selectedTrip, setSelectedTrip] = useState<MindTripItem | null>(null);
  const [tripItinerary, setTripItinerary] = useState<TripItineraryItem[]>([]);
  const [tripPolls, setTripPolls] = useState<TripPoll[]>([]);
  
  // Trip Creation Modal
  const [isCreateTripOpen, setIsCreateTripOpen] = useState(false);
  const [newTripName, setNewTripName] = useState('');
  const [newTripDestination, setNewTripDestination] = useState('');
  const [newTripStartDate, setNewTripStartDate] = useState('');
  const [newTripEndDate, setNewTripEndDate] = useState('');
  const [newTripBudget, setNewTripBudget] = useState('₹8,000–₹12,000');
  const [newTripMaxMembers, setNewTripMaxMembers] = useState(6);
  const [newTripCategory, setNewTripCategory] = useState<TripCategory>('Wellness Retreat');
  const [newTripDesc, setNewTripDesc] = useState('');
  const [newTripCover, setNewTripCover] = useState('https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&q=80&w=800');

  // New Itinerary Modal
  const [isAddItineraryOpen, setIsAddItineraryOpen] = useState(false);
  const [newItinDay, setNewItinDay] = useState(1);
  const [newItinTime, setNewItinTime] = useState('10:00 AM');
  const [newItinActivity, setNewItinActivity] = useState('');
  const [newItinLocation, setNewItinLocation] = useState('');
  const [newItinNotes, setNewItinNotes] = useState('');

  // Safety & Reporting Modal
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportTarget, setReportTarget] = useState<{ type: 'user' | 'post' | 'comment' | 'trip'; id: string; name: string } | null>(null);
  const [reportReason, setReportReason] = useState('Inappropriate behavior or spam');
  const [blockedUsersList, setBlockedUsersList] = useState<BlockedUser[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  // Initial Data Fetching
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [commsData, postsData, convsData, tripsData, blockedData] = await Promise.all([
          fetchCommunities(),
          fetchPosts(),
          fetchConversations(),
          fetchTrips(),
          fetchBlockedUsers(),
        ]);
        setCommunities(commsData);
        setPosts(postsData);
        setConversations(convsData);
        setTrips(tripsData);
        setBlockedUsersList(blockedData);
        if (commsData.length > 0) setNewPostCommId(commsData[0].id);
      } catch (err) {
        console.warn('Error loading MindConnect data:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Community Handlers
  const handleToggleJoinCommunity = async (commId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = await toggleCommunityMembership(commId);
    setCommunities(updated);
    const comm = updated.find((c) => c.id === commId);
    showToast(comm?.is_joined ? `Joined ${comm.name}` : `Left ${comm?.name}`);
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim()) return;
    const tags = newPostTag ? newPostTag.split(',').map((t) => t.trim()) : ['Wellness'];
    const comm = communities.find((c) => c.id === newPostCommId);
    const updatedPosts = await createPost({
      community_id: newPostCommId || (communities[0]?.id ?? 'comm-1'),
      community_name: comm?.name || 'MindConnect Guild',
      title: newPostTitle,
      content: newPostContent,
      tags,
    });
    setPosts(updatedPosts);
    setIsCreatePostOpen(false);
    setNewPostTitle('');
    setNewPostContent('');
    setNewPostTag('');
    showToast('Post published to community!');
  };

  const handleTogglePostLike = async (postId: string) => {
    const updated = await togglePostLike(postId);
    setPosts(updated);
  };

  const handleOpenComments = async (post: MindConnectPost) => {
    setActiveCommentPost(post);
    const postComments = await fetchComments(post.id);
    setComments(postComments);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommentPost || !newCommentText.trim()) return;
    const updatedComments = await addComment(activeCommentPost.id, newCommentText);
    setComments(updatedComments);
    setNewCommentText('');
    setPosts((prev) =>
      prev.map((p) => (p.id === activeCommentPost.id ? { ...p, comments_count: p.comments_count + 1 } : p))
    );
  };

  // Chat Handlers
  const handleSelectConversation = async (conv: MindConnectConversation) => {
    setActiveConversation(conv);
    const msgs = await fetchMessages(conv.id);
    setChatMessages(msgs);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConversation || !messageInput.trim()) return;
    const updated = await sendMessage(
      activeConversation.id,
      messageInput,
      replyingToMessage ? { id: replyingToMessage.id, content: replyingToMessage.content } : undefined
    );
    setChatMessages(updated);
    setMessageInput('');
    setReplyingToMessage(null);

    // Refresh conversation list preview
    const convs = await fetchConversations();
    setConversations(convs);
  };

  const handleAddReaction = async (msgId: string, emoji: string) => {
    if (!activeConversation) return;
    const updated = await addReactionToMessage(activeConversation.id, msgId, emoji);
    setChatMessages(updated);
    setEmojiPickerMsgId(null);
  };

  // MindTrip Handlers
  const handleSearchTrips = async () => {
    const result = await fetchTrips(tripSearchQuery, tripCategoryFilter);
    setTrips(result);
  };

  const handleCreateTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTripName.trim() || !newTripDestination.trim()) return;
    const updatedTrips = await createTrip({
      name: newTripName,
      destination: newTripDestination,
      start_date: newTripStartDate || '15 Sep 2026',
      end_date: newTripEndDate || '18 Sep 2026',
      budget_range: newTripBudget,
      max_members: Number(newTripMaxMembers),
      category: newTripCategory,
      description: newTripDesc,
      cover_image: newTripCover,
    });
    setTrips(updatedTrips);
    setIsCreateTripOpen(false);
    setNewTripName('');
    setNewTripDestination('');
    setNewTripDesc('');
    showToast('New MindTrip successfully published!');
  };

  const handleOpenTripDetails = async (trip: MindTripItem) => {
    setSelectedTrip(trip);
    const [itin, pollsData] = await Promise.all([
      fetchTripItinerary(trip.id),
      fetchTripPolls(trip.id),
    ]);
    setTripItinerary(itin);
    setTripPolls(pollsData);
  };

  const handleRequestJoinTrip = async (tripId: string) => {
    const updated = await requestJoinTrip(tripId);
    setTrips(updated);
    if (selectedTrip && selectedTrip.id === tripId) {
      setSelectedTrip({ ...selectedTrip, user_status: 'requested' });
    }
    showToast('Join request submitted to trip creator!');
  };

  const handleCancelTripRequest = async (tripId: string) => {
    const updated = await cancelTripRequest(tripId);
    setTrips(updated);
    if (selectedTrip && selectedTrip.id === tripId) {
      setSelectedTrip({ ...selectedTrip, user_status: 'none' });
    }
    showToast('Join request cancelled');
  };

  const handleLeaveTrip = async (tripId: string) => {
    const updated = await leaveTrip(tripId);
    setTrips(updated);
    if (selectedTrip && selectedTrip.id === tripId) {
      setSelectedTrip({ ...selectedTrip, user_status: 'none' });
    }
    showToast('Left MindTrip');
  };

  const handleOpenTripChat = async (trip: MindTripItem) => {
    let conv = conversations.find((c) => c.trip_id === trip.id || c.name.includes(trip.name));
    if (!conv) {
      conv = {
        id: 'conv-' + trip.id,
        name: `${trip.name} Group`,
        type: 'trip',
        avatar_url: trip.cover_image,
        last_message: `Trip group chat for ${trip.name}`,
        unread_count: 0,
        trip_id: trip.id,
      };
      setConversations([conv, ...conversations]);
    }
    setSelectedTrip(null);
    setActiveTab('chats');
    handleSelectConversation(conv);
  };

  const handleAddItineraryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrip || !newItinActivity.trim()) return;
    const updated = await addTripItineraryItem({
      trip_id: selectedTrip.id,
      day_number: Number(newItinDay),
      time: newItinTime,
      activity: newItinActivity,
      location: newItinLocation,
      notes: newItinNotes,
    });
    setTripItinerary(updated);
    setIsAddItineraryOpen(false);
    setNewItinActivity('');
    setNewItinLocation('');
    setNewItinNotes('');
    showToast('Itinerary activity added');
  };

  const handleVotePoll = async (pollId: string, optionId: string) => {
    if (!selectedTrip) return;
    const updated = await voteTripPoll(selectedTrip.id, pollId, optionId);
    setTripPolls(updated);
  };

  // Safety & Moderation Handlers
  const handleOpenReportModal = (
    type: 'user' | 'post' | 'comment' | 'trip',
    id: string,
    name: string
  ) => {
    setReportTarget({ type, id, name });
    setReportModalOpen(true);
  };

  const handleSubmitReport = async () => {
    if (!reportTarget) return;
    await reportItem(reportTarget.type, reportTarget.id, reportReason);
    setReportModalOpen(false);
    setReportTarget(null);
    showToast('Thank you. Report received by MindEase moderation team.');
  };

  const handleBlockUserAction = async (userId: string, userName: string) => {
    const updated = await blockUser(userId, userName);
    setBlockedUsersList(updated);
    showToast(`Blocked user ${userName}`);
  };

  // Community categories filter list
  const communityCategories: (CommunityCategory | 'All')[] = [
    'All',
    'Mindfulness',
    'Meditation',
    'Fitness',
    'Study & Focus',
    'Mental Wellness',
    'Travel & Retreats',
  ];

  // Trip categories filter list
  const tripCategories: (TripCategory | 'All')[] = [
    'All',
    'Wellness Retreat',
    'Nature',
    'Adventure',
    'Peace & Meditation',
    'Weekend Trip',
    'Backpacking',
  ];

  // Filtered Posts
  const filteredPosts = posts.filter((p) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      communities.find((c) => c.id === p.community_id)?.category === selectedCategory;
    const matchesQuery =
      !searchPostQuery ||
      p.title.toLowerCase().includes(searchPostQuery.toLowerCase()) ||
      p.content.toLowerCase().includes(searchPostQuery.toLowerCase()) ||
      p.author_name.toLowerCase().includes(searchPostQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="pb-24 pt-2 px-4 max-w-md mx-auto min-h-screen text-slate-100 font-sans">
      {/* Toast Notification Alert */}
      {toastMessage && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-slate-950 font-semibold px-4 py-2 rounded-full shadow-xl flex items-center gap-2 text-xs border border-emerald-300 animate-bounce">
          <Sparkles className="w-4 h-4 text-slate-950" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main MindConnect Navigation Header Bar */}
      <div className="bg-[#151924] p-2 rounded-2xl border border-white/10 mb-4 shadow-xl">
        <div className="flex items-center justify-between mb-2 px-2 pt-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-[#4edea3]">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-1.5">
                MindConnect
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-[#4edea3] border border-emerald-500/30">
                  Exclusive
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">Social sanctuary & group retreat planner</p>
            </div>
          </div>
        </div>

        {/* 4 Primary MindConnect Sub-Tabs */}
        <div className="grid grid-cols-4 gap-1 bg-[#0f131d] p-1 rounded-xl border border-white/5">
          <button
            onClick={() => setActiveTab('community')}
            className={`flex flex-col items-center justify-center py-2 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'community'
                ? 'bg-[#1c2230] text-[#4edea3] shadow-md border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4 mb-0.5" />
            <span>Guilds</span>
          </button>

          <button
            onClick={() => setActiveTab('chats')}
            className={`flex flex-col items-center justify-center py-2 rounded-lg text-xs font-medium relative transition-all ${
              activeTab === 'chats'
                ? 'bg-[#1c2230] text-[#4edea3] shadow-md border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-4 h-4 mb-0.5" />
            <span>Chat</span>
            {conversations.some((c) => c.unread_count > 0) && (
              <span className="absolute top-1 right-3 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('trips')}
            className={`flex flex-col items-center justify-center py-2 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'trips'
                ? 'bg-[#1c2230] text-[#4edea3] shadow-md border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Plane className="w-4 h-4 mb-0.5" />
            <span>MindTrip</span>
          </button>

          <button
            onClick={() => setActiveTab('safety')}
            className={`flex flex-col items-center justify-center py-2 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'safety'
                ? 'bg-[#1c2230] text-[#4edea3] shadow-md border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-4 h-4 mb-0.5" />
            <span>Safety</span>
          </button>
        </div>
      </div>

      {/* Loading Skeleton State */}
      {isLoading && (
        <div className="space-y-4 py-8 text-center text-slate-400">
          <div className="w-10 h-10 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs">Connecting to MindConnect Sanctuary...</p>
        </div>
      )}

      {!isLoading && (
        <>
          {/* ==================== TAB 1: COMMUNITY & POSTS ==================== */}
          {activeTab === 'community' && (
            <div className="space-y-5">
              {/* Category Pills Slider */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Community Categories
                  </h3>
                  <button
                    onClick={() => setIsCreatePostOpen(true)}
                    className="flex items-center gap-1 text-xs font-semibold text-[#4edea3] hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" /> New Post
                  </button>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                  {communityCategories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                        selectedCategory === cat
                          ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                          : 'bg-[#151924] text-slate-300 border border-white/5 hover:border-white/20'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Discover Communities Section */}
              <div>
                <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Featured Guilds ({communities.length})
                </h3>
                <div className="grid grid-cols-1 gap-3">
                  {communities
                    .filter(
                      (c) => selectedCategory === 'All' || c.category === selectedCategory
                    )
                    .slice(0, 3)
                    .map((comm) => (
                      <div
                        key={comm.id}
                        onClick={() => setSelectedCommunity(comm)}
                        className="bg-[#151924] p-3 rounded-2xl border border-white/5 hover:border-emerald-500/30 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                      >
                        <img
                          src={comm.image_url}
                          alt={comm.name}
                          className="w-14 h-14 rounded-xl object-cover ring-1 ring-white/10 group-hover:scale-105 transition-transform"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-[#4edea3] border border-emerald-500/20">
                              {comm.category}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {comm.members_count} members
                            </span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-100 truncate">
                            {comm.name}
                          </h4>
                          <p className="text-[11px] text-slate-400 line-clamp-1">
                            {comm.description}
                          </p>
                        </div>
                        <button
                          onClick={(e) => handleToggleJoinCommunity(comm.id, e)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                            comm.is_joined
                              ? 'bg-emerald-500/10 text-[#4edea3] border border-emerald-500/30'
                              : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                          }`}
                        >
                          {comm.is_joined ? (
                            <>
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Joined</span>
                            </>
                          ) : (
                            <>
                              <UserPlus className="w-3.5 h-3.5" />
                              <span>Join</span>
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                </div>
              </div>

              {/* Discussions & Search Bar */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Recent Discussions
                  </h3>
                  <span className="text-[11px] text-slate-400">{filteredPosts.length} posts</span>
                </div>

                <div className="relative mb-3">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search discussions, topics, members..."
                    value={searchPostQuery}
                    onChange={(e) => setSearchPostQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#151924] border border-white/10 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#4edea3]"
                  />
                </div>

                {/* Posts Feed */}
                {filteredPosts.length === 0 ? (
                  <div className="bg-[#151924] p-6 rounded-2xl text-center border border-white/5 space-y-2">
                    <MessageSquare className="w-8 h-8 text-slate-500 mx-auto" />
                    <p className="text-xs font-medium text-slate-300">No discussions found</p>
                    <p className="text-[11px] text-slate-400">
                      Be the first to share your thoughts or start a wellness discussion!
                    </p>
                    <button
                      onClick={() => setIsCreatePostOpen(true)}
                      className="mt-2 px-4 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs"
                    >
                      Create Post
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredPosts.map((post) => (
                      <div
                        key={post.id}
                        className="bg-[#151924] p-4 rounded-2xl border border-white/5 space-y-2.5 hover:border-white/10 transition-all"
                      >
                        {/* Author & Guild Header */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={
                                post.author_avatar ||
                                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'
                              }
                              alt={post.author_name}
                              className="w-8 h-8 rounded-full object-cover ring-1 ring-white/10"
                            />
                            <div>
                              <h5 className="text-xs font-bold text-slate-200">
                                {post.author_name}
                              </h5>
                              <p className="text-[10px] text-slate-400">
                                in <span className="text-[#4edea3]">{post.community_name}</span> • {post.created_at}
                              </p>
                            </div>
                          </div>

                          <button
                            onClick={() =>
                              handleOpenReportModal('post', post.id, `Post by ${post.author_name}`)
                            }
                            className="text-slate-500 hover:text-rose-400 p-1"
                            title="Report Post"
                          >
                            <Flag className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Title & Body */}
                        <div>
                          <h4 className="text-xs font-bold text-slate-100 mb-1 leading-snug">
                            {post.title}
                          </h4>
                          <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                            {post.content}
                          </p>
                        </div>

                        {/* Tags */}
                        {post.tags && post.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {post.tags.map((tag) => (
                              <span
                                key={tag}
                                className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 text-slate-400"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Actions (Like & Comments) */}
                        <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs text-slate-400">
                          <button
                            onClick={() => handleTogglePostLike(post.id)}
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors ${
                              post.is_liked
                                ? 'text-rose-400 bg-rose-500/10 font-bold'
                                : 'hover:bg-white/5 hover:text-slate-200'
                            }`}
                          >
                            <Heart
                              className={`w-4 h-4 ${post.is_liked ? 'fill-rose-400 text-rose-400' : ''}`}
                            />
                            <span>{post.likes_count}</span>
                          </button>

                          <button
                            onClick={() => handleOpenComments(post)}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-white/5 hover:text-slate-200 transition-colors"
                          >
                            <MessageCircle className="w-4 h-4 text-emerald-400" />
                            <span>{post.comments_count} Replies</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== TAB 2: CHATS & DIRECT MESSAGING ==================== */}
          {activeTab === 'chats' && (
            <div>
              {!activeConversation ? (
                /* Conversations List */
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Recent Conversations
                    </h3>
                    <span className="text-[11px] text-[#4edea3]">
                      {conversations.length} Active
                    </span>
                  </div>

                  <div className="space-y-2">
                    {conversations.map((conv) => (
                      <div
                        key={conv.id}
                        onClick={() => handleSelectConversation(conv)}
                        className="bg-[#151924] p-3 rounded-2xl border border-white/5 hover:border-emerald-500/30 transition-all flex items-center justify-between gap-3 cursor-pointer group"
                      >
                        <div className="relative">
                          <img
                            src={
                              conv.avatar_url ||
                              'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'
                            }
                            alt={conv.name}
                            className="w-12 h-12 rounded-full object-cover ring-1 ring-white/10"
                          />
                          {conv.is_online && (
                            <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-[#151924]" />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-0.5">
                            <h4 className="text-xs font-bold text-slate-100 truncate flex items-center gap-1.5">
                              {conv.name}
                              {conv.type === 'trip' && (
                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-[#4edea3]">
                                  Trip
                                </span>
                              )}
                            </h4>
                            <span className="text-[10px] text-slate-500">
                              {conv.last_message_time || 'Just now'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 truncate">
                            {conv.last_message || 'No messages yet'}
                          </p>
                        </div>

                        {conv.unread_count > 0 && (
                          <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-bold text-[10px] flex items-center justify-center shadow-md">
                            {conv.unread_count}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* Active Conversation Window */
                <div className="bg-[#151924] rounded-2xl border border-white/10 flex flex-col h-[70vh] overflow-hidden">
                  {/* Chat Top Header */}
                  <div className="p-3 bg-[#111520] border-b border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <button
                        onClick={() => setActiveConversation(null)}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/5"
                      >
                        <CornerUpLeft className="w-4 h-4" />
                      </button>
                      <img
                        src={
                          activeConversation.avatar_url ||
                          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'
                        }
                        alt={activeConversation.name}
                        className="w-9 h-9 rounded-full object-cover ring-1 ring-white/10"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                          {activeConversation.name}
                        </h4>
                        <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          Online • Direct Chat
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        handleOpenReportModal('user', activeConversation.id, activeConversation.name)
                      }
                      className="text-slate-500 hover:text-rose-400 p-1"
                      title="Report / Block"
                    >
                      <Flag className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Message Thread Body */}
                  <div className="flex-1 p-3 overflow-y-auto space-y-3 bg-[#0f131d]/60">
                    {chatMessages.length === 0 ? (
                      <div className="text-center py-12 text-slate-500 space-y-1">
                        <MessageSquare className="w-8 h-8 mx-auto opacity-50" />
                        <p className="text-xs font-medium">No messages yet</p>
                        <p className="text-[10px]">Send a message to start conversing!</p>
                      </div>
                    ) : (
                      chatMessages.map((msg) => {
                        const isMine = msg.sender_name === 'Ashish Sharma' || msg.sender_id === 'usr-ashish';
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isMine ? 'items-end' : 'items-start'} space-y-1`}
                          >
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 px-1">
                              <span>{msg.sender_name}</span>
                              <span>•</span>
                              <span>{msg.created_at}</span>
                            </div>

                            {/* Quoted Reply Preview */}
                            {msg.reply_to_content && (
                              <div className="max-w-[80%] p-1.5 rounded-lg bg-white/5 border-l-2 border-emerald-400 text-[10px] text-slate-300 mb-0.5">
                                <p className="italic line-clamp-1">{msg.reply_to_content}</p>
                              </div>
                            )}

                            {/* Announcement Highlight Banner */}
                            {msg.is_announcement ? (
                              <div className="w-full p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 font-medium text-center shadow-lg">
                                📢 {msg.content}
                              </div>
                            ) : (
                              <div
                                className={`max-w-[80%] p-2.5 rounded-2xl text-xs relative group ${
                                  isMine
                                    ? 'bg-emerald-500 text-slate-950 font-medium rounded-tr-none'
                                    : 'bg-[#1a202c] text-slate-100 border border-white/10 rounded-tl-none'
                                }`}
                              >
                                <p>{msg.content}</p>

                                {/* Emoji Reaction Row */}
                                {msg.reactions && msg.reactions.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1.5 pt-1 border-t border-black/10">
                                    {msg.reactions.map((r, i) => (
                                      <span
                                        key={i}
                                        onClick={() => handleAddReaction(msg.id, r.emoji)}
                                        className={`text-[10px] px-1.5 py-0.5 rounded-full cursor-pointer transition-all ${
                                          r.user_reacted
                                            ? 'bg-black/20 text-white font-bold'
                                            : 'bg-black/10 text-slate-300'
                                        }`}
                                      >
                                        {r.emoji} {r.count}
                                      </span>
                                    ))}
                                  </div>
                                )}

                                {/* Action Toolbar Popover */}
                                <div className="absolute right-0 -top-6 hidden group-hover:flex items-center gap-1 bg-[#111520] border border-white/10 p-1 rounded-lg shadow-xl text-[10px]">
                                  <button
                                    onClick={() => setReplyingToMessage(msg)}
                                    className="p-1 hover:text-emerald-400 text-slate-300"
                                    title="Reply"
                                  >
                                    <CornerUpLeft className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() =>
                                      setEmojiPickerMsgId(emojiPickerMsgId === msg.id ? null : msg.id)
                                    }
                                    className="p-1 hover:text-amber-400 text-slate-300"
                                    title="React"
                                  >
                                    <Smile className="w-3 h-3" />
                                  </button>
                                </div>

                                {/* Emoji Selector Quick Menu */}
                                {emojiPickerMsgId === msg.id && (
                                  <div className="absolute -top-10 left-0 bg-[#111520] border border-emerald-500/30 p-1.5 rounded-xl shadow-2xl flex gap-2 z-20">
                                    {['❤️', '🙏', '🧘', '✨', '👍'].map((emoji) => (
                                      <button
                                        key={emoji}
                                        onClick={() => handleAddReaction(msg.id, emoji)}
                                        className="hover:scale-125 transition-transform text-sm"
                                      >
                                        {emoji}
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Replying Banner */}
                  {replyingToMessage && (
                    <div className="px-3 py-1.5 bg-[#151924] border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
                      <span className="truncate">
                        Replying to <span className="font-bold">{replyingToMessage.sender_name}</span>: &quot;{replyingToMessage.content}&quot;
                      </span>
                      <button
                        onClick={() => setReplyingToMessage(null)}
                        className="text-slate-400 hover:text-slate-100"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Chat Input Bar */}
                  <form
                    onSubmit={handleSendMessage}
                    className="p-2.5 bg-[#111520] border-t border-white/10 flex items-center gap-2"
                  >
                    <input
                      type="text"
                      placeholder="Type your message..."
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl bg-[#1c2230] border border-white/10 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#4edea3]"
                    />
                    <button
                      type="submit"
                      disabled={!messageInput.trim()}
                      className="p-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold disabled:opacity-50 hover:bg-emerald-400 transition-all"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 3: MINDTRIP (RETREATS & PLANNER) ==================== */}
          {activeTab === 'trips' && (
            <div className="space-y-4">
              {/* Trip Header Banner & Create Button */}
              <div className="bg-gradient-to-r from-emerald-900/30 via-[#151924] to-[#151924] p-4 rounded-2xl border border-emerald-500/20 shadow-xl flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                    <Plane className="w-4 h-4 text-[#4edea3]" />
                    MindTrip Retreats
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Group eco-travel & wellness journeys
                  </p>
                </div>

                <button
                  onClick={() => setIsCreateTripOpen(true)}
                  className="px-3 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-1 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-all"
                >
                  <Plus className="w-3.5 h-3.5" /> Create Trip
                </button>
              </div>

              {/* Trip Discovery Filters & Search */}
              <div className="space-y-2">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Destination, e.g. Manali, Rishikesh..."
                      value={tripSearchQuery}
                      onChange={(e) => setTripSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSearchTrips()}
                      className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#151924] border border-white/10 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#4edea3]"
                    />
                  </div>
                  <button
                    onClick={handleSearchTrips}
                    className="px-3 py-1.5 rounded-xl bg-[#1c2230] border border-white/10 text-xs text-slate-300 hover:text-emerald-400"
                  >
                    Filter
                  </button>
                </div>

                {/* Categories Slider */}
                <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  {tripCategories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setTripCategoryFilter(cat);
                        fetchTrips(tripSearchQuery, cat).then((res) => setTrips(res));
                      }}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-all ${
                        tripCategoryFilter === cat
                          ? 'bg-[#4edea3] text-slate-950 font-bold'
                          : 'bg-[#151924] text-slate-400 border border-white/5'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* MindTrip Cards Grid */}
              <div className="space-y-3">
                {trips.length === 0 ? (
                  <div className="bg-[#151924] p-8 rounded-2xl text-center border border-white/5 space-y-2">
                    <Plane className="w-8 h-8 text-slate-500 mx-auto" />
                    <p className="text-xs font-bold text-slate-200">No MindTrips found</p>
                    <p className="text-[11px] text-slate-400">
                      Try searching another destination or create a new group retreat!
                    </p>
                  </div>
                ) : (
                  trips.map((trip) => (
                    <div
                      key={trip.id}
                      onClick={() => handleOpenTripDetails(trip)}
                      className="bg-[#151924] rounded-2xl border border-white/10 overflow-hidden hover:border-emerald-500/40 transition-all cursor-pointer group shadow-xl"
                    >
                      {/* Cover Image & Badges */}
                      <div className="relative h-36 w-full overflow-hidden">
                        <img
                          src={trip.cover_image}
                          alt={trip.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#151924] via-transparent to-black/30" />

                        <div className="absolute top-2 left-2 flex gap-1.5">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 shadow-md">
                            {trip.category}
                          </span>
                        </div>

                        <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-semibold text-slate-200 border border-white/10">
                          {trip.current_members_count}/{trip.max_members} members
                        </div>

                        <div className="absolute bottom-2 left-3 right-3 flex items-end justify-between">
                          <div>
                            <h4 className="text-sm font-bold text-white drop-shadow-md">
                              {trip.name}
                            </h4>
                            <p className="text-[11px] text-emerald-300 flex items-center gap-1 drop-shadow-sm">
                              <MapPin className="w-3 h-3" /> {trip.destination}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Card Info Body */}
                      <div className="p-3 space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-slate-300 bg-[#0f131d] p-2 rounded-xl border border-white/5">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                            {trip.start_date} – {trip.end_date}
                          </span>
                          <span className="flex items-center gap-1 font-bold text-[#4edea3]">
                            <DollarSign className="w-3.5 h-3.5" />
                            {trip.budget_range}
                          </span>
                        </div>

                        <p className="text-xs text-slate-400 line-clamp-2">
                          {trip.description}
                        </p>

                        <div className="flex items-center justify-between pt-1 border-t border-white/5 text-[11px]">
                          <div className="flex items-center gap-2">
                            <img
                              src={
                                trip.creator_avatar ||
                                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'
                              }
                              alt={trip.creator_name}
                              className="w-5 h-5 rounded-full object-cover"
                            />
                            <span className="text-slate-400">by {trip.creator_name}</span>
                          </div>

                          <span className="text-[#4edea3] font-semibold flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                            View Trip <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ==================== TAB 4: SAFETY & USER MODERATION ==================== */}
          {activeTab === 'safety' && (
            <div className="space-y-4">
              <div className="bg-[#151924] p-4 rounded-2xl border border-white/10 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400">
                  <ShieldAlert className="w-5 h-5" />
                  <h3 className="text-sm font-bold text-slate-100">MindEase Safety Standards</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  MindConnect is built as a serene, supportive sanctuary. We enforce strict zero-tolerance policies against harassment, disrespectful speech, or unsafe behavior.
                </p>
              </div>

              {/* Blocked Users Section */}
              <div className="bg-[#151924] p-4 rounded-2xl border border-white/10 space-y-3">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center justify-between">
                  <span>Blocked Members</span>
                  <span className="text-slate-400">{blockedUsersList.length}</span>
                </h4>

                {blockedUsersList.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No blocked members on your list.</p>
                ) : (
                  <div className="space-y-2">
                    {blockedUsersList.map((usr) => (
                      <div
                        key={usr.id}
                        className="flex items-center justify-between p-2 rounded-xl bg-[#0f131d] border border-white/5 text-xs"
                      >
                        <span className="font-semibold text-slate-300">{usr.user_name}</span>
                        <span className="text-[10px] text-slate-500">Blocked</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* ==================== MODAL 1: CREATE POST ==================== */}
      {isCreatePostOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#151924] w-full max-w-md p-5 rounded-2xl border border-white/10 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-400" /> Create Discussion
              </h3>
              <button
                onClick={() => setIsCreatePostOpen(false)}
                className="text-slate-400 hover:text-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Select Guild Community</label>
                <select
                  value={newPostCommId}
                  onChange={(e) => setNewPostCommId(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0f131d] border border-white/10 text-xs text-slate-100 focus:outline-none focus:border-[#4edea3]"
                >
                  {communities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Title</label>
                <input
                  type="text"
                  placeholder="e.g., Morning sound bowl meditation routine"
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0f131d] border border-white/10 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#4edea3]"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Content</label>
                <textarea
                  placeholder="Share your thoughts, tips, or questions..."
                  rows={4}
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0f131d] border border-white/10 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#4edea3]"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  placeholder="Meditation, Mindfulness, Peace"
                  value={newPostTag}
                  onChange={(e) => setNewPostTag(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0f131d] border border-white/10 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#4edea3]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreatePostOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 text-xs hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400"
                >
                  Publish Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL 2: COMMENTS SHEET ==================== */}
      {activeCommentPost && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#151924] w-full max-w-md h-[80vh] p-4 rounded-2xl border border-white/10 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
              <h3 className="text-xs font-bold text-slate-100 line-clamp-1">
                Replies to &quot;{activeCommentPost.title}&quot;
              </h3>
              <button
                onClick={() => setActiveCommentPost(null)}
                className="text-slate-400 hover:text-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {comments.length === 0 ? (
                <p className="text-center text-xs text-slate-500 py-8">
                  No replies yet. Be the first to join this conversation!
                </p>
              ) : (
                comments.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-[#0f131d] border border-white/5 space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-200">{c.author_name}</span>
                      <span className="text-slate-500">{c.created_at}</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{c.content}</p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddComment}
              className="pt-3 border-t border-white/10 flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Write a reply..."
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                className="flex-1 p-2 rounded-xl bg-[#0f131d] border border-white/10 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#4edea3]"
              />
              <button
                type="submit"
                disabled={!newCommentText.trim()}
                className="p-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL 3: CREATE TRIP ==================== */}
      {isCreateTripOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#151924] w-full max-w-md max-h-[90vh] overflow-y-auto p-5 rounded-2xl border border-white/10 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Plane className="w-4 h-4 text-emerald-400" /> Plan a MindTrip Retreat
              </h3>
              <button
                onClick={() => setIsCreateTripOpen(false)}
                className="text-slate-400 hover:text-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTrip} className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Trip Name</label>
                <input
                  type="text"
                  placeholder="e.g. Manali Pine Forest Retreat"
                  value={newTripName}
                  onChange={(e) => setNewTripName(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0f131d] border border-white/10 text-xs text-slate-100 focus:outline-none focus:border-[#4edea3]"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Destination</label>
                <input
                  type="text"
                  placeholder="e.g. Manali, Himachal Pradesh"
                  value={newTripDestination}
                  onChange={(e) => setNewTripDestination(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0f131d] border border-white/10 text-xs text-slate-100 focus:outline-none focus:border-[#4edea3]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Start Date</label>
                  <input
                    type="text"
                    placeholder="15 Sep 2026"
                    value={newTripStartDate}
                    onChange={(e) => setNewTripStartDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#0f131d] border border-white/10 text-xs text-slate-100 focus:outline-none focus:border-[#4edea3]"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">End Date</label>
                  <input
                    type="text"
                    placeholder="18 Sep 2026"
                    value={newTripEndDate}
                    onChange={(e) => setNewTripEndDate(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#0f131d] border border-white/10 text-xs text-slate-100 focus:outline-none focus:border-[#4edea3]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Approx Budget</label>
                  <input
                    type="text"
                    placeholder="₹8,000–₹12,000"
                    value={newTripBudget}
                    onChange={(e) => setNewTripBudget(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-[#0f131d] border border-white/10 text-xs text-slate-100 focus:outline-none focus:border-[#4edea3]"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 block mb-1">Max Members</label>
                  <input
                    type="number"
                    value={newTripMaxMembers}
                    onChange={(e) => setNewTripMaxMembers(Number(e.target.value))}
                    min={2}
                    max={20}
                    className="w-full p-2.5 rounded-xl bg-[#0f131d] border border-white/10 text-xs text-slate-100 focus:outline-none focus:border-[#4edea3]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Category</label>
                <select
                  value={newTripCategory}
                  onChange={(e) => setNewTripCategory(e.target.value as TripCategory)}
                  className="w-full p-2.5 rounded-xl bg-[#0f131d] border border-white/10 text-xs text-slate-100 focus:outline-none focus:border-[#4edea3]"
                >
                  <option value="Wellness Retreat">Wellness Retreat</option>
                  <option value="Nature">Nature</option>
                  <option value="Adventure">Adventure</option>
                  <option value="Peace & Meditation">Peace & Meditation</option>
                  <option value="Weekend Trip">Weekend Trip</option>
                  <option value="Backpacking">Backpacking</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-slate-400 block mb-1">Description</label>
                <textarea
                  placeholder="Outline the retreat experience, daily meditation focus, and requirements..."
                  rows={3}
                  value={newTripDesc}
                  onChange={(e) => setNewTripDesc(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[#0f131d] border border-white/10 text-xs text-slate-100 focus:outline-none focus:border-[#4edea3]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateTripOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 text-xs hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400"
                >
                  Publish Trip
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL 4: TRIP DETAILS & ITINERARY ==================== */}
      {selectedTrip && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#151924] w-full max-w-md h-[90vh] rounded-2xl border border-white/10 shadow-2xl flex flex-col overflow-hidden">
            {/* Header Cover Banner */}
            <div className="relative h-44 w-full">
              <img
                src={selectedTrip.cover_image}
                alt={selectedTrip.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#151924] via-black/40 to-black/60" />

              <button
                onClick={() => setSelectedTrip(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-black/60 text-slate-200 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-3 left-4 right-4">
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950">
                  {selectedTrip.category}
                </span>
                <h3 className="text-base font-bold text-white mt-1 drop-shadow-md">
                  {selectedTrip.name}
                </h3>
                <p className="text-xs text-emerald-300 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {selectedTrip.destination}
                </p>
              </div>
            </div>

            {/* Scrollable Details Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Trip Stats Bar */}
              <div className="grid grid-cols-3 gap-2 bg-[#0f131d] p-3 rounded-xl border border-white/5 text-center text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">Dates</span>
                  <span className="font-semibold text-slate-200">{selectedTrip.start_date}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Budget</span>
                  <span className="font-semibold text-[#4edea3]">{selectedTrip.budget_range}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Seats</span>
                  <span className="font-semibold text-slate-200">
                    {selectedTrip.current_members_count}/{selectedTrip.max_members}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div>
                <h4 className="text-xs font-bold text-slate-300 uppercase mb-1">About Journey</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{selectedTrip.description}</p>
              </div>

              {/* Members List */}
              <div>
                <h4 className="text-xs font-bold text-slate-300 uppercase mb-2">Trip Members</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTrip.members?.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center gap-2 p-1.5 pr-3 rounded-full bg-[#0f131d] border border-white/5 text-xs"
                    >
                      <img
                        src={
                          m.avatar ||
                          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'
                        }
                        alt={m.name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <span className="text-slate-200 font-medium">{m.name}</span>
                      {m.role === 'creator' && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-[#4edea3]">
                          Leader
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Itinerary Section */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-300 uppercase">Trip Itinerary</h4>
                  <button
                    onClick={() => setIsAddItineraryOpen(true)}
                    className="text-xs text-[#4edea3] hover:underline flex items-center gap-1 font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Activity
                  </button>
                </div>

                <div className="space-y-2">
                  {tripItinerary.map((itin) => (
                    <div
                      key={itin.id}
                      className="p-3 rounded-xl bg-[#0f131d] border border-white/5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-bold text-slate-200">
                        <span className="text-[#4edea3]">Day {itin.day_number} • {itin.time}</span>
                        {itin.location && <span className="text-slate-400 font-normal">{itin.location}</span>}
                      </div>
                      <p className="font-semibold text-slate-100">{itin.activity}</p>
                      {itin.notes && <p className="text-[11px] text-slate-400 italic">{itin.notes}</p>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Group Polls Section */}
              {tripPolls.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-white/5">
                  <h4 className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1.5">
                    <Vote className="w-4 h-4 text-[#4edea3]" /> Group Decision Polls
                  </h4>

                  {tripPolls.map((poll) => (
                    <div key={poll.id} className="p-3 rounded-xl bg-[#0f131d] border border-white/5 space-y-2">
                      <p className="text-xs font-semibold text-slate-200">{poll.question}</p>
                      <div className="space-y-1.5">
                        {poll.options.map((opt) => (
                          <button
                            key={opt.id}
                            onClick={() => handleVotePoll(poll.id, opt.id)}
                            className={`w-full p-2 rounded-lg text-xs flex items-center justify-between transition-all ${
                              opt.user_voted
                                ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold'
                                : 'bg-[#151924] text-slate-300 border border-white/5'
                            }`}
                          >
                            <span>{opt.text}</span>
                            <span className="text-[10px] text-slate-400">{opt.votes} votes</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bottom Actions Footer */}
            <div className="p-3 bg-[#111520] border-t border-white/10 flex items-center justify-between gap-2">
              <button
                onClick={() => handleOpenTripChat(selectedTrip)}
                className="flex-1 py-2.5 rounded-xl bg-[#1c2230] text-slate-100 font-bold text-xs flex items-center justify-center gap-1.5 border border-white/10 hover:border-emerald-500/30"
              >
                <MessageSquare className="w-4 h-4 text-[#4edea3]" /> Trip Chat
              </button>

              {selectedTrip.user_status === 'creator' ? (
                <span className="px-4 py-2.5 rounded-xl bg-emerald-500/20 text-[#4edea3] font-bold text-xs">
                  Trip Organizer
                </span>
              ) : selectedTrip.user_status === 'joined' ? (
                <button
                  onClick={() => handleLeaveTrip(selectedTrip.id)}
                  className="px-4 py-2.5 rounded-xl bg-rose-500/10 text-rose-400 font-bold text-xs hover:bg-rose-500/20"
                >
                  Leave Trip
                </button>
              ) : selectedTrip.user_status === 'requested' ? (
                <button
                  onClick={() => handleCancelTripRequest(selectedTrip.id)}
                  className="px-4 py-2.5 rounded-xl bg-amber-500/10 text-amber-400 font-bold text-xs hover:bg-amber-500/20"
                >
                  Cancel Request
                </button>
              ) : (
                <button
                  onClick={() => handleRequestJoinTrip(selectedTrip.id)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400"
                >
                  Request to Join
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL 5: ADD ITINERARY ITEM ==================== */}
      {isAddItineraryOpen && selectedTrip && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#151924] w-full max-w-sm p-4 rounded-2xl border border-white/10 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h4 className="text-xs font-bold text-slate-100">Add Itinerary Activity</h4>
              <button
                onClick={() => setIsAddItineraryOpen(false)}
                className="text-slate-400 hover:text-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddItineraryItem} className="space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-slate-400 block mb-1">Day #</label>
                  <input
                    type="number"
                    value={newItinDay}
                    onChange={(e) => setNewItinDay(Number(e.target.value))}
                    min={1}
                    className="w-full p-2 rounded-xl bg-[#0f131d] border border-white/10 text-slate-100"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Time</label>
                  <input
                    type="text"
                    value={newItinTime}
                    onChange={(e) => setNewItinTime(e.target.value)}
                    placeholder="10:00 AM"
                    className="w-full p-2 rounded-xl bg-[#0f131d] border border-white/10 text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Activity</label>
                <input
                  type="text"
                  value={newItinActivity}
                  onChange={(e) => setNewItinActivity(e.target.value)}
                  placeholder="e.g. Group meditation & herbal tea"
                  className="w-full p-2 rounded-xl bg-[#0f131d] border border-white/10 text-slate-100"
                  required
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Location</label>
                <input
                  type="text"
                  value={newItinLocation}
                  onChange={(e) => setNewItinLocation(e.target.value)}
                  placeholder="e.g. Himalayan Zen Lodge"
                  className="w-full p-2 rounded-xl bg-[#0f131d] border border-white/10 text-slate-100"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Notes</label>
                <input
                  type="text"
                  value={newItinNotes}
                  onChange={(e) => setNewItinNotes(e.target.value)}
                  placeholder="e.g. Wear comfortable layers"
                  className="w-full p-2 rounded-xl bg-[#0f131d] border border-white/10 text-slate-100"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddItineraryOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold"
                >
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL 6: REPORT & SAFETY MODAL ==================== */}
      {reportModalOpen && reportTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#151924] w-full max-w-sm p-4 rounded-2xl border border-white/10 shadow-2xl space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h4 className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Report Content / Member
              </h4>
              <button
                onClick={() => setReportModalOpen(false)}
                className="text-slate-400 hover:text-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Reporting: <span className="font-bold text-slate-100">{reportTarget.name}</span>
            </p>

            <div className="space-y-1.5">
              <label className="text-xs text-slate-400 block">Select Reason</label>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full p-2 rounded-xl bg-[#0f131d] border border-white/10 text-xs text-slate-100"
              >
                <option value="Inappropriate behavior or spam">Inappropriate behavior or spam</option>
                <option value="Harassment or offensive language">Harassment or offensive language</option>
                <option value="Misleading trip or unsafe activity">Misleading trip or unsafe activity</option>
                <option value="Other concern">Other concern</option>
              </select>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                onClick={() => {
                  handleBlockUserAction(reportTarget.id, reportTarget.name);
                  setReportModalOpen(false);
                }}
                className="text-xs text-rose-400 hover:underline flex items-center gap-1 font-semibold"
              >
                <UserX className="w-3.5 h-3.5" /> Block User
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setReportModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitReport}
                  className="px-4 py-1.5 rounded-lg bg-rose-500 text-white font-bold text-xs"
                >
                  Submit Report
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
