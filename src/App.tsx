/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Wifi,
  WifiOff,
  Globe,
  Mic,
  MessageSquare,
  Layers,
  BarChart3,
  Sparkles,
  CheckCircle2,
  ArrowLeftRight,
  Film,
  MessageSquareText,
  ShieldCheck,
  LogOut,
  MessageCircle,
} from 'lucide-react';
import {
  DIALECT_OPTIONS,
  DialectOption,
  IndustryTrack,
  SUBJECT_CATALOG,
  INITIAL_FLASHCARDS,
  FlashcardItem,
  INITIAL_LEADERBOARD,
  FriendCompetitor,
} from './data/curriculum';
import {
  MascotCoachBanner,
  CelebrationModal,
} from './components/MascotCoachBanner';
import { LandingShowcase } from './components/LandingShowcase';
import { SampleExperience } from './components/SampleExperience';
import { AccessGate } from './components/AccessGate';
import { AdminAccessPanel } from './components/AdminAccessPanel';
import { PronunciationStudio } from './components/PronunciationStudio';
import { ConversationalRoleplay } from './components/ConversationalRoleplay';
import { FlashcardDeck } from './components/FlashcardDeck';
import { DashboardAndSocial } from './components/DashboardAndSocial';
import { LearnLinkEcosystem } from './components/LearnLinkEcosystem';
import {
  AIReaderChat,
  FloatingAIReaderLauncher,
} from './components/AIReaderChat';
import {
  PWAInstallButton,
  OfflineIndicator,
} from './components/PWAInstallButton';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { useAuth } from './context/AuthContext';
import { WHATSAPP_ACCESS_URL } from './firebase';
import { triggerRoyalConfetti } from './utils/confetti';

type ActiveModuleTab =
  | 'landing'
  | 'sample'
  | 'login'
  | 'pronunciation'
  | 'reader'
  | 'roleplay'
  | 'flashcards'
  | 'dashboard'
  | 'admin';

const PROTECTED_TABS: ReadonlySet<ActiveModuleTab> = new Set([
  'pronunciation',
  'reader',
  'roleplay',
  'flashcards',
  'dashboard',
  'admin',
]);

const TAB_LABELS: Record<ActiveModuleTab, string> = {
  landing: 'Welcome & Video Media Center',
  sample: 'Free Sample Preview',
  login: 'Member Login',
  pronunciation: 'Follow & Speak Studio',
  reader: 'AI Text Reader & Chat',
  roleplay: 'AI Conversational Roleplay',
  flashcards: 'Bilingual Flashcard Deck',
  dashboard: 'Progress & Social Challenges',
  admin: 'Owner Access Admin',
};

