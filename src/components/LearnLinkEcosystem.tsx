import React from 'react';
import { ArrowUpRight, BookOpen, GraduationCap, Compass } from 'lucide-react';

interface EcosystemApp {
  indexLabel: string;
  stage: string;
  title: string;
  audience: string;
  description: string;
  url: string;
  ctaLabel: string;
  icon: React.ReactNode;
}

const ECOSYSTEM_APPS: EcosystemApp[] = [
  {
    indexLabel: '01. Original LearnLink Foundation',
    stage: 'Early Learners · Spelling & Alphabet',
    title: 'Kids Word Unscrambler',
    audience: 'Elementary & Beginning Bilinguals',
    description:
      'Where the LearnLink journey begins—interactive letter unscrambling, alphabet recognition, and bilingual spelling fundamentals for young learners.',
    url: 'https://kids-word-unscrambler.vercel.app/',
    ctaLabel: 'Launch Kids Word Unscrambler',
    icon: <BookOpen className="w-5 h-5 text-amber-600" />,
  },
  {
    indexLabel: '02. Academic Bilingual Edition',
    stage: 'High School & College · EN ⇄ ID',
    title: 'LearnLink 2.0 Bilingual App',
    audience: 'High School & University Students',
    description:
      'Our bidirectional English and Bahasa Indonesia academic companion crafted for older students building reading fluency, vocabulary, and study confidence.',
    url: 'https://learnlink-bilingual-language-app-2.vercel.app/',
    ctaLabel: 'Open LearnLink 2.0',
    icon: <GraduationCap className="w-5 h-5 text-blue-900" />,
  },
  {
    indexLabel: '03. Companion Community Resource',
    stage: 'Guided Mastery · Personal Growth',
    title: 'Dominion Freedom Guide 2.0',
    audience: 'Learners, Families & Mentors',
    description:
      'A structured companion guide supporting purpose-driven learning, clarity, and everyday personal development alongside your language journey.',
    url: 'https://dominion-freedom-guide-20.vercel.app/',
    ctaLabel: 'Explore Freedom Guide',
    icon: <Compass className="w-5 h-5 text-amber-600" />,
  },
];

export const LearnLinkEcosystem: React.FC = () => {
  return (
    <section
      id="ecosystem"
      aria-labelledby="ecosystem-heading"
      className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
            <span className="text-amber-700 font-semibold">
              The LearnLink Family of Apps
            </span>
            <span aria-hidden="true">·</span>
            <span>Bidirectional English ⇄ Bahasa Indonesia Suite</span>
          </div>
          <h2
            id="ecosystem-heading"
            className="text-xl sm:text-2xl font-bold text-blue-950 font-display text-balance"
          >
            Continue Your Journey Across Our LearnLink Apps
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
            You are currently in <strong className="text-blue-950">LearnLink Pro</strong>—our flagship voice-first speaking and real-life conversation studio. Explore our companion apps for early spelling, high school and college study, and guided growth.
          </p>
        </div>

        <div className="text-xs text-slate-500 shrink-0 font-medium">
          Current Edition:{' '}
          <strong className="text-blue-900">LearnLink Pro (Voice & AI Studio)</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {ECOSYSTEM_APPS.map((app) => (
          <a
            key={app.url}
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-5 transition-all hover:bg-white hover:border-amber-400 hover:shadow-sm space-y-4"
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
                <h3 className="text-base sm:text-lg font-bold text-slate-900 font-display group-hover:text-blue-900 transition-colors">
                  {app.title}
                </h3>
                <div className="text-xs text-slate-500 mt-0.5">
                  {app.stage} · {app.audience}
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {app.description}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs font-semibold text-blue-900 group-hover:text-amber-700 transition-colors">
              <span>{app.ctaLabel}</span>
              <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};
