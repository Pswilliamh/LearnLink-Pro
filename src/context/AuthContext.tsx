import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  BOOTSTRAP_ADMIN_EMAIL,
  SCHEMA_LIMITS,
  normalizeEmailKey,
  OperationType,
  handleFirestoreError,
} from '../firebase';

export type MemberStatus = 'pending' | 'approved' | 'revoked';

export interface UserProfileDoc {
  uid: string;
  email: string;
  displayName: string;
  status: MemberStatus;
  whatsappContact: string;
  requestNote: string;
  xpTotal: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfileDoc | null;
  authLoading: boolean;
  authError: string | null;
  isAdmin: boolean;
  isApproved: boolean;
  isPending: boolean;
  isRevoked: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  submitAccessInquiry: (params: {
    displayName: string;
    whatsappContact: string;
    requestNote: string;
  }) => Promise<void>;
  syncUserXp: (nextXp: number) => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileDoc | null>(null);
  const [isAdminDoc, setIsAdminDoc] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const isBootstrapAdmin = Boolean(
    user?.email &&
      user.emailVerified &&
      user.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL
  );
  const isAdmin = isBootstrapAdmin || isAdminDoc;
  const isApproved = Boolean(
    user && (isAdmin || profile?.status === 'approved')
  );
  const isPending = Boolean(
    user && !isAdmin && (!profile || profile.status === 'pending')
  );
  const isRevoked = Boolean(user && !isAdmin && profile?.status === 'revoked');

  useEffect(() => {
    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      setUser(firebaseUser);
      setAuthError(null);

      if (!firebaseUser) {
        setProfile(null);
        setIsAdminDoc(false);
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);
      const userPath = `users/${firebaseUser.uid}`;
      const adminPath = `admins/${firebaseUser.uid}`;

      try {
        const isBootstrap = Boolean(
          firebaseUser.email &&
            firebaseUser.emailVerified &&
            firebaseUser.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL
        );

        let hasAdminRecord = false;
        if (!isBootstrap) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
            hasAdminRecord = adminSnap.exists();
          } catch (adminErr) {
            handleFirestoreError(adminErr, OperationType.GET, adminPath);
          }
        }
        setIsAdminDoc(hasAdminRecord);
        const userIsAdmin = isBootstrap || hasAdminRecord;

        // Check if the user's email was pre-approved by Admin after WhatsApp contact
        let isPreapproved = false;
        const normalizedEmail = (firebaseUser.email || '').trim().toLowerCase();
        if (normalizedEmail && firebaseUser.emailVerified && !userIsAdmin) {
          const emailKey = normalizeEmailKey(normalizedEmail);
          const preapprovalPath = `preapprovals/${emailKey}`;
          try {
            const preSnap = await getDoc(doc(db, 'preapprovals', emailKey));
            isPreapproved = preSnap.exists();
          } catch (preErr) {
            handleFirestoreError(preErr, OperationType.GET, preapprovalPath);
          }
        }

        // Ensure /users/{uid} exists or auto-activate if pre-approved
        const userRef = doc(db, 'users', firebaseUser.uid);
        let existingSnap;
        try {
          existingSnap = await getDoc(userRef);
        } catch (getErr) {
          handleFirestoreError(getErr, OperationType.GET, userPath);
        }

        if (!existingSnap.exists()) {
          if (firebaseUser.emailVerified && normalizedEmail) {
            const safeName = (
              firebaseUser.displayName ||
              normalizedEmail.split('@')[0] ||
              'LearnLink Learner'
            )
              .trim()
              .slice(0, SCHEMA_LIMITS.DISPLAY_NAME_MAX);
            const initialStatus: MemberStatus =
              userIsAdmin || isPreapproved ? 'approved' : 'pending';
            try {
              await setDoc(userRef, {
                uid: firebaseUser.uid,
                email: normalizedEmail.slice(0, SCHEMA_LIMITS.EMAIL_MAX),
                displayName: safeName || 'LearnLink Learner',
                status: initialStatus,
                whatsappContact: '',
                requestNote: '',
                xpTotal: 0,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            } catch (createErr) {
              handleFirestoreError(createErr, OperationType.CREATE, userPath);
            }
          }
        } else {
          const existingData = existingSnap.data() as UserProfileDoc;
          if (
            existingData.status === 'pending' &&
            (userIsAdmin || isPreapproved)
          ) {
            try {
              await updateDoc(userRef, {
                status: 'approved',
                updatedAt: serverTimestamp(),
              });
            } catch (updErr) {
              handleFirestoreError(updErr, OperationType.UPDATE, userPath);
            }
          }
        }

        // Subscribe to real-time profile updates (so admin approval unlocks instantly!)
        unsubscribeProfile = onSnapshot(
          userRef,
          (snap) => {
            if (snap.exists()) {
              setProfile(snap.data() as UserProfileDoc);
            } else {
              setProfile(null);
            }
            setAuthLoading(false);
          },
          (snapErr) => {
            setAuthLoading(false);
            handleFirestoreError(snapErr, OperationType.GET, userPath);
          }
        );
      } catch (err) {
        setAuthLoading(false);
        setAuthError(
          err instanceof Error
            ? err.message
            : 'Unable to verify member access right now.'
        );
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        setAuthError('Sign-in popup was closed. Click again whenever you are ready.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError(
          'Your browser blocked the Google sign-in popup. Please allow popups for this page and try again.'
        );
      } else {
        setAuthError(
          err instanceof Error
            ? err.message
            : 'Google sign-in failed. Please try again.'
        );
      }
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const submitAccessInquiry = useCallback(
    async ({
      displayName,
      whatsappContact,
      requestNote,
    }: {
      displayName: string;
      whatsappContact: string;
      requestNote: string;
    }) => {
      if (!user) return;
      const userPath = `users/${user.uid}`;
      const safeDisplayName = (
        displayName.trim() ||
        profile?.displayName ||
        user.displayName ||
        'LearnLink Learner'
      ).slice(0, SCHEMA_LIMITS.DISPLAY_NAME_MAX);
      const safeWhatsapp = whatsappContact
        .trim()
        .slice(0, SCHEMA_LIMITS.WHATSAPP_MAX);
      const safeNote = requestNote
        .trim()
        .slice(0, SCHEMA_LIMITS.REQUEST_NOTE_MAX);

      try {
        await updateDoc(doc(db, 'users', user.uid), {
          displayName: safeDisplayName,
          whatsappContact: safeWhatsapp,
          requestNote: safeNote,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, userPath);
      }
    },
    [user, profile]
  );

  const syncUserXp = useCallback(
    async (nextXp: number) => {
      if (!user || !isApproved || !profile || profile.status !== 'approved') {
        return;
      }
      const boundedXp = Math.max(
        0,
        Math.min(SCHEMA_LIMITS.XP_MAX, Math.round(nextXp))
      );
      if (boundedXp === profile.xpTotal) return;
      const userPath = `users/${user.uid}`;
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          xpTotal: boundedXp,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, userPath);
      }
    },
    [user, isApproved, profile]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authLoading,
        authError,
        isAdmin,
        isApproved,
        isPending,
        isRevoked,
        signInWithGoogle,
        signOutUser,
        submitAccessInquiry,
        syncUserXp,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
