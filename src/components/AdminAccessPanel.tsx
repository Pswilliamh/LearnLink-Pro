import React, { useEffect, useState, useMemo } from 'react';
import {
  ShieldCheck,
  UserCheck,
  UserX,
  UserPlus,
  Trash2,
  Mail,
  Clock,
  CheckCircle2,
  MessageCircle,
} from 'lucide-react';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import {
  db,
  normalizeEmailKey,
  SCHEMA_LIMITS,
  OperationType,
  handleFirestoreError,
} from '../firebase';
import { useAuth, UserProfileDoc, MemberStatus } from '../context/AuthContext';

interface PreapprovalDoc {
  id: string;
  email: string;
  note: string;
  addedByUid: string;
  createdAt?: Timestamp | null;
}

export const AdminAccessPanel: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const [members, setMembers] = useState<UserProfileDoc[]>([]);
  const [preapprovals, setPreapprovals] = useState<PreapprovalDoc[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | MemberStatus>('all');
  const [newEmail, setNewEmail] = useState<string>('');
  const [newNote, setNewNote] = useState<string>('');
  const [formFeedback, setFormFeedback] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !isAdmin) return;

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        const list: UserProfileDoc[] = snap.docs.map(
          (d) => d.data() as UserProfileDoc
        );
        list.sort((a, b) => {
          const rank = (s: MemberStatus) =>
            s === 'pending' ? 0 : s === 'approved' ? 1 : 2;
          return rank(a.status) - rank(b.status);
        });
        setMembers(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'users');
      }
    );

    const unsubPre = onSnapshot(
      collection(db, 'preapprovals'),
      (snap) => {
        const list: PreapprovalDoc[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PreapprovalDoc, 'id'>),
        }));
        setPreapprovals(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'preapprovals');
      }
    );

    return () => {
      unsubUsers();
      unsubPre();
    };
  }, [user, isAdmin]);

  const counts = useMemo(() => {
    return {
      pending: members.filter((m) => m.status === 'pending').length,
      approved: members.filter((m) => m.status === 'approved').length,
      revoked: members.filter((m) => m.status === 'revoked').length,
    };
  }, [members]);

  const filteredMembers = useMemo(() => {
    if (filterStatus === 'all') return members;
    return members.filter((m) => m.status === filterStatus);
  }, [members, filterStatus]);

  if (!isAdmin || !user) return null;

  const handleUpdateMemberStatus = async (
    targetUid: string,
    nextStatus: MemberStatus
  ) => {
    setBusyId(targetUid);
    const path = `users/${targetUid}`;
    try {
      await updateDoc(doc(db, 'users', targetUid), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    } finally {
      setBusyId(null);
    }
  };

  const handleAddPreapproval = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormFeedback(null);
    const cleanedEmail = newEmail.trim().toLowerCase();
    if (!cleanedEmail || !cleanedEmail.includes('@') || cleanedEmail.length < 5) {
      setFormFeedback('Please enter a valid Google email address.');
      return;
    }

    const emailKey = normalizeEmailKey(cleanedEmail);
    const path = `preapprovals/${emailKey}`;
    setBusyId('add-preapproval');

    try {
      const safeNote = newNote
        .trim()
        .slice(0, SCHEMA_LIMITS.PREAPPROVAL_NOTE_MAX);
      const alreadyExists = preapprovals.some((p) => p.id === emailKey);
      if (alreadyExists) {
        await updateDoc(doc(db, 'preapprovals', emailKey), {
          note: safeNote,
        });
      } else {
        await setDoc(doc(db, 'preapprovals', emailKey), {
          email: cleanedEmail.slice(0, SCHEMA_LIMITS.EMAIL_MAX),
          note: safeNote,
          addedByUid: user.uid,
          createdAt: serverTimestamp(),
        });
      }

      // Also immediately approve any existing user doc with that email
      const matchingMember = members.find(
        (m) => m.email.toLowerCase() === cleanedEmail && m.status !== 'approved'
      );
      if (matchingMember) {
        await updateDoc(doc(db, 'users', matchingMember.uid), {
          status: 'approved',
          updatedAt: serverTimestamp(),
        });
      }

      setNewEmail('');
      setNewNote('');
      setFormFeedback(
        `${cleanedEmail} is now approved! They will get instant full access upon Google sign-in.`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeletePreapproval = async (emailKey: string) => {
    setBusyId(emailKey);
    const path = `preapprovals/${emailKey}`;
    try {
      await deleteDoc(doc(db, 'preapprovals', emailKey));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="space-y-6">
      {/* Admin Header & Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-700">
              <ShieldCheck className="w-4 h-4" />
              <span>Owner Access Control · {user.email}</span>
            </div>
            <h1 className="text-2xl font-bold text-blue-950 font-display">
              Member Approvals &amp; WhatsApp Access Directory
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
              Approve incoming member accounts with one click, or pre-approve a
              learner’s Google email right after chatting on WhatsApp so they
              unlock immediately on first sign-in.
            </p>
          </div>

          <div className="flex items-center gap-6 font-mono-tabular text-sm shrink-0">
            <div>
              <div className="text-[11px] font-sans text-slate-500">Pending</div>
              <div className="text-xl font-bold text-amber-600">
                {counts.pending}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-slate-500">Approved</div>
              <div className="text-xl font-bold text-blue-950">
                {counts.approved}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-sans text-slate-500">
                Pre-Approved
              </div>
              <div className="text-xl font-bold text-slate-700">
                {preapprovals.length}
              </div>
            </div>
          </div>
        </div>

        {/* Pre-Approve Email Form */}
        <form
          onSubmit={handleAddPreapproval}
          className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <label className="md:col-span-5 block space-y-1">
            <span className="text-xs font-semibold text-blue-950">
              Pre-Approve Member Google Email
            </span>
            <input
              type="email"
              required
              maxLength={SCHEMA_LIMITS.EMAIL_MAX}
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="student@gmail.com"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-blue-900"
            />
          </label>

          <label className="md:col-span-5 block space-y-1">
            <span className="text-xs font-semibold text-blue-950">
              WhatsApp / Cohort Note (Optional)
            </span>
            <input
              type="text"
              maxLength={SCHEMA_LIMITS.PREAPPROVAL_NOTE_MAX}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="e.g., WhatsApp inquiry · Family plan"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-blue-900"
            />
          </label>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={busyId === 'add-preapproval'}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-900 text-white text-xs font-bold hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
            >
              <UserPlus className="w-4 h-4 text-amber-300" />
              Pre-Approve
            </button>
          </div>
        </form>

        {formFeedback && (
          <div className="text-xs font-semibold text-blue-900 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{formFeedback}</span>
          </div>
        )}
      </div>

      {/* Member Requests & Approved Accounts Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
          <div className="text-sm font-bold text-blue-950 font-display">
            Signed-In Accounts ({filteredMembers.length})
          </div>

          <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-xl">
            {(['all', 'pending', 'approved', 'revoked'] as const).map(
              (status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilterStatus(status)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterStatus === status
                      ? 'bg-blue-900 text-white'
                      : 'text-slate-600 hover:text-blue-900'
                  }`}
                >
                  {status}
                </button>
              )
            )}
          </div>
        </div>

        {filteredMembers.length === 0 ? (
          <div className="p-8 text-center text-xs sm:text-sm text-slate-500">
            No accounts in this view yet. When visitors sign in to request
            access, they will appear right here in real time.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredMembers.map((member) => {
              const isSelf = member.uid === user.uid;
              return (
                <div
                  key={member.uid}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-sm font-bold text-blue-950">
                        {member.displayName}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-slate-600 font-mono-tabular">
                        {member.email}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span
                        className={`font-semibold inline-flex items-center gap-1 ${
                          member.status === 'approved'
                            ? 'text-blue-900'
                            : member.status === 'pending'
                            ? 'text-amber-700'
                            : 'text-slate-500'
                        }`}
                      >
                        {member.status === 'pending' && (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        {member.status === 'approved' && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
                        )}
                        {member.status === 'approved'
                          ? 'Approved'
                          : member.status === 'pending'
                          ? 'Pending Approval'
                          : 'Paused'}
                      </span>
                    </div>

                    {(member.whatsappContact || member.requestNote) && (
                      <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-4 gap-y-1">
                        {member.whatsappContact && (
                          <span className="inline-flex items-center gap-1 text-blue-900 font-medium">
                            <MessageCircle className="w-3.5 h-3.5 text-amber-600" />
                            WhatsApp: {member.whatsappContact}
                          </span>
                        )}
                        {member.requestNote && (
                          <span>Note: “{member.requestNote}”</span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isSelf ? (
                      <span className="text-xs font-semibold text-amber-700">
                        Owner Account
                      </span>
                    ) : (
                      <>
                        {member.status !== 'approved' && (
                          <button
                            type="button"
                            disabled={busyId === member.uid}
                            onClick={() =>
                              handleUpdateMemberStatus(member.uid, 'approved')
                            }
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-900 text-white text-xs font-bold hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                          >
                            <UserCheck className="w-3.5 h-3.5 text-amber-300" />
                            Approve Access
                          </button>
                        )}
                        {member.status !== 'revoked' && (
                          <button
                            type="button"
                            disabled={busyId === member.uid}
                            onClick={() =>
                              handleUpdateMemberStatus(member.uid, 'revoked')
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                          >
                            <UserX className="w-3.5 h-3.5" />
                            Pause Access
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Pre-Approved Email Allowlist */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <div className="text-sm font-bold text-blue-950 font-display">
            Pre-Approved Email Allowlist ({preapprovals.length})
          </div>
          <div className="text-xs text-slate-500">
            Anyone on this list unlocks full LearnLink Pro access automatically
            the first time they sign in with Google.
          </div>
        </div>

        {preapprovals.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            No pre-approved emails added yet. Add a WhatsApp contact’s Google
            email above to pre-authorize them.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {preapprovals.map((item) => (
              <div
                key={item.id}
                className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Mail className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span className="font-semibold text-blue-950 font-mono-tabular">
                    {item.email}
                  </span>
                  {item.note && (
                    <>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-slate-600">{item.note}</span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleDeletePreapproval(item.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:text-red-700 hover:border-red-200 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
