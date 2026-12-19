import {
  buildAltTextForSpec,
  computeUnfoldedPunches,
  dotOffsets,
  escapeXml,
  getPalette,
  niceMax,
  pieArcPath,
  polygonPoints,
  round2,
  seriesColor,
  sliceColors,
  starPoints,
  type DiagramPalette,
} from './geometryMath.ts';
import type {
  BarChartData,
  BloodTreeData,
  CubeNetDiceData,
  DataTableData,
  DirectionMapData,
  EmbeddedCountData,
  FlowNetworkData,
  GeometryFigureData,
  HistogramData,
  LineChartData,
  MixedChartData,
  PaperFoldCutData,
  PieChartData,
  ProbabilityTreeData,
  RankingLineData,
  SeatingDiagramData,
  ShapeKind,
  ShapeSeriesData,
  TransformViewData,
  VennDiagramData,
  VisualDiagramSpec,
} from './types.ts';

export interface RenderedSvgDiagram {
  viewBox: string;
  width: number;
  height: number;
  altText: string;
  svgMarkup: string;
}

function shapeMarkup(
  kind: ShapeKind,
  cx: number,
  cy: number,
  size: number,
  fill: 'solid' | 'outline' | 'striped' | 'accent' | undefined,
  palette: DiagramPalette,
  rotation = 0,
  sides?: number,
): string {
  const strokeColor = fill === 'accent' ? palette.primary : palette.ink;
  const fillColor =
    fill === 'solid'
      ? palette.ink
      : fill === 'accent'
        ? palette.primarySoft
        : fill === 'striped'
          ? palette.secondarySoft
          : 'none';
  const sw = 2.2;
  const tf = rotation ? ` transform="rotate(${round2(rotation)} ${round2(cx)} ${round2(cy)})"` : '';
  const r = size / 2;

  let body = '';
  if (kind === 'circle') {
    body = `<circle cx="${cx}" cy="${cy}" r="${round2(r)}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${sw}" />`;
  } else if (kind === 'ring') {
    body = `<circle cx="${cx}" cy="${cy}" r="${round2(r)}" fill="none" stroke="${strokeColor}" stroke-width="${sw * 1.4}" /><circle cx="${cx}" cy="${cy}" r="${round2(r * 0.45)}" fill="${palette.bg}" stroke="${strokeColor}" stroke-width="1.5" />`;
  } else if (kind === 'dot') {
    body = `<circle cx="${cx}" cy="${cy}" r="${round2(r * 0.45)}" fill="${fill === 'accent' ? palette.primary : palette.ink}" />`;
  } else if (kind === 'square') {
    body = `<rect x="${round2(cx - r * 0.85)}" y="${round2(cy - r * 0.85)}" width="${round2(size * 0.85)}" height="${round2(size * 0.85)}" rx="2" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${sw}" />`;
  } else if (kind === 'triangle') {
    body = `<polygon points="${polygonPoints(cx, cy, r, sides && sides >= 3 ? sides : 3)}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round" />`;
  } else if (kind === 'diamond') {
    body = `<polygon points="${round2(cx)},${round2(cy - r)} ${round2(cx + r * 0.82)},${round2(cy)} ${round2(cx)},${round2(cy + r)} ${round2(cx - r * 0.82)},${round2(cy)}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round" />`;
  } else if (kind === 'pentagon') {
    body = `<polygon points="${polygonPoints(cx, cy, r, 5)}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round" />`;
  } else if (kind === 'hexagon') {
    body = `<polygon points="${polygonPoints(cx, cy, r, 6)}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round" />`;
  } else if (kind === 'star') {
    body = `<polygon points="${starPoints(cx, cy, r, r * 0.45, 5)}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />`;
  } else if (kind === 'cross') {
    const t = r * 0.3;
    body = `<path d="M ${round2(cx - t)} ${round2(cy - r)} H ${round2(cx + t)} V ${round2(cy - t)} H ${round2(cx + r)} V ${round2(cy + t)} H ${round2(cx + t)} V ${round2(cy + r)} H ${round2(cx - t)} V ${round2(cy + t)} H ${round2(cx - r)} V ${round2(cy - t)} H ${round2(cx - t)} Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />`;
  } else if (kind === 'arrow') {
    body = `<path d="M ${round2(cx)} ${round2(cy - r)} L ${round2(cx + r * 0.72)} ${round2(cy - r * 0.1)} H ${round2(cx + r * 0.25)} V ${round2(cy + r)} H ${round2(cx - r * 0.25)} V ${round2(cy - r * 0.1)} H ${round2(cx - r * 0.72)} Z" fill="${fill === 'outline' ? 'none' : fill === 'accent' ? palette.primary : palette.ink}" stroke="${strokeColor}" stroke-width="1.8" stroke-linejoin="round" />`;
  } else if (kind === 'semicircle') {
    body = `<path d="M ${round2(cx - r)} ${round2(cy + r * 0.25)} A ${round2(r)} ${round2(r)} 0 0 1 ${round2(cx + r)} ${round2(cy + r * 0.25)} Z" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${sw}" stroke-linejoin="round" />`;
  }
  return `<g${tf}>${body}</g>`;
}

function headerBar(title: string, width: number, palette: DiagramPalette): string {
  return `<text x="20" y="26" font-family="system-ui, -apple-system, sans-serif" font-size="13.5" font-weight="700" fill="${palette.ink}">${escapeXml(title)}</text><line x1="20" y1="36" x2="${width - 20}" y2="36" stroke="${palette.grid}" stroke-width="1" />`;
}

function renderShapeSeries(spec: ShapeSeriesData, p: DiagramPalette): { w: number; h: number; body: string } {
  const cols = spec.columns ?? Math.min(spec.cells.length, 5);
  const rows = Math.ceil(spec.cells.length / Math.max(cols, 1));
  const cellW = 104;
  const cellH = 104;
  const gap = 12;
  const w = Math.max(360, cols * cellW + (cols - 1) * gap + 48);
  const h = rows * cellH + (rows - 1) * gap + 72;
  const startX = (w - (cols * cellW + (cols - 1) * gap)) / 2;
  const startY = 52;

  const cellsSvg = spec.cells
    .map((cell, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const x = startX + c * (cellW + gap);
      const y = startY + r * (cellH + gap);
      const cx = x + cellW / 2;
      const cy = y + cellH / 2 - (cell.label ? 6 : 0);
      const boxStroke = cell.isMissing ? p.primary : cell.highlight ? p.warning : p.border;
      const dash = cell.isMissing ? ' stroke-dasharray="5 4"' : '';
      const boxFill = cell.isMissing ? p.primarySoft : p.surface;

      let inner = '';
      if (cell.isMissing) {
        inner = `<text x="${cx}" y="${cy + 9}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="28" font-weight="700" fill="${p.primary}">?</text>`;
      } else {
        const size = 48 * (cell.scale ?? 1);
        inner = shapeMarkup(cell.shape, cx, cy, size, cell.fill ?? 'outline', p, cell.rotation ?? 0, cell.sides);
        if (cell.innerShape) {
          inner += shapeMarkup(cell.innerShape, cx, cy, size * 0.42, 'accent', p, cell.rotation ?? 0);
        }
        if (cell.dots && cell.dots > 0) {
          inner += dotOffsets(cell.dots, 20)
            .map((d) => `<circle cx="${round2(cx + d.dx)}" cy="${round2(cy + d.dy)}" r="3.2" fill="${p.danger}" />`)
            .join('');
        }
      }
      const lbl = cell.label
        ? `<text x="${cx}" y="${y + cellH - 10}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="${p.muted}">${escapeXml(cell.label)}</text>`
        : '';
      return `<rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="10" fill="${boxFill}" stroke="${boxStroke}" stroke-width="1.6"${dash} />${inner}${lbl}`;
    })
    .join('');

  return { w, h, body: headerBar(spec.title, w, p) + cellsSvg };
}

