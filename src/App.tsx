import React, { useState, useEffect } from 'react';
import { User, ReadingSession, SessionMember, Comment, CommentReaction } from './types';
import { 
  INITIAL_USERS, 
  INITIAL_SESSIONS, 
  INITIAL_MEMBERS, 
  INITIAL_COMMENTS, 
  INITIAL_REACTIONS 
} from './mockData';

import RegisterModal from './components/RegisterModal';
import CreateSessionModal from './components/CreateSessionModal';
import SessionDiscussion from './components/SessionDiscussion';
import EditProfileModal from './components/EditProfileModal';
import { supabase, SUPABASE_SQL_SETUP } from './supabase';
import { LanguageProvider, useLanguage, Language } from './locales/LanguageContext';

// Model converters to translate between browser TS models & Supabase snake_case databases
function mapUserFromDB(db: any): User {
  return {
    id: db.id,
    username: db.username,
    avatarUrl: db.avatar_url || undefined,
    bio: db.bio || undefined,
    joinedDate: db.joined_date,
    color: db.color
  };
}

function mapUserToDB(u: User): any {
  return {
    id: u.id,
    username: u.username,
    avatar_url: u.avatarUrl || null,
    bio: u.bio || null,
    joined_date: u.joinedDate,
    color: u.color
  };
}

function mapSessionFromDB(db: any): ReadingSession {
  return {
    id: db.id,
    hostId: db.host_id,
    title: db.title,
    author: db.author,
    totalChapters: db.total_chapters,
    chapterTitles: Array.isArray(db.chapter_titles) ? db.chapter_titles : undefined,
    description: db.description || undefined,
    targetDate: db.target_date || undefined,
    coverColor: db.cover_color
  };
}

function mapSessionToDB(s: ReadingSession): any {
  return {
    id: s.id,
    host_id: s.hostId,
    title: s.title,
    author: s.author,
    total_chapters: s.totalChapters,
    chapter_titles: s.chapterTitles || null,
    description: s.description || null,
    target_date: s.targetDate || null,
    cover_color: s.coverColor
  };
}

function mapMemberFromDB(db: any): SessionMember {
  return {
    sessionId: db.session_id,
    userId: db.user_id,
    currentChapter: db.current_chapter,
    isCompleted: db.is_completed,
    joinedAt: db.joined_at
  };
}

function mapMemberToDB(m: SessionMember): any {
  return {
    id: `${m.sessionId}_${m.userId}`, // composite key
    session_id: m.sessionId,
    user_id: m.userId,
    current_chapter: m.currentChapter,
    is_completed: m.isCompleted,
    joined_at: m.joinedAt
  };
}

function mapCommentFromDB(db: any): Comment {
  return {
    id: db.id,
    sessionId: db.session_id,
    userId: db.user_id,
    content: db.content,
    createdAt: db.created_at
  };
}

function mapCommentToDB(c: Comment): any {
  return {
    id: c.id,
    session_id: c.sessionId,
    user_id: c.userId,
    content: c.content,
    created_at: c.createdAt
  };
}

function mapReactionFromDB(db: any): CommentReaction {
  return {
    id: db.id,
    commentId: db.comment_id,
    userId: db.user_id,
    emoji: db.emoji
  };
}

function mapReactionToDB(r: CommentReaction): any {
  return {
    id: r.id,
    comment_id: r.commentId,
    user_id: r.userId,
    emoji: r.emoji
  };
}


import { 
  BookOpen, 
  Plus, 
  Search, 
  Users, 
  CheckCircle2, 
  Calendar, 
  Bookmark, 
  Sparkles, 
  TrendingUp, 
  ArrowRight,
  Eye,
  UserPlus,
  Home,
  Clock,
  ChevronRight,
  PlusCircle,
  Hash,
  Activity
} from 'lucide-react';

export default function App() {
  return (
    <LanguageProvider>
      <MainApp />
    </LanguageProvider>
  );
}

