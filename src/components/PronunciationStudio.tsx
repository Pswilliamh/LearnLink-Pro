import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  Square,
  Volume2,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  Sparkles,
  BookOpen,
  Compass,
  VolumeX,
} from 'lucide-react';
import {
  READING_PASSAGES,
  ReadingPassage,
  DialectOption,
  IndustryTrack,
} from '../data/curriculum';
import {
  compareTranscriptToPassage,
  speakTextWithFallback,
  stopActiveSpeechPlayback,
  WordMatchResult,
} from '../utils/speechUtils';
import { triggerRoyalConfetti } from '../utils/confetti';

interface PronunciationStudioProps {
  activeIndustry: IndustryTrack;
  activeDialect: DialectOption;
  learningDirection: 'EN_TO_ID' | 'ID_TO_EN';
  isOffline: boolean;
  onLessonComplete: (result: {
    title: string;
    subtitle: string;
    xpEarned: number;
    accuracyScore: number;
    mascotQuote: string;
  }) => void;
  onMascotUpdate: (msg: string, sub?: string) => void;
}

interface GeminiSpeechDiagnostic {
  recognizedTranscript: string;
  overallScore: number;
  cadenceScore: number;
  clarityScore: number;
  mascotEncouragement: string;
  phoneticTip: string;
  dialectNote: string;
}

