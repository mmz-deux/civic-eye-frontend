import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ChevronRight,
  Coins,
  FileWarning,
  MessageSquare,
  Pencil,
  RotateCcw,
  Star,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { MEDIA_ASSETS } from '../assets/media';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { Navbar } from '../components/Navbar';
import { useCivic } from '../context/CivicContext';

/**
 * Downscale uploaded profile pictures client-side so previews render crisply
 * and persist reliably in localStorage before Firebase Storage is integrated.
 */
function resizeImageToDataUrl(file: File, maxSize = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        // Center-crop to square
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const ProfilePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { user, complaints, feedbackList, updateProfile, addFeedback } = useCivic();

  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [editOpen, setEditOpen] = useState(searchParams.get('edit') === 'true');
  const [editName, setEditName] = useState(user.name);
  const [editUsername, setEditUsername] = useState(user.username);
  const [editEmail, setEditEmail] = useState(user.email);
  const [editPhone, setEditPhone] = useState(user.phone);
  const [editWard, setEditWard] = useState(user.ward);
  const [stagedAvatar, setStagedAvatar] = useState(user.avatarUrl || MEDIA_ASSETS.defaultCitizenAvatar);
  const [avatarDirty, setAvatarDirty] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [processingAvatar, setProcessingAvatar] = useState(false);

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const resolvedComplaints = complaints.filter((c) => c.stage === 'resolved');
  const [selectedComplaintId, setSelectedComplaintId] = useState(
    resolvedComplaints[0]?.id || complaints[0]?.id || '',
  );
  const [fbRating, setFbRating] = useState(5);
  const [fbComment, setFbComment] = useState('');

  useEffect(() => {
    setEditName(user.name);
    setEditUsername(user.username);
    setEditEmail(user.email);
    setEditPhone(user.phone);
    setEditWard(user.ward);
    setStagedAvatar(user.avatarUrl || MEDIA_ASSETS.defaultCitizenAvatar);
    setAvatarDirty(false);
    setAvatarError(null);
  }, [user]);

  const openEditModal = () => {
    setEditName(user.name);
    setEditUsername(user.username);
    setEditEmail(user.email);
    setEditPhone(user.phone);
    setEditWard(user.ward);
    setStagedAvatar(user.avatarUrl || MEDIA_ASSETS.defaultCitizenAvatar);
    setAvatarDirty(false);
    setAvatarError(null);
    setEditOpen(true);
  };

  const closeEditModal = () => {
    setStagedAvatar(user.avatarUrl || MEDIA_ASSETS.defaultCitizenAvatar);
    setAvatarDirty(false);
    setAvatarError(null);
    setEditOpen(false);
  };

  const handleAvatarSelected = async (file: File | undefined) => {
    if (!file) return;
    setAvatarError(null);
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please choose a JPG, PNG, or WEBP image file.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('Image must be smaller than 5MB.');
      return;
    }
    setProcessingAvatar(true);
    try {
      const dataUrl = await resizeImageToDataUrl(file, 256);
      setStagedAvatar(dataUrl);
      setAvatarDirty(true);
    } catch {
      setAvatarError('Could not process that image. Please try another photo.');
    } finally {
      setProcessingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    }
  };

  const handleResetAvatar = () => {
    setStagedAvatar(MEDIA_ASSETS.defaultCitizenAvatar);
    setAvatarDirty(true);
    setAvatarError(null);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editEmail.trim()) return;
    updateProfile({
      name: editName.trim(),
      username: editUsername.trim().replace(/^@/, '') || user.username,
      email: editEmail.trim(),
      phone: editPhone.trim(),
      ward: editWard.trim(),
      avatarUrl: stagedAvatar || MEDIA_ASSETS.defaultCitizenAvatar,
    });
    setAvatarDirty(false);
    setEditOpen(false);
  };

  const handleSaveFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fbComment.trim()) return;
    const comp = complaints.find((c) => c.id === selectedComplaintId);
    addFeedback({
      complaintId: comp?.id || 'CIV-2026-8295',
      complaintTitle: comp?.title || 'Rectified Civic Issue',
      rating: fbRating,
      comment: fbComment.trim(),
    });
    setFbComment('');
    setFbRating(5);
    setFeedbackOpen(false);
  };

  const myComplaints = complaints.filter((c) => c.isUserSubmitted || c.submittedBy === user.name);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar showSearchAndLocation={true} />

      <main className="max-w-[1140px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Back + Breadcrumb row matching Images 7 & 9 */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="h-9 px-4 rounded-full bg-white border border-[#dce7f5] hover:bg-[#f4f8fd] text-[#0b2244] text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Dashboard</span>
            </Link>

            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-sm">
              <Link to="/dashboard" className="text-[#5b6e87] hover:text-[#0b2244]">
                Dashboard
              </Link>
              <ChevronRight className="w-4 h-4 text-[#8ea2bb]" />
              <span className="font-semibold text-[#0b2244]">My Profile</span>
            </nav>
          </div>

          <button
            type="button"
            onClick={openEditModal}
            className="h-9 px-4 rounded-full bg-[#0b2244] hover:bg-[#133361] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit Profile</span>
          </button>
        </div>

        {/* Central Profile Card matching Images 7 & 9 */}
        <section className="civic-card rounded-[24px] p-6 sm:p-10">
          {/* Avatar + Name + Badge */}
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full border-4 border-[#dceafa] bg-[#eaf2fb] overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={user.avatarUrl || 'default-avatar'}
                    src={user.avatarUrl || MEDIA_ASSETS.defaultCitizenAvatar}
                    alt={user.name}
                    referrerPolicy="no-referrer"
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = MEDIA_ASSETS.defaultCitizenAvatar;
                    }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>
              </div>
              <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={openEditModal}
                aria-label="Edit profile picture and details"
                className="absolute bottom-1 right-1 w-10 h-10 rounded-full bg-[#1663e6] hover:bg-[#1050c2] text-white border-4 border-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
              </motion.button>
            </div>

            <h1 className="text-[28px] sm:text-[32px] font-extrabold text-[#0b2244] tracking-tight mt-4">
              {user.name}
            </h1>

            <p className="text-sm font-medium text-[#4e647e] mt-1">
              @{user.username} · {user.email}
            </p>

            <span className="mt-2.5 inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-[#fef3c7] text-[#92400e] text-sm font-semibold">
              <Star className="w-4 h-4 fill-[#f59e0b] text-[#f59e0b]" />
              {user.badge}
            </span>

            <p className="text-sm text-[#5b6e87] mt-2.5">
              Civic Contributor since {user.memberSince} · {user.city}
            </p>
          </div>

          {/* 3 Summary Stat Cards matching Images 7 & 9 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 mt-8">
            <div className="civic-hover-lift rounded-2xl border border-[#dce7f5] bg-white p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-[#fef3c7] flex items-center justify-center text-[#d97706] shrink-0">
                <Coins className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#0b2244]">My Credit Score</p>
                <p className="text-3xl font-extrabold text-[#0b2244] mt-1 leading-none tabular-nums">
                  <AnimatedCounter value={user.creditScore} />
                </p>
                <p className="text-xs text-[#5b6e87] mt-1">Credits earned</p>
              </div>
            </div>

            <div className="civic-hover-lift rounded-2xl border border-[#dce7f5] bg-white p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#e8f1fd] flex items-center justify-center text-[#1663e6] shrink-0">
                <FileWarning className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#0b2244]">Total Complaints Registered</p>
                <p className="text-3xl font-extrabold text-[#0b2244] mt-1 leading-none tabular-nums">
                  <AnimatedCounter value={user.totalRegistered} durationMs={650} />
                </p>
                <p className="text-xs text-[#5b6e87] mt-1">Submitted reports</p>
              </div>
            </div>

            <div className="civic-hover-lift rounded-2xl border border-[#dce7f5] bg-white p-5 flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-[#dcfce7] flex items-center justify-center text-[#16a34a] shrink-0">
                <Check className="w-6 h-6 stroke-[3]" />
              </div>
              <div>
                <p className="text-sm font-bold text-[#0b2244]">Rectified Complaints</p>
                <p className="text-3xl font-extrabold text-[#0b2244] mt-1 leading-none tabular-nums">
                  <AnimatedCounter value={user.rectifiedCount} durationMs={650} />
                </p>
                <p className="text-xs text-[#5b6e87] mt-1">Successfully resolved</p>
              </div>
            </div>
          </div>

          {/* Feedback Banner matching Images 7 & 9 */}
          <div className="civic-hover-lift mt-6 rounded-2xl bg-[#f0f6fd] border border-[#dce7f5] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#1663e6] text-white flex items-center justify-center shrink-0">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0b2244]">
                  User Feedback for Rectified Problems
                </h2>
                <p className="text-sm text-[#4e647e]">
                  Help us improve by rating resolved issues
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setFeedbackOpen(true)}
              className="h-11 px-6 rounded-full bg-[#0b2244] hover:bg-[#133361] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Feedback</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Submitted Complaints & Feedback History */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <section className="lg:col-span-7 civic-card rounded-2xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#e8f0fa]">
              <h2 className="text-base font-bold text-[#0b2244]">My Submitted Reports</h2>
              <Link to="/report" className="text-xs font-semibold text-[#1663e6] hover:underline">
                + Report New
              </Link>
            </div>
            <div className="divide-y divide-[#edf3fa] mt-1">
              {myComplaints.length === 0 ? (
                <p className="py-6 text-sm text-[#5b6e87]">No complaints submitted yet.</p>
              ) : (
                myComplaints.map((c) => (
                  <Link
                    key={c.id}
                    to={`/track/${c.id}`}
                    className="py-3.5 flex items-center justify-between gap-4 hover:bg-[#f6f9fe] -mx-2 px-2 rounded-lg transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0b2244] truncate">{c.title}</p>
                      <p className="text-xs text-[#5b6e87] mt-0.5">
                        <span className="font-mono">#{c.id}</span> · {c.area} · {c.statusLabel}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#1663e6] shrink-0">Track →</span>
                  </Link>
                ))
              )}
            </div>
          </section>

          <section className="lg:col-span-5 civic-card rounded-2xl p-6">
            <h2 className="text-base font-bold text-[#0b2244] pb-3 border-b border-[#e8f0fa]">
              Recent Feedback Ratings
            </h2>
            <div className="divide-y divide-[#edf3fa] mt-1">
              {feedbackList.map((fb) => (
                <div key={fb.id} className="py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#1663e6]">
                      #{fb.complaintId}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < fb.rating
                              ? 'fill-[#f59e0b] text-[#f59e0b]'
                              : 'text-[#cbd5e1]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-[#0b2244] mt-1">{fb.complaintTitle}</p>
                  <p className="text-xs text-[#4e647e] mt-1 leading-relaxed">{fb.comment}</p>
                  <p className="text-[11px] text-[#7b90aa] mt-1">{fb.date}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      {/* Edit Profile / User Settings Modal */}
      <AnimatePresence>
      {editOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[70] bg-[#0b2244]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-heading"
        >
          <motion.form
            onSubmit={handleSaveProfile}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white w-full max-w-md rounded-2xl border border-[#dce7f5] shadow-2xl p-6 relative space-y-4 max-h-[92vh] overflow-y-auto civic-scroll"
          >
            <button
              type="button"
              onClick={closeEditModal}
              aria-label="Close edit profile modal"
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-[#f1f6fc] flex items-center justify-center text-[#5b6e87] cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <h3 id="edit-profile-heading" className="text-lg font-bold text-[#0b2244]">
                User Settings
              </h3>
              <p className="text-xs text-[#5b6e87] mt-0.5">
                Update your profile photo and account information
              </p>
            </div>

            {/* Profile Picture Editor */}
            <div className="rounded-xl bg-[#f4f8fd] border border-[#dce7f5] p-4 flex items-center gap-4 transition-colors hover:border-[#bfd6f3]">
              <div className="relative shrink-0 w-20 h-20 rounded-full border-2 border-[#c7dcf5] bg-white overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={stagedAvatar || 'staged-default'}
                    src={stagedAvatar || MEDIA_ASSETS.defaultCitizenAvatar}
                    alt="Profile picture preview"
                    referrerPolicy="no-referrer"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = MEDIA_ASSETS.defaultCitizenAvatar;
                    }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div>
                  <p className="text-xs font-bold text-[#0b2244]">Profile Picture</p>
                  <p className="text-[11px] text-[#5b6e87]">
                    {avatarDirty
                      ? 'Preview ready — click Save Changes to apply.'
                      : 'JPG, PNG, or WEBP up to 5MB'}
                  </p>
                </div>

                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleAvatarSelected(e.target.files?.[0])}
                />

                <div className="flex flex-wrap items-center gap-2">
                  <motion.button
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    type="button"
                    disabled={processingAvatar}
                    onClick={() => avatarInputRef.current?.click()}
                    className="h-8 px-3 rounded-lg bg-[#1663e6] hover:bg-[#1050c2] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{processingAvatar ? 'Loading...' : 'Edit Profile Picture'}</span>
                  </motion.button>

                  {stagedAvatar !== MEDIA_ASSETS.defaultCitizenAvatar && (
                    <motion.button
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      type="button"
                      onClick={handleResetAvatar}
                      className="h-8 px-2.5 rounded-lg bg-white border border-[#cbd9ea] hover:bg-[#eef4fc] text-xs font-semibold text-[#3d526c] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Default</span>
                    </motion.button>
                  )}
                </div>

                <AnimatePresence>
                  {avatarError && (
                    <motion.p
                      initial={{ opacity: 0, y: -2 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      role="alert"
                      className="text-[11px] font-medium text-[#dc2626]"
                    >
                      {avatarError}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div>
              <label htmlFor="edit-fullname" className="block text-xs font-semibold text-[#0b2244] mb-1">
                Full Name
              </label>
              <input
                id="edit-fullname"
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-[#cbd9ea] text-sm text-[#0b2244] focus:outline-none focus:border-[#1663e6] focus:ring-2 focus:ring-[#1663e6]/15 transition-all"
              />
            </div>

            <div>
              <label htmlFor="edit-username" className="block text-xs font-semibold text-[#0b2244] mb-1">
                Username
              </label>
              <div className="relative">
                <span className="text-sm text-[#5b6e87] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                  @
                </span>
                <input
                  id="edit-username"
                  type="text"
                  required
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value.replace(/^@/, ''))}
                  className="w-full h-10 pl-8 pr-3.5 rounded-xl border border-[#cbd9ea] text-sm text-[#0b2244] focus:outline-none focus:border-[#1663e6] focus:ring-2 focus:ring-[#1663e6]/15 transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="edit-email" className="block text-xs font-semibold text-[#0b2244] mb-1">
                Email Address
              </label>
              <input
                id="edit-email"
                type="email"
                required
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-[#cbd9ea] text-sm text-[#0b2244] focus:outline-none focus:border-[#1663e6] focus:ring-2 focus:ring-[#1663e6]/15 transition-all"
              />
            </div>

            <div>
              <label htmlFor="edit-phone" className="block text-xs font-semibold text-[#0b2244] mb-1">
                Mobile Number
              </label>
              <input
                id="edit-phone"
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-[#cbd9ea] text-sm text-[#0b2244] focus:outline-none focus:border-[#1663e6] focus:ring-2 focus:ring-[#1663e6]/15 transition-all"
              />
            </div>

            <div>
              <label htmlFor="edit-ward" className="block text-xs font-semibold text-[#0b2244] mb-1">
                Home Ward
              </label>
              <input
                id="edit-ward"
                type="text"
                value={editWard}
                onChange={(e) => setEditWard(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-[#cbd9ea] text-sm text-[#0b2244] focus:outline-none focus:border-[#1663e6] focus:ring-2 focus:ring-[#1663e6]/15 transition-all"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={closeEditModal}
                className="px-4 h-10 rounded-xl bg-[#edf3fa] hover:bg-[#dfe9f6] text-sm font-semibold text-[#0b2244] cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={processingAvatar}
                className="px-5 h-10 rounded-xl bg-[#0b2244] hover:bg-[#133361] text-white text-sm font-semibold cursor-pointer disabled:opacity-60 transition-colors"
              >
                Save Changes
              </motion.button>
            </div>
          </motion.form>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Feedback Submission Modal */}
      <AnimatePresence>
      {feedbackOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[70] bg-[#0b2244]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.form
            onSubmit={handleSaveFeedback}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white w-full max-w-md rounded-2xl border border-[#dce7f5] shadow-2xl p-6 relative space-y-4"
          >
            <button
              type="button"
              onClick={() => setFeedbackOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-[#f1f6fc] flex items-center justify-center text-[#5b6e87] cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-bold text-[#0b2244]">Rate Resolved Issue</h3>

            <div>
              <label className="block text-xs font-semibold text-[#0b2244] mb-1">
                Select Complaint
              </label>
              <select
                value={selectedComplaintId}
                onChange={(e) => setSelectedComplaintId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#cbd9ea] text-sm text-[#0b2244] focus:outline-none focus:border-[#1663e6] transition-all"
              >
                {complaints.map((c) => (
                  <option key={c.id} value={c.id}>
                    #{c.id} — {c.title} ({c.statusLabel})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#0b2244] mb-1.5">Resolution Rating</p>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((starVal) => (
                  <motion.button
                    whileHover={{ scale: 1.15 }}
                    whileTap={{ scale: 0.9 }}
                    key={starVal}
                    type="button"
                    onClick={() => setFbRating(starVal)}
                    aria-label={`Rate ${starVal} stars`}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-7 h-7 transition-colors ${
                        starVal <= fbRating
                          ? 'fill-[#f59e0b] text-[#f59e0b]'
                          : 'text-[#cbd5e1]'
                      }`}
                    />
                  </motion.button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0b2244] mb-1">Comments</label>
              <textarea
                rows={3}
                required
                value={fbComment}
                onChange={(e) => setFbComment(e.target.value)}
                placeholder="Share how well the issue was resolved..."
                className="w-full p-3 rounded-xl border border-[#cbd9ea] text-sm text-[#0b2244] focus:outline-none focus:border-[#1663e6] resize-none transition-all"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setFeedbackOpen(false)}
                className="px-4 h-10 rounded-xl bg-[#edf3fa] hover:bg-[#dfe9f6] text-sm font-semibold text-[#0b2244] cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                className="px-5 h-10 rounded-xl bg-[#0b2244] hover:bg-[#133361] text-white text-sm font-semibold cursor-pointer transition-colors"
              >
                Submit Feedback
              </motion.button>
            </div>
          </motion.form>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
};
