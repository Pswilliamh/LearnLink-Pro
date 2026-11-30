import React, { useState, useRef, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  Send,
  Sparkles,
  ClipboardPaste,
  Trash2,
  Sliders,
  X,
  MessageSquareText,
  ArrowLeftRight,
  BookOpen,
} from 'lucide-react';
import {
  speakTextWithFallback,
  stopActiveSpeechPlayback,
} from '../utils/speechUtils';
import { MASCOT_IMAGE_URL } from '../data/curriculum';

export interface ReaderChatMessage {
  id: string;
  sender: 'user' | 'ai';
  label: string;
  text: string;
  bcp47: 'en-US' | 'id-ID';
  companionTranslation?: string;
  pronunciationTip?: string;
}

interface AIReaderChatProps {
  mode: 'full' | 'drawer';
  learningDirection: 'EN_TO_ID' | 'ID_TO_EN';
  isOffline: boolean;
  onCloseDrawer?: () => void;
  onOpenFullReader?: () => void;
}

function detectTextLanguageBcp47(
  text: string,
  fallbackDirection: 'EN_TO_ID' | 'ID_TO_EN'
): 'id-ID' | 'en-US' {
  const lower = ` ${text.toLowerCase()} `;
  const idMarkers = [
    ' yang ',
    ' dan ',
    ' dengan ',
    ' untuk ',
    ' saya ',
    ' kamu ',
    ' kita ',
    ' selamat ',
    ' terima kasih',
    ' apakah ',
    ' bisa ',
    ' tidak ',
    ' adalah ',
    ' ini ',
    ' itu ',
    ' di ',
    ' ke ',
    ' dari ',
    ' dalam ',
    ' bahasa ',
  ];
  const enMarkers = [
    ' the ',
    ' and ',
    ' with ',
    ' for ',
    ' you ',
    ' this ',
    ' that ',
    ' have ',
    ' from ',
    ' welcome ',
    ' thank ',
    ' please ',
    ' would ',
    ' could ',
    ' hello ',
    ' morning ',
  ];

  let idHits = 0;
  let enHits = 0;
  for (const m of idMarkers) if (lower.includes(m)) idHits += 1;
  for (const m of enMarkers) if (lower.includes(m)) enHits += 1;

  if (idHits > enHits) return 'id-ID';
  if (enHits > idHits) return 'en-US';
  return fallbackDirection === 'EN_TO_ID' ? 'id-ID' : 'en-US';
}

const SAMPLE_PASTES = [
  {
    label: 'Bahasa Greeting',
    text: 'Selamat pagi semuanya! Terima kasih sudah datang hari ini. Mari kita belajar bahasa bersama dengan penuh semangat dan sukacita.',
  },
  {
    label: 'English Paragraph',
    text: 'Welcome aboard! Our flight to Jakarta will depart from Gate B24 shortly. Please keep your boarding pass and passport ready.',
  },
  {
    label: 'School Study Note',
    text: 'Permisi Pak, bolehkah saya bertanya mengenai jadwal presentasi kelompok kami minggu depan di perpustakaan kampus?',
  },
];

