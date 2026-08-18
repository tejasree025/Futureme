import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { User, ConfirmationResult } from 'firebase/auth';
import {
  onAuthStateChanged,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  signOut,
  deleteUser,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from './firebase';

// ============================================
// TYPES
// ============================================

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isFirebaseReady: boolean;
  sendOtp: (phoneNumber: string) => Promise<void>;
  verifyOtp: (otp: string) => Promise<User>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  otpSent: boolean;
  phoneDisplay: string;
  authError: string | null;
  clearError: () => void;
}

// ============================================
// CONTEXT
// ============================================

const AuthContext = createContext<AuthContextValue | null>(null);

// ============================================
// PROVIDER
// ============================================

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [phoneDisplay, setPhoneDisplay] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Auth state listener
  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const clearError = useCallback(() => setAuthError(null), []);

  // ============================================
  // SEND OTP
  // ============================================
  const sendOtp = useCallback(async (phoneNumber: string) => {
    if (!auth) throw new Error('Firebase Auth not configured');
    setAuthError(null);

    try {
      // Clean up existing reCAPTCHA
      const existingContainer = document.getElementById('recaptcha-container');
      if (existingContainer) existingContainer.innerHTML = '';

      const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
        callback: () => {},
      });

      const result = await signInWithPhoneNumber(auth, phoneNumber, verifier);
      setConfirmationResult(result);
      setPhoneDisplay(phoneNumber);
      setOtpSent(true);
    } catch (err: any) {
      const msg = friendlyAuthError(err.code);
      setAuthError(msg);
      throw new Error(msg);
    }
  }, []);

  // ============================================
  // VERIFY OTP
  // ============================================
  const verifyOtp = useCallback(async (otp: string): Promise<User> => {
    if (!confirmationResult) throw new Error('No OTP sent yet');
    setAuthError(null);

    try {
      const result = await confirmationResult.confirm(otp);
      setUser(result.user);
      return result.user;
    } catch (err: any) {
      const msg = friendlyAuthError(err.code);
      setAuthError(msg);
      throw new Error(msg);
    }
  }, [confirmationResult]);

  // ============================================
  // LOGOUT
  // ============================================
  const logout = useCallback(async () => {
    if (!auth) return;
    await signOut(auth);
    setUser(null);
    setOtpSent(false);
    setConfirmationResult(null);
  }, []);

  // ============================================
  // DELETE ACCOUNT
  // ============================================
  const deleteAccount = useCallback(async () => {
    if (!auth?.currentUser) return;
    await deleteUser(auth.currentUser);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isFirebaseReady: isFirebaseConfigured,
      sendOtp,
      verifyOtp,
      logout,
      deleteAccount,
      otpSent,
      phoneDisplay,
      authError,
      clearError,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

// ============================================
// HOOK
// ============================================

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

// ============================================
// FRIENDLY ERROR MESSAGES
// ============================================
function friendlyAuthError(code: string): string {
  switch (code) {
    case 'auth/invalid-phone-number':
      return 'Enter a valid phone number with country code.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please try again later.';
    case 'auth/invalid-verification-code':
      return 'That code doesn\'t look right. Try again.';
    case 'auth/code-expired':
      return 'The code has expired. Please request a new one.';
    case 'auth/quota-exceeded':
      return 'SMS quota exceeded. Please try again later.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.';
    case 'auth/captcha-check-failed':
      return 'Verification failed. Please refresh and try again.';
    default:
      return 'Something went wrong. Please try again.';
  }
}
