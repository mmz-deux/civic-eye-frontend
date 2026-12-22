import { ComplaintCategory, PriorityLevel } from '../types/civic';

export function generateComplaintId(): string {
  const num = Math.floor(1000 + Math.random() * 8999);
  return `CIV-2026-${num}`;
}

export function formatReadableDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTimestampNow(): string {
  const now = new Date();
  const datePart = now.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart} - ${timePart}`;
}

export function getPriorityMeta(priority: PriorityLevel): {
  dot: string;
  bg: string;
  text: string;
  border: string;
  heatRgb: string;
} {
  switch (priority) {
    case 'Critical':
      return {
        dot: '#e11d2e',
        bg: 'bg-[#e11d2e]',
        text: 'text-[#e11d2e]',
        border: 'border-[#e11d2e]/25',
        heatRgb: '225, 29, 46',
      };
    case 'High':
      return {
        dot: '#f57c00',
        bg: 'bg-[#f57c00]',
        text: 'text-[#d96900]',
        border: 'border-[#f57c00]/25',
        heatRgb: '245, 124, 0',
      };
    case 'Medium':
      return {
        dot: '#eab308',
        bg: 'bg-[#eab308]',
        text: 'text-[#a16207]',
        border: 'border-[#eab308]/30',
        heatRgb: '234, 179, 8',
      };
    case 'Low':
      return {
        dot: '#16a34a',
        bg: 'bg-[#16a34a]',
        text: 'text-[#15803d]',
        border: 'border-[#16a34a]/25',
        heatRgb: '22, 163, 74',
      };
  }
}

export function getCategoryDepartment(category: ComplaintCategory): {
  department: string;
  officer: string;
  phone: string;
} {
  switch (category) {
    case 'Roads & Potholes':
      return {
        department: 'GVMC Road Engineering Wing',
        officer: 'M. Ramesh, Ward Supervisor',
        phone: '+91 891-2746301',
      };
    case 'Waste Management':
      return {
        department: 'GVMC Sanitation & Solid Waste',
        officer: 'K. Lakshmi Narayana, Inspector',
        phone: '+91 891-2746314',
      };
    case 'Water Supply':
      return {
        department: 'GVMC Water Works Department',
        officer: 'P. Venkatesh, Assistant Engineer',
        phone: '+91 891-2746328',
      };
    case 'Drainage':
      return {
        department: 'GVMC Underground Drainage Cell',
        officer: 'S. Anand Kumar, Junior Engineer',
        phone: '+91 891-2746342',
      };
    case 'Electrical Problems':
      return {
        department: 'GVMC Street Lighting & APEPDCL',
        officer: 'V. Prasad Rao, Line Officer',
        phone: '+91 891-2746359',
      };
    case 'Environmental Issues':
      return {
        department: 'GVMC Urban Forestry & Parks',
        officer: 'R. Padmavathi, Environment Officer',
        phone: '+91 891-2746370',
      };
  }
}

export function validateEmailOrPhone(value: string): boolean {
  const trimmed = value.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^[0-9]{10}$/;
  return emailRegex.test(trimmed) || phoneRegex.test(trimmed);
}

export function validateEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/**
 * Lightweight client-side keyword similarity preview used exclusively
 * for the frontend demonstration when a citizen drafts a complaint.
 */
export function computeDemoSimilarity(text: string, candidateText: string): number {
  const normalize = (str: string) =>
    str
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2);

  const wordsA = new Set(normalize(text));
  const wordsB = new Set(normalize(candidateText));
  if (wordsA.size === 0 || wordsB.size === 0) return 0;

  let overlap = 0;
  wordsA.forEach((w) => {
    if (wordsB.has(w)) overlap++;
  });
  const ratio = overlap / Math.max(Math.min(wordsA.size, wordsB.size), 1);
  return Math.min(96, Math.round(42 + ratio * 52));
}
