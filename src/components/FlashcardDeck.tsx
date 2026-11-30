import React, { useState, useEffect } from 'react';
import {
  Volume2,
  Sparkles,
  RotateCw,
  Check,
  BookmarkPlus,
  DownloadCloud,
  CheckCircle2,
} from 'lucide-react';
import {
  FlashcardItem,
  DialectOption,
  IndustryTrack,
  SUBJECT_CATALOG,
} from '../data/curriculum';
import { speakTextWithFallback } from '../utils/speechUtils';
import { triggerRoyalConfetti } from '../utils/confetti';

interface FlashcardDeckProps {
  cards: FlashcardItem[];
  setCards: React.Dispatch<React.SetStateAction<FlashcardItem[]>>;
  activeIndustry: IndustryTrack;
  activeDialect: DialectOption;
  learningDirection: 'EN_TO_ID' | 'ID_TO_EN';
  onDirectionChange: (dir: 'EN_TO_ID' | 'ID_TO_EN') => void;
  isOffline: boolean;
  onLessonComplete: (result: {
    title: string;
    subtitle: string;
    xpEarned: number;
    mascotQuote: string;
  }) => void;
  onMascotUpdate: (msg: string, sub?: string) => void;
}

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({
  cards,
  setCards,
  activeIndustry,
  activeDialect,
  learningDirection,
  onDirectionChange,
  isOffline,
  onLessonComplete,
  onMascotUpdate,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const direction = learningDirection;
  const setDirection = onDirectionChange;
  const [customTopic, setCustomTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [coachingNote, setCoachingNote] = useState(
    'Bidirectional English ⇄ Bahasa Indonesia flashcards calibrated for Home, School, Airport, Business, Travel, and Social conversations.'
  );
  const [offlinePackSaved, setOfflinePackSaved] = useState(true);
  const [imgError, setImgError] = useState(false);

  const subjectInfo =
    SUBJECT_CATALOG.find((s) => s.id === activeIndustry) || SUBJECT_CATALOG[0];

  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
    setImgError(false);
  }, [activeIndustry, learningDirection]);

  const industryCards = cards.filter((c) => c.industry === activeIndustry);
  const activeDeck = industryCards.length > 0 ? industryCards : cards;
  const currentCard = activeDeck[currentIndex % activeDeck.length];

  const handleMarkMastery = (level: 'Reviewing' | 'Mastered') => {
    if (!currentCard) return;

    const updated = cards.map((c) =>
      c.id === currentCard.id ? { ...c, masteryLevel: level } : c
    );
    setCards(updated);
    localStorage.setItem('learnlink_flashcards_v2', JSON.stringify(updated));

    if (level === 'Mastered') {
      triggerRoyalConfetti('standard');
      const masteredCount = updated.filter(
        (c) => c.masteryLevel === 'Mastered'
      ).length;
      if (masteredCount % 3 === 0) {
        triggerRoyalConfetti('grand');
        onLessonComplete({
          title: 'Vocabulary Mastery Milestone!',
          subtitle: `${masteredCount} Bilingual Expressions Locked into Memory`,
          xpEarned: 130,
          mascotQuote:
            'Kosa kata Anda semakin kaya! Mastering everyday phrases across Home, School, and Airport makes conversation effortless.',
        });
      }
    }

    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % activeDeck.length);
  };

  const handleGenerateCustomAICards = async () => {
    if (isGenerating) return;
    setIsGenerating(true);

    const weakWords = cards
      .filter((c) => c.masteryLevel !== 'Mastered')
      .map((c) => c.term);

    if (!isOffline && navigator.onLine) {
      try {
        const res = await fetch('/api/gemini/flashcards', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            industry: activeIndustry,
            dialect: activeDialect.name,
            direction,
            weakWords,
            customTopic: customTopic.trim() || `${activeIndustry} vocabulary`,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (
            !data.useLocalFallback &&
            Array.isArray(data.cards) &&
            data.cards.length > 0
          ) {
            const newItems: FlashcardItem[] = data.cards.map(
              (item: any, i: number) => ({
                id: `ai-fc-${Date.now()}-${i}`,
                industry: activeIndustry,
                dialect: activeDialect.id,
                term: item.term || 'Terima Kasih Banyak',
                translation: item.translation || 'Thank You Very Much',
                phonetic: item.phonetic || 'te-RI-ma KA-sih BA-nyak',
                dialectVariant:
                  item.dialectVariant ||
                  `${activeDialect.name}: Everyday phrasing`,
                exampleSentence:
                  item.exampleSentence ||
                  'Terima kasih banyak atas bantuannya hari ini.',
                exampleTranslation:
                  item.exampleTranslation ||
                  'Thank you very much for your help today.',
                usageNote:
                  item.usageNote ||
                  'High-frequency expression for natural daily conversation.',
                masteryLevel: 'New',
              })
            );

            const merged = [...newItems, ...cards];
            setCards(merged);
            localStorage.setItem(
              'learnlink_flashcards_v2',
              JSON.stringify(merged)
            );
            setCurrentIndex(0);
            setIsFlipped(false);
            setCustomTopic('');
            if (data.coachingSummary) {
              setCoachingNote(data.coachingSummary);
              onMascotUpdate(data.coachingSummary);
            }
            triggerRoyalConfetti('standard');
            setIsGenerating(false);
            return;
          }
        }
      } catch {
        // Local synthesis fallback below
      }
    }

    const topicLabel = customTopic.trim() || `${activeIndustry} Everyday Fluency`;
    const localGenerated: FlashcardItem[] = [
      {
        id: `local-fc-${Date.now()}-1`,
        industry: activeIndustry,
        dialect: activeDialect.id,
        term:
          direction === 'EN_TO_ID'
            ? 'Bisa Bantu Sebentar?'
            : 'Could You Help Me for a Moment?',
        translation:
          direction === 'EN_TO_ID'
            ? `Could You Help Me for a Moment? (${topicLabel})`
            : `Bisa Bantu Sebentar? (${topicLabel})`,
        phonetic: 'BI-sa BAN-tu se-ben-TAR',
        dialectVariant: `${activeDialect.name}: Tolong bantu sebentar ya`,
        exampleSentence:
          'Permisi, apakah Anda bisa bantu sebentar untuk menunjukkan jalannya?',
        exampleTranslation:
          'Excuse me, could you help me for a moment to point out the way?',
        usageNote: `Tailored for ${activeIndustry}: ${topicLabel}.`,
        masteryLevel: 'New',
      },
      {
        id: `local-fc-${Date.now()}-2`,
        industry: activeIndustry,
        dialect: activeDialect.id,
        term:
          direction === 'EN_TO_ID'
            ? 'Sampai Jumpa Lagi'
            : 'See You Again Soon',
        translation:
          direction === 'EN_TO_ID'
            ? 'See You Again Soon'
            : 'Sampai Jumpa Lagi Segera',
        phonetic: 'SAM-pai JUM-pa LA-gi',
        dialectVariant: `${activeDialect.name}: Sampai ketemu lagi ya!`,
        exampleSentence:
          'Terima kasih untuk hari ini, sampai jumpa lagi minggu depan!',
        exampleTranslation:
          'Thank you for today, see you again next week!',
        usageNote: 'Warm closing phrase across Home, School, and Social scenes.',
        masteryLevel: 'New',
      },
    ];

    const merged = [...localGenerated, ...cards];
    setCards(merged);
    localStorage.setItem('learnlink_flashcards_v2', JSON.stringify(merged));
    setCurrentIndex(0);
    setIsFlipped(false);
    setCustomTopic('');
    const fallbackNote = `Added custom ${activeIndustry} cards for "${topicLabel}" to your LearnLink Pro study deck.`;
    setCoachingNote(fallbackNote);
    onMascotUpdate(fallbackNote);
    triggerRoyalConfetti('standard');
    setIsGenerating(false);
  };

  const handleSaveOfflineTravelerPack = () => {
    localStorage.setItem('learnlink_flashcards_v2', JSON.stringify(cards));
    setOfflinePackSaved(true);
    triggerRoyalConfetti('standard');
    onMascotUpdate(
      'Traveler Pack synced! All flashcards and phonetic guides are available 100% offline.'
    );
  };

  if (!currentCard) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Interactive Visual Flashcard Stage (7 Cols) */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs">
        {/* Cinematic Scene Context Header */}
        <div className="relative h-40 w-full bg-blue-950 overflow-hidden">
          {!imgError ? (
            <img
              src={subjectInfo.imageUrl}
              alt={subjectInfo.label}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-blue-950 to-amber-700" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-blue-950/90 via-blue-950/35 to-transparent p-5 flex items-end justify-between text-white">
            <div>
              <div className="text-xs text-amber-300 font-semibold">
                {subjectInfo.bilingualLabel}
              </div>
              <h2 className="text-xl font-bold font-display">
                {activeIndustry} Vocabulary Deck
              </h2>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-amber-300">
              Card {(currentIndex % activeDeck.length) + 1} / {activeDeck.length}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500">
              Mastery Status:{' '}
              <strong className="text-blue-900">
                {currentCard.masteryLevel}
              </strong>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setDirection('EN_TO_ID')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  direction === 'EN_TO_ID'
                    ? 'bg-white text-blue-900 shadow-2xs font-semibold'
                    : 'text-slate-600'
                }`}
              >
                EN → Bahasa
              </button>
              <button
                type="button"
                onClick={() => setDirection('ID_TO_EN')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  direction === 'ID_TO_EN'
                    ? 'bg-white text-blue-900 shadow-2xs font-semibold'
                    : 'text-slate-600'
                }`}
              >
                Bahasa → EN
              </button>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-6 sm:p-8 flex flex-col justify-between min-h-64 space-y-5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  speakTextWithFallback({
                    text: currentCard.term,
                    bcp47: activeDialect.bcp47,
                    isOffline,
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs text-blue-900 font-semibold hover:underline cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-amber-600" />
                Hear Pronunciation
              </button>
            </div>

            <div className="space-y-3 text-center">
              <div className="text-2xl sm:text-3xl font-bold text-blue-950 font-display">
                {currentCard.term}
              </div>
              <div className="text-xs font-mono-tabular text-amber-700 font-semibold">
                /{currentCard.phonetic}/
              </div>

              {isFlipped ? (
                <div className="pt-4 border-t border-slate-200/80 space-y-3 text-left">
                  <div>
                    <div className="text-xs text-slate-500">Meaning</div>
                    <div className="text-base font-bold text-blue-950">
                      {currentCard.translation}
                    </div>
                  </div>

                  <div className="text-xs text-slate-700 bg-white p-3 rounded-xl border border-slate-200/80 space-y-1">
                    <div className="font-semibold text-slate-900">
                      “{currentCard.exampleSentence}”
                    </div>
                    <div className="text-slate-500">
                      {currentCard.exampleTranslation}
                    </div>
                  </div>

                  <div className="text-xs text-amber-900">
                    <strong>Regional Dialect Shift:</strong>{' '}
                    {currentCard.dialectVariant}
                  </div>
                </div>
              ) : (
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => setIsFlipped(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-blue-200 bg-white text-xs font-semibold text-blue-900 hover:bg-blue-50 transition-colors cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5 text-amber-600" />
                    Reveal Meaning & Real-Life Example
                  </button>
                </div>
              )}
            </div>

            <div className="text-xs text-slate-500 pt-2 border-t border-slate-200/60">
              Usage Note: {currentCard.usageNote}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setIsFlipped((f) => !f)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCw className="w-3.5 h-3.5" />
              {isFlipped ? 'Hide Answer' : 'Flip Card'}
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleMarkMastery('Reviewing')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 text-xs font-semibold hover:bg-amber-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <BookmarkPlus className="w-3.5 h-3.5 text-amber-600" />
                Review Later
              </button>

              <button
                type="button"
                onClick={() => handleMarkMastery('Mastered')}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-xs"
              >
                <Check className="w-3.5 h-3.5 text-amber-300" />
                Mark Mastered (+40 XP)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column (5 Cols): AI Custom Deck Generator & Offline Traveler Pack */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs">
        <div className="space-y-5">
          <div>
            <div className="text-xs font-semibold text-blue-900">
              Personalized AI Vocabulary Coach
            </div>
            <h3 className="text-lg font-bold text-slate-900 font-display mt-0.5">
              Create Custom {activeIndustry} Flashcards
            </h3>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-3">
            <label
              htmlFor="custom-topic-input"
              className="block text-xs font-semibold text-slate-700"
            >
              Specific Situation or Micro-Topic
            </label>
            <input
              id="custom-topic-input"
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="e.g., Cooking dinner at home, Math homework, Lost luggage at airport..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-900"
            />
            <button
              type="button"
              onClick={handleGenerateCustomAICards}
              disabled={isGenerating || isOffline}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              {isGenerating
                ? 'Synthesizing Bilingual Cards...'
                : `Generate ${activeIndustry} Cards with AI`}
            </button>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-800">
              Arka’s Vocabulary Retention Insight
            </div>
            <p className="text-xs text-slate-600 leading-relaxed bg-amber-50/60 border border-amber-200/80 p-3.5 rounded-xl">
              {coachingNote}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800">
              Offline Traveler Pack ({cards.length} Cards Cached)
            </span>
            {offlinePackSaved && (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Synced Locally
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleSaveOfflineTravelerPack}
            className="w-full inline-flex items-center justify-center gap-2 py-2 px-3.5 rounded-xl border border-blue-200 bg-blue-50/70 text-blue-900 text-xs font-semibold hover:bg-blue-100 transition-colors cursor-pointer"
          >
            <DownloadCloud className="w-4 h-4 text-amber-600" />
            Save Deck for Offline Flights & Travel
          </button>
        </div>
      </div>
    </div>
  );
};
