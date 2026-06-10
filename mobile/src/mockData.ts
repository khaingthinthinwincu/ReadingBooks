import { User, ReadingSession, SessionMember, Comment, CommentReaction } from './types';

export const INITIAL_USERS: User[] = [
  {
    id: 'user-sarah',
    username: 'sarah_jenkins',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    bio: 'Avid sci-fi reader & coffee lover. Book reviewer.',
    joinedDate: '2026-01-10',
    color: '#247B7B'
  },
  {
    id: 'user-marcus',
    username: 'marcus_aurelius',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    bio: 'Always seeking timeless wisdom, ancient history, and thought-provoking novels.',
    joinedDate: '2026-02-15',
    color: '#FF6B35'
  },
  {
    id: 'user-elena',
    username: 'elena_rodriguez',
    avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
    bio: 'Fiction devourer, fantasy builder, and high-energy books discussion leader.',
    joinedDate: '2026-03-01',
    color: '#FFD166'
  },
  {
    id: 'user-alice',
    username: 'alice_reads',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    bio: 'Quantum physics scholar & coffee enthusiast. Happy reading circle!',
    joinedDate: '2026-06-09',
    color: '#FF6781'
  },
  {
    id: 'user-bob',
    username: 'bob_chapters',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    bio: 'History major, marathon reader, and world map visualizer.',
    joinedDate: '2026-06-09',
    color: '#3B82F6'
  },
  {
    id: 'user-charlie',
    username: 'charlie_pages',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    bio: 'Cozy fantasy builder and space-opera pilot.',
    joinedDate: '2026-06-09',
    color: '#10B981'
  }
];

export const INITIAL_SESSIONS: ReadingSession[] = [
  {
    id: 'session-hail-mary',
    hostId: 'user-sarah',
    title: 'Project Hail Mary',
    author: 'Andy Weir',
    totalChapters: 8,
    chapterTitles: [
      'Chapter 1: Amnesia and Science',
      'Chapter 2: The Coffin-Ship Voyage',
      'Chapter 3: Looking at the Sun',
      'Chapter 4: Erid and Petrova',
      'Chapter 5: Meeting Rocky',
      'Chapter 6: First Interstellar Handshake',
      'Chapter 7: Zen and the Science',
      'Chapter 8: Xenonite Synthesis'
    ],
    description: 'A thrilling sci-fi adventure of survival, mutual friendship, and hardcore physics. Join us as we track Ryland and Rocky trying to save their respective solar systems!',
    targetDate: '2026-07-20',
    coverColor: '#247B7B'
  },
  {
    id: 'session-dune',
    hostId: 'user-marcus',
    title: 'Dune (Book 1)',
    author: 'Frank Herbert',
    totalChapters: 6,
    chapterTitles: [
      'Chapter 1: Arrakis Planet',
      'Chapter 2: Gom Jabbar Test',
      'Chapter 3: Leaving Caladan',
      'Chapter 4: House Atreides Arrival',
      'Chapter 5: Shadout Mapes Warning',
      'Chapter 6: Harkonnen Betrayal'
    ],
    description: 'The monumental desert epic of spice, messiahs, and political intrigue. We will be studying the rise of Paul Atreides.',
    targetDate: '2026-08-15',
    coverColor: '#FF6B35'
  },
  {
    id: 'session-hobbit',
    hostId: 'user-elena',
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    totalChapters: 5,
    chapterTitles: [
      'Chapter 1: An Unexpected Party',
      'Chapter 2: Roast Mutton',
      'Chapter 3: A Short Rest',
      'Chapter 4: Over Hill and Under Hill',
      'Chapter 5: Riddles in the Dark'
    ],
    description: 'In a hole in the ground there lived a hobbit. Join us for cozy reading around the fireplace of Bilbo Baggins\' high adventure.',
    targetDate: '2026-06-30',
    coverColor: '#10B981'
  }
];

export const INITIAL_MEMBERS: SessionMember[] = [
  {
    sessionId: 'session-hail-mary',
    userId: 'user-sarah',
    currentChapter: 5,
    isCompleted: false,
    joinedAt: '2026-06-09T09:00:00Z'
  },
  {
    sessionId: 'session-hail-mary',
    userId: 'user-marcus',
    currentChapter: 3,
    isCompleted: false,
    joinedAt: '2026-06-09T09:10:00Z'
  },
  {
    sessionId: 'session-hail-mary',
    userId: 'user-elena',
    currentChapter: 8,
    isCompleted: true,
    joinedAt: '2026-06-09T09:15:00Z'
  },
  {
    sessionId: 'session-dune',
    userId: 'user-marcus',
    currentChapter: 4,
    isCompleted: false,
    joinedAt: '2026-06-09T09:05:00Z'
  },
  {
    sessionId: 'session-dune',
    userId: 'user-alice',
    currentChapter: 2,
    isCompleted: false,
    joinedAt: '2026-06-09T09:25:00Z'
  }
];

export const INITIAL_COMMENTS: Comment[] = [
  {
    id: 'comment-1',
    sessionId: 'session-hail-mary',
    userId: 'user-sarah',
    content: 'Just finished Chapter 4. Erid is such an amazing star system, Andy Weir does fantastic science-backed world-building!',
    createdAt: '2026-06-09T09:20:00Z'
  },
  {
    id: 'comment-2',
    sessionId: 'session-hail-mary',
    userId: 'user-marcus',
    content: 'I agree. Rocky is the absolute best character. The way they communicate using chords and sound is brilliant.',
    createdAt: '2026-06-09T09:22:00Z'
  },
  {
    id: 'comment-3',
    sessionId: 'session-dune',
    userId: 'user-marcus',
    content: 'The Gom Jabbar scene is so intense! The tension between Paul and Reverend Mother Gaius Helen Mohiam is masterfully written.',
    createdAt: '2026-06-09T09:12:00Z'
  }
];

export const INITIAL_REACTIONS: CommentReaction[] = [
  {
    id: 'react-1',
    commentId: 'comment-1',
    userId: 'user-marcus',
    emoji: '🔥'
  },
  {
    id: 'react-2',
    commentId: 'comment-1',
    userId: 'user-elena',
    emoji: '❤️'
  },
  {
    id: 'react-3',
    commentId: 'comment-2',
    userId: 'user-sarah',
    emoji: '👍'
  }
];
