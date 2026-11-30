import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  ExternalLink,
  ArrowRight,
  Compass,
  FolderOpen,
  SkipForward,
  Film,
} from 'lucide-react';
import {
  HERO_LEARNLINK_URL,
  SCENE_HOME_URL,
  SCENE_SCHOOL_URL,
  SCENE_AIRPORT_URL,
  SCENARIO_BUSINESS_URL,
  SCENARIO_TRAVEL_URL,
  MASCOT_IMAGE_URL,
  DialectOption,
} from '../data/curriculum';
import {
  speakTextWithFallback,
  stopActiveSpeechPlayback,
} from '../utils/speechUtils';

export const PROMO_DRIVE_FOLDER_ID = '1qqyaIRNxdxH55fvy7Qkf4pDSTKP0TIkc';
export const PROMO_DRIVE_FOLDER_URL = `https://drive.google.com/drive/folders/${PROMO_DRIVE_FOLDER_ID}`;
export const PROMO_DRIVE_EMBED_URL = `https://drive.google.com/embeddedfolderview?id=${PROMO_DRIVE_FOLDER_ID}#grid`;

interface PromoReelScene {
  id: string;
  tag: string;
  title: string;
  captionEn: string;
  captionId: string;
  imageUrl: string;
  narrationText: string;
  narrationLang: 'en-US' | 'id-ID';
}

const PROMO_REEL_SCENES: PromoReelScene[] = [
  {
    id: 'reel-intro',
    tag: '01 · Flagship Bidirectional Studio',
    title: 'Welcome to LearnLink Pro',
    captionEn:
      'Bidirectional English and Bahasa Indonesia mastery—speak naturally as every word highlights in royal blue and gold.',
    captionId:
      'Selamat datang di LearnLink Pro—studio belajar dua arah Bahasa Inggris dan Bahasa Indonesia dengan sorotan kata langsung.',
    imageUrl: HERO_LEARNLINK_URL,
    narrationText:
      'Welcome to LearnLink Pro. Master both English and Bahasa Indonesia with live word-by-word pronunciation highlighting.',
    narrationLang: 'en-US',
  },
  {
    id: 'reel-home',
    tag: '02 · At Home & Family Life',
    title: 'Warm Everyday Household Conversations',
    captionEn:
      'Practice morning breakfast routines, hosting family, and daily conversations at home.',
    captionId:
      'Selamat pagi semuanya. Sarapan sudah siap di meja makan, mari kita mulai hari ini bersama.',
    imageUrl: SCENE_HOME_URL,
    narrationText:
      'Selamat pagi semuanya. Sarapan sudah siap di meja makan.',
    narrationLang: 'id-ID',
  },
  {
    id: 'reel-school',
    tag: '03 · School & University',
    title: 'Classroom Seminars & Group Study',
    captionEn:
      'Build academic confidence asking professors questions and leading team presentations.',
    captionId:
      'Permisi Pak, bolehkah saya bertanya tentang proyek presentasi kelompok minggu depan?',
    imageUrl: SCENE_SCHOOL_URL,
    narrationText:
      'Permisi Pak, bolehkah saya bertanya tentang tugas kelompok minggu depan?',
    narrationLang: 'id-ID',
  },
  {
    id: 'reel-airport',
    tag: '04 · International Airport & Transit',
    title: 'Seamless Check-In & Boarding Gates',
    captionEn:
      'Navigate international flights, baggage drop, passport control, and departure gates effortlessly.',
    captionId:
      'Excuse me, my connecting flight leaves from Gate B twenty-four in forty minutes.',
    imageUrl: SCENE_AIRPORT_URL,
    narrationText:
      'Excuse me, my connecting flight leaves from Gate B twenty-four in forty minutes.',
    narrationLang: 'en-US',
  },
  {
    id: 'reel-biz-travel',
    tag: '05 · Business & Archipelago Travel',
    title: 'From Executive Boardrooms to Island Harbors',
    captionEn:
      'Switch between formal executive meetings, coastal harbors, and offline traveler packs anytime.',
    captionId:
      'Dari ruang rapat eksekutif di Jakarta hingga pelabuhan nusantara—berlatih kapan saja bahkan tanpa internet.',
    imageUrl: SCENARIO_BUSINESS_URL,
    narrationText:
      'From executive boardrooms to coastal harbors, LearnLink Pro goes wherever you travel.',
    narrationLang: 'en-US',
  },
];

// Extract Google Drive file ID if the user pastes a direct Google Drive file link
function extractDriveFileId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const fileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch && fileMatch[1]) return fileMatch[1];
  const idParamMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (idParamMatch && idParamMatch[1]) return idParamMatch[1];
  if (/^[a-zA-Z0-9_-]{25,}$/.test(trimmed) && trimmed !== PROMO_DRIVE_FOLDER_ID) {
    return trimmed;
  }
  return null;
}

