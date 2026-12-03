import React, { useState, useEffect } from 'react';
import {
  Volume2,
  Square,
  RotateCw,
  ArrowLeftRight,
  Lock,
  MessageCircle,
  LogIn,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import {
  speakTextWithFallback,
  stopActiveSpeechPlayback,
} from '../utils/speechUtils';
import { WHATSAPP_ACCESS_URL } from '../firebase';
import { SCENE_HOME_URL } from '../data/curriculum';

interface SampleFlashcard {
  id: string;
  scene: string;
  indonesian: string;
  english: string;
  phonetic: string;
  note: string;
}

const SAMPLE_FLASHCARDS: SampleFlashcard[] = [
  {
    id: 'sample-1',
    scene: 'At Home',
    indonesian: 'Selamat pagi semuanya, sarapan sudah siap.',
    english: 'Good morning everyone, breakfast is ready.',
    phonetic: 'suh-LAH-maht PAH-gee suh-moo-AH-nyah, sah-RAH-pahn SOO-dah see-AHP',
    note: 'Warm morning household greeting used across Indonesia.',
  },
  {
    id: 'sample-2',
    scene: 'School',
    indonesian: 'Bolehkah saya bertanya tentang tugas hari ini?',
    english: 'May I ask a question about today’s assignment?',
    phonetic: 'boh-LEH-kah SAH-yah ber-TAH-nyah ten-TAHNG TOO-gahs HAH-ree EE-nee',
    note: 'Polite academic phrasing for teachers and professors.',
  },
  {
    id: 'sample-3',
    scene: 'Airport',
    indonesian: 'Di mana gerbang keberangkatan untuk penerbangan ini?',
    english: 'Where is the departure gate for this flight?',
    phonetic: 'dee MAH-nah GER-bahng kuh-buh-rahng-KAH-tahn OON-took puh-ner-BAHNG-ahn EE-nee',
    note: 'Essential phrase for smooth airport transit.',
  },
];

const SAMPLE_PASSAGE = {
  idText:
    'Selamat datang di rumah kami! Silakan duduk, kopi hangat dan buah segar sudah siap di meja.',
  enText:
    'Welcome to our home! Please have a seat, warm coffee and fresh fruit are ready on the table.',
};

interface SampleExperienceProps {
  isOffline: boolean;
  isApproved: boolean;
  onRequestSignIn: () => void;
  onEnterFullStudio: () => void;
}

export const SampleExperience: React.FC<SampleExperienceProps> = ({
  isOffline,
  isApproved,
  onRequestSignIn,
  onEnterFullStudio,
}) => {
  const [direction, setDirection] = useState<'EN_TO_ID' | 'ID_TO_EN'>(
    'EN_TO_ID'
  );
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [activeWordIdx, setActiveWordIdx] = useState<number>(-1);
  const [cardIdx, setCardIdx] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [imgError, setImgError] = useState<boolean>(false);

  const primaryText =
    direction === 'EN_TO_ID' ? SAMPLE_PASSAGE.idText : SAMPLE_PASSAGE.enText;
  const companionText =
    direction === 'EN_TO_ID' ? SAMPLE_PASSAGE.enText : SAMPLE_PASSAGE.idText;
  const primaryLang = direction === 'EN_TO_ID' ? 'id-ID' : 'en-US';
  const words = primaryText.split(/\s+/).filter(Boolean);
  const activeCard = SAMPLE_FLASHCARDS[cardIdx];

  useEffect(() => {
    return () => {
      stopActiveSpeechPlayback();
    };
  }, []);

  const handlePlaySamplePassage = () => {
    if (isSpeaking) {
      stopActiveSpeechPlayback();
      setIsSpeaking(false);
      setActiveWordIdx(-1);
      return;
    }

    speakTextWithFallback({
      text: primaryText,
      bcp47: primaryLang,
      isOffline,
      rate: 0.92,
      onStart: () => {
        setIsSpeaking(true);
        setActiveWordIdx(0);
      },
      onWordIndexChange: (idx) => {
        setActiveWordIdx(idx);
      },
      onEnd: () => {
        setIsSpeaking(false);
        setActiveWordIdx(-1);
      },
    });
  };

  const handleSpeakSingleWord = (word: string, idx: number) => {
    stopActiveSpeechPlayback();
    setActiveWordIdx(idx);
    speakTextWithFallback({
      text: word.replace(/[.,!?"]/g, ''),
      bcp47: primaryLang,
      isOffline,
      rate: 0.85,
      onStart: () => setIsSpeaking(true),
      onEnd: () => {
        setIsSpeaking(false);
        setActiveWordIdx(-1);
      },
    });
  };

  const handleSpeakCard = () => {
    const phrase =
      direction === 'EN_TO_ID' ? activeCard.indonesian : activeCard.english;
    speakTextWithFallback({
      text: phrase,
      bcp47: primaryLang,
      isOffline,
      rate: 0.9,
    });
  };

  return (
    <section
      id="free-sample"
      aria-labelledby="sample-heading"
      className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs"
    >
      {/* Top Editorial Header */}
      <div className="px-6 sm:px-8 py-6 border-b border-slate-100 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-700">
            <span>Free Interactive Preview</span>
            <span aria-hidden="true">·</span>
            <span>No Login Needed</span>
            <span aria-hidden="true">·</span>
            <span>English ⇄ Bahasa Indonesia</span>
          </div>
          <h2
            id="sample-heading"
            className="text-xl sm:text-2xl font-bold text-blue-950 font-display text-balance"
          >
            Try a Live LearnLink Pro Sample Lesson
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
            Experience our signature Royal Blue and Gold word-by-word voice
            highlighting and bilingual flashcards below. Ready for full access?
            Message us directly on WhatsApp.
          </p>
        </div>

        {/* Bidirectional Toggle */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl self-start lg:self-end shrink-0">
          <button
            type="button"
            onClick={() => {
              stopActiveSpeechPlayback();
              setIsSpeaking(false);
              setActiveWordIdx(-1);
              setDirection('EN_TO_ID');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              direction === 'EN_TO_ID'
                ? 'bg-blue-900 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            English → Bahasa ID
          </button>
          <button
            type="button"
            onClick={() => {
              stopActiveSpeechPlayback();
              setIsSpeaking(false);
              setActiveWordIdx(-1);
              setDirection('ID_TO_EN');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              direction === 'ID_TO_EN'
                ? 'bg-blue-900 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bahasa ID → English
          </button>
        </div>
      </div>

      {/* 2-Column Sample Interactive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        {/* Sample 1: Word-by-Word Highlighting Demo */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {!imgError && (
                  <img
                    src={SCENE_HOME_URL}
                    alt="At Home sample lesson scene"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-14 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                )}
                <div>
                  <div className="text-xs font-semibold text-amber-700">
                    01. Sample Follow &amp; Speak Preview
                  </div>
                  <h3 className="text-base font-bold text-blue-950 font-display">
                    At Home · Welcoming Guests
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={handlePlaySamplePassage}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSpeaking
                    ? 'bg-amber-500 text-blue-950 hover:bg-amber-400'
                    : 'bg-blue-900 text-white hover:bg-blue-800'
                }`}
              >
                {isSpeaking ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" />
                    Stop Audio
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-amber-300" />
                    Listen &amp; Follow Words
                  </>
                )}
              </button>
            </div>

            {/* Highlighted Word Canvas */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-3">
              <div className="text-[11px] font-medium text-slate-500">
                Tap Listen &amp; Follow Words, or click any individual word to
                hear its pronunciation:
              </div>
              <div className="flex flex-wrap gap-1.5 text-lg sm:text-xl leading-relaxed font-display">
                {words.map((word, idx) => {
                  const isCurrent = idx === activeWordIdx;
                  const isSpoken = activeWordIdx > idx;
                  return (
                    <button
                      key={`${word}-${idx}`}
                      type="button"
                      onClick={() => handleSpeakSingleWord(word, idx)}
                      className={`px-2 py-0.5 rounded-lg transition-all cursor-pointer ${
                        isCurrent
                          ? 'bg-blue-900 text-white ring-2 ring-amber-400 font-bold scale-105 shadow-xs'
                          : isSpoken
                          ? 'bg-amber-100 text-blue-950 font-semibold'
                          : 'text-slate-800 hover:bg-blue-50 hover:text-blue-900'
                      }`}
                    >
                      {word}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-slate-200 text-xs sm:text-sm text-slate-600">
                <span className="font-semibold text-blue-900">
                  {direction === 'EN_TO_ID' ? 'English Meaning: ' : 'Bahasa Indonesia: '}
                </span>
                {companionText}
              </div>
            </div>
          </div>

          {/* What's Unlocked in Full Membership */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <div className="text-xs font-bold text-blue-950 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-600" />
              <span>Included With Approved Full Access</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-900 shrink-0" />
                <span>6 Full Scenes (Home, School, Airport, Business, Travel, Social)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-900 shrink-0" />
                <span>Live Microphone Pronunciation Scoring &amp; Feedback</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-900 shrink-0" />
                <span>AI Paste &amp; Read Chat + AI Conversational Roleplay</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-900 shrink-0" />
                <span>Embedded LearnLink Apps &amp; Progress Tracking</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sample 2: 3 Interactive Sample Flashcards */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-5 bg-slate-50/60">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-amber-700">
                  02. Sample Bilingual Flashcards
                </div>
                <div className="text-xs text-slate-500 font-mono-tabular">
                  Card {cardIdx + 1} of {SAMPLE_FLASHCARDS.length} ·{' '}
                  {activeCard.scene}
                </div>
              </div>
              <button
                type="button"
                onClick={handleSpeakCard}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-blue-900 hover:bg-blue-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-3.5 h-3.5 text-amber-600" />
                Hear Phrase
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsFlipped((prev) => !prev)}
              className="w-full min-h-[185px] text-left rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs hover:border-amber-400 transition-all flex flex-col justify-between cursor-pointer"
            >
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
                <span className="text-blue-900">
                  {isFlipped
                    ? direction === 'EN_TO_ID'
                      ? 'English Translation & Tip'
                      : 'Bahasa Indonesia & Tip'
                    : direction === 'EN_TO_ID'
                    ? 'Bahasa Indonesia'
                    : 'English'}
                </span>
                <span className="inline-flex items-center gap-1 text-amber-700">
                  <RotateCw className="w-3 h-3" />
                  Tap to Flip
                </span>
              </div>

              <div className="my-3 space-y-2">
                {!isFlipped ? (
                  <>
                    <div className="text-lg font-bold text-blue-950 font-display leading-snug">
                      {direction === 'EN_TO_ID'
                        ? activeCard.indonesian
                        : activeCard.english}
                    </div>
                    {direction === 'EN_TO_ID' && (
                      <div className="text-xs text-amber-700 font-mono-tabular">
                        {activeCard.phonetic}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <div className="text-lg font-bold text-blue-950 font-display leading-snug">
                      {direction === 'EN_TO_ID'
                        ? activeCard.english
                        : activeCard.indonesian}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {activeCard.note}
                    </p>
                  </>
                )}
              </div>

              <div className="text-[11px] text-slate-400 flex items-center gap-1">
                <ArrowLeftRight className="w-3 h-3" />
                <span>Sample 3 of 12+ interactive decks</span>
              </div>
            </button>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsFlipped(false);
                  setCardIdx(
                    (prev) =>
                      (prev - 1 + SAMPLE_FLASHCARDS.length) %
                      SAMPLE_FLASHCARDS.length
                  );
                }}
                className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Previous Card
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsFlipped(false);
                  setCardIdx((prev) => (prev + 1) % SAMPLE_FLASHCARDS.length);
                }}
                className="px-3.5 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 transition-colors cursor-pointer"
              >
                Next Sample Card
              </button>
            </div>
          </div>

          {/* Direct WhatsApp + Member Sign-In CTA Footer */}
          <div className="pt-4 border-t border-slate-200 space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-blue-950">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Ready to Unlock the Full LearnLink Pro Site?</span>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <a
                href={WHATSAPP_ACCESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 text-blue-950 text-xs font-bold hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 shadow-2xs"
              >
                <MessageCircle className="w-4 h-4" />
                Request Access via WhatsApp
              </a>

              {isApproved ? (
                <button
                  type="button"
                  onClick={onEnterFullStudio}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Full Studio
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onRequestSignIn}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-amber-300" />
                  Member Login
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
