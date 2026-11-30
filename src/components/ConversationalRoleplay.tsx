import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Mic,
  Square,
  Volume2,
  Sparkles,
  Compass,
  AlertTriangle,
} from 'lucide-react';
import {
  ROLEPLAY_SCENARIOS,
  RoleplayScenario,
  DialectOption,
  IndustryTrack,
} from '../data/curriculum';
import { speakTextWithFallback } from '../utils/speechUtils';
import { triggerRoyalConfetti } from '../utils/confetti';

interface DialogueMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  translation?: string;
  pronunciationGuide?: string;
  vocabularyCoaching?: string;
}

interface ConversationalRoleplayProps {
  activeIndustry: IndustryTrack;
  activeDialect: DialectOption;
  isOffline: boolean;
  onLessonComplete: (result: {
    title: string;
    subtitle: string;
    xpEarned: number;
    accuracyScore?: number;
    mascotQuote: string;
  }) => void;
  onMascotUpdate: (msg: string, sub?: string) => void;
}

export const ConversationalRoleplay: React.FC<ConversationalRoleplayProps> = ({
  activeIndustry,
  activeDialect,
  isOffline,
  onLessonComplete,
  onMascotUpdate,
}) => {
  const [selectedScenario, setSelectedScenario] = useState<RoleplayScenario>(
    () =>
      ROLEPLAY_SCENARIOS.find((s) => s.industry === activeIndustry) ||
      ROLEPLAY_SCENARIOS[0]
  );

  const [messages, setMessages] = useState<DialogueMessage[]>([
    {
      id: 'init-1',
      sender: 'agent',
      text: selectedScenario.openingLineTarget,
      translation: selectedScenario.openingLineTranslation,
    },
  ]);

  const [userInput, setUserInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);
  const [suggestedReplies, setSuggestedReplies] = useState(
    selectedScenario.suggestedStarters
  );
  const [latestVocabCoaching, setLatestVocabCoaching] = useState<string>(
    'Respond naturally in Bahasa Indonesia or English—your AI conversation partner adapts to your subject and regional dialect.'
  );

  const recognitionRef = useRef<any>(null);

  const handleSelectScenario = (scenario: RoleplayScenario) => {
    setSelectedScenario(scenario);
    setImgError(false);
    setMicError(null);
    setMessages([
      {
        id: `init-${scenario.id}`,
        sender: 'agent',
        text: scenario.openingLineTarget,
        translation: scenario.openingLineTranslation,
      },
    ]);
    setSuggestedReplies(scenario.suggestedStarters);
    setLatestVocabCoaching(
      `Joined ${scenario.industry} conversation with ${scenario.agentName} (${scenario.agentRole}). Tap a starter phrase or press the microphone to speak!`
    );
  };

  // Sync automatically when the user picks At Home, School, Airport, etc.
  useEffect(() => {
    const match = ROLEPLAY_SCENARIOS.find((s) => s.industry === activeIndustry);
    if (match && match.id !== selectedScenario.id) {
      handleSelectScenario(match);
    }
  }, [activeIndustry]);

  const getOfflineScenarioReply = (
    industry: IndustryTrack
  ): { text: string; translation: string; coaching: string } => {
    switch (industry) {
      case 'At Home':
        return {
          text: 'Terima kasih banyak ya! Nanti sore kalau sudah selesai belajar, kita masak makan malam bersama di dapur ya.',
          translation:
            'Thank you so much! Later this afternoon once you finish studying, let us cook dinner together in the kitchen.',
          coaching:
            'Warm household tone! Notice how "kita ... bersama" creates natural family warmth.',
        };
      case 'School':
        return {
          text: 'Pertanyaan yang sangat bagus! Silakan kirim draf slide kelompok Anda sebelum hari Kamis agar Bapak bisa memberi masukan.',
          translation:
            'That is a very good question! Please send your group’s slide draft before Thursday so I can give feedback.',
          coaching:
            'Polite classroom register! Using "Permisi Pak/Bu" before your question is always respected.',
        };
      case 'Airport':
        return {
          text: 'Certainly! Here is your boarding pass for Seat 14A by the window. Boarding at Gate B24 begins in thirty-five minutes—have a smooth flight!',
          translation:
            'Tentu saja! Ini kartu pas naik Anda untuk Kursi 14A dekat jendela. Boarding di Gerbang B24 dimulai dalam tiga puluh lima menit—selamat jalan!',
          coaching:
            'Clear airport phrasing! Confirming seat preference and gate timing keeps transit stress-free.',
        };
      case 'Business':
        return {
          text: 'Tanggapan yang sangat strategis. Kami setuju memprioritaskan efisiensi sistem dan siap menjadwalkan tindak lanjut minggu depan.',
          translation:
            'A very strategic response. We agree to prioritize system efficiency and are ready to schedule next week’s follow-up.',
          coaching:
            'Polished executive register suitable for formal Indonesian and international meetings.',
        };
      case 'Travel':
        return {
          text: 'Matur suksma! Tentu saja, perahu kayu kami siap berangkat pukul delapan pagi dan kami sudah menyiapkan kopi hangat untuk perjalanan Anda.',
          translation:
            'Thank you very much! Of course, our wooden boat is ready to depart at eight in the morning with warm coffee for your trip.',
          coaching:
            'Friendly travel courtesy—adding local greetings earns instant hospitality.',
        };
      default:
        return {
          text: 'Wah seru banget itu! Setuju sih, kapan-kapan kita wajib ngobrol bareng lagi di kafe ini akhir pekan depan.',
          translation:
            'Wow that sounds awesome! Totally agree, sometime soon we have to hang out and chat again at this cafe next weekend.',
          coaching:
            'Relaxed and natural everyday conversation cadence!',
        };
    }
  };

  const handleSendMessage = async (textToSubmit?: string) => {
    const content = (
      textToSubmit !== undefined ? textToSubmit : userInput
    ).trim();
    if (!content || isSending) return;

    const userMsg: DialogueMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: content,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setUserInput('');
    setIsSending(true);

    if (!isOffline && navigator.onLine) {
      try {
        const res = await fetch('/api/gemini/roleplay', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scenarioTitle: selectedScenario.title,
            scenarioIndustry: selectedScenario.industry,
            agentName: selectedScenario.agentName,
            agentRole: selectedScenario.agentRole,
            dialect: activeDialect.name,
            history: nextHistory.map((m) => ({
              sender: m.sender,
              text: m.text,
            })),
            userMessage: content,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (!data.useLocalFallback && data.replyTargetLang) {
            const agentMsg: DialogueMessage = {
              id: `agent-${Date.now()}`,
              sender: 'agent',
              text: data.replyTargetLang,
              translation: data.replyTranslation,
              pronunciationGuide: data.pronunciationGuide,
              vocabularyCoaching: data.vocabularyCoaching,
            };

            setMessages((prev) => [...prev, agentMsg]);
            if (data.vocabularyCoaching) {
              setLatestVocabCoaching(data.vocabularyCoaching);
            }
            if (
              Array.isArray(data.suggestedReplies) &&
              data.suggestedReplies.length > 0
            ) {
              setSuggestedReplies(data.suggestedReplies);
            }

            onMascotUpdate(
              data.mascotPraise ||
                `Great conversational turn with ${selectedScenario.agentName}!`,
              data.vocabularyCoaching
            );

            speakTextWithFallback({
              text: agentMsg.text,
              bcp47: activeDialect.bcp47,
              isOffline,
              voiceName: 'Kore',
            });

            const userTurnCount = nextHistory.filter(
              (m) => m.sender === 'user'
            ).length;
            if (userTurnCount === 3) {
              triggerRoyalConfetti('grand');
              onLessonComplete({
                title: 'Real-Life Conversation Milestone!',
                subtitle: `Completed 3-Turn Scene: ${selectedScenario.title}`,
                xpEarned: 160,
                mascotQuote:
                  data.mascotPraise ||
                  'You navigated a real-world speaking scene with natural fluency!',
              });
            }

            setIsSending(false);
            return;
          }
        }
      } catch {
        // Fallback below
      }
    }

    const localResponse = getOfflineScenarioReply(selectedScenario.industry);
    const offlineReply: DialogueMessage = {
      id: `agent-offline-${Date.now()}`,
      sender: 'agent',
      text: localResponse.text,
      translation: localResponse.translation,
      vocabularyCoaching: localResponse.coaching,
    };

    setMessages((prev) => [...prev, offlineReply]);
    setLatestVocabCoaching(localResponse.coaching);
    speakTextWithFallback({
      text: offlineReply.text,
      bcp47: activeDialect.bcp47,
      isOffline: true,
    });

    const userTurnCount = nextHistory.filter((m) => m.sender === 'user').length;
    if (userTurnCount === 2) {
      triggerRoyalConfetti('standard');
      onLessonComplete({
        title: `${selectedScenario.industry} Conversation Completed!`,
        subtitle: selectedScenario.title,
        xpEarned: 125,
        mascotQuote:
          'Fantastic speaking practice! Try switching to another real-life setting next.',
      });
    }
    setIsSending(false);
  };

  const handleToggleVoiceDictation = () => {
    setMicError(null);
    if (isListeningVoice) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
      setIsListeningVoice(false);
      return;
    }

    const SpeechRec =
      (
        window as unknown as {
          SpeechRecognition?: any;
          webkitSpeechRecognition?: any;
        }
      ).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: any })
        .webkitSpeechRecognition;

    if (!SpeechRec) {
      setMicError(
        'Voice dictation requires Chrome or Android Chrome. You can also click any suggested starter prompt or type your reply.'
      );
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = activeDialect.bcp47;
      rec.continuous = false;
      rec.interimResults = true;

      rec.onresult = (e: any) => {
        let transcript = '';
        for (let i = 0; i < e.results.length; i++) {
          transcript += e.results[i][0].transcript;
        }
        setUserInput(transcript);
      };

      rec.onend = () => {
        setIsListeningVoice(false);
      };

      rec.onerror = (e: any) => {
        setIsListeningVoice(false);
        if (e?.error === 'not-allowed' || e?.error === 'service-not-allowed') {
          setMicError(
            'Microphone permission was blocked. Allow mic access in your browser address bar or click a suggested phrase below.'
          );
        }
      };

      rec.start();
      recognitionRef.current = rec;
      setIsListeningVoice(true);
    } catch {
      setIsListeningVoice(false);
      setMicError(
        'Could not start voice dictation. Please check microphone permissions.'
      );
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Column (5 Cols): Cinematic Visual Scene & Coaching */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-xs">
        <div className="space-y-4">
          <div className="text-xs font-semibold text-blue-900">
            Real-World Speaking Scenarios (6 Settings)
          </div>

          <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-xl">
            {ROLEPLAY_SCENARIOS.map((sc) => {
              const active = sc.id === selectedScenario.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleSelectScenario(sc)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-blue-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {sc.industry}
                </button>
              );
            })}
          </div>

          <div className="relative h-52 sm:h-60 w-full rounded-xl overflow-hidden border border-slate-200 bg-gradient-to-br from-blue-950 via-blue-900 to-amber-700 flex items-center justify-center">
            {!imgError ? (
              <img
                src={selectedScenario.imageUrl}
                alt={selectedScenario.title}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center p-6 text-white space-y-2">
                <Compass className="w-10 h-10 text-amber-300 mx-auto" />
                <div className="font-display font-bold text-base">
                  {selectedScenario.title}
                </div>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-blue-950/90 via-blue-950/35 to-transparent flex flex-col justify-end p-4 text-white">
              <div className="text-xs text-amber-300 font-semibold">
                {selectedScenario.industry} · {selectedScenario.agentRole}
              </div>
              <h3 className="text-lg font-bold font-display">
                {selectedScenario.title}
              </h3>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            {selectedScenario.settingDescription}
          </p>
        </div>

        <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-950">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Personalized Vocabulary & Tone Feedback</span>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            {latestVocabCoaching}
          </p>
        </div>
      </div>

      {/* Right Column (7 Cols): Live Conversational Agent Stream */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div>
            <div className="text-xs text-slate-500">
              {selectedScenario.industry} Partner · {activeDialect.name}
            </div>
            <h3 className="text-base font-bold text-slate-900 font-display">
              {selectedScenario.agentName}
            </h3>
          </div>
          <span className="text-xs font-mono-tabular text-blue-900 font-semibold">
            {messages.filter((m) => m.sender === 'user').length} / 3 Turns for
            Milestone
          </span>
        </div>

        <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isUser ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-xl rounded-2xl p-4 space-y-2 ${
                    isUser
                      ? 'bg-blue-900 text-white'
                      : 'bg-slate-50 border border-slate-200 text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 text-xs opacity-80">
                    <span className="font-semibold">
                      {isUser ? 'You' : selectedScenario.agentName}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakTextWithFallback({
                          text: msg.text,
                          bcp47: activeDialect.bcp47,
                          isOffline,
                        })
                      }
                      className="inline-flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Listen
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed font-medium">
                    {msg.text}
                  </p>

                  {msg.translation && (
                    <p
                      className={`text-xs pt-1.5 border-t ${
                        isUser
                          ? 'border-blue-800 text-blue-100'
                          : 'border-slate-200 text-slate-500'
                      }`}
                    >
                      Translation: “{msg.translation}”
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100">
          {micError && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{micError}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="text-xs text-slate-500 font-medium">
              Suggested Starters (Click to send right away):
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {suggestedReplies.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isSending}
                  onClick={() => handleSendMessage(item.phrase)}
                  className="text-left p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50/60 hover:border-blue-300 transition-colors cursor-pointer space-y-0.5"
                >
                  <div className="text-xs font-semibold text-blue-950 line-clamp-2">
                    “{item.phrase}”
                  </div>
                  <div className="text-[11px] text-slate-500 line-clamp-1">
                    {item.translation}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleVoiceDictation}
              className={`p-2.5 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                isListeningVoice
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-slate-50 text-blue-900 border-slate-200 hover:bg-blue-50'
              }`}
              title="Speak your reply with microphone"
            >
              {isListeningVoice ? (
                <Square className="w-4 h-4" />
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </button>

            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSendMessage();
                }
              }}
              placeholder={`Reply to ${selectedScenario.agentName} in Bahasa Indonesia or English...`}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-900"
            />

            <button
              type="button"
              onClick={() => handleSendMessage()}
              disabled={!userInput.trim() || isSending}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5 text-amber-300" />
              {isSending ? 'Replying...' : 'Send Reply'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