function renderTransformView(spec: TransformViewData, p: DiagramPalette): { w: number; h: number; body: string } {
  const w = 520;
  const h = 220;
  const boxS = 128;
  const lx = 58;
  const rx = w - 58 - boxS;
  const by = 60;

  const drawElements = (ox: number, oy: number) =>
    spec.elements
      .map((el) => {
        const ex = ox + (el.x / 100) * boxS;
        const ey = oy + (el.y / 100) * boxS;
        return shapeMarkup(el.shape, ex, ey, el.size ?? 24, el.fill ?? 'outline', p, el.rotation ?? 0);
      })
      .join('');

  const glyphSvg = spec.glyph
    ? `<text x="${lx + boxS / 2}" y="${by + boxS / 2 + 12}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="30" font-weight="700" fill="${p.ink}">${escapeXml(spec.glyph)}</text>`
    : '';

  const axis =
    spec.mode === 'mirror_vertical'
      ? `<line x1="${w / 2}" y1="${by - 8}" x2="${w / 2}" y2="${by + boxS + 8}" stroke="${p.primary}" stroke-width="2.5" stroke-dasharray="6 4" /><text x="${w / 2}" y="${by - 14}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="${p.primary}">Mirror Line</text>`
      : spec.mode === 'water_horizontal'
        ? `<line x1="${lx}" y1="${by + boxS + 14}" x2="${rx + boxS}" y2="${by + boxS + 14}" stroke="${p.secondary}" stroke-width="2.5" stroke-dasharray="6 4" /><text x="${w / 2}" y="${by + boxS + 28}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="${p.secondary}">Water Surface</text>`
        : `<text x="${w / 2}" y="${by + boxS / 2 - 4}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="${p.primary}">${spec.mode === 'rotation_cw' ? `Rotate ${spec.angleDeg ?? 90}° CW` : 'Reflect Diagonal'}</text><text x="${w / 2}" y="${by + boxS / 2 + 16}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="20" fill="${p.primary}">→</text>`;

  const target = `<rect x="${rx}" y="${by}" width="${boxS}" height="${boxS}" rx="10" fill="${p.primarySoft}" stroke="${p.primary}" stroke-width="1.6" stroke-dasharray="5 4" /><text x="${rx + boxS / 2}" y="${by + boxS / 2 + 10}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="34" font-weight="700" fill="${p.primary}">?</text><text x="${rx + boxS / 2}" y="${by + boxS + 18}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="${p.muted}">Result</text>`;

  return {
    w,
    h,
    body:
      headerBar(spec.title, w, p) +
      `<rect x="${lx}" y="${by}" width="${boxS}" height="${boxS}" rx="10" fill="${p.surface}" stroke="${p.border}" stroke-width="1.6" />` +
      drawElements(lx, by) +
      glyphSvg +
      `<text x="${lx + boxS / 2}" y="${by + boxS + 18}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="${p.muted}">${escapeXml(spec.sourceLabel ?? 'Original')}</text>` +
      axis +
      target,
  };
}

function renderPaperFoldCut(spec: PaperFoldCutData, p: DiagramPalette): { w: number; h: number; body: string } {
  const w = 520;
  const h = 195;
  const s = 100;
  const y = 62;
  const totalSteps = Math.max(2, spec.folds.length + 1);
  const gap = 36;
  const startX = (w - (totalSteps * s + (totalSteps - 1) * gap)) / 2;

  let body = headerBar(spec.title, w, p);
  for (let i = 0; i < totalSteps; i++) {
    const x = startX + i * (s + gap);
    body += `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="4" fill="${p.surface}" stroke="${p.border}" stroke-width="1.6" />`;
    if (i < spec.folds.length) {
      const f = spec.folds[i];
      if (f === 'right_to_left' || f === 'left_to_right') {
        body += `<line x1="${x + s / 2}" y1="${y}" x2="${x + s / 2}" y2="${y + s}" stroke="${p.primary}" stroke-width="1.8" stroke-dasharray="4 3" />`;
      } else if (f === 'bottom_to_top' || f === 'top_to_bottom') {
        body += `<line x1="${x}" y1="${y + s / 2}" x2="${x + s}" y2="${y + s / 2}" stroke="${p.primary}" stroke-width="1.8" stroke-dasharray="4 3" />`;
      } else {
        body += `<line x1="${x}" y1="${y}" x2="${x + s}" y2="${y + s}" stroke="${p.primary}" stroke-width="1.8" stroke-dasharray="4 3" />`;
      }
      body += `<text x="${x + s / 2}" y="${y + s + 17}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" fill="${p.muted}">Fold ${i + 1}: ${escapeXml(f.replace(/_/g, ' '))}</text>`;
      body += `<text x="${x + s + gap / 2}" y="${y + s / 2 + 6}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="18" fill="${p.primary}">→</text>`;
    } else {
      for (const punch of spec.punches) {
        const px = x + (punch.x / 100) * s;
        const py = y + (punch.y / 100) * s;
        body += shapeMarkup(punch.shape, px, py, (punch.r ?? 7) * 2, 'solid', p, 0);
      }
      body += `<text x="${x + s / 2}" y="${y + s + 17}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" font-weight="600" fill="${p.primary}">Punch (${computeUnfoldedPunches(spec.punches, spec.folds, 0).length} cut)</text>`;
    }
  }
  return { w, h, body };
}

function renderEmbeddedCount(spec: EmbeddedCountData, p: DiagramPalette): { w: number; h: number; body: string } {
  const w = 440;
  const h = 230;
  let body = headerBar(spec.title, w, p);
  const cx = w / 2;

  if (spec.mode === 'triangle_subdivide') {
    const topX = cx;
    const topY = 58;
    const leftX = 115;
    const rightX = 325;
    const baseY = 195;
    body += `<polygon points="${topX},${topY} ${leftX},${baseY} ${rightX},${baseY}" fill="${p.surface}" stroke="${p.ink}" stroke-width="2" />`;
    const levels = spec.levels ?? 1;
    for (let i = 1; i < levels; i++) {
      const t = i / levels;
      const ly = topY + (baseY - topY) * t;
      const lx = topX - (topX - leftX) * t;
      const rx = topX + (rightX - topX) * t;
      body += `<line x1="${round2(lx)}" y1="${round2(ly)}" x2="${round2(rx)}" y2="${round2(ly)}" stroke="${p.primary}" stroke-width="1.6" />`;
    }
    const splits = spec.verticalSplits ?? 1;
    for (let i = 1; i <= splits; i++) {
      const bx = leftX + ((rightX - leftX) * i) / (splits + 1);
      body += `<line x1="${topX}" y1="${topY}" x2="${round2(bx)}" y2="${baseY}" stroke="${p.ink}" stroke-width="1.6" />`;
    }
  } else {
    const rows = spec.rows ?? 3;
    const cols = spec.cols ?? 3;
    const cell = Math.min(44, Math.floor(136 / Math.max(rows, cols)));
    const gw = cols * cell;
    const gh = rows * cell;
    const sx = (w - gw) / 2;
    const sy = 56 + (140 - gh) / 2;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = sx + c * cell;
        const y = sy + r * cell;
        body += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${p.surface}" stroke="${p.ink}" stroke-width="1.5" />`;
        if (spec.diagonals) {
          body += `<line x1="${x}" y1="${y}" x2="${x + cell}" y2="${y + cell}" stroke="${p.primary}" stroke-width="1.1" />`;
          body += `<line x1="${x + cell}" y1="${y}" x2="${x}" y2="${y + cell}" stroke="${p.primary}" stroke-width="1.1" />`;
        }
      }
    }
  }
  if (spec.caption) {
    body += `<text x="${cx}" y="${h - 10}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" fill="${p.muted}">${escapeXml(spec.caption)}</text>`;
  }
  return { w, h, body };
}

