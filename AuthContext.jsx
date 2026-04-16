import { createContext, useContext, useEffect, useState } from 'react';
import api, { AUTH_STORAGE_KEY } from '../services/api';
import { useToast } from './ToastContext';

const AuthContext = createContext(null);

function readStoredSession() {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession);
  const [authReady, setAuthReady] = useState(false);
  const { notify } = useToast();

  useEffect(() => {
    if (session) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [session]);

  useEffect(() => {
    async function bootstrap() {
      if (!session?.token) {
        setAuthReady(true);
        return;
      }

      try {
        const { data } = await api.get('/profile/me');
        const nextUser = data.user ?? data.profile ?? null;
        setSession((current) => ({
          ...current,
          user: nextUser,
          profile: data.profile ?? nextUser,
        }));
      } catch {
        setSession(null);
      } finally {
        setAuthReady(true);
      }
    }

    bootstrap();
  }, []);

  async function login(credentials) {
    try {
      const { data } = await api.post('/auth/login', credentials);
      const nextUser = data.user ?? data.profile ?? null;
      setSession({
        token: data.token,
        user: nextUser,
        profile: data.profile ?? nextUser,
      });
      notify({
        type: 'success',
        title: 'Welcome back',
        message: 'Your SmartBudgetSystem dashboard is ready.',
      });
      return { ok: true };
    } catch (error) {
      notify({
        type: 'error',
        title: 'Login failed',
        message: error.response?.data?.message || 'Please check your email and password.',
      });
      return { ok: false };
    }
  }

  async function register(payload) {
    try {
      const { data } = await api.post('/auth/register', payload);
      const nextUser = data.user ?? data.profile ?? null;
      setSession({
        token: data.token,
        user: nextUser,
        profile: data.profile ?? nextUser,
      });
      notify({
        type: 'success',
        title: 'Account created',
        message: 'Your account has been registered successfully.',
      });
      return { ok: true };
    } catch (error) {
      notify({
        type: 'error',
        title: 'Registration failed',
        message: error.response?.data?.message || 'Unable to create the account.',
      });
      return { ok: false };
    }
  }

  async function forgotPassword(email) {
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      notify({
        type: 'info',
        title: 'Reset flow started',
        message: data.message,
      });
      return { ok: true };
    } catch (error) {
      notify({
        type: 'error',
        title: 'Unable to process request',
        message: error.response?.data?.message || 'Please try again.',
      });
      return { ok: false };
    }
  }

  async function refreshProfile() {
    const { data } = await api.get('/profile/me');
    const nextUser = data.user ?? data.profile ?? null;
    setSession((current) =>
      current
        ? {
            ...current,
            user: nextUser,
            profile: data.profile ?? nextUser,
          }
        : current,
    );
    return data;
  }

  async function updateProfile(payload) {
    try {
      const { data } = await api.patch('/profile/me', payload);
      const nextUser = data.user ?? data.profile ?? null;
      setSession((current) =>
        current
          ? {
              ...current,
              user: nextUser,
              profile: data.profile ?? nextUser,
            }
          : current,
      );
      notify({
        type: 'success',
        title: 'Profile updated',
        message: 'Account details and preferences have been saved.',
      });
      return { ok: true };
    } catch (error) {
      notify({
        type: 'error',
        title: 'Update failed',
        message: error.response?.data?.message || 'Unable to save profile changes.',
      });
      return { ok: false };
    }
  }

  async function changePassword(payload) {
    try {
      const { data } = await api.patch('/profile/change-password', payload);
      notify({
        type: 'success',
        title: 'Password changed',
        message: data.message,
      });
      return { ok: true };
    } catch (error) {
      notify({
        type: 'error',
        title: 'Password update failed',
        message: error.response?.data?.message || 'Unable to change password.',
      });
      return { ok: false };
    }
  }

  function logout() {
    setSession(null);
    notify({
      type: 'info',
      title: 'Signed out',
      message: 'You have been logged out of SmartBudgetSystem.',
    });
  }

  const value = {
    authReady,
    isAuthenticated: Boolean(session?.token),
    token: session?.token ?? null,
    user: session?.user ?? null,
    profile: session?.profile ?? null,
    login,
    register,
    logout,
    forgotPassword,
    refreshProfile,
    updateProfile,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
}
