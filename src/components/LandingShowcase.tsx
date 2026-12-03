import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  ArrowRight,
  Compass,
  SkipForward,
  SkipBack,
  Film,
  Tv,
  RefreshCw,
  Link2,
  ChevronRight,
  Sparkles,
  ExternalLink,
  MessageCircle,
  Lock,
} from 'lucide-react';
import { WHATSAPP_ACCESS_URL } from '../firebase';
import {
  HERO_LEARNLINK_URL,
  SCENE_HOME_URL,
  SCENE_SCHOOL_URL,
  SCENE_AIRPORT_URL,
  SCENARIO_BUSINESS_URL,
  MASCOT_IMAGE_URL,
  DialectOption,
} from '../data/curriculum';
import {
  speakTextWithFallback,
  stopActiveSpeechPlayback,
} from '../utils/speechUtils';

export const PROMO_DRIVE_FOLDER_ID = '1qqyaIRNxdxH55fvy7Qkf4pDSTKP0TIkc';
export const PROMO_DRIVE_FOLDER_URL = `https://drive.google.com/drive/folders/${PROMO_DRIVE_FOLDER_ID}`;
export const UNSCRAMBLE_PALS_CHANNEL_URL =
  'https://www.youtube.com/@WilliamHardrick';

export interface DriveVideoItem {
  id: string;
  title: string;
  embedUrl: string;
}

export interface YoutubeEpisodeItem {
  id: string;
  title: string;
  episodeLabel: string;
  description: string;
  channelName: string;
  watchUrl: string;
  embedUrl: string;
}

// Verified official Unscramble Pals YouTube episodes
export const UNSCRAMBLE_PALS_VIDEOS: YoutubeEpisodeItem[] = [
  {
    id: 'Y_D2mCC12X0',
    episodeLabel: 'Episode 3 · Bilingual Word Adventure',
    title: "UnScramble Pals Ep 3: Pip the Panda's Apple Harvest",
    description:
      'Join Pip the Panda in a cheerful word-unscrambling harvest adventure designed to build spelling, vocabulary, and joyful early reading.',
    channelName: 'Unscramble Pals · William Hardrick',
    watchUrl: 'https://youtu.be/Y_D2mCC12X0?si=dQgMNFzVR2v6952D',
    embedUrl: 'https://www.youtube.com/embed/Y_D2mCC12X0?rel=0&modestbranding=1',
  },
  {
    id: 'GhIDZQstuW8',
    episodeLabel: 'Featured Episode · Letter Mastery',
    title: 'Captain O Scores a Goal · UnScramble Pals',
    description:
      'Cheer on Captain O on the field as learners practice vowel sounds, teamwork, and confidence-building word unscrambling.',
    channelName: 'Unscramble Pals · William Hardrick',
    watchUrl: 'https://youtu.be/GhIDZQstuW8?si=fkGt1p21jC-EXIA5',
    embedUrl: 'https://www.youtube.com/embed/GhIDZQstuW8?rel=0&modestbranding=1',
  },
];

