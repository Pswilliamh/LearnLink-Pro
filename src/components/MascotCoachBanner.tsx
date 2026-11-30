import React, { useState } from 'react';
import { Volume2, Sparkles, Compass, CheckCircle2 } from 'lucide-react';
import { MASCOT_IMAGE_URL, DialectOption } from '../data/curriculum';
import { speakTextWithFallback } from '../utils/speechUtils';

interface MascotCoachBannerProps {
  message: string;
  subMessage?: string;
  activeDialect: DialectOption;
  isOffline: boolean;
  onCelebrateClick?: () => void;
  streakDays: number;
  xpTotal: number;
}

export const MascotCoachBanner: React.FC<MascotCoachBannerProps> = ({
  message,
  subMessage,
  activeDialect,
  isOffline,
  onCelebrateClick,
  streakDays,
  xpTotal,
}) => {
  const [imgError, setImgError] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const handleSpeakEncouragement = () => {
    if (isSpeaking) return;
    speakTextWithFallback({
      text: message,
      bcp47: activeDialect.bcp47,
      isOffline,
      voiceName: 'Kore',
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
    });
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
      <div className="flex items-start sm:items-center gap-4">
        {/* Resilient Mascot Avatar Slot with Zero-Broken-Image Fallback */}
        <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-amber-500/70 bg-gradient-to-br from-blue-950 via-blue-900 to-amber-700 shrink-0 flex items-center justify-center shadow-xs">
          {!imgError ? (
            <img
              src={MASCOT_IMAGE_URL}
              alt="Arka the Royal Garuda Language Guide"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <Compass className="w-9 h-9 text-amber-300" />
          )}
        </div>

        <div className="space-y-1.5">
          {/* Unboxed clean metadata line (Zero-Pill Discipline) */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
            <span className="text-blue-900 font-semibold">
              Arka · Royal Garuda Guide
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeDialect.name}</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-700 font-mono-tabular">
              {streakDays} Day Streak · {xpTotal.toLocaleString()} XP
            </span>
          </div>

          <p className="text-slate-900 font-medium text-sm sm:text-base leading-snug max-w-3xl">
            “{message}”
          </p>

          {subMessage && (
            <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
              {subMessage}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 self-end md:self-center shrink-0">
        <button
          onClick={handleSpeakEncouragement}
          disabled={isSpeaking}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold text-blue-900 hover:bg-blue-50 hover:border-blue-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          <Volume2 className={`w-4 h-4 text-amber-600 ${isSpeaking ? 'animate-bounce' : ''}`} />
          {isSpeaking ? 'Arka Speaking...' : 'Hear Arka'}
        </button>

        {onCelebrateClick && (
          <button
            onClick={onCelebrateClick}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-900 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Celebrate Milestone
          </button>
        )}
      </div>
    </div>
  );
};

interface CelebrationModalProps {
  isOpen: boolean;
  title: string;
  subtitle: string;
  xpEarned: number;
  accuracyScore?: number;
  mascotQuote: string;
  onClose: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  isOpen,
  title,
  subtitle,
  xpEarned,
  accuracyScore,
  mascotQuote,
  onClose,
}) => {
  const [imgError, setImgError] = useState(false);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-white border border-amber-300 p-6 sm:p-8 shadow-2xl text-center space-y-5">
        <div className="mx-auto w-24 h-24 rounded-2xl overflow-hidden border-2 border-amber-500 shadow-md bg-blue-950 flex items-center justify-center">
          {!imgError ? (
            <img
              src={MASCOT_IMAGE_URL}
              alt="Arka the Royal Garuda celebrating your milestone"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <CheckCircle2 className="w-12 h-12 text-amber-400" />
          )}
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-amber-700">
            Luar Biasa · Lesson Complete & Achievement Unlocked
          </div>
          <h3 className="text-2xl font-bold text-slate-900 font-display">
            {title}
          </h3>
          <p className="text-sm text-slate-600">{subtitle}</p>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-b border-slate-100 py-4">
          <div>
            <div className="text-xs text-slate-500">Reward Earned</div>
            <div className="text-xl font-bold text-amber-600 font-mono-tabular">
              +{xpEarned} XP
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Pronunciation Clarity</div>
            <div className="text-xl font-bold text-blue-900 font-mono-tabular">
              {accuracyScore !== undefined ? `${accuracyScore}%` : 'Verified'}
            </div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-700 italic leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
          “{mascotQuote}”
        </p>

        <button
          onClick={onClose}
          className="w-full py-2.5 px-4 rounded-xl bg-blue-900 text-white font-semibold text-sm hover:bg-blue-800 transition-colors cursor-pointer"
        >
          Continue Learning Journey
        </button>
      </div>
    </div>
  );
};
