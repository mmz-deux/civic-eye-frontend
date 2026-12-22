import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  BASE_TOTAL_COMPLAINTS_OFFSET,
  INITIAL_USER,
} from '../data/mockData';
import { civicService } from '../services/civicService';
import {
  Complaint,
  ComplaintCategory,
  FeedbackEntry,
  NotificationItem,
  PriorityLevel,
  ToastMessage,
  UserProfile,
} from '../types/civic';
import {
  formatReadableDate,
  formatTimestampNow,
  generateComplaintId,
  getCategoryDepartment,
} from '../utils/formatters';

interface NewComplaintPayload {
  title: string;
  description: string;
  category: ComplaintCategory;
  area: string;
  location: string;
  imageUrl: string;
  coordinates: { lat: number; lng: number; x: number; y: number };
}

interface CivicContextValue {
  isAuthenticated: boolean;
  user: UserProfile;
  availableAccounts: UserProfile[];
  complaints: Complaint[];
  totalComplaintsCount: number;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  globalSearch: string;
  setGlobalSearch: (query: string) => void;
  notifications: NotificationItem[];
  unreadCount: number;
  feedbackList: FeedbackEntry[];
  toasts: ToastMessage[];
  login: (identifier: string, remember?: boolean) => void;
  loginWithGoogle: () => void;
  register: (name: string, email: string) => void;
  logout: () => void;
  switchAccount: (accountId: string) => void;
  updateProfile: (
    updates: Partial<Pick<UserProfile, 'name' | 'shortName' | 'username' | 'email' | 'phone' | 'ward' | 'avatarUrl'>>,
  ) => void;
  submitComplaint: (payload: NewComplaintPayload) => Complaint;
  addFeedback: (entry: Omit<FeedbackEntry, 'id' | 'date'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  showToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
}

const CivicContext = createContext<CivicContextValue | null>(null);

export const CivicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialSession = useMemo(() => civicService.loadSession(), []);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(initialSession.isAuthenticated);
  const [user, setUser] = useState<UserProfile>(initialSession.user);
  const [complaints, setComplaints] = useState<Complaint[]>(() => civicService.loadComplaints());
  const [feedbackList, setFeedbackList] = useState<FeedbackEntry[]>(() => civicService.loadFeedback());
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    civicService.loadNotifications(),
  );
  const [selectedCity, setSelectedCity] = useState<string>('Visakhapatnam');
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const availableAccounts = useMemo(() => civicService.getAvailableDemoAccounts(), []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    [],
  );

  const login = useCallback(
    (identifier: string) => {
      const normalized = identifier.trim().toLowerCase();
      const matchesDefaultUser =
        normalized === INITIAL_USER.email.toLowerCase() ||
        normalized === INITIAL_USER.username.toLowerCase() ||
        normalized === INITIAL_USER.phone ||
        normalized.includes('mohammed') ||
        normalized.includes('alishaaaa') ||
        !identifier.includes('@');

      const nextUser: UserProfile = matchesDefaultUser
        ? user
        : (() => {
            const displayName = identifier.split('@')[0].replace(/[._]/g, ' ');
            const formatted = displayName
              .split(' ')
              .map((p) => (p ? p[0].toUpperCase() + p.slice(1) : ''))
              .join(' ');
            const first = formatted.split(' ')[0] || user.shortName;
            return {
              ...user,
              name: formatted || user.name,
              shortName: first,
              username: identifier.split('@')[0] || user.username,
              email: identifier.trim(),
            };
          })();

      setUser(nextUser);
      setIsAuthenticated(true);
      civicService.saveSession(true, nextUser);
      showToast(`Welcome back, ${nextUser.shortName}!`, 'Signed in to the CIVIC EYE demo portal.', 'success');
    },
    [showToast, user],
  );

  const loginWithGoogle = useCallback(() => {
    setUser(INITIAL_USER);
    setIsAuthenticated(true);
    civicService.saveSession(true, INITIAL_USER);
    showToast('Signed in with Google (Demo)', `Active account: ${INITIAL_USER.name}`, 'info');
  }, [showToast]);

  const register = useCallback(
    (name: string, email: string) => {
      const trimmedName = name.trim();
      const shortName = trimmedName.split(' ')[0] || trimmedName;
      const derivedUsername = email.trim().split('@')[0] || shortName.toLowerCase();
      const newUser: UserProfile = {
        ...INITIAL_USER,
        id: `usr-${Date.now()}`,
        name: trimmedName,
        shortName,
        username: derivedUsername,
        email: email.trim(),
        badge: 'New Civic Member',
        creditScore: 50,
        rating: 5.0,
        totalRegistered: 0,
        rectifiedCount: 0,
        memberSince: new Date().toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }),
      };
      setUser(newUser);
      setIsAuthenticated(true);
      civicService.saveSession(true, newUser);
      showToast('Account created successfully', `Welcome to CIVIC EYE, ${shortName}!`, 'success');
    },
    [showToast],
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    civicService.clearSession();
    showToast('Signed out', 'You have been logged out of CIVIC EYE.', 'info');
  }, [showToast]);

  const switchAccount = useCallback(
    (accountId: string) => {
      const target = availableAccounts.find((a) => a.id === accountId);
      if (!target) return;
      setUser(target);
      setIsAuthenticated(true);
      civicService.saveSession(true, target);
      showToast(`Switched account`, `Now viewing as ${target.name}`, 'info');
    },
    [availableAccounts, showToast],
  );

  const updateProfile = useCallback(
    (
      updates: Partial<
        Pick<UserProfile, 'name' | 'shortName' | 'username' | 'email' | 'phone' | 'ward' | 'avatarUrl'>
      >,
    ) => {
      const previousName = user.name;
      const nextName = updates.name ?? user.name;
      const nextShort = updates.shortName ?? (nextName.trim().split(' ')[0] || user.shortName);
      const updated: UserProfile = {
        ...user,
        ...updates,
        name: nextName,
        shortName: nextShort,
      };
      setUser(updated);
      civicService.saveSession(isAuthenticated, updated);

      // Keep existing complaints submitted by the current user aligned when their name changes
      if (nextName !== previousName) {
        setComplaints((prev) => {
          const next = prev.map((c) => {
            if (!c.isUserSubmitted && c.submittedBy !== previousName) return c;
            return {
              ...c,
              submittedBy: nextName,
              timeline: c.timeline.map((step) => ({
                ...step,
                description: step.description.replaceAll(previousName, nextName),
              })),
            };
          });
          civicService.saveComplaints(next);
          return next;
        });
      }

      showToast('Profile updated', 'Your profile details and photo have been saved.', 'success');
    },
    [isAuthenticated, showToast, user],
  );

  const submitComplaint = useCallback(
    (payload: NewComplaintPayload): Complaint => {
      const id = generateComplaintId();
      const dept = getCategoryDepartment(payload.category);
      const priority: PriorityLevel =
        payload.category === 'Roads & Potholes' || payload.category === 'Water Supply'
          ? 'High'
          : payload.category === 'Drainage' || payload.category === 'Waste Management'
            ? 'Medium'
            : 'Low';

      const newComplaint: Complaint = {
        id,
        title: payload.title.trim() || `${payload.category} Issue`,
        description: payload.description.trim(),
        category: payload.category,
        priority,
        statusLabel: 'Received',
        stage: 'received',
        area: payload.area,
        location: payload.location,
        ward: 'Assigned Ward',
        submittedBy: user.name,
        submittedByRole: user.badge,
        submittedDate: formatReadableDate(),
        submittedDateISO: new Date().toISOString().split('T')[0],
        department: dept.department,
        officer: dept.officer,
        officerPhone: dept.phone,
        imageUrl: payload.imageUrl,
        reportsCount: 1,
        sinceDate: formatReadableDate(),
        coordinates: payload.coordinates,
        isUserSubmitted: true,
        timeline: [
          {
            stage: 'received',
            title: 'Complaint Received',
            timestamp: formatTimestampNow(),
            description: `Complaint successfully registered by ${user.name}. Photo evidence and location pinned.`,
            completed: true,
            active: false,
          },
          {
            stage: 'notified',
            title: 'Complaint Notified',
            timestamp: 'Routing in progress',
            description: `Will be routed to ${dept.department} for ward assignment.`,
            completed: false,
            active: true,
          },
          {
            stage: 'in_progress',
            title: 'Complaint In Progress',
            timestamp: 'Pending field visit',
            description: 'Field inspection and repair crew dispatch scheduled after verification.',
            completed: false,
            active: false,
          },
          {
            stage: 'resolved',
            title: 'Issue Resolved',
            timestamp: 'Estimated within 5-7 days',
            description: 'Post-repair inspection, photo upload, and citizen verification.',
            completed: false,
            active: false,
          },
        ],
      };

      setComplaints((prev) => {
        const next = [newComplaint, ...prev];
        civicService.saveComplaints(next);
        return next;
      });

      setUser((prev) => {
        const updated = {
          ...prev,
          totalRegistered: prev.totalRegistered + 1,
          creditScore: prev.creditScore + 15,
        };
        civicService.saveSession(true, updated);
        return updated;
      });

      const newNotif: NotificationItem = {
        id: `notif-${Date.now()}`,
        title: `Complaint #${id} submitted`,
        message: `${payload.category} reported at ${payload.area}. +15 demo credits added.`,
        time: 'Just now',
        read: false,
        linkTo: `/track/${id}`,
      };
      setNotifications((prev) => {
        const next = [newNotif, ...prev];
        civicService.saveNotifications(next);
        return next;
      });

      showToast('Complaint submitted!', `Tracking ID #${id} created (+15 credits).`, 'success');
      return newComplaint;
    },
    [showToast, user.badge, user.name],
  );

  const addFeedback = useCallback(
    (entry: Omit<FeedbackEntry, 'id' | 'date'>) => {
      const item: FeedbackEntry = {
        ...entry,
        id: `fb-${Date.now()}`,
        date: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      };
      setFeedbackList((prev) => {
        const next = [item, ...prev];
        civicService.saveFeedback(next);
        return next;
      });
      setUser((prev) => {
        const updated = { ...prev, creditScore: prev.creditScore + 10 };
        civicService.saveSession(isAuthenticated, updated);
        return updated;
      });
      showToast('Feedback submitted', 'Thank you for rating the resolved issue (+10 credits).', 'success');
    },
    [isAuthenticated, showToast],
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      civicService.saveNotifications(next);
      return next;
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      civicService.saveNotifications(next);
      return next;
    });
    showToast('All caught up', 'Marked all notifications as read.', 'info');
  }, [showToast]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const totalComplaintsCount = BASE_TOTAL_COMPLAINTS_OFFSET + complaints.length;

  const value = useMemo<CivicContextValue>(
    () => ({
      isAuthenticated,
      user,
      availableAccounts,
      complaints,
      totalComplaintsCount,
      selectedCity,
      setSelectedCity,
      globalSearch,
      setGlobalSearch,
      notifications,
      unreadCount,
      feedbackList,
      toasts,
      login,
      loginWithGoogle,
      register,
      logout,
      switchAccount,
      updateProfile,
      submitComplaint,
      addFeedback,
      markNotificationRead,
      markAllNotificationsRead,
      showToast,
      dismissToast,
    }),
    [
      addFeedback,
      availableAccounts,
      complaints,
      dismissToast,
      feedbackList,
      globalSearch,
      isAuthenticated,
      login,
      loginWithGoogle,
      logout,
      markAllNotificationsRead,
      markNotificationRead,
      notifications,
      register,
      selectedCity,
      showToast,
      submitComplaint,
      switchAccount,
      toasts,
      totalComplaintsCount,
      unreadCount,
      updateProfile,
      user,
    ],
  );

  return <CivicContext.Provider value={value}>{children}</CivicContext.Provider>;
};

export function useCivic(): CivicContextValue {
  const ctx = useContext(CivicContext);
  if (!ctx) throw new Error('useCivic must be used within CivicProvider');
  return ctx;
}
