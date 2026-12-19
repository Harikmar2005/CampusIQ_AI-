import type { ShapeKind } from './types.ts';

export interface DiagramPalette {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  ink: string;
  muted: string;
  primary: string;
  primarySoft: string;
  secondary: string;
  secondarySoft: string;
  tertiary: string;
  tertiarySoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  grid: string;
}

export const LIGHT_PALETTE: DiagramPalette = {
  bg: '#ffffff',
  surface: '#f8fafc',
  surfaceAlt: '#f1f5f9',
  border: '#cbd5e1',
  ink: '#0f172a',
  muted: '#475569',
  primary: '#2563eb',
  primarySoft: '#dbeafe',
  secondary: '#0d9488',
  secondarySoft: '#ccfbf1',
  tertiary: '#7c3aed',
  tertiarySoft: '#ede9fe',
  warning: '#d97706',
  warningSoft: '#fef3c7',
  danger: '#dc2626',
  dangerSoft: '#fee2e2',
  grid: '#e2e8f0',
};

export const DARK_PALETTE: DiagramPalette = {
  bg: '#0f172a',
  surface: '#1e293b',
  surfaceAlt: '#263348',
  border: '#475569',
  ink: '#f8fafc',
  muted: '#94a3b8',
  primary: '#60a5fa',
  primarySoft: '#1e3a8a',
  secondary: '#2dd4bf',
  secondarySoft: '#134e4a',
  tertiary: '#a78bfa',
  tertiarySoft: '#3b0764',
  warning: '#fbbf24',
  warningSoft: '#78350f',
  danger: '#f87171',
  dangerSoft: '#7f1d1d',
  grid: '#334155',
};

export function getPalette(theme: 'light' | 'dark' = 'light'): DiagramPalette {
  return theme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;
}

export function escapeXml(value: string | number | null | undefined): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function polygonPoints(
  cx: number,
  cy: number,
  radius: number,
  sides: number,
  startAngleDeg = -90,
): string {
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const rad = ((startAngleDeg + (i * 360) / sides) * Math.PI) / 180;
    const x = cx + radius * Math.cos(rad);
    const y = cy + radius * Math.sin(rad);
    pts.push(`${round2(x)},${round2(y)}`);
  }
  return pts.join(' ');
}

export function starPoints(cx: number, cy: number, outerR: number, innerR: number, spikes = 5): string {
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const rad = ((-90 + (i * 180) / spikes) * Math.PI) / 180;
    pts.push(`${round2(cx + r * Math.cos(rad))},${round2(cy + r * Math.sin(rad))}`);
  }
  return pts.join(' ');
}