export const AIReaderChat: React.FC<AIReaderChatProps> = ({
  mode,
  learningDirection,
  isOffline,
  onCloseDrawer,
  onOpenFullReader,
}) => {
  const [messages, setMessages] = useState<ReaderChatMessage[]>([
    {
      id: 'welcome-reader',
      sender: 'ai',
      label: 'LearnLink Pro AI Voice Reader',
      text: 'Paste any English or Bahasa Indonesia text below and click Read Aloud—I will read every word clearly with live royal blue and gold word highlighting! You can also ask me to translate or give pronunciation tips.',
      bcp47: 'en-US',
      companionTranslation:
        'Tempel teks Bahasa Inggris atau Bahasa Indonesia di bawah ini lalu klik Bacakan—saya akan membacakannya dengan sorotan kata langsung berwarna biru dan emas!',
      pronunciationTip:
        'Click any single word in a bubble to hear it spoken on its own.',
    },
  ]);

  const [inputText, setInputText] = useState('');
  const [voiceMode, setVoiceMode] = useState<'auto' | 'en-US' | 'id-ID'>('auto');
  const [readingSpeed, setReadingSpeed] = useState<number>(0.95);
  const [activeReadingMsgId, setActiveReadingMsgId] = useState<string | null>(
    null
  );
  const [highlightedWordIdx, setHighlightedWordIdx] = useState<number>(-1);
  const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
  const [clipboardNotice, setClipboardNotice] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  useEffect(() => {
    return () => {
      stopActiveSpeechPlayback();
    };
  }, []);

  const resolveVoiceLang = (text: string): 'en-US' | 'id-ID' => {
    if (voiceMode === 'en-US') return 'en-US';
    if (voiceMode === 'id-ID') return 'id-ID';
    return detectTextLanguageBcp47(text, learningDirection);
  };

  const handleReadMessageAloud = (msg: ReaderChatMessage) => {
    if (activeReadingMsgId === msg.id) {
      stopActiveSpeechPlayback();
      setActiveReadingMsgId(null);
      setHighlightedWordIdx(-1);
      return;
    }

    const langToUse =
      voiceMode === 'auto' ? msg.bcp47 : voiceMode;

    speakTextWithFallback({
      text: msg.text,
      bcp47: langToUse,
      isOffline,
      rate: readingSpeed,
      voiceName: 'Kore',
      onStart: () => {
        setActiveReadingMsgId(msg.id);
        setHighlightedWordIdx(0);
      },
      onWordIndexChange: (idx) => {
        setHighlightedWordIdx(idx);
      },
      onEnd: () => {
        setActiveReadingMsgId(null);
        setHighlightedWordIdx(-1);
      },
    });
  };

  // Immediate Paste & Read Aloud (no waiting, reads verbatim with word highlighting!)
  const handlePasteAndReadVerbatim = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;

    const detectedBcp47 = resolveVoiceLang(trimmed);
    const wordCount = trimmed.split(/\s+/).filter(Boolean).length;

    const newMsg: ReaderChatMessage = {
      id: `read-${Date.now()}`,
      sender: 'user',
      label: `Pasted Text · ${
        detectedBcp47 === 'id-ID' ? 'Bahasa Indonesia' : 'English'
      } (${wordCount} words)`,
      text: trimmed,
      bcp47: detectedBcp47,
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText('');

    // Start reading immediately with live Royal Blue & Gold word highlighting
    setTimeout(() => {
      handleReadMessageAloud(newMsg);
    }, 60);
  };

  // Ask AI to Translate, Explain, Simplify, or Discuss & Read Aloud
  const handleAskAIAndRead = async (
    action: 'translate' | 'explain' | 'simplify' | 'chat' = 'chat'
  ) => {
    const trimmed = inputText.trim();
    if (!trimmed || isAiThinking) return;

    const detectedBcp47 = resolveVoiceLang(trimmed);
    const userMsg: ReaderChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      label:
        action === 'translate'
          ? 'Translate & Read Aloud'
          : action === 'explain'
          ? 'Pronunciation Breakdown Request'
          : action === 'simplify'
          ? 'Simplify & Read Aloud'
          : 'Pasted to AI Reader',
      text: trimmed,
      bcp47: detectedBcp47,
    };

    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInputText('');
    setIsAiThinking(true);

    if (!isOffline && navigator.onLine) {
      try {
        const res = await fetch('/api/gemini/reader-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: trimmed,
            action,
            learningDirection,
            history: updatedHistory.map((m) => ({
              sender: m.sender,
              text: m.text,
            })),
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (!data.useLocalFallback && data.spokenText) {
            const aiBcp47: 'en-US' | 'id-ID' =
              data.spokenLangBcp47 === 'id-ID' ? 'id-ID' : 'en-US';
            const aiMsg: ReaderChatMessage = {
              id: `ai-${Date.now()}`,
              sender: 'ai',
              label:
                action === 'translate'
                  ? 'LearnLink Pro AI · Bilingual Translation'
                  : 'LearnLink Pro AI · Voice Reader',
              text: data.spokenText,
              bcp47: aiBcp47,
              companionTranslation: data.companionTranslation,
              pronunciationTip: data.pronunciationTip,
            };
            setMessages((prev) => [...prev, aiMsg]);
            setIsAiThinking(false);
            setTimeout(() => handleReadMessageAloud(aiMsg), 80);
            return;
          }
        }
      } catch {
        // Fall through to instant local reader response
      }
    }

    // Instant Local / Offline AI Reader Fallback (reads your exact pasted text with syllable guidance!)
    const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
    const isId = detectedBcp47 === 'id-ID';
    const localAiMsg: ReaderChatMessage = {
      id: `ai-local-${Date.now()}`,
      sender: 'ai',
      label: 'LearnLink Pro Voice Reader (Instant Mode)',
      text: trimmed,
      bcp47: detectedBcp47,
      pronunciationTip: isId
        ? `Reading ${wordCount} Bahasa Indonesia words clearly at ${readingSpeed.toFixed(
            2
          )}x speed. Click any individual word to hear it isolated.`
        : `Reading ${wordCount} English words clearly at ${readingSpeed.toFixed(
            2
          )}x speed. Click any individual word to hear it isolated.`,
    };
    setMessages((prev) => [...prev, localAiMsg]);
    setIsAiThinking(false);
    setTimeout(() => handleReadMessageAloud(localAiMsg), 80);
  };

  const handlePasteFromClipboard = async () => {
    setClipboardNotice(null);
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const clip = await navigator.clipboard.readText();
        if (clip) {
          setInputText((prev) => (prev ? `${prev}\n${clip}` : clip));
          return;
        }
      }
      setClipboardNotice('Use Ctrl+V / Cmd+V inside the text box to paste.');
    } catch {
      setClipboardNotice('Use Ctrl+V / Cmd+V inside the text box to paste.');
    }
  };

  const isDrawer = mode === 'drawer';

  return (
    <div
      className={
        isDrawer
          ? 'flex flex-col h-full bg-white'
          : 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch'
      }
    >
      {/* Main AI Reader Chat Stream */}
      <div
        className={
          isDrawer
            ? 'flex-1 flex flex-col min-h-0'
            : 'lg:col-span-8 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs min-h-[600px]'
        }
      >
        {/* Header Bar */}
        <div className="bg-blue-950 text-white px-5 py-4 flex items-center justify-between gap-3 border-b border-amber-500/30 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={MASCOT_IMAGE_URL}
              alt="LearnLink Pro AI Reader"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-lg object-cover border border-amber-400 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-sm font-bold font-display truncate">
                AI Text Reader & Chat
              </div>
              <div className="text-[11px] text-amber-300 truncate">
                Paste any English or Bahasa text · Live Royal Blue & Gold Read-Aloud
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isDrawer && onOpenFullReader && (
              <button
                type="button"
                onClick={onOpenFullReader}
                className="px-2.5 py-1.5 rounded-lg bg-blue-900 text-[11px] font-semibold text-amber-300 hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                Full View
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                stopActiveSpeechPlayback();
                setActiveReadingMsgId(null);
                setHighlightedWordIdx(-1);
                setMessages((prev) => prev.slice(0, 1));
              }}
              className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-blue-900 transition-colors cursor-pointer"
              title="Clear chat history"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            {isDrawer && onCloseDrawer && (
              <button
                type="button"
                onClick={() => {
                  stopActiveSpeechPlayback();
                  setActiveReadingMsgId(null);
                  onCloseDrawer();
                }}
                className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-blue-900 transition-colors cursor-pointer"
                aria-label="Close AI Reader Chat"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Compact Voice Controls Strip (Always visible in Drawer & Full View) */}
        <div className="bg-slate-50 border-b border-slate-200 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-1 bg-white border border-slate-200 p-0.5 rounded-lg">
            {(
              [
                { id: 'auto', label: 'Auto Voice' },
                { id: 'en-US', label: 'English' },
                { id: 'id-ID', label: 'Bahasa ID' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setVoiceMode(opt.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  voiceMode === opt.id
                    ? 'bg-blue-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Sliders className="w-3.5 h-3.5 text-amber-600" />
            <span className="text-slate-600 font-medium">Speed:</span>
            <input
              type="range"
              min="0.70"
              max="1.25"
              step="0.05"
              value={readingSpeed}
              onChange={(e) => setReadingSpeed(parseFloat(e.target.value))}
              className="w-20 accent-blue-900 cursor-pointer"
              aria-label="AI reading speed"
            />
            <span className="font-mono-tabular font-bold text-blue-900 w-9">
              {readingSpeed.toFixed(2)}x
            </span>
          </div>
        </div>

        {/* Chat Messages with Word-by-Word Highlighting */}
        <div
          className={`flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 ${
            isDrawer ? '' : 'max-h-[460px]'
          }`}
        >
          {messages.map((msg) => {
            const isReadingThis = activeReadingMsgId === msg.id;
            const words = msg.text.split(/\s+/).filter(Boolean);
            const isUser = msg.sender === 'user';

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isUser ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`w-full max-w-2xl rounded-2xl p-4 space-y-2.5 border ${
                    isReadingThis
                      ? 'bg-white border-amber-500 ring-2 ring-blue-900/15 shadow-sm'
                      : isUser
                      ? 'bg-blue-50/70 border-blue-200 text-slate-900'
                      : 'bg-slate-50 border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-blue-950">
                      {msg.label}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleReadMessageAloud(msg)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isReadingThis
                          ? 'bg-amber-600 text-white'
                          : 'bg-blue-900 text-white hover:bg-blue-800'
                      }`}
                    >
                      {isReadingThis ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5" />
                          Stop Reading
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                          Read Aloud
                        </>
                      )}
                    </button>
                  </div>

                  {/* Interactive Word-by-Word Highlighting Text */}
                  <div className="flex flex-wrap gap-x-1.5 gap-y-1.5 text-sm sm:text-base leading-relaxed font-medium">
                    {words.map((word, idx) => {
                      const isCurrent =
                        isReadingThis && highlightedWordIdx === idx;
                      const isSpoken =
                        isReadingThis &&
                        highlightedWordIdx > -1 &&
                        idx < highlightedWordIdx;

                      let cls =
                        'text-slate-800 hover:text-blue-900 hover:bg-blue-100/60 px-1 py-0.5 rounded-md';
                      if (isCurrent) {
                        cls =
                          'bg-blue-900 text-white ring-2 ring-amber-400 px-1.5 py-0.5 rounded-md shadow-xs';
                      } else if (isSpoken) {
                        cls =
                          'bg-amber-100 text-blue-950 border-b-2 border-amber-500 px-1 py-0.5 rounded-sm';
                      }

                      return (
                        <button
                          key={`${msg.id}-w-${idx}`}
                          type="button"
                          onClick={() =>
                            speakTextWithFallback({
                              text: word,
                              bcp47: msg.bcp47,
                              isOffline,
                              rate: 0.88,
                            })
                          }
                          className={`transition-colors cursor-pointer text-left ${cls}`}
                          title="Click to hear this word"
                        >
                          {word}
                        </button>
                      );
                    })}
                  </div>

                  {msg.companionTranslation && (
                    <div className="pt-2 border-t border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
                      <span>
                        <strong className="text-blue-900">
                          Bilingual Mirror:{' '}
                        </strong>
                        “{msg.companionTranslation}”
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          speakTextWithFallback({
                            text: msg.companionTranslation || '',
                            bcp47: msg.bcp47 === 'id-ID' ? 'en-US' : 'id-ID',
                            isOffline,
                            rate: readingSpeed,
                          })
                        }
                        className="inline-flex items-center gap-1 text-blue-900 font-semibold hover:underline cursor-pointer shrink-0 self-start"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-amber-600" />
                        Hear Mirror
                      </button>
                    </div>
                  )}

                  {msg.pronunciationTip && (
                    <div className="text-[11px] text-amber-900 bg-amber-50/80 border border-amber-200/80 rounded-lg px-3 py-1.5">
                      <strong>Tip:</strong> {msg.pronunciationTip}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        {/* Paste-to-Read Input Composer */}
        <div className="border-t border-slate-200 bg-white p-4 space-y-3 shrink-0">
          {/* Quick Paste Samples */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-500 font-medium">
                Quick Try:
              </span>
              {SAMPLE_PASTES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => setInputText(sample.text)}
                  className="px-2.5 py-1 rounded-md border border-slate-200 bg-slate-50 text-[11px] font-semibold text-blue-900 hover:bg-blue-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handlePasteFromClipboard}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 hover:text-amber-800 cursor-pointer whitespace-nowrap"
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              Paste Clipboard
            </button>
          </div>

          {clipboardNotice && (
            <div className="text-[11px] text-amber-800">{clipboardNotice}</div>
          )}

          <textarea
            rows={isDrawer ? 3 : 4}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                handlePasteAndReadVerbatim();
              }
            }}
            placeholder="Paste any paragraph, email, homework, or message here (English or Bahasa Indonesia) for the AI to read aloud..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-blue-900 resize-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handlePasteAndReadVerbatim}
                disabled={!inputText.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40 shadow-2xs"
              >
                <Volume2 className="w-4 h-4 text-amber-300" />
                Read Pasted Text Aloud
              </button>

              <button
                type="button"
                onClick={() => handleAskAIAndRead('translate')}
                disabled={!inputText.trim() || isAiThinking}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 text-xs font-semibold hover:bg-amber-100 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-amber-600" />
                {isAiThinking ? 'Working...' : 'Translate & Read'}
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleAskAIAndRead('chat')}
              disabled={!inputText.trim() || isAiThinking}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5 text-amber-300" />
              {isAiThinking ? 'Replying...' : 'Ask AI Coach'}
            </button>
          </div>
        </div>
      </div>

      {/* Right Guide Panel (Only rendered in Full Studio Mode) */}
      {!isDrawer && (
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-6 shadow-xs">
          <div className="space-y-5">
            <div>
              <div className="text-xs font-semibold text-blue-900">
                Paste-to-Read Voice Studio
              </div>
              <h3 className="text-lg font-bold text-slate-900 font-display mt-0.5">
                How to Use the AI Text Reader
              </h3>
            </div>

            <div className="space-y-3 text-xs text-slate-600">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="font-bold text-blue-950">
                  01. Paste Anything to Hear Immediately
                </div>
                <p className="leading-relaxed">
                  Paste homework, emails, travel messages, or stories in English or Bahasa Indonesia, then click <strong>Read Pasted Text Aloud</strong>.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="font-bold text-blue-950">
                  02. Watch Royal Blue & Gold Word Highlighting
                </div>
                <p className="leading-relaxed">
                  Every word highlights live as the AI reads. Click any individual word in the chat window to replay it slowly on its own.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1">
                <div className="font-bold text-amber-950 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  03. Bidirectional Translate & Read
                </div>
                <p className="leading-relaxed text-slate-700">
                  Click <strong>Translate & Read</strong> to automatically convert English ↔ Bahasa Indonesia and hear both versions side by side.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
            <div className="flex items-center gap-2 font-semibold text-blue-950">
              <BookOpen className="w-4 h-4 text-amber-600" />
              <span>Keyboard Shortcut</span>
            </div>
            <p>
              Press <strong className="font-mono-tabular text-slate-800">Ctrl + Enter</strong> (or <strong className="font-mono-tabular text-slate-800">Cmd + Enter</strong>) right after pasting to start reading aloud immediately.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export const FloatingAIReaderLauncher: React.FC<{
  isOpen: boolean;
  onToggle: () => void;
}> = ({ isOpen, onToggle }) => {
  if (isOpen) return null;
  return (
    <button
      type="button"
      onClick={onToggle}
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-900 text-white text-xs font-semibold shadow-lg border border-amber-400/70 hover:bg-blue-800 transition-transform hover:scale-[1.02] cursor-pointer whitespace-nowrap"
    >
      <MessageSquareText className="w-4 h-4 text-amber-300" />
      <span>AI Paste & Read Chat</span>
    </button>
  );
};