function renderCubeNetDice(spec: CubeNetDiceData, p: DiagramPalette): { w: number; h: number; body: string } {
  const w = 500;
  const h = 215;
  let body = headerBar(spec.title, w, p);

  if (spec.mode === 'dice_views' && spec.views) {
    const count = spec.views.length;
    const gap = 36;
    const dw = 104;
    const sx = (w - (count * dw + (count - 1) * gap)) / 2;
    spec.views.forEach((v, idx) => {
      const ox = sx + idx * (dw + gap) + dw / 2;
      const oy = 112;
      body += `<polygon points="${ox},${oy - 44} ${ox + 42},${oy - 22} ${ox},${oy} ${ox - 42},${oy - 22}" fill="${p.primarySoft}" stroke="${p.ink}" stroke-width="1.8" stroke-linejoin="round" />`;
      body += `<polygon points="${ox - 42},${oy - 22} ${ox},${oy} ${ox},${oy + 48} ${ox - 42},${oy + 24}" fill="${p.surface}" stroke="${p.ink}" stroke-width="1.8" stroke-linejoin="round" />`;
      body += `<polygon points="${ox + 42},${oy - 22} ${ox},${oy} ${ox},${oy + 48} ${ox + 42},${oy + 24}" fill="${p.surfaceAlt}" stroke="${p.ink}" stroke-width="1.8" stroke-linejoin="round" />`;
      body += `<text x="${ox}" y="${oy - 17}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="${p.ink}">${escapeXml(v.top)}</text>`;
      body += `<text x="${ox - 21}" y="${oy + 18}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="${p.ink}">${escapeXml(v.front)}</text>`;
      body += `<text x="${ox + 21}" y="${oy + 18}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="${p.ink}">${escapeXml(v.right)}</text>`;
      body += `<text x="${ox}" y="${oy + 70}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="${p.muted}">${escapeXml(v.label)}</text>`;
    });
  } else if (spec.mode === 'cube_net' && spec.netFaces) {
    const s = 48;
    const ox = (w - 4 * s) / 2;
    const oy = 52;
    const drawFace = (gx: number, gy: number, label: string, fill: string) =>
      `<rect x="${ox + gx * s}" y="${oy + gy * s}" width="${s}" height="${s}" fill="${fill}" stroke="${p.ink}" stroke-width="1.8" /><text x="${ox + gx * s + s / 2}" y="${oy + gy * s + s / 2 + 6}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" font-weight="700" fill="${p.ink}">${escapeXml(label)}</text>`;
    body += drawFace(1, 0, spec.netFaces.top, p.primarySoft);
    spec.netFaces.middle.forEach((f, i) => {
      body += drawFace(i, 1, f, i % 2 === 0 ? p.surface : p.surfaceAlt);
    });
    body += drawFace(1, 2, spec.netFaces.bottom, p.secondarySoft);
  } else {
    const n = Math.min(6, Math.max(2, spec.cubeN ?? 3));
    const s = Math.floor(110 / n);
    const ox = w / 2 - (n * s) / 2;
    const oy = 68;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        body += `<rect x="${ox + c * s}" y="${oy + r * s}" width="${s}" height="${s}" fill="${p.primarySoft}" stroke="${p.ink}" stroke-width="1.4" />`;
      }
    }
    body += `<text x="${w / 2}" y="${oy + n * s + 22}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="600" fill="${p.ink}">${n} × ${n} × ${n} cube (${escapeXml(spec.paintedFaces ?? 'all faces painted')})</text>`;
  }
  return { w, h, body };
}

function renderDataTable(spec: DataTableData, p: DiagramPalette): { w: number; h: number; body: string } {
  const cols = spec.headers.length;
  const rows = spec.rows.length;
  const colW = Math.max(76, Math.min(130, Math.floor(520 / Math.max(cols, 1))));
  const w = Math.max(440, cols * colW + 40);
  const rowH = 30;
  const headH = 34;
  const h = 56 + headH + rows * rowH + (spec.footnote ? 24 : 12);
  const sx = (w - cols * colW) / 2;
  const sy = 50;

  let body = headerBar(spec.title + (spec.unit ? ` (${spec.unit})` : ''), w, p);
  body += `<rect x="${sx}" y="${sy}" width="${cols * colW}" height="${headH}" rx="4" fill="${p.primarySoft}" stroke="${p.border}" stroke-width="1" />`;
  spec.headers.forEach((hd, ci) => {
    body += `<text x="${sx + ci * colW + colW / 2}" y="${sy + 21}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11.5" font-weight="700" fill="${p.ink}">${escapeXml(hd)}</text>`;
  });
  spec.rows.forEach((row, ri) => {
    const ry = sy + headH + ri * rowH;
    body += `<rect x="${sx}" y="${ry}" width="${cols * colW}" height="${rowH}" fill="${ri % 2 === 0 ? p.bg : p.surface}" stroke="${p.grid}" stroke-width="1" />`;
    row.forEach((val, ci) => {
      const isHi = spec.highlightCell && spec.highlightCell.row === ri && spec.highlightCell.col === ci;
      if (isHi) {
        body += `<rect x="${sx + ci * colW + 1}" y="${ry + 1}" width="${colW - 2}" height="${rowH - 2}" fill="${p.warningSoft}" />`;
      }
      body += `<text x="${sx + ci * colW + colW / 2}" y="${ry + 19}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11.5" font-weight="${ci === 0 || isHi ? '700' : '500'}" fill="${isHi ? p.warning : p.ink}">${escapeXml(val)}</text>`;
    });
  });
  if (spec.footnote) {
    body += `<text x="${sx}" y="${h - 10}" font-family="system-ui, sans-serif" font-size="10.5" fill="${p.muted}">${escapeXml(spec.footnote)}</text>`;
  }
  return { w, h, body };
}