export function pieArcPath(
  cx: number,
  cy: number,
  r: number,
  startAngleDeg: number,
  endAngleDeg: number,
): string {
  const sweep = endAngleDeg - startAngleDeg;
  if (sweep >= 359.99) {
    return `M ${round2(cx)} ${round2(cy - r)} A ${round2(r)} ${round2(r)} 0 1 1 ${round2(cx - 0.01)} ${round2(cy - r)} Z`;
  }
  const startRad = ((startAngleDeg - 90) * Math.PI) / 180;
  const endRad = ((endAngleDeg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${round2(cx)} ${round2(cy)} L ${round2(x1)} ${round2(y1)} A ${round2(r)} ${round2(r)} 0 ${largeArc} 1 ${round2(x2)} ${round2(y2)} Z`;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function niceMax(rawMax: number): number {
  if (rawMax <= 0 || !Number.isFinite(rawMax)) return 10;
  const exp = Math.floor(Math.log10(rawMax));
  const frac = rawMax / Math.pow(10, exp);
  let niceFrac = 10;
  if (frac <= 1) niceFrac = 1;
  else if (frac <= 2) niceFrac = 2;
  else if (frac <= 2.5) niceFrac = 2.5;
  else if (frac <= 5) niceFrac = 5;
  else if (frac <= 7.5) niceFrac = 7.5;
  return Math.ceil(niceFrac * Math.pow(10, exp));
}

export function seriesColor(
  palette: DiagramPalette,
  key: 'primary' | 'secondary' | 'tertiary' | undefined,
  index: number,
): string {
  if (key === 'primary') return palette.primary;
  if (key === 'secondary') return palette.secondary;
  if (key === 'tertiary') return palette.tertiary;
  const list = [palette.primary, palette.secondary, palette.tertiary, palette.warning, palette.danger];
  return list[index % list.length];
}

export function sliceColors(palette: DiagramPalette): string[] {
  return [
    palette.primary,
    palette.secondary,
    palette.tertiary,
    palette.warning,
    '#0ea5e9',
    '#10b981',
    '#ec4899',
    '#64748b',
  ];
}

export function computeUnfoldedPunches(
  punches: Array<{ shape: 'circle' | 'square' | 'triangle' | 'diamond'; x: number; y: number; r?: number }>,
  folds: Array<'right_to_left' | 'bottom_to_top' | 'left_to_right' | 'top_to_bottom' | 'diag_tl_br'>,
  upToStepsFromEnd: number,
): Array<{ shape: 'circle' | 'square' | 'triangle' | 'diamond'; x: number; y: number; r: number }> {
  let pts = punches.map((p) => ({ shape: p.shape, x: p.x, y: p.y, r: p.r ?? 6 }));
  const reverseFolds = [...folds].reverse().slice(0, upToStepsFromEnd);
  for (const fold of reverseFolds) {
    const mirrored: typeof pts = [];
    for (const p of pts) {
      if (fold === 'right_to_left' || fold === 'left_to_right') {
        mirrored.push(p, { ...p, x: 100 - p.x });
      } else if (fold === 'bottom_to_top' || fold === 'top_to_bottom') {
        mirrored.push(p, { ...p, y: 100 - p.y });
      } else if (fold === 'diag_tl_br') {
        mirrored.push(p, { ...p, x: p.y, y: p.x });
      }
    }
    // Deduplicate identical positions within tolerance
    const unique: typeof pts = [];
    for (const m of mirrored) {
      if (!unique.some((u) => Math.abs(u.x - m.x) < 1.5 && Math.abs(u.y - m.y) < 1.5)) {
        unique.push(m);
      }
    }
    pts = unique;
  }
  return pts;
}

export function dotOffsets(count: number, radius = 13): Array<{ dx: number; dy: number }> {
  const n = Math.max(0, Math.min(8, Math.floor(count)));
  if (n === 0) return [];
  if (n === 1) return [{ dx: 0, dy: 0 }];
  if (n === 2) return [{ dx: -radius * 0.55, dy: 0 }, { dx: radius * 0.55, dy: 0 }];
  if (n === 3) {
    return [
      { dx: 0, dy: -radius * 0.55 },
      { dx: -radius * 0.55, dy: radius * 0.45 },
      { dx: radius * 0.55, dy: radius * 0.45 },
    ];
  }
  if (n === 4) {
    const d = radius * 0.5;
    return [
      { dx: -d, dy: -d },
      { dx: d, dy: -d },
      { dx: -d, dy: d },
      { dx: d, dy: d },
    ];
  }
  const out: Array<{ dx: number; dy: number }> = [];
  for (let i = 0; i < n; i++) {
    const rad = ((-90 + (i * 360) / n) * Math.PI) / 180;
    out.push({ dx: round2(radius * 0.65 * Math.cos(rad)), dy: round2(radius * 0.65 * Math.sin(rad)) });
  }
  return out;
}

export function shapeDisplayName(shape: ShapeKind): string {
  return shape.replace(/_/g, ' ');
}

export function safeImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/images/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function buildAltTextForSpec(spec: { generator: string; title: string }): string {
  const map: Record<string, string> = {
    SHAPE_SERIES: 'Non-verbal shape sequence diagram',
    TRANSFORM_VIEW: 'Spatial transformation diagram showing mirror, water, or rotation view',
    PAPER_FOLD_CUT: 'Paper folding and punch cut diagram',
    EMBEDDED_COUNT: 'Composite geometric counting figure',
    CUBE_NET_DICE: 'Cube and dice visualization',
    DATA_TABLE: 'Structured data table',
    BAR_CHART: 'Bar graph chart',
    LINE_CHART: 'Line graph chart',
    PIE_CHART: 'Pie chart breakdown',
    HISTOGRAM: 'Frequency distribution histogram',
    MIXED_CHART: 'Combined bar and line chart',
    SEATING_DIAGRAM: 'Seating arrangement diagram',
    BLOOD_TREE: 'Family blood relation tree diagram',
    DIRECTION_MAP: 'Directional path and displacement map',
    VENN_DIAGRAM: 'Venn diagram with set regions',
    RANKING_LINE: 'Linear ranking order diagram',
    GEOMETRY_FIGURE: 'Labeled geometry and mensuration figure',
    PROBABILITY_TREE: 'Branching probability tree diagram',
    FLOW_NETWORK: 'Structured flow and relationship diagram',
  };
  const prefix = map[spec.generator] ?? 'Aptitude diagram';
  return `${prefix}: ${spec.title}`;
}
