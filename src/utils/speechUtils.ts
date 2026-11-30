// Speech & Audio utilities for Chrome/Android Web Speech API, live word-by-word karaoke highlighting,
// bilingual phonetic matching, Gemini Native TTS playback, and offline SpeechSynthesis fallback.

export function normalizeWord(word: string): string {
  return word
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[.,?!;:"'()[\]{}—–-]/g, '')
    .trim();
}

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

export interface WordMatchResult {
  word: string;
  cleanWord: string;
  status: 'exact' | 'close' | 'pending' | 'missed';
  tip?: string;
}

export function compareTranscriptToPassage(
  targetText: string,
  spokenTranscript: string,
  isFinalEvaluation = false
): {
  words: WordMatchResult[];
  accuracyPercent: number;
  matchedCount: number;
  activeWordIndex: number;
} {
  const targetTokens = targetText.split(/\s+/).filter(Boolean);
  const spokenTokens = spokenTranscript
    .split(/\s+/)
    .map(normalizeWord)
    .filter(Boolean);

  if (spokenTokens.length === 0) {
    return {
      words: targetTokens.map((rawWord) => ({
        word: rawWord,
        cleanWord: normalizeWord(rawWord),
        status: isFinalEvaluation ? 'missed' : 'pending',
      })),
      accuracyPercent: 0,
      matchedCount: 0,
      activeWordIndex: 0,
    };
  }

  let matchedScore = 0;
  let searchCursor = 0;
  let lastMatchedTargetIndex = -1;

  const words: WordMatchResult[] = targetTokens.map((rawWord, targetIdx) => {
    const clean = normalizeWord(rawWord);
    if (!clean) {
      return { word: rawWord, cleanWord: clean, status: 'exact' };
    }

    let bestStatus: 'exact' | 'close' | 'pending' | 'missed' = isFinalEvaluation
      ? 'missed'
      : 'pending';
    let bestAdvance = 0;

    // Wide forward window + small lookback so speech recognition jitter never stalls highlighting
    const windowStart = Math.max(0, searchCursor - 2);
    const windowEnd = Math.min(spokenTokens.length, searchCursor + 8);

    for (let idx = windowStart; idx < windowEnd; idx++) {
      const candidate = spokenTokens[idx];
      if (!candidate) continue;

      if (candidate === clean) {
        bestStatus = 'exact';
        bestAdvance = Math.max(1, idx - searchCursor + 1);
        break;
      }

      // Prefix match for interim live words still being spoken
      if (
        !isFinalEvaluation &&
        clean.length >= 4 &&
        candidate.length >= 3 &&
        (clean.startsWith(candidate) || candidate.startsWith(clean))
      ) {
        bestStatus = 'close';
        bestAdvance = Math.max(1, idx - searchCursor + 1);
      }

      const dist = levenshteinDistance(candidate, clean);
      const maxLen = Math.max(candidate.length, clean.length);
      if (maxLen >= 3 && dist <= 1) {
        bestStatus = 'close';
        bestAdvance = Math.max(1, idx - searchCursor + 1);
      } else if (maxLen >= 6 && dist <= 2 && bestStatus !== 'close') {
        bestStatus = 'close';
        bestAdvance = Math.max(1, idx - searchCursor + 1);
      }
    }

    if (bestStatus === 'exact') {
      matchedScore += 1;
      searchCursor = Math.min(spokenTokens.length, searchCursor + bestAdvance);
      lastMatchedTargetIndex = targetIdx;
    } else if (bestStatus === 'close') {
      matchedScore += 0.8;
      searchCursor = Math.min(spokenTokens.length, searchCursor + bestAdvance);
      lastMatchedTargetIndex = targetIdx;
    }

    return {
      word: rawWord,
      cleanWord: clean,
      status: bestStatus,
    };
  });

  const accuracyPercent =
    targetTokens.length > 0
      ? Math.min(100, Math.round((matchedScore / targetTokens.length) * 100))
      : 0;

  const activeWordIndex = Math.min(
    targetTokens.length - 1,
    lastMatchedTargetIndex + 1
  );

  return {
    words,
    accuracyPercent,
    matchedCount: Math.round(matchedScore),
    activeWordIndex,
  };
}

// Compute cumulative word character offsets for SpeechSynthesis.onboundary mapping
function buildWordCharacterRanges(text: string): Array<{ start: number; end: number; index: number }> {
  const ranges: Array<{ start: number; end: number; index: number }> = [];
  const regex = /\S+/g;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = regex.exec(text)) !== null) {
    ranges.push({
      start: match.index,
      end: match.index + match[0].length,
      index,
    });
    index += 1;
  }
  return ranges;
}

const audioCache = new Map<string, string>();
let activePlaybackStopper: (() => void) | null = null;

