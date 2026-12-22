import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  ClipboardList,
  Crosshair,
  Droplets,
  Leaf,
  MapPin,
  Minus,
  Navigation,
  Plus,
  Route,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../assets/media';
import { CATEGORY_STATS_BASE } from '../data/mockData';
import { Complaint, ComplaintCategory } from '../types/civic';
import { getPriorityMeta } from '../utils/formatters';

interface HeatmapCanvasProps {
  complaints: Complaint[];
  compact?: boolean;
  activeCategoryFilter?: string;
  onCategoryQuickFilter?: (category: ComplaintCategory) => void;
  onViewFullMap?: () => void;
  onViewComplaintDetails?: (complaint: Complaint) => void;
  defaultSelectedId?: string | null;
}

export const HeatmapCanvas: React.FC<HeatmapCanvasProps> = ({
  complaints,
  compact = false,
  activeCategoryFilter = 'All',
  onCategoryQuickFilter,
  onViewFullMap,
  onViewComplaintDetails,
  defaultSelectedId = null,
}) => {
  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(defaultSelectedId);

  const selectedComplaint = complaints.find((c) => c.id === selectedId) || null;

  const categoryIcon = (category: ComplaintCategory) => {
    switch (category) {
      case 'Roads & Potholes':
        return <Route className="w-4 h-4 text-[#1663e6]" />;
      case 'Waste Management':
        return <Trash2 className="w-4 h-4 text-[#0d9488]" />;
      case 'Water Supply':
        return <Droplets className="w-4 h-4 text-[#0284c7]" />;
      case 'Electrical Problems':
        return <Zap className="w-4 h-4 text-[#eab308]" />;
      case 'Environmental Issues':
        return <Leaf className="w-4 h-4 text-[#16a34a]" />;
      default:
        return <ClipboardList className="w-4 h-4 text-[#1663e6]" />;
    }
  };

  return (
    <div
      className={`relative overflow-hidden bg-[#0e345c] select-none ${
        compact ? 'rounded-2xl h-[300px] sm:h-[316px]' : 'rounded-2xl h-[520px] sm:h-[600px] lg:h-[650px]'
      }`}
    >
      {/* Zoomable Satellite + Heat Overlay Layer */}
      <motion.div
        animate={{ scale: zoom }}
        transition={{ type: 'spring', stiffness: 260, damping: 28 }}
        className="absolute inset-0"
        style={{ transformOrigin: 'center center' }}
      >
        <img
          src={MEDIA_ASSETS.vizagHeatmapAerial}
          alt="Visakhapatnam satellite civic heatmap"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#0b2244]/15 pointer-events-none" />

        {/* Dynamic Radial Heat Zones derived from filtered complaints */}
        {complaints.map((c) => {
          const meta = getPriorityMeta(c.priority);
          const size =
            c.priority === 'Critical'
              ? compact
                ? 170
                : 250
              : c.priority === 'High'
                ? compact
                  ? 135
                  : 205
                : compact
                  ? 105
                  : 165;
          const opacity =
            c.priority === 'Critical' ? 0.72 : c.priority === 'High' ? 0.6 : 0.46;

          const shouldPulse = c.priority === 'Critical' || c.priority === 'High';
          return (
            <div
              key={`heat-${c.id}`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none ${
                shouldPulse ? 'animate-hotspot-pulse' : ''
              }`}
              style={{
                left: `${c.coordinates.x}%`,
                top: `${c.coordinates.y}%`,
                width: `${size}px`,
                height: `${size}px`,
                background: `radial-gradient(circle, rgba(${meta.heatRgb},${opacity}) 0%, rgba(${meta.heatRgb},${opacity * 0.52}) 38%, rgba(234,179,8,${opacity * 0.2}) 66%, transparent 78%)`,
                mixBlendMode: 'screen',
              }}
            />
          );
        })}

        {/* Visakhapatnam City Anchor Pin */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 inline-flex items-center gap-1.5 bg-[#0b2244]/85 text-white px-2.5 py-1 rounded-lg shadow-md border border-white/20"
          style={{ left: compact ? '48%' : '42%', top: compact ? '72%' : '70%' }}
        >
          <MapPin className="w-3.5 h-3.5 text-white shrink-0" />
          <span className="text-xs font-bold whitespace-nowrap">Visakhapatnam</span>
        </div>

        {/* Clickable Zone Complaint Markers */}
        {complaints.slice(0, compact ? 4 : 12).map((c, idx) => {
          const meta = getPriorityMeta(c.priority);
          const isSelected = selectedId === c.id;
          const isHotspot = c.priority === 'Critical' || c.priority === 'High';
          return (
            <motion.button
              key={c.id}
              type="button"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.28, delay: Math.min(idx * 0.045, 0.35), ease: [0.16, 1, 0.3, 1] }}
              onClick={() => setSelectedId(isSelected ? null : c.id)}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group flex items-center gap-2 focus:outline-none cursor-pointer"
              style={{ left: `${c.coordinates.x}%`, top: `${c.coordinates.y}%` }}
              aria-label={`${c.area}: ${c.title} (${c.priority})`}
            >
              <span className="relative flex items-center justify-center">
                {isHotspot && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full animate-marker-ring pointer-events-none"
                    style={{ backgroundColor: meta.dot }}
                  />
                )}
                <span
                  className={`relative w-4 h-4 rounded-full border-2 border-white shadow-[0_2px_10px_rgba(0,0,0,0.45)] flex items-center justify-center transition-transform ${
                    isSelected ? 'scale-125' : 'group-hover:scale-125'
                  }`}
                  style={{ backgroundColor: meta.dot }}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                </span>
              </span>
              <span className="bg-[#0b2244]/88 group-hover:bg-[#0b2244] text-white text-[11px] font-semibold px-2.5 py-1 rounded-md shadow-md whitespace-nowrap transition-colors">
                {compact ? `${c.area} (${c.priority === 'Critical' ? 'Critical Zone' : `${c.priority} Priority`})` : c.area}
              </span>
            </motion.button>
          );
        })}
      </motion.div>

      {/* Top Overlay Header + Priority Legend */}
      <div className="absolute top-0 left-0 right-0 p-4 sm:p-5 flex flex-wrap items-start justify-between gap-3 bg-gradient-to-b from-[#0b2244]/70 via-[#0b2244]/25 to-transparent pointer-events-none z-20">
        <div className="flex items-start gap-2.5 text-white">
          <MapPin className="w-6 h-6 mt-0.5 shrink-0" />
          <div>
            <h2 className={`font-bold leading-tight ${compact ? 'text-lg' : 'text-xl sm:text-2xl'}`}>
              Vizag Civic Heatmap
            </h2>
            <p className="text-xs text-white/85 mt-0.5">
              {compact ? 'Priority zones across the city' : 'Civic issues and priority zones across Visakhapatnam'}
            </p>
          </div>
        </div>

        {/* Legend bar matching Image 1 & 4 */}
        <div className="bg-[#0b2244]/82 backdrop-blur-sm border border-white/15 rounded-full px-3.5 py-1.5 flex items-center gap-3 text-[11.5px] font-semibold text-white">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-full bg-[#e11d2e]" />
            Critical
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-full bg-[#f57c00]" />
            High
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-full bg-[#eab308]" />
            Medium
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span className="w-2.5 h-2.5 rounded-full bg-[#16a34a]" />
            Low
          </span>
        </div>
      </div>

      {/* Left Zoom Controls (Full Heatmap Mode) */}
      {!compact && (
        <div className="absolute left-4 top-24 z-20 flex flex-col gap-2">
          <div className="bg-[#0b2244]/90 border border-white/20 rounded-xl overflow-hidden shadow-lg flex flex-col">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2, +(z + 0.2).toFixed(1)))}
              aria-label="Zoom in map"
              className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/15 border-b border-white/15 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, +(z - 0.2).toFixed(1)))}
              aria-label="Zoom out map"
              className="w-9 h-9 flex items-center justify-center text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setSelectedId(null);
            }}
            aria-label="Center map"
            className="w-9 h-9 rounded-xl bg-[#0b2244]/90 border border-white/20 text-white hover:bg-white/15 flex items-center justify-center shadow-lg transition-colors cursor-pointer"
          >
            <Crosshair className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Selected Complaint Details Popup Card (Matches Image 1) */}
      <AnimatePresence>
        {!compact && selectedComplaint && (
          <motion.div
            key={selectedComplaint.id}
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-20 left-16 right-4 sm:left-1/2 sm:-translate-x-1/2 sm:right-auto sm:w-[360px] z-30 bg-[#0b2244]/95 backdrop-blur-md border border-[#3b6bb0]/70 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-4 text-white"
          >
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close complaint popup"
              className="absolute top-3 right-3 w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-start gap-3 pr-6">
              <img
                src={selectedComplaint.imageUrl}
                alt={selectedComplaint.title}
                referrerPolicy="no-referrer"
                className="w-20 h-16 rounded-lg object-cover border border-white/20 shrink-0 bg-[#143361]"
              />
              <div className="min-w-0">
                <h3 className="text-sm font-bold leading-snug text-white truncate">
                  {selectedComplaint.title}
                </h3>
                <p className="text-xs text-white/80 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span className="truncate">{selectedComplaint.area}</span>
                </p>
                <span
                  className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                  style={{ backgroundColor: getPriorityMeta(selectedComplaint.priority).dot }}
                >
                  {selectedComplaint.priority}
                </span>
              </div>
            </div>

            <div className="mt-3.5 pt-3 border-t border-white/15 flex items-end justify-between gap-3">
              <div className="space-y-1 text-xs text-white/85 tabular-nums">
                <p className="flex items-center gap-1.5">
                  <ClipboardList className="w-3.5 h-3.5 text-[#7eb3ff]" />
                  <span>{selectedComplaint.reportsCount} Complaints</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#7eb3ff]" />
                  <span>Since {selectedComplaint.sinceDate}</span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => onViewComplaintDetails?.(selectedComplaint)}
                className="px-3.5 py-1.5 rounded-full border border-white/35 bg-white/10 hover:bg-white/20 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>View Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Dashboard Mode Footer */}
      {compact && (
        <div className="absolute bottom-3.5 left-4 right-4 z-20 flex items-center justify-between">
          <div className="w-8 h-8 rounded-full bg-[#0b2244]/75 text-white flex flex-col items-center justify-center text-[9px] font-bold border border-white/20">
            <Navigation className="w-3.5 h-3.5 fill-white" />
            <span className="leading-none -mt-0.5">N</span>
          </div>

          {onViewFullMap && (
            <button
              type="button"
              onClick={onViewFullMap}
              className="px-4 py-2 rounded-full bg-[#0b2244]/90 hover:bg-[#0b2244] border border-white/25 text-xs font-semibold text-white inline-flex items-center gap-2 shadow-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>View Full Map</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Full Heatmap Mode Scale + Bottom Category Summary Bar (Matches Image 1) */}
      {!compact && (
        <div className="absolute bottom-3.5 left-4 right-4 z-20 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-3">
          <div className="px-2.5 py-1 rounded-md bg-[#0b2244]/75 border border-white/25 text-[11px] font-semibold text-white tabular-nums shrink-0">
            {zoom > 1.3 ? '1 km' : '2 km'}
          </div>

          <div className="w-full sm:flex-1 max-w-4xl bg-white/95 backdrop-blur-md border border-[#dce7f5] rounded-2xl shadow-lg px-3 py-2 flex items-center gap-2 overflow-x-auto civic-scroll">
            {CATEGORY_STATS_BASE.map((item) => {
              const active = activeCategoryFilter === item.filterValue;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => onCategoryQuickFilter?.(item.filterValue)}
                  className={`flex items-center gap-2.5 px-3 py-1.5 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-[#e9f2fe] ring-1 ring-[#1663e6]/40' : 'hover:bg-[#f1f6fc]'
                  }`}
                >
                  <div className="w-7 h-7 rounded-lg bg-[#f3f8fe] flex items-center justify-center shrink-0">
                    {categoryIcon(item.filterValue)}
                  </div>
                  <div className="text-left leading-tight">
                    <p className="text-[11px] font-medium text-[#5b6e87]">{item.shortLabel}</p>
                    <p className="text-base font-extrabold text-[#0b2244] tabular-nums">{item.count}</p>
                  </div>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                if (onCategoryQuickFilter) onCategoryQuickFilter('Roads & Potholes');
              }}
              aria-label="Filter roads category"
              className="w-9 h-9 rounded-full bg-[#0b2244] hover:bg-[#1663e6] text-white flex items-center justify-center shrink-0 ml-auto transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
