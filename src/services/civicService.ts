import {
  ALTERNATE_ACCOUNTS,
  INITIAL_COMPLAINTS,
  INITIAL_FEEDBACK,
  INITIAL_NOTIFICATIONS,
  INITIAL_USER,
} from '../data/mockData';
import { Complaint, FeedbackEntry, NotificationItem, UserProfile } from '../types/civic';

/**
 * Frontend service abstraction layer.
 * Replace these localStorage-backed mock implementations with Firebase Auth,
 * Firestore, Firebase Storage, and backend AI services during backend integration
 * without rewriting UI components.
 */

const STORAGE_KEYS = {
  AUTH_SESSION: 'civic_eye_auth_session_v1',
  USER_PROFILE: 'civic_eye_user_profile_v1',
  COMPLAINTS: 'civic_eye_complaints_v1',
  FEEDBACK: 'civic_eye_feedback_v1',
  NOTIFICATIONS: 'civic_eye_notifications_v1',
};

const DEMO_RESET_EPOCH_KEY = 'civic_eye_demo_reset_epoch';
const CURRENT_DEMO_RESET_EPOCH = 'fresh_demo_user_mohammed_2026_12_22_2';

function cloneValue<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return cloneValue(fallback);
    return JSON.parse(raw) as T;
  } catch {
    return cloneValue(fallback);
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

function clearCivicStorage(storage: Storage): void {
  const keysToRemove: string[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key && key.startsWith('civic_eye_')) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach((key) => storage.removeItem(key));
}

function applyFreshDemoReset(): void {
  try {
    clearCivicStorage(localStorage);
  } catch {
    // Ignore storage access errors
  }
  try {
    clearCivicStorage(sessionStorage);
  } catch {
    // Ignore sessionStorage access errors
  }

  safeWrite(STORAGE_KEYS.AUTH_SESSION, false);
  safeWrite(STORAGE_KEYS.USER_PROFILE, INITIAL_USER);
  safeWrite(STORAGE_KEYS.COMPLAINTS, INITIAL_COMPLAINTS);
  safeWrite(STORAGE_KEYS.FEEDBACK, INITIAL_FEEDBACK);
  safeWrite(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  safeWrite(DEMO_RESET_EPOCH_KEY, CURRENT_DEMO_RESET_EPOCH);
}

function ensureFreshDemoState(): void {
  try {
    const appliedEpoch = safeRead<string>(DEMO_RESET_EPOCH_KEY, '');
    if (appliedEpoch !== CURRENT_DEMO_RESET_EPOCH) {
      applyFreshDemoReset();
    }
  } catch {
    // Ignore storage access errors
  }
}

// Run one-time reset when upgrading browsers carrying older demo state
ensureFreshDemoState();

export const civicService = {
  resetDemoData(): void {
    applyFreshDemoReset();
  },

  loadSession(): { isAuthenticated: boolean; user: UserProfile } {
    const isAuthenticated = safeRead<boolean>(STORAGE_KEYS.AUTH_SESSION, false);
    const rawUser = safeRead<UserProfile>(STORAGE_KEYS.USER_PROFILE, INITIAL_USER);
    const user: UserProfile = {
      ...INITIAL_USER,
      ...rawUser,
      username: rawUser.username || INITIAL_USER.username,
      avatarUrl: rawUser.avatarUrl || INITIAL_USER.avatarUrl,
    };
    return { isAuthenticated, user };
  },

  saveSession(isAuthenticated: boolean, user: UserProfile): void {
    safeWrite(STORAGE_KEYS.AUTH_SESSION, isAuthenticated);
    safeWrite(STORAGE_KEYS.USER_PROFILE, user);
  },

  clearSession(): void {
    safeWrite(STORAGE_KEYS.AUTH_SESSION, false);
  },

  getAvailableDemoAccounts(): UserProfile[] {
    return cloneValue(ALTERNATE_ACCOUNTS);
  },

  loadComplaints(): Complaint[] {
    return safeRead<Complaint[]>(STORAGE_KEYS.COMPLAINTS, INITIAL_COMPLAINTS);
  },

  saveComplaints(complaints: Complaint[]): void {
    safeWrite(STORAGE_KEYS.COMPLAINTS, complaints);
  },

  loadFeedback(): FeedbackEntry[] {
    return safeRead<FeedbackEntry[]>(STORAGE_KEYS.FEEDBACK, INITIAL_FEEDBACK);
  },

  saveFeedback(feedback: FeedbackEntry[]): void {
    safeWrite(STORAGE_KEYS.FEEDBACK, feedback);
  },

  loadNotifications(): NotificationItem[] {
    return safeRead<NotificationItem[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  },

  saveNotifications(notifications: NotificationItem[]): void {
    safeWrite(STORAGE_KEYS.NOTIFICATIONS, notifications);
  },
};
