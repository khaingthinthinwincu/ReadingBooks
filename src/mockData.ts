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
    id: 'usera@gmail.com',
    username: 'alice_reads',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    bio: 'Quantum physics scholar & coffee enthusiast. Happy reading circle!',
    joinedDate: '2026-06-09',
    color: '#FF6781'
  },
  {
    id: 'usera',
    username: 'alice_reads',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    bio: 'Quantum physics scholar & coffee enthusiast. Happy reading circle!',
    joinedDate: '2026-06-09',
    color: '#FF6781'
  },
  {
    id: 'userb@gmail.com',
    username: 'bob_chapters',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    bio: 'History major, marathon reader, and world map visualizer.',
    joinedDate: '2026-06-09',
    color: '#3B82F6'
  },
  {
    id: 'userb',
    username: 'bob_chapters',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    bio: 'History major, marathon reader, and world map visualizer.',
    joinedDate: '2026-06-09',
    color: '#3B82F6'
  },
  {
    id: 'userc@gmail.com',
    username: 'charlie_pages',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    bio: 'Cozy fantasy builder and space-opera pilot.',
    joinedDate: '2026-06-09',
    color: '#10B981'
  },
  {
    id: 'userc',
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
    totalChapters: 12,
    chapterTitles: [
      'Chapter 1: Amnesia and Science',
      'Chapter 2: The Coffin-Ship Voyage',
      'Chapter 3: Looking at the Sun',
      'Chapter 4: Erid and Petrova',
      'Chapter 5: Meeting Rocky',
      'Chapter 6: First Interstellar Handshake',
      'Chapter 7: Zen and the Art of Science',
      'Chapter 8: Xenonite Synthesis',
      'Chapter 9: The Taumoeba Lab',
      'Chapter 10: Cosmic Desolation',
      'Chapter 11: The Bitter Return',
      'Chapter 12: Eridian Skies'
    ],
    description: 'A thrilling sci-fi adventure of survival, mutual friendship, and hardcore physics. Join us as we track Ryland and Rocky trying to save their respective solar systems!',
    targetDate: '2026-07-20',
    coverColor: '#247B7B'
  },
  {
    id: 'session-midnight-library',
    hostId: 'user-elena',
    title: 'The Midnight Library',
    author: 'Matt Haig',
    totalChapters: 10,
    chapterTitles: [
      'Chapter 1: At the Threshold',
      'Chapter 2: The Infinite Shelves',
      'Chapter 3: The Regret Ledger',
      'Chapter 4: Glacial Silence',
      'Chapter 5: Rock Star Trajectory',
      'Chapter 6: Warm Hearth in Australia',
      'Chapter 7: The Vineyard Alternative',
      'Chapter 8: Volcanic Sparks',
      'Chapter 9: Multiverse Burnout',
      'Chapter 10: Choosing Life'
    ],
    description: 'Between life and death there is a library, and within that library, the shelves go on forever. Every book provides a chance to try another life you could have lived.',
    targetDate: '2026-06-30',
    coverColor: '#FF6B35'
  },
  {
    id: 'session-klara-sun',
    hostId: 'user-marcus',
    title: 'Klara and the Sun',
    author: 'Kazuo Ishiguro',
    totalChapters: 6,
    chapterTitles: [
      'Part 1: The Store Window',
      'Part 2: Arrival at Josie’s Home',
      'Part 3: Melancholy of the Fields',
      'Part 4: The Barn Pilgrimage',
      'Part 5: Under the Great Sun’s Grazing',
      'Part 6: Quiet Machine Twilight'
    ],
    description: 'An intriguing story about Klara, an Artificial Friend who observes human emotions and wonders about humanity from her unique vantage point.',
    targetDate: '2026-08-15',
    coverColor: '#FFD166'
  }
];

