import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  ChevronDown,
  LogOut,
  MapPin,
  Search,
  User,
  Users,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../assets/media';
import { useCivic } from '../context/CivicContext';
import { VIZAG_LOCATIONS } from '../data/mockData';
import { CivicLogo } from './CivicLogo';

interface NavbarProps {
  showSearchAndLocation?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ showSearchAndLocation = true }) => {
  const navigate = useNavigate();
  const {
    user,
    availableAccounts,
    selectedCity,
    setSelectedCity,
    globalSearch,
    setGlobalSearch,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    switchAccount,
    logout,
    complaints,
  } = useCivic();

  const [locOpen, setLocOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [switchOpen, setSwitchOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [bellShaking, setBellShaking] = useState(false);

  const navRef = useRef<HTMLElement>(null);
  const prevUnreadRef = useRef<number>(unreadCount);

  useEffect(() => {
    if (unreadCount > prevUnreadRef.current) {
      setBellShaking(true);
      const timer = window.setTimeout(() => setBellShaking(false), 700);
      prevUnreadRef.current = unreadCount;
      return () => window.clearTimeout(timer);
    }
    prevUnreadRef.current = unreadCount;
  }, [unreadCount]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setLocOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
        setSwitchOpen(false);
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const searchResults =
    globalSearch.trim().length > 1
      ? complaints
          .filter((c) => {
            const q = globalSearch.toLowerCase();
            return (
              c.id.toLowerCase().includes(q) ||
              c.title.toLowerCase().includes(q) ||
              c.area.toLowerCase().includes(q) ||
              c.category.toLowerCase().includes(q)
            );
          })
          .slice(0, 4)
      : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (globalSearch.trim()) {
      setSearchFocused(false);
      navigate('/heatmap?tab=complaints');
    }
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#e2ebf5]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <Link
          to="/dashboard"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1663e6] rounded-lg py-1"
          aria-label="Go to CIVIC EYE Dashboard"
        >
          <CivicLogo />
        </Link>

        {/* Center: Search & Location Selector (matches References 1, 5, 6, 7, 9) */}
        {showSearchAndLocation && (
          <div className="hidden lg:flex items-center gap-3 flex-1 max-w-2xl justify-center">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-[380px]">
              <Search className="w-4 h-4 text-[#7b90aa] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                placeholder="Search for areas, issues or complaint ID..."
                className="w-full h-10 pl-10 pr-4 rounded-full bg-[#f4f8fd] border border-[#dbe6f4] text-sm text-[#0f2544] placeholder:text-[#7b90aa] focus:outline-none focus:bg-white focus:border-[#1663e6] focus:ring-2 focus:ring-[#1663e6]/15 transition-all"
              />
              {searchFocused && globalSearch.trim().length > 1 && (
                <div className="absolute left-0 right-0 top-12 bg-white border border-[#dce7f5] rounded-xl shadow-[0_14px_34px_-12px_rgba(11,34,68,0.2)] overflow-hidden z-50">
                  {searchResults.length > 0 ? (
                    <ul>
                      {searchResults.map((item) => (
                        <li key={item.id} className="border-b border-[#edf3fa] last:border-b-0">
                          <button
                            type="button"
                            onClick={() => {
                              setSearchFocused(false);
                              navigate(`/track/${item.id}`);
                            }}
                            className="w-full px-4 py-2.5 text-left hover:bg-[#f4f8fd] transition-colors flex items-center justify-between gap-3 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#0b2244] truncate">{item.title}</p>
                              <p className="text-xs text-[#5b6e87] truncate">
                                <span className="font-mono">#{item.id}</span> · {item.area} · {item.category}
                              </p>
                            </div>
                            <span className="text-[11px] font-semibold text-[#1663e6] whitespace-nowrap shrink-0">
                              Track
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="px-4 py-3 text-xs text-[#5b6e87]">
                      No matching complaints for "{globalSearch}".
                    </div>
                  )}
                </div>
              )}
            </form>

            {/* Location dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setLocOpen((o) => !o);
                  setNotifOpen(false);
                  setProfileOpen(false);
                }}
                className="h-10 px-4 rounded-full bg-white border border-[#dbe6f4] hover:border-[#b9cde6] text-sm font-medium text-[#0b2244] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-[#1663e6] shrink-0" />
                <span>{selectedCity}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#5b6e87] shrink-0" />
              </button>

              {locOpen && (
                <div className="absolute right-0 top-12 w-56 bg-white border border-[#dce7f5] rounded-xl shadow-[0_14px_34px_-12px_rgba(11,34,68,0.2)] py-1.5 z-50 max-h-72 overflow-y-auto civic-scroll">
                  {VIZAG_LOCATIONS.map((loc) => (
                    <button
                      key={loc.name}
                      type="button"
                      onClick={() => {
                        setSelectedCity(loc.name);
                        setLocOpen(false);
                      }}
                      className={`w-full px-3.5 py-2 text-left text-sm flex items-center justify-between hover:bg-[#f1f6fc] transition-colors cursor-pointer ${
                        selectedCity === loc.name ? 'text-[#1663e6] font-semibold bg-[#f4f8fd]' : 'text-[#0f2544]'
                      }`}
                    >
                      <span>{loc.name}</span>
                      {selectedCity === loc.name && <Check className="w-4 h-4 text-[#1663e6]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Right: Notifications & Profile Dropdown */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          {/* Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((o) => !o);
                setProfileOpen(false);
                setLocOpen(false);
              }}
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative w-10 h-10 rounded-full hover:bg-[#f1f6fc] flex items-center justify-center text-[#0b2244] transition-colors cursor-pointer"
            >
              <Bell className={`w-5 h-5 ${bellShaking ? 'animate-bell-shake' : ''}`} />
              <AnimatePresence>
                {unreadCount > 0 && (
                  <motion.span
                    key={unreadCount}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 22 }}
                    className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#e11d2e] text-white text-[10px] font-bold flex items-center justify-center tabular-nums leading-none"
                  >
                    {unreadCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 top-12 w-80 sm:w-96 bg-white border border-[#dce7f5] rounded-2xl shadow-[0_18px_42px_-12px_rgba(11,34,68,0.22)] overflow-hidden z-50 origin-top-right"
                >
                  <div className="px-4 py-3 border-b border-[#edf3fa] flex items-center justify-between">
                    <span className="text-sm font-bold text-[#0b2244]">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-semibold text-[#1663e6] hover:underline cursor-pointer transition-opacity"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto civic-scroll divide-y divide-[#edf3fa]">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-sm text-[#5b6e87]">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(item.id);
                            setNotifOpen(false);
                            navigate(item.linkTo);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-[#f4f8fd] transition-all duration-300 cursor-pointer ${
                            !item.read ? 'bg-[#f4f9ff] opacity-100' : 'bg-white opacity-80 hover:opacity-100'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p
                              className={`text-sm transition-colors duration-300 ${
                                !item.read ? 'font-bold text-[#0b2244]' : 'font-medium text-[#4e647e]'
                              }`}
                            >
                              {item.title}
                            </p>
                            <span className="text-[11px] text-[#7b90aa] whitespace-nowrap shrink-0">
                              {item.time}
                            </span>
                          </div>
                          <p className="text-xs text-[#5b6e87] mt-1 leading-relaxed">{item.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Profile Trigger & Account Dropdown (matches Image 7) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((o) => !o);
                setSwitchOpen(false);
                setNotifOpen(false);
                setLocOpen(false);
              }}
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full hover:bg-[#f1f6fc] transition-colors cursor-pointer"
            >
              <img
                src={user.avatarUrl || MEDIA_ASSETS.defaultCitizenAvatar}
                alt={user.name}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = MEDIA_ASSETS.defaultCitizenAvatar;
                }}
                className="w-9 h-9 rounded-full object-cover border border-[#dbe6f4] bg-[#eaf2fb] shrink-0"
              />
              <span className="hidden sm:inline text-sm font-semibold text-[#0b2244] whitespace-nowrap">
                Hello, {user.shortName}!
              </span>
              <ChevronDown className="w-4 h-4 text-[#4b607a] shrink-0" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 top-12 w-60 bg-white border border-[#dce7f5] rounded-2xl shadow-[0_18px_40px_-12px_rgba(11,34,68,0.22)] py-1.5 z-50 origin-top-right"
                >
                  <div className="px-4 py-2.5 border-b border-[#edf3fa] mb-1">
                    <p className="text-sm font-bold text-[#0b2244] truncate">{user.name}</p>
                    <p className="text-xs text-[#5b6e87] truncate">
                      @{user.username} · {user.email}
                    </p>
                  </div>

                  <Link
                    to="/profile"
                    onClick={() => setProfileOpen(false)}
                    className="w-full px-4 py-2.5 text-sm font-medium text-[#0b2244] hover:bg-[#f1f6fc] flex items-center gap-3 transition-colors"
                  >
                    <User className="w-4 h-4 text-[#4b607a]" />
                    <span>My Profile</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setSwitchOpen((o) => !o)}
                    className="w-full px-4 py-2.5 text-sm font-medium text-[#0b2244] hover:bg-[#f1f6fc] flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-3">
                      <Users className="w-4 h-4 text-[#4b607a]" />
                      <span>Switch Account</span>
                    </span>
                    <ChevronDown className={`w-3.5 h-3.5 text-[#5b6e87] transition-transform duration-200 ${switchOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {switchOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.18 }}
                        className="mx-2 my-1 rounded-xl bg-[#f4f8fd] border border-[#e2ebf6] overflow-hidden"
                      >
                        {availableAccounts.map((acc) => (
                          <button
                            key={acc.id}
                            type="button"
                            onClick={() => {
                              switchAccount(acc.id);
                              setProfileOpen(false);
                              setSwitchOpen(false);
                            }}
                            className="w-full px-3 py-2 text-left hover:bg-[#e7f0fb] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#0b2244] truncate">{acc.name}</p>
                              <p className="text-[11px] text-[#5b6e87] truncate">{acc.badge}</p>
                            </div>
                            {acc.id === user.id && <Check className="w-3.5 h-3.5 text-[#1663e6] shrink-0" />}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="my-1 border-t border-[#edf3fa]" />

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                      navigate('/login');
                    }}
                    className="w-full px-4 py-2.5 text-sm font-semibold text-[#d92d3a] hover:bg-[#fef2f2] flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
};