function MainApp() {
  const { language, setLanguage, t } = useLanguage();
  // --- States with Local Storage/Supabase Coordination ---
  const [supabaseStatus, setSupabaseStatus] = useState<'checking' | 'active' | 'tables_missing' | 'error'>('checking');
  const [dbErrorMessage, setDbErrorMessage] = useState('');
  const [isShowingSqlInstructions, setIsShowingSqlInstructions] = useState(false);

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('bf_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [sessions, setSessions] = useState<ReadingSession[]>(() => {
    const saved = localStorage.getItem('bf_sessions');
    return saved ? JSON.parse(saved) : INITIAL_SESSIONS;
  });

  const [members, setMembers] = useState<SessionMember[]>(() => {
    const saved = localStorage.getItem('bf_members');
    return saved ? JSON.parse(saved) : INITIAL_MEMBERS;
  });

  const [comments, setComments] = useState<Comment[]>(() => {
    const saved = localStorage.getItem('bf_comments');
    return saved ? JSON.parse(saved) : INITIAL_COMMENTS;
  });

  const [reactions, setReactions] = useState<CommentReaction[]>(() => {
    const saved = localStorage.getItem('bf_reactions');
    return saved ? JSON.parse(saved) : INITIAL_REACTIONS;
  });

  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    const saved = localStorage.getItem('bf_current_user_id');
    return saved ? saved : 'user-sarah';
  });

  // --- Filtering & UI States ---
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'joined' | 'completed'>('all');
  const [selectedSessionId, setSelectedSessionId] = useState<string>(() => {
    return INITIAL_SESSIONS[0]?.id || '';
  });

  // Modal Triggers
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  // Custom Seed Triggers & Feedbacks
  const [seedSuccessMsg, setSeedSuccessMsg] = useState('');
  const [isSeedingInProgress, setIsSeedingInProgress] = useState(false);

  // Sync to Local Storage as a robust fallback/mirror cache
  useEffect(() => {
    localStorage.setItem('bf_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('bf_sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('bf_members', JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem('bf_comments', JSON.stringify(comments));
  }, [comments]);

  useEffect(() => {
    localStorage.setItem('bf_reactions', JSON.stringify(reactions));
  }, [reactions]);

  useEffect(() => {
    localStorage.setItem('bf_current_user_id', currentUserId);
  }, [currentUserId]);

  // --- Supabase Realtime Sync Engine ---
  const seedDatabase = async () => {
    try {
      setSupabaseStatus('checking');
      
      // Seed users
      const { error: errUsers } = await supabase.from('users').upsert(INITIAL_USERS.map(mapUserToDB));
      if (errUsers) throw errUsers;

      // Seed sessions
      const { error: errSessions } = await supabase.from('reading_sessions').upsert(INITIAL_SESSIONS.map(mapSessionToDB));
      if (errSessions) throw errSessions;

      // Seed members
      const { error: errMembers } = await supabase.from('session_members').upsert(INITIAL_MEMBERS.map(mapMemberToDB));
      if (errMembers) throw errMembers;

      // Seed comments
      const { error: errComments } = await supabase.from('comments').upsert(INITIAL_COMMENTS.map(mapCommentToDB));
      if (errComments) throw errComments;

      // Seed reactions
      const { error: errReactions } = await supabase.from('comment_reactions').upsert(INITIAL_REACTIONS.map(mapReactionToDB));
      if (errReactions) throw errReactions;

      // Fetch freshly seeded datasets
      const [rUsers, rSessions, rMembers, rComments, rReactions] = await Promise.all([
        supabase.from('users').select('*'),
        supabase.from('reading_sessions').select('*'),
        supabase.from('session_members').select('*'),
        supabase.from('comments').select('*'),
        supabase.from('comment_reactions').select('*')
      ]);

      setUsers((rUsers.data || []).map(mapUserFromDB));
      setSessions((rSessions.data || []).map(mapSessionFromDB));
      setMembers((rMembers.data || []).map(mapMemberFromDB));
      setComments((rComments.data || []).map(mapCommentFromDB));
      setReactions((rReactions.data || []).map(mapReactionFromDB));

      setSupabaseStatus('active');
    } catch (e: any) {
      console.error("Failed to seed database:", e);
      setSupabaseStatus('error');
      setDbErrorMessage("Seeding failed: " + e.message);
    }
  };

  const forceUpdateAndSeedThreeUsers = async () => {
    setIsSeedingInProgress(true);
    setSeedSuccessMsg('');
    try {
      const targetIds = ['usera@gmail.com', 'usera', 'userb@gmail.com', 'userb', 'userc@gmail.com', 'userc'];
      const usersToSeed = INITIAL_USERS.filter(u => targetIds.includes(u.id));

      console.log("Forcing upsert for custom readers: ", usersToSeed);

      if (supabaseStatus === 'active' || supabaseStatus === 'tables_missing') {
        // Seed physical profiles
        const { error: errUsers } = await supabase.from('users').upsert(usersToSeed.map(mapUserToDB));
        if (errUsers) throw errUsers;

        // Seed companion progress logs (members)
        const membersToSeed = INITIAL_MEMBERS.filter(m => targetIds.includes(m.userId));
        const { error: errMembers } = await supabase.from('session_members').upsert(membersToSeed.map(mapMemberToDB));
        if (errMembers) {
          console.warn("Non-blocking error seeding members:", errMembers);
        }

        // Seed discussions (comments)
        const commentsToSeed = INITIAL_COMMENTS.filter(c => targetIds.includes(c.userId));
        const { error: errComments } = await supabase.from('comments').upsert(commentsToSeed.map(mapCommentToDB));
        if (errComments) {
          console.warn("Non-blocking error seeding comments:", errComments);
        }

        setSeedSuccessMsg("✨ Custom profiles (Alice, Bob, Charlie) and cooperative progress records successfully updated on Supabase! Live sync reloaded.");
      } else {
        setSeedSuccessMsg("📙 Running in Offline Fallback, updated custom user profiles locally!");
      }

      // Optimistic local state merge immediately
      setUsers(prev => {
        const filtered = prev.filter(u => !targetIds.includes(u.id));
        return [...filtered, ...usersToSeed];
      });

      // Reload dataset live if online
      if (supabaseStatus === 'active') {
        const [rUsers, rSessions, rMembers, rComments, rReactions] = await Promise.all([
          supabase.from('users').select('*'),
          supabase.from('reading_sessions').select('*'),
          supabase.from('session_members').select('*'),
          supabase.from('comments').select('*'),
          supabase.from('comment_reactions').select('*')
        ]);
        if (!rUsers.error) setUsers((rUsers.data || []).map(mapUserFromDB));
        if (!rSessions.error) setSessions((rSessions.data || []).map(mapSessionFromDB));
        if (!rMembers.error) setMembers((rMembers.data || []).map(mapMemberFromDB));
        if (!rComments.error) setComments((rComments.data || []).map(mapCommentFromDB));
        if (!rReactions.error) setReactions((rReactions.data || []).map(mapReactionFromDB));
      }

    } catch (e: any) {
      console.error("Force seed error:", e);
      setSeedSuccessMsg(`❌ Seeding failed: ${e.message}. See developer console for logs.`);
    } finally {
      setIsSeedingInProgress(false);
    }
  };

  const handleUpdateProfile = async (updatedUser: User) => {
    // 1. Optimistic local state update
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    
    // 2. Persist directly to Supabase if active
    if (supabaseStatus === 'active') {
      try {
        const dbReady = mapUserToDB(updatedUser);
        const { error } = await supabase.from('users').upsert(dbReady);
        if (error) {
          console.error("Failed to update profile to Supabase:", error);
          alert("Could not sync profile to Supabase table: " + error.message);
        } else {
          console.log("Successfully synced profile updates to Supabase!");
        }
      } catch (err) {
        console.error("General profile write error:", err);
      }
    }
  };

  useEffect(() => {
    async function loadData() {
      try {
        setSupabaseStatus('checking');
        
        // 1. Verify table accessibility
        const { data: testUsers, error: testError } = await supabase.from('users').select('*');
        if (testError) {
          console.error("Database check returned error:", testError);
          if (testError.code === '42P01' || testError.message.includes('relation') || testError.message.includes('does not exist')) {
            setSupabaseStatus('tables_missing');
          } else {
            setSupabaseStatus('error');
            setDbErrorMessage(testError.message);
          }
          return;
        }

        // 2. Fetch full system boards
        const [rUsers, rSessions, rMembers, rComments, rReactions] = await Promise.all([
          supabase.from('users').select('*'),
          supabase.from('reading_sessions').select('*'),
          supabase.from('session_members').select('*'),
          supabase.from('comments').select('*'),
          supabase.from('comment_reactions').select('*')
        ]);

        if (rUsers.error || rSessions.error || rMembers.error || rComments.error || rReactions.error) {
          console.error("Query loading part-fail:", { rUsers, rSessions, rMembers });
          setSupabaseStatus('error');
          setDbErrorMessage("Error fetching one or more database tables.");
          return;
        }

        // 3. Auto-seed if database is completely blank
        if (!rUsers.data || rUsers.data.length === 0) {
          console.log("Supabase blank slate detected; auto-seeding mock records...");
          await seedDatabase();
          return;
        }

        // 4. Bind real-time DB collections to frontend view state
        setUsers((rUsers.data || []).map(mapUserFromDB));
        setSessions((rSessions.data || []).map(mapSessionFromDB));
        setMembers((rMembers.data || []).map(mapMemberFromDB));
        setComments((rComments.data || []).map(mapCommentFromDB));
        setReactions((rReactions.data || []).map(mapReactionFromDB));
        setSupabaseStatus('active');

      } catch (err: any) {
        console.error("General connection issue:", err);
        setSupabaseStatus('error');
        setDbErrorMessage(err.message || String(err));
      }
    }
    loadData();
  }, []);

  // Retrieve current active user metadata
  const currentUser = users.find(u => u.id === currentUserId) || users[0] || INITIAL_USERS[0];

  // Selected session detailed data
  const selectedSession = sessions.find(s => s.id === selectedSessionId) || sessions[0];

  // Enrolled members data for active session
  const activeSessionEnrollments = members.filter(m => m.sessionId === selectedSession?.id);

  // Check if current simulated user is joined in selected book
  const isJoinedInSelected = activeSessionEnrollments.some(m => m.userId === currentUserId);
  const currentUserEnrollment = activeSessionEnrollments.find(m => m.userId === currentUserId);

  // List of comments for active session
  const activeSessionComments = comments.filter(c => c.sessionId === selectedSession?.id);

  // --- Handlers with Local Update & Supabase Sync ---
  const handleRegister = async (newUser: User) => {
    // Immediate optimistic local update
    setUsers(prev => [...prev, newUser]);
    setCurrentUserId(newUser.id);

    if (supabaseStatus === 'active') {
      try {
        await supabase.from('users').insert(mapUserToDB(newUser));
      } catch (e) {
        console.error("Supabase write fail user:", e);
      }
    }
  };

  const handleCreateSession = async (newSessionData: Omit<ReadingSession, 'id' | 'hostId'>) => {
    const newSessionId = 'session-' + Date.now().toString();
    const newSession: ReadingSession = {
      ...newSessionData,
      id: newSessionId,
      hostId: currentUserId
    };

    const autoEnroll: SessionMember = {
      sessionId: newSessionId,
      userId: currentUserId,
      currentChapter: 0,
      isCompleted: false,
      joinedAt: new Date().toISOString()
    };

    // Optimistic local state update
    setSessions(prev => [newSession, ...prev]);
    setSelectedSessionId(newSessionId);
    setMembers(prev => [...prev, autoEnroll]);

    if (supabaseStatus === 'active') {
      try {
        const { error: sErr } = await supabase.from('reading_sessions').insert(mapSessionToDB(newSession));
        if (!sErr) {
          await supabase.from('session_members').insert(mapMemberToDB(autoEnroll));
        } else {
          console.error("Supabase session insert failing: ", sErr);
        }
      } catch (e) {
        console.error("Supabase write fail session:", e);
      }
    }
  };

  const handleJoinSession = async (sessionId: string) => {
    const alreadyJoined = members.some(m => m.sessionId === sessionId && m.userId === currentUserId);
    if (alreadyJoined) return;

    const newEnrollment: SessionMember = {
      sessionId,
      userId: currentUserId,
      currentChapter: 0,
      isCompleted: false,
      joinedAt: new Date().toISOString()
    };

    // Optimistic local state update
    setMembers(prev => [...prev, newEnrollment]);

    if (supabaseStatus === 'active') {
      try {
        await supabase.from('session_members').insert(mapMemberToDB(newEnrollment));
      } catch (e) {
        console.error("Supabase join session failing:", e);
      }
    }
  };

  const handleUpdateProgress = async (sessionId: string, newChapter: number) => {
    const session = sessions.find(s => s.id === sessionId);
    if (!session) return;

    const cleanChapter = Math.max(0, Math.min(newChapter, session.totalChapters));
    const isCompleted = cleanChapter === session.totalChapters;

    // Optimistic local state update
    setMembers(prev => prev.map(m => {
      if (m.sessionId === sessionId && m.userId === currentUserId) {
        return {
          ...m,
          currentChapter: cleanChapter,
          isCompleted
        };
       }
       return m;
    }));

    if (supabaseStatus === 'active') {
      try {
        const targetEnrollment: SessionMember = {
          sessionId,
          userId: currentUserId,
          currentChapter: cleanChapter,
          isCompleted,
          joinedAt: new Date().toISOString()
        };
        await supabase.from('session_members').upsert(mapMemberToDB(targetEnrollment));
      } catch (e) {
        console.error("Supabase update progress failing:", e);
      }
    }
  };

  const handleAddComment = async (content: string) => {
    if (!selectedSession) return;
    const newComment: Comment = {
      id: 'comment-' + Date.now().toString(),
      sessionId: selectedSession.id,
      userId: currentUserId,
      content,
      createdAt: new Date().toISOString()
    };

    // Optimistic local state update
    setComments(prev => [...prev, newComment]);

    if (supabaseStatus === 'active') {
      try {
        await supabase.from('comments').insert(mapCommentToDB(newComment));
      } catch (e) {
        console.error("Supabase comment write failing:", e);
      }
    }
  };

  const handleToggleReaction = async (commentId: string, emoji: string) => {
    const existingIndex = reactions.findIndex(
      r => r.commentId === commentId && r.userId === currentUserId && r.emoji === emoji
    );

    if (existingIndex > -1) {
      const reactionToDelete = reactions[existingIndex];
      // Optimistic local state update
      setReactions(prev => prev.filter((_, i) => i !== existingIndex));

      if (supabaseStatus === 'active') {
        try {
          await supabase.from('comment_reactions').delete().match({ id: reactionToDelete.id });
        } catch (e) {
          console.error("Supabase delete reaction failing:", e);
        }
      }
    } else {
      const newReaction: CommentReaction = {
        id: 'react-' + Date.now().toString(),
        commentId,
        userId: currentUserId,
        emoji
      };
      // Optimistic local state update
      setReactions(prev => [...prev, newReaction]);

      if (supabaseStatus === 'active') {
        try {
          await supabase.from('comment_reactions').insert(mapReactionToDB(newReaction));
        } catch (e) {
          console.error("Supabase add reaction failing:", e);
        }
      }
    }
  };


  // --- Calculations for UI Lists ---
  const activeBookSessionsList = sessions.map(session => {
    const enrollment = members.find(m => m.sessionId === session.id && m.userId === currentUserId);
    const sessionEnrollments = members.filter(m => m.sessionId === session.id);
    const latestCommentsCount = comments.filter(c => c.sessionId === session.id).length;

    // Calculate dynamic percentage completed across all enrolled users
    let averagePercentage = 0;
    if (sessionEnrollments.length > 0) {
      const sum = sessionEnrollments.reduce((acc, curr) => {
        return acc + (curr.currentChapter / session.totalChapters) * 100;
      }, 0);
      averagePercentage = Math.round(sum / sessionEnrollments.length);
    }

    return {
      ...session,
      isJoined: !!enrollment,
      currentUserChapter: enrollment?.currentChapter || 0,
      isCompleted: enrollment?.isCompleted || false,
      readersCount: sessionEnrollments.length,
      averagePercentage,
      commentCount: latestCommentsCount
    };
  });

  // Filter book sessions by Left Tab selection (No search feature for first version)
  const filteredSessions = activeBookSessionsList.filter(s => {
    if (activeTab === 'joined') return s.isJoined;
    if (activeTab === 'completed') return s.isJoined && s.isCompleted;
    return true; // "all"
  });

  // Details for Enrolled Readers of the active session
  const enrolledUsersData = activeSessionEnrollments.map(enroll => {
    const user = users.find(u => u.id === enroll.userId) || {
      id: enroll.userId,
      username: 'anonymous',
      color: '#A0AEC0'
    };
    return {
      user,
      tracking: enroll
    };
  });

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text flex flex-col font-sans">
      {/* 1. Global Interactive Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 border-b-2 border-brand-border px-6 py-4 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-4 shadow-xs">
        {/* Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-primary rounded-xl flex items-center justify-center text-white shadow-md shadow-brand-primary/20">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold font-heading text-brand-secondary tracking-tight">{t('appName')}</h1>
            <p className="text-[10px] uppercase font-bold tracking-widest text-[#FF6B35]">{t('appMotto')}</p>
          </div>
        </div>

        {/* Simulated Member Switcher, Language Toggle & Register Portal */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Dual Language Selector Switcher */}
          <div className="flex border-2 border-brand-border rounded-full p-0.5 bg-brand-bg/40">
            <button
              onClick={() => setLanguage('en')}
              className={`px-3 py-1 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                language === 'en'
                  ? 'bg-brand-primary text-white shadow-xs'
                  : 'text-gray-500 hover:text-brand-text'
              }`}
              title="English Language"
            >
              EN
            </button>
            <button
              onClick={() => setLanguage('my')}
              className={`px-3 py-1 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                language === 'my'
                  ? 'bg-brand-primary text-white shadow-xs'
                  : 'text-gray-500 hover:text-brand-text'
              }`}
              title="မြန်မာဘာသာ (Burmese)"
            >
              မြန်မာ
            </button>
          </div>

          {/* User Badge */}
          <div className="flex items-center gap-2 bg-brand-bg/40 py-1.5 pl-2 pr-3.5 rounded-full border border-brand-border">
            <div 
              className="w-8 h-8 rounded-full border-2 border-white text-white font-extrabold text-xs flex items-center justify-center shadow-xs"
              style={{ backgroundColor: currentUser.color }}
            >
              {currentUser.avatarUrl ? (
                <img 
                  src={currentUser.avatarUrl} 
                  alt={currentUser.username} 
                  className="w-full h-full object-cover rounded-full" 
                  referrerPolicy="no-referrer"
                />
              ) : (
                currentUser.username.substring(0, 2).toUpperCase()
              )}
            </div>
            <div className="text-left">
              <p className="text-[10px] text-gray-500 font-extrabold uppercase leading-none">{t('simulating')}</p>
              <p className="text-xs font-bold text-brand-text leading-tight">@{currentUser.username}</p>
            </div>
          </div>

          {/* New Account Button */}
          <button
            onClick={() => setIsRegisterOpen(true)}
            className="inline-flex items-center gap-1 bg-brand-secondary hover:bg-brand-secondary/95 text-white px-3.5 py-1.5 rounded-full text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer"
            title="Register custom username profile"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>{t('register')}</span>
          </button>

          {/* Edit Profile Button */}
          <button
            onClick={() => setIsEditProfileOpen(true)}
            className="inline-flex items-center gap-1 bg-brand-primary hover:bg-brand-primary/95 text-white px-3.5 py-1.5 rounded-full text-xs font-bold shadow-xs hover:shadow-md transition-all cursor-pointer font-sans"
            title="Update display name, avatar, bio, or color of current simulated user"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('editProfile')}</span>
          </button>
        </div>
      </header>

      {/* Database Sync Status Alert Bar */}
      <div className="max-w-7xl w-full mx-auto px-4 md:px-6 pt-4">
        {supabaseStatus === 'checking' && (
          <div className="bg-[#FFF9F2] border-2 border-[#FFB84D]/40 text-brand-text p-4 rounded-2xl flex items-center justify-between shadow-xs animate-pulse">
            <div className="flex items-center gap-3">
              <span className="text-xl">🔄</span>
              <div>
                <p className="text-xs font-bold font-heading">{t('dbVerifying')}</p>
                <p className="text-[11px] text-gray-500">{t('dbEstablishing')} <span className="font-mono text-xs">imjdtnehocuhdvddowpa</span>...</p>
              </div>
            </div>
            <span className="text-xs opacity-70">{t('dbStandby')}</span>
          </div>
        )}

        {supabaseStatus === 'active' && (
          <div className="bg-green-50/70 border-2 border-green-200/60 text-green-800 p-4 rounded-2xl flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-3">
              <span className="text-base">🟢</span>
              <div>
                <p className="text-xs font-extrabold font-heading tracking-wide text-green-900 uppercase">{t('dbLiveSyncActive')}</p>
                <p className="text-[11px] text-green-700 font-medium">{t('dbLiveSyncDesc')}</p>
              </div>
            </div>
            <span className="bg-green-100 text-green-800 text-[10px] font-black px-2.5 py-1 rounded-md">
              {t('dbCloudSynced').toUpperCase()}
            </span>
          </div>
        )}

        {supabaseStatus === 'tables_missing' && (
          <div className="bg-[#FFF3CD] border-2 border-[#FFEBAA] text-[#856404] p-5 rounded-2xl space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="text-xl">⚠️</span>
                <div>
                  <p className="text-xs font-black font-heading text-[#664D03] uppercase tracking-wide">{t('dbTablesMissing')}</p>
                  <p className="text-[11px] text-[#856404] font-medium leading-relaxed mt-0.5">
                    {t('dbTablesMissingDesc')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsShowingSqlInstructions(!isShowingSqlInstructions)}
                className="bg-[#856404] text-white hover:bg-[#664D03] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap self-start sm:self-center cursor-pointer"
              >
                {isShowingSqlInstructions ? t('dbHideSql') : t('dbShowSql')}
              </button>
            </div>

            {isShowingSqlInstructions && (
              <div className="bg-white border border-[#FFEBAA] rounded-xl p-4 sm:p-5 space-y-4 text-brand-text max-w-full overflow-hidden transition-all animate-in fade-in duration-250">
                <h4 className="text-xs font-black text-brand-secondary tracking-wide uppercase">{t('dbSetupInstructions')}</h4>
                <ol className="list-decimal list-inside text-xs text-gray-600 space-y-2 leading-relaxed">
                  <li>{t('dbInstruction1')} <a href="https://supabase.com/dashboard" target="_blank" rel="noreferrer" className="text-brand-primary font-bold underline hover:text-brand-primary/80">Supabase Dashboard</a>.</li>
                  <li>{t('dbInstruction2')} <span className="font-mono text-xs bg-gray-100 px-1 py-0.5 rounded">imjdtnehocuhdvddowpa</span>.</li>
                  <li>{t('dbInstruction3')}</li>
                  <li>{t('dbInstruction4')}</li>
                  <li>{t('dbInstruction5')}</li>
                </ol>

                <div className="relative">
                  <div className="absolute top-2 right-2 z-10">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(SUPABASE_SQL_SETUP);
                        alert("Supabase setup SQL code copied to your clipboard!");
                      }}
                      className="bg-brand-primary text-white hover:bg-brand-primary/90 px-2.5 py-1 text-[10px] font-bold rounded-lg shadow-sm cursor-pointer"
                    >
                      {t('dbCopySql')}
                    </button>
                  </div>
                  <pre className="p-3 bg-gray-50 border border-brand-border rounded-xl text-[10px] font-mono text-gray-600 max-h-60 overflow-y-auto whitespace-pre">
                    {SUPABASE_SQL_SETUP}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}

        {supabaseStatus === 'error' && (
          <div className="bg-[#FFF0F0] border-2 border-[#FFC1C1] text-[#D9383A] p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <span className="text-xl">⚠️</span>
              <div>
                <p className="text-xs font-extrabold font-heading uppercase tracking-wide">{t('dbConfigStandby')}</p>
                <p className="text-[11px] text-gray-500 font-medium">
                  {dbErrorMessage ? `Error: ${dbErrorMessage}` : t('dbOfflineFallbackMsg')}
                </p>
              </div>
            </div>
            <span className="bg-red-50 text-[#D9383A] text-[10px] font-bold px-2 rounded border border-red-200">
              {t('dbOfflineActive').toUpperCase()}
            </span>
          </div>
        )}
      </div>

      {/* 1.5 Database Seed Banner Controller */}
      <div className="max-w-7xl w-full mx-auto px-4 md:px-6 pt-4">
        {seedSuccessMsg && (
          <div className="bg-amber-50 border-2 border-amber-200 text-amber-800 p-4 rounded-2xl flex items-center justify-between shadow-xs mb-3 animate-in fade-in duration-200">
            <div className="flex items-start gap-2.5">
              <span className="text-lg">✨</span>
              <p className="text-[11px] font-bold leading-normal mt-0.5">{seedSuccessMsg}</p>
            </div>
            <button 
              onClick={() => setSeedSuccessMsg('')}
              className="text-xs font-black text-amber-800 hover:text-amber-900 bg-white/50 border border-amber-200 px-2 py-1 rounded-lg transition-all cursor-pointer"
            >
              {t('dismiss')}
            </button>
          </div>
        )}

        <div className="bg-white border-2 border-brand-border p-4 rounded-2xl shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚡</span>
            <div>
              <p className="text-xs font-black font-heading text-brand-secondary">{t('dbSeedTitle')}</p>
              <p className="text-[11px] text-gray-500">
                {t('dbSeedDesc')}
              </p>
            </div>
          </div>
          <button
            onClick={forceUpdateAndSeedThreeUsers}
            disabled={isSeedingInProgress}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold shadow-sm transition-all focus:outline-none whitespace-nowrap self-stretch md:self-center cursor-pointer ${
              isSeedingInProgress 
                ? 'bg-gray-100 text-gray-400 opacity-80 cursor-not-allowed'
                : 'bg-brand-primary text-white hover:bg-brand-primary/95 hover:scale-102 hover:shadow-md'
            }`}
          >
            {isSeedingInProgress ? t('dbSeedRunning') : t('dbSeedRunBtn')}
          </button>
        </div>
      </div>

      {/* 2. Main Double-Grid Layout */}
      <div className="max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start flex-1">
        
        {/* Left Column (Lists & Filters) - Occupies 4 Columns on lg */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* 👥 Dynamic Profile Simulation Tray */}
          <div className="bg-white rounded-3xl border-2 border-brand-border p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-brand-primary" />
                <h3 className="font-extrabold text-xs uppercase tracking-wider text-brand-text">{t('simulateFriend')}</h3>
              </div>
              <span className="bg-brand-primary/10 text-brand-primary text-[10px] font-black px-2 py-0.5 rounded-md text-nowrap">
                {t('testCoopLogic')}
              </span>
            </div>

            <p className="text-xs text-gray-500 leading-normal">
              {t('simulateFriendDesc')}
            </p>

            <div className="grid grid-cols-1 gap-2">
              {users.map(u => {
                const isSelected = u.id === currentUserId;
                return (
                  <button
                    key={u.id}
                    onClick={() => {
                      setCurrentUserId(u.id);
                      // If the user isn't in members array, they can easily join later!
                    }}
                    className={`w-full text-left flex items-center justify-between p-2.5 rounded-xl border-2 transition-all ${
                      isSelected 
                        ? 'border-brand-primary bg-[#FFF0E6]' 
                        : 'border-transparent hover:bg-brand-bg bg-gray-50/70'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="w-8 h-8 rounded-full border-2 border-white text-white font-extrabold text-xs flex items-center justify-center shadow-xs"
                        style={{ backgroundColor: u.color }}
                      >
                        {u.avatarUrl ? (
                          <img 
                            src={u.avatarUrl} 
                            alt={u.username} 
                            className="w-full h-full object-cover rounded-full" 
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          u.username.substring(0, 2).toUpperCase()
                        )}
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-bold text-brand-text">@{u.username}</p>
                        <p className="text-[10px] text-gray-500 truncate max-w-[150px]">{u.bio || 'Book Enthusiast'}</p>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="w-2.5 h-2.5 rounded-full bg-brand-primary animate-pulse" />
                    )}
                  </button>
                );
              })}
            </div>
            
            <button
              onClick={() => setIsRegisterOpen(true)}
              className="w-full py-2 border-2 border-dashed border-gray-300 hover:border-brand-primary rounded-xl text-xs font-semibold text-gray-500 hover:text-brand-primary flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t('addCustomReader')}</span>
            </button>
          </div>

          {/* 📖 Sessions List Controller & Filter Nav */}
          <div className="bg-white rounded-3xl border-2 border-brand-border p-5 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-brand-text">{t('readingSessions')}</h3>
              <button
                onClick={() => setIsCreateOpen(true)}
                className="bg-brand-primary hover:bg-brand-primary/95 text-white p-1.5 rounded-lg flex items-center justify-center shadow-xs hover:scale-105 transition-all text-xs font-bold cursor-pointer"
                title="Start custom reading session"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Filter Pill tabs */}
            <div className="flex gap-1.5 border-b border-brand-border pb-3">
              <button
                onClick={() => setActiveTab('all')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                  activeTab === 'all' 
                    ? 'bg-brand-primary text-white shadow-xs' 
                    : 'bg-brand-bg text-gray-500 hover:text-brand-text'
                }`}
              >
                {t('all')} ({sessions.length})
              </button>
              <button
                onClick={() => setActiveTab('joined')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                  activeTab === 'joined' 
                    ? 'bg-brand-primary text-white shadow-xs' 
                    : 'bg-brand-bg text-gray-500 hover:text-brand-text'
                }`}
              >
                {t('joined')} ({activeBookSessionsList.filter(s => s.isJoined).length})
              </button>
              <button
                onClick={() => setActiveTab('completed')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                  activeTab === 'completed' 
                    ? 'bg-brand-primary text-white shadow-xs' 
                    : 'bg-brand-bg text-gray-500 hover:text-brand-text'
                }`}
              >
                {t('done')} ({activeBookSessionsList.filter(s => s.isJoined && s.isCompleted).length})
              </button>
            </div>

            {/* Scrollable Book Loop Cards */}
            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {filteredSessions.length === 0 ? (
                <div className="text-center py-10 text-gray-400 space-y-2">
                  <Bookmark className="w-10 h-10 mx-auto text-gray-300" />
                  <p className="font-semibold text-xs text-brand-text">{t('noSessionsTitle')}</p>
                  <p className="text-[10px] text-gray-400">{t('noSessionsDesc')}</p>
                </div>
              ) : (
                filteredSessions.map((session) => {
                  const isSelected = session.id === selectedSessionId;
                  return (
                    <button
                      key={session.id}
                      onClick={() => setSelectedSessionId(session.id)}
                      className={`w-full text-left p-3 rounded-2xl border-2 transition-all flex items-center gap-3 ${
                        isSelected 
                          ? 'border-brand-primary bg-[#FFFBF7]' 
                          : 'border-transparent bg-gray-50/70 hover:bg-brand-bg'
                      }`}
                    >
                      {/* Physical book mimic spine container */}
                      <div 
                        style={{ backgroundColor: session.coverColor }}
                        className="relative w-11 h-15 rounded-r-sm border-l-[3px] border-black/15 shadow-sm flex flex-col justify-between p-1 text-white flex-shrink-0"
                      >
                        <div className="text-center leading-[1]">
                          <h5 className="font-heading font-black text-[7px] leading-tight line-clamp-2 uppercase">
                            {session.title.substring(0, 16)}
                          </h5>
                        </div>
                        <div className="border-t border-white/20 pt-0.5 text-center leading-[1]">
                          <p className="text-[5px] italic opacity-90 truncate">{session.author}</p>
                        </div>
                      </div>

                      {/* Info on book */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-brand-text truncate pr-1">{session.title}</h4>
                          <span className="text-[9px] font-black text-brand-secondary bg-brand-bg px-1.5 py-0.5 rounded">
                            {session.totalChapters} Ch.
                          </span>
                        </div>
                        <div className="flex items-center justify-between mt-0.5 mb-1">
                          <p className="text-[10px] text-gray-400 italic">by {session.author}</p>
                        </div>

                        <div className="flex items-center gap-2 text-[10px]">
                          <span className="font-bold text-brand-text">
                            👥 {session.readersCount === 1 ? t('readersCount_one') : t('readersCount_other', { count: session.readersCount })}
                          </span>
                          <span className="text-gray-300">•</span>
                          <span className="font-medium text-gray-500">
                            💬 {session.commentCount === 1 ? t('postsCount_one') : t('postsCount_other', { count: session.commentCount })}
                          </span>
                        </div>

                        {/* Average Progress fill bar */}
                        <div className="mt-2">
                          <div className="flex items-center justify-between text-[9px] font-bold text-gray-500 mb-0.5">
                            <span>{t('coopProgress').toUpperCase()}</span>
                            <span>{session.averagePercentage}%</span>
                          </div>
                          <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className="h-full bg-brand-secondary rounded-full transition-all duration-300" 
                              style={{ width: `${session.averagePercentage}%` }}
                            />
                          </div>
                        </div>

                        {session.isJoined && (
                          <div className="mt-1.5 flex items-center justify-between">
                            <span className="text-[9px] font-bold text-white bg-brand-primary px-1.5 py-0.2 rounded-full uppercase tracking-wider">
                              {t('joinedBadge').toUpperCase()}
                            </span>
                            <span className="text-[10px] text-gray-500 font-medium">
                              {t('yourProgress', { current: session.currentUserChapter, total: session.totalChapters })}
                            </span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
            
            <button
              onClick={() => setIsCreateOpen(true)}
              className="w-full py-3 bg-brand-primary text-white font-extrabold rounded-2xl shadow-md hover:scale-101 transition-all flex items-center justify-center gap-2 text-xs cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{t('createNewBookCircle')}</span>
            </button>
          </div>

          {/* 📅 Reading Community Insights & Dynamic Quote */}
          <div className="bg-brand-secondary text-white rounded-3xl border-2 border-brand-secondary p-5 space-y-3 relative overflow-hidden shadow-md">
            <div className="absolute top-[-20px] right-[-20px] w-24 h-24 bg-white/5 rounded-full" />
            <TrendingUp className="w-5 h-5 text-brand-accent animate-bounce" />
            <p className="text-xs font-semibold leading-relaxed italic text-[#EDF2F4]">
              {t('quote')}
            </p>
            <div className="border-t border-white/10 pt-2 flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-widest text-[#FFD166] uppercase">{t('communityMotto')}</span>
              <span className="text-[10px] text-[#A0AEC0] font-mono">{t('booksHub')}</span>
            </div>
          </div>

        </div>

        {/* Right Dashboard Workspace Column - Occupies 8 Columns on lg */}
        {selectedSession ? (
          <div className="lg:col-span-8 space-y-6">
            
            {/* 3. Book Core Hero Banner */}
            <div className="bg-white rounded-3xl border-2 border-brand-border p-6 shadow-xs relative overflow-hidden">
              {/* Background gradient hint */}
              <div 
                className="absolute top-0 right-0 w-32 h-32 rounded-bl-full opacity-10 pointer-events-none"
                style={{ backgroundColor: selectedSession.coverColor }}
              />

              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-brand-border">
                {/* Book Graphic Mimic */}
                <div className="flex gap-4">
                  <div 
                    style={{ backgroundColor: selectedSession.coverColor }}
                    className="relative w-20 h-28 rounded-r-lg border-l-[4px] border-black/20 shadow-md flex flex-col justify-between p-2.5 text-white flex-shrink-0 select-none animate-pulse"
                  >
                    <div className="text-center font-heading leading-tight">
                      <p className="text-[6px] uppercase tracking-wider font-extrabold opacity-60">Guild Selection</p>
                      <h4 className="font-extrabold text-[9px] line-clamp-3 mt-1 uppercase max-w-[65px] mx-auto text-wrap">
                        {selectedSession.title}
                      </h4>
                    </div>
                    <div className="text-center border-t border-white/15 pt-1">
                      <p className="text-[5px] italic opacity-85 truncate font-sans">{selectedSession.author}</p>
                      <div className="w-1 h-1 rounded-full bg-brand-accent mx-auto mt-0.5" />
                    </div>
                  </div>

                  {/* Book Metadata details */}
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 bg-brand-bg text-brand-primary text-[10px] font-black rounded uppercase tracking-wider">
                        {t('activeCircle')}
                      </span>
                      {selectedSession.targetDate && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-gray-500 font-bold bg-gray-100 px-2 py-0.5 rounded">
                          <Calendar className="w-3 h-3 text-brand-primary animate-pulse" />
                          {t('target')} {selectedSession.targetDate}
                        </span>
                      )}
                    </div>
                    
                    <h2 className="text-2xl font-black font-heading text-brand-text leading-tight">{selectedSession.title}</h2>
                    <p className="text-sm text-gray-500 italic">{t('authoredBy')} <span className="font-bold text-brand-secondary">{selectedSession.author}</span></p>
                    
                    {/* Dynamic counting stats */}
                    <div className="flex items-center gap-3 pt-2">
                      <div className="bg-brand-bg px-3 py-1 rounded-xl text-center">
                        <span className="block text-xs font-black text-brand-primary">{activeSessionEnrollments.length}</span>
                        <span className="text-[9px] text-gray-500 uppercase font-extrabold tracking-wider">{t('membersActive')}</span>
                      </div>
                      <div className="bg-brand-bg px-3 py-1 rounded-xl text-center">
                        <span className="block text-xs font-black text-brand-secondary">{selectedSession.totalChapters}</span>
                        <span className="text-[9px] text-gray-500 uppercase font-extrabold tracking-wider">{t('totalChapters')}</span>
                      </div>
                      <div className="bg-brand-bg px-3 py-1 rounded-xl text-center">
                        <span className="block text-xs font-black text-[#54478C]">
                          {comments.filter(c => c.sessionId === selectedSession.id).length}
                        </span>
                        <span className="text-[9px] text-gray-500 uppercase font-extrabold tracking-wider">{t('postsLogged')}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Primary Join Action / Active State */}
                <div>
                  {!isJoinedInSelected ? (
                    <button
                      onClick={() => handleJoinSession(selectedSession.id)}
                      className="bg-brand-primary hover:bg-brand-primary/95 text-white px-6 py-3 font-extrabold rounded-2xl shadow-md hover:scale-105 active:scale-95 transition-all text-xs tracking-wider flex items-center gap-2 cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>{t('joinThisCircle').toUpperCase()}</span>
                    </button>
                  ) : (
                    <div className="text-right space-y-1">
                      <span className="inline-flex items-center gap-1 bg-green-500 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider animate-bounce">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t('activeMember')}
                      </span>
                      <p className="text-xs font-semibold text-gray-500">
                        {t('currentlyOnChapter', { current: currentUserEnrollment?.currentChapter || 0, total: selectedSession.totalChapters })}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Book Description Box */}
              <div className="pt-4 space-y-1">
                <h4 className="text-xs font-bold text-gray-600 uppercase tracking-wider">{t('guidelinesHeader')}</h4>
                <p className="text-xs text-brand-text leading-relaxed bg-brand-bg/30 p-3 rounded-xl border border-dashed border-brand-border/60">
                  {selectedSession.description || t('noGuidelines')}
                </p>
              </div>
            </div>

            {/* 4. Active Members Progression timeline (Highlights Individual track percentage) */}
            <div className="bg-white rounded-3xl border-2 border-brand-border p-6 space-y-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-brand-border pb-3">
                <div>
                  <h3 className="font-bold text-brand-text font-heading text-base flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-brand-accent fill-brand-accent" />
                    {t('progressionMatrixTitle')}
                  </h3>
                  <p className="text-xs text-gray-500">{t('progressionMatrixDesc', { total: selectedSession.totalChapters })}</p>
                </div>
                <span className="bg-brand-secondary/10 text-brand-secondary text-[10px] font-black px-2.5 py-1 rounded text-nowrap">
                  {t('activeMembersCaps', { count: enrolledUsersData.length })}
                </span>
              </div>

              {enrolledUsersData.length === 0 ? (
                <div className="text-center py-8 text-gray-400 space-y-2">
                  <p className="text-xs font-semibold text-brand-text">{t('beFirstReader')}</p>
                  <p className="text-[10px] text-gray-400">{t('progressionTimelineInit')}</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {enrolledUsersData.map(({ user, tracking }) => {
                    const percent = Math.round((tracking.currentChapter / selectedSession.totalChapters) * 100);
                    return (
                      <div 
                        key={user.id} 
                        className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          user.id === currentUserId 
                            ? 'bg-[#FFF9F5] border-brand-primary/30 shadow-xs' 
                            : 'bg-gray-50/60 border-gray-100'
                        }`}
                      >
                        {/* Member Identity on progression row */}
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-10 h-10 rounded-full font-bold text-white flex items-center justify-center text-xs border-2 border-white shadow-xs"
                            style={{ backgroundColor: user.color || '#FF6B35' }}
                          >
                            {user.avatarUrl ? (
                              <img 
                                src={user.avatarUrl} 
                                alt={user.username} 
                                className="w-full h-full object-cover rounded-full" 
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              user.username.substring(0, 2).toUpperCase()
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="text-sm font-extrabold text-brand-text">@{user.username}</h4>
                              {user.id === currentUserId && (
                                <span className="bg-brand-primary/10 text-brand-primary text-[9px] font-black px-1.5 py-0.2 rounded">
                                  {t('youBadge').toUpperCase()}
                                </span>
                              )}
                              {tracking.isCompleted && (
                                <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-black rounded-full leading-none text-nowrap">
                                  {t('finishedBadge').toUpperCase()}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-gray-400 font-semibold uppercase leading-none mt-1">
                              {t('simulatingChapters', { current: tracking.currentChapter, total: selectedSession.totalChapters })}
                            </p>
                          </div>
                        </div>

                        {/* Interactive or colored linear checklist progress bar */}
                        <div className="flex-1 sm:max-w-md">
                          <div className="flex items-center justify-between text-[11px] font-bold text-brand-text mb-1.5">
                            <span className="text-gray-500 font-normal">
                              {t('readingProgressTracker')}
                            </span>
                            <span className="text-brand-secondary font-black">{percent}%</span>
                          </div>

                          {/* Horizontal progression segmented blocks */}
                          <div className="flex gap-1">
                            {Array.from({ length: selectedSession.totalChapters }).map((_, idx) => {
                              const isPastOrCurrent = idx < tracking.currentChapter;
                              const isCurrent = idx === tracking.currentChapter - 1;
                              const chapterToolTip = selectedSession.chapterTitles?.[idx] || `Chapter ${idx + 1}`;

                              return (
                                <div
                                  key={idx}
                                  title={t('quickJumpTooltip', { title: chapterToolTip })}
                                  onClick={() => {
                                    // Clicking a segment updates progress! Extremely fast!
                                    if (user.id === currentUserId && isJoinedInSelected) {
                                      handleUpdateProgress(selectedSession.id, idx + 1);
                                    }
                                  }}
                                  className={`h-3.5 flex-1 rounded-sm transition-all duration-300 relative cursor-pointer group ${
                                    isPastOrCurrent 
                                      ? isCurrent 
                                        ? 'bg-brand-primary ring-2 ring-brand-primary/45 scale-y-115' 
                                        : 'bg-brand-secondary' 
                                      : 'bg-gray-200 hover:bg-gray-300'
                                  }`}
                                >
                                  {/* Overlay Tooltip */}
                                  <span className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-brand-text text-white text-[9px] px-2 py-1 rounded shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-20 font-sans">
                                    {chapterToolTip}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 5. Quick chapter check-logger utility (If enrolled in selected session) */}
            {isJoinedInSelected && currentUserEnrollment && (
              <div className="bg-[#FFF0E6] rounded-3xl border-2 border-brand-primary/30 p-6 shadow-xs relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-brand-primary/5 rounded-bl-full pointer-events-none" />
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-bold text-brand-text font-heading text-base flex items-center gap-1.5">
                      <Bookmark className="w-5 h-5 text-brand-primary fill-brand-primary" />
                      {t('logProgressTitle')}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {t('logProgressDesc', { current: currentUserEnrollment.currentChapter })}
                    </p>
                  </div>

                  {/* Up / Down Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleUpdateProgress(selectedSession.id, currentUserEnrollment.currentChapter - 1)}
                      disabled={currentUserEnrollment.currentChapter === 0}
                      className="px-3.5 py-2 bg-white border border-brand-border hover:bg-gray-100 disabled:opacity-50 text-brand-text font-extrabold text-xs rounded-xl transition-all select-none cursor-pointer"
                    >
                      {t('prevChBtn')}
                    </button>
                    
                    <div className="px-4 py-2 bg-brand-text text-white font-extrabold text-sm rounded-xl min-w-[70px] text-center">
                      {t('chBadge', { current: currentUserEnrollment.currentChapter })}
                    </div>

                    <button
                      onClick={() => handleUpdateProgress(selectedSession.id, currentUserEnrollment.currentChapter + 1)}
                      disabled={currentUserEnrollment.currentChapter === selectedSession.totalChapters}
                      className="px-3.5 py-2 bg-brand-primary hover:bg-brand-primary/95 text-white font-extrabold text-xs rounded-xl transition-all shadow-xs select-none cursor-pointer"
                    >
                      {t('nextChBtn')}
                    </button>
                  </div>
                </div>

                {/* Checklist with individual chapter names */}
                <div className="mt-4 pt-4 border-t border-brand-primary/10">
                  <p className="text-[10px] font-extrabold uppercase text-gray-500 tracking-wider mb-2">
                    {t('interactiveChecklistsTitle')}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                    {Array.from({ length: selectedSession.totalChapters }).map((_, idx) => {
                      const isChecked = idx < currentUserEnrollment.currentChapter;
                      const titleLabel = selectedSession.chapterTitles?.[idx] || `Chapter ${idx + 1}`;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            // Check the box up to this chapter
                            handleUpdateProgress(selectedSession.id, isChecked ? idx : idx + 1);
                          }}
                          className={`flex items-center gap-2 p-2 rounded-xl text-left text-xs font-semibold border-2 transition-all cursor-pointer ${
                            isChecked
                              ? 'bg-white border-brand-secondary/40 text-brand-secondary'
                              : 'bg-white/50 border-gray-100 text-gray-500 hover:bg-white'
                          }`}
                        >
                          <div className={`w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 ${
                            isChecked ? 'border-brand-secondary bg-brand-secondary/10 text-brand-secondary' : 'border-gray-200'
                          }`}>
                            {isChecked && '✓'}
                          </div>
                          <span className="truncate flex-1" title={titleLabel}>
                            {titleLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* 6. Discussion single thread */}
            <div>
              <SessionDiscussion
                sessionId={selectedSession.id}
                comments={activeSessionComments}
                reactions={reactions}
                users={users}
                currentUserId={currentUserId}
                onAddComment={handleAddComment}
                onToggleReaction={handleToggleReaction}
              />
            </div>

          </div>
        ) : (
          /* Empty Workspace Case (If no books loaded/made) */
          <div className="lg:col-span-8 bg-white rounded-3xl border-2 border-brand-border p-12 text-center space-y-4">
            <BookOpen className="w-16 h-16 mx-auto text-brand-primary animate-pulse" />
            <h2 className="text-2xl font-bold font-heading text-brand-text">{t('emptyBookshelfTitle')}</h2>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              {t('emptyBookshelfDesc')}
            </p>
            <button
              onClick={() => setIsCreateOpen(true)}
              className="bg-brand-primary hover:bg-brand-primary/95 text-white px-6 py-3 font-extrabold rounded-2xl shadow-md cursor-pointer text-xs"
            >
              {t('startFirstClub')}
            </button>
          </div>
        )}

      </div>

      {/* Register Profile Modal overlay */}
      <RegisterModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onRegister={handleRegister}
        existingUsernames={users.map(u => u.username)}
      />

      {/* Edit Selected Profile Modal overlay */}
      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        currentUser={currentUser}
        onUpdate={handleUpdateProfile}
      />

      {/* Create Reading Circle Modal overlay */}
      <CreateSessionModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreate={handleCreateSession}
      />

      {/* Footer Branding credits */}
      <footer className="mt-auto py-8 bg-brand-text text-white/50 border-t border-brand-border/10 text-center text-xs">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>{t('footerCopyright')}</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">{t('usagePolicy')}</a>
            <span>•</span>
            <a href="#" className="hover:text-white transition-colors">{t('privacyCircle')}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