function renderBarChart(spec: BarChartData, p: DiagramPalette): { w: number; h: number; body: string } {
  const w = 540;
  const h = 250;
  const padL = 56;
  const padR = 24;
  const padT = 56;
  const padB = 50;
  const cw = w - padL - padR;
  const ch = h - padT - padB;
  const allVals = spec.series.flatMap((s) => s.values);
  const maxV = niceMax(Math.max(...allVals, 1));
  let body = headerBar(spec.title, w, p);

  for (let i = 0; i <= 4; i++) {
    const val = (maxV * i) / 4;
    const gy = padT + ch - (val / maxV) * ch;
    body += `<line x1="${padL}" y1="${round2(gy)}" x2="${w - padR}" y2="${round2(gy)}" stroke="${p.grid}" stroke-width="1" />`;
    body += `<text x="${padL - 8}" y="${round2(gy + 4)}" text-anchor="end" font-family="system-ui, sans-serif" font-size="10.5" fill="${p.muted}">${round2(val)}</text>`;
  }

  const groupW = cw / Math.max(spec.categories.length, 1);
  const sCount = Math.max(spec.series.length, 1);
  const barW = Math.min(34, (groupW * 0.72) / sCount);

  spec.categories.forEach((cat, ci) => {
    const gx = padL + ci * groupW + (groupW - barW * sCount) / 2;
    spec.series.forEach((s, si) => {
      const val = s.values[ci] ?? 0;
      const bh = (val / maxV) * ch;
      const bx = gx + si * barW;
      const by = padT + ch - bh;
      const col = seriesColor(p, s.colorKey, si);
      body += `<rect x="${round2(bx)}" y="${round2(by)}" width="${round2(barW - 2)}" height="${round2(bh)}" rx="3" fill="${col}" />`;
      if (spec.showValues !== false) {
        body += `<text x="${round2(bx + (barW - 2) / 2)}" y="${round2(by - 5)}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9.5" font-weight="600" fill="${p.ink}">${val}</text>`;
      }
    });
    body += `<text x="${round2(padL + ci * groupW + groupW / 2)}" y="${padT + ch + 18}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" fill="${p.ink}">${escapeXml(cat)}</text>`;
  });

  if (spec.series.length > 1) {
    let lx = padL;
    spec.series.forEach((s, si) => {
      const col = seriesColor(p, s.colorKey, si);
      body += `<rect x="${lx}" y="${h - 19}" width="10" height="10" rx="2" fill="${col}" /><text x="${lx + 14}" y="${h - 10}" font-family="system-ui, sans-serif" font-size="10.5" fill="${p.muted}">${escapeXml(s.name)}</text>`;
      lx += 24 + s.name.length * 6.8;
    });
  }
  return { w, h, body };
}

function renderLineChart(spec: LineChartData, p: DiagramPalette): { w: number; h: number; body: string } {
  const w = 540;
  const h = 250;
  const padL = 56;
  const padR = 28;
  const padT = 56;
  const padB = 50;
  const cw = w - padL - padR;
  const ch = h - padT - padB;
  const maxV = niceMax(Math.max(...spec.series.flatMap((s) => s.values), 1));
  let body = headerBar(spec.title, w, p);

  for (let i = 0; i <= 4; i++) {
    const val = (maxV * i) / 4;
    const gy = padT + ch - (val / maxV) * ch;
    body += `<line x1="${padL}" y1="${round2(gy)}" x2="${w - padR}" y2="${round2(gy)}" stroke="${p.grid}" stroke-width="1" />`;
    body += `<text x="${padL - 8}" y="${round2(gy + 4)}" text-anchor="end" font-family="system-ui, sans-serif" font-size="10.5" fill="${p.muted}">${round2(val)}</text>`;
  }

  const step = spec.categories.length > 1 ? cw / (spec.categories.length - 1) : cw;
  spec.categories.forEach((cat, ci) => {
    body += `<text x="${round2(padL + ci * step)}" y="${padT + ch + 18}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" fill="${p.ink}">${escapeXml(cat)}</text>`;
  });

  spec.series.forEach((s, si) => {
    const col = seriesColor(p, s.colorKey, si);
    const pts = s.values.map((v, i) => `${round2(padL + i * step)},${round2(padT + ch - (v / maxV) * ch)}`);
    body += `<polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round" />`;
    s.values.forEach((v, i) => {
      const px = padL + i * step;
      const py = padT + ch - (v / maxV) * ch;
      body += `<circle cx="${round2(px)}" cy="${round2(py)}" r="4" fill="${p.bg}" stroke="${col}" stroke-width="2.2" />`;
      if (spec.showValues !== false) {
        body += `<text x="${round2(px)}" y="${round2(py - 9 - si * 2)}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9.5" font-weight="600" fill="${col}">${v}</text>`;
      }
    });
  });

  if (spec.series.length > 1) {
    let lx = padL;
    spec.series.forEach((s, si) => {
      const col = seriesColor(p, s.colorKey, si);
      body += `<line x1="${lx}" y1="${h - 14}" x2="${lx + 14}" y2="${h - 14}" stroke="${col}" stroke-width="2.5" /><text x="${lx + 18}" y="${h - 10}" font-family="system-ui, sans-serif" font-size="10.5" fill="${p.muted}">${escapeXml(s.name)}</text>`;
      lx += 30 + s.name.length * 6.8;
    });
  }
  return { w, h, body };
}

function renderPieChart(spec: PieChartData, p: DiagramPalette): { w: number; h: number; body: string } {
  const w = 520;
  const h = 240;
  const cx = 148;
  const cy = 140;
  const r = 78;
  const total = spec.slices.reduce((acc, s) => acc + s.value, 0) || 1;
  const cols = sliceColors(p);
  let body = headerBar(spec.title, w, p);
  let angle = 0;
  spec.slices.forEach((sl, i) => {
    const sweep = (sl.value / total) * 360;
    const col = cols[i % cols.length];
    body += `<path d="${pieArcPath(cx, cy, r, angle, angle + sweep)}" fill="${col}" stroke="${p.bg}" stroke-width="2" />`;
    const ly = 72 + i * 24;
    body += `<rect x="268" y="${ly - 10}" width="12" height="12" rx="3" fill="${col}" />`;
    const pct = round2((sl.value / total) * 100);
    body += `<text x="288" y="${ly}" font-family="system-ui, sans-serif" font-size="11.5" font-weight="600" fill="${p.ink}">${escapeXml(sl.label)}: ${escapeXml(sl.display ?? `${pct}%`)}</text>`;
    angle += sweep;
  });
  if (spec.totalLabel) {
    body += `<text x="${cx}" y="${h - 8}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="${p.muted}">${escapeXml(spec.totalLabel)}</text>`;
  }
  return { w, h, body };
}

function renderHistogram(spec: HistogramData, p: DiagramPalette): { w: number; h: number; body: string } {
  const w = 520;
  const h = 240;
  const padL = 52;
  const padR = 24;
  const padT = 54;
  const padB = 46;
  const cw = w - padL - padR;
  const ch = h - padT - padB;
  const maxF = niceMax(Math.max(...spec.bins.map((b) => b.frequency), 1));
  const bw = cw / Math.max(spec.bins.length, 1);
  let body = headerBar(spec.title, w, p);
  for (let i = 0; i <= 4; i++) {
    const val = (maxF * i) / 4;
    const gy = padT + ch - (val / maxF) * ch;
    body += `<line x1="${padL}" y1="${round2(gy)}" x2="${w - padR}" y2="${round2(gy)}" stroke="${p.grid}" stroke-width="1" />`;
    body += `<text x="${padL - 8}" y="${round2(gy + 4)}" text-anchor="end" font-family="system-ui, sans-serif" font-size="10.5" fill="${p.muted}">${round2(val)}</text>`;
  }
  spec.bins.forEach((b, i) => {
    const bh = (b.frequency / maxF) * ch;
    const bx = padL + i * bw;
    const by = padT + ch - bh;
    body += `<rect x="${round2(bx)}" y="${round2(by)}" width="${round2(bw)}" height="${round2(bh)}" fill="${p.secondary}" stroke="${p.bg}" stroke-width="1.5" />`;
    body += `<text x="${round2(bx + bw / 2)}" y="${round2(by - 5)}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10" font-weight="700" fill="${p.ink}">${b.frequency}</text>`;
    body += `<text x="${round2(bx + bw / 2)}" y="${padT + ch + 18}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" fill="${p.ink}">${escapeXml(b.range)}</text>`;
  });
  return { w, h, body };
}

