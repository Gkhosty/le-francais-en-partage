import { api, API_BASE } from './api';
import { todayInParis } from './format';

export type PdfAction = 'print' | 'download' | 'tab' | 'embedded' | 'other';
export type RequestedAction = 'consult' | 'open' | 'print' | 'download';

export interface StatsOverview {
  period: { from: string; to: string };
  collectingSince: number | null;
  totals: { count: number; visitors: number; documents: number; bots: number };
  actions: { action: PdfAction; label: string; count: number }[];
  devices: { device: string; label: string; count: number }[];
  sources: { source: string | null; label: string; count: number }[];
  countries: { country: string | null; count: number }[];
  daily: { day: string; count: number; visitors: number; pageViews: number }[];
  documents: {
    file: string;
    id: string | null;
    title: string;
    folder: string;
    count: number;
    visitors: number;
    actions: Record<PdfAction, number>;
    requested: Record<RequestedAction, number>;
  }[];
  folders: { folder: string; count: number; documents: number }[];
  requested: {
    pageViews: number;
    clicks: number;
    visitors: number;
    actions: { action: RequestedAction; label: string; count: number }[];
    pages: { path: string; label: string; count: number; visitors: number }[];
  };
}

export interface Period {
  from: string;
  to: string;
}

export const PRESETS: { label: string; days: number }[] = [
  { label: '7 jours', days: 7 },
  { label: '30 jours', days: 30 },
  { label: '90 jours', days: 90 },
  { label: '12 mois', days: 365 },
];

export function presetPeriod(days: number): Period {
  return { from: todayInParis(-(days - 1)), to: todayInParis() };
}

function query(period: Period, extra: Record<string, string> = {}): string {
  return new URLSearchParams({ from: period.from, to: period.to, ...extra }).toString();
}

export function fetchStats(period: Period): Promise<StatsOverview> {
  return api<StatsOverview>(`/stats?${query(period)}`);
}

export function exportHref(period: Period, type: 'documents' | 'daily' | 'pages' | 'events'): string {
  return `${API_BASE}/stats/export?${query(period, { type })}`;
}

/** Tous les jours de la période, y compris ceux sans donnée (affichés à zéro). */
export function fillDays(period: Period, daily: StatsOverview['daily']): StatsOverview['daily'] {
  const byDay = new Map(daily.map((d) => [d.day, d]));
  const out: StatsOverview['daily'] = [];
  const end = Date.parse(`${period.to}T00:00:00Z`);
  for (let t = Date.parse(`${period.from}T00:00:00Z`); t <= end; t += 86_400_000) {
    const day = new Date(t).toISOString().slice(0, 10);
    out.push(byDay.get(day) ?? { day, count: 0, visitors: 0, pageViews: 0 });
  }
  return out;
}

export function formatDay(day: string): string {
  const [y, m, d] = day.split('-');
  return `${d}/${m}/${y}`;
}

export const nf = new Intl.NumberFormat('fr-FR');
