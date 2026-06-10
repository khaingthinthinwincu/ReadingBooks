import React, { useState } from 'react';
import { Comment, CommentReaction, User } from '../types';
import { Send, Sparkles, MessageSquarePlus } from 'lucide-react';
import { useLanguage } from '../locales/LanguageContext';

interface SessionDiscussionProps {
  sessionId: string;
  comments: Comment[];
  reactions: CommentReaction[];
  users: User[];
  currentUserId: string;
  onAddComment: (content: string) => void;
  onToggleReaction: (commentId: string, emoji: string) => void;
}

const POPULAR_EMOJIS = ['❤️', '👍', '🔥', '💡', '👏', '😭'];

export default function SessionDiscussion({
  sessionId,
  comments,
  reactions,
  users,
  currentUserId,
  onAddComment,
  onToggleReaction
}: SessionDiscussionProps) {
  const { t } = useLanguage();
  const [newCommentText, setNewCommentText] = useState('');

  const getUserForComment = (userId: string): User => {
    const user = users.find(u => u.id === userId);
    if (user) return user;
    return {
      id: userId,
      username: 'anonymous_reader',
      color: '#4A5568',
      joinedDate: '2026-06-01'
    };
  };

  const getReactionsSummary = (commentId: string) => {
    const commentReactions = reactions.filter(r => r.commentId === commentId);
    
    // Group by emoji
    const grouped: { [emoji: string]: { count: number; userHasReacted: boolean } } = {};
    
    POPULAR_EMOJIS.forEach(e => {
      grouped[e] = { count: 0, userHasReacted: false };
    });

    commentReactions.forEach(r => {
      if (!grouped[r.emoji]) {
        grouped[r.emoji] = { count: 0, userHasReacted: false };
      }
      grouped[r.emoji].count += 1;
      if (r.userId === currentUserId) {
        grouped[r.emoji].userHasReacted = true;
      }
    });

    return Object.entries(grouped).filter(([_, info]) => info.count > 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    onAddComment(newCommentText.trim());
    setNewCommentText('');
  };

  const formatCommentDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-3xl border-2 border-brand-border overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-brand-border bg-brand-bg/20 flex items-center gap-3">
        <Sparkles className="w-5 h-5 text-brand-primary animate-pulse" />
        <div>
          <h3 className="font-bold text-brand-text font-heading text-lg">{t('studyGuildTitle')}</h3>
          <p className="text-xs text-gray-500">{t('studyGuildDesc')}</p>
        </div>
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center p-8 h-full text-gray-400 space-y-3">
            <div className="w-14 h-14 bg-brand-bg rounded-2xl flex items-center justify-center text-brand-primary">
              <MessageSquarePlus className="w-8 h-8" />
            </div>
            <p className="font-semibold text-brand-text">{t('noCommentsTitle')}</p>
            <p className="text-xs max-w-xs text-gray-400">{t('noCommentsDesc')}</p>
          </div>
        ) : (
          comments.map((comment) => {
            const commentUser = getUserForComment(comment.userId);
            const summary = getReactionsSummary(comment.id);

            return (
              <div 
                key={comment.id} 
                className={`p-4 rounded-2xl border transition-all duration-150 ${
                  comment.userId === currentUserId 
                    ? 'bg-brand-bg/35 border-brand-primary/20 shadow-xs' 
                    : 'bg-gray-50/70 border-gray-100 hover:border-gray-200'
                }`}
              >
                {/* Author Info */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center font-bold text-xs text-white"
                      style={{ backgroundColor: commentUser.color || '#FF6B35' }}
                    >
                      {commentUser.avatarUrl ? (
                        <img 
                          src={commentUser.avatarUrl} 
                          alt={commentUser.username} 
                          className="w-full h-full object-cover" 
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        commentUser.username.substring(0, 2).toUpperCase()
                      )}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-brand-text">@{commentUser.username}</span>
                      {commentUser.id === currentUserId && (
                        <span className="ml-1.5 px-1.5 py-0.2 bg-brand-primary/10 text-brand-primary rounded-md text-[10px] font-black">
                          {t('youBadge')}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-[10px] text-gray-400 font-medium">
                    {formatCommentDate(comment.createdAt)}
                  </span>
                </div>

                {/* Comment Content */}
                <p className="text-sm font-normal text-brand-text leading-relaxed whitespace-pre-wrap pl-1 mb-3">
                  {comment.content}
                </p>

                {/* Reactions Summary & Reaction Adder */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-dashed border-gray-100">
                  {/* Current Summary Buttons */}
                  {summary.map(([emoji, info]) => (
                    <button
                      key={emoji}
                      onClick={() => onToggleReaction(comment.id, emoji)}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs transition-colors ${
                        (info as any).userHasReacted
                          ? 'bg-brand-accent/40 text-brand-text font-bold border border-brand-accent'
                          : 'bg-gray-100/80 hover:bg-gray-200/90 text-gray-600'
                      }`}
                      title={t('toggleReactionTooltip')}
                    >
                      <span>{emoji}</span>
                      <span className="text-[10px]">{(info as any).count}</span>
                    </button>
                  ))}

                  {/* Curated Dropdown Reaction Triggers */}
                  <span className="text-gray-300 mx-1 text-sm">|</span>
                  <div className="inline-flex gap-1">
                    {POPULAR_EMOJIS.map(emoji => {
                      // Check if user has already reacted with this emoji
                      const userHasReacted = reactions.some(
                        r => r.commentId === comment.id && r.userId === currentUserId && r.emoji === emoji
                      );

                      // Avoid doubling if it's already in the main pill row
                      const isInSummary = summary.some(([e]) => e === emoji);
                      if (isInSummary) return null;

                      return (
                        <button
                          key={emoji}
                          onClick={() => onToggleReaction(comment.id, emoji)}
                          className={`w-6 h-6 flex items-center justify-center rounded-full text-xs opacity-45 hover:opacity-100 hover:scale-115 transition-all hover:bg-brand-bg/40 ${
                            userHasReacted ? 'bg-brand-accent/30 opacity-100 border border-brand-accent' : ''
                          }`}
                          title={t('reactionTooltip', { emoji })}
                        >
                          {emoji}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Input Tray */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-brand-border bg-gray-50 flex gap-2">
        <input
          type="text"
          placeholder={t('inputPlaceholder')}
          value={newCommentText}
          onChange={(e) => setNewCommentText(e.target.value)}
          className="flex-1 px-4 py-2 bg-white border-2 border-brand-border focus:border-brand-primary focus:outline-none rounded-xl text-sm text-brand-text placeholder-gray-400 font-medium"
        />
        <button
          type="submit"
          className="bg-brand-primary hover:bg-brand-primary/95 text-white p-2.5 rounded-xl flex items-center justify-center shadow-md active:scale-95 transition-all text-sm font-bold gap-1 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