// Verified initial index of videos inside the LearnLink Pro Google Drive Promo Folder
// (Automatically refreshed live from /api/media/drive-videos so newly uploaded videos appear inline)
const INITIAL_DRIVE_VIDEOS: DriveVideoItem[] = [
  {
    id: '1HQ59frqMxMJD07da1ICbHmGezVEqZgsb',
    title: 'Learnlink promo.mp4',
    embedUrl:
      'https://drive.google.com/file/d/1HQ59frqMxMJD07da1ICbHmGezVEqZgsb/preview',
  },
  {
    id: '1ZA6mVvp0WQjAhMWpPx_H43c_wvD2APDD',
    title: 'Lea r nlink 10 sec promo.mp4',
    embedUrl:
      'https://drive.google.com/file/d/1ZA6mVvp0WQjAhMWpPx_H43c_wvD2APDD/preview',
  },
  {
    id: '1ghwgv_zTq6qecyihKmTxCeADHO5Spm25',
    title: 'learnlink-promo3eng.mp4',
    embedUrl:
      'https://drive.google.com/file/d/1ghwgv_zTq6qecyihKmTxCeADHO5Spm25/preview',
  },
  {
    id: '18-XedOA5F8BLDP6X40CeX6P3T2eDYL-s',
    title: 'learnlink-promo4eng.mp4',
    embedUrl:
      'https://drive.google.com/file/d/18-XedOA5F8BLDP6X40CeX6P3T2eDYL-s/preview',
  },
  {
    id: '19D54o53_km1bJhplCXYUhAzZ256Rghs7',
    title: 'learnlink-promo5eng.mp4',
    embedUrl:
      'https://drive.google.com/file/d/19D54o53_km1bJhplCXYUhAzZ256Rghs7/preview',
  },
  {
    id: '1WHrt4jzZwIZYRGSDIQBdnWRiUHzJdrsc',
    title: 'Dominion Freedom Learn link.mp4',
    embedUrl:
      'https://drive.google.com/file/d/1WHrt4jzZwIZYRGSDIQBdnWRiUHzJdrsc/preview',
  },
  {
    id: '1b2QEWd4Z9qdm70eggEce2VPcHS8yxErT',
    title: 'English Version',
    embedUrl:
      'https://drive.google.com/file/d/1b2QEWd4Z9qdm70eggEce2VPcHS8yxErT/preview',
  },
  {
    id: '16Iz5rLSw4LqHC-E9tlgFcjZlFHs9mEwA',
    title: 'Learnlink Original Web App',
    embedUrl:
      'https://drive.google.com/file/d/16Iz5rLSw4LqHC-E9tlgFcjZlFHs9mEwA/preview',
  },
  {
    id: '1qpTZC7Vn1gBcuQhlgwzKGX2UE7d1JX1Z',
    title: 'Learnlink word Unscrambler App',
    embedUrl:
      'https://drive.google.com/file/d/1qpTZC7Vn1gBcuQhlgwzKGX2UE7d1JX1Z/preview',
  },
  {
    id: '18UfywtzG2opN96aepR4tJqb-NZDfDEX0',
    title: 'Unscramble pals3 bilingual.mp4',
    embedUrl:
      'https://drive.google.com/file/d/18UfywtzG2opN96aepR4tJqb-NZDfDEX0/preview',
  },
  {
    id: '1FabGkSavklS0MGVljM5xMdobASK5ny5k',
    title: 'Unscramble pals1.mp4',
    embedUrl:
      'https://drive.google.com/file/d/1FabGkSavklS0MGVljM5xMdobASK5ny5k/preview',
  },
  {
    id: '1JoXiAurcV5ds3tdl7Sl1ebIuRcBBHovA',
    title: 'Unscramble pals2.mp4',
    embedUrl:
      'https://drive.google.com/file/d/1JoXiAurcV5ds3tdl7Sl1ebIuRcBBHovA/preview',
  },
  {
    id: '1Be4P_axNXjo2empEAxCHSHTTDqU8ukFb',
    title: 'Learn link Special Needs.mp4',
    embedUrl:
      'https://drive.google.com/file/d/1Be4P_axNXjo2empEAxCHSHTTDqU8ukFb/preview',
  },
  {
    id: '1gYjd4CLaRRAOvuCMoHtBP2DZhQbbpxg2',
    title: 'learnlink special needs promo one.mp4',
    embedUrl:
      'https://drive.google.com/file/d/1gYjd4CLaRRAOvuCMoHtBP2DZhQbbpxg2/preview',
  },
  {
    id: '1psCDFV-gx2W4BWdtZoOW1Uq-bN20y02Q',
    title: 'Learnlink Special Needs promo3',
    embedUrl:
      'https://drive.google.com/file/d/1psCDFV-gx2W4BWdtZoOW1Uq-bN20y02Q/preview',
  },
  {
    id: '1KNQ_GCl03IrMd-C69z-sT17RgV89Dwv1',
    title: 'Learnlink Special Needs promo5',
    embedUrl:
      'https://drive.google.com/file/d/1KNQ_GCl03IrMd-C69z-sT17RgV89Dwv1/preview',
  },
  {
    id: '1W99b0RwoRzuQGxME-WIXxsKNDqIH77Su',
    title: 'Learnlink Special needs Webapp',
    embedUrl:
      'https://drive.google.com/file/d/1W99b0RwoRzuQGxME-WIXxsKNDqIH77Su/preview',
  },
  {
    id: '1VdqG_HUnvoi3a_TsMfqezMitujvnidBT',
    title: 'gemini_generated_video_67a5ceed.mp4',
    embedUrl:
      'https://drive.google.com/file/d/1VdqG_HUnvoi3a_TsMfqezMitujvnidBT/preview',
  },
  {
    id: '1JPSUyfzD_xCk3_B0n3-gFQgKif2LZnD9',
    title: 'gemini_generated_video_a548bff4.mp4',
    embedUrl:
      'https://drive.google.com/file/d/1JPSUyfzD_xCk3_B0n3-gFQgKif2LZnD9/preview',
  },
  {
    id: '1ieMh7EjNkZOk_vo-YOLE3E2V_hozCY8K',
    title: 'gemini_generated_video_bc07d406.mp4',
    embedUrl:
      'https://drive.google.com/file/d/1ieMh7EjNkZOk_vo-YOLE3E2V_hozCY8K/preview',
  },
];

