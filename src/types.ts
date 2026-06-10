export interface User {
  id: string;
  username: string;
  avatarUrl?: string;
  bio?: string;
  joinedDate: string;
  color: string;
}

export interface ReadingSession {
  id: string;
  hostId: string;
  title: string;
  author: string;
  totalChapters: number;
  chapterTitles?: string[];
  description?: string;
  targetDate?: string;
  coverColor: string;
}

export interface SessionMember {
  sessionId: string;
  userId: string;
  currentChapter: number;
  isCompleted: boolean;
  joinedAt: string;
}

export interface Comment {
  id: string;
  sessionId: string;
  userId: string;
  content: string;
  createdAt: string;
}

export interface CommentReaction {
  id: string;
  commentId: string;
  userId: string;
  emoji: string;
}