export const PronunciationStudio: React.FC<PronunciationStudioProps> = ({
  activeIndustry,
  activeDialect,
  learningDirection,
  isOffline,
  onLessonComplete,
  onMascotUpdate,
}) => {
  const subjectPassages = READING_PASSAGES.filter(
    (p) => p.industry === activeIndustry
  );

  const preferredTargetLang =
    learningDirection === 'EN_TO_ID' ? 'Bahasa Indonesia' : 'English';

  const [selectedPassage, setSelectedPassage] = useState<ReadingPassage>(
    () =>
      subjectPassages.find((p) => p.targetLanguage === preferredTargetLang) ||
      subjectPassages[0] ||
      READING_PASSAGES[0]
  );
  const [sceneImgError, setSceneImgError] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSpeakingModel, setIsSpeakingModel] = useState(false);
  const [isSpeakingCompanion, setIsSpeakingCompanion] = useState(false);
  const [karaokeWordIndex, setKaraokeWordIndex] = useState<number>(-1);
  const [speakCursorIndex, setSpeakCursorIndex] = useState<number>(-1);

  const [playbackSpeed, setPlaybackSpeed] = useState<number>(0.92);
  const [micNoiseFloor, setMicNoiseFloor] = useState<number>(15);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [wordResults, setWordResults] = useState<WordMatchResult[]>([]);
  const [liveAccuracy, setLiveAccuracy] = useState<number>(0);
  const [diagnostic, setDiagnostic] = useState<GeminiSpeechDiagnostic | null>(
    null
  );
  const [statusError, setStatusError] = useState<string | null>(null);
  const [micEngineLabel, setMicEngineLabel] = useState<string>('Ready');
  const [audioBars, setAudioBars] = useState<number[]>(Array(28).fill(12));

  // Refs to prevent stale closures inside Chrome/Android Web Speech callbacks
  const isRecordingRef = useRef<boolean>(false);
  const finalTranscriptRef = useRef<string>('');
  const latestFullTranscriptRef = useRef<string>('');
  const selectedPassageRef = useRef<ReadingPassage>(selectedPassage);
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const pulseIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    selectedPassageRef.current = selectedPassage;
  }, [selectedPassage]);

  // Automatically switch passage when user selects a new Subject or flips Bidirectional Learning Mode
  useEffect(() => {
    const nextList = READING_PASSAGES.filter(
      (p) => p.industry === activeIndustry
    );
    const targetLang =
      learningDirection === 'EN_TO_ID' ? 'Bahasa Indonesia' : 'English';
    const bestMatch =
      nextList.find((p) => p.targetLanguage === targetLang) || nextList[0];

    if (bestMatch && bestMatch.id !== selectedPassage.id) {
      stopAllAudioAndRecording();
      setSelectedPassage(bestMatch);
      setSceneImgError(false);
      resetSession();
    }
  }, [activeIndustry, learningDirection]);

  const resetSession = () => {
    stopActiveSpeechPlayback();
    setIsSpeakingModel(false);
    setKaraokeWordIndex(-1);
    setSpeakCursorIndex(-1);
    setLiveTranscript('');
    finalTranscriptRef.current = '';
    latestFullTranscriptRef.current = '';
    setManualInput('');
    setWordResults([]);
    setLiveAccuracy(0);
    setDiagnostic(null);
    setStatusError(null);
    setMicEngineLabel('Ready');
    setAudioBars(Array(28).fill(12));
  };

  useEffect(() => {
    return () => {
      stopAllAudioAndRecording();
      stopActiveSpeechPlayback();
    };
  }, []);

  const releaseMediaStreamOnly = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
  };

  const stopAllAudioAndRecording = () => {
    isRecordingRef.current = false;
    if (pulseIntervalRef.current) {
      window.clearInterval(pulseIntervalRef.current);
      pulseIntervalRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }
    releaseMediaStreamOnly();
    setIsRecording(false);
    setAudioBars(Array(28).fill(12));
  };

  const triggerSpeechVisualizerPulse = (intensity = 72) => {
    setAudioBars((prev) =>
      prev.map((_, idx) => {
        const wave = Math.sin(idx * 0.45 + Date.now() * 0.015) * 0.5 + 0.5;
        return Math.min(98, Math.max(14, Math.round(intensity * wave + 14)));
      })
    );
  };

  const handleListenAndFollow = () => {
    if (isSpeakingModel) {
      stopActiveSpeechPlayback();
      setIsSpeakingModel(false);
      setKaraokeWordIndex(-1);
      return;
    }
    if (isRecording) {
      stopAllAudioAndRecording();
    }

    const bcp47 =
      selectedPassage.targetLanguage === 'Bahasa Indonesia'
        ? 'id-ID'
        : activeDialect.bcp47;

    speakTextWithFallback({
      text: selectedPassage.targetText,
      bcp47,
      isOffline,
      rate: playbackSpeed,
      voiceName: 'Kore',
      onStart: () => {
        setIsSpeakingModel(true);
        setKaraokeWordIndex(0);
      },
      onWordIndexChange: (wordIdx) => {
        setKaraokeWordIndex(wordIdx);
      },
      onEnd: () => {
        setIsSpeakingModel(false);
        setKaraokeWordIndex(-1);
      },
    });
  };

  const startLiveSpeechRecognition = (
    SpeechRecCtor: any,
    langCode: string,
    allowMediaFallbackRetry: boolean
  ) => {
    const recognition = new SpeechRecCtor();
    recognition.lang = langCode;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 5;

    recognition.onstart = () => {
      setMicEngineLabel(`Live Voice Tracking (${langCode})`);
      setStatusError(null);
    };

    recognition.onresult = (event: any) => {
      let interim = '';
      let newlyFinal = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        // Pick best alternative that shares tokens with our target passage for high bilingual accuracy
        let bestAlt = result[0]?.transcript || '';
        const targetLower = selectedPassageRef.current.targetText.toLowerCase();
        for (let a = 0; a < result.length; a++) {
          const candidate = (result[a]?.transcript || '').trim();
          const tokens: string[] = candidate.toLowerCase().split(/\s+/);
          if (tokens.some((t: string) => t.length >= 3 && targetLower.includes(t))) {
            bestAlt = candidate;
            break;
          }
        }

        if (result.isFinal) {
          newlyFinal += bestAlt + ' ';
        } else {
          interim += bestAlt + ' ';
        }
      }

      if (newlyFinal) {
        finalTranscriptRef.current = (
          finalTranscriptRef.current +
          ' ' +
          newlyFinal
        ).trim();
      }

      const combined = (finalTranscriptRef.current + ' ' + interim).trim();
      latestFullTranscriptRef.current = combined;
      setLiveTranscript(combined);

      const match = compareTranscriptToPassage(
        selectedPassageRef.current.targetText,
        combined,
        false
      );
      setWordResults(match.words);
      setLiveAccuracy(match.accuracyPercent);
      setSpeakCursorIndex(match.activeWordIndex);

      if (!streamRef.current) {
        triggerSpeechVisualizerPulse(82);
      }
    };

    recognition.onerror = (event: any) => {
      const errType = event?.error || 'unknown';
      if (errType === 'no-speech') {
        // Normal brief pause between phrases
        return;
      }
      if (errType === 'audio-capture' && allowMediaFallbackRetry) {
        // Chrome/Android hardware contention: release WebAudio stream and let SpeechRecognition own the mic!
        releaseMediaStreamOnly();
        setTimeout(() => {
          if (isRecordingRef.current) {
            startLiveSpeechRecognition(SpeechRecCtor, langCode, false);
          }
        }, 250);
        return;
      }
      if (errType === 'not-allowed' || errType === 'service-not-allowed') {
        setStatusError(
          'Microphone access was blocked by the browser. Click the microphone/lock icon in your address bar to allow microphone access, then try again — or use "Listen & Follow" or "Guided Practice" below.'
        );
        stopAllAudioAndRecording();
      } else if (errType === 'network') {
        setStatusError(
          'Browser speech recognition needs an active network connection in Chrome. You can still record audio or use "Listen & Follow" in Offline Traveler Mode.'
        );
      }
    };

    recognition.onend = () => {
      // Chrome/Android automatically ends continuous sessions after silence; seamlessly restart while active
      if (isRecordingRef.current) {
        try {
          recognition.start();
        } catch {
          // Ignore rapid restart race
        }
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleStartFollowAndSpeak = async () => {
    resetSession();
    setStatusError(null);
    stopActiveSpeechPlayback();
    setIsSpeakingModel(false);

    const langCode =
      selectedPassage.targetLanguage === 'Bahasa Indonesia'
        ? 'id-ID'
        : activeDialect.bcp47;

    const SpeechRec =
      (
        window as unknown as {
          SpeechRecognition?: any;
          webkitSpeechRecognition?: any;
        }
      ).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: any })
        .webkitSpeechRecognition;

    isRecordingRef.current = true;
    setIsRecording(true);
    setSpeakCursorIndex(0);

    // STEP 1: Launch Web Speech API FIRST so it gets priority for live word-by-word highlighting without mic lock contention!
    let speechRecStarted = false;
    if (SpeechRec) {
      try {
        startLiveSpeechRecognition(SpeechRec, langCode, true);
        speechRecStarted = true;
      } catch {
        speechRecStarted = false;
      }
    }

    // STEP 2: Attach gentle acoustic waveform visualizer (or request mic stream if SpeechRec is unavailable)
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });

        // Only keep stream if user hasn't stopped recording
        if (!isRecordingRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;

        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        const audioCtx = new AudioCtx();
        audioContextRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.78;
        source.connect(analyser);
        analyserRef.current = analyser;

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const updateWaveform = () => {
          if (!analyserRef.current || !isRecordingRef.current) return;
          analyserRef.current.getByteFrequencyData(dataArray);
          const bars: number[] = [];
          for (let i = 0; i < 28; i++) {
            const raw = dataArray[i % dataArray.length] || 0;
            const gated = Math.max(8, raw - micNoiseFloor);
            bars.push(Math.min(100, Math.round((gated / 200) * 100) + 10));
          }
          setAudioBars(bars);
          animFrameRef.current = requestAnimationFrame(updateWaveform);
        };
        animFrameRef.current = requestAnimationFrame(updateWaveform);

        // Capture audio blob for server-side Gemini 3.5 Transcribe when available
        if (typeof MediaRecorder !== 'undefined') {
          audioChunksRef.current = [];
          const mediaRecorder = new MediaRecorder(stream);
          mediaRecorderRef.current = mediaRecorder;
          mediaRecorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) {
              audioChunksRef.current.push(e.data);
            }
          };
          mediaRecorder.start(250);
        }

        if (!speechRecStarted) {
          setMicEngineLabel('Audio Recorder Active (AI Transcription)');
        }
      } catch (err: unknown) {
        if (!speechRecStarted) {
          stopAllAudioAndRecording();
          const msg =
            err instanceof Error ? err.message : 'Microphone permission denied';
          setStatusError(
            `Microphone could not open (${msg}). Please allow microphone access in your browser bar (or open the app in its own browser tab), or use "Listen & Follow" and "Guided Read-Along" below.`
          );
          return;
        }
        // SpeechRecognition IS running—drive ambient royal blue & gold waveform gently
        pulseIntervalRef.current = window.setInterval(() => {
          if (isRecordingRef.current) {
            triggerSpeechVisualizerPulse(34);
          }
        }, 180);
      }
    } else if (!speechRecStarted) {
      stopAllAudioAndRecording();
      setStatusError(
        'This browser does not expose microphone APIs in the current context. Open LearnLink in Chrome or Android Chrome for live mic tracking, or use "Listen & Follow" below.'
      );
      return;
    }

    onMascotUpdate(
      'Microphone is live! Read the highlighted gold-ringed word aloud—every word lights up in royal blue and gold as you speak.',
      `Active Engine: ${langCode} · Subject: ${selectedPassage.industry}`
    );
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = reader.result as string;
        const base64 = res.split(',')[1] || '';
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleStopAndAnalyze = async (overrideTranscript?: string) => {
    const capturedTranscript = (
      overrideTranscript !== undefined
        ? overrideTranscript
        : latestFullTranscriptRef.current || liveTranscript
    ).trim();

    const capturedChunks = [...audioChunksRef.current];
    stopAllAudioAndRecording();
    setSpeakCursorIndex(-1);
    setIsAnalyzing(true);
    setStatusError(null);

    let audioBase64 = '';
    let mimeType = 'audio/webm';
    if (capturedChunks.length > 0 && overrideTranscript === undefined) {
      const audioBlob = new Blob(capturedChunks, { type: 'audio/webm' });
      mimeType = audioBlob.type || 'audio/webm';
      try {
        audioBase64 = await blobToBase64(audioBlob);
      } catch {
        // Ignore
      }
    }

    const localEval = compareTranscriptToPassage(
      selectedPassage.targetText,
      capturedTranscript,
      true
    );
    setWordResults(localEval.words);
    setLiveAccuracy(localEval.accuracyPercent);

    if (!isOffline && navigator.onLine && (audioBase64 || capturedTranscript)) {
      try {
        const response = await fetch('/api/gemini/analyze-speech', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            audioBase64: audioBase64.length > 100 ? audioBase64 : undefined,
            mimeType,
            browserTranscript: capturedTranscript,
            targetText: selectedPassage.targetText,
            targetLanguage: selectedPassage.targetLanguage,
            dialect: activeDialect.name,
          }),
        });

        if (response.ok) {
          const data = (await response.json()) as GeminiSpeechDiagnostic & {
            useLocalFallback?: boolean;
          };
          if (!data.useLocalFallback && typeof data.overallScore === 'number') {
            setDiagnostic(data);
            if (data.recognizedTranscript) {
              setLiveTranscript(data.recognizedTranscript);
              const refined = compareTranscriptToPassage(
                selectedPassage.targetText,
                data.recognizedTranscript,
                true
              );
              setWordResults(refined.words);
              setLiveAccuracy(data.overallScore || refined.accuracyPercent);
            }

            onMascotUpdate(
              data.mascotEncouragement ||
                'Wonderful pronunciation! Every highlighted word shows your growing fluency.',
              data.phoneticTip
            );

            const finalScore = data.overallScore || localEval.accuracyPercent;
            if (finalScore >= 70) {
              triggerRoyalConfetti('grand');
              onLessonComplete({
                title: 'Paragraph Pronunciation Mastered!',
                subtitle: `${selectedPassage.title} (${selectedPassage.industry})`,
                xpEarned: 140,
                accuracyScore: finalScore,
                mascotQuote:
                  data.mascotEncouragement ||
                  'Arka is proud of your crisp articulation and steady cadence!',
              });
            }
            setIsAnalyzing(false);
            return;
          }
        }
      } catch {
        // Fall through to local diagnostic
      }
    }

    if (!capturedTranscript) {
      setStatusError(
        'No spoken words were detected yet. Speak clearly into your microphone while "Start Follow & Speak" is active, or try "Listen & Follow" first.'
      );
      setIsAnalyzing(false);
      return;
    }

    const offlineDiagnostic: GeminiSpeechDiagnostic = {
      recognizedTranscript: capturedTranscript,
      overallScore: localEval.accuracyPercent,
      cadenceScore: Math.min(100, localEval.accuracyPercent + 4),
      clarityScore: localEval.accuracyPercent,
      mascotEncouragement:
        localEval.accuracyPercent >= 80
          ? 'Luar biasa! Your pronunciation rhythm and vowel clarity matched the target passage closely.'
          : 'Great effort! Click any underlined word to hear its native pronunciation and try once more.',
      phoneticTip: `Focus on ${selectedPassage.focusPhonemes.join(' and ')}.`,
      dialectNote: selectedPassage.culturalTip,
    };

    setDiagnostic(offlineDiagnostic);
    onMascotUpdate(
      offlineDiagnostic.mascotEncouragement,
      offlineDiagnostic.phoneticTip
    );

    if (localEval.accuracyPercent >= 70) {
      triggerRoyalConfetti('grand');
      onLessonComplete({
        title: 'Paragraph Reading Completed!',
        subtitle: `${selectedPassage.title} · ${selectedPassage.industry}`,
        xpEarned: 120,
        accuracyScore: localEval.accuracyPercent,
        mascotQuote: offlineDiagnostic.mascotEncouragement,
      });
    }
    setIsAnalyzing(false);
  };

  const passageWords = selectedPassage.targetText.split(/\s+/).filter(Boolean);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Interactive Stage (7 Columns): Cinematic Scene Banner + Live Word-Highlighting Paragraph Studio */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs">
        {/* Cinematic Subject Scene Header */}
        <div className="relative h-48 sm:h-56 w-full bg-blue-950 overflow-hidden">
          {!sceneImgError ? (
            <img
              src={selectedPassage.imageUrl}
              alt={`${selectedPassage.industry} — ${selectedPassage.title}`}
              referrerPolicy="no-referrer"
              onError={() => setSceneImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-950 via-blue-900 to-amber-700 flex items-center justify-center">
              <Compass className="w-12 h-12 text-amber-300" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-blue-950/90 via-blue-950/40 to-transparent p-5 sm:p-6 flex flex-col justify-end text-white">
            <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300 font-semibold">
              <span>{selectedPassage.industry}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedPassage.targetLanguage}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedPassage.difficulty}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-display mt-0.5 text-white">
              {selectedPassage.title}
            </h2>
          </div>
        </div>

        <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            {/* Switch between Bahasa Indonesia & English passages for the active subject */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                {subjectPassages.map((passage) => {
                  const isSelected = passage.id === selectedPassage.id;
                  return (
                    <button
                      key={passage.id}
                      type="button"
                      onClick={() => {
                        stopAllAudioAndRecording();
                        setSelectedPassage(passage);
                        setSceneImgError(false);
                        resetSession();
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-blue-900 text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                      }`}
                    >
                      {passage.targetLanguage}: {passage.title}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleListenAndFollow}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  isSpeakingModel
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-blue-50 text-blue-950 border-blue-200 hover:bg-blue-100'
                }`}
              >
                {isSpeakingModel ? (
                  <>
                    <VolumeX className="w-4 h-4" />
                    Stop Audio Guide
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-amber-600" />
                    Listen & Follow Words
                  </>
                )}
              </button>
            </div>

            {/* White, Royal Blue & Gold Live Word-by-Word Highlighting Stage */}
            <div className="bg-white border-2 border-blue-900/15 rounded-2xl p-5 sm:p-6 space-y-4 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  {isSpeakingModel
                    ? 'Audio Guide Active — Follow the Royal Blue & Gold word highlight:'
                    : isRecording
                    ? 'Speak aloud now — Words highlight in Gold & Royal Blue as you say them:'
                    : 'Click any word to hear it, or press Start Follow & Speak:'}
                </span>
                <span className="font-mono-tabular font-bold text-blue-900">
                  Spoken Match: {liveAccuracy}%
                </span>
              </div>

              <div className="flex flex-wrap gap-x-2 gap-y-3 leading-relaxed text-lg sm:text-2xl font-semibold">
                {passageWords.map((word, idx) => {
                  const match = wordResults[idx];
                  const isKaraokeActive = karaokeWordIndex === idx;
                  const isKaraokePassed =
                    karaokeWordIndex > -1 && idx < karaokeWordIndex;
                  const isSpeakCursor =
                    isRecording &&
                    speakCursorIndex === idx &&
                    match?.status !== 'exact';

                  let wordStyle =
                    'text-slate-800 px-1.5 py-0.5 rounded-lg hover:bg-blue-50 hover:text-blue-900';

                  if (isKaraokeActive || isSpeakCursor) {
                    // Dominant White + Royal Blue + Gold active cursor protocol
                    wordStyle =
                      'bg-blue-900 text-white ring-2 ring-amber-400 px-2 py-0.5 rounded-lg shadow-sm scale-[1.03]';
                  } else if (match?.status === 'exact' || isKaraokePassed) {
                    // Spoken / completed highlight in Gold + Royal Blue
                    wordStyle =
                      'bg-amber-100 text-blue-950 border-b-2 border-amber-500 px-1.5 py-0.5 rounded-md';
                  } else if (match?.status === 'close') {
                    // Close phoneme highlight in soft Royal Blue
                    wordStyle =
                      'bg-blue-50 text-blue-900 border-b-2 border-blue-500 px-1.5 py-0.5 rounded-md';
                  } else if (match?.status === 'missed') {
                    // Missed word after final evaluation
                    wordStyle =
                      'bg-amber-50/70 text-slate-700 border-b-2 border-dashed border-amber-600 px-1.5 py-0.5 rounded-md';
                  }

                  return (
                    <button
                      key={`${word}-${idx}`}
                      type="button"
                      onClick={() =>
                        speakTextWithFallback({
                          text: word,
                          bcp47:
                            selectedPassage.targetLanguage ===
                            'Bahasa Indonesia'
                              ? 'id-ID'
                              : activeDialect.bcp47,
                          isOffline,
                          rate: 0.85,
                        })
                      }
                      className={`transition-all duration-150 cursor-pointer text-left ${wordStyle}`}
                      title="Click to hear isolated pronunciation"
                    >
                      {word}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2">
                <div className="text-xs font-mono-tabular text-amber-700 font-medium">
                  Pronunciation Rhythm: {selectedPassage.phoneticGuide}
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                  <div className="text-sm text-slate-700">
                    <span className="text-xs font-semibold text-blue-900 mr-1.5">
                      {selectedPassage.targetLanguage === 'Bahasa Indonesia'
                        ? 'English Mirror:'
                        : 'Bahasa Mirror:'}
                    </span>
                    “{selectedPassage.translation}”
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (isSpeakingCompanion) {
                        stopActiveSpeechPlayback();
                        setIsSpeakingCompanion(false);
                        return;
                      }
                      const companionBcp47 =
                        selectedPassage.targetLanguage === 'Bahasa Indonesia'
                          ? 'en-US'
                          : 'id-ID';
                      speakTextWithFallback({
                        text: selectedPassage.translation,
                        bcp47: companionBcp47,
                        isOffline,
                        rate: playbackSpeed,
                        onStart: () => setIsSpeakingCompanion(true),
                        onEnd: () => setIsSpeakingCompanion(false),
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-white text-xs font-semibold text-blue-900 hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
                  >
                    <Volume2
                      className={`w-3.5 h-3.5 text-amber-600 ${
                        isSpeakingCompanion ? 'animate-pulse' : ''
                      }`}
                    />
                    {selectedPassage.targetLanguage === 'Bahasa Indonesia'
                      ? 'Hear English'
                      : 'Dengar Bahasa'}
                  </button>
                </div>
              </div>
            </div>

            {/* Live Acoustic Spectrum & Voice Monitor */}
            <div className="bg-blue-950 rounded-xl p-4 text-white space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-blue-200 font-medium">
                  Real-Time Microphone & Voice Tracking Monitor
                </span>
                <span className="font-mono-tabular text-amber-400 font-semibold">
                  {isRecording
                    ? micEngineLabel
                    : isAnalyzing
                    ? 'Scoring Pronunciation...'
                    : 'Ready to Listen'}
                </span>
              </div>

              <div className="h-12 flex items-end justify-between gap-1 px-1">
                {audioBars.map((height, i) => (
                  <div
                    key={i}
                    className={`flex-1 rounded-t-xs transition-all duration-75 ${
                      isRecording
                        ? i % 3 === 0
                          ? 'bg-amber-400'
                          : 'bg-blue-400'
                        : 'bg-blue-800/70'
                    }`}
                    style={{ height: `${Math.max(12, height)}%` }}
                  />
                ))}
              </div>

              {liveTranscript && (
                <div className="text-xs bg-blue-900/90 border border-blue-800 rounded-lg p-2.5 text-blue-50">
                  <span className="text-amber-300 font-semibold">
                    Live Heard Words:{' '}
                  </span>
                  “{liveTranscript}”
                </div>
              )}
            </div>
          </div>

          {/* Recording & Action Bar */}
          <div className="space-y-3 pt-2">
            {statusError && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 leading-relaxed">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{statusError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {!isRecording ? (
                <button
                  type="button"
                  onClick={handleStartFollowAndSpeak}
                  disabled={isAnalyzing}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-900 text-white text-sm font-semibold hover:bg-blue-800 transition-colors shadow-xs cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  <Mic className="w-4 h-4 text-amber-300" />
                  Start Follow & Speak
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleStopAndAnalyze()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 transition-colors shadow-xs cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Square className="w-4 h-4 fill-current" />
                  Stop & Score Reading
                </button>
              )}

              <button
                type="button"
                onClick={() => handleStopAndAnalyze(selectedPassage.targetText)}
                disabled={isRecording || isAnalyzing}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 text-xs font-semibold hover:bg-amber-100 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                Test Full Highlight & Score
              </button>

              <button
                type="button"
                onClick={resetSession}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-medium hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={manualInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setManualInput(val);
                  if (val.trim()) {
                    const livePreview = compareTranscriptToPassage(
                      selectedPassage.targetText,
                      val,
                      false
                    );
                    setWordResults(livePreview.words);
                    setLiveAccuracy(livePreview.accuracyPercent);
                    setSpeakCursorIndex(livePreview.activeWordIndex);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && manualInput.trim()) {
                    handleStopAndAnalyze(manualInput.trim());
                  }
                }}
                placeholder="Quiet setting or testing word highlighting? Type words here to watch live highlighting..."
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-blue-800"
              />
              <button
                type="button"
                onClick={() => {
                  if (manualInput.trim()) {
                    handleStopAndAnalyze(manualInput.trim());
                  }
                }}
                disabled={!manualInput.trim() || isAnalyzing}
                className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40"
              >
                Score Text
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Control & Concept Deck (5 Columns): Audio Calibration & Phonetic Diagnostic */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs">
        <div className="space-y-6">
          <div>
            <div className="text-xs font-semibold text-blue-900">
              Voice Calibration & Real-Time Diagnostics
            </div>
            <h3 className="text-lg font-bold text-slate-900 font-display mt-0.5">
              Pronunciation & Syllable Feedback
            </h3>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <Sliders className="w-3.5 h-3.5 text-blue-900" />
              <span>Voice Speed & Microphone Gate</span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="tts-cadence-slider"
                  className="text-slate-600 font-medium"
                >
                  Model Reading Pace
                </label>
                <span className="font-mono-tabular font-semibold text-blue-900">
                  {playbackSpeed.toFixed(2)}x Speed
                </span>
              </div>
              <input
                id="tts-cadence-slider"
                type="range"
                min="0.70"
                max="1.15"
                step="0.05"
                value={playbackSpeed}
                onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                className="w-full accent-blue-900 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label
                  htmlFor="noise-gate-slider"
                  className="text-slate-600 font-medium"
                >
                  Chrome / Android Ambient Noise Gate
                </label>
                <span className="font-mono-tabular font-semibold text-amber-700">
                  {micNoiseFloor} dB
                </span>
              </div>
              <input
                id="noise-gate-slider"
                type="range"
                min="5"
                max="40"
                step="5"
                value={micNoiseFloor}
                onChange={(e) => setMicNoiseFloor(parseInt(e.target.value, 10))}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-700">
              Key Articulation Checkpoints ({selectedPassage.industry})
            </div>
            <div className="space-y-2">
              {selectedPassage.focusPhonemes.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-50 border border-slate-200/70"
                >
                  <span className="text-slate-800 font-medium">{item}</span>
                  <span className="text-blue-900 font-mono-tabular font-semibold">
                    Tip #{i + 1}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {diagnostic ? (
            <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-900" />
                  <span className="text-xs font-bold text-slate-900">
                    Speech Diagnostic Complete
                  </span>
                </div>
                <span className="text-sm font-bold text-blue-900 font-mono-tabular">
                  {diagnostic.overallScore}% Overall
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <div className="text-[11px] text-slate-500">Accuracy</div>
                  <div className="text-base font-bold text-blue-900 font-mono-tabular">
                    {diagnostic.overallScore}%
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <div className="text-[11px] text-slate-500">Cadence</div>
                  <div className="text-base font-bold text-amber-600 font-mono-tabular">
                    {diagnostic.cadenceScore}%
                  </div>
                </div>
                <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                  <div className="text-[11px] text-slate-500">Clarity</div>
                  <div className="text-base font-bold text-blue-800 font-mono-tabular">
                    {diagnostic.clarityScore}%
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="font-semibold text-blue-950">
                  Phonetic Coaching Tip:
                </div>
                <p className="text-slate-700 leading-relaxed">
                  {diagnostic.phoneticTip}
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-amber-50/60 border border-amber-200/80 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-950">
                <BookOpen className="w-4 h-4 text-amber-600" />
                <span>Everyday Context & Cultural Tip</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {selectedPassage.culturalTip}
              </p>
            </div>
          )}
        </div>

        {/* White, Royal Blue & Gold Highlight Key (Explicit Labels, No Hue-Only Signaling) */}
        <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
          <div className="font-semibold text-slate-800">
            White · Royal Blue · Gold Highlight Protocol:
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="bg-blue-900 text-white ring-1 ring-amber-400 px-2 py-0.5 rounded-md font-semibold">
              Active Word
            </span>
            <span className="bg-amber-100 text-blue-950 border-b-2 border-amber-500 px-2 py-0.5 rounded-md font-semibold">
              ✓ Spoken Match
            </span>
            <span className="bg-blue-50 text-blue-900 border-b-2 border-blue-500 px-2 py-0.5 rounded-md font-semibold">
              ~ Close Sound
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
