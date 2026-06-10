import type { NodeType } from '@/types';

export interface ColorScheme {
  bg: string;
  border: string;
  text: string;
  accent: string;
}

const COLOR_PRESETS: Record<string, ColorScheme> = {
  indigo: { bg: 'bg-indigo-950/70', border: 'border-indigo-700', text: 'text-indigo-100', accent: 'text-indigo-400' },
  purple: { bg: 'bg-purple-950/70', border: 'border-purple-700', text: 'text-purple-100', accent: 'text-purple-400' },
  blue: { bg: 'bg-blue-950/70', border: 'border-blue-700', text: 'text-blue-100', accent: 'text-blue-400' },
  emerald: { bg: 'bg-emerald-950/70', border: 'border-emerald-700', text: 'text-emerald-100', accent: 'text-emerald-400' },
  red: { bg: 'bg-rose-950/70', border: 'border-rose-700', text: 'text-rose-100', accent: 'text-rose-400' },
  slate: { bg: 'bg-slate-900/70', border: 'border-slate-700', text: 'text-slate-100', accent: 'text-slate-400' },
};

export function getColorScheme(preset?: string): ColorScheme {
  return COLOR_PRESETS[preset ?? 'blue'] ?? COLOR_PRESETS.blue;
}

export function getNodeTypeColor(type?: NodeType): string {
  switch (type) {
    case 'primary': return 'indigo';
    case 'input': return 'purple';
    case 'process': return 'blue';
    case 'output': return 'emerald';
    case 'database': return 'red';
    default: return 'blue';
  }
}

export function getStatusBadge(status?: string): { label: string; className: string } {
  switch (status) {
    case 'completed': return { label: 'Hoàn thành', className: 'bg-emerald-950 text-emerald-300 border-emerald-800' };
    case 'active': return { label: 'Đang thực hiện', className: 'bg-blue-950 text-blue-300 border-blue-800' };
    case 'review': return { label: 'Đang xét duyệt', className: 'bg-amber-950 text-amber-300 border-amber-800' };
    case 'draft': return { label: 'Bản nháp', className: 'bg-slate-800 text-slate-300 border-slate-700' };
    default: return { label: 'N/A', className: 'bg-slate-800 text-slate-400 border-slate-700' };
  }
}

export function getCoverGradient(preset?: string): string {
  switch (preset) {
    case 'indigo': return 'from-indigo-600 via-indigo-900 to-slate-950';
    case 'purple': return 'from-purple-600 via-purple-900 to-slate-950';
    case 'emerald': return 'from-emerald-600 via-emerald-900 to-slate-950';
    case 'blue': return 'from-blue-600 via-blue-900 to-slate-950';
    case 'red': return 'from-rose-600 via-rose-900 to-slate-950';
    default: return 'from-slate-700 via-slate-900 to-slate-950';
  }
}
