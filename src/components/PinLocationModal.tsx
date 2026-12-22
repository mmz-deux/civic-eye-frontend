import React, { useEffect, useRef, useState } from 'react';
import {
  Compass,
  Crosshair,
  Globe,
  Map as MapIcon,
  MapPin,
  Minus,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../assets/media';
import { VIZAG_LOCATIONS } from '../data/mockData';

export interface SelectedLocationResult {
  area: string;
  address: string;
  lat: number;
  lng: number;
  x: number;
  y: number;
}

interface PinLocationModalProps {
  isOpen: boolean;
  initialLocation: SelectedLocationResult;
  onClose: () => void;
  onConfirm: (loc: SelectedLocationResult) => void;
}

function nearestVizagPlace(x: number, y: number) {
  let best = VIZAG_LOCATIONS[1];
  let bestDist = Infinity;
  for (const loc of VIZAG_LOCATIONS.slice(1)) {
    const dist = Math.hypot(loc.x - x, loc.y - y);
    if (dist < bestDist) {
      bestDist = dist;
      best = loc;
    }
  }
  return best;
}

export const PinLocationModal: React.FC<PinLocationModalProps> = ({
  isOpen,
  initialLocation,
  onClose,
  onConfirm,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [pinPos, setPinPos] = useState<{ x: number; y: number }>({
    x: initialLocation.x || 48,
    y: initialLocation.y || 58,
  });
  const [selected, setSelected] = useState<SelectedLocationResult>(initialLocation);
  const [zoom, setZoom] = useState(1);
  const [mapStyle, setMapStyle] = useState<'street' | 'satellite'>('street');
  const [locating, setLocating] = useState(false);
  const [dragging, setDragging] = useState(false);

  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setSelected(initialLocation);
      setPinPos({ x: initialLocation.x, y: initialLocation.y });
      setSearchTerm('');
      setZoom(1);
    }
  }, [initialLocation, isOpen]);

  if (!isOpen) return null;

  const updateFromCoords = (clientX: number, clientY: number) => {
    const rect = mapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const rawX = ((clientX - rect.left) / rect.width) * 100;
    const rawY = ((clientY - rect.top) / rect.height) * 100;
    const clampedX = Math.max(8, Math.min(90, rawX));
    const clampedY = Math.max(12, Math.min(86, rawY));
    setPinPos({ x: clampedX, y: clampedY });

    const nearest = nearestVizagPlace(clampedX, clampedY);
    const lat = +(17.65 + (1 - clampedY / 100) * 0.2).toFixed(4);
    const lng = +(83.18 + (clampedX / 100) * 0.22).toFixed(4);
    setSelected({
      area: nearest.name,
      address: nearest.address,
      lat,
      lng,
      x: clampedX,
      y: clampedY,
    });
  };

  const handleUseCurrentLocation = () => {
    setLocating(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = +pos.coords.latitude.toFixed(4);
          const lng = +pos.coords.longitude.toFixed(4);
          setPinPos({ x: 48, y: 56 });
          setSelected({
            area: 'Dwaraka Nagar',
            address: `Pinned via GPS (${lat}, ${lng}) — Visakhapatnam, AP`,
            lat,
            lng,
            x: 48,
            y: 56,
          });
          setLocating(false);
        },
        () => {
          // Graceful fallback to Dwaraka Nagar demo spot
          const fallback = VIZAG_LOCATIONS[1];
          setPinPos({ x: 48, y: 56 });
          setSelected({
            area: fallback.name,
            address: fallback.address,
            lat: fallback.lat,
            lng: fallback.lng,
            x: 48,
            y: 56,
          });
          setLocating(false);
        },
        { timeout: 3500 },
      );
    } else {
      const fallback = VIZAG_LOCATIONS[1];
      setPinPos({ x: 48, y: 56 });
      setSelected({
        area: fallback.name,
        address: fallback.address,
        lat: fallback.lat,
        lng: fallback.lng,
        x: 48,
        y: 56,
      });
      setLocating(false);
    }
  };

  const filteredSuggestions =
    searchTerm.trim().length > 0
      ? VIZAG_LOCATIONS.slice(1).filter(
          (l) =>
            l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            l.address.toLowerCase().includes(searchTerm.toLowerCase()),
        )
      : [];

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-[#0b2244]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
    >
      <div className="bg-white w-full max-w-4xl rounded-2xl border border-[#dce7f5] shadow-[0_24px_60px_-16px_rgba(11,34,68,0.32)] overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-[#e8f0fa]">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-full bg-[#fef2f2] flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5 text-[#e11d2e]" />
            </div>
            <div>
              <h2 id="pin-modal-title" className="text-lg font-bold text-[#0b2244] leading-tight">
                Pin Location on Map
              </h2>
              <p className="text-xs text-[#5b6e87] mt-0.5">
                Search or drag the marker to pinpoint the exact issue
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full hover:bg-[#f1f6fc] flex items-center justify-center text-[#5b6e87] hover:text-[#0b2244] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Interactive Map Area */}
        <div className="relative flex-1 min-h-[380px] sm:min-h-[430px] overflow-hidden bg-[#d8eef8]">
          {/* Search + Use My Current Location floating bar */}
          <div className="absolute top-4 left-4 right-4 z-20 flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#7b90aa] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search address, street, landmark or ward in Visakhapatnam..."
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-[#dce7f5] shadow-sm text-sm text-[#0b2244] placeholder:text-[#7b90aa] focus:outline-none focus:border-[#1663e6] focus:ring-2 focus:ring-[#1663e6]/20"
              />
              {filteredSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-12 bg-white border border-[#dce7f5] rounded-xl shadow-lg overflow-hidden z-30">
                  {filteredSuggestions.map((loc) => (
                    <button
                      key={loc.name}
                      type="button"
                      onClick={() => {
                        setPinPos({ x: loc.x, y: loc.y });
                        setSelected({
                          area: loc.name,
                          address: loc.address,
                          lat: loc.lat,
                          lng: loc.lng,
                          x: loc.x,
                          y: loc.y,
                        });
                        setSearchTerm('');
                      }}
                      className="w-full px-4 py-2.5 text-left hover:bg-[#f1f6fc] border-b border-[#edf3fa] last:border-b-0 transition-colors cursor-pointer"
                    >
                      <p className="text-sm font-semibold text-[#0b2244]">{loc.name}</p>
                      <p className="text-xs text-[#5b6e87]">{loc.address}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={locating}
              className="h-11 px-4 rounded-xl bg-white border border-[#dce7f5] hover:border-[#1663e6] text-sm font-semibold text-[#0b2244] shadow-sm inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <Crosshair className="w-4 h-4 text-[#1663e6]" />
              <span>{locating ? 'Locating...' : 'Use My Current Location'}</span>
            </button>
          </div>

          {/* Right side map controls */}
          <div className="absolute right-4 top-20 z-20 flex flex-col gap-2">
            <div className="bg-white border border-[#dce7f5] rounded-xl shadow-sm flex flex-col overflow-hidden">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.2).toFixed(1)))}
                aria-label="Zoom in"
                className="w-9 h-9 flex items-center justify-center text-[#0b2244] hover:bg-[#f1f6fc] border-b border-[#e8f0fa] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, +(z - 0.2).toFixed(1)))}
                aria-label="Zoom out"
                className="w-9 h-9 flex items-center justify-center text-[#0b2244] hover:bg-[#f1f6fc] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setPinPos({ x: 48, y: 58 });
              }}
              aria-label="Reset map center"
              className="w-9 h-9 rounded-xl bg-white border border-[#dce7f5] shadow-sm flex items-center justify-center text-[#0b2244] hover:bg-[#f1f6fc] cursor-pointer"
            >
              <Compass className="w-4 h-4 text-[#e11d2e]" />
            </button>

            <div className="bg-white border border-[#dce7f5] rounded-xl shadow-sm flex flex-col overflow-hidden">
              <button
                type="button"
                onClick={() => setMapStyle('satellite')}
                aria-label="Satellite view"
                className={`w-9 h-9 flex items-center justify-center border-b border-[#e8f0fa] cursor-pointer ${
                  mapStyle === 'satellite' ? 'bg-[#1663e6] text-white' : 'text-[#0b2244] hover:bg-[#f1f6fc]'
                }`}
              >
                <Globe className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setMapStyle('street')}
                aria-label="Street map view"
                className={`w-9 h-9 flex items-center justify-center cursor-pointer ${
                  mapStyle === 'street' ? 'bg-[#1663e6] text-white' : 'text-[#0b2244] hover:bg-[#f1f6fc]'
                }`}
              >
                <MapIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Clickable / Draggable Map Surface */}
          <div
            ref={mapRef}
            onClick={(e) => updateFromCoords(e.clientX, e.clientY)}
            onPointerMove={(e) => {
              if (dragging) updateFromCoords(e.clientX, e.clientY);
            }}
            onPointerUp={() => setDragging(false)}
            onPointerLeave={() => setDragging(false)}
            className="w-full h-full min-h-[380px] sm:min-h-[430px] relative cursor-crosshair select-none overflow-hidden"
          >
            <div
              className="absolute inset-0 transition-transform duration-200 ease-out"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
            >
              <img
                src={
                  mapStyle === 'street'
                    ? MEDIA_ASSETS.vizagStreetMapBase
                    : MEDIA_ASSETS.vizagHeatmapAerial
                }
                alt="Interactive Visakhapatnam location picker map"
                draggable={false}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />

              {/* Subtle geographic area reference labels */}
              {[
                { label: 'Dwaraka Nagar', x: 24, y: 63 },
                { label: 'Gajuwaka', x: 30, y: 79 },
                { label: 'Madhurawada', x: 64, y: 34 },
                { label: 'RK Beach', x: 56, y: 74 },
              ].map((lbl) => (
                <span
                  key={lbl.label}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                    mapStyle === 'satellite'
                      ? 'bg-[#0b2244]/75 text-white'
                      : 'bg-white/85 text-[#334b67] border border-[#dbe6f4]/70'
                  }`}
                  style={{ left: `${lbl.x}%`, top: `${lbl.y}%` }}
                >
                  {lbl.label}
                </span>
              ))}
            </div>

            {/* Draggable Red Pin & Selected Location Callout */}
            <div
              className="absolute z-10 -translate-x-1/2 -translate-y-full pointer-events-auto"
              style={{ left: `${pinPos.x}%`, top: `${pinPos.y}%` }}
              onPointerDown={(e) => {
                e.stopPropagation();
                setDragging(true);
              }}
            >
              {/* Floating Tooltip matching Image 8 */}
              <div className="mb-2 -translate-x-1/2 left-1/2 relative w-60 bg-white border border-[#dce7f5] rounded-xl shadow-[0_12px_30px_-10px_rgba(11,34,68,0.28)] px-3.5 py-2.5 pointer-events-none">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0b2244]">
                  <MapPin className="w-3.5 h-3.5 text-[#e11d2e] shrink-0" />
                  <span>Selected Location</span>
                </div>
                <p className="text-[11.5px] font-medium text-[#2c435f] mt-1 leading-snug">
                  {selected.address}
                </p>
                <p className="text-[11px] text-[#7b90aa] mt-1">
                  Drag pin or click map to refine exact spot
                </p>
              </div>

              {/* Pin Target */}
              <div className="flex flex-col items-center cursor-grab active:cursor-grabbing">
                <div className="w-10 h-10 rounded-full bg-[#e11d2e] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(225,29,46,0.45)] border-2 border-white">
                  <MapPin className="w-5 h-5 fill-white text-[#e11d2e]" />
                </div>
                <div className="w-5 h-2 rounded-full bg-[#e11d2e]/30 -mt-0.5" />
              </div>
            </div>
          </div>
        </div>

        {/* Footer matching Image 8 */}
        <div className="px-6 py-4 bg-white border-t border-[#e8f0fa] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="bg-[#f4f8fd] border border-[#dce7f5] rounded-xl px-4 py-2 min-w-0 flex-1 max-w-md">
            <p className="text-[11px] font-semibold text-[#5b6e87]">Selected Address</p>
            <p className="text-sm font-semibold text-[#0b2244] truncate">{selected.address}</p>
          </div>

          <div className="flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full bg-[#edf3fa] hover:bg-[#e1ebf6] text-sm font-semibold text-[#0b2244] transition-colors cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirm(selected)}
              className="px-6 py-2.5 rounded-full bg-[#0b2244] hover:bg-[#133361] text-sm font-semibold text-white transition-colors shadow-sm cursor-pointer whitespace-nowrap"
            >
              Confirm Pin Location
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
