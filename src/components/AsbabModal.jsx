import { useEffect } from 'react';
import { BookOpen, X } from 'lucide-react';
import { getAsbabMeta } from '../services/asbabApi';
import { CornerFlourish, OrnamentalDivider } from './IslamicPattern';

/**
 * Refined, unobtrusive modal displaying verified Asbab al-Nuzul (English)
 * or authentic Bangla Tafsir & revelation context (Bangla) with attribution.
 */
export default function AsbabModal({
  isOpen,
  onClose,
  surah,
  ayahNumber,
  text,
  translationMode = 'en',
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, [isOpen, onClose]);

  if (!isOpen || !text) return null;

  const isBangla = translationMode === 'bn';
  const meta = getAsbabMeta(translationMode);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020A07]/82 p-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="asbab-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[86vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-[#C9A84C]/40 bg-gradient-to-b from-[#0C261D] via-[#071A14] to-[#04110D] shadow-[0_24px_70px_rgba(0,0,0,0.68),0_0_40px_rgba(201,168,76,0.12)]"
        onClick={(e) => e.stopPropagation()}
      >
        <CornerFlourish position="tl" className="opacity-60" />
        <CornerFlourish position="tr" className="opacity-60" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#C9A84C]/20 px-6 pb-4 pt-6 sm:px-8">
          <div>
            <div
              lang={isBangla ? 'bn' : 'en'}
              className={`mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#E3C567] sm:text-xs ${
                isBangla ? 'font-bangla tracking-normal' : 'uppercase tracking-[0.2em]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <span>{meta.modalHeader}</span>
            </div>
            <h2
              id="asbab-modal-title"
              className="font-serif text-2xl font-semibold text-[#F4ECD8] sm:text-3xl"
            >
              {surah?.englishName} — Ayah {ayahNumber}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#C9A84C]/30 bg-[#051611]/70 p-2 text-[#DDD3BC] transition hover:border-[#E3C567] hover:text-[#F4ECD8]"
            aria-label="Close revelation context modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="emerald-scroll max-h-[60vh] overflow-y-auto px-6 py-5 sm:px-8 sm:py-6">
          <p
            lang={isBangla ? 'bn' : 'en'}
            className={`whitespace-pre-line text-[#F4ECD8]/92 ${
              isBangla
                ? 'quran-bangla text-[clamp(1.05rem,0.55vw+0.88rem,1.3rem)]'
                : 'font-serif text-[clamp(1.1rem,0.6vw+0.9rem,1.35rem)] leading-relaxed'
            }`}
          >
            {text}
          </p>

          <OrnamentalDivider compact opacity={0.4} className="my-5" />

          {meta.note && (
            <p
              lang="bn"
              className="quran-bangla mb-2 text-xs leading-relaxed text-[#E3C567]/80"
            >
              {meta.note}
            </p>
          )}

          <p className="text-xs leading-relaxed tracking-wide text-[#A8B5A8]">
            <span className="font-medium text-[#C9A84C]">
              {isBangla ? 'উৎস: ' : 'Source: '}
            </span>
            <span lang={isBangla ? 'bn' : 'en'} className={isBangla ? 'font-bangla' : ''}>
              {meta.attribution}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
