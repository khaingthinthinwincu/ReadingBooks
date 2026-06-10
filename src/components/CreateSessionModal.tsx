import React, { useState } from 'react';
import { ReadingSession } from '../types';
import { useLanguage } from '../locales/LanguageContext';

interface CreateSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (newSession: Omit<ReadingSession, 'id' | 'hostId'> & { id?: string }) => void;
}

const COLOR_SWATCHES = [
  { value: '#247B7B', label: 'Forest Teal' },
  { value: '#FF6B35', label: 'Warm Pumpkin' },
  { value: '#FFD166', label: 'Sunny Yellow' },
  { value: '#4A5568', label: 'Slate Charcoal' },
  { value: '#E28413', label: 'Rich Terracotta' },
  { value: '#8D5B4C', label: 'Leather Crimson' },
  { value: '#54478C', label: 'Mystic Indigo' }
];

export default function CreateSessionModal({ isOpen, onClose, onCreate }: CreateSessionModalProps) {
  const { t } = useLanguage();
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [totalChapters, setTotalChapters] = useState(10);
  const [customChaptersText, setCustomChaptersText] = useState('');
  const [description, setDescription] = useState('');
  const [targetDate, setTargetDate] = useState(() => {
    // Default to 1-month from now
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().split('T')[0];
  });
  const [coverColor, setCoverColor] = useState('#247B7B');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError(t('titleRequiredErr'));
      return;
    }
    if (!author.trim()) {
      setError(t('authorRequiredErr'));
      return;
    }
    if (totalChapters <= 0 || totalChapters > 100) {
      setError(t('totalChaptersRangeErr'));
      return;
    }

    // Generate individual chapter names based on the list or defaults
    const cleanedChaptersText = customChaptersText.trim();
    let chapterTitles: string[] = [];
    if (cleanedChaptersText) {
      chapterTitles = cleanedChaptersText
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);
    }

    // fallback or fill to match totalChapters
    if (chapterTitles.length < totalChapters) {
      const existingLen = chapterTitles.length;
      for (let i = existingLen + 1; i <= totalChapters; i++) {
        chapterTitles.push(t('chBadge', { current: i }));
      }
    } else if (chapterTitles.length > totalChapters) {
      chapterTitles = chapterTitles.slice(0, totalChapters);
    }

    onCreate({
      title: title.trim(),
      author: author.trim(),
      totalChapters,
      chapterTitles,
      description: description.trim() || undefined,
      targetDate,
      coverColor
    });

    // Reset fields
    setTitle('');
    setAuthor('');
    setTotalChapters(10);
    setCustomChaptersText('');
    setDescription('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="w-full max-w-lg p-8 bg-white border-2 border-brand-border rounded-3xl shadow-xl my-8 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold font-heading text-brand-text">{t('startSessionHeader')}</h2>
          <button 
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-brand-primary rounded-full transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 text-sm text-[#D9383A] bg-red-50 border border-red-200 rounded-xl font-medium">
              ⚠️ {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-xs font-bold text-gray-700 uppercase tracking-wider">{t('bookTitleLabel')}</label>
              <input
                type="text"
                required
                placeholder={t('bookTitlePlaceholder')}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 bg-brand-bg/40 border-2 border-[#E9ECEF] focus:border-brand-primary focus:outline-none rounded-xl text-brand-text text-sm font-medium"
              />
            </div>

            <div>
              <label className="block mb-1 text-xs font-bold text-gray-700 uppercase tracking-wider">{t('authorLabel')}</label>
              <input
                type="text"
                required
                placeholder={t('authorPlaceholder')}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-3 py-2 bg-brand-bg/40 border-2 border-[#E9ECEF] focus:border-brand-primary focus:outline-none rounded-xl text-brand-text text-sm font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-xs font-bold text-gray-700 uppercase tracking-wider">{t('totalChaptersLabel')}</label>
              <input
                type="number"
                min={1}
                max={100}
                required
                value={totalChapters}
                onChange={(e) => setTotalChapters(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-brand-bg/40 border-2 border-[#E9ECEF] focus:border-brand-primary focus:outline-none rounded-xl text-brand-text text-sm font-medium"
              />
            </div>

            <div>
              <label className="block mb-1 text-xs font-bold text-gray-700 uppercase tracking-wider">{t('targetDateLabel')}</label>
              <input
                type="date"
                required
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full px-3 py-2 bg-brand-bg/40 border-2 border-[#E9ECEF] focus:border-brand-primary focus:outline-none rounded-xl text-brand-text text-sm font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-xs font-bold text-gray-700 uppercase tracking-wider">
              {t('customChapterTitlesLabel')}
            </label>
            <textarea
              placeholder={t('customChapterTitlesPlaceholder')}
              rows={3}
              value={customChaptersText}
              onChange={(e) => setCustomChaptersText(e.target.value)}
              className="w-full px-3 py-2 bg-brand-bg/40 border-2 border-[#E9ECEF] focus:border-brand-primary focus:outline-none rounded-xl text-brand-text text-xs font-mono"
            />
          </div>

          <div>
            <label className="block mb-1 text-xs font-bold text-gray-700 uppercase tracking-wider">{t('sessionDescriptionLabel')}</label>
            <textarea
              placeholder={t('sessionDescriptionPlaceholder')}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 bg-brand-bg/40 border-2 border-[#E9ECEF] focus:border-brand-primary focus:outline-none rounded-xl text-brand-text text-xs"
            />
          </div>

          <div>
            <label className="block mb-1.5 text-xs font-bold text-gray-700 uppercase tracking-wider">{t('themeCoverColorLabel')}</label>
            <div className="flex flex-wrap gap-2">
              {COLOR_SWATCHES.map((col) => (
                <button
                  type="button"
                  key={col.value}
                  onClick={() => setCoverColor(col.value)}
                  style={{ backgroundColor: col.value }}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg border-2 text-white shadow-xs transition-all ${
                    coverColor === col.value 
                      ? 'ring-2 ring-brand-primary border-white scale-105 font-bold font-heading' 
                      : 'border-transparent opacity-85 hover:opacity-100 hover:scale-102'
                  }`}
                >
                  {col.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 font-semibold text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
            >
              {t('cancel')}
            </button>
            <button
              type="submit"
              className="flex-1 py-3 font-extrabold text-white bg-brand-primary hover:bg-brand-primary/95 shadow-md hover:shadow-lg transition-all rounded-xl"
            >
              {t('launchSessionBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
