import React, { useState } from 'react';
import {
  Trophy,
  Flame,
  Volume2,
  UserPlus,
  CheckCircle2,
  Sparkles,
  Award,
} from 'lucide-react';
import {
  DAILY_CHALLENGES,
  FriendCompetitor,
  DialectOption,
  FlashcardItem,
  HERO_LEARNLINK_URL,
} from '../data/curriculum';
import { speakTextWithFallback } from '../utils/speechUtils';
import { triggerRoyalConfetti } from '../utils/confetti';

interface DashboardAndSocialProps {
  xpTotal: number;
  streakDays: number;
  completedChallenges: string[];
  onCompleteChallenge: (challengeId: string, xpReward: number, title: string) => void;
  leaderboard: FriendCompetitor[];
  onAddFriend: (name: string, dialectFocus: string) => void;
  activeDialect: DialectOption;
  isOffline: boolean;
  cards: FlashcardItem[];
}

const WEEKLY_ACTIVITY = [
  { day: 'Mon', minutes: 24, accuracy: 86 },
  { day: 'Tue', minutes: 32, accuracy: 88 },
  { day: 'Wed', minutes: 28, accuracy: 90 },
  { day: 'Thu', minutes: 40, accuracy: 91 },
  { day: 'Fri', minutes: 35, accuracy: 93 },
  { day: 'Sat', minutes: 48, accuracy: 94 },
  { day: 'Sun', minutes: 42, accuracy: 95 },
];