export default function App() {
  const {
    user,
    profile,
    isAdmin,
    isApproved,
    isPending,
    signOutUser,
    syncUserXp,
  } = useAuth();

  const browserOnline = useOnlineStatus();
  const [simulatedOffline, setSimulatedOffline] = useState<boolean>(false);
  const isOffline = !browserOnline || simulatedOffline;

  const [activeTab, setActiveTab] = useState<ActiveModuleTab>('landing');
  const [requestedFeatureLabel, setRequestedFeatureLabel] = useState<string>(
    'Full LearnLink Pro Studio'
  );
  const [isReaderDrawerOpen, setIsReaderDrawerOpen] = useState<boolean>(false);
  const [activeIndustry, setActiveIndustry] =
    useState<IndustryTrack>('At Home');
  const [learningDirection, setLearningDirection] = useState<
    'EN_TO_ID' | 'ID_TO_EN'
  >('EN_TO_ID');
  const [activeDialect, setActiveDialect] = useState<DialectOption>(
    DIALECT_OPTIONS[0]
  );

  // Persistent Learner State (Offline-First LocalStorage + Firestore XP sync when approved)
  const [xpTotal, setXpTotal] = useState<number>(() => {
    const saved = localStorage.getItem('learnlink_xp_v2');
    return saved ? parseInt(saved, 10) : 2240;
  });

  const [streakDays] = useState<number>(14);

  const [cards, setCards] = useState<FlashcardItem[]>(() => {
    const saved = localStorage.getItem('learnlink_flashcards_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (
          Array.isArray(parsed) &&
          parsed.length >= INITIAL_FLASHCARDS.length
        ) {
          return parsed;
        }
      } catch {
        return INITIAL_FLASHCARDS;
      }
    }
    return INITIAL_FLASHCARDS;
  });

  const [completedChallenges, setCompletedChallenges] = useState<string[]>(
    () => {
      const saved = localStorage.getItem('learnlink_challenges_v2');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return [];
        }
      }
      return [];
    }
  );

  const [leaderboard, setLeaderboard] = useState<FriendCompetitor[]>(
    INITIAL_LEADERBOARD
  );

  const [mascotMessage, setMascotMessage] = useState<string>(
    'Welcome to LearnLink Pro! Designed for bidirectional English ⇄ Bahasa Indonesia mastery—speak Bahasa Indonesia with live royal blue & gold word highlighting while reinforcing English side by side.'
  );
  const [mascotSubMessage, setMascotSubMessage] = useState<string>(
    'Active Mode: English Speaker → Learning Bahasa Indonesia (Switch direction anytime with one click).'
  );

  const [celebrationModal, setCelebrationModal] = useState<{
    isOpen: boolean;
    title: string;
    subtitle: string;
    xpEarned: number;
    accuracyScore?: number;
    mascotQuote: string;
  }>({
    isOpen: false,
    title: '',
    subtitle: '',
    xpEarned: 0,
    mascotQuote: '',
  });

  // Automatically enter the speaking studio if an approved user was on the login gate
  useEffect(() => {
    if (isApproved && activeTab === 'login') {
      setActiveTab('pronunciation');
    }
    if (!isApproved && isReaderDrawerOpen) {
      setIsReaderDrawerOpen(false);
    }
  }, [isApproved, activeTab, isReaderDrawerOpen]);

  // Hydrate higher cloud XP if approved profile has it
  useEffect(() => {
    if (isApproved && profile && profile.xpTotal > xpTotal) {
      setXpTotal(profile.xpTotal);
    }
  }, [isApproved, profile]);

  useEffect(() => {
    localStorage.setItem('learnlink_xp_v2', String(xpTotal));
    setLeaderboard((prev) =>
      prev.map((item) =>
        item.isCurrentUser ? { ...item, weeklyXp: xpTotal } : item
      )
    );
    if (isApproved) {
      void syncUserXp(xpTotal);
    }
  }, [xpTotal, isApproved]);

  const navigateToTab = (target: ActiveModuleTab, customFeatureLabel?: string) => {
    if (target === 'admin' && !isAdmin) {
      setRequestedFeatureLabel('Owner Access Admin');
      setActiveTab('login');
      return;
    }
    if (PROTECTED_TABS.has(target) && !isApproved) {
      setRequestedFeatureLabel(customFeatureLabel || TAB_LABELS[target]);
      setActiveTab('login');
      return;
    }
    if (target === 'reader') {
      setIsReaderDrawerOpen(false);
    }
    setActiveTab(target);
  };

  const handleDirectionChange = (nextDir: 'EN_TO_ID' | 'ID_TO_EN') => {
    setLearningDirection(nextDir);
    if (nextDir === 'EN_TO_ID') {
      const idDialect =
        DIALECT_OPTIONS.find((d) => d.id === 'id-formal') || DIALECT_OPTIONS[0];
      setActiveDialect(idDialect);
      setMascotMessage(
        'Switched to English → Bahasa Indonesia! Practice speaking Bahasa Indonesia with live word-by-word highlighting and hear the English mirror anytime.'
      );
      setMascotSubMessage(
        'Bidirectional Mode: Speaking Bahasa Indonesia while reinforcing English fluency.'
      );
    } else {
      const enDialect =
        DIALECT_OPTIONS.find((d) => d.id === 'en-business') ||
        DIALECT_OPTIONS[4];
      setActiveDialect(enDialect);
      setMascotMessage(
        'Beralih ke Bahasa Indonesia → Belajar Bahasa Inggris! Ucapkan kalimat bahasa Inggris dengan sorotan kata langsung sambil mendengar padanan Bahasa Indonesia.'
      );
      setMascotSubMessage(
        'Mode Dua Arah: Penutur Bahasa Indonesia berlatih pengucapan Bahasa Inggris.'
      );
    }
  };

  const handleLessonComplete = (result: {
    title: string;
    subtitle: string;
    xpEarned: number;
    accuracyScore?: number;
    mascotQuote: string;
  }) => {
    setXpTotal((prev) => prev + result.xpEarned);
    setCelebrationModal({
      isOpen: true,
      ...result,
    });
  };

  const handleCompleteChallenge = (
    challengeId: string,
    xpReward: number,
    title: string
  ) => {
    if (completedChallenges.includes(challengeId)) return;
    const next = [...completedChallenges, challengeId];
    setCompletedChallenges(next);
    localStorage.setItem('learnlink_challenges_v2', JSON.stringify(next));

    triggerRoyalConfetti('grand');
    handleLessonComplete({
      title: 'Daily Social Sprint Conquered!',
      subtitle: `${title} · You climbed the LearnLink Pro Circle Leaderboard`,
      xpEarned: xpReward,
      accuracyScore: 95,
      mascotQuote:
        'Selamat! Your daily challenge victory boosted your weekly standing ahead of your study circle.',
    });
  };

  const handleAddFriend = (name: string, dialectFocus: string) => {
    const newFriend: FriendCompetitor = {
      id: `friend-${Date.now()}`,
      name,
      location: 'Jakarta ⇄ Global',
      dialectFocus,
      weeklyXp: Math.max(1500, xpTotal - 180),
      streakDays: 6,
      pronunciationAvg: 90,
    };
    setLeaderboard((prev) => [...prev, newFriend]);
    setMascotMessage(
      `Added ${name} to your daily challenge circle! Compete in today's speaking sprints to hold your lead.`
    );
  };

  const isViewingProtectedStudio =
    isApproved && PROTECTED_TABS.has(activeTab);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#welcome"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('landing');
          }}
          className="text-lg sm:text-xl font-bold tracking-tight text-blue-950 font-display whitespace-nowrap shrink-0"
        >
          LearnLink Pro
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <a
            href="#welcome"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('landing');
            }}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 ${
              activeTab === 'landing'
                ? 'text-blue-900 font-semibold underline decoration-amber-500 decoration-2 underline-offset-8'
                : 'hover:text-slate-900'
            }`}
          >
            Welcome
          </a>

          {!isApproved ? (
            <>
              <a
                href="#sample"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveTab('sample');
                }}
                className={`transition-colors whitespace-nowrap shrink-0 py-1 ${
                  activeTab === 'sample'
                    ? 'text-blue-900 font-semibold underline decoration-amber-500 decoration-2 underline-offset-8'
                    : 'hover:text-slate-900'
                }`}
              >
                Free Sample
              </a>
              <a
                href="#pronunciation"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToTab('pronunciation');
                }}
                className="transition-colors whitespace-nowrap shrink-0 py-1 hover:text-slate-900"
              >
                Speaking Studio
              </a>
              <a
                href="#reader"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToTab('reader');
                }}
                className="transition-colors whitespace-nowrap shrink-0 py-1 hover:text-slate-900"
              >
                AI Text Reader
              </a>
              <a
                href={WHATSAPP_ACCESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors whitespace-nowrap shrink-0 py-1 text-amber-700 hover:text-amber-800 font-semibold"
              >
                WhatsApp Access
              </a>
            </>
          ) : (
            <>
              <a
                href="#pronunciation"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToTab('pronunciation');
                }}
                className={`transition-colors whitespace-nowrap shrink-0 py-1 ${
                  activeTab === 'pronunciation'
                    ? 'text-blue-900 font-semibold underline decoration-amber-500 decoration-2 underline-offset-8'
                    : 'hover:text-slate-900'
                }`}
              >
                Follow &amp; Speak
              </a>
              <a
                href="#reader"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToTab('reader');
                }}
                className={`transition-colors whitespace-nowrap shrink-0 py-1 ${
                  activeTab === 'reader'
                    ? 'text-blue-900 font-semibold underline decoration-amber-500 decoration-2 underline-offset-8'
                    : 'hover:text-slate-900'
                }`}
              >
                AI Text Reader
              </a>
              <a
                href="#roleplay"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToTab('roleplay');
                }}
                className={`transition-colors whitespace-nowrap shrink-0 py-1 ${
                  activeTab === 'roleplay'
                    ? 'text-blue-900 font-semibold underline decoration-amber-500 decoration-2 underline-offset-8'
                    : 'hover:text-slate-900'
                }`}
              >
                AI Roleplay
              </a>
              <a
                href={isAdmin ? '#admin' : '#dashboard'}
                onClick={(e) => {
                  e.preventDefault();
                  navigateToTab(isAdmin ? 'admin' : 'dashboard');
                }}
                className={`transition-colors whitespace-nowrap shrink-0 py-1 ${
                  (isAdmin ? activeTab === 'admin' : activeTab === 'dashboard')
                    ? 'text-blue-900 font-semibold underline decoration-amber-500 decoration-2 underline-offset-8'
                    : 'hover:text-slate-900'
                }`}
              >
                {isAdmin ? 'Access Admin' : 'Progress'}
              </a>
            </>
          )}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {!isApproved ? (
            <button
              type="button"
              onClick={() => {
                setRequestedFeatureLabel('Full LearnLink Pro Studio');
                setActiveTab('login');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-900 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
            >
              {isPending ? 'Pending Access' : 'Member Login'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'landing' || activeTab === 'sample') {
                  navigateToTab('pronunciation');
                } else {
                  navigateToTab('dashboard');
                  triggerRoyalConfetti('standard');
                }
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-900 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
            >
              {activeTab === 'landing' || activeTab === 'sample'
                ? 'Enter Studio'
                : 'Daily Challenge'}
            </button>
          )}
        </div>
      </header>

      {/* VIEW 1: PUBLIC LANDING PAGE (Video Media Center + Free Sample + Gated Ecosystem) */}
      {activeTab === 'landing' && (
        <main className="flex-1 w-full">
          <LandingShowcase
            onEnterStudio={() => navigateToTab('pronunciation')}
            onOpenSample={() => setActiveTab('sample')}
            onRequestLogin={() => {
              setRequestedFeatureLabel('Full LearnLink Pro Studio');
              setActiveTab('login');
            }}
            isApproved={isApproved}
            activeDialect={activeDialect}
            isOffline={isOffline}
          />

          <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 pb-8 space-y-8">
            <SampleExperience
              isOffline={isOffline}
              isApproved={isApproved}
              onRequestSignIn={() => {
                setRequestedFeatureLabel('Full LearnLink Pro Studio');
                setActiveTab('login');
              }}
              onEnterFullStudio={() => navigateToTab('pronunciation')}
            />

            <LearnLinkEcosystem
              isApproved={isApproved}
              onRequireAccess={(appTitle) => {
                setRequestedFeatureLabel(appTitle);
                setActiveTab('login');
              }}
            />
          </div>
        </main>
      )}

      {/* VIEW 2: DEDICATED PUBLIC FREE SAMPLE VIEW */}
      {activeTab === 'sample' && (
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 space-y-8">
          <SampleExperience
            isOffline={isOffline}
            isApproved={isApproved}
            onRequestSignIn={() => {
              setRequestedFeatureLabel('Full LearnLink Pro Studio');
              setActiveTab('login');
            }}
            onEnterFullStudio={() => navigateToTab('pronunciation')}
          />

          <LearnLinkEcosystem
            isApproved={isApproved}
            onRequireAccess={(appTitle) => {
              setRequestedFeatureLabel(appTitle);
              setActiveTab('login');
            }}
          />
        </main>
      )}

      {/* VIEW 3: MEMBERS-ONLY LOGIN & WHATSAPP APPROVAL GATE */}
      {(activeTab === 'login' ||
        (PROTECTED_TABS.has(activeTab) && !isApproved)) && (
        <main className="flex-1 w-full">
          <AccessGate
            requestedFeatureName={requestedFeatureLabel}
            onBackToWelcome={() => setActiveTab('landing')}
            onGoToSample={() => setActiveTab('sample')}
          />
        </main>
      )}

      {/* VIEW 4: APPROVED MEMBERS-ONLY FULL STUDIO WORKSPACE */}
      {isViewingProtectedStudio && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 space-y-6">
          {/* Cinematic Real-Life Subject Gallery */}
          {activeTab !== 'admin' && (
            <section className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-amber-700">
                    LearnLink Pro · Bidirectional English ⇄ Bahasa Indonesia
                    Scenes
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold text-blue-950 font-display text-balance">
                    Choose Your Real-Life Conversation Setting
                  </h1>
                </div>
                <div className="text-xs text-slate-500">
                  Active Scene:{' '}
                  <strong className="text-blue-900">{activeIndustry}</strong>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {SUBJECT_CATALOG.map((subject) => {
                  const isSelected = activeIndustry === subject.id;
                  return (
                    <button
                      key={subject.id}
                      type="button"
                      onClick={() => {
                        setActiveIndustry(subject.id);
                        setMascotMessage(
                          `Switched to ${subject.label} (${subject.bilingualLabel}). ${subject.description}`
                        );
                      }}
                      className={`group relative h-28 sm:h-32 rounded-xl overflow-hidden text-left transition-all cursor-pointer border-2 ${
                        isSelected
                          ? 'border-amber-500 ring-2 ring-blue-900/20 shadow-md'
                          : 'border-slate-200 hover:border-blue-300'
                      }`}
                    >
                      <img
                        src={subject.imageUrl}
                        alt={subject.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div
                        className={`absolute inset-0 bg-gradient-to-t p-3 flex flex-col justify-between ${
                          isSelected
                            ? 'from-blue-950/90 via-blue-950/45 to-blue-950/10'
                            : 'from-slate-950/85 via-slate-950/35 to-transparent'
                        }`}
                      >
                        <div className="flex justify-end">
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-amber-400 drop-shadow-xs" />
                          )}
                        </div>
                        <div>
                          <div className="text-[11px] font-medium text-amber-300 truncate">
                            {subject.bilingualLabel.split('·')[0].trim()}
                          </div>
                          <div className="text-sm font-bold text-white font-display leading-tight">
                            {subject.label}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          )}

          {/* Workspace Toolbar */}
          <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl">
                <button
                  type="button"
                  onClick={() => setActiveTab('landing')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Film className="w-3.5 h-3.5 text-amber-600" />
                  Promo
                </button>

                <button
                  type="button"
                  onClick={() => navigateToTab('pronunciation')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'pronunciation'
                      ? 'bg-blue-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5 text-amber-400" />
                  Follow &amp; Speak
                </button>

                <button
                  type="button"
                  onClick={() => navigateToTab('reader')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'reader'
                      ? 'bg-blue-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <MessageSquareText className="w-3.5 h-3.5 text-amber-400" />
                  AI Text Reader
                </button>

                <button
                  type="button"
                  onClick={() => navigateToTab('roleplay')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'roleplay'
                      ? 'bg-blue-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5 text-amber-400" />
                  AI Roleplay
                </button>

                <button
                  type="button"
                  onClick={() => navigateToTab('flashcards')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'flashcards'
                      ? 'bg-blue-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-amber-400" />
                  Flashcards ({cards.length})
                </button>

                <button
                  type="button"
                  onClick={() => navigateToTab('dashboard')}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === 'dashboard'
                      ? 'bg-blue-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
                  Progress &amp; Social
                </button>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => navigateToTab('admin')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'admin'
                        ? 'bg-amber-500 text-blue-950 shadow-xs'
                        : 'text-amber-700 hover:text-blue-950'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Access Admin
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const nextState = !simulatedOffline;
                    setSimulatedOffline(nextState);
                    setMascotMessage(
                      nextState
                        ? 'Offline Traveler Mode activated! All lessons, flashcards, and browser voice guides work without internet.'
                        : 'Back online! Cloud voice synthesis and AI coaching are ready.'
                    );
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isOffline
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {isOffline ? (
                    <>
                      <WifiOff className="w-3.5 h-3.5" />
                      Offline Mode: ON
                    </>
                  ) : (
                    <>
                      <Wifi className="w-3.5 h-3.5 text-blue-900" />
                      Online Voice Cloud
                    </>
                  )}
                </button>

                <PWAInstallButton />

                {user && (
                  <button
                    type="button"
                    onClick={() => {
                      void signOutUser();
                      setActiveTab('landing');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:text-blue-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    title={`Signed in as ${user.email || 'Member'}`}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                )}
              </div>
            </div>

            {/* Bidirectional Bilingual Mode + Regional Dialect Row */}
            {activeTab !== 'admin' && (
              <div className="pt-3 border-t border-slate-100 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-900">
                    <ArrowLeftRight className="w-4 h-4 text-amber-600" />
                    <span>Bidirectional Mode:</span>
                  </div>

                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => handleDirectionChange('EN_TO_ID')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        learningDirection === 'EN_TO_ID'
                          ? 'bg-blue-900 text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      English → Learn Bahasa Indonesia
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDirectionChange('ID_TO_EN')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        learningDirection === 'ID_TO_EN'
                          ? 'bg-blue-900 text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Bahasa Indonesia → Learn English
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-900">
                    <Globe className="w-4 h-4 text-amber-600" />
                    <span>Dialect:</span>
                  </div>

                  <select
                    aria-label="Select Regional Dialect"
                    value={activeDialect.id}
                    onChange={(e) => {
                      const found = DIALECT_OPTIONS.find(
                        (d) => d.id === e.target.value
                      );
                      if (found) {
                        setActiveDialect(found);
                        setMascotMessage(
                          `Switched voice engine to ${found.name} (${found.region}).`
                        );
                        setMascotSubMessage(
                          `${found.description} ${found.sampleMarker}`
                        );
                      }
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-900 cursor-pointer"
                  >
                    {DIALECT_OPTIONS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} — {d.region}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </section>

          {/* Avatar Mascot Guidance Banner */}
          {activeTab !== 'admin' && (
            <MascotCoachBanner
              message={mascotMessage}
              subMessage={mascotSubMessage}
              activeDialect={activeDialect}
              isOffline={isOffline}
              streakDays={streakDays}
              xpTotal={xpTotal}
              onCelebrateClick={() => {
                triggerRoyalConfetti('grand');
                handleLessonComplete({
                  title: 'Selamat & Congratulations!',
                  subtitle: `LearnLink Pro · ${activeIndustry} (${
                    learningDirection === 'EN_TO_ID'
                      ? 'EN → Bahasa Indonesia'
                      : 'Bahasa Indonesia → EN'
                  })`,
                  xpEarned: 100,
                  accuracyScore: 94,
                  mascotQuote:
                    'Arka salutes your consistency! Practicing bidirectional English and Bahasa Indonesia builds natural fluency in both directions.',
                });
              }}
            />
          )}

          {activeTab === 'admin' && isAdmin && <AdminAccessPanel />}

          {activeTab === 'pronunciation' && (
            <PronunciationStudio
              activeIndustry={activeIndustry}
              activeDialect={activeDialect}
              learningDirection={learningDirection}
              isOffline={isOffline}
              onLessonComplete={handleLessonComplete}
              onMascotUpdate={(msg, sub) => {
                setMascotMessage(msg);
                if (sub) setMascotSubMessage(sub);
              }}
            />
          )}

          {activeTab === 'reader' && (
            <AIReaderChat
              mode="full"
              learningDirection={learningDirection}
              isOffline={isOffline}
            />
          )}

          {activeTab === 'roleplay' && (
            <ConversationalRoleplay
              activeIndustry={activeIndustry}
              activeDialect={activeDialect}
              isOffline={isOffline}
              onLessonComplete={handleLessonComplete}
              onMascotUpdate={(msg, sub) => {
                setMascotMessage(msg);
                if (sub) setMascotSubMessage(sub);
              }}
            />
          )}

          {activeTab === 'flashcards' && (
            <FlashcardDeck
              cards={cards}
              setCards={setCards}
              activeIndustry={activeIndustry}
              activeDialect={activeDialect}
              learningDirection={learningDirection}
              onDirectionChange={handleDirectionChange}
              isOffline={isOffline}
              onLessonComplete={handleLessonComplete}
              onMascotUpdate={(msg, sub) => {
                setMascotMessage(msg);
                if (sub) setMascotSubMessage(sub);
              }}
            />
          )}

          {activeTab === 'dashboard' && (
            <DashboardAndSocial
              xpTotal={xpTotal}
              streakDays={streakDays}
              completedChallenges={completedChallenges}
              onCompleteChallenge={handleCompleteChallenge}
              leaderboard={leaderboard}
              onAddFriend={handleAddFriend}
              activeDialect={activeDialect}
              isOffline={isOffline}
              cards={cards}
            />
          )}

          <LearnLinkEcosystem
            isApproved={isApproved}
            onRequireAccess={(appTitle) => {
              setRequestedFeatureLabel(appTitle);
              setActiveTab('login');
            }}
          />
        </main>
      )}

      {/* Slide-Over AI Paste & Read Chat Drawer (Members-Only) */}
      {isApproved && isReaderDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-2xs">
          <div className="w-full max-w-lg h-full bg-white shadow-2xl border-l border-slate-200 flex flex-col">
            <AIReaderChat
              mode="drawer"
              learningDirection={learningDirection}
              isOffline={isOffline}
              onCloseDrawer={() => setIsReaderDrawerOpen(false)}
              onOpenFullReader={() => {
                setIsReaderDrawerOpen(false);
                navigateToTab('reader');
              }}
            />
          </div>
        </div>
      )}

      {/* Floating Launcher (Shown ONLY to Approved Members outside Full AI Text Reader tab) */}
      {isApproved && activeTab !== 'reader' && (
        <FloatingAIReaderLauncher
          isOpen={isReaderDrawerOpen}
          onToggle={() => setIsReaderDrawerOpen(true)}
        />
      )}

      {/* Clean Minimalist Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12 py-5 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            LearnLink Pro · Analemma A.I. Technology Ventures · Bidirectional
            English ⇄ Bahasa Indonesia Studio
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={WHATSAPP_ACCESS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-amber-700 font-semibold hover:underline"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp Access Inquiry
            </a>
            <span aria-hidden="true">·</span>
            {isApproved ? (
              <button
                type="button"
                onClick={() => {
                  triggerRoyalConfetti('grand');
                  setMascotMessage(
                    'Selamat atas pencapaian Anda hari ini! Keep up your daily bilingual speaking rhythm!'
                  );
                }}
                className="inline-flex items-center gap-1 text-blue-900 font-semibold hover:underline cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                Celebrate with Confetti
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('sample')}
                className="text-blue-900 font-semibold hover:underline cursor-pointer"
              >
                Try Free Sample
              </button>
            )}
          </div>
        </div>
      </footer>

      <CelebrationModal
        isOpen={celebrationModal.isOpen}
        title={celebrationModal.title}
        subtitle={celebrationModal.subtitle}
        xpEarned={celebrationModal.xpEarned}
        accuracyScore={celebrationModal.accuracyScore}
        mascotQuote={celebrationModal.mascotQuote}
        onClose={() =>
          setCelebrationModal((prev) => ({ ...prev, isOpen: false }))
        }
      />

      <OfflineIndicator simulatedOffline={simulatedOffline} />
    </div>
  );
}
