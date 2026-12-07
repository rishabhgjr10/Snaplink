import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  linkWithPopup,
} from 'firebase/auth';
import { auth, googleProvider, githubProvider } from '../lib/firebase';
import { Logo } from '../components/Logo';
import { getMe } from '../services/api';

export const AuthContext = createContext(null);

// The Firebase SDK keeps the session (in IndexedDB) and refreshes ID tokens itself.
// Nothing auth-related is stored in localStorage, and API calls fetch a fresh token
// per request (see services/api.ts), so no stale or tamperable copy exists.
function profile(firebaseUser) {
  if (!firebaseUser) return null;
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    photoURL: firebaseUser.photoURL,
    displayName: firebaseUser.displayName,
    providers: firebaseUser.providerData.map(provider => provider.providerId),
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // true until Firebase restores the session

  useEffect(() => {
    // Clean up values written by earlier versions of the app.
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch { /* storage unavailable */ }

    return onAuthStateChanged(auth, (firebaseUser) => {
      setUser(profile(firebaseUser));
      setLoading(false);
    });
  }, []);

  const loginWithEmail = useCallback(
    async (email, password) => (await signInWithEmailAndPassword(auth, email, password)).user, []);
  const signupWithEmail = useCallback(
    async (email, password) => (await createUserWithEmailAndPassword(auth, email, password)).user, []);
  const loginWithGoogle = useCallback(async () => (await signInWithPopup(auth, googleProvider)).user, []);
  const loginWithGithub = useCallback(async () => (await signInWithPopup(auth, githubProvider)).user, []);
  const saveDisplayName = useCallback(async displayName => {
    const current = auth.currentUser;
    if (!current) throw new Error('Sign in to update your profile.');
    await updateProfile(current, { displayName: displayName || null });
    if (auth.currentUser?.uid === current.uid) setUser(profile(current));
  }, []);
  const connectProvider = useCallback(async providerId => {
    const current = auth.currentUser;
    if (!current) throw new Error('Sign in to connect an account.');
    const provider = providerId === 'google.com' ? googleProvider : githubProvider;
    const result = await linkWithPopup(current, provider);
    if (auth.currentUser?.uid === current.uid) setUser(profile(result.user));
  }, []);
  const logout = useCallback(() => signOut(auth), []);

  return (
    <AuthContext.Provider value={{
      user, loading, isAuthLoading: loading,
      logout, loginWithEmail, signupWithEmail, loginWithGoogle, loginWithGithub, saveDisplayName, connectProvider,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { return useContext(AuthContext); }

export function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return null; // wait for Firebase to restore the session
  if (!user) return (
    <main className="auth-page grid-surface">
      <div className="gcard auth-card">
        <Link to="/"><Logo size="sm" /></Link>
        <h1>Sign in to see your dashboard</h1>
        <p>Manage your short links, QR codes, and analytics in one place.</p>
        <Link className="btn-p" to="/login" state={{ from: location }}>Sign in</Link>
      </div>
    </main>
  );
  return children;
}

/** Admin access is decided by the backend (/api/v1/me), never by client-side state. */
export function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [admin, setAdmin] = useState(null); // null = checking

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    getMe().then(me => !cancelled && setAdmin(me.admin)).catch(() => !cancelled && setAdmin(false));
    return () => { cancelled = true; };
  }, [user]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (admin === null) return null;
  if (!admin) return <Navigate to="/dashboard" replace />;
  return children;
}