export const DashboardAndSocial: React.FC<DashboardAndSocialProps> = ({
  xpTotal,
  streakDays,
  completedChallenges,
  onCompleteChallenge,
  leaderboard,
  onAddFriend,
  activeDialect,
  isOffline,
  cards,
}) => {
  const [friendNameInput, setFriendNameInput] = useState('');
  const [heroImgError, setHeroImgError] = useState(false);

  const masteredCount = cards.filter(
    (c) => c.masteryLevel === 'Mastered'
  ).length;

  const handleInviteFriend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendNameInput.trim()) return;
    onAddFriend(friendNameInput.trim(), activeDialect.name);
    setFriendNameInput('');
    triggerRoyalConfetti('standard');
  };

  const sortedLeaderboard = [...leaderboard].sort(
    (a, b) => b.weeklyXp - a.weeklyXp
  );

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-blue-900">
              Longitudinal Language Proficiency & Fluency Velocity
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
              Weekly Pronunciation & Real-Life Subject Analytics
            </h2>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Daily Speaking Practice (Minutes & Phonetic Clarity)</span>
              <span className="font-mono-tabular font-semibold text-blue-900">
                249 Mins This Week · 92.4% Avg Clarity
              </span>
            </div>

            <div className="grid grid-cols-7 gap-3 items-end h-40 pt-4 px-2 bg-slate-50 rounded-xl border border-slate-200/80 pb-3">
              {WEEKLY_ACTIVITY.map((item) => (
                <div
                  key={item.day}
                  className="flex flex-col items-center justify-end h-full space-y-1.5"
                >
                  <div className="text-[11px] font-mono-tabular font-semibold text-amber-700">
                    {item.accuracy}%
                  </div>
                  <div
                    className="w-full max-w-8 rounded-t-md bg-gradient-to-t from-blue-950 to-blue-700 transition-transform hover:scale-105"
                    style={{ height: `${Math.round((item.minutes / 52) * 100)}%` }}
                    title={`${item.minutes} mins · ${item.accuracy}% clarity`}
                  />
                  <div className="text-xs font-medium text-slate-600">
                    {item.day}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            {[
              { label: 'At Home', pct: 95, color: 'bg-blue-900' },
              { label: 'School & Campus', pct: 89, color: 'bg-amber-500' },
              { label: 'Airport & Transit', pct: 92, color: 'bg-blue-700' },
              { label: 'Business', pct: 88, color: 'bg-blue-900' },
              { label: 'Travel', pct: 94, color: 'bg-amber-500' },
              { label: 'Casual Social', pct: 86, color: 'bg-blue-600' },
            ].map((track) => (
              <div key={track.label}>
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-600">{track.label}</span>
                  <span className="font-mono-tabular font-bold text-blue-950">
                    {track.pct}%
                  </span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full ${track.color}`}
                    style={{ width: `${track.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-xs">
          <div className="relative h-44 rounded-xl overflow-hidden border border-slate-200 bg-blue-950">
            {!heroImgError ? (
              <img
                src={HERO_LEARNLINK_URL}
                alt="LearnLink Bilingual Coastal Lounge"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-blue-950 to-amber-700" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-blue-950/90 via-blue-950/35 to-transparent p-4 flex flex-col justify-end text-white">
              <div className="text-xs text-amber-300 font-semibold">
                LearnLink Pro Scholar Rank · Level 12
              </div>
              <div className="text-lg font-bold font-display">
                Bidirectional Corridor: English ⇄ Bahasa Indonesia
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="text-xs text-slate-500">Total XP</div>
              <div className="text-lg font-bold text-blue-900 font-mono-tabular">
                {xpTotal.toLocaleString()}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="text-xs text-slate-500">Active Streak</div>
              <div className="text-lg font-bold text-amber-600 font-mono-tabular">
                {streakDays} Days
              </div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="text-xs text-slate-500">Mastered Terms</div>
              <div className="text-lg font-bold text-emerald-700 font-mono-tabular">
                {masteredCount} / {cards.length}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-700">
              Unlocked Scholar Honours
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-amber-50/70 border border-amber-200">
                <span className="font-semibold text-amber-950">
                  Garuda Orator · 90%+ Phonetic Accuracy
                </span>
                <span className="font-mono-tabular text-amber-700 font-bold">
                  Unlocked
                </span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-blue-50/60 border border-blue-200">
                <span className="font-semibold text-blue-950">
                  Bidirectional Bridge · English ⇄ Bahasa Mastery
                </span>
                <span className="font-mono-tabular text-blue-800 font-bold">
                  Unlocked
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Social Challenges & Friend Leaderboard Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Daily Spoken Challenges against Friends (7 Cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <div className="text-xs font-semibold text-amber-700">
                Daily Social Speaking Sprints
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 font-display">
                Compete with Friends in Daily Pronunciation Challenges
              </h3>
            </div>
            <Award className="w-6 h-6 text-amber-600 shrink-0" />
          </div>

          <div className="space-y-4">
            {DAILY_CHALLENGES.map((chal) => {
              const isCompleted = completedChallenges.includes(chal.id);
              return (
                <div
                  key={chal.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-blue-900">
                        {chal.title}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{chal.industry}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-700 font-mono-tabular font-semibold">
                        +{chal.xpReward} XP
                      </span>
                    </div>

                    <p className="text-sm font-semibold text-slate-900">
                      “{chal.targetPhrase}”
                    </p>
                    <p className="text-xs text-slate-500">
                      {chal.translation} · Friend Target: {chal.friendTopScorer} ({chal.friendScore}%)
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        speakTextWithFallback({
                          text: chal.targetPhrase,
                          bcp47: activeDialect.bcp47,
                          isOffline,
                        })
                      }
                      className="p-2 rounded-lg border border-slate-200 bg-white text-blue-900 hover:bg-blue-50 transition-colors cursor-pointer"
                      title="Hear challenge phrase"
                    >
                      <Volume2 className="w-4 h-4 text-amber-600" />
                    </button>

                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold whitespace-nowrap shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Challenge Won
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onCompleteChallenge(
                            chal.id,
                            chal.xpReward,
                            chal.title
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        Complete Sprint
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Friend Leaderboard & Challenge Invite (5 Cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-5 shadow-xs">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="text-xs font-semibold text-blue-900">
                  LearnLink Pro Circle Standings
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-display">
                  Weekly Friend Leaderboard
                </h3>
              </div>
              <Trophy className="w-5 h-5 text-amber-600" />
            </div>

            <div className="divide-y divide-slate-100">
              {sortedLeaderboard.map((competitor, index) => (
                <div
                  key={competitor.id}
                  className={`py-3 flex items-center justify-between gap-3 ${
                    competitor.isCurrentUser
                      ? 'bg-blue-50/70 -mx-3 px-3 rounded-xl font-semibold'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono-tabular text-xs font-bold text-slate-400 w-5">
                      0{index + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                        {competitor.name}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {competitor.location} · {competitor.dialectFocus}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs sm:text-sm font-bold text-blue-900 font-mono-tabular">
                      {competitor.weeklyXp.toLocaleString()} XP
                    </div>
                    <div className="text-[11px] text-amber-700 font-mono-tabular flex items-center justify-end gap-1">
                      <Flame className="w-3 h-3 fill-amber-500 text-amber-600" />
                      {competitor.streakDays}d · {competitor.pronunciationAvg}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleInviteFriend}
            className="pt-4 border-t border-slate-100 space-y-2"
          >
            <label
              htmlFor="invite-friend-input"
              className="block text-xs font-semibold text-slate-700"
            >
              Add Colleague or Study Partner to Daily Sprint
            </label>
            <div className="flex items-center gap-2">
              <input
                id="invite-friend-input"
                type="text"
                value={friendNameInput}
                onChange={(e) => setFriendNameInput(e.target.value)}
                placeholder="Enter friend's name..."
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-blue-900"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-900 text-white text-xs font-semibold hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <UserPlus className="w-3.5 h-3.5 text-amber-300" />
                Add Friend
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