export const INITIAL_MEMBERS: SessionMember[] = [
  // Project Hail Mary members
  { sessionId: 'session-hail-mary', userId: 'user-sarah', currentChapter: 8, isCompleted: false, joinedAt: '2026-06-01' },
  { sessionId: 'session-hail-mary', userId: 'user-marcus', currentChapter: 5, isCompleted: false, joinedAt: '2026-06-02' },
  { sessionId: 'session-hail-mary', userId: 'user-elena', currentChapter: 12, isCompleted: true, joinedAt: '2026-06-03' },
  { sessionId: 'session-hail-mary', userId: 'usera@gmail.com', currentChapter: 4, isCompleted: false, joinedAt: '2026-06-09' },
  { sessionId: 'session-hail-mary', userId: 'usera', currentChapter: 4, isCompleted: false, joinedAt: '2026-06-09' },

  // Midnight Library members
  { sessionId: 'session-midnight-library', userId: 'user-sarah', currentChapter: 3, isCompleted: false, joinedAt: '2026-06-04' },
  { sessionId: 'session-midnight-library', userId: 'user-elena', currentChapter: 9, isCompleted: false, joinedAt: '2026-06-04' },
  { sessionId: 'session-midnight-library', userId: 'userb@gmail.com', currentChapter: 7, isCompleted: false, joinedAt: '2026-06-09' },
  { sessionId: 'session-midnight-library', userId: 'userb', currentChapter: 7, isCompleted: false, joinedAt: '2026-06-09' },

  // Klara and the Sun members
  { sessionId: 'session-klara-sun', userId: 'user-marcus', currentChapter: 2, isCompleted: false, joinedAt: '2026-06-05' },
  { sessionId: 'session-klara-sun', userId: 'userc@gmail.com', currentChapter: 5, isCompleted: false, joinedAt: '2026-06-09' },
  { sessionId: 'session-klara-sun', userId: 'userc', currentChapter: 5, isCompleted: false, joinedAt: '2026-06-09' }
];

export const INITIAL_COMMENTS: Comment[] = [
  {
    id: 'comment-1',
    sessionId: 'session-hail-mary',
    userId: 'user-marcus',
    content: "The philosophical implications of first contact with Rocky are incredible! Their friendship is so pure, built entirely on science and music.",
    createdAt: '2026-06-08T18:30:00Z'
  },
  {
    id: 'comment-2',
    sessionId: 'session-hail-mary',
    userId: 'user-sarah',
    content: "Absolutely! The xenonite construction and Rocky's musical language are brilliantly thought out. I am currently plotting Rocky's dialogue structure on my tracker!",
    createdAt: '2026-06-08T19:15:00Z'
  },
  {
    id: 'comment-3',
    sessionId: 'session-hail-mary',
    userId: 'user-elena',
    content: "Just finished Chapter 12! Who else was crying at the library/xenonite chamber part? Rocky saving Ryland and vice versa is the epitome of cosmic companion chemistry!",
    createdAt: '2026-06-08T22:45:00Z'
  },
  {
    id: 'comment-a@gmail.com',
    sessionId: 'session-hail-mary',
    userId: 'usera@gmail.com',
    content: "The scientific details are mind-blowing! I literally held my breath through the fuel cell and coordinate system parts. Rocky rules! 🚀",
    createdAt: '2026-06-09T07:11:00Z'
  },
  {
    id: 'comment-a-short',
    sessionId: 'session-hail-mary',
    userId: 'usera',
    content: "The scientific details are mind-blowing! I literally held my breath through the fuel cell and coordinate system parts. Rocky rules! 🚀",
    createdAt: '2026-06-09T07:11:00Z'
  },
  {
    id: 'comment-4',
    sessionId: 'session-midnight-library',
    userId: 'user-elena',
    content: "This book makes me reflect so much on my past choices... What would my 'rock star' or 'vineyard' life have looked like? Such a cozy read.",
    createdAt: '2026-06-07T14:20:00Z'
  },
  {
    id: 'comment-5',
    sessionId: 'session-midnight-library',
    userId: 'user-sarah',
    content: "Nora is a wonderfully relatable protagonist. The Regrets library concept works beautifully to convey self-compassion.",
    createdAt: '2026-06-08T10:05:00Z'
  },
  {
    id: 'comment-b@gmail.com',
    sessionId: 'session-midnight-library',
    userId: 'userb@gmail.com',
    content: "Reading Matt Haig makes me appreciate my existing life more. It's the ultimate comforting book. Highly recommend!",
    createdAt: '2026-06-09T07:15:00Z'
  },
  {
    id: 'comment-c@gmail.com',
    sessionId: 'session-klara-sun',
    userId: 'userc@gmail.com',
    content: "Klara's observations of the sunset and human emotion are so tender. Extremely poetic and heartbreaking.",
    createdAt: '2026-06-09T07:22:00Z'
  }
];

export const INITIAL_REACTIONS: CommentReaction[] = [
  { id: 'react-1', commentId: 'comment-1', userId: 'user-sarah', emoji: '💡' },
  { id: 'react-2', commentId: 'comment-1', userId: 'user-elena', emoji: '🔥' },
  { id: 'react-3', commentId: 'comment-3', userId: 'user-sarah', emoji: '❤️' },
  { id: 'react-4', commentId: 'comment-3', userId: 'user-marcus', emoji: '😭' },
  { id: 'react-5', commentId: 'comment-4', userId: 'user-sarah', emoji: '❤️' }
];