function renderMixedChart(spec: MixedChartData, p: DiagramPalette): { w: number; h: number; body: string } {
  const w = 560;
  const h = 255;
  const padL = 52;
  const padR = 52;
  const padT = 54;
  const padB = 50;
  const cw = w - padL - padR;
  const ch = h - padT - padB;
  const maxB = niceMax(Math.max(...spec.barValues, 1));
  const maxL = niceMax(Math.max(...spec.lineValues, 1));
  const step = cw / Math.max(spec.categories.length, 1);
  let body = headerBar(spec.title, w, p);
  for (let i = 0; i <= 4; i++) {
    const gy = padT + ch - (i / 4) * ch;
    body += `<line x1="${padL}" y1="${round2(gy)}" x2="${w - padR}" y2="${round2(gy)}" stroke="${p.grid}" stroke-width="1" />`;
    body += `<text x="${padL - 8}" y="${round2(gy + 4)}" text-anchor="end" font-family="system-ui, sans-serif" font-size="10" fill="${p.primary}">${round2((maxB * i) / 4)}</text>`;
    body += `<text x="${w - padR + 8}" y="${round2(gy + 4)}" text-anchor="start" font-family="system-ui, sans-serif" font-size="10" fill="${p.warning}">${round2((maxL * i) / 4)}</text>`;
  }
  const linePts: string[] = [];
  spec.categories.forEach((cat, i) => {
    const cx = padL + i * step + step / 2;
    const bh = (spec.barValues[i] / maxB) * ch;
    const bw = Math.min(34, step * 0.52);
    body += `<rect x="${round2(cx - bw / 2)}" y="${round2(padT + ch - bh)}" width="${round2(bw)}" height="${round2(bh)}" rx="3" fill="${p.primarySoft}" stroke="${p.primary}" stroke-width="1.5" />`;
    body += `<text x="${round2(cx)}" y="${round2(padT + ch - bh - 4)}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9.5" fill="${p.primary}">${spec.barValues[i]}</text>`;
    linePts.push(`${round2(cx)},${round2(padT + ch - (spec.lineValues[i] / maxL) * ch)}`);
    body += `<text x="${round2(cx)}" y="${padT + ch + 18}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" fill="${p.ink}">${escapeXml(cat)}</text>`;
  });
  body += `<polyline points="${linePts.join(' ')}" fill="none" stroke="${p.warning}" stroke-width="2.5" />`;
  spec.categories.forEach((_, i) => {
    const cx = padL + i * step + step / 2;
    const py = padT + ch - (spec.lineValues[i] / maxL) * ch;
    body += `<circle cx="${round2(cx)}" cy="${round2(py)}" r="4" fill="${p.bg}" stroke="${p.warning}" stroke-width="2.2" />`;
  });
  body += `<rect x="${padL}" y="${h - 19}" width="10" height="10" rx="2" fill="${p.primary}" /><text x="${padL + 14}" y="${h - 10}" font-family="system-ui, sans-serif" font-size="10.5" fill="${p.muted}">${escapeXml(spec.barLabel)}</text>`;
  body += `<line x1="${padL + 180}" y1="${h - 14}" x2="${padL + 196}" y2="${h - 14}" stroke="${p.warning}" stroke-width="2.5" /><text x="${padL + 200}" y="${h - 10}" font-family="system-ui, sans-serif" font-size="10.5" fill="${p.muted}">${escapeXml(spec.lineLabel)}</text>`;
  return { w, h, body };
}

function renderSeating(spec: SeatingDiagramData, p: DiagramPalette): { w: number; h: number; body: string } {
  const w = 500;
  const h = spec.mode === 'circular' ? 245 : 190;
  let body = headerBar(spec.title, w, p);
  if (spec.mode === 'circular') {
    const cx = w / 2;
    const cy = 134;
    const r = 74;
    body += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${p.surface}" stroke="${p.border}" stroke-width="2" stroke-dasharray="4 3" />`;
    body += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" fill="${p.muted}">${escapeXml(spec.facing === 'outward' ? 'Facing Out' : 'Facing Center')}</text>`;
    spec.seats.forEach((s, i) => {
      const ang = ((-90 + (i * 360) / spec.seats.length) * Math.PI) / 180;
      const sx = cx + r * Math.cos(ang);
      const sy = cy + r * Math.sin(ang);
      body += `<circle cx="${round2(sx)}" cy="${round2(sy)}" r="20" fill="${s.highlight ? p.primarySoft : p.bg}" stroke="${s.highlight ? p.primary : p.ink}" stroke-width="1.8" />`;
      body += `<text x="${round2(sx)}" y="${round2(sy + 4)}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="${s.highlight ? p.primary : p.ink}">${escapeXml(s.label)}</text>`;
    });
  } else {
    const count = spec.seats.length;
    const sw = Math.min(64, Math.floor(410 / Math.max(count, 1)));
    const sx = (w - count * sw) / 2;
    const sy = 76;
    spec.seats.forEach((s, i) => {
      const bx = sx + i * sw;
      body += `<rect x="${bx + 3}" y="${sy}" width="${sw - 6}" height="44" rx="8" fill="${s.highlight ? p.primarySoft : p.surface}" stroke="${s.highlight ? p.primary : p.ink}" stroke-width="1.7" />`;
      body += `<text x="${bx + sw / 2}" y="${sy + 26}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12.5" font-weight="700" fill="${p.ink}">${escapeXml(s.label)}</text>`;
      if (s.position) {
        body += `<text x="${bx + sw / 2}" y="${sy + 60}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10" fill="${p.muted}">${escapeXml(s.position)}</text>`;
      }
    });
  }
  if (spec.caption) {
    body += `<text x="${w / 2}" y="${h - 10}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" fill="${p.muted}">${escapeXml(spec.caption)}</text>`;
  }
  return { w, h, body };
}