function formatDriveTitle(rawTitle: string): string {
  const cleaned = rawTitle
    .replace(/\.mp4$/i, '')
    .replace(/\.mov$/i, '')
    .replace(/Lea r nlink/i, 'LearnLink')
    .replace(/learnlink/gi, 'LearnLink')
    .replace(/Learn link/gi, 'LearnLink')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (cleaned.toLowerCase().startsWith('gemini generated video')) {
    return `LearnLink AI Studio Clip (${cleaned.slice(-8)})`;
  }

  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function classifyDriveVideo(
  title: string
): 'Promos' | 'Unscramble Pals' | 'Special Needs' {
  const lower = title.toLowerCase();
  if (lower.includes('unscramble')) return 'Unscramble Pals';
  if (lower.includes('special needs')) return 'Special Needs';
  return 'Promos';
}

function parseEmbeddedVideoUrl(
  input: string
): { kind: 'drive' | 'youtube' | 'mp4'; embedUrl: string; label: string } | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Google Drive file link
  const driveFileMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveFileMatch?.[1]) {
    return {
      kind: 'drive',
      embedUrl: `https://drive.google.com/file/d/${driveFileMatch[1]}/preview`,
      label: 'Custom Google Drive Video',
    };
  }
  const driveIdParam = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (driveIdParam?.[1] && driveIdParam[1] !== PROMO_DRIVE_FOLDER_ID) {
    return {
      kind: 'drive',
      embedUrl: `https://drive.google.com/file/d/${driveIdParam[1]}/preview`,
      label: 'Custom Google Drive Video',
    };
  }

  // YouTube short or full URL
  const ytShortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (ytShortMatch?.[1]) {
    return {
      kind: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytShortMatch[1]}?rel=0&modestbranding=1`,
      label: 'Custom YouTube Video',
    };
  }
  const ytWatchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (ytWatchMatch?.[1]) {
    return {
      kind: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytWatchMatch[1]}?rel=0&modestbranding=1`,
      label: 'Custom YouTube Video',
    };
  }
  const ytEmbedMatch = trimmed.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
  if (ytEmbedMatch?.[1]) {
    return {
      kind: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytEmbedMatch[1]}?rel=0&modestbranding=1`,
      label: 'Custom YouTube Video',
    };
  }

  // Direct MP4 / WebM URL
  if (/^https?:\/\/.+\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
    return {
      kind: 'mp4',
      embedUrl: trimmed,
      label: 'Direct Video Stream',
    };
  }

  return null;
}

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

interface LandingShowcaseProps {
  onEnterStudio: () => void;
  onOpenSample: () => void;
  onRequestLogin: () => void;
  isApproved: boolean;
  activeDialect: DialectOption;
  isOffline: boolean;
}

export const LandingShowcase: React.FC<LandingShowcaseProps> = ({
  onEnterStudio,
  onOpenSample,
  onRequestLogin,
  isApproved,
  isOffline,
}) => {
  const [playerMode, setPlayerMode] = useState<
    'drive-embedded' | 'youtube-channel' | 'interactive-reel'
  >('drive-embedded');

  // Embedded Google Drive Playlist State
  const [driveVideos, setDriveVideos] =
    useState<DriveVideoItem[]>(INITIAL_DRIVE_VIDEOS);
  const [driveFilter, setDriveFilter] = useState<
    'All' | 'Promos' | 'Unscramble Pals' | 'Special Needs'
  >('All');
  const [activeDriveId, setActiveDriveId] = useState<string>(
    INITIAL_DRIVE_VIDEOS[0].id
  );
  const [isRefreshingDrive, setIsRefreshingDrive] = useState<boolean>(false);

  // Embedded YouTube Unscramble Pals State
  const [activeYoutubeId, setActiveYoutubeId] = useState<string>(
    UNSCRAMBLE_PALS_VIDEOS[0].id
  );

  // Optional Inline Paste URL Override (plays embedded in-app, never pops out)
  const [showCustomUrlBar, setShowCustomUrlBar] = useState<boolean>(false);
  const [customUrlInput, setCustomUrlInput] = useState<string>('');
  const [activeCustomEmbed, setActiveCustomEmbed] = useState<{
    kind: 'drive' | 'youtube' | 'mp4';
    embedUrl: string;
    label: string;
  } | null>(null);

  // Interactive Bilingual Reel State (Offline-Ready Preview)
  const [isPlayingReel, setIsPlayingReel] = useState<boolean>(false);
  const [currentSlideIdx, setCurrentSlideIdx] = useState<number>(0);
  const [slideProgress, setSlideProgress] = useState<number>(0);
  const [voiceNarrationOn, setVoiceNarrationOn] = useState<boolean>(true);
  const [mascotImgError, setMascotImgError] = useState<boolean>(false);
  const [slideImgError, setSlideImgError] = useState<boolean>(false);
  const [isSpeakingWelcome, setIsSpeakingWelcome] = useState<boolean>(false);

  const timerRef = useRef<number | null>(null);
  const currentScene = PROMO_REEL_SCENES[currentSlideIdx];

  // Fetch live Google Drive promo list from our Express server so newly added files appear inline
  const fetchLiveDrivePlaylist = async (forceRefresh = false) => {
    if (isOffline) return;
    setIsRefreshingDrive(true);
    try {
      const res = await fetch(
        `/api/media/drive-videos${forceRefresh ? '?refresh=1' : ''}`
      );
      if (res.ok) {
        const data = (await res.json()) as { videos?: DriveVideoItem[] };
        if (Array.isArray(data.videos) && data.videos.length > 0) {
          // Prioritize the flagship LearnLink promo video first
          const sorted = [...data.videos].sort((a, b) => {
            const score = (title: string) => {
              const lower = title.toLowerCase();
              if (lower === 'learnlink promo.mp4') return 0;
              if (lower.includes('10 sec promo')) return 1;
              if (lower.includes('learnlink-promo')) return 2;
              if (lower.includes('unscramble')) return 3;
              if (lower.includes('dominion')) return 4;
              if (lower.includes('special needs')) return 5;
              return 6;
            };
            return score(a.title) - score(b.title);
          });
          setDriveVideos(sorted);
        }
      }
    } catch {
      // Keep verified INITIAL_DRIVE_VIDEOS smoothly
    } finally {
      setIsRefreshingDrive(false);
    }
  };

  useEffect(() => {
    fetchLiveDrivePlaylist(false);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      stopActiveSpeechPlayback();
    };
  }, []);

  const filteredDriveVideos = useMemo(() => {
    if (driveFilter === 'All') return driveVideos;
    return driveVideos.filter(
      (v) => classifyDriveVideo(v.title) === driveFilter
    );
  }, [driveVideos, driveFilter]);

  const activeDriveVideo = useMemo(() => {
    return (
      driveVideos.find((v) => v.id === activeDriveId) ||
      filteredDriveVideos[0] ||
      driveVideos[0]
    );
  }, [driveVideos, filteredDriveVideos, activeDriveId]);

  const activeDriveIndex = filteredDriveVideos.findIndex(
    (v) => v.id === activeDriveVideo?.id
  );

  const activeYoutubeVideo = useMemo(() => {
    return (
      UNSCRAMBLE_PALS_VIDEOS.find((v) => v.id === activeYoutubeId) ||
      UNSCRAMBLE_PALS_VIDEOS[0]
    );
  }, [activeYoutubeId]);

  const handleStepDriveVideo = (direction: -1 | 1) => {
    if (filteredDriveVideos.length === 0) return;
    setActiveCustomEmbed(null);
    const currentIdx = activeDriveIndex >= 0 ? activeDriveIndex : 0;
    const nextIdx =
      (currentIdx + direction + filteredDriveVideos.length) %
      filteredDriveVideos.length;
    setActiveDriveId(filteredDriveVideos[nextIdx].id);
  };

  const handleLoadCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseEmbeddedVideoUrl(customUrlInput);
    if (parsed) {
      setActiveCustomEmbed(parsed);
      setPlayerMode(
        parsed.kind === 'youtube' ? 'youtube-channel' : 'drive-embedded'
      );
    }
  };

  // Trigger narration when reel slide changes while playing
  useEffect(() => {
    setSlideImgError(false);
    if (isPlayingReel && voiceNarrationOn && playerMode === 'interactive-reel') {
      speakTextWithFallback({
        text: currentScene.narrationText,
        bcp47: currentScene.narrationLang,
        isOffline,
        rate: 0.96,
      });
    }
  }, [currentSlideIdx, isPlayingReel, playerMode]);

  // Reel progress ticker
  useEffect(() => {
    if (!isPlayingReel || playerMode !== 'interactive-reel') {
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
  }, [isPlayingReel, playerMode]);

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
      text: 'Selamat datang di LearnLink Pro! Welcome to your bidirectional English and Bahasa Indonesia speaking studio. Enjoy our embedded promo videos and Unscramble Pals episodes right here, then click Enter Speaking Studio below to begin.',
      bcp47: 'en-US',
      isOffline,
      rate: 0.96,
      onStart: () => setIsSpeakingWelcome(true),
      onEnd: () => setIsSpeakingWelcome(false),
    });
  };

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
          Speak confidently at home, in school, at the airport, in business, and
          across the archipelago—watch our official Google Drive promos and
          Unscramble Pals episodes embedded right here.
        </p>
      </div>

      {/* 2. MIDDLE ZONE: Embedded In-App Video Media Center */}
      <div className="w-full max-w-5xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        {/* Media Center Top Control Bar */}
        <div className="bg-blue-950 text-white px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-amber-500/30">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
            <Film className="w-4 h-4 text-amber-400 shrink-0" />
            <span>LearnLink Pro Video Media Center</span>
          </div>

          {/* Segmented Switcher: Google Drive Promos (Embedded) | Unscramble Pals YouTube | Bilingual Audio Reel */}
          <div className="flex flex-wrap items-center gap-1.5 bg-blue-900/90 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setIsPlayingReel(false);
                stopActiveSpeechPlayback();
                setActiveCustomEmbed(null);
                setPlayerMode('drive-embedded');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                playerMode === 'drive-embedded'
                  ? 'bg-amber-500 text-blue-950 shadow-2xs'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              Google Drive Promos ({driveVideos.length})
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlayingReel(false);
                stopActiveSpeechPlayback();
                setActiveCustomEmbed(null);
                setPlayerMode('youtube-channel');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                playerMode === 'youtube-channel'
                  ? 'bg-amber-500 text-blue-950 shadow-2xs'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              Unscramble Pals (YouTube)
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveCustomEmbed(null);
                setPlayerMode('interactive-reel');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                playerMode === 'interactive-reel'
                  ? 'bg-amber-500 text-blue-950 shadow-2xs'
                  : 'text-blue-100 hover:text-white'
              }`}
            >
              Bilingual Audio Reel
            </button>
          </div>
        </div>

        {/* Optional Collapsible Custom Video Paste Bar (All Embedded In-App) */}
        {showCustomUrlBar && (
          <form
            onSubmit={handleLoadCustomUrl}
            className="bg-slate-50 border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          >
            <input
              type="text"
              value={customUrlInput}
              onChange={(e) => setCustomUrlInput(e.target.value)}
              placeholder="Paste any Google Drive file link or YouTube link to play embedded inside LearnLink Pro..."
              className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-900"
            />
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="submit"
                className="px-3.5 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Play Embedded
              </button>
              {activeCustomEmbed && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveCustomEmbed(null);
                    setCustomUrlInput('');
                  }}
                  className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Back to Playlist
                </button>
              )}
            </div>
          </form>
        )}

        {/* TAB 1: EMBEDDED GOOGLE DRIVE PROMO VIDEOS (PLAYS 100% IN-APP) */}
        {playerMode === 'drive-embedded' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left / Main Embedded Video Stage */}
            <div className="lg:col-span-8 flex flex-col bg-slate-950">
              <div className="relative aspect-video w-full bg-slate-950">
                {activeCustomEmbed && activeCustomEmbed.kind === 'mp4' ? (
                  <video
                    key={activeCustomEmbed.embedUrl}
                    src={activeCustomEmbed.embedUrl}
                    controls
                    autoPlay
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <iframe
                    key={
                      activeCustomEmbed
                        ? activeCustomEmbed.embedUrl
                        : activeDriveVideo.embedUrl
                    }
                    src={
                      activeCustomEmbed
                        ? activeCustomEmbed.embedUrl
                        : activeDriveVideo.embedUrl
                    }
                    title={
                      activeCustomEmbed
                        ? activeCustomEmbed.label
                        : formatDriveTitle(activeDriveVideo.title)
                    }
                    className="w-full h-full border-0"
                    allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                )}
              </div>

              {/* Embedded Player Footer Bar */}
              <div className="bg-blue-950 text-white px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-amber-300">
                    Playing Embedded Inside LearnLink Pro ·{' '}
                    {activeCustomEmbed
                      ? activeCustomEmbed.label
                      : classifyDriveVideo(activeDriveVideo.title)}
                  </div>
                  <div className="text-sm font-bold text-white font-display truncate">
                    {activeCustomEmbed
                      ? activeCustomEmbed.label
                      : formatDriveTitle(activeDriveVideo.title)}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStepDriveVideo(-1)}
                    aria-label="Previous promo video"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 text-white text-xs font-semibold hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    <SkipBack className="w-3.5 h-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStepDriveVideo(1)}
                    aria-label="Next promo video"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500 text-blue-950 text-xs font-bold hover:bg-amber-400 transition-colors cursor-pointer"
                  >
                    Next
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCustomUrlBar((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 text-blue-100 text-xs font-semibold hover:bg-white/20 transition-colors cursor-pointer"
                    title="Paste another video link to play embedded"
                  >
                    <Link2 className="w-3.5 h-3.5 text-amber-300" />
                    Link
                  </button>
                </div>
              </div>
            </div>

            {/* Right Sidebar: Native In-App Google Drive Video Playlist */}
            <div className="lg:col-span-4 flex flex-col border-t lg:border-t-0 lg:border-l border-slate-200 bg-white">
              <div className="p-3.5 border-b border-slate-200 space-y-2.5 bg-slate-50/80">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-blue-950 font-display">
                      Google Drive Video Library
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Tap any video to play directly inside the app
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fetchLiveDrivePlaylist(true)}
                    disabled={isRefreshingDrive || isOffline}
                    title="Sync latest videos from Google Drive folder"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-blue-900 hover:bg-blue-50 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <RefreshCw
                      className={`w-3 h-3 text-amber-600 ${
                        isRefreshingDrive ? 'animate-spin' : ''
                      }`}
                    />
                    Sync
                  </button>
                </div>

                {/* Playlist Category Filter Buttons */}
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      'All',
                      'Promos',
                      'Unscramble Pals',
                      'Special Needs',
                    ] as const
                  ).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setDriveFilter(cat)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        driveFilter === cat
                          ? 'bg-blue-900 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:text-blue-900'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Scrollable Video Queue */}
              <div className="flex-1 overflow-y-auto max-h-[320px] lg:max-h-[385px] divide-y divide-slate-100">
                {filteredDriveVideos.map((video, idx) => {
                  const isActive =
                    !activeCustomEmbed && video.id === activeDriveVideo?.id;
                  const cleanTitle = formatDriveTitle(video.title);
                  const category = classifyDriveVideo(video.title);
                  return (
                    <button
                      key={video.id}
                      type="button"
                      onClick={() => {
                        setActiveCustomEmbed(null);
                        setActiveDriveId(video.id);
                      }}
                      className={`w-full text-left px-3.5 py-2.5 flex items-center gap-3 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-blue-50/90 text-blue-950'
                          : 'bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 font-mono-tabular text-xs font-bold ${
                          isActive
                            ? 'bg-blue-900 text-amber-300 ring-2 ring-amber-400'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {isActive ? (
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        ) : (
                          String(idx + 1).padStart(2, '0')
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-xs font-semibold truncate ${
                            isActive ? 'text-blue-950' : 'text-slate-800'
                          }`}
                        >
                          {cleanTitle}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {category} · Plays In-App
                        </div>
                      </div>

                      <ChevronRight
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-amber-600' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: UNSCRAMBLE PALS YOUTUBE CHANNEL (EMBEDDED IN-APP THEATER) */}
        {playerMode === 'youtube-channel' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Embedded YouTube 16:9 Stage */}
            <div className="lg:col-span-8 flex flex-col bg-slate-950">
              <div className="relative aspect-video w-full bg-slate-950">
                <iframe
                  key={
                    activeCustomEmbed
                      ? activeCustomEmbed.embedUrl
                      : activeYoutubeVideo.embedUrl
                  }
                  src={
                    activeCustomEmbed
                      ? activeCustomEmbed.embedUrl
                      : activeYoutubeVideo.embedUrl
                  }
                  title={
                    activeCustomEmbed
                      ? activeCustomEmbed.label
                      : activeYoutubeVideo.title
                  }
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>

              <div className="bg-blue-950 text-white px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-amber-300">
                    {activeCustomEmbed
                      ? 'Unscramble Pals · Custom Embedded Link'
                      : `${activeYoutubeVideo.channelName} · ${activeYoutubeVideo.episodeLabel}`}
                  </div>
                  <div className="text-sm font-bold text-white font-display truncate">
                    {activeCustomEmbed
                      ? activeCustomEmbed.label
                      : activeYoutubeVideo.title}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowCustomUrlBar((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 text-blue-100 text-xs font-semibold hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Link2 className="w-3.5 h-3.5 text-amber-300" />
                    Add Episode Link
                  </button>
                  <a
                    href={UNSCRAMBLE_PALS_CHANNEL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-blue-950 text-xs font-bold hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>YouTube Channel</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Sidebar: Unscramble Pals Episode Guide */}
            <div className="lg:col-span-4 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-200 bg-white">
              <div>
                <div className="p-4 border-b border-slate-200 bg-slate-50/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Official YouTube Series</span>
                  </div>
                  <h3 className="text-base font-bold text-blue-950 font-display">
                    Unscramble Pals Channel
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Fun, family-friendly word unscrambling and bilingual letter
                    adventures—watch every episode right inside LearnLink Pro.
                  </p>
                </div>

                <div className="divide-y divide-slate-100">
                  {UNSCRAMBLE_PALS_VIDEOS.map((episode, idx) => {
                    const isSelected =
                      !activeCustomEmbed && episode.id === activeYoutubeVideo.id;
                    return (
                      <button
                        key={episode.id}
                        type="button"
                        onClick={() => {
                          setActiveCustomEmbed(null);
                          setActiveYoutubeId(episode.id);
                        }}
                        className={`w-full text-left p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50/90'
                            : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 font-mono-tabular text-xs font-bold mt-0.5 ${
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
                          <div className="text-xs sm:text-sm font-bold text-blue-950 leading-snug">
                            {episode.title}
                          </div>
                          <p className="text-[11px] text-slate-600 leading-relaxed">
                            {episode.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cross-link to Drive Unscramble Pals Clips */}
              <div className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-2">
                <div className="text-[11px] font-semibold text-slate-600">
                  Want more Unscramble Pals promos from Google Drive?
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCustomEmbed(null);
                    setDriveFilter('Unscramble Pals');
                    setActiveDriveId('18UfywtzG2opN96aepR4tJqb-NZDfDEX0');
                    setPlayerMode('drive-embedded');
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 transition-colors cursor-pointer"
                >
                  <Film className="w-3.5 h-3.5 text-amber-300" />
                  Watch Unscramble Pals Bilingual Clips
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: INTERACTIVE BILINGUAL NARRATED AUDIO REEL (OFFLINE-READY) */}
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

            {/* Measured Contrast Scrim */}
            <div className="absolute inset-0 bg-gradient-to-t from-blue-950/95 via-blue-950/40 to-transparent flex flex-col justify-between p-5 sm:p-8 text-white">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono-tabular font-semibold text-amber-300 bg-blue-950/80 border border-amber-400/40 px-3 py-1 rounded-lg">
                  {currentScene.tag}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setIsPlayingReel(false);
                    stopActiveSpeechPlayback();
                    setPlayerMode('drive-embedded');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 text-blue-950 text-xs font-semibold hover:bg-amber-400 transition-colors shadow-xs cursor-pointer"
                >
                  <Film className="w-3.5 h-3.5 text-amber-600" />
                  Back to Embedded Drive Promos
                </button>
              </div>

              {!isPlayingReel && (
                <div className="my-auto flex flex-col items-center justify-center">
                  <button
                    type="button"
                    onClick={handleTogglePlayReel}
                    aria-label="Play LearnLink Pro Bilingual Audio Reel"
                    className="group w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-500 text-blue-950 flex items-center justify-center shadow-xl hover:bg-amber-400 transition-transform hover:scale-105 cursor-pointer ring-4 ring-white/30"
                  >
                    <Play className="w-8 h-8 fill-current ml-1" />
                  </button>
                  <span className="mt-2.5 text-xs font-semibold text-amber-200 tracking-wide">
                    Click Play for Offline-Ready Bilingual Narrated Preview
                  </span>
                </div>
              )}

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
                            Play Reel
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
                        setPlayerMode('youtube-channel');
                      }}
                      className="text-xs font-semibold text-amber-300 hover:underline cursor-pointer"
                    >
                      Watch Unscramble Pals YouTube →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. BOTTOM ZONE: Compact Welcome Greeting & Enter Studio CTA */}
      <div className="w-full max-w-5xl mx-auto bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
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
              “Whether you speak English learning Bahasa Indonesia or speak
              Bahasa Indonesia learning English, you are warmly welcome here.
              Watch our embedded videos above or step right into the studio!”
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-end md:self-center shrink-0">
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

          {!isApproved && (
            <>
              <button
                type="button"
                onClick={() => {
                  stopActiveSpeechPlayback();
                  onOpenSample();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-blue-200 bg-blue-50 text-xs font-semibold text-blue-900 hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Try Free Sample</span>
              </button>

              <a
                href={WHATSAPP_ACCESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 text-blue-950 text-xs font-bold hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 shadow-xs"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp for Access</span>
              </a>
            </>
          )}

          <button
            type="button"
            onClick={() => {
              stopActiveSpeechPlayback();
              if (isApproved) {
                onEnterStudio();
              } else {
                onRequestLogin();
              }
            }}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-blue-900 text-white text-xs sm:text-sm font-semibold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            {isApproved ? (
              <>
                <span>Enter Speaking Studio</span>
                <ArrowRight className="w-4 h-4 text-amber-300" />
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-amber-300" />
                <span>Member Login</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