export function stopActiveSpeechPlayback() {
  if (activePlaybackStopper) {
    activePlaybackStopper();
    activePlaybackStopper = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function speakTextWithFallback(options: {
  text: string;
  bcp47: string;
  isOffline: boolean;
  voiceName?: string;
  rate?: number;
  onStart?: () => void;
  onWordIndexChange?: (wordIndex: number) => void;
  onEnd?: () => void;
}): Promise<void> {
  const {
    text,
    bcp47,
    isOffline,
    voiceName = 'Kore',
    rate = 0.96,
    onStart,
    onWordIndexChange,
    onEnd,
  } = options;

  stopActiveSpeechPlayback();
  onStart?.();

  const words = text.split(/\s+/).filter(Boolean);
  const wordRanges = buildWordCharacterRanges(text);

  // Try Gemini 3.8 Native TTS when online
  if (!isOffline && navigator.onLine) {
    const cacheKey = `${voiceName}:${text}`;
    let base64Wav = audioCache.get(cacheKey);

    if (!base64Wav) {
      try {
        const res = await fetch('/api/gemini/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            voiceName,
            style: bcp47.startsWith('id')
              ? 'Warm, articulate native Bahasa Indonesia speaker with clear syllable cadence'
              : 'Crisp, warm international English tutor',
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            audioBase64?: string;
            useBrowserTts?: boolean;
          };
          if (data.audioBase64 && !data.useBrowserTts) {
            base64Wav = data.audioBase64;
            audioCache.set(cacheKey, base64Wav);
          }
        }
      } catch {
        // Fallback silently to local browser speech synthesis
      }
    }

    if (base64Wav) {
      try {
        const audio = new Audio(`data:audio/wav;base64,${base64Wav}`);
        audio.playbackRate = rate;

        // Weighted word timeline for synced karaoke highlighting during WAV playback
        const totalChars = Math.max(
          1,
          words.reduce((sum, w) => sum + w.length + 1, 0)
        );
        let rafId: number | null = null;
        let stopped = false;

        const trackAudioWords = () => {
          if (stopped) return;
          if (audio.duration && isFinite(audio.duration) && audio.duration > 0) {
            const progress = Math.min(1, audio.currentTime / audio.duration);
            const targetChar = progress * totalChars;
            let acc = 0;
            let currentIdx = 0;
            for (let i = 0; i < words.length; i++) {
              acc += words[i].length + 1;
              if (targetChar <= acc) {
                currentIdx = i;
                break;
              }
              currentIdx = i;
            }
            onWordIndexChange?.(currentIdx);
          }
          if (!audio.paused && !audio.ended) {
            rafId = requestAnimationFrame(trackAudioWords);
          }
        };

        activePlaybackStopper = () => {
          stopped = true;
          if (rafId) cancelAnimationFrame(rafId);
          audio.pause();
          audio.currentTime = 0;
        };

        audio.onplay = () => {
          onWordIndexChange?.(0);
          rafId = requestAnimationFrame(trackAudioWords);
        };
        audio.onended = () => {
          stopped = true;
          if (rafId) cancelAnimationFrame(rafId);
          onWordIndexChange?.(-1);
          activePlaybackStopper = null;
          onEnd?.();
        };
        audio.onerror = () => {
          stopped = true;
          if (rafId) cancelAnimationFrame(rafId);
          onWordIndexChange?.(-1);
          activePlaybackStopper = null;
          onEnd?.();
        };
        await audio.play();
        return;
      } catch {
        // Fallback to browser speech synthesis below
      }
    }
  }

  // Offline / Browser native SpeechSynthesis with live word highlighting
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = bcp47;
    utterance.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const matchingVoice =
      voices.find((v) => v.lang.toLowerCase() === bcp47.toLowerCase()) ||
      voices.find((v) =>
        v.lang.toLowerCase().startsWith(bcp47.slice(0, 2).toLowerCase())
      );
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    let boundaryFired = false;
    let fallbackTimer: number | null = null;
    let fallbackIdx = 0;

    // Fallback paced karaoke highlighter in case Android/Chrome id-ID voice omits onboundary events
    const msPerWord = Math.max(220, Math.round(370 / Math.max(0.6, rate)));

    const clearTimer = () => {
      if (fallbackTimer !== null) {
        window.clearInterval(fallbackTimer);
        fallbackTimer = null;
      }
    };

    utterance.onstart = () => {
      onWordIndexChange?.(0);
      fallbackIdx = 0;
      fallbackTimer = window.setInterval(() => {
        if (boundaryFired) {
          clearTimer();
          return;
        }
        fallbackIdx += 1;
        if (fallbackIdx < words.length) {
          onWordIndexChange?.(fallbackIdx);
        } else {
          clearTimer();
        }
      }, msPerWord);
    };

    utterance.onboundary = (event: SpeechSynthesisEvent) => {
      if (event.name === 'word' || typeof event.charIndex === 'number') {
        boundaryFired = true;
        clearTimer();
        const found = wordRanges.find(
          (r) => event.charIndex >= r.start && event.charIndex <= r.end + 1
        );
        if (found) {
          onWordIndexChange?.(found.index);
        }
      }
    };

    activePlaybackStopper = () => {
      clearTimer();
      window.speechSynthesis.cancel();
      onWordIndexChange?.(-1);
    };

    utterance.onend = () => {
      clearTimer();
      onWordIndexChange?.(-1);
      activePlaybackStopper = null;
      onEnd?.();
    };
    utterance.onerror = () => {
      clearTimer();
      onWordIndexChange?.(-1);
      activePlaybackStopper = null;
      onEnd?.();
    };
    window.speechSynthesis.speak(utterance);
  } else {
    onWordIndexChange?.(-1);
    onEnd?.();
  }
}