function renderBloodTree(spec: BloodTreeData, p: DiagramPalette): { w: number; h: number; body: string } {
  const w = 520;
  const h = 235;
  let body = headerBar(spec.title, w, p);
  const pos = (gen: number, col: number) => ({ x: 85 + col * 90, y: 74 + gen * 64 });
  const byId = new Map(spec.nodes.map((n) => [n.id, pos(n.gen, n.col)]));
  spec.edges.forEach((e) => {
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    if (!a || !b) return;
    if (e.relation === 'spouse') {
      body += `<line x1="${a.x}" y1="${a.y - 3}" x2="${b.x}" y2="${b.y - 3}" stroke="${p.danger}" stroke-width="1.6" /><line x1="${a.x}" y1="${a.y + 3}" x2="${b.x}" y2="${b.y + 3}" stroke="${p.danger}" stroke-width="1.6" />`;
    } else {
      body += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${p.muted}" stroke-width="1.8"${e.relation === 'sibling' ? ' stroke-dasharray="4 3"' : ''} />`;
    }
  });
  spec.nodes.forEach((n) => {
    const pt = pos(n.gen, n.col);
    const fill = n.highlight ? p.warningSoft : p.surface;
    const stroke = n.highlight ? p.warning : p.ink;
    if (n.gender === 'F') {
      body += `<circle cx="${pt.x}" cy="${pt.y}" r="20" fill="${fill}" stroke="${stroke}" stroke-width="1.8" />`;
    } else {
      body += `<rect x="${pt.x - 20}" y="${pt.y - 18}" width="40" height="36" rx="${n.gender === 'U' ? 10 : 4}" fill="${fill}" stroke="${stroke}" stroke-width="1.8" />`;
    }
    body += `<text x="${pt.x}" y="${pt.y + 4}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11.5" font-weight="700" fill="${p.ink}">${escapeXml(n.label)}</text>`;
  });
  body += `<text x="20" y="${h - 10}" font-family="system-ui, sans-serif" font-size="10.5" fill="${p.muted}">□ Male   ○ Female   ══ Spouse   — Parent</text>`;
  return { w, h, body };
}

