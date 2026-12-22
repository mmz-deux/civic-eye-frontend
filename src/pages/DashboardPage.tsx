import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ClipboardCheck,
  Coins,
  CopyCheck,
  Layers,
  MapPin,
  Megaphone,
  Pencil,
  Settings,
  Star,
  UserCircle2,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../assets/media';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { HeatmapCanvas } from '../components/HeatmapCanvas';
import { Navbar } from '../components/Navbar';
import { useCivic } from '../context/CivicContext';
import { COMPLAINT_CLUSTERS, DUPLICATE_GROUPS } from '../data/mockData';
import { getPriorityMeta } from '../utils/formatters';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, complaints, totalComplaintsCount } = useCivic();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar showSearchAndLocation={true} />

      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 space-y-6">
        {/* Top Row: Heatmap Preview + Complaints Counter + My Account (Matches Image 4) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Vizag Civic Heatmap Preview */}
          <div className="lg:col-span-6 rounded-2xl overflow-hidden shadow-[0_10px_30px_-14px_rgba(11,34,68,0.22)]">
            <HeatmapCanvas
              complaints={complaints}
              compact
              onViewFullMap={() => navigate('/heatmap')}
            />
          </div>

          {/* Complaints Notified Counter Card */}
          <div className="lg:col-span-3 civic-card civic-hover-lift rounded-2xl relative overflow-hidden flex flex-col justify-between p-6 min-h-[290px]">
            <div>
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#f1edff] flex items-center justify-center shrink-0">
                  <ClipboardCheck className="w-6 h-6 text-[#6d28d9]" />
                </div>
                <div>
                  <h2 className="text-[19px] font-bold text-[#0b2244] leading-tight">
                    Complaints Notified
                  </h2>
                  <p className="text-xs text-[#5b6e87] mt-0.5">
                    Since the beginning of this portal
                  </p>
                </div>
              </div>

              <div className="mt-7 flex items-center justify-between gap-2 relative z-10">
                <div>
                  <div className="text-[54px] sm:text-[60px] font-extrabold text-[#0b2244] leading-none tracking-tight tabular-nums">
                    <AnimatedCounter value={totalComplaintsCount} durationMs={850} />
                  </div>
                  <p className="text-[13px] font-medium text-[#2c435f] mt-3 max-w-[170px] leading-snug">
                    Reports notified across Vizag wards
                  </p>
                </div>
                <div className="w-16 h-16 rounded-2xl bg-[#eaf3fe] flex items-center justify-center text-[#1663e6] shrink-0">
                  <Megaphone className="w-9 h-9 -rotate-12" />
                </div>
              </div>
            </div>

            {/* Subtle soft coastal wave silhouette at bottom matching Image 4 */}
            <div className="absolute inset-x-0 bottom-0 h-20 pointer-events-none">
              <svg
                viewBox="0 0 400 80"
                className="w-full h-full"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M0 48 C65 20, 125 60, 200 40 C275 20, 335 55, 400 32 L400 80 L0 80 Z"
                  fill="#dbeafd"
                  opacity="0.7"
                />
                <path
                  d="M0 58 C90 40, 150 72, 235 52 C310 34, 355 62, 400 48 L400 80 L0 80 Z"
                  fill="#bfdbfc"
                  opacity="0.55"
                />
              </svg>
            </div>
          </div>

          {/* My Account Summary Card */}
          <div className="lg:col-span-3 civic-card civic-hover-lift rounded-2xl p-6 flex flex-col justify-between min-h-[290px]">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#e8f1fd] flex items-center justify-center text-[#1663e6] shrink-0">
                  <UserCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-[18px] font-bold text-[#0b2244] leading-tight">My Account</h2>
                  <p className="text-xs text-[#5b6e87]">Your civic journey</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('/profile?edit=true')}
                aria-label="Edit account settings"
                className="w-8 h-8 rounded-full hover:bg-[#f1f6fc] flex items-center justify-center text-[#1663e6] transition-colors cursor-pointer"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col items-center text-center my-3">
              <img
                src={user.avatarUrl || MEDIA_ASSETS.defaultCitizenAvatar}
                alt={user.name}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = MEDIA_ASSETS.defaultCitizenAvatar;
                }}
                className="w-20 h-20 rounded-full object-cover border-2 border-[#dce8f7] bg-[#eaf2fb]"
              />
              <h3 className="text-[17px] font-bold text-[#0b2244] mt-2.5">{user.name}</h3>
              <p className="text-xs text-[#5b6e87] leading-tight mt-0.5">@{user.username}</p>
              <span className="mt-1.5 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#fef3c7] text-[#92400e] text-xs font-semibold">
                <Star className="w-3 h-3 fill-[#f59e0b] text-[#f59e0b]" />
                {user.badge}
              </span>

              <div className="w-full grid grid-cols-2 divide-x divide-[#e2ebf6] mt-4 pt-2">
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-1 text-base font-extrabold text-[#0b2244] tabular-nums">
                    <Coins className="w-4 h-4 text-[#f59e0b]" />
                    <AnimatedCounter value={user.creditScore} durationMs={700} />
                  </div>
                  <span className="text-[11px] text-[#5b6e87] font-medium">Credits</span>
                </div>
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-1 text-base font-extrabold text-[#0b2244] tabular-nums">
                    <Star className="w-4 h-4 fill-[#facc15] text-[#f59e0b]" />
                    <AnimatedCounter value={user.rating} decimals={1} durationMs={700} />
                  </div>
                  <span className="text-[11px] text-[#5b6e87] font-medium">Rating</span>
                </div>
              </div>
            </div>

            <Link
              to="/profile"
              className="w-full h-10 rounded-full bg-[#0b2244] hover:bg-[#133361] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <span>View Profile</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* Full-Width Report a Complaint Banner (Matches Image 4) */}
        <section className="civic-card civic-hover-lift rounded-2xl overflow-hidden bg-gradient-to-r from-[#f0f7ff] via-[#e7f2fd] to-[#dbeefd] grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[188px]">
          <div className="lg:col-span-6 p-6 sm:p-8 flex items-center gap-5 sm:gap-6">
            <div className="hidden sm:flex w-20 h-20 rounded-full bg-[#d3e6fb] items-center justify-center text-[#1663e6] shrink-0">
              <Megaphone className="w-10 h-10 -rotate-12" />
            </div>

            <div className="min-w-0">
              <h2 className="text-[28px] sm:text-[34px] font-extrabold text-[#0b2244] tracking-tight leading-tight">
                Report a <span className="text-[#1663e6]">Complaint</span>
              </h2>
              <p className="text-sm sm:text-base font-semibold text-[#163053] mt-1">
                Help make Vizag cleaner, safer and better!
              </p>
              <p className="text-xs sm:text-sm text-[#4e647e] mt-0.5">
                Your voice builds a smarter city.
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-5">
                <Link
                  to="/report"
                  className="h-11 px-6 rounded-full bg-[#0b2244] hover:bg-[#133361] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-sm transition-colors whitespace-nowrap"
                >
                  <Pencil className="w-4 h-4" />
                  <span>Report a Complaint</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/track"
                  className="h-11 px-5 rounded-full bg-white hover:bg-[#f4f8fd] border border-[#9fc0ec] text-[#0b2244] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <MapPin className="w-4 h-4 text-[#1663e6]" />
                  <span>Track My Complaint</span>
                  <ArrowRight className="w-4 h-4 text-[#1663e6]" />
                </Link>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[180px] overflow-hidden">
            <img
              src={MEDIA_ASSETS.vizagBeachIllustration}
              alt="Visakhapatnam coastline banner illustration"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[50%_78%]"
            />
            <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#e7f2fd] to-transparent pointer-events-none" />
            <div className="hidden sm:block absolute top-5 right-7 text-right">
              <p className="font-script text-[32px] font-bold text-[#0e4fa3] leading-[0.95] drop-shadow-[0_1px_4px_rgba(255,255,255,0.9)]">
                Together for
                <br />a Better Vizag
              </p>
            </div>
          </div>
        </section>

        {/* Below-the-fold Intelligence Preview (Semantic Duplicates & Complaint Clustering — Demo Data) */}
        <section className="space-y-4 pt-1">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-[#0b2244] tracking-tight">
                Issue Intelligence Overview
              </h2>
              <p className="text-xs sm:text-sm text-[#5b6e87] mt-0.5">
                Preview of semantic duplicate detection and recurring complaint clusters (illustrative frontend demo data)
              </p>
            </div>
            <Link
              to="/heatmap?tab=analytics"
              className="text-sm font-semibold text-[#1663e6] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>Open Full Analysis</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Semantic Duplicate Detection Preview */}
            <div className="civic-card rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#eaf1fa]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#e8f2fe] flex items-center justify-center text-[#1663e6] shrink-0">
                      <CopyCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#0b2244]">Semantic Duplicate Detection</h3>
                      <p className="text-xs text-[#5b6e87]">Demo matches grouped by phrasing &amp; proximity</p>
                    </div>
                  </div>
                  <Link
                    to="/heatmap?tab=complaints"
                    className="text-xs font-semibold text-[#1663e6] hover:underline whitespace-nowrap"
                  >
                    Inspect All
                  </Link>
                </div>

                <div className="divide-y divide-[#edf3fa] mt-2">
                  {DUPLICATE_GROUPS.map((group) => (
                    <div key={group.id} className="py-3.5 flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0b2244] truncate">
                          {group.originalTitle}
                        </p>
                        <p className="text-xs text-[#5b6e87] mt-1">
                          <span className="font-mono">#{group.originalComplaintId}</span>
                          {' · '}
                          {group.originalArea}
                          {' · '}
                          {group.matches.length} similar reports
                        </p>
                      </div>
                      <span className="text-sm font-extrabold text-[#1663e6] tabular-nums whitespace-nowrap shrink-0">
                        {group.matches[0].similarityScore}% match
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Intelligent Complaint Clustering Preview */}
            <div className="civic-card rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#eaf1fa]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#e8f2fe] flex items-center justify-center text-[#0b2244] shrink-0">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#0b2244]">Active Complaint Clusters</h3>
                      <p className="text-xs text-[#5b6e87]">Recurring zones sorted by reported volume</p>
                    </div>
                  </div>
                  <Link
                    to="/heatmap?tab=analytics"
                    className="text-xs font-semibold text-[#1663e6] hover:underline whitespace-nowrap"
                  >
                    View Clusters
                  </Link>
                </div>

                <div className="divide-y divide-[#edf3fa] mt-2">
                  {COMPLAINT_CLUSTERS.slice(0, 3).map((cluster) => {
                    const pMeta = getPriorityMeta(cluster.priority);
                    return (
                      <div key={cluster.id} className="py-3.5 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0b2244] truncate">
                            {cluster.name}
                          </p>
                          <p className="text-xs text-[#5b6e87] mt-1">
                            <span className="font-mono">{cluster.id}</span>
                            {' · '}
                            {cluster.area}
                            {' · '}
                            <span className={`font-semibold ${pMeta.text}`}>{cluster.priority}</span>
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-base font-extrabold text-[#0b2244] tabular-nums leading-none">
                            {cluster.complaintCount}
                          </p>
                          <p className="text-[11px] text-[#5b6e87] mt-0.5">reports</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