interface LandingShowcaseProps {
  onEnterStudio: () => void;
  activeDialect: DialectOption;
  isOffline: boolean;
}

export const LandingShowcase: React.FC<LandingShowcaseProps> = ({
  onEnterStudio,
  isOffline,
}) => {
  const [playerMode, setPlayerMode] = useState<
    'interactive-reel' | 'drive-vault' | 'direct-video'
  >('interactive-reel');

  const [isPlayingReel, setIsPlayingReel] = useState<boolean>(false);
  const [currentSlideIdx, setCurrentSlideIdx] = useState<number>(0);
  const [slideProgress, setSlideProgress] = useState<number>(0);
  const [voiceNarrationOn, setVoiceNarrationOn] = useState<boolean>(true);
  const [customVideoUrl, setCustomVideoUrl] = useState<string>('');
  const [mascotImgError, setMascotImgError] = useState<boolean>(false);
  const [slideImgError, setSlideImgError] = useState<boolean>(false);
  const [isSpeakingWelcome, setIsSpeakingWelcome] = useState<boolean>(false);

  const timerRef = useRef<number | null>(null);
  const currentScene = PROMO_REEL_SCENES[currentSlideIdx];

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      stopActiveSpeechPlayback();
    };
  }, []);

  // Trigger narration when slide changes while playing
  useEffect(() => {
    setSlideImgError(false);
    if (isPlayingReel && voiceNarrationOn) {
      speakTextWithFallback({
        text: currentScene.narrationText,
        bcp47: currentScene.narrationLang,
        isOffline,
        rate: 0.96,
      });
    }
  }, [currentSlideIdx, isPlayingReel]);

  // Slide progress ticker
  useEffect(() => {
    if (!isPlayingReel) {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    timerRef.current = window.setInterval(() => {
      setSlideProgress((prev) => {
        if (prev >= 100) {
          setCurrentSlideIdx((idx) => (idx + 1) % PROMO_REEL_SCENES.length);
          return 0;
        }
        return prev + 2;
      });
    }, 140);

    return () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isPlayingReel]);

  const handleTogglePlayReel = () => {
    if (isPlayingReel) {
      setIsPlayingReel(false);
      stopActiveSpeechPlayback();
    } else {
      setIsPlayingReel(true);
    }
  };

  const handleNextSlide = () => {
    stopActiveSpeechPlayback();
    setSlideProgress(0);
    setCurrentSlideIdx((idx) => (idx + 1) % PROMO_REEL_SCENES.length);
  };

  const handleSpeakWelcomeGreeting = () => {
    if (isSpeakingWelcome) {
      stopActiveSpeechPlayback();
      setIsSpeakingWelcome(false);
      return;
    }
    speakTextWithFallback({
      text: 'Selamat datang di LearnLink Pro! Welcome to your bidirectional English and Bahasa Indonesia speaking studio. Enjoy our promo video showcase, then click Enter Speaking Studio below to begin.',
      bcp47: 'en-US',
      isOffline,
      rate: 0.96,
      onStart: () => setIsSpeakingWelcome(true),
      onEnd: () => setIsSpeakingWelcome(false),
    });
  };

  const driveFileId = extractDriveFileId(customVideoUrl);

  return (
    <div className="min-h-[calc(100vh-76px)] flex flex-col justify-between max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-8">
      {/* 1. TOP ZONE: App Name & Clean Editorial Proposition */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-amber-700">
          <span>Bidirectional Bilingual Studio</span>
          <span aria-hidden="true">·</span>
          <span>English ⇄ Bahasa Indonesia</span>
          <span aria-hidden="true">·</span>
          <span>Live Word-by-Word Highlighting</span>
        </div>

        <h1
          className="font-bold text-blue-950 font-display tracking-tight text-balance"
          style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.1 }}
        >
          LearnLink Pro
        </h1>

        <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Speak confidently at home, in school, at the airport, in business, and across the archipelago with real-time royal blue and gold pronunciation feedback.
        </p>
      </div>

      {/* 2. MIDDLE ZONE: Centered Media Player Showcase */}
      <div className="w-full max-w-4xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {/* Media Player Top Control Bar */}
        <div className="bg-blue-950 text-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/30">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <Film className="w-4 h-4 text-amber-400 shrink-0" />
            <span>LearnLink Pro Official Promo Media Player</span>
          </div>

          {/* Segmented Mode Switcher: Interactive Promo Reel vs Google Drive Promo Folder vs Direct Stream */}
          <div className="flex flex-wrap items-center gap-1.5 bg-blue-900/90 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setPlayerMode('interactive-reel');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                playerMode === 'interactive-reel'
                  ? 'bg-amber-500 text-blue-950 shadow-2xs'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              Promo Trailer Reel
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlayingReel(false);
                stopActiveSpeechPlayback();
                setPlayerMode('drive-vault');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                playerMode === 'drive-vault'
                  ? 'bg-amber-500 text-blue-950 shadow-2xs'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              Google Drive Promo Videos
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlayingReel(false);
                stopActiveSpeechPlayback();
                setPlayerMode('direct-video');
              }}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                playerMode === 'direct-video'
                  ? 'bg-amber-500 text-blue-950 shadow-2xs'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              Paste Drive Video Link
            </button>
          </div>
        </div>

        {/* Media Player 16:9 Viewport Stage */}
        {playerMode === 'interactive-reel' && (
          <div className="relative aspect-video w-full bg-slate-950 overflow-hidden select-none">
            {!slideImgError ? (
              <img
                src={currentScene.imageUrl}
                alt={currentScene.title}
                referrerPolicy="no-referrer"
                onError={() => setSlideImgError(true)}
                className={`w-full h-full object-cover transition-transform duration-700 ${
                  isPlayingReel ? 'scale-105' : 'scale-100'
                }`}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-blue-950 via-blue-900 to-amber-700 flex items-center justify-center">
                <Compass className="w-16 h-16 text-amber-300" />
              </div>
            )}

            {/* Measured Contrast Scrim for Cinema Subtitles */}
            <div className="absolute inset-0 bg-gradient-to-t from-blue-950/95 via-blue-950/40 to-transparent flex flex-col justify-between p-5 sm:p-8 text-white">
              {/* Top Scene Counter & Direct Drive Folder Shortcut */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono-tabular font-semibold text-amber-300 bg-blue-950/80 border border-amber-400/40 px-3 py-1 rounded-lg">
                  {currentScene.tag}
                </span>

                <a
                  href={PROMO_DRIVE_FOLDER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 text-blue-950 text-xs font-semibold hover:bg-amber-400 transition-colors shadow-xs"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-amber-600" />
                  Open Promo Videos on Google Drive
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {/* Center Play Overlay Button when Paused */}
              {!isPlayingReel && (
                <div className="my-auto flex flex-col items-center justify-center">
                  <button
                    type="button"
                    onClick={handleTogglePlayReel}
                    aria-label="Play LearnLink Pro Promo Reel"
                    className="group w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-500 text-blue-950 flex items-center justify-center shadow-xl hover:bg-amber-400 transition-transform hover:scale-105 cursor-pointer ring-4 ring-white/30"
                  >
                    <Play className="w-8 h-8 fill-current ml-1" />
                  </button>
                  <span className="mt-2.5 text-xs font-semibold text-amber-200 tracking-wide">
                    Click Play for Bilingual Narrated Promo Preview
                  </span>
                </div>
              )}

              {/* Bottom Subtitle Deck & Transport Controls */}
              <div className="space-y-4">
                <div className="space-y-1.5 max-w-3xl">
                  <h2 className="text-xl sm:text-2xl font-bold font-display text-white">
                    {currentScene.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                    {currentScene.captionEn}
                  </p>
                  <p className="text-xs sm:text-sm text-amber-300 font-medium leading-relaxed">
                    “{currentScene.captionId}”
                  </p>
                </div>

                {/* Progress Bar & Player Controls */}
                <div className="space-y-2.5 pt-2 border-t border-white/15">
                  <div className="grid grid-cols-5 gap-1.5">
                    {PROMO_REEL_SCENES.map((scene, idx) => {
                      const fill =
                        idx < currentSlideIdx
                          ? 100
                          : idx === currentSlideIdx
                          ? slideProgress
                          : 0;
                      return (
                        <button
                          key={scene.id}
                          type="button"
                          onClick={() => {
                            stopActiveSpeechPlayback();
                            setCurrentSlideIdx(idx);
                            setSlideProgress(0);
                          }}
                          className="h-1.5 rounded-full bg-white/25 overflow-hidden cursor-pointer"
                          title={scene.title}
                        >
                          <div
                            className="h-full bg-amber-400 transition-all duration-150"
                            style={{ width: `${fill}%` }}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleTogglePlayReel}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500 text-blue-950 text-xs font-bold hover:bg-amber-400 transition-colors cursor-pointer"
                      >
                        {isPlayingReel ? (
                          <>
                            <Pause className="w-3.5 h-3.5 fill-current" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-current" />
                            Play Promo
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleNextSlide}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 text-white text-xs font-semibold hover:bg-white/25 transition-colors cursor-pointer"
                      >
                        <SkipForward className="w-3.5 h-3.5" />
                        Next Scene
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const nextVal = !voiceNarrationOn;
                          setVoiceNarrationOn(nextVal);
                          if (!nextVal) stopActiveSpeechPlayback();
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 text-white text-xs font-semibold hover:bg-white/25 transition-colors cursor-pointer"
                      >
                        {voiceNarrationOn ? (
                          <>
                            <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                            Voice On
                          </>
                        ) : (
                          <>
                            <VolumeX className="w-3.5 h-3.5 text-slate-300" />
                            Muted
                          </>
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsPlayingReel(false);
                        stopActiveSpeechPlayback();
                        setPlayerMode('drive-vault');
                      }}
                      className="text-xs font-semibold text-amber-300 hover:underline cursor-pointer"
                    >
                      Switch to Embedded Google Drive Folder →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {playerMode === 'drive-vault' && (
          <div className="space-y-0">
            <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-600">
                Browsing live Google Drive Promo Folder (<code className="font-mono-tabular text-blue-900">{PROMO_DRIVE_FOLDER_ID}</code>). Click any video below to play, or open the folder in a full tab.
              </div>
              <a
                href={PROMO_DRIVE_FOLDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
              >
                <FolderOpen className="w-3.5 h-3.5 text-amber-300" />
                Open Full Google Drive Folder
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="aspect-video w-full bg-white">
              <iframe
                src={PROMO_DRIVE_EMBED_URL}
                title="LearnLink Pro Promo Videos on Google Drive"
                className="w-full h-full border-0"
                allow="autoplay; fullscreen"
              />
            </div>
          </div>
        )}

        {playerMode === 'direct-video' && (
          <div className="p-6 space-y-4 bg-slate-50">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <input
                type="text"
                value={customVideoUrl}
                onChange={(e) => setCustomVideoUrl(e.target.value)}
                placeholder="Paste a specific Google Drive video share link (https://drive.google.com/file/d/...) or direct MP4 URL..."
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-blue-900"
              />
              <a
                href={PROMO_DRIVE_FOLDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-blue-200 bg-blue-50 text-blue-900 text-xs font-semibold hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0"
              >
                <FolderOpen className="w-3.5 h-3.5 text-amber-600" />
                Copy Link from Drive Folder
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="aspect-video w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-950 flex items-center justify-center">
              {driveFileId ? (
                <iframe
                  src={`https://drive.google.com/file/d/${driveFileId}/preview`}
                  title="LearnLink Pro Direct Google Drive Video Player"
                  className="w-full h-full border-0"
                  allow="autoplay; fullscreen"
                />
              ) : customVideoUrl.trim() ? (
                <video
                  src={customVideoUrl.trim()}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-center p-6 text-slate-300 space-y-2 max-w-md">
                  <Film className="w-10 h-10 text-amber-400 mx-auto" />
                  <div className="text-sm font-bold text-white font-display">
                    Ready for Direct Video Stream
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Open the{' '}
                    <a
                      href={PROMO_DRIVE_FOLDER_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-amber-300 underline"
                    >
                      LearnLink Pro Google Drive Promo Folder
                    </a>
                    , right-click any promo video to copy its share link, and paste it above to play it directly inside this player.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 3. BOTTOM ZONE: Compact Welcome Greeting & Enter Studio CTA */}
      <div className="w-full max-w-4xl mx-auto bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden border-2 border-amber-500/80 bg-blue-950 shrink-0 flex items-center justify-center">
            {!mascotImgError ? (
              <img
                src={MASCOT_IMAGE_URL}
                alt="Arka the Royal Garuda Guide"
                referrerPolicy="no-referrer"
                onError={() => setMascotImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <Compass className="w-6 h-6 text-amber-300" />
            )}
          </div>

          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
              <span className="text-blue-950 font-bold">
                Selamat Datang · Welcome to LearnLink Pro
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-700 font-semibold">
                Arka · Your Bilingual Guide
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-xl">
              “Whether you speak English learning Bahasa Indonesia or speak Bahasa Indonesia learning English, you are warmly welcome here. Watch our promo showcase above or step right into the studio!”
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-end md:self-center shrink-0">
          <button
            type="button"
            onClick={handleSpeakWelcomeGreeting}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-blue-900 hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Volume2
              className={`w-4 h-4 text-amber-600 ${
                isSpeakingWelcome ? 'animate-bounce' : ''
              }`}
            />
            {isSpeakingWelcome ? 'Speaking...' : 'Hear Welcome'}
          </button>

          <button
            type="button"
            onClick={() => {
              stopActiveSpeechPlayback();
              onEnterStudio();
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-900 text-white text-xs sm:text-sm font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <span>Enter Speaking Studio</span>
            <ArrowRight className="w-4 h-4 text-amber-300" />
          </button>
        </div>
      </div>
    </div>
  );
};
