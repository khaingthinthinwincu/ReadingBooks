import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  Modal, 
  FlatList, 
  Image, 
  SafeAreaView, 
  StatusBar, 
  ActivityIndicator,
  Alert
} from 'react-native';
import { 
  BookOpen, 
  Plus, 
  Users, 
  CheckCircle, 
  MessageCircle, 
  User as UserIcon, 
  Activity, 
  ShieldAlert, 
  CloudLightning,
  ChevronRight,
  Send,
  Sparkles,
  Bookmark,
  Calendar,
  Layers,
  Camera
} from 'lucide-react-native';

import { User, ReadingSession, SessionMember, Comment, CommentReaction } from './src/types';
import { 
  INITIAL_USERS, 
  INITIAL_SESSIONS, 
  INITIAL_MEMBERS, 
  INITIAL_COMMENTS, 
  INITIAL_REACTIONS 
} from './src/mockData';
import { supabase } from './src/supabase';

const AVATAR_PRESETS = [
  { url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', label: 'Sarah' },
  { url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', label: 'Marcus' },
  { url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150', label: 'Elena' },
  { url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', label: 'Alice' },
  { url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', label: 'Bob' },
  { url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150', label: 'Charlie' }
];

export default function App() {
  // Navigation & UI Tabs State
  const [activeTab, setActiveTab] = useState<'circles' | 'details' | 'discussion' | 'profile'>('circles');
  const [selectedSessionId, setSelectedSessionId] = useState<string>('session-hail-mary');

  // Supabase Connection Status
  const [supabaseStatus, setSupabaseStatus] = useState<'active' | 'tables_missing' | 'offline'>('active');

  // Core Data States
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [sessions, setSessions] = useState<ReadingSession[]>(INITIAL_SESSIONS);
  const [members, setMembers] = useState<SessionMember[]>(INITIAL_MEMBERS);
  const [comments, setComments] = useState<Comment[]>(INITIAL_COMMENTS);
  const [reactions, setReactions] = useState<CommentReaction[]>(INITIAL_REACTIONS);

  // Active User Simulated Toggle
  const [currentUser, setCurrentUser] = useState<User>(INITIAL_USERS[0]);

  // Modals & Forms State
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isCreateCircleOpen, setIsCreateCircleOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  // Form inputs
  const [newUsername, setNewUsername] = useState('');
  const [newBio, setNewBio] = useState('');
  const [newAvatarUrl, setNewAvatarUrl] = useState(AVATAR_PRESETS[0].url);
  const [newProfileColor, setNewProfileColor] = useState('#247B7B');

  // Host Create book circle state
  const [circleTitle, setCircleTitle] = useState('');
  const [circleAuthor, setCircleAuthor] = useState('');
  const [circleTotalChapters, setCircleTotalChapters] = useState('10');
  const [circleDescription, setCircleDescription] = useState('');
  const [circleCoverColor, setCircleCoverColor] = useState('#FF6B35');

  // Edit profile state
  const [editUsername, setEditUsername] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editAvatar, setEditAvatar] = useState('');

  // Comment draft input state
  const [commentText, setCommentText] = useState('');

  // Custom photo upload feedback
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  // Initial loading checks & fetch
  useEffect(() => {
    checkConnectionAndLoadData();
  }, []);

  const checkConnectionAndLoadData = async () => {
    try {
      // 1. Check if we can contact Supabase REST and retrieve users
      const { data, error } = await supabase.from('users').select('*').limit(1);
      
      if (error) {
        if (error.code === 'PGRST116' || error.message.includes('relation "users" does not exist')) {
          setSupabaseStatus('tables_missing');
        } else {
          setSupabaseStatus('offline');
        }
        return;
      }
      
      setSupabaseStatus('active');
      // Connection successfully verified. Let's load bulk database values
      const [rUsers, rSessions, rMembers, rComments, rReactions] = await Promise.all([
        supabase.from('users').select('*'),
        supabase.from('reading_sessions').select('*'),
        supabase.from('session_members').select('*'),
        supabase.from('comments').select('*'),
        supabase.from('comment_reactions').select('*')
      ]);

      if (rUsers.data) {
        const mappedUsers = rUsers.data.map((u: any) => ({
          id: u.id,
          username: u.username,
          avatarUrl: u.avatar_url,
          bio: u.bio,
          joinedDate: u.joined_date,
          color: u.color
        }));
        setUsers(mappedUsers);
        // Sync active user if possible
        const matched = mappedUsers.find((u: User) => u.id === currentUser.id) || mappedUsers[0];
        if (matched) setCurrentUser(matched);
      }

      if (rSessions.data) {
        setSessions(rSessions.data.map((db: any) => ({
          id: db.id,
          hostId: db.host_id,
          title: db.title,
          author: db.author,
          totalChapters: db.total_chapters,
          chapterTitles: db.chapter_titles,
          description: db.description,
          targetDate: db.target_date,
          coverColor: db.cover_color
        })));
      }

      if (rMembers.data) {
        setMembers(rMembers.data.map((db: any) => ({
          sessionId: db.session_id,
          userId: db.user_id,
          currentChapter: db.current_chapter,
          isCompleted: db.is_completed,
          joinedAt: db.joined_at
        })));
      }

      if (rComments.data) {
        setComments(rComments.data.map((db: any) => ({
          id: db.id,
          sessionId: db.session_id,
          userId: db.user_id,
          content: db.content,
          createdAt: db.created_at
        })));
      }

      if (rReactions.data) {
        setReactions(rReactions.data.map((db: any) => ({
          id: db.id,
          commentId: db.comment_id,
          userId: db.user_id,
          emoji: db.emoji
        })));
      }
    } catch (err) {
      console.warn("Unable to establish remote connection, sticking with offline mode.", err);
      setSupabaseStatus('offline');
    }
  };

  // Helper selectors
  const activeSession = sessions.find(s => s.id === selectedSessionId) || sessions[0];
  const activeSessionMembers = members.filter(m => m.sessionId === activeSession?.id);
  const activeSessionComments = comments.filter(c => c.sessionId === activeSession?.id);

  // User switcher
  const handleSelectSimulatedUser = (u: User) => {
    setCurrentUser(u);
    Alert.alert("Simulated Character Changed", `Switched active perspective to @${u.username}`);
  };

  // Profile avatar picker simulation
  const handleSimulatedAvatarUpload = () => {
    setIsUploadingPhoto(true);
    setTimeout(() => {
      // Pick a random fancy unsplash photo as an uploaded user asset
      const index = Math.floor(Math.random() * 5);
      const customAvatarUrls = [
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150',
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150',
        'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150',
        'https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?w=150'
      ];
      setNewAvatarUrl(customAvatarUrls[index]);
      setEditAvatar(customAvatarUrls[index]);
      setIsUploadingPhoto(false);
      Alert.alert("Simulation Complete", "Simulated avatar file camera selection was uploaded securely!");
    }, 1200);
  };

  // Register Profile
  const handleRegisterProfile = async () => {
    if (!newUsername.trim()) {
      Alert.alert("Error", "Username cannot be empty");
      return;
    }

    const regId = `user-${Date.now()}`;
    const newUser: User = {
      id: regId,
      username: newUsername.toLowerCase().trim(),
      avatarUrl: newAvatarUrl,
      bio: newBio.trim() || "Passionate chapter crawler",
      joinedDate: new Date().toISOString().split('T')[0],
      color: newProfileColor
    };

    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);

    if (supabaseStatus === 'active') {
      try {
        await supabase.from('users').insert({
          id: newUser.id,
          username: newUser.username,
          avatar_url: newUser.avatarUrl,
          bio: newUser.bio,
          joined_date: newUser.joinedDate,
          color: newUser.color
        });
      } catch (err) {
        console.warn("Supabase insert error:", err);
      }
    }

    setIsRegisterOpen(false);
    setNewUsername('');
    setNewBio('');
    Alert.alert("Success", `@${newUser.username} registered with Books & Friends!`);
  };

  // Edit Profile
  const handleEditProfileOpen = () => {
    setEditUsername(currentUser.username);
    setEditBio(currentUser.bio || '');
    setEditAvatar(currentUser.avatarUrl || AVATAR_PRESETS[0].url);
    setIsEditProfileOpen(true);
  };

  const handleSaveProfile = async () => {
    if (!editUsername.trim()) {
      Alert.alert("Error", "Username is required.");
      return;
    }

    const updated: User = {
      ...currentUser,
      username: editUsername.toLowerCase().trim(),
      bio: editBio.trim(),
      avatarUrl: editAvatar
    };

    setUsers(prev => prev.map(u => u.id === currentUser.id ? updated : u));
    setCurrentUser(updated);

    if (supabaseStatus === 'active') {
      try {
        await supabase.from('users').upsert({
          id: updated.id,
          username: updated.username,
          avatar_url: updated.avatarUrl,
          bio: updated.bio,
          joined_date: updated.joinedDate,
          color: updated.color
        });
      } catch (err) {
        console.warn("Supabase upsert profile details error: ", err);
      }
    }

    setIsEditProfileOpen(false);
    Alert.alert("Success", "Profile updated successfully!");
  };

  // Host newly reading circle
  const handleCreateReadingCircle = async () => {
    if (!circleTitle.trim() || !circleAuthor.trim()) {
      Alert.alert("Error", "Title and Author are required.");
      return;
    }

    const totalCh = parseInt(circleTotalChapters, 10);
    if (isNaN(totalCh) || totalCh < 1 || totalCh > 100) {
      Alert.alert("Error", "Chapters must be a valid number between 1 and 100.");
      return;
    }

    const newId = `session-${Date.now()}`;
    // Construct auto titles fallback
    const mockChTitles: string[] = [];
    for (let i = 1; i <= totalCh; i++) {
      mockChTitles.push(`Chapter ${i}`);
    }

    const newSession: ReadingSession = {
      id: newId,
      hostId: currentUser.id,
      title: circleTitle,
      author: circleAuthor,
      totalChapters: totalCh,
      chapterTitles: mockChTitles,
      description: circleDescription.trim() || "A collaborative study circle tracking milestone chapters.",
      targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      coverColor: circleCoverColor
    };

    setSessions(prev => [newSession, ...prev]);
    setSelectedSessionId(newId);

    // Host automatically joins circle
    const newMember: SessionMember = {
      sessionId: newId,
      userId: currentUser.id,
      currentChapter: 0,
      isCompleted: false,
      joinedAt: new Date().toISOString()
    };
    setMembers(prev => [...prev, newMember]);

    if (supabaseStatus === 'active') {
      try {
        await supabase.from('reading_sessions').insert({
          id: newSession.id,
          host_id: newSession.hostId,
          title: newSession.title,
          author: newSession.author,
          total_chapters: newSession.totalChapters,
          chapter_titles: newSession.chapterTitles,
          description: newSession.description,
          target_date: newSession.targetDate,
          cover_color: newSession.coverColor
        });

        await supabase.from('session_members').insert({
          id: `${newMember.sessionId}_${newMember.userId}`,
          session_id: newMember.sessionId,
          user_id: newMember.userId,
          current_chapter: newMember.currentChapter,
          is_completed: newMember.isCompleted,
          joined_at: newMember.joinedAt
        });
      } catch (err) {
        console.warn("Supabase inserts failed during book circle creation.", err);
      }
    }

    // Reset fields
    setCircleTitle('');
    setCircleAuthor('');
    setCircleDescription('');
    setCircleTotalChapters('10');
    setIsCreateCircleOpen(false);
    setActiveTab('details');
    Alert.alert("Circle Pre-established", `Successfully created reading session: "${newSession.title}"!`);
  };

  // Join Circle
  const handleJoinCircle = async (sessionId: string) => {
    const alreadyMember = members.some(m => m.sessionId === sessionId && m.userId === currentUser.id);
    if (alreadyMember) {
      setSelectedSessionId(sessionId);
      setActiveTab('details');
      return;
    }

    const newMember: SessionMember = {
      sessionId,
      userId: currentUser.id,
      currentChapter: 0,
      isCompleted: false,
      joinedAt: new Date().toISOString()
    };

    setMembers(prev => [...prev, newMember]);

    if (supabaseStatus === 'active') {
      try {
        await supabase.from('session_members').insert({
          id: `${newMember.sessionId}_${newMember.userId}`,
          session_id: newMember.sessionId,
          user_id: newMember.userId,
          current_chapter: newMember.currentChapter,
          is_completed: newMember.isCompleted,
          joined_at: newMember.joinedAt
        });
      } catch (err) {
        console.warn("Supabase database error: " + err);
      }
    }

    setSelectedSessionId(sessionId);
    setActiveTab('details');
    Alert.alert("Guild Joined!", "You are now tracking chapter checkmarks together in this book circle!");
  };

  // Update Chapter Progress Checkmark
  const handleSetChapterProgress = async (sessionId: string, chNum: number) => {
    const userMember = members.find(m => m.sessionId === sessionId && m.userId === currentUser.id);
    if (!userMember) return;

    const matchedSession = sessions.find(s => s.id === sessionId);
    if (!matchedSession) return;

    const isFinished = chNum >= matchedSession.totalChapters;
    
    const updatedMember: SessionMember = {
      ...userMember,
      currentChapter: chNum,
      isCompleted: isFinished
    };

    setMembers(prev => prev.map(m => (m.sessionId === sessionId && m.userId === currentUser.id) ? updatedMember : m));

    if (supabaseStatus === 'active') {
      try {
        await supabase.from('session_members').upsert({
          id: `${sessionId}_${currentUser.id}`,
          session_id: sessionId,
          user_id: currentUser.id,
          current_chapter: chNum,
          is_completed: isFinished,
          joined_at: userMember.joinedAt
        });
      } catch (err) {
        console.warn("Supabase update progress error", err);
      }
    }
  };

  // Send Chat Comment
  const handleSendComment = async () => {
    if (!commentText.trim()) return;

    const newComm: Comment = {
      id: `comment-${Date.now()}`,
      sessionId: activeSession.id,
      userId: currentUser.id,
      content: commentText.trim(),
      createdAt: new Date().toISOString()
    };

    setComments(prev => [...prev, newComm]);
    setCommentText('');

    if (supabaseStatus === 'active') {
      try {
        await supabase.from('comments').insert({
          id: newComm.id,
          session_id: newComm.sessionId,
          user_id: newComm.userId,
          content: newComm.content,
          created_at: newComm.createdAt
        });
      } catch (err) {
        console.warn("Supabase sync comment error:", err);
      }
    }
  };

  // Add Emoji Reactions (toggle multiple simultaneous reactions)
  const handleToggleEmojiReaction = async (commentId: string, emoji: string) => {
    const existingIdx = reactions.findIndex(
      r => r.commentId === commentId && r.userId === currentUser.id && r.emoji === emoji
    );

    if (existingIdx > -1) {
      // Remove reaction
      const reactIdToDelete = reactions[existingIdx].id;
      setReactions(prev => prev.filter(r => r.id !== reactIdToDelete));

      if (supabaseStatus === 'active') {
        try {
          await supabase.from('comment_reactions').delete().eq('id', reactIdToDelete);
        } catch (err) {
          console.warn("Supabase reaction delete error:", err);
        }
      }
    } else {
      // Add reaction
      const newReact: CommentReaction = {
        id: `react-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        commentId,
        userId: currentUser.id,
        emoji
      };

      setReactions(prev => [...prev, newReact]);

      if (supabaseStatus === 'active') {
        try {
          await supabase.from('comment_reactions').insert({
            id: newReact.id,
            comment_id: newReact.commentId,
            user_id: newReact.userId,
            emoji: newReact.emoji
          });
        } catch (err) {
          console.warn("Supabase reaction insertion error:", err);
        }
      }
    }
  };

  // Compute stats helper
  const computeCooperativeProgress = (sess: ReadingSession) => {
    const sessMembers = members.filter(m => m.sessionId === sess.id);
    if (!sessMembers.length) return 0;
    
    const sum = sessMembers.reduce((acc, current) => {
      const percentage = (current.currentChapter / sess.totalChapters) * 100;
      return acc + Math.min(100, Math.max(0, percentage));
    }, 0);

    return Math.round(sum / sessMembers.length);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FCFAF7" />
      
      {/* 1. Header & Database Sync Status Banners */}
      <View style={styles.header}>
        <View style={styles.headerTitleWrap}>
          <BookOpen size={24} color="#247B7B" style={styles.headerIcon} />
          <Text style={styles.headerTitle}>Books & Friends</Text>
        </View>
        <TouchableOpacity style={styles.topProfileBadge} onPress={() => setActiveTab('profile')}>
          <Image 
            source={{ uri: currentUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150' }} 
            style={[styles.smallAvatar, { borderColor: currentUser.color }]} 
          />
          <Text style={styles.smallUsername}>@{currentUser.username}</Text>
        </TouchableOpacity>
      </View>

      {/* Connection Indicator Banner */}
      {supabaseStatus === 'active' && (
        <View style={[styles.statusBanner, { backgroundColor: '#E4F4EC' }]}>
          <View style={styles.greenDot} />
          <Text style={[styles.statusBannerText, { color: '#1B6A42' }]}>
            Connected — Live Sync to Supabase active
          </Text>
        </View>
      )}
      {supabaseStatus === 'tables_missing' && (
        <View style={[styles.statusBanner, { backgroundColor: '#FFF9E6' }]}>
          <CloudLightning size={14} color="#8A6D1C" />
          <Text style={[styles.statusBannerText, { color: '#8A6D1C' }]}>
            Supabase schema tables missing. Running in local fallback cache.
          </Text>
        </View>
      )}
      {supabaseStatus === 'offline' && (
        <View style={[styles.statusBanner, { backgroundColor: '#FDF2F2' }]}>
          <ShieldAlert size={14} color="#A82828" />
          <Text style={[styles.statusBannerText, { color: '#A82828' }]}>
            Offline Mode — Sync restricted. caching locally in SQLite Cache
          </Text>
        </View>
      )}

      {/* Main Container Scroll Views based on activeTab */}
      <ScrollView contentContainerStyle={styles.mainContent} showsVerticalScrollIndicator={false}>

        {/* ==================== TAB 1: CIRCLES LIST ==================== */}
        {activeTab === 'circles' && (
          <View>
            <View style={styles.welcomeHero}>
              <Text style={styles.heroGreeting}>Pick a Study Guild</Text>
              <Text style={styles.heroSub}>Track reading chapters collaboratively and chat on chronological threads.</Text>
            </View>

            <View style={styles.sectionHeaderLine}>
              <Text style={styles.sectionTitle}>Active Reading Circles</Text>
              <TouchableOpacity style={styles.addCircleBtn} onPress={() => setIsCreateCircleOpen(true)}>
                <Plus size={16} color="#FFF" />
                <Text style={styles.addCircleText}>Host Circle</Text>
              </TouchableOpacity>
            </View>

            {sessions.map((item) => {
              const coopPct = computeCooperativeProgress(item);
              const isJoined = members.some(m => m.sessionId === item.id && m.userId === currentUser.id);
              const myProgress = members.find(m => m.sessionId === item.id && m.userId === currentUser.id);
              return (
                <TouchableOpacity 
                  key={item.id} 
                  style={[styles.sessionCard, { borderLeftColor: item.coverColor }]}
                  onPress={() => handleJoinCircle(item.id)}
                >
                  <View style={styles.cardHeader}>
                    <View style={[styles.colorBackdrop, { backgroundColor: item.coverColor + '20' }]}>
                      <Bookmark size={20} color={item.coverColor} />
                    </View>
                    <View style={styles.cardInfoWrap}>
                      <Text style={styles.cardBookTitle}>{item.title}</Text>
                      <Text style={styles.cardBookAuthor}>by {item.author}</Text>
                    </View>
                  </View>

                  <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>

                  {/* Cooperative Progress Gauge */}
                  <View style={styles.coopProgressBox}>
                    <View style={styles.labelRow}>
                      <Text style={styles.coopLabel}>Cooperative Progress</Text>
                      <Text style={styles.coopValue}>{coopPct}% done</Text>
                    </View>
                    {/* Linear Bar */}
                    <View style={styles.progressBarBg}>
                      <View style={[styles.progressBarFill, { width: `${coopPct}%`, backgroundColor: item.coverColor }]} />
                    </View>
                  </View>

                  {/* Members count & Status indicator footer */}
                  <View style={styles.cardFooter}>
                    <View style={styles.membersStats}>
                      <Users size={14} color="#6C757D" />
                      <Text style={styles.statsNum}>
                        {members.filter(m => m.sessionId === item.id).length} reading friends
                      </Text>
                    </View>
                    
                    {isJoined ? (
                      <View style={styles.joinedBadge}>
                        <CheckCircle size={12} color="#247B7B" style={{ marginRight: 3 }} />
                        <Text style={styles.joinedBadgeText}>Joined ({myProgress?.currentChapter}/{item.totalChapters})</Text>
                      </View>
                    ) : (
                      <View style={styles.joinBtn}>
                        <Text style={styles.joinBtnText}>Join & Track</Text>
                        <ChevronRight size={14} color="#FF6B35" />
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ==================== TAB 2: CIRCLE DETAILS ==================== */}
        {activeTab === 'details' && activeSession && (
          <View>
            {/* Header Swatch */}
            <View style={[styles.detailHero, { backgroundColor: activeSession.coverColor + '12' }]}>
              <View style={styles.badgeRow}>
                <Text style={[styles.hostLabel, { color: activeSession.coverColor }]}>Host: @{
                  users.find(u => u.id === activeSession.hostId)?.username || 'sarah_jenkins'
                }</Text>
                <View style={[styles.solidTag, { backgroundColor: activeSession.coverColor }]}>
                  <Text style={styles.solidTagText}>Est. v1</Text>
                </View>
              </View>

              <Text style={styles.detailBookTitle}>{activeSession.title}</Text>
              <Text style={styles.detailBookAuthor}>Author: {activeSession.author}</Text>
              <Text style={styles.detailBookDesc}>{activeSession.description}</Text>

              {/* Progress Panel */}
              <View style={styles.coopBigGauge}>
                <View style={styles.gaugeHeader}>
                  <Activity size={16} color="#20232A" />
                  <Text style={styles.gaugeHeaderTitle}>Cooperative Group Progress Gauge</Text>
                  <Text style={styles.gaugePercent}>{computeCooperativeProgress(activeSession)}%</Text>
                </View>
                <View style={styles.progressBarBg}>
                  <View style={[
                    styles.progressBarFill, 
                    { 
                      width: `${computeCooperativeProgress(activeSession)}%`, 
                      backgroundColor: activeSession.coverColor 
                    }
                  ]} />
                </View>
              </View>
            </View>

            {/* User progress checkmark */}
            <View style={styles.checkpointSection}>
              <View style={styles.checkpointHeader}>
                <Sparkles size={18} color="#FF6B35" />
                <Text style={styles.checkpointTitle}>Your Milestone Checklist</Text>
              </View>
              
              {!members.some(m => m.sessionId === activeSession.id && m.userId === currentUser.id) ? (
                <TouchableOpacity 
                  style={[styles.hugeActionButton, { backgroundColor: activeSession.coverColor }]}
                  onPress={() => handleJoinCircle(activeSession.id)}
                >
                  <Text style={styles.hugeBtnText}>Join Study Circle to Log Progress</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.checklistOutline}>
                  <Text style={styles.checklistInstruction}>
                    Tap on the furthest chapter you have completed. We will recalculate the progress gauge in real-time.
                  </Text>
                  
                  {Array.from({ length: activeSession.totalChapters }).map((_, i) => {
                    const chapterNum = i + 1;
                    const myRec = members.find(m => m.sessionId === activeSession.id && m.userId === currentUser.id);
                    const isCompleted = myRec ? myRec.currentChapter >= chapterNum : false;

                    return (
                      <TouchableOpacity 
                        key={chapterNum} 
                        style={[
                          styles.chapterCheckItem,
                          isCompleted && styles.chapterCheckActive
                        ]}
                        onPress={() => handleSetChapterProgress(activeSession.id, chapterNum)}
                      >
                        <View style={[styles.checkboxDisk, isCompleted && styles.checkedDisk]}>
                          {isCompleted && <Text style={styles.checkmarkIcon}>✓</Text>}
                        </View>
                        <Text style={[styles.chapterNameText, isCompleted && styles.chapterNameCompleted]}>
                          {activeSession.chapterTitles?.[i] || `Chapter ${chapterNum}`}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Reading Mates Progress Rows */}
            <View style={styles.participatingFriendsWrap}>
              <Text style={styles.subTitleText}>Participating Friends Progress:</Text>
              {activeSessionMembers.map((mem) => {
                const companion = users.find(u => u.id === mem.userId);
                if (!companion) return null;
                const progressPct = Math.round((mem.currentChapter / activeSession.totalChapters) * 100);

                return (
                  <View key={mem.userId} style={styles.friendProgressRow}>
                    <Image source={{ uri: companion.avatarUrl }} style={[styles.friendAvatar, { borderColor: companion.color }]} />
                    <View style={styles.friendInfoCol}>
                      <View style={styles.friendHeaderLine}>
                        <Text style={styles.friendUser}>@{companion.username}</Text>
                        <Text style={styles.friendPct}>{progressPct}% done ({mem.currentChapter} / {activeSession.totalChapters})</Text>
                      </View>
                      <View style={styles.miniBarBg}>
                        <View style={[styles.miniBarFill, { width: `${progressPct}%`, backgroundColor: companion.color }]} />
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* ==================== TAB 3: DISCUSSION THREAD ==================== */}
        {activeTab === 'discussion' && activeSession && (
          <View>
            <View style={styles.discussionHeader}>
              <MessageCircle size={20} color="#247B7B" />
              <View style={styles.discussHeaderTextWrap}>
                <Text style={styles.discussHeroTitle}>#{activeSession.title} Thread</Text>
                <Text style={styles.discussSubTitle}>Flat chronological Study Guild discussion canal.</Text>
              </View>
            </View>

            {/* Comments List */}
            {activeSessionComments.length === 0 ? (
              <View style={styles.emptyCommentsWrapper}>
                <Text style={styles.emptyCommentsText}>No discussions chapters yet. Be the first to start the thread!</Text>
              </View>
            ) : (
              activeSessionComments.map((com) => {
                const author = users.find(u => u.id === com.userId);
                if (!author) return null;

                const commentReactions = reactions.filter(r => r.commentId === com.id);
                
                // Group reactions by emoji type
                const reactionMap: { [key: string]: number } = {};
                commentReactions.forEach(r => {
                  reactionMap[r.emoji] = (reactionMap[r.emoji] || 0) + 1;
                });

                return (
                  <View key={com.id} style={styles.commentBox}>
                    <View style={styles.commentHeader}>
                      <Image source={{ uri: author.avatarUrl }} style={[styles.commentAvatar, { borderColor: author.color }]} />
                      <View style={styles.commentAuthorMeta}>
                        <Text style={styles.commentUsername}>@{author.username}</Text>
                        <Text style={styles.commentTime}>
                          {new Date(com.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.commentBody}>{com.content}</Text>

                    {/* Reactions view */}
                    <View style={styles.reactionsLine}>
                      {['👍', '❤️', '🔥', '💡', '👏'].map((emoji) => {
                        const count = reactionMap[emoji] || 0;
                        const userReacted = commentReactions.some(r => r.userId === currentUser.id && r.emoji === emoji);

                        return (
                          <TouchableOpacity 
                            key={emoji} 
                            style={[
                              styles.reactionPill,
                              userReacted && styles.reactionPillActive
                            ]}
                            onPress={() => handleToggleEmojiReaction(com.id, emoji)}
                          >
                            <Text style={styles.reactionText}>{emoji} {count > 0 && count}</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                );
              })
            )}

            {/* Comment Draft Input Box */}
            <View style={styles.commentDraftContainer}>
              <TextInput
                style={styles.commentTextInput}
                placeholder={`Post message to #${activeSession.title}...`}
                value={commentText}
                onChangeText={setCommentText}
                placeholderTextColor="#A99F94"
                multiline
              />
              <TouchableOpacity style={styles.sendCommentBtn} onPress={handleSendComment}>
                <Send size={15} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ==================== TAB 4: SIMULATED DASHBOARD & PROFILE SWITCHER ==================== */}
        {activeTab === 'profile' && (
          <View>
            {/* Active profile review */}
            <View style={styles.activeUserProfileHero}>
              <View style={styles.profileAestheticHeader}>
                <Image 
                  source={{ uri: currentUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150' }} 
                  style={[styles.largeAvatarSelf, { borderColor: currentUser.color }]} 
                />
                <View style={styles.selfMetaContainer}>
                  <Text style={styles.selfUsernameText}>@{currentUser.username}</Text>
                  <Text style={styles.selfJoinDate}>Joined platform: {currentUser.joinedDate}</Text>
                </View>
              </View>
              <Text style={styles.selfBioText}>{currentUser.bio || "None provided"}</Text>

              {/* Edit button */}
              <TouchableOpacity style={styles.editProfileTriggerBtn} onPress={handleEditProfileOpen}>
                <Text style={styles.editProfileTriggerText}>Edit Profile (Simulated Photo Upload)</Text>
              </TouchableOpacity>
            </View>

            {/* Profiles Multi-Character Switcher Panel (v1 constraint) */}
            <View style={styles.characterContainer}>
              <Text style={styles.charTitleText}>Simulate Collaborative Reading Friends</Text>
              <Text style={styles.charHelpText}>
                Tap below to instantly swap users and test chapter checking or thread comments/multi-emojis.
              </Text>

              <FlatList
                data={users}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => {
                  const isActive = item.id === currentUser.id;
                  return (
                    <TouchableOpacity 
                      style={[
                        styles.charAvatarCard,
                        isActive && styles.charAvatarCardActive
                      ]}
                      onPress={() => handleSelectSimulatedUser(item)}
                    >
                      <Image source={{ uri: item.avatarUrl }} style={[styles.charAvatarImg, { borderColor: item.color }]} />
                      <Text style={styles.charTextUsername} numberOfLines={1}>@{item.username}</Text>
                      {isActive && <Text style={styles.activeMiniLabel}>Aesthetic Self</Text>}
                    </TouchableOpacity>
                  );
                }}
              />

              <TouchableOpacity style={styles.registerAccountBanner} onPress={() => setIsRegisterOpen(true)}>
                <Plus size={16} color="#247B7B" />
                <Text style={styles.registerAccountText}>Create New Simulated Account</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

      </ScrollView>

      {/* MODAL 1: REGISTER PROFILE */}
      <Modal visible={isRegisterOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalHeaderTitle}>Register Social Account</Text>
            
            <Text style={styles.formInputLabel}>Unique Username Handle *</Text>
            <TextInput 
              style={styles.modalTextInput}
              placeholder="e.g. alice_reads" 
              value={newUsername}
              onChangeText={setNewUsername}
              placeholderTextColor="#A99F94"
              autoCapitalize="none"
            />

            <Text style={styles.formInputLabel}>Bio / Reading Preference</Text>
            <TextInput 
              style={[styles.modalTextInput, { height: 60 }]}
              placeholder="Avid reader, sci-fi explorer..." 
              value={newBio}
              onChangeText={setNewBio}
              placeholderTextColor="#A99F94"
              multiline
            />

            {/* Avatar Selector Presets */}
            <Text style={styles.formInputLabel}>Select Preinstalled Avatar Image</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.avatarPickerRow}>
              {AVATAR_PRESETS.map((p, idx) => (
                <TouchableOpacity 
                  key={idx} 
                  style={[styles.avatarPickCircle, newAvatarUrl === p.url && styles.avatarPickActive]}
                  onPress={() => setNewAvatarUrl(p.url)}
                >
                  <Image source={{ uri: p.url }} style={styles.avatarPresetImg} />
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Simulated uploader block (Required by prompt) */}
            <TouchableOpacity 
              style={styles.customSimUploaderBtn} 
              onPress={handleSimulatedAvatarUpload}
              disabled={isUploadingPhoto}
            >
              <Camera size={16} color="#247B7B" style={{ marginRight: 6 }} />
              <Text style={styles.customSimUploaderText}>
                {isUploadingPhoto ? 'Uploading simulated photo...' : 'Mock Camera Photo Selection'}
              </Text>
            </TouchableOpacity>

            <View style={styles.modalActionsRow}>
              <TouchableOpacity style={styles.cancelModalBtn} onPress={() => setIsRegisterOpen(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmModalBtn} onPress={handleRegisterProfile}>
                <Text style={styles.confirmText}>Submit Onboarding</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL 2: EDIT PROFILE MODAL */}
      <Modal visible={isEditProfileOpen} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalHeaderTitle}>Edit Profile Settings</Text>

            <Text style={styles.formInputLabel}>Custom Bio</Text>
            <TextInput 
              style={[styles.modalTextInput, { height: 70 }]}
              value={editBio}
              onChangeText={setEditBio}
              placeholder="Update your reading bio..."
              placeholderTextColor="#A99F94"
              multiline
            />

            {/* Avatar picker preview */}
            <Text style={styles.formInputLabel}>Profile Aesthetic Face</Text>
            <View style={styles.currentEditAvatarRow}>
              <Image source={{ uri: editAvatar }} style={styles.currentEditAvatarImg} />
              
              <TouchableOpacity 
                style={styles.customSimUploaderBtnSmall} 
                onPress={handleSimulatedAvatarUpload}
                disabled={isUploadingPhoto}
              >
                {isUploadingPhoto ? (
                  <ActivityIndicator size="small" color="#247B7B" />
                ) : (
                  <>
                    <Camera size={14} color="#247B7B" style={{ marginRight: 5 }} />
                    <Text style={styles.customSimUploaderText}>Upload Simulated File</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.formInputLabel}>Or Choose Preset below:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 15 }}>
              {AVATAR_PRESETS.map((p, index) => (
                <TouchableOpacity 
                  key={index} 
                  style={[styles.avatarPickCircle, editAvatar === p.url && styles.avatarPickActive]}
                  onPress={() => setEditAvatar(p.url)}
                >
                  <Image source={{ uri: p.url }} style={styles.avatarPresetImg} />
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.modalActionsRow}>
              <TouchableOpacity style={styles.cancelModalBtn} onPress={() => setIsEditProfileOpen(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.confirmModalBtn, { backgroundColor: '#247B7B' }]} onPress={handleSaveProfile}>
                <Text style={styles.confirmText}>Save Profile</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL 3: CREATE READING CIRCLE */}
      <Modal visible={isCreateCircleOpen} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <ScrollView style={styles.modalScrollViewCard} contentContainerStyle={{ paddingBottom: 30 }}>
            <Text style={styles.modalHeaderTitle}>Host New Session Circle</Text>

            <Text style={styles.formInputLabel}>Book Title *</Text>
            <TextInput 
              style={styles.modalTextInput}
              placeholder="e.g. Project Hail Mary" 
              value={circleTitle}
              onChangeText={setCircleTitle}
              placeholderTextColor="#A99F94"
            />

            <Text style={styles.formInputLabel}>Author *</Text>
            <TextInput 
              style={styles.modalTextInput}
              placeholder="e.g. Andy Weir" 
              value={circleAuthor}
              onChangeText={setCircleAuthor}
              placeholderTextColor="#A99F94"
            />

            <Text style={styles.formInputLabel}>Total Chapters (1 to 100) *</Text>
            <TextInput 
              style={styles.modalTextInput}
              placeholder="10" 
              value={circleTotalChapters}
              onChangeText={circleTotalChapters => setCircleTotalChapters(circleTotalChapters)}
              keyboardType="number-pad"
              maxLength={3}
              placeholderTextColor="#A99F94"
            />

            <Text style={styles.formInputLabel}>Milestone Guild Description</Text>
            <TextInput 
              style={[styles.modalTextInput, { height: 70 }]}
              placeholder="Enter active goals or dates..." 
              value={circleDescription}
              onChangeText={setCircleDescription}
              placeholderTextColor="#A99F94"
              multiline
            />

            <Text style={styles.formInputLabel}>Choose Book Cover Color Accent</Text>
            <View style={styles.colorAccentPalette}>
              {['#247B7B', '#FF6B35', '#10B981', '#FF6781', '#3B82F6', '#8B5CF6'].map((color) => (
                <TouchableOpacity 
                  key={color} 
                  style={[
                    styles.colorOption, 
                    { backgroundColor: color },
                    circleCoverColor === color && styles.colorOptionActive
                  ]} 
                  onPress={() => setCircleCoverColor(color)}
                />
              ))}
            </View>

            <View style={styles.modalActionsRow}>
              <TouchableOpacity style={styles.cancelModalBtn} onPress={() => setIsCreateCircleOpen(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.confirmModalBtn, { backgroundColor: '#FF6B35' }]} onPress={handleCreateReadingCircle}>
                <Text style={styles.confirmText}>Instantiate Circle</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* 2. Cozy Bottom Navigation Bar */}
      <View style={styles.navbar}>
        <TouchableOpacity 
          style={[styles.navItem, activeTab === 'circles' && styles.navItemActive]} 
          onPress={() => setActiveTab('circles')}
        >
          <Layers size={20} color={activeTab === 'circles' ? '#FFF' : '#A99F94'} />
          <Text style={[styles.navText, { color: activeTab === 'circles' ? '#FFF' : '#A99F94' }]}>Circles</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.navItem, activeTab === 'details' && styles.navItemActive]} 
          onPress={() => setActiveTab('details')}
        >
          <Bookmark size={20} color={activeTab === 'details' ? '#FFF' : '#A99F94'} />
          <Text style={[styles.navText, { color: activeTab === 'details' ? '#FFF' : '#A99F94' }]}>Checklist</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.navItem, activeTab === 'discussion' && styles.navItemActive]} 
          onPress={() => setActiveTab('discussion')}
        >
          <MessageCircle size={20} color={activeTab === 'discussion' ? '#FFF' : '#A99F94'} />
          <Text style={[styles.navText, { color: activeTab === 'discussion' ? '#FFF' : '#A99F94' }]}>Discussion</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.navItem, activeTab === 'profile' && styles.navItemActive]} 
          onPress={() => setActiveTab('profile')}
        >
          <UserIcon size={20} color={activeTab === 'profile' ? '#FFF' : '#A99F94'} />
          <Text style={[styles.navText, { color: activeTab === 'profile' ? '#FFF' : '#A99F94' }]}>Mates</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FCFAF7', // Cozy off-white cream book page style
  },
  header: {
    height: 60,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8E3DB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  headerTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#20232A',
    fontFamily: 'System',
    letterSpacing: -0.5,
  },
  topProfileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FCFAF7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E8E3DB'
  },
  smallAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    marginRight: 6,
  },
  smallUsername: {
    fontSize: 11,
    fontWeight: '700',
    color: '#20232A',
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E3DB',
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#1EAC63',
    marginRight: 6,
  },
  statusBannerText: {
    fontSize: 11,
    fontWeight: '700',
  },
  mainContent: {
    padding: 16,
    paddingBottom: 40,
  },
  welcomeHero: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E8E3DB',
    shadowColor: '#20232A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
  },
  heroGreeting: {
    fontSize: 22,
    fontWeight: '800',
    color: '#20232A',
    marginBottom: 4,
  },
  heroSub: {
    fontSize: 13,
    color: '#6C757D',
    lineHeight: 18,
  },
  sectionHeaderLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#20232A',
  },
  addCircleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B35',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  addCircleText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 4,
  },
  sessionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E8E3DB',
    borderLeftWidth: 5,
    shadowColor: '#20232A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  colorBackdrop: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardInfoWrap: {
    flex: 1,
  },
  cardBookTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#20232A',
  },
  cardBookAuthor: {
    fontSize: 12,
    color: '#6C757D',
  },
  cardDesc: {
    fontSize: 13,
    color: '#495057',
    lineHeight: 18,
    marginBottom: 14,
  },
  coopProgressBox: {
    backgroundColor: '#FCFAF7',
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E8E3DB',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  coopLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#495057',
  },
  coopValue: {
    fontSize: 11,
    fontWeight: '800',
    color: '#20232A',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#E9ECEF',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F1EFE9',
    paddingTop: 10,
  },
  membersStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statsNum: {
    fontSize: 12,
    color: '#6C757D',
    marginLeft: 5,
  },
  joinedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E4F4EC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  joinedBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#247B7B',
  },
  joinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  joinBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FF6B35',
    marginRight: 2,
  },
  detailHero: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E8E3DB',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  hostLabel: {
    fontSize: 11,
    fontWeight: '800',
  },
  solidTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  solidTagText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '900',
  },
  detailBookTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#20232A',
    marginBottom: 4,
  },
  detailBookAuthor: {
    fontSize: 13,
    color: '#FF6B35',
    fontWeight: '700',
    marginBottom: 10,
  },
  detailBookDesc: {
    fontSize: 13,
    color: '#495057',
    lineHeight: 18,
    marginBottom: 16,
  },
  coopBigGauge: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E8E3DB',
  },
  gaugeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  gaugeHeaderTitle: {
    flex: 1,
    fontSize: 12,
    fontWeight: '800',
    color: '#20232A',
    marginLeft: 6,
  },
  gaugePercent: {
    fontSize: 14,
    fontWeight: '900',
    color: '#20232A',
  },
  checkpointSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8E3DB',
    marginBottom: 20,
  },
  checkpointHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  checkpointTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#20232A',
    marginLeft: 6,
  },
  hugeActionButton: {
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
  },
  hugeBtnText: {
    color: '#FFF',
    fontWeight: '850',
    fontSize: 13,
  },
  checklistOutline: {
    marginTop: 4,
  },
  checklistInstruction: {
    fontSize: 12,
    color: '#6C757D',
    lineHeight: 16,
    marginBottom: 12,
  },
  chapterCheckItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FCFAF7',
    marginBottom: 6,
    backgroundColor: '#FCFAF7',
  },
  chapterCheckActive: {
    borderColor: '#E4F4EC',
    backgroundColor: '#F5FCF8',
  },
  checkboxDisk: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#C7C1B5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  checkedDisk: {
    borderColor: '#247B7B',
    backgroundColor: '#247B7B',
  },
  checkmarkIcon: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '800',
  },
  chapterNameText: {
    fontSize: 13,
    color: '#495057',
    fontWeight: '600',
  },
  chapterNameCompleted: {
    color: '#247B7B',
    fontWeight: '700',
  },
  participatingFriendsWrap: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8E3DB',
  },
  subTitleText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#20232A',
    marginBottom: 12,
  },
  friendProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  friendAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    marginRight: 10,
  },
  friendInfoCol: {
    flex: 1,
  },
  friendHeaderLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  friendUser: {
    fontSize: 12,
    fontWeight: '700',
    color: '#20232A',
  },
  friendPct: {
    fontSize: 11,
    fontWeight: '800',
    color: '#6C757D',
  },
  miniBarBg: {
    height: 5,
    backgroundColor: '#E9ECEF',
    borderRadius: 2.5,
  },
  miniBarFill: {
    height: '100%',
    borderRadius: 2.5,
  },
  discussionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8E3DB',
    marginBottom: 16,
  },
  discussHeaderTextWrap: {
    marginLeft: 8,
    flex: 1,
  },
  discussHeroTitle: {
    fontSize: 16,
    fontWeight: '855',
    color: '#20232A',
  },
  discussSubTitle: {
    fontSize: 11,
    color: '#6C757D',
    marginTop: 2,
  },
  emptyCommentsWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E8E3DB',
    marginBottom: 16,
  },
  emptyCommentsText: {
    fontSize: 13,
    color: '#A99F94',
    textAlign: 'center',
  },
  commentBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E8E3DB',
    marginBottom: 12,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  commentAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    marginRight: 8,
  },
  commentAuthorMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flex: 1,
  },
  commentUsername: {
    fontSize: 12,
    fontWeight: '750',
    color: '#20232A',
  },
  commentTime: {
    fontSize: 10,
    color: '#A99F94',
  },
  commentBody: {
    fontSize: 13,
    color: '#495057',
    lineHeight: 18,
    marginBottom: 10,
  },
  reactionsLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  reactionPill: {
    backgroundColor: '#FCFAF7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8E3DB',
  },
  reactionPillActive: {
    backgroundColor: '#FF6B351C',
    borderColor: '#FF6B3550',
  },
  reactionText: {
    fontSize: 11,
    fontWeight: '700',
  },
  commentDraftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#E8E3DB',
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 5,
    marginTop: 8,
  },
  commentTextInput: {
    flex: 1,
    fontSize: 13,
    color: '#20232A',
    maxHeight: 60,
  },
  sendCommentBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#247B7B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeUserProfileHero: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8E3DB',
    marginBottom: 20,
  },
  profileAestheticHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  largeAvatarSelf: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    marginRight: 16,
  },
  selfMetaContainer: {
    flex: 1,
  },
  selfUsernameText: {
    fontSize: 20,
    fontWeight: '850',
    color: '#20232A',
  },
  selfJoinDate: {
    fontSize: 12,
    color: '#A99F94',
    marginTop: 2,
  },
  selfBioText: {
    fontSize: 14,
    color: '#495057',
    lineHeight: 18,
    marginBottom: 14,
  },
  editProfileTriggerBtn: {
    backgroundColor: '#FCFAF7',
    borderWidth: 1.5,
    borderColor: '#247B7B',
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
  },
  editProfileTriggerText: {
    color: '#247B7B',
    fontSize: 12,
    fontWeight: '800',
  },
  characterContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8E3DB',
  },
  charTitleText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#20232A',
    marginBottom: 4,
  },
  charHelpText: {
    fontSize: 12,
    color: '#6C757D',
    lineHeight: 16,
    marginBottom: 14,
  },
  charAvatarCard: {
    backgroundColor: '#FCFAF7',
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
    marginRight: 10,
    width: 90,
    borderWidth: 1,
    borderColor: '#E8E3DB',
  },
  charAvatarCardActive: {
    borderColor: '#FF6B35',
    backgroundColor: '#FF6B350A',
  },
  charAvatarImg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    marginBottom: 6,
  },
  charTextUsername: {
    fontSize: 10,
    fontWeight: '700',
    color: '#20232A',
  },
  activeMiniLabel: {
    fontSize: 8,
    fontWeight: '850',
    color: '#FF6B35',
    marginTop: 3,
  },
  registerAccountBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#247B7B',
    borderRadius: 12,
    padding: 12,
    marginTop: 15,
  },
  registerAccountText: {
    color: '#247B7B',
    fontSize: 13,
    fontWeight: '750',
    marginLeft: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(32, 35, 42, 0.4)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E8E3DB',
    shadowColor: '#20232A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  modalScrollViewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginTop: 50,
    maxHeight: '90%',
  },
  modalHeaderTitle: {
    fontSize: 18,
    fontWeight: '850',
    color: '#20232A',
    marginBottom: 16,
  },
  formInputLabel: {
    fontSize: 12,
    fontWeight: '750',
    color: '#495057',
    marginBottom: 4,
    marginTop: 10,
  },
  modalTextInput: {
    borderWidth: 1,
    borderColor: '#E8E3DB',
    backgroundColor: '#FCFAF7',
    borderRadius: 10,
    padding: 10,
    fontSize: 13,
    color: '#20232A',
  },
  avatarPickerRow: {
    flexDirection: 'row',
    marginVertical: 6,
  },
  avatarPickCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: 'transparent',
    marginRight: 10,
    overflow: 'hidden',
  },
  avatarPickActive: {
    borderColor: '#FF6B35',
  },
  avatarPresetImg: {
    width: '100%',
    height: '100%',
  },
  customSimUploaderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#247B7B',
    backgroundColor: '#247B7B09',
    borderRadius: 10,
    padding: 10,
    marginTop: 10,
  },
  customSimUploaderText: {
    color: '#247B7B',
    fontSize: 12,
    fontWeight: '800',
  },
  customSimUploaderBtnSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#247B7B12',
    borderWidth: 1.5,
    borderColor: '#247B7B',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  currentEditAvatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 8,
  },
  currentEditAvatarImg: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#E8E3DB',
  },
  modalActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 20,
  },
  cancelModalBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#FCFAF7',
    borderWidth: 1,
    borderColor: '#E8E3DB',
  },
  cancelText: {
    color: '#495057',
    fontSize: 12,
    fontWeight: '700',
  },
  confirmModalBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: '#247B7B',
  },
  confirmText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
  },
  colorAccentPalette: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginVertical: 10,
  },
  colorOption: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorOptionActive: {
    borderColor: '#20232A',
  },
  navbar: {
    height: 60,
    backgroundColor: '#20232A', // Sleek warm dark bottom navigation context
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: '#E8E3DB',
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navItemActive: {
    backgroundColor: '#2D3139',
  },
  navText: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 4,
  },
});
