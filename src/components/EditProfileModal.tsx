import React, { useState, useEffect, useRef } from 'react';
import { User } from '../types';
import { supabase } from '../supabase';
import { Upload, Loader2, Check } from 'lucide-react';
import { useLanguage } from '../locales/LanguageContext';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  onUpdate: (updatedUser: User) => void;
}

const AVATAR_PRESETS = [
  { url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150', label: 'Elegance' },
  { url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', label: 'Classic' },
  { url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150', label: 'Artistic' },
  { url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', label: 'Scholarly' },
  { url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', label: 'Warmth' }
];

const COLOR_PRESETS = [
  '#FF6B35', // Vibrant Orange
  '#247B7B', // Deep Marine Teal
  '#FFD166', // Sunflower Yellow
  '#54478C', // Violet Blue
  '#2C3047', // Midnight Slate
  '#06D6A0', // Emerald Green
  '#FF6781', // Rose Pink
  '#3B82F6'  // Azure Blue
];

export default function EditProfileModal({ isOpen, onClose, currentUser, onUpdate }: EditProfileModalProps) {
  const { t } = useLanguage();
  const [username, setUsername] = useState(currentUser.username);
  const [bio, setBio] = useState(currentUser.bio || '');
  const [color, setColor] = useState(currentUser.color);
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl || AVATAR_PRESETS[0].url);
  const [error, setError] = useState('');

  // Custom File Upload states
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    // Validate type is image
    if (!file.type.startsWith('image/')) {
      setUploadError(t('uploadInvalidTypeErr'));
      return;
    }

    // Limit size is 5MB
    if (file.size > 5 * 1024 * 1024) {
      setUploadError(t('uploadLimitErr'));
      return;
    }

    setIsUploading(true);
    setUploadError('');

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${currentUser.id}-${Date.now()}.${fileExt}`;
      const filePath = `user-avatars/${fileName}`;

      const { data, error: uploadErr } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadErr) {
        throw uploadErr;
      }

      // Retrieve public URL
      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      if (!urlData || !urlData.publicUrl) {
        throw new Error(t('uploadSuccessUrlErr'));
      }

      setAvatarUrl(urlData.publicUrl);
    } catch (err: any) {
      console.error('Error uploading file to Supabase Storage:', err);
      setUploadError(
        `${t('uploadFailedPrefix')} ${err.message || err}. ${t('uploadFailedBucketTip')}`
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  // Sync state when active user switches
  useEffect(() => {
    if (isOpen) {
      setUsername(currentUser.username);
      setBio(currentUser.bio || '');
      setColor(currentUser.color);
      setAvatarUrl(currentUser.avatarUrl || AVATAR_PRESETS[0].url);
      setError('');
    }
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const formattedUsername = username.trim().toLowerCase().replace(/\s+/g, '_');
    
    if (!formattedUsername) {
      setError(t('usernameBlankErr'));
      return;
    }

    const updated: User = {
      ...currentUser,
      username: formattedUsername,
      avatarUrl,
      bio: bio.trim() || undefined,
      color
    };

    onUpdate(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-205">
      <div className="w-full max-w-md p-8 bg-white border-2 border-brand-border rounded-3xl shadow-xl animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-black font-heading text-brand-text">{t('editProfileHeader')}</h2>
            <p className="text-[11px] text-gray-400 font-extrabold uppercase mt-0.5 tracking-wider">{t('editProfileSubHeader')}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-brand-primary hover:bg-gray-100 rounded-full transition-all"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="p-3 text-sm text-[#D9383A] bg-red-50 border border-red-200 rounded-xl font-medium">
              ⚠️ {error}
            </div>
          )}

          <div>
            <label className="block mb-2 text-sm font-bold text-brand-text">{t('displayUsernameLabel')}</label>
            <input
              type="text"
              required
              placeholder="e.g. jennie_reads"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 bg-brand-bg/50 border-2 border-[#E9ECEF] focus:border-brand-primary focus:outline-none rounded-xl text-brand-text font-bold"
            />
            <p className="mt-1 text-xs text-gray-500">{t('displayUsernameDesc')}</p>
          </div>

          <div>
            <label className="block mb-2 text-sm font-bold text-brand-text font-sans">{t('selectAvatarStyle')}</label>
            <div className="flex gap-3 overflow-x-auto pb-1 items-center mb-3">
              {AVATAR_PRESETS.map((av) => (
                <button
                  type="button"
                  key={av.url}
                  onClick={() => setAvatarUrl(av.url)}
                  className={`relative flex-shrink-0 w-12 h-12 rounded-full overflow-hidden border-2 transition-all ${
                    avatarUrl === av.url ? 'border-brand-primary scale-110 shadow-md' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={av.url} alt={av.label} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </button>
              ))}

              {/* Show custom uploaded avatar if active & not matching a preset */}
              {!AVATAR_PRESETS.some(preset => preset.url === avatarUrl) && (
                <div className="relative flex-shrink-0 w-12 h-12 rounded-full overflow-hidden border-2 border-brand-primary scale-110 shadow-md bg-brand-bg">
                  <img src={avatarUrl} alt="custom avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                </div>
              )}
            </div>

            {/* Custom Drag & Drop Field */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={triggerFileSelect}
              className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${
                isDragging 
                  ? 'border-brand-primary bg-brand-primary/10' 
                  : 'border-[#E9ECEF] hover:border-brand-primary/50 bg-brand-bg/30'
              }`}
            >
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
              />
              
              {isUploading ? (
                <div className="flex flex-col items-center justify-center py-2 space-y-2">
                  <Loader2 className="w-6 h-6 text-brand-primary animate-spin" />
                  <p className="text-xs text-brand-primary font-bold">{t('uploadingToSupabase')}</p>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-1 space-y-1">
                  <Upload className="w-5 h-5 text-gray-400" />
                  <p className="text-xs text-brand-text font-bold">{t('dragDropBrowse')} <span className="text-brand-primary font-black underline">{t('browseBtnLabel')}</span></p>
                  <p className="text-[10px] text-gray-400 font-medium">{t('uploadSupportMsg')}</p>
                </div>
              )}
            </div>

            {uploadError && (
              <div className="mt-2 p-2.5 text-xs text-[#D9383A] bg-red-50 border border-red-100 rounded-lg">
                ⚠️ {uploadError}
              </div>
            )}
          </div>

          <div>
            <label className="block mb-2 text-sm font-bold text-brand-text">{t('signatureColorAccent')}</label>
            <div className="flex gap-2 flex-wrap">
              {COLOR_PRESETS.map((col) => (
                <button
                  type="button"
                  key={col}
                  onClick={() => setColor(col)}
                  style={{ backgroundColor: col }}
                  className={`w-8 h-8 rounded-full border-2 transition-transform ${
                    color === col ? 'border-brand-text scale-115 rotate-12' : 'border-transparent hover:scale-105'
                  }`}
                  aria-label={col}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block mb-2 text-sm font-bold text-brand-text">{t('aboutProfileBio')}</label>
            <textarea
              placeholder={t('aboutProfilePlaceholder')}
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={160}
              className="w-full px-4 py-3 bg-brand-bg/50 border-2 border-[#E9ECEF] focus:border-brand-primary focus:outline-none rounded-xl text-brand-text text-sm resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 font-semibold text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="flex-1 py-3 font-bold text-white bg-brand-primary hover:bg-brand-primary/95 shadow-md hover:shadow-lg transition-transform active:scale-98 rounded-xl"
            >
              {t('saveProfileChangesBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
