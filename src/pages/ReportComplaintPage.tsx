import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  ChevronRight,
  CopyCheck,
  Crosshair,
  ImagePlus,
  Loader2,
  MapPin,
  Megaphone,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { MEDIA_ASSETS } from '../assets/media';
import { Navbar } from '../components/Navbar';
import { PinLocationModal, SelectedLocationResult } from '../components/PinLocationModal';
import { useCivic } from '../context/CivicContext';
import { COMPLAINT_CATEGORIES, VIZAG_LOCATIONS } from '../data/mockData';
import { ComplaintCategory } from '../types/civic';
import { computeDemoSimilarity } from '../utils/formatters';

type SubmissionStage = 'idle' | 'validating' | 'checking' | 'registering' | 'success';

const SUBMISSION_STEPS: { id: Exclude<SubmissionStage, 'idle' | 'success'>; label: string; progress: number }[] = [
  { id: 'validating', label: 'Validating photo & pinned location', progress: 34 },
  { id: 'checking', label: 'Scanning nearby duplicate clusters', progress: 68 },
  { id: 'registering', label: 'Registering complaint & issuing tracking ID', progress: 94 },
];

export const ReportComplaintPage: React.FC = () => {
  const navigate = useNavigate();
  const { complaints, submitComplaint, showToast } = useCivic();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState<string>('');
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [mapQuery, setMapQuery] = useState('');
  const [location, setLocation] = useState<SelectedLocationResult>({
    area: 'Visakhapatnam',
    address: 'Visakhapatnam, Andhra Pradesh',
    lat: 17.7282,
    lng: 83.3072,
    x: 48,
    y: 56,
  });

  const [category, setCategory] = useState<ComplaintCategory | ''>('');
  const [description, setDescription] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submissionStage, setSubmissionStage] = useState<SubmissionStage>('idle');
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      stopCameraStream();
    };
  }, []);

  // Live illustrative semantic duplicate preview while typing
  const potentialDuplicate = useMemo(() => {
    if (description.trim().length < 14 && !category) return null;
    let bestMatch = null as null | { complaintId: string; title: string; area: string; score: number };
    for (const c of complaints) {
      if (category && c.category !== category) continue;
      const textScore = description.trim().length >= 10
        ? computeDemoSimilarity(`${category} ${description}`, `${c.category} ${c.title} ${c.description}`)
        : 0;
      const finalScore = textScore > 0 ? textScore : 0;
      if (finalScore >= 58 && (!bestMatch || finalScore > bestMatch.score)) {
        bestMatch = {
          complaintId: c.id,
          title: c.title,
          area: c.area,
          score: finalScore,
        };
      }
    }
    return bestMatch;
  }, [category, complaints, description]);

  const handleFileSelected = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Invalid file type', 'Please select a JPG, PNG, or WEBP image.', 'error');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast('File too large', 'Please upload an image smaller than 10MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPhotoPreview(String(reader.result));
      setPhotoName(file.name);
      setFormErrors((prev) => ({ ...prev, photo: '' }));
    };
    reader.readAsDataURL(file);
  };

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const openCamera = async () => {
    setCameraError(null);
    setCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError(
        'Camera permission is unavailable in this browser view. You can capture a sample street photo below or upload a file.',
      );
    }
  };

  const captureFromVideo = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      setPhotoPreview(canvas.toDataURL('image/jpeg', 0.85));
      setPhotoName('camera_capture.jpg');
    }
    stopCameraStream();
    setCameraOpen(false);
    showToast('Photo captured', 'Attached camera snapshot to your report.', 'success');
  };

  const handleUseCurrentLocation = () => {
    setLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = +pos.coords.latitude.toFixed(4);
          const lng = +pos.coords.longitude.toFixed(4);
          setLocation({
            area: 'Dwaraka Nagar',
            address: `Current Location (${lat}, ${lng}), Visakhapatnam, AP`,
            lat,
            lng,
            x: 44,
            y: 58,
          });
          setLocating(false);
          showToast('Location detected', 'Pinned your current coordinates on the map.', 'info');
        },
        () => {
          const fallback = VIZAG_LOCATIONS[1];
          setLocation({
            area: fallback.name,
            address: fallback.address,
            lat: fallback.lat,
            lng: fallback.lng,
            x: fallback.x,
            y: fallback.y,
          });
          setLocating(false);
          showToast('Using default Vizag location', fallback.address, 'info');
        },
        { timeout: 3000 },
      );
    } else {
      setLocating(false);
    }
  };

  const filteredMapAreas =
    mapQuery.trim().length > 0
      ? VIZAG_LOCATIONS.slice(1).filter((l) =>
          l.name.toLowerCase().includes(mapQuery.toLowerCase()),
        )
      : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!category) errs.category = 'Please select an issue category.';
    if (!description.trim() || description.trim().length < 10) {
      errs.description = 'Please enter at least 10 characters describing the issue.';
    }
    setFormErrors(errs);
    if (Object.keys(errs).length > 0) return;

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    setSubmitting(true);
    setSubmissionStage('validating');

    const t1 = window.setTimeout(() => {
      setSubmissionStage('checking');
    }, 340);

    const t2 = window.setTimeout(() => {
      setSubmissionStage('registering');
    }, 700);

    const t3 = window.setTimeout(() => {
      const created = submitComplaint({
        title: description.trim().split('.')[0].slice(0, 56),
        description: description.trim(),
        category: category as ComplaintCategory,
        area: location.area === 'Visakhapatnam' ? 'Dwaraka Nagar' : location.area,
        location: location.address,
        imageUrl:
          photoPreview ||
          (category === 'Waste Management' || category === 'Drainage'
            ? MEDIA_ASSETS.complaintWastePhoto
            : MEDIA_ASSETS.complaintPotholePhoto),
        coordinates: {
          lat: location.lat,
          lng: location.lng,
          x: location.x,
          y: location.y,
        },
      });
      setSubmittedId(created.id);
      setSubmissionStage('success');

      const t4 = window.setTimeout(() => {
        setSubmitting(false);
        navigate(`/track/${created.id}`);
      }, 1150);
      timersRef.current.push(t4);
    }, 1050);

    timersRef.current.push(t1, t2, t3);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar showSearchAndLocation={true} />

      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Sub-header Breadcrumb Row matching Image 5 */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="h-9 px-4 rounded-full bg-[#0b2244] hover:bg-[#133361] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Dashboard</span>
            </Link>

            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-sm">
              <Link to="/dashboard" className="text-[#5b6e87] hover:text-[#0b2244]">
                Dashboard
              </Link>
              <ChevronRight className="w-4 h-4 text-[#8ea2bb]" />
              <span className="font-semibold text-[#0b2244]">Report a Complaint</span>
            </nav>
          </div>

          <p className="font-script text-2xl sm:text-[26px] font-bold text-[#1e5cb3] leading-none">
            Together for a Better Vizag
          </p>
        </div>

        {/* Main White Form Card */}
        <form
          onSubmit={handleSubmit}
          className="civic-card rounded-[24px] p-5 sm:p-8 space-y-6"
          noValidate
        >
          {/* Card Heading */}
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#e5f0fd] flex items-center justify-center text-[#1663e6] shrink-0">
              <Megaphone className="w-6 h-6 -rotate-12" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-[30px] font-extrabold text-[#0b2244] tracking-tight leading-tight">
                Report a <span className="text-[#1663e6]">Complaint</span>
              </h1>
              <p className="text-sm text-[#4e647e] mt-0.5">
                Help make Vizag cleaner, safer and better! Your voice builds a smarter city.
              </p>
            </div>
          </div>

          {/* 2-Column Upload + Pin Location Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
            {/* Left Card: Upload a Pic */}
            <div className="rounded-2xl border border-[#dce7f5] bg-white p-5 flex flex-col">
              <div className="flex items-center gap-2 text-base font-bold text-[#0b2244] mb-4">
                <ImagePlus className="w-5 h-5 text-[#1663e6]" />
                <h2>Upload a Pic</h2>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleFileSelected(e.target.files?.[0])}
              />

              <AnimatePresence mode="wait">
              {photoPreview ? (
                <motion.div
                  key="photo-preview"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="flex-1 min-h-[270px] rounded-xl border border-[#dce7f5] bg-[#f6f9fe] relative overflow-hidden group"
                >
                  <img
                    src={photoPreview}
                    alt="Uploaded complaint evidence preview"
                    className="w-full h-full object-cover max-h-[300px]"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-[#0b2244]/85 via-[#0b2244]/45 to-transparent flex items-center justify-between gap-2 text-white">
                    <span className="text-xs font-medium truncate">{photoName || 'Evidence photo'}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-semibold cursor-pointer"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoPreview(null);
                          setPhotoName('');
                        }}
                        aria-label="Remove uploaded image"
                        className="w-7 h-7 rounded-lg bg-[#e11d2e]/85 hover:bg-[#e11d2e] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="photo-dropzone"
                  initial={{ opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.985 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingFile(true);
                  }}
                  onDragLeave={() => setIsDraggingFile(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingFile(false);
                    handleFileSelected(e.dataTransfer.files?.[0]);
                  }}
                  className={`flex-1 min-h-[270px] rounded-xl border-2 border-dashed flex flex-col items-center justify-center text-center p-6 transition-colors ${
                    isDraggingFile
                      ? 'border-[#1663e6] bg-[#ebf3fe]'
                      : 'border-[#b9d0ee] bg-[#f5f9ff]'
                  }`}
                >
                  <div className="w-14 h-14 rounded-2xl bg-[#e6f0fc] flex items-center justify-center text-[#0b2244] mb-3">
                    <ImagePlus className="w-7 h-7" />
                  </div>
                  <p className="text-base font-bold text-[#0b2244]">Upload a Pic</p>
                  <p className="text-xs text-[#5b6e87] mt-1">
                    Drag and drop your photo here, or click to browse
                  </p>

                  <motion.button
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-4 h-10 px-6 rounded-full bg-[#1663e6] hover:bg-[#1050c2] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>+ Choose Photo</span>
                  </motion.button>

                  <p className="text-[11px] text-[#6d829c] mt-2.5">
                    JPG, PNG, or WEBP up to 10MB · Clear daylight photos preferred
                  </p>

                  <button
                    type="button"
                    onClick={openCamera}
                    className="mt-3 h-8 px-4 rounded-full bg-white border border-[#cddcf0] hover:border-[#1663e6] text-xs font-semibold text-[#0b2244] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#1663e6]" />
                    <span>Use Camera</span>
                  </button>
                </motion.div>
              )}
              </AnimatePresence>
            </div>

            {/* Right Card: Pin Location Preview */}
            <div className="rounded-2xl border border-[#dce7f5] bg-white p-5 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2 text-base font-bold text-[#0b2244]">
                  <MapPin className="w-5 h-5 text-[#e11d2e]" />
                  <h2>Pin Location</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setPinModalOpen(true)}
                  className="text-xs font-semibold text-[#1663e6] hover:underline cursor-pointer whitespace-nowrap"
                >
                  Open Full Map
                </button>
              </div>

              <div className="relative flex-1 min-h-[270px] rounded-xl overflow-hidden border border-[#dce7f5] bg-[#d8eef8]">
                <img
                  src={MEDIA_ASSETS.vizagStreetMapBase}
                  alt="Visakhapatnam pin location preview map"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover cursor-pointer"
                  onClick={() => setPinModalOpen(true)}
                />

                {/* Search overlay inside map */}
                <div className="absolute top-3 left-3 right-3 sm:right-auto sm:w-64 z-10">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#7b90aa] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={mapQuery}
                      onChange={(e) => setMapQuery(e.target.value)}
                      placeholder="Search area, street, or ward..."
                      className="w-full h-9 pl-8 pr-3 rounded-lg bg-white/95 border border-[#dce7f5] shadow-sm text-xs text-[#0b2244] placeholder:text-[#7b90aa] focus:outline-none focus:border-[#1663e6]"
                    />
                  </div>
                  <AnimatePresence>
                  {filteredMapAreas.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.16 }}
                      className="mt-1 bg-white border border-[#dce7f5] rounded-lg shadow-lg overflow-hidden"
                    >
                      {filteredMapAreas.map((loc) => (
                        <button
                          key={loc.name}
                          type="button"
                          onClick={() => {
                            setLocation({
                              area: loc.name,
                              address: loc.address,
                              lat: loc.lat,
                              lng: loc.lng,
                              x: loc.x,
                              y: loc.y,
                            });
                            setMapQuery('');
                          }}
                          className="w-full px-3 py-2 text-left text-xs hover:bg-[#f1f6fc] text-[#0b2244] font-medium cursor-pointer"
                        >
                          {loc.name}
                        </button>
                      ))}
                    </motion.div>
                  )}
                  </AnimatePresence>
                </div>

                {/* Clickable Pin Marker */}
                <button
                  type="button"
                  onClick={() => setPinModalOpen(true)}
                  className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group z-10"
                  style={{ left: `${location.x}%`, top: `${location.y}%` }}
                  aria-label="Adjust pinned location on full map"
                >
                  <div className="w-10 h-10 rounded-full bg-[#e11d2e] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(225,29,46,0.45)] border-2 border-white group-hover:scale-110 transition-transform">
                    <MapPin className="w-5 h-5 fill-white text-[#e11d2e]" />
                  </div>
                  <span className="mt-1 px-2.5 py-1 rounded-md bg-white/95 border border-[#dce7f5] text-[11px] font-bold text-[#0b2244] shadow-sm whitespace-nowrap">
                    Pin Location ({location.area})
                  </span>
                </button>

                {/* Bottom quick pills */}
                <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center gap-2 z-10">
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={locating}
                    className="h-8 px-3.5 rounded-full bg-white hover:bg-[#f4f8fd] border border-[#dce7f5] shadow-sm text-xs font-semibold text-[#1663e6] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                    <span>{locating ? 'Locating...' : 'Use Current Location'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPinModalOpen(true)}
                    className="h-8 px-3.5 rounded-full bg-white hover:bg-[#f4f8fd] border border-[#dce7f5] shadow-sm text-xs font-semibold text-[#0b2244] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#e11d2e]" />
                    <span>Drag pin to adjust</span>
                  </button>
                </div>
              </div>

              <p className="text-xs text-[#3f5570] mt-3 truncate">
                <span className="font-bold text-[#0b2244]">Location:</span> {location.address}
              </p>
            </div>
          </div>

          {/* Illustrative Duplicate Warning Preview when drafting */}
          <AnimatePresence>
          {potentialDuplicate && (
            <motion.div
              key={potentialDuplicate.complaintId}
              initial={{ opacity: 0, y: -6, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.99 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-xl bg-[#f0f7ff] border border-[#bcd6f8] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#1663e6] text-white flex items-center justify-center shrink-0">
                  <CopyCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0b2244]">
                    Potential similar complaint detected (Demo Preview ·{' '}
                    <span className="text-[#1663e6] tabular-nums">{potentialDuplicate.score}%</span>)
                  </p>
                  <p className="text-xs text-[#3f5570] mt-0.5">
                    Matches <span className="font-mono font-semibold">#{potentialDuplicate.complaintId}</span> —{' '}
                    {potentialDuplicate.title} ({potentialDuplicate.area}). You can still submit your report to reinforce priority.
                  </p>
                </div>
              </div>
              <Link
                to={`/track/${potentialDuplicate.complaintId}`}
                className="text-xs font-semibold text-[#1663e6] hover:underline whitespace-nowrap shrink-0"
              >
                Inspect Existing →
              </Link>
            </motion.div>
          )}
          </AnimatePresence>

          {/* Bottom Fields Row matching Image 5 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start pt-1">
            <div className="lg:col-span-4">
              <label htmlFor="issue-category" className="block text-sm font-bold text-[#0b2244] mb-1.5">
                Issue Category
              </label>
              <select
                id="issue-category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value as ComplaintCategory);
                  setFormErrors((prev) => ({ ...prev, category: '' }));
                }}
                className={`w-full h-11 px-3.5 rounded-xl bg-white border text-sm text-[#0b2244] focus:outline-none focus:ring-2 transition-all ${
                  formErrors.category
                    ? 'border-[#e11d2e] focus:ring-[#e11d2e]/15'
                    : 'border-[#cbd9ea] focus:border-[#1663e6] focus:ring-[#1663e6]/15'
                }`}
              >
                <option value="">Select Category (e.g., Potholes, Waste, Drainage)</option>
                {COMPLAINT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {formErrors.category && (
                <p className="text-xs text-[#dc2626] mt-1">{formErrors.category}</p>
              )}
            </div>

            <div className="lg:col-span-5">
              <label htmlFor="issue-description" className="block text-sm font-bold text-[#0b2244] mb-1.5">
                Describe the Issue
              </label>
              <input
                id="issue-description"
                type="text"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setFormErrors((prev) => ({ ...prev, description: '' }));
                }}
                placeholder="Provide brief details or landmarks..."
                className={`w-full h-11 px-4 rounded-xl bg-white border text-sm text-[#0b2244] placeholder:text-[#8ba0b8] focus:outline-none focus:ring-2 transition-all ${
                  formErrors.description
                    ? 'border-[#e11d2e] focus:ring-[#e11d2e]/15'
                    : 'border-[#cbd9ea] focus:border-[#1663e6] focus:ring-[#1663e6]/15'
                }`}
              />
              {formErrors.description && (
                <p className="text-xs text-[#dc2626] mt-1">{formErrors.description}</p>
              )}
            </div>

            <div className="lg:col-span-3 flex items-center justify-end gap-3 lg:pt-7">
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="h-11 px-5 rounded-full bg-[#e9f0f9] hover:bg-[#dce6f4] text-sm font-semibold text-[#0b2244] transition-colors cursor-pointer whitespace-nowrap"
              >
                Cancel
              </button>
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.985 }}
                type="submit"
                disabled={submitting}
                className="h-11 px-6 rounded-full bg-[#0b2244] hover:bg-[#133361] disabled:opacity-70 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Complaint</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </form>
      </main>

      {/* Interactive Full Pin Location Modal */}
      <PinLocationModal
        isOpen={pinModalOpen}
        initialLocation={location}
        onClose={() => setPinModalOpen(false)}
        onConfirm={(loc) => {
          setLocation(loc);
          setPinModalOpen(false);
          showToast('Location pinned', loc.address, 'success');
        }}
      />

      {/* Submission Progress & Animated Success Overlay */}
      <AnimatePresence>
      {submissionStage !== 'idle' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[80] bg-[#0b2244]/50 backdrop-blur-[3px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-live="polite"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white w-full max-w-md rounded-2xl border border-[#dce7f5] shadow-2xl p-6 sm:p-7 text-center"
          >
            <AnimatePresence mode="wait">
              {submissionStage === 'success' ? (
                <motion.div
                  key="submit-success"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-3"
                >
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                    className="w-16 h-16 mx-auto rounded-full bg-[#dcfce7] text-[#16a34a] flex items-center justify-center"
                  >
                    <Check className="w-8 h-8 stroke-[3]" />
                  </motion.div>
                  <h3 className="text-xl font-extrabold text-[#0b2244]">
                    Complaint Registered
                  </h3>
                  <p className="text-sm text-[#4e647e]">
                    Your report has been logged for{' '}
                    <span className="font-semibold text-[#0b2244]">
                      {location.area === 'Visakhapatnam' ? 'Dwaraka Nagar' : location.area}
                    </span>
                    .
                  </p>
                  {submittedId && (
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#f0f6fd] border border-[#dce7f5] font-mono text-sm font-bold text-[#1663e6]">
                      #{submittedId}
                    </div>
                  )}
                  <p className="text-xs text-[#6d829c] pt-1">
                    Opening live tracking timeline...
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="submit-progress"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4 text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#e8f1fd] text-[#1663e6] flex items-center justify-center shrink-0">
                      <Loader2 className="w-5 h-5 animate-spin" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-[#0b2244]">
                        Submitting Complaint
                      </h3>
                      <p className="text-xs text-[#5b6e87]">
                        {SUBMISSION_STEPS.find((s) => s.id === submissionStage)?.label}
                      </p>
                    </div>
                  </div>

                  {/* Smooth Progress Bar */}
                  <div className="h-2 w-full rounded-full bg-[#e8eff7] overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-[#1663e6]"
                      initial={{ width: '8%' }}
                      animate={{
                        width: `${SUBMISSION_STEPS.find((s) => s.id === submissionStage)?.progress ?? 34}%`,
                      }}
                      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>

                  {/* Step Checklist */}
                  <div className="space-y-2 pt-1">
                    {SUBMISSION_STEPS.map((step, idx) => {
                      const activeIdx = SUBMISSION_STEPS.findIndex((s) => s.id === submissionStage);
                      const isDone = idx < activeIdx;
                      const isCurrent = idx === activeIdx;
                      return (
                        <div
                          key={step.id}
                          className={`flex items-center gap-2.5 text-xs transition-colors duration-200 ${
                            isDone
                              ? 'text-[#16a34a] font-semibold'
                              : isCurrent
                              ? 'text-[#0b2244] font-semibold'
                              : 'text-[#8ea2bb]'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border ${
                              isDone
                                ? 'bg-[#16a34a] border-[#16a34a] text-white'
                                : isCurrent
                                ? 'border-[#1663e6] bg-[#e8f1fd] text-[#1663e6]'
                                : 'border-[#d0dceb] bg-white'
                            }`}
                          >
                            {isDone && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-[#1663e6]" />}
                          </span>
                          <span>{step.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Camera Capture Modal */}
      <AnimatePresence>
      {cameraOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[70] bg-[#0b2244]/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white w-full max-w-lg rounded-2xl border border-[#dce7f5] shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3.5 border-b border-[#e8f0fa] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0b2244]">Capture Issue Photo</h3>
              <button
                type="button"
                onClick={() => {
                  stopCameraStream();
                  setCameraOpen(false);
                }}
                className="w-8 h-8 rounded-full hover:bg-[#f1f6fc] flex items-center justify-center text-[#5b6e87] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              {cameraError ? (
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-[#f4f8fd] border border-[#dce7f5] text-sm text-[#3f5570]">
                    {cameraError}
                  </div>
                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPhotoPreview(MEDIA_ASSETS.complaintPotholePhoto);
                        setPhotoName('sample_road_damage.jpg');
                        setCameraOpen(false);
                        showToast('Sample photo attached', 'Ready to submit with report.', 'info');
                      }}
                      className="px-4 h-10 rounded-xl bg-[#1663e6] hover:bg-[#1050c2] text-white text-sm font-semibold cursor-pointer"
                    >
                      Use Sample Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCameraOpen(false);
                        fileInputRef.current?.click();
                      }}
                      className="px-4 h-10 rounded-xl bg-[#0b2244] text-white text-sm font-semibold cursor-pointer"
                    >
                      Browse Files
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-xl overflow-hidden bg-[#0b2244] aspect-video">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        stopCameraStream();
                        setCameraOpen(false);
                      }}
                      className="px-4 h-10 rounded-xl bg-[#edf3fa] text-sm font-semibold text-[#0b2244] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={captureFromVideo}
                      className="px-5 h-10 rounded-xl bg-[#0b2244] text-white text-sm font-semibold cursor-pointer"
                    >
                      Capture Photo
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
};
