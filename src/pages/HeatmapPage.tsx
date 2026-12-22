import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  Calendar,
  ChevronRight,
  ClipboardList,
  CopyCheck,
  Layers,
  ListChecks,
  Map as MapIcon,
  MapPin,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AnimatePresence, motion } from 'motion/react';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { HeatmapCanvas } from '../components/HeatmapCanvas';
import { Navbar } from '../components/Navbar';
import { useCivic } from '../context/CivicContext';
import {
  CATEGORY_STATS_BASE,
  COMPLAINT_CATEGORIES,
  COMPLAINT_CLUSTERS,
  DUPLICATE_GROUPS,
  WEEKLY_TREND_DATA,
} from '../data/mockData';
import { Complaint, ComplaintCategory, DuplicateGroup, PriorityLevel } from '../types/civic';
import { getPriorityMeta } from '../utils/formatters';

type TabMode = 'heatmap' | 'complaints' | 'analytics';

export const HeatmapPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { complaints, totalComplaintsCount, globalSearch } = useCivic();

  const initialTab = (searchParams.get('tab') as TabMode) || 'heatmap';
  const [activeTab, setActiveTab] = useState<TabMode>(
    ['heatmap', 'complaints', 'analytics'].includes(initialTab) ? initialTab : 'heatmap',
  );

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [dateRange, setDateRange] = useState<'7d' | '30d' | 'all'>('30d');
  const [inspectedGroup, setInspectedGroup] = useState<DuplicateGroup | null>(DUPLICATE_GROUPS[0]);
  const [inspectedClusterId, setInspectedClusterId] = useState<string | null>(null);

  const switchTab = (tab: TabMode) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const resetFilters = () => {
    setCategoryFilter('All');
    setPriorityFilter('All');
    setDateRange('30d');
  };

  const filteredComplaints = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return complaints.filter((c) => {
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (priorityFilter !== 'All' && c.priority !== priorityFilter) return false;
      if (dateRange === '7d') {
        const diffDays = (new Date('2026-12-22').getTime() - new Date(c.submittedDateISO).getTime()) / 86400000;
        if (diffDays > 7) return false;
      }
      if (q) {
        const match =
          c.id.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.area.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [categoryFilter, complaints, dateRange, globalSearch, priorityFilter]);

  const zoneCounts = useMemo(() => {
    const counts: Record<PriorityLevel, number> = {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0,
    };
    complaints.forEach((c) => {
      counts[c.priority] += 1;
    });
    return counts;
  }, [complaints]);

  const handleCategoryQuickFilter = (cat: ComplaintCategory) => {
    setCategoryFilter((prev) => (prev === cat ? 'All' : cat));
    if (activeTab !== 'heatmap') switchTab('heatmap');
  };

  const inspectedCluster = COMPLAINT_CLUSTERS.find((cl) => cl.id === inspectedClusterId) || null;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar showSearchAndLocation={true} />

      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Main Viewport (9 cols) */}
          <div className="lg:col-span-9 space-y-5 min-w-0">
            <AnimatePresence mode="wait">
            {activeTab === 'heatmap' && (
              <motion.div
                key="tab-heatmap"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl overflow-hidden shadow-[0_14px_38px_-14px_rgba(11,34,68,0.22)]"
              >
                <HeatmapCanvas
                  complaints={filteredComplaints}
                  activeCategoryFilter={categoryFilter}
                  onCategoryQuickFilter={handleCategoryQuickFilter}
                  defaultSelectedId="CIV-2026-8510"
                  onViewComplaintDetails={(comp: Complaint) => navigate(`/track/${comp.id}`)}
                />
              </motion.div>
            )}

            {activeTab === 'complaints' && (
              <motion.div
                key="tab-complaints"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-5"
              >
                {/* Semantic Duplicate Detection Demo Panel */}
                <section className="civic-card rounded-2xl p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#e8f0fa]">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#e7f1fd] text-[#1663e6] flex items-center justify-center shrink-0">
                        <CopyCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <h1 className="text-xl font-extrabold text-[#0b2244] leading-tight">
                          Semantic Duplicate Detection
                        </h1>
                        <p className="text-xs sm:text-sm text-[#5b6e87] mt-0.5">
                          Illustrative frontend demonstration using sample data (similarity scores are simulated demo values)
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate('/report')}
                      className="h-9 px-4 rounded-full bg-[#0b2244] hover:bg-[#133361] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      + Report New Issue
                    </button>
                  </div>

                  {/* Duplicate Group Tabs */}
                  <div className="flex flex-wrap items-center gap-2 mt-4">
                    {DUPLICATE_GROUPS.map((group) => {
                      const active = inspectedGroup?.id === group.id;
                      return (
                        <button
                          key={group.id}
                          type="button"
                          onClick={() => setInspectedGroup(group)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-[#0b2244] text-white border-[#0b2244]'
                              : 'bg-[#f4f8fd] text-[#2c435f] border-[#dce7f5] hover:bg-[#e8f1fd]'
                          }`}
                        >
                          <span className="font-mono">{group.id}</span> · {group.category} ({group.matches.length} matches)
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Original vs. Potential Duplicates Comparison */}
                  <AnimatePresence mode="wait">
                  {inspectedGroup && (
                    <motion.div
                      key={inspectedGroup.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="mt-5 grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch"
                    >
                      {/* Original Complaint */}
                      <div className="xl:col-span-5 rounded-2xl bg-[#f4f8fd] border border-[#dce7f5] p-4 flex flex-col justify-between">
                        <div>
                          <p className="text-xs font-bold text-[#1663e6]">
                            Original Complaint · <span className="font-mono">#{inspectedGroup.originalComplaintId}</span>
                          </p>
                          <img
                            src={inspectedGroup.originalImage}
                            alt={inspectedGroup.originalTitle}
                            referrerPolicy="no-referrer"
                            className="w-full h-36 object-cover rounded-xl mt-2.5 border border-[#dce7f5]"
                          />
                          <h2 className="text-base font-bold text-[#0b2244] mt-3 leading-snug">
                            {inspectedGroup.originalTitle}
                          </h2>
                          <p className="text-xs text-[#4e647e] mt-1.5 leading-relaxed">
                            {inspectedGroup.originalDescription}
                          </p>
                          <p className="text-xs text-[#5b6e87] mt-2">
                            {inspectedGroup.originalArea} · {inspectedGroup.originalDate}
                          </p>
                        </div>

                        <Link
                          to={`/track/${inspectedGroup.originalComplaintId}`}
                          className="mt-4 h-9 rounded-lg bg-white border border-[#cbd9ea] hover:border-[#1663e6] text-xs font-semibold text-[#0b2244] flex items-center justify-center transition-colors"
                        >
                          Track Original Complaint →
                        </Link>
                      </div>

                      {/* Similar Matching Reports */}
                      <div className="xl:col-span-7 space-y-3">
                        <p className="text-xs font-bold text-[#5b6e87]">
                          Potential Duplicate Reports (Simulated Similarity Scores)
                        </p>
                        {inspectedGroup.matches.map((match, idx) => (
                          <motion.div
                            key={match.id}
                            initial={{ opacity: 0, x: 8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.24, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                            className="rounded-xl bg-white border border-[#dce7f5] p-4 hover:border-[#9ebfe8] civic-hover-lift transition-colors"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-xs text-[#5b6e87]">
                                  <span className="font-mono font-bold text-[#0b2244]">
                                    #{match.complaintId}
                                  </span>{' '}
                                  · {match.area} · {match.submittedDate}
                                </p>
                                <h3 className="text-sm font-bold text-[#0b2244] mt-0.5 leading-snug">
                                  {match.title}
                                </h3>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="text-lg font-extrabold text-[#1663e6] tabular-nums leading-none">
                                  <AnimatedCounter value={match.similarityScore} durationMs={550} />%
                                </p>
                                <p className="text-[10.5px] font-medium text-[#5b6e87] mt-0.5">
                                  demo match
                                </p>
                              </div>
                            </div>
                            <p className="text-xs text-[#4e647e] mt-1.5 leading-relaxed">
                              {match.description}
                            </p>
                            {/* Visual similarity bar */}
                            <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#e8eff7] overflow-hidden">
                              <motion.div
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ duration: 0.5, delay: 0.08 + idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                                className="h-full rounded-full bg-[#1663e6] origin-left"
                                style={{ width: `${match.similarityScore}%` }}
                              />
                            </div>
                            <p className="text-[11px] text-[#5b6e87] mt-2">
                              Signals: {match.sharedSignals.join(' · ')}
                            </p>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                  </AnimatePresence>
                </section>

                {/* Filtered Complaints Directory */}
                <section className="civic-card rounded-2xl p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#e8f0fa]">
                    <h2 className="text-base font-bold text-[#0b2244]">
                      Filtered Complaints ({filteredComplaints.length})
                    </h2>
                    {(categoryFilter !== 'All' || priorityFilter !== 'All') && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="text-xs font-semibold text-[#1663e6] hover:underline cursor-pointer"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>

                  {filteredComplaints.length === 0 ? (
                    <div className="py-10 text-center text-sm text-[#5b6e87]">
                      No complaints match your current filters.
                    </div>
                  ) : (
                    <div className="overflow-x-auto mt-2">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="text-xs text-[#5b6e87] border-b border-[#edf3fa]">
                            <th className="py-2.5 pr-4 font-semibold">ID</th>
                            <th className="py-2.5 pr-4 font-semibold">Issue</th>
                            <th className="py-2.5 pr-4 font-semibold">Area</th>
                            <th className="py-2.5 pr-4 font-semibold">Priority</th>
                            <th className="py-2.5 pr-4 font-semibold">Status</th>
                            <th className="py-2.5 font-semibold text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#edf3fa] text-sm">
                          {filteredComplaints.map((c) => {
                            const pMeta = getPriorityMeta(c.priority);
                            return (
                              <tr key={c.id} className="hover:bg-[#f6f9fe] transition-colors">
                                <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#0b2244] whitespace-nowrap">
                                  #{c.id}
                                </td>
                                <td className="py-3 pr-4">
                                  <p className="font-semibold text-[#0b2244] leading-snug">{c.title}</p>
                                  <p className="text-xs text-[#5b6e87]">{c.category}</p>
                                </td>
                                <td className="py-3 pr-4 text-xs text-[#3f5570] whitespace-nowrap">
                                  {c.area}
                                </td>
                                <td className="py-3 pr-4 text-xs font-bold whitespace-nowrap">
                                  <span className={pMeta.text}>{c.priority}</span>
                                </td>
                                <td className="py-3 pr-4 text-xs font-medium text-[#2c435f] whitespace-nowrap">
                                  {c.statusLabel}
                                </td>
                                <td className="py-3 text-right whitespace-nowrap">
                                  <Link
                                    to={`/track/${c.id}`}
                                    className="text-xs font-semibold text-[#1663e6] hover:underline"
                                  >
                                    View →
                                  </Link>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </motion.div>
            )}

            {activeTab === 'analytics' && (
              <motion.div
                key="tab-analytics"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-5"
              >
                {/* Intelligent Complaint Clustering Panel */}
                <section className="civic-card rounded-2xl p-5 sm:p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#e8f0fa]">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#e7f1fd] text-[#0b2244] flex items-center justify-center shrink-0">
                        <Layers className="w-5 h-5" />
                      </div>
                      <div>
                        <h1 className="text-xl font-extrabold text-[#0b2244] leading-tight">
                          Intelligent Complaint Clustering
                        </h1>
                        <p className="text-xs sm:text-sm text-[#5b6e87] mt-0.5">
                          Complaints grouped by issue description, category, and geographical proximity (mock demonstration data)
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                    {COMPLAINT_CLUSTERS.map((cluster) => {
                      const pMeta = getPriorityMeta(cluster.priority);
                      return (
                        <motion.div
                          key={cluster.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                          className="rounded-2xl border border-[#dce7f5] bg-white p-4 hover:border-[#9ebfe8] civic-hover-lift transition-colors flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-bold text-[#1663e6]">
                                {cluster.id}
                              </span>
                              <span className={`text-xs font-bold ${pMeta.text}`}>
                                {cluster.priority} Priority
                              </span>
                            </div>
                            <h2 className="text-base font-bold text-[#0b2244] mt-1.5">
                              {cluster.name}
                            </h2>
                            <p className="text-xs text-[#5b6e87] mt-1 flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 shrink-0" />
                              <span>{cluster.area} · {cluster.ward}</span>
                            </p>
                            <p className="text-xs text-[#4e647e] mt-2 leading-relaxed">
                              {cluster.summary}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-[#edf3fa] flex items-center justify-between gap-2">
                            <div className="text-xs text-[#5b6e87] tabular-nums">
                              <strong className="text-[#0b2244] font-extrabold text-sm">
                                {cluster.complaintCount}
                              </strong>{' '}
                              complaints · {cluster.dominantIssue}
                            </div>
                            <button
                              type="button"
                              onClick={() => setInspectedClusterId(cluster.id)}
                              className="text-xs font-semibold text-[#1663e6] hover:underline cursor-pointer whitespace-nowrap"
                            >
                              Inspect →
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </section>

                {/* Recharts Analytics Cards */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                  <section className="civic-card civic-hover-lift rounded-2xl p-5 sm:p-6">
                    <h2 className="text-base font-bold text-[#0b2244]">
                      Weekly Reports vs. Resolved
                    </h2>
                    <p className="text-xs text-[#5b6e87] mt-0.5 mb-4">
                      Illustrative 7-day trend across Visakhapatnam wards
                    </p>
                    <div className="h-60 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={WEEKLY_TREND_DATA}>
                          <defs>
                            <linearGradient id="ceRepGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#1663e6" stopOpacity={0.28} />
                              <stop offset="95%" stopColor="#1663e6" stopOpacity={0.02} />
                            </linearGradient>
                            <linearGradient id="ceResGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#16a34a" stopOpacity={0.28} />
                              <stop offset="95%" stopColor="#16a34a" stopOpacity={0.02} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5edf7" />
                          <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#5b6e87' }} />
                          <YAxis tick={{ fontSize: 12, fill: '#5b6e87' }} />
                          <Tooltip
                            contentStyle={{
                              borderRadius: '12px',
                              border: '1px solid #dce7f5',
                              fontSize: '12px',
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="reported"
                            name="Reported"
                            stroke="#1663e6"
                            strokeWidth={2.5}
                            fillOpacity={1}
                            fill="url(#ceRepGrad)"
                            isAnimationActive={true}
                            animationDuration={750}
                            animationEasing="ease-out"
                          />
                          <Area
                            type="monotone"
                            dataKey="resolved"
                            name="Resolved"
                            stroke="#16a34a"
                            strokeWidth={2.5}
                            fillOpacity={1}
                            fill="url(#ceResGrad)"
                            isAnimationActive={true}
                            animationDuration={850}
                            animationEasing="ease-out"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </section>

                  <section className="civic-card civic-hover-lift rounded-2xl p-5 sm:p-6">
                    <h2 className="text-base font-bold text-[#0b2244]">
                      Most Frequently Reported Issues
                    </h2>
                    <p className="text-xs text-[#5b6e87] mt-0.5 mb-4">
                      Cumulative demo volume by civic category
                    </p>
                    <div className="h-60 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={CATEGORY_STATS_BASE} layout="vertical" margin={{ left: 10 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5edf7" horizontal={false} />
                          <XAxis type="number" tick={{ fontSize: 12, fill: '#5b6e87' }} />
                          <YAxis
                            type="category"
                            dataKey="shortLabel"
                            width={118}
                            tick={{ fontSize: 11.5, fill: '#0b2244', fontWeight: 600 }}
                          />
                          <Tooltip
                            contentStyle={{
                              borderRadius: '12px',
                              border: '1px solid #dce7f5',
                              fontSize: '12px',
                            }}
                          />
                          <Bar
                            dataKey="count"
                            name="Complaints"
                            fill="#0b2244"
                            radius={[0, 8, 8, 0]}
                            isAnimationActive={true}
                            animationDuration={750}
                            animationEasing="ease-out"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </section>
                </div>
              </motion.div>
            )}
            </AnimatePresence>
          </div>

          {/* Right Sidebar matching Reference Image 1 (3 cols) */}
          <aside className="lg:col-span-3 space-y-4">
            {/* 3-Tab Switch Card: Heatmap / Complaints / Analytics */}
            <div className="civic-card rounded-2xl p-1.5 grid grid-cols-3 gap-1">
              {[
                { id: 'heatmap' as TabMode, label: 'Heatmap', icon: MapIcon },
                { id: 'complaints' as TabMode, label: 'Complaints', icon: ListChecks },
                { id: 'analytics' as TabMode, label: 'Analytics', icon: BarChart3 },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => switchTab(tab.id)}
                    className={`py-2.5 px-2 rounded-xl flex flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0b2244] text-white shadow-sm'
                        : 'text-[#3d526c] hover:bg-[#f1f6fc]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="whitespace-nowrap">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Filters Card matching Image 1 */}
            <div className="civic-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-base font-bold text-[#0b2244]">
                  <SlidersHorizontal className="w-4 h-4 text-[#0b2244]" />
                  <span>Filters</span>
                </div>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-[#1663e6] hover:underline cursor-pointer"
                >
                  Reset
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="flt-cat" className="block text-xs font-semibold text-[#3d526c] mb-1">
                    Category
                  </label>
                  <select
                    id="flt-cat"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg bg-white border border-[#cbd9ea] text-xs font-medium text-[#0b2244] focus:outline-none focus:border-[#1663e6]"
                  >
                    <option value="All">All Categories</option>
                    {COMPLAINT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="flt-pri" className="block text-xs font-semibold text-[#3d526c] mb-1">
                    Priority
                  </label>
                  <select
                    id="flt-pri"
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value)}
                    className="w-full h-9 px-2 rounded-lg bg-white border border-[#cbd9ea] text-xs font-medium text-[#0b2244] focus:outline-none focus:border-[#1663e6]"
                  >
                    <option value="All">All Priorities</option>
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="flt-date" className="block text-xs font-semibold text-[#3d526c] mb-1">
                  Date Range
                </label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 text-[#5b6e87] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="flt-date"
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value as '7d' | '30d' | 'all')}
                    className="w-full h-9 pl-8 pr-3 rounded-lg bg-white border border-[#cbd9ea] text-xs font-medium text-[#0b2244] focus:outline-none focus:border-[#1663e6]"
                  >
                    <option value="7d">Last 7 Days</option>
                    <option value="30d">Last 30 Days</option>
                    <option value="all">All Time</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Zone-wise Summary Card matching Image 1 */}
            <div className="civic-card rounded-2xl p-5">
              <h2 className="text-base font-bold text-[#0b2244] mb-3">Zone-wise Summary</h2>
              <div className="space-y-1.5">
                {(['Critical', 'High', 'Medium', 'Low'] as PriorityLevel[]).map((level) => {
                  const meta = getPriorityMeta(level);
                  const active = priorityFilter === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() =>
                        setPriorityFilter((prev) => (prev === level ? 'All' : level))
                      }
                      className={`w-full px-2.5 py-2 rounded-xl flex items-center justify-between text-left transition-colors cursor-pointer ${
                        active ? 'bg-[#edf4fd] ring-1 ring-[#1663e6]/30' : 'hover:bg-[#f4f8fd]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#0b2244]">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: meta.dot }}
                        />
                        <span>{level === 'Critical' ? 'Critical Zones' : `${level} Priority Zones`}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0b2244] tabular-nums">
                        <span>
                          <AnimatedCounter value={zoneCounts[level]} durationMs={550} />
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#7b90aa]" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Total Complaints Notified Navy Card matching Image 1 */}
            <div className="civic-hover-lift rounded-2xl bg-gradient-to-br from-[#0b2c63] to-[#081b38] p-5 text-white shadow-[0_14px_32px_-12px_rgba(11,34,68,0.45)] flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <ClipboardList className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-4xl font-extrabold leading-none tabular-nums">
                  <AnimatedCounter value={totalComplaintsCount} />
                </p>
                <p className="text-xs font-bold mt-1.5">Total Complaints Notified</p>
                <p className="text-[11px] text-white/70 mt-0.5">
                  Since the beginning of this portal
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Cluster Inspection Modal */}
      <AnimatePresence>
      {inspectedCluster && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[70] bg-[#0b2244]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white w-full max-w-lg rounded-2xl border border-[#dce7f5] shadow-2xl p-6 relative"
          >
            <button
              type="button"
              onClick={() => setInspectedClusterId(null)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-[#f1f6fc] flex items-center justify-center text-[#5b6e87] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <p className="font-mono text-xs font-bold text-[#1663e6]">{inspectedCluster.id}</p>
            <h3 className="text-xl font-bold text-[#0b2244] mt-1">{inspectedCluster.name}</h3>
            <p className="text-xs text-[#5b6e87] mt-1">
              {inspectedCluster.area} · {inspectedCluster.ward} · {inspectedCluster.radiusLabel}
            </p>
            <p className="text-sm text-[#3d526c] mt-3 leading-relaxed">
              {inspectedCluster.summary}
            </p>

            <div className="mt-4 space-y-2">
              <p className="text-xs font-bold text-[#0b2244]">Linked Representative Complaints</p>
              {inspectedCluster.linkedComplaintIds.map((cid) => {
                const match = complaints.find((c) => c.id === cid);
                if (!match) return null;
                return (
                  <Link
                    key={cid}
                    to={`/track/${cid}`}
                    onClick={() => setInspectedClusterId(null)}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#f4f8fd] hover:bg-[#e8f1fd] border border-[#dce7f5] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-mono font-bold text-[#1663e6]">#{match.id}</p>
                      <p className="text-sm font-semibold text-[#0b2244] truncate">{match.title}</p>
                    </div>
                    <span className="text-xs font-semibold text-[#0b2244] shrink-0">Track →</span>
                  </Link>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setInspectedClusterId(null)}
              className="mt-5 w-full h-10 rounded-xl bg-[#0b2244] hover:bg-[#133361] text-white text-sm font-semibold cursor-pointer"
            >
              Close
            </button>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </div>
  );
};
