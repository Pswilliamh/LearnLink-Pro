import React, { useState, useEffect } from 'react';
import {
  Lock,
  LogIn,
  LogOut,
  MessageCircle,
  Clock,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  ArrowLeft,
  Send,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { WHATSAPP_ACCESS_URL, SCHEMA_LIMITS } from '../firebase';

interface AccessGateProps {
  requestedFeatureName?: string;
  onBackToWelcome: () => void;
  onGoToSample: () => void;
}

export const AccessGate: React.FC<AccessGateProps> = ({
  requestedFeatureName = 'Full LearnLink Pro Studio',
  onBackToWelcome,
  onGoToSample,
}) => {
  const {
    user,
    profile,
    authLoading,
    authError,
    isPending,
    isRevoked,
    signInWithGoogle,
    signOutUser,
    submitAccessInquiry,
    clearAuthError,
  } = useAuth();

  const [displayName, setDisplayName] = useState<string>('');
  const [whatsappContact, setWhatsappContact] = useState<string>('');
  const [requestNote, setRequestNote] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [inquirySaved, setInquirySaved] = useState<boolean>(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || user?.displayName || '');
      setWhatsappContact(profile.whatsappContact || '');
      setRequestNote(profile.requestNote || '');
    } else if (user) {
      setDisplayName(user.displayName || '');
    }
  }, [profile, user]);

  const handleSaveInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setInquirySaved(false);
    try {
      await submitAccessInquiry({
        displayName,
        whatsappContact,
        requestNote,
      });
      setInquirySaved(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-16 text-center space-y-3">
        <div className="w-10 h-10 rounded-xl bg-blue-950 text-amber-400 flex items-center justify-center mx-auto animate-pulse">
          <Lock className="w-5 h-5" />
        </div>
        <div className="text-sm font-semibold text-blue-950">
          Checking your LearnLink Pro membership access...
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-6">
      {/* Top Return Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToWelcome}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-900 hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Welcome &amp; Video Media Center
        </button>

        <button
          type="button"
          onClick={onGoToSample}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:underline cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Try Free Interactive Sample First
        </button>
      </div>

      {/* STATE 1: NOT SIGNED IN */}
      {!user && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Left: Approved Member Login */}
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-700">
                <Lock className="w-4 h-4" />
                <span>Members-Only Access · {requestedFeatureName}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-blue-950 font-display tracking-tight text-balance">
                Sign In to LearnLink Pro
              </h1>

              <p className="text-sm text-slate-600 leading-relaxed">
                Full access to the speaking studio, live pronunciation scoring,
                AI Text Reader, AI Roleplay, flashcards, and embedded companion
                apps is reserved for approved LearnLink Pro members.
              </p>

              {authError && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 flex items-start justify-between gap-2">
                  <span>{authError}</span>
                  <button
                    type="button"
                    onClick={clearAuthError}
                    className="font-bold text-amber-800 hover:underline shrink-0 cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <div className="pt-2 space-y-3">
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl bg-blue-900 text-white text-sm font-bold hover:bg-blue-800 transition-colors shadow-xs cursor-pointer"
                >
                  <LogIn className="w-4 h-4 text-amber-300" />
                  <span>Continue with Google Account</span>
                </button>
                <p className="text-xs text-slate-500 text-center">
                  Already approved by Analemma A.I. Technology Ventures? Signing
                  in with your approved Google email unlocks the studio
                  immediately.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span>Want to preview before joining?</span>
              <button
                type="button"
                onClick={onGoToSample}
                className="font-semibold text-blue-900 hover:underline cursor-pointer"
              >
                Open Free Sample Lesson →
              </button>
            </div>
          </div>

          {/* Right: 1-Click Direct WhatsApp Access Inquiry */}
          <div className="lg:col-span-6 bg-blue-950 text-white p-6 sm:p-10 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l border-amber-500/30">
            <div className="space-y-4">
              <div className="text-xs font-semibold text-amber-300">
                Request Full Access · Analemma A.I. Technology Ventures
              </div>

              <h2 className="text-xl sm:text-2xl font-bold font-display text-white text-balance">
                Contact Us Directly on WhatsApp for Access
              </h2>

              <p className="text-sm text-blue-100 leading-relaxed">
                We personally onboard schools, families, and individual bilingual
                learners so every member gets the right LearnLink Pro setup.
              </p>

              <ol className="space-y-3 pt-1 text-xs sm:text-sm text-blue-100">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-tabular font-bold text-amber-300 shrink-0">
                    01.
                  </span>
                  <span>
                    Click the 1-click WhatsApp button below to chat directly
                    with Analemma A.I. Technology Ventures.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-tabular font-bold text-amber-300 shrink-0">
                    02.
                  </span>
                  <span>
                    Share your Google email address on WhatsApp (or sign in here
                    so your account appears in our approval queue).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-tabular font-bold text-amber-300 shrink-0">
                    03.
                  </span>
                  <span>
                    Once approved, your full LearnLink Pro studio unlocks
                    automatically in real time.
                  </span>
                </li>
              </ol>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/15">
              <a
                href={WHATSAPP_ACCESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-amber-500 text-blue-950 text-sm font-bold hover:bg-amber-400 transition-colors shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Direct WhatsApp Inquiry (1-Click Chat)</span>
              </a>
              <div className="text-[11px] text-blue-200 text-center">
                WhatsApp: +1 (720) 397-0102 · Analemma A.I. Technology Ventures
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STATE 2: SIGNED IN — PENDING ADMIN APPROVAL */}
      {user && isPending && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-700">
                <Clock className="w-4 h-4" />
                <span>Account Status: Pending Owner Approval</span>
              </div>
              <button
                type="button"
                onClick={signOutUser}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-blue-900 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>

            <div className="space-y-1.5">
              <h1 className="text-2xl font-bold text-blue-950 font-display">
                Almost In, {profile?.displayName || user.displayName || 'Friend'}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                You are signed in as{' '}
                <strong className="text-blue-950">{user.email}</strong>. Your
                account is waiting for approval from the LearnLink Pro owner.
                The moment your access is approved, this screen will unlock
                automatically.
              </p>
            </div>

            <form onSubmit={handleSaveInquiry} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-blue-950">
                    Your Name
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={SCHEMA_LIMITS.DISPLAY_NAME_MAX}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-blue-900"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-blue-950">
                    Your WhatsApp Number (Optional)
                  </span>
                  <input
                    type="text"
                    maxLength={SCHEMA_LIMITS.WHATSAPP_MAX}
                    value={whatsappContact}
                    onChange={(e) => setWhatsappContact(e.target.value)}
                    placeholder="+62 / +1 WhatsApp number"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-blue-900"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-blue-950">
                  Short Note for Access Approval (Optional)
                </span>
                <textarea
                  rows={3}
                  maxLength={SCHEMA_LIMITS.REQUEST_NOTE_MAX}
                  value={requestNote}
                  onChange={(e) => setRequestNote(e.target.value)}
                  placeholder="Share whether you are learning Bahasa Indonesia, English, or inquiring for a school/family..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-blue-900 resize-none"
                />
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-900 text-white text-xs font-bold hover:bg-blue-800 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5 text-amber-300" />
                  {isSubmitting
                    ? 'Saving Details...'
                    : 'Save Request Details for Owner'}
                </button>

                {inquirySaved && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-900">
                    <CheckCircle2 className="w-4 h-4 text-amber-600" />
                    Saved! Now tap WhatsApp to expedite approval.
                  </span>
                )}
              </div>
            </form>
          </div>

          <div className="lg:col-span-5 bg-blue-950 text-white p-6 sm:p-8 flex flex-col justify-between gap-5 border-t lg:border-t-0 lg:border-l border-amber-500/30">
            <div className="space-y-3">
              <div className="text-xs font-semibold text-amber-300">
                Fastest Approval Step
              </div>
              <h2 className="text-xl font-bold font-display text-white">
                Message Us on WhatsApp to Activate Your Account
              </h2>
              <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                Send a quick WhatsApp message letting us know your email (
                <strong className="text-amber-300">{user.email}</strong>) is in
                the LearnLink Pro queue.
              </p>
            </div>

            <div className="space-y-3">
              <a
                href={WHATSAPP_ACCESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-amber-500 text-blue-950 text-xs sm:text-sm font-bold hover:bg-amber-400 transition-colors shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Direct WhatsApp Inquiry (1-Click Chat)</span>
              </a>

              <button
                type="button"
                onClick={onGoToSample}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 text-white text-xs font-semibold hover:bg-white/20 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Practice the Free Sample While You Wait
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STATE 3: SIGNED IN — ACCESS REVOKED */}
      {user && isRevoked && (
        <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-blue-950 text-amber-400 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-blue-950 font-display">
            Membership Access Currently Paused
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Access for <strong className="text-blue-950">{user.email}</strong>{' '}
            is currently paused. Please reach out via WhatsApp if you would like
            to reactivate your LearnLink Pro membership.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={WHATSAPP_ACCESS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 text-blue-950 text-xs font-bold hover:bg-amber-400 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Contact via WhatsApp
            </a>
            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