function renderDirectionMap(spec: DirectionMapData, p: DiagramPalette): { w: number; h: number; body: string } {
  const w = 480;
  const h = 240;
  let body = headerBar(spec.title, w, p);
  const xs = spec.points.map((pt) => pt.x);
  const ys = spec.points.map((pt) => pt.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(maxX - minX, 1);
  const spanY = Math.max(maxY - minY, 1);
  const scale = Math.min(280 / spanX, 130 / spanY);
  const ox = w / 2 - ((minX + maxX) / 2) * scale;
  const oy = 138 + ((minY + maxY) / 2) * scale;
  const mapPt = (pt: { x: number; y: number }) => ({ x: round2(ox + pt.x * scale), y: round2(oy - pt.y * scale) });

  // Compass
  body += `<text x="${w - 38}" y="66" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="${p.primary}">N ↑</text>`;
  const mapped = spec.points.map(mapPt);
  for (let i = 0; i < mapped.length - 1; i++) {
    const a = mapped[i];
    const b = mapped[i + 1];
    body += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${p.primary}" stroke-width="2.5" />`;
    if (spec.segmentLabels?.[i]) {
      body += `<text x="${round2((a.x + b.x) / 2)}" y="${round2((a.y + b.y) / 2 - 6)}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" font-weight="600" fill="${p.ink}">${escapeXml(spec.segmentLabels[i])}</text>`;
    }
  }
  if (spec.showDisplacement && mapped.length >= 2) {
    const s = mapped[0];
    const e = mapped[mapped.length - 1];
    body += `<line x1="${s.x}" y1="${s.y}" x2="${e.x}" y2="${e.y}" stroke="${p.danger}" stroke-width="2" stroke-dasharray="5 4" />`;
  }
  mapped.forEach((pt, i) => {
    const isEnd = i === 0 || i === mapped.length - 1;
    body += `<circle cx="${pt.x}" cy="${pt.y}" r="${isEnd ? 6 : 4}" fill="${i === 0 ? p.secondary : i === mapped.length - 1 ? p.danger : p.primary}" />`;
    const lbl = spec.points[i].label ?? (i === 0 ? spec.startLabel : i === mapped.length - 1 ? spec.endLabel : '');
    if (lbl) {
      body += `<text x="${pt.x}" y="${pt.y + 16}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" font-weight="700" fill="${p.ink}">${escapeXml(lbl)}</text>`;
    }
  });
  return { w, h, body };
}

function renderVenn(spec: VennDiagramData, p: DiagramPalette): { w: number; h: number; body: string } {
  const w = 480;
  const h = 235;
  let body = headerBar(spec.title, w, p);
  body += `<rect x="44" y="48" width="${w - 88}" height="168" rx="8" fill="${p.surface}" stroke="${p.border}" stroke-width="1.5" />`;
  if (spec.mode === 'two_set') {
    body += `<circle cx="195" cy="134" r="64" fill="${p.primarySoft}" fill-opacity="0.72" stroke="${p.primary}" stroke-width="2" />`;
    body += `<circle cx="285" cy="134" r="64" fill="${p.secondarySoft}" fill-opacity="0.72" stroke="${p.secondary}" stroke-width="2" />`;
    body += `<text x="155" y="66" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="${p.primary}">${escapeXml(spec.sets[0] ?? 'A')}</text>`;
    body += `<text x="325" y="66" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="${p.secondary}">${escapeXml(spec.sets[1] ?? 'B')}</text>`;
    body += `<text x="172" y="138" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="${p.ink}">${escapeXml(spec.regions.aOnly ?? '')}</text>`;
    body += `<text x="240" y="138" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="${p.ink}">${escapeXml(spec.regions.ab ?? '')}</text>`;
    body += `<text x="308" y="138" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" font-weight="700" fill="${p.ink}">${escapeXml(spec.regions.bOnly ?? '')}</text>`;
  } else {
    body += `<circle cx="205" cy="118" r="52" fill="${p.primarySoft}" fill-opacity="0.6" stroke="${p.primary}" stroke-width="1.8" />`;
    body += `<circle cx="275" cy="118" r="52" fill="${p.secondarySoft}" fill-opacity="0.6" stroke="${p.secondary}" stroke-width="1.8" />`;
    body += `<circle cx="240" cy="160" r="52" fill="${p.tertiarySoft}" fill-opacity="0.6" stroke="${p.tertiary}" stroke-width="1.8" />`;
    body += `<text x="148" y="76" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="${p.primary}">${escapeXml(spec.sets[0] ?? 'A')}</text>`;
    body += `<text x="315" y="76" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="${p.secondary}">${escapeXml(spec.sets[1] ?? 'B')}</text>`;
    body += `<text x="240" y="210" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="${p.tertiary}">${escapeXml(spec.sets[2] ?? 'C')}</text>`;
    const labels: Array<[string, number, number]> = [
      ['aOnly', 186, 108], ['bOnly', 294, 108], ['cOnly', 240, 184],
      ['ab', 240, 106], ['ac', 214, 152], ['bc', 266, 152], ['abc', 240, 134],
    ];
    labels.forEach(([k, x, y]) => {
      if (spec.regions[k] !== undefined) {
        body += `<text x="${x}" y="${y}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11.5" font-weight="700" fill="${p.ink}">${escapeXml(spec.regions[k])}</text>`;
      }
    });
  }
  if (spec.outside !== undefined) {
    body += `<text x="${w - 58}" y="206" text-anchor="end" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="${p.muted}">Neither: ${escapeXml(spec.outside)}</text>`;
  }
  if (spec.universeTotal !== undefined) {
    body += `<text x="54" y="206" font-family="system-ui, sans-serif" font-size="11" font-weight="600" fill="${p.muted}">Total U = ${spec.universeTotal}</text>`;
  }
  return { w, h, body };
}

function renderRankingLine(spec: RankingLineData, p: DiagramPalette): { w: number; h: number; body: string } {
  const w = 520;
  const h = 155;
  let body = headerBar(spec.title, w, p);
  body += `<line x1="48" y1="90" x2="${w - 48}" y2="90" stroke="${p.ink}" stroke-width="2.5" />`;
  body += `<text x="48" y="138" font-family="system-ui, sans-serif" font-size="10.5" fill="${p.muted}">Left / Top End</text>`;
  body += `<text x="${w - 48}" y="138" text-anchor="end" font-family="system-ui, sans-serif" font-size="10.5" fill="${p.muted}">Right / Bottom End</text>`;
  spec.markers.forEach((m) => {
    const mx = 48 + (m.pos / 100) * (w - 96);
    body += `<circle cx="${round2(mx)}" cy="90" r="8" fill="${m.highlight ? p.primary : p.bg}" stroke="${m.highlight ? p.primary : p.ink}" stroke-width="2" />`;
    body += `<text x="${round2(mx)}" y="72" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11.5" font-weight="700" fill="${p.ink}">${escapeXml(m.label)}</text>`;
    if (m.sublabel) {
      body += `<text x="${round2(mx)}" y="114" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" fill="${p.primary}">${escapeXml(m.sublabel)}</text>`;
    }
  });
  return { w, h, body };
}

function renderGeometryFigure(spec: GeometryFigureData, p: DiagramPalette): { w: number; h: number; body: string } {
  const w = 480;
  const h = 230;
  let body = headerBar(spec.title, w, p);
  const l = spec.labels;
  if (spec.mode === 'right_triangle') {
    body += `<polygon points="145,188 335,188 145,68" fill="${p.primarySoft}" stroke="${p.ink}" stroke-width="2" stroke-linejoin="round" />`;
    body += `<rect x="145" y="172" width="16" height="16" fill="none" stroke="${p.ink}" stroke-width="1.4" />`;
    body += `<text x="132" y="132" text-anchor="end" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="${p.ink}">${escapeXml(l.height ?? '')}</text>`;
    body += `<text x="240" y="208" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="${p.ink}">${escapeXml(l.base ?? '')}</text>`;
    body += `<text x="255" y="118" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="${p.primary}">${escapeXml(l.hyp ?? '')}</text>`;
  } else if (spec.mode === 'rectangle') {
    body += `<rect x="120" y="72" width="240" height="114" fill="${p.primarySoft}" stroke="${p.ink}" stroke-width="2" />`;
    body += `<line x1="120" y1="186" x2="360" y2="72" stroke="${p.primary}" stroke-width="1.5" stroke-dasharray="5 4" />`;
    body += `<text x="240" y="206" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="${p.ink}">${escapeXml(l.length ?? '')}</text>`;
    body += `<text x="108" y="132" text-anchor="end" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="${p.ink}">${escapeXml(l.breadth ?? '')}</text>`;
    if (l.diagonal) body += `<text x="240" y="122" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11.5" font-weight="700" fill="${p.primary}">${escapeXml(l.diagonal)}</text>`;
  } else if (spec.mode === 'circle_sector') {
    body += `<circle cx="240" cy="134" r="68" fill="${p.surface}" stroke="${p.ink}" stroke-width="2" />`;
    body += `<path d="${pieArcPath(240, 134, 68, 0, 90)}" fill="${p.primarySoft}" stroke="${p.primary}" stroke-width="2" />`;
    body += `<text x="278" y="118" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="${p.primary}">${escapeXml(l.angle ?? 'θ')}</text>`;
    body += `<text x="240" y="216" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="${p.ink}">${escapeXml(l.radius ?? '')}</text>`;
  } else if (spec.mode === 'cylinder') {
    body += `<rect x="175" y="76" width="130" height="106" fill="${p.primarySoft}" stroke="${p.ink}" stroke-width="1.8" />`;
    body += `<ellipse cx="240" cy="76" rx="65" ry="18" fill="${p.bg}" stroke="${p.ink}" stroke-width="1.8" />`;
    body += `<ellipse cx="240" cy="182" rx="65" ry="18" fill="${p.primarySoft}" stroke="${p.ink}" stroke-width="1.8" />`;
    body += `<text x="240" y="64" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11.5" font-weight="700" fill="${p.ink}">${escapeXml(l.radius ?? '')}</text>`;
    body += `<text x="318" y="132" font-family="system-ui, sans-serif" font-size="11.5" font-weight="700" fill="${p.ink}">${escapeXml(l.height ?? '')}</text>`;
  } else if (spec.mode === 'cone') {
    body += `<polygon points="240,62 170,184 310,184" fill="${p.primarySoft}" stroke="${p.ink}" stroke-width="1.8" />`;
    body += `<ellipse cx="240" cy="184" rx="70" ry="16" fill="${p.surface}" stroke="${p.ink}" stroke-width="1.8" />`;
    body += `<line x1="240" y1="62" x2="240" y2="184" stroke="${p.primary}" stroke-width="1.5" stroke-dasharray="4 3" />`;
    body += `<text x="248" y="128" font-family="system-ui, sans-serif" font-size="11.5" font-weight="700" fill="${p.primary}">${escapeXml(l.height ?? '')}</text>`;
    body += `<text x="275" y="198" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11.5" font-weight="700" fill="${p.ink}">${escapeXml(l.radius ?? '')}</text>`;
  } else if (spec.mode === 'trapezium') {
    body += `<polygon points="170,74 310,74 355,184 125,184" fill="${p.primarySoft}" stroke="${p.ink}" stroke-width="2" />`;
    body += `<line x1="170" y1="74" x2="170" y2="184" stroke="${p.primary}" stroke-width="1.5" stroke-dasharray="4 3" />`;
    body += `<text x="240" y="64" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="${p.ink}">${escapeXml(l.top ?? '')}</text>`;
    body += `<text x="240" y="204" text-anchor="middle" font-family="system-ui, sans-serif" font-size="12" font-weight="700" fill="${p.ink}">${escapeXml(l.base ?? '')}</text>`;
    body += `<text x="176" y="132" font-family="system-ui, sans-serif" font-size="11.5" font-weight="700" fill="${p.primary}">${escapeXml(l.height ?? '')}</text>`;
  } else {
    body += `<line x1="110" y1="184" x2="370" y2="184" stroke="${p.ink}" stroke-width="1.5" />`;
    body += `<line x1="240" y1="54" x2="240" y2="205" stroke="${p.ink}" stroke-width="1.5" />`;
    const pts = spec.points ?? [];
    if (pts.length >= 2) {
      const p1 = { x: 240 + pts[0].x * 16, y: 184 - pts[0].y * 16 };
      const p2 = { x: 240 + pts[1].x * 16, y: 184 - pts[1].y * 16 };
      body += `<line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${p.primary}" stroke-width="2.2" />`;
      body += `<circle cx="${p1.x}" cy="${p1.y}" r="4.5" fill="${p.primary}" /><text x="${p1.x}" y="${p1.y - 8}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" font-weight="700" fill="${p.ink}">${escapeXml(pts[0].label)}</text>`;
      body += `<circle cx="${p2.x}" cy="${p2.y}" r="4.5" fill="${p.primary}" /><text x="${p2.x}" y="${p2.y - 8}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" font-weight="700" fill="${p.ink}">${escapeXml(pts[1].label)}</text>`;
    }
  }
  return { w, h, body };
}

function renderProbabilityTree(spec: ProbabilityTreeData, p: DiagramPalette): { w: number; h: number; body: string } {
  const w = 520;
  const h = 235;
  let body = headerBar(spec.title, w, p);
  const rx = 56;
  const ry = 136;
  body += `<circle cx="${rx}" cy="${ry}" r="18" fill="${p.primarySoft}" stroke="${p.primary}" stroke-width="1.8" />`;
  body += `<text x="${rx}" y="${ry + 4}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="${p.ink}">${escapeXml(spec.rootLabel)}</text>`;

  const bc = Math.max(spec.branches.length, 1);
  spec.branches.forEach((br, bi) => {
    const by = 82 + (bc === 1 ? 54 : (bi * 108) / (bc - 1));
    const bx = 220;
    body += `<line x1="${rx + 18}" y1="${ry}" x2="${bx - 28}" y2="${by}" stroke="${p.ink}" stroke-width="1.7" />`;
    body += `<text x="${round2((rx + bx) / 2)}" y="${round2((ry + by) / 2 - 5)}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" font-weight="700" fill="${p.primary}">${escapeXml(br.prob)}</text>`;
    body += `<rect x="${bx - 28}" y="${by - 15}" width="56" height="30" rx="6" fill="${p.surface}" stroke="${p.ink}" stroke-width="1.5" />`;
    body += `<text x="${bx}" y="${by + 4}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11" font-weight="700" fill="${p.ink}">${escapeXml(br.label)}</text>`;

    br.children.forEach((ch, ci) => {
      const cy = by + (ci - (br.children.length - 1) / 2) * 34;
      const cx = 408;
      body += `<line x1="${bx + 28}" y1="${by}" x2="${cx - 32}" y2="${cy}" stroke="${ch.highlight ? p.secondary : p.muted}" stroke-width="${ch.highlight ? '2.2' : '1.4'}" />`;
      body += `<text x="${round2((bx + cx) / 2)}" y="${round2((by + cy) / 2 - 4)}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10" font-weight="700" fill="${ch.highlight ? p.secondary : p.muted}">${escapeXml(ch.prob)}</text>`;
      body += `<rect x="${cx - 32}" y="${cy - 12}" width="92" height="24" rx="5" fill="${ch.highlight ? p.secondarySoft : p.surface}" stroke="${ch.highlight ? p.secondary : p.border}" stroke-width="1.4" />`;
      body += `<text x="${cx + 14}" y="${cy + 4}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" font-weight="600" fill="${p.ink}">${escapeXml(ch.label)}</text>`;
    });
  });
  return { w, h, body };
}

function renderFlowNetwork(spec: FlowNetworkData, p: DiagramPalette): { w: number; h: number; body: string } {
  const maxLvl = Math.max(...spec.nodes.map((n) => n.level), 0);
  const maxRow = Math.max(...spec.nodes.map((n) => n.row), 0);
  const w = Math.max(520, (maxLvl + 1) * 145 + 60);
  const h = Math.max(195, (maxRow + 1) * 68 + 80);
  let body = headerBar(spec.title, w, p);
  const stepX = (w - 130) / Math.max(maxLvl, 1);
  const pos = (lvl: number, row: number) => ({
    x: maxLvl === 0 ? w / 2 : 65 + lvl * stepX,
    y: 76 + row * 64,
  });
  const byId = new Map(spec.nodes.map((n) => [n.id, pos(n.level, n.row)]));
  spec.edges.forEach((e) => {
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    if (!a || !b) return;
    body += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${p.muted}" stroke-width="1.8"${e.dashed ? ' stroke-dasharray="4 3"' : ''} />`;
    if (e.label) {
      body += `<text x="${round2((a.x + b.x) / 2)}" y="${round2((a.y + b.y) / 2 - 6)}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10" font-weight="600" fill="${p.primary}">${escapeXml(e.label)}</text>`;
    }
  });
  spec.nodes.forEach((n) => {
    const pt = pos(n.level, n.row);
    const fill =
      n.tone === 'accent'
        ? p.primarySoft
        : n.tone === 'positive'
          ? p.secondarySoft
          : n.tone === 'warning'
            ? p.warningSoft
            : n.tone === 'negative'
              ? p.dangerSoft
              : p.surface;
    const stroke =
      n.tone === 'accent'
        ? p.primary
        : n.tone === 'positive'
          ? p.secondary
          : n.tone === 'warning'
            ? p.warning
            : n.tone === 'negative'
              ? p.danger
              : p.border;
    body += `<rect x="${pt.x - 54}" y="${pt.y - 20}" width="108" height="40" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="1.6" />`;
    body += `<text x="${pt.x}" y="${pt.y + (n.sublabel ? -2 : 4)}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" font-weight="700" fill="${p.ink}">${escapeXml(n.label)}</text>`;
    if (n.sublabel) {
      body += `<text x="${pt.x}" y="${pt.y + 12}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="9.5" fill="${p.muted}">${escapeXml(n.sublabel)}</text>`;
    }
  });
  if (spec.footerNote) {
    body += `<text x="${w / 2}" y="${h - 10}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" fill="${p.muted}">${escapeXml(spec.footerNote)}</text>`;
  }
  return { w, h, body };
}

export function renderVisualDiagramSvg(
  spec: VisualDiagramSpec,
  options: { theme?: 'light' | 'dark' } = {},
): RenderedSvgDiagram {
  const palette = getPalette(options.theme ?? 'light');
  let out: { w: number; h: number; body: string };
  switch (spec.generator) {
    case 'SHAPE_SERIES': out = renderShapeSeries(spec, palette); break;
    case 'TRANSFORM_VIEW': out = renderTransformView(spec, palette); break;
    case 'PAPER_FOLD_CUT': out = renderPaperFoldCut(spec, palette); break;
    case 'EMBEDDED_COUNT': out = renderEmbeddedCount(spec, palette); break;
    case 'CUBE_NET_DICE': out = renderCubeNetDice(spec, palette); break;
    case 'DATA_TABLE': out = renderDataTable(spec, palette); break;
    case 'BAR_CHART': out = renderBarChart(spec, palette); break;
    case 'LINE_CHART': out = renderLineChart(spec, palette); break;
    case 'PIE_CHART': out = renderPieChart(spec, palette); break;
    case 'HISTOGRAM': out = renderHistogram(spec, palette); break;
    case 'MIXED_CHART': out = renderMixedChart(spec, palette); break;
    case 'SEATING_DIAGRAM': out = renderSeating(spec, palette); break;
    case 'BLOOD_TREE': out = renderBloodTree(spec, palette); break;
    case 'DIRECTION_MAP': out = renderDirectionMap(spec, palette); break;
    case 'VENN_DIAGRAM': out = renderVenn(spec, palette); break;
    case 'RANKING_LINE': out = renderRankingLine(spec, palette); break;
    case 'GEOMETRY_FIGURE': out = renderGeometryFigure(spec, palette); break;
    case 'PROBABILITY_TREE': out = renderProbabilityTree(spec, palette); break;
    case 'FLOW_NETWORK': out = renderFlowNetwork(spec, palette); break;
  }
  const altText = buildAltTextForSpec(spec);
  const viewBox = `0 0 ${out.w} ${out.h}`;
  const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${out.w}" height="${out.h}" role="img" aria-label="${escapeXml(altText)}"><title>${escapeXml(altText)}</title><rect x="0" y="0" width="${out.w}" height="${out.h}" rx="10" fill="${palette.bg}" stroke="${palette.grid}" stroke-width="1" />${out.body}</svg>`;
  return { viewBox, width: out.w, height: out.h, altText, svgMarkup };
}
