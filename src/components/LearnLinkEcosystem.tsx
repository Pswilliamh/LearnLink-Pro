import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  GraduationCap,
  Compass,
  Tv,
  Maximize2,
  Minimize2,
  RotateCw,
  X,
  AppWindow,
  Play,
  ExternalLink,
  Lock,
} from 'lucide-react';
import {
  UNSCRAMBLE_PALS_VIDEOS,
  UNSCRAMBLE_PALS_CHANNEL_URL,
} from './LandingShowcase';

interface EcosystemApp {
  id: string;
  indexLabel: string;
  stage: string;
  title: string;
  shortTitle: string;
  audience: string;
  description: string;
  url: string;
  ctaLabel: string;
  kind: 'webapp' | 'youtube';
  icon: React.ReactNode;
}

const ECOSYSTEM_APPS: EcosystemApp[] = [
  {
    id: 'kids-unscrambler',
    indexLabel: '01. Original LearnLink Foundation',
    stage: 'Early Learners · Spelling & Alphabet',
    title: 'Kids Word Unscrambler',
    shortTitle: 'Word Unscrambler',
    audience: 'Elementary & Beginning Bilinguals',
    description:
      'Where the LearnLink journey begins—interactive letter unscrambling, alphabet recognition, and bilingual spelling fundamentals for young learners.',
    url: 'https://kids-word-unscrambler.vercel.app/',
    ctaLabel: 'Open Inside LearnLink Pro',
    kind: 'webapp',
    icon: <BookOpen className="w-5 h-5 text-amber-600" />,
  },
  {
    id: 'learnlink-2',
    indexLabel: '02. Academic Bilingual Edition',
    stage: 'High School & College · EN ⇄ ID',
    title: 'LearnLink 2.0 Bilingual App',
    shortTitle: 'LearnLink 2.0',
    audience: 'High School & University Students',
    description:
      'Our bidirectional English and Bahasa Indonesia academic companion crafted for older students building reading fluency, vocabulary, and study confidence.',
    url: 'https://learnlink-bilingual-language-app-2.vercel.app/',
    ctaLabel: 'Open Inside LearnLink Pro',
    kind: 'webapp',
    icon: <GraduationCap className="w-5 h-5 text-blue-900" />,
  },
  {
    id: 'dominion-freedom',
    indexLabel: '03. Companion Community Resource',
    stage: 'Guided Mastery · Personal Growth',
    title: 'Dominion Freedom Guide 2.0',
    shortTitle: 'Freedom Guide 2.0',
    audience: 'Learners, Families & Mentors',
    description:
      'A structured companion guide supporting purpose-driven learning, clarity, and everyday personal development alongside your language journey.',
    url: 'https://dominion-freedom-guide-20.vercel.app/',
    ctaLabel: 'Open Inside LearnLink Pro',
    kind: 'webapp',
    icon: <Compass className="w-5 h-5 text-amber-600" />,
  },
  {
    id: 'unscramble-pals-yt',
    indexLabel: '04. Official YouTube Channel',
    stage: 'Video Adventures · Word Play',
    title: 'Unscramble Pals Channel',
    shortTitle: 'Unscramble Pals',
    audience: 'Kids, Families & Visual Learners',
    description:
      'Watch Pip the Panda, Captain O, and friends bring spelling and bilingual word games to life—embedded directly in our in-app video viewer.',
    url: UNSCRAMBLE_PALS_CHANNEL_URL,
    ctaLabel: 'Watch Inside LearnLink Pro',
    kind: 'youtube',
    icon: <Tv className="w-5 h-5 text-blue-900" />,
  },
];

interface LearnLinkEcosystemProps {
  isApproved?: boolean;
  onRequireAccess?: (appTitle: string) => void;
}

export const LearnLinkEcosystem: React.FC<LearnLinkEcosystemProps> = ({
  isApproved = false,
  onRequireAccess,
}) => {
  const [activeAppId, setActiveAppId] = useState<string | null>(null);
  const [isFullscreenWindow, setIsFullscreenWindow] = useState<boolean>(false);
  const [iframeReloadKey, setIframeReloadKey] = useState<number>(0);
  const [isFrameLoading, setIsFrameLoading] = useState<boolean>(false);
  const [activeYoutubeEpisodeId, setActiveYoutubeEpisodeId] = useState<string>(
    UNSCRAMBLE_PALS_VIDEOS[0].id
  );

  const activeApp = ECOSYSTEM_APPS.find((a) => a.id === activeAppId) || null;
  const activeEpisode =
    UNSCRAMBLE_PALS_VIDEOS.find((v) => v.id === activeYoutubeEpisodeId) ||
    UNSCRAMBLE_PALS_VIDEOS[0];

  const handleOpenApp = (appId: string) => {
    const targetApp = ECOSYSTEM_APPS.find((a) => a.id === appId);
    if (targetApp && targetApp.kind === 'webapp' && !isApproved) {
      if (onRequireAccess) {
        onRequireAccess(targetApp.title);
      }
      return;
    }
    setActiveAppId(appId);
    setIsFrameLoading(true);
    setIframeReloadKey((k) => k + 1);
  };

  useEffect(() => {
    if (!activeAppId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveAppId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeAppId]);

  return (
    <>
      <section
        id="ecosystem"
        aria-labelledby="ecosystem-heading"
        className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
              <span className="text-amber-700 font-semibold">
                The LearnLink Family of Apps &amp; Channels
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {isApproved
                  ? 'Member Access Unlocked · Embedded Suite'
                  : 'Members-Only Web Apps · Free YouTube Preview'}
              </span>
            </div>
            <h2
              id="ecosystem-heading"
              className="text-xl sm:text-2xl font-bold text-blue-950 font-display text-balance"
            >
              Launch Companion LearnLink Apps Right Inside This Window
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              {isApproved ? (
                <>
                  You are in{' '}
                  <strong className="text-blue-950">LearnLink Pro</strong>. Open
                  any companion LearnLink web app or watch our{' '}
                  <strong className="text-blue-950">Unscramble Pals</strong>{' '}
                  YouTube channel directly inside an embedded LearnLink window.
                </>
              ) : (
                <>
                  Watch our{' '}
                  <strong className="text-blue-950">Unscramble Pals</strong>{' '}
                  episodes freely right here. Approved members also unlock full
                  embedded access to Kids Word Unscrambler, LearnLink 2.0, and
                  Dominion Freedom Guide 2.0.
                </>
              )}
            </p>
          </div>

          <div className="text-xs text-slate-500 shrink-0 font-medium">
            Current Edition:{' '}
            <strong className="text-blue-900">
              LearnLink Pro (Voice &amp; AI Studio)
            </strong>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ECOSYSTEM_APPS.map((app) => {
            const isLockedForVisitor = app.kind === 'webapp' && !isApproved;
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => handleOpenApp(app.id)}
                className="group text-left flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-5 transition-all hover:bg-white hover:border-amber-400 hover:shadow-sm space-y-4 cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-blue-900">
                      {app.indexLabel}
                    </span>
                    <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 group-hover:border-amber-300 transition-colors">
                      {app.icon}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 font-display group-hover:text-blue-900 transition-colors">
                      {app.title}
                    </h3>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {app.stage}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {app.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2 text-xs font-semibold text-blue-900 group-hover:text-amber-700 transition-colors">
                  <span>
                    {isLockedForVisitor
                      ? 'Member Login Required'
                      : app.ctaLabel}
                  </span>
                  {isLockedForVisitor ? (
                    <Lock className="w-4 h-4 shrink-0 text-amber-600" />
                  ) : (
                    <AppWindow className="w-4 h-4 shrink-0 text-amber-600" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* EMBEDDED IN-APP COMPANION WINDOW MODAL */}
      {activeApp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${activeApp.title} embedded window`}
          className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs transition-all ${
            isFullscreenWindow ? 'p-0' : 'p-2 sm:p-5'
          }`}
        >
          <div
            className={`bg-white flex flex-col overflow-hidden shadow-2xl border border-blue-900/20 ${
              isFullscreenWindow
                ? 'w-full h-full rounded-none'
                : 'w-full max-w-7xl h-[92vh] rounded-2xl'
            }`}
          >
            {/* Top Embedded Window Header & Seamless App Switcher */}
            <div className="bg-blue-950 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/40 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <AppWindow className="w-4 h-4 text-amber-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold font-display text-white truncate">
                    {activeApp.title}
                  </div>
                  <div className="text-[11px] text-blue-200 truncate">
                    Embedded Inside LearnLink Pro · {activeApp.stage}
                  </div>
                </div>
              </div>

              {/* Instant Switcher Across All Companion Apps */}
              <div className="hidden xl:flex items-center gap-1 bg-blue-900/90 p-1 rounded-xl">
                {ECOSYSTEM_APPS.map((tabApp) => (
                  <button
                    key={tabApp.id}
                    type="button"
                    onClick={() => handleOpenApp(tabApp.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      tabApp.id === activeApp.id
                        ? 'bg-amber-500 text-blue-950 shadow-2xs'
                        : 'text-blue-100 hover:text-white'
                    }`}
                  >
                    {tabApp.shortTitle}
                  </button>
                ))}
              </div>

              {/* Window Action Controls */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsFrameLoading(true);
                    setIframeReloadKey((k) => k + 1);
                  }}
                  title="Reload embedded app"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 text-blue-100 text-xs font-semibold hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5 text-amber-300" />
                  <span className="hidden sm:inline">Reload</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsFullscreenWindow((prev) => !prev)}
                  title={
                    isFullscreenWindow
                      ? 'Exit fullscreen window'
                      : 'Expand to fullscreen'
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 text-blue-100 text-xs font-semibold hover:bg-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isFullscreenWindow ? (
                    <>
                      <Minimize2 className="w-3.5 h-3.5 text-amber-300" />
                      <span className="hidden sm:inline">Windowed</span>
                    </>
                  ) : (
                    <>
                      <Maximize2 className="w-3.5 h-3.5 text-amber-300" />
                      <span className="hidden sm:inline">Expand</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveAppId(null)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 text-blue-950 text-xs font-bold hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Return to LearnLink Pro</span>
                </button>
              </div>
            </div>

            {/* Mobile / Tablet Companion Switcher Row */}
            <div className="xl:hidden bg-slate-100 border-b border-slate-200 px-3 py-2 flex items-center gap-1.5 overflow-x-auto shrink-0">
              {ECOSYSTEM_APPS.map((tabApp) => (
                <button
                  key={tabApp.id}
                  type="button"
                  onClick={() => handleOpenApp(tabApp.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    tabApp.id === activeApp.id
                      ? 'bg-blue-900 text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:text-blue-900'
                  }`}
                >
                  {tabApp.shortTitle}
                </button>
              ))}
            </div>

            {/* Embedded Content Body */}
            {activeApp.kind === 'webapp' ? (
              <div className="relative flex-1 bg-slate-50">
                {isFrameLoading && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-white/90 text-blue-950">
                    <RotateCw className="w-6 h-6 text-amber-600 animate-spin" />
                    <div className="text-xs font-semibold">
                      Loading {activeApp.title} inside LearnLink Pro...
                    </div>
                  </div>
                )}

                <iframe
                  key={`${activeApp.id}-${iframeReloadKey}`}
                  src={activeApp.url}
                  title={activeApp.title}
                  onLoad={() => setIsFrameLoading(false)}
                  className="w-full h-full border-0 bg-white"
                  allow="microphone; camera; autoplay; clipboard-read; clipboard-write; fullscreen"
                  allowFullScreen
                />
              </div>
            ) : (
              /* Embedded Unscramble Pals YouTube Channel Theater inside the App Window */
              <div className="flex-1 bg-slate-950 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto">
                <div className="lg:col-span-8 flex flex-col justify-center bg-slate-950 p-4 sm:p-6">
                  <div className="aspect-video w-full rounded-xl overflow-hidden border border-white/15 bg-black shadow-xl">
                    <iframe
                      key={`${activeEpisode.id}-${iframeReloadKey}`}
                      src={activeEpisode.embedUrl}
                      title={activeEpisode.title}
                      onLoad={() => setIsFrameLoading(false)}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-white">
                    <div>
                      <div className="text-xs font-semibold text-amber-300">
                        {activeEpisode.channelName} · {activeEpisode.episodeLabel}
                      </div>
                      <h3 className="text-lg font-bold font-display">
                        {activeEpisode.title}
                      </h3>
                    </div>
                    <a
                      href={UNSCRAMBLE_PALS_CHANNEL_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500 text-blue-950 text-xs font-bold hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Visit Unscramble Pals on YouTube</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <div className="lg:col-span-4 bg-white border-l border-slate-200 flex flex-col">
                  <div className="p-5 border-b border-slate-200 bg-slate-50">
                    <div className="text-xs font-semibold text-amber-700">
                      Official LearnLink Video Series
                    </div>
                    <div className="text-base font-bold text-blue-950 font-display mt-0.5">
                      Unscramble Pals Episodes
                    </div>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Select an episode below to play it right here inside
                      LearnLink Pro.
                    </p>
                  </div>

                  <div className="divide-y divide-slate-100 flex-1 overflow-y-auto">
                    {UNSCRAMBLE_PALS_VIDEOS.map((episode, idx) => {
                      const isSelected = episode.id === activeEpisode.id;
                      return (
                        <button
                          key={episode.id}
                          type="button"
                          onClick={() => setActiveYoutubeEpisodeId(episode.id)}
                          className={`w-full text-left p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-blue-50/90'
                              : 'bg-white hover:bg-slate-50'
                          }`}
                        >
                          <div
                            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-mono-tabular text-xs font-bold ${
                              isSelected
                                ? 'bg-blue-900 text-amber-300 ring-2 ring-amber-400'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {isSelected ? (
                              <Play className="w-4 h-4 fill-current ml-0.5" />
                            ) : (
                              String(idx + 1).padStart(2, '0')
                            )}
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="text-[11px] font-semibold text-amber-700">
                              {episode.episodeLabel}
                            </div>
                            <div className="text-sm font-bold text-blue-950 leading-snug">
                              {episode.title}
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {episode.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
