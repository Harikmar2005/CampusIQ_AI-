import React from 'react';
import {
  buildAltTextForSpec,
  computeUnfoldedPunches,
  dotOffsets,
  getPalette,
  niceMax,
  pieArcPath,
  polygonPoints,
  round2,
  seriesColor,
  sliceColors,
  starPoints,
  type DiagramPalette,
} from '@/src/lib/visualDiagrams/geometryMath';
import type { ShapeKind, VisualDiagramSpec } from '@/src/lib/visualDiagrams/types';

export interface VisualDiagramRendererProps {
  spec: VisualDiagramSpec;
  theme?: 'light' | 'dark';
  altText?: string | null;
  interactiveRotationDeg?: number;
  interactiveFlipX?: boolean;
  interactiveFlipY?: boolean;
  unfoldStep?: number;
  className?: string;
}

function ShapeSvg({
  kind,
  cx,
  cy,
  size,
  fill = 'outline',
  palette,
  rotation = 0,
  sides,
}: {
  kind: ShapeKind;
  cx: number;
  cy: number;
  size: number;
  fill?: 'solid' | 'outline' | 'striped' | 'accent';
  palette: DiagramPalette;
  rotation?: number;
  sides?: number;
}) {
  const stroke = fill === 'accent' ? palette.primary : palette.ink;
  const fillCol =
    fill === 'solid'
      ? palette.ink
      : fill === 'accent'
        ? palette.primarySoft
        : fill === 'striped'
          ? palette.secondarySoft
          : 'none';
  const r = size / 2;
  const tf = rotation ? `rotate(${round2(rotation)} ${round2(cx)} ${round2(cy)})` : undefined;

  return (
    <g transform={tf}>
      {kind === 'circle' && <circle cx={cx} cy={cy} r={r} fill={fillCol} stroke={stroke} strokeWidth={2.2} />}
      {kind === 'ring' && (
        <>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={stroke} strokeWidth={3} />
          <circle cx={cx} cy={cy} r={r * 0.45} fill={palette.bg} stroke={stroke} strokeWidth={1.5} />
        </>
      )}
      {kind === 'dot' && (
        <circle cx={cx} cy={cy} r={r * 0.45} fill={fill === 'accent' ? palette.primary : palette.ink} />
      )}
      {kind === 'square' && (
        <rect
          x={cx - r * 0.85}
          y={cy - r * 0.85}
          width={size * 0.85}
          height={size * 0.85}
          rx={2}
          fill={fillCol}
          stroke={stroke}
          strokeWidth={2.2}
        />
      )}
      {kind === 'triangle' && (
        <polygon
          points={polygonPoints(cx, cy, r, sides && sides >= 3 ? sides : 3)}
          fill={fillCol}
          stroke={stroke}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
      )}
      {kind === 'diamond' && (
        <polygon
          points={`${cx},${cy - r} ${cx + r * 0.82},${cy} ${cx},${cy + r} ${cx - r * 0.82},${cy}`}
          fill={fillCol}
          stroke={stroke}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
      )}
      {kind === 'pentagon' && (
        <polygon points={polygonPoints(cx, cy, r, 5)} fill={fillCol} stroke={stroke} strokeWidth={2.2} strokeLinejoin="round" />
      )}
      {kind === 'hexagon' && (
        <polygon points={polygonPoints(cx, cy, r, 6)} fill={fillCol} stroke={stroke} strokeWidth={2.2} strokeLinejoin="round" />
      )}
      {kind === 'star' && (
        <polygon points={starPoints(cx, cy, r, r * 0.45, 5)} fill={fillCol} stroke={stroke} strokeWidth={1.8} strokeLinejoin="round" />
      )}
      {kind === 'cross' && (
        <path
          d={`M ${cx - r * 0.3} ${cy - r} H ${cx + r * 0.3} V ${cy - r * 0.3} H ${cx + r} V ${cy + r * 0.3} H ${cx + r * 0.3} V ${cy + r} H ${cx - r * 0.3} V ${cy + r * 0.3} H ${cx - r} V ${cy - r * 0.3} H ${cx - r * 0.3} Z`}
          fill={fillCol}
          stroke={stroke}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
      )}
      {kind === 'arrow' && (
        <path
          d={`M ${cx} ${cy - r} L ${cx + r * 0.72} ${cy - r * 0.1} H ${cx + r * 0.25} V ${cy + r} H ${cx - r * 0.25} V ${cy - r * 0.1} H ${cx - r * 0.72} Z`}
          fill={fill === 'outline' ? 'none' : fill === 'accent' ? palette.primary : palette.ink}
          stroke={stroke}
          strokeWidth={1.8}
          strokeLinejoin="round"
        />
      )}
      {kind === 'semicircle' && (
        <path
          d={`M ${cx - r} ${cy + r * 0.25} A ${r} ${r} 0 0 1 ${cx + r} ${cy + r * 0.25} Z`}
          fill={fillCol}
          stroke={stroke}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
      )}
    </g>
  );
}

function Header({ title, width, p }: { title: string; width: number; p: DiagramPalette }) {
  return (
    <>
      <text x={20} y={26} fontSize={13.5} fontWeight={700} fill={p.ink}>
        {title}
      </text>
      <line x1={20} y1={36} x2={width - 20} y2={36} stroke={p.grid} strokeWidth={1} />
    </>
  );
}

export const VisualDiagramRenderer: React.FC<VisualDiagramRendererProps> = ({
  spec,
  theme = 'light',
  altText,
  interactiveRotationDeg = 0,
  interactiveFlipX = false,
  interactiveFlipY = false,
  unfoldStep = 0,
  className = '',
}) => {
  const p = getPalette(theme);
  const label = altText || buildAltTextForSpec(spec);

  const svgFrame = (w: number, h: number, children: React.ReactNode) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={label}
      className={`block h-auto w-full max-w-full font-sans ${className}`}
    >
      <title>{label}</title>
      <rect x={0} y={0} width={w} height={h} rx={10} fill={p.bg} stroke={p.grid} strokeWidth={1} />
      {children}
    </svg>
  );

  switch (spec.generator) {
    case 'SHAPE_SERIES': {
      const cols = spec.columns ?? Math.min(spec.cells.length, 5);
      const rows = Math.ceil(spec.cells.length / Math.max(cols, 1));
      const cellW = 104;
      const cellH = 104;
      const gap = 12;
      const w = Math.max(360, cols * cellW + (cols - 1) * gap + 48);
      const h = rows * cellH + (rows - 1) * gap + 72;
      const sx = (w - (cols * cellW + (cols - 1) * gap)) / 2;
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          {spec.cells.map((cell, idx) => {
            const x = sx + (idx % cols) * (cellW + gap);
            const y = 52 + Math.floor(idx / cols) * (cellH + gap);
            const cx = x + cellW / 2;
            const cy = y + cellH / 2 - (cell.label ? 6 : 0);
            const size = 48 * (cell.scale ?? 1);
            return (
              <g key={idx}>
                <rect
                  x={x}
                  y={y}
                  width={cellW}
                  height={cellH}
                  rx={10}
                  fill={cell.isMissing ? p.primarySoft : p.surface}
                  stroke={cell.isMissing ? p.primary : cell.highlight ? p.warning : p.border}
                  strokeWidth={1.6}
                  strokeDasharray={cell.isMissing ? '5 4' : undefined}
                />
                {cell.isMissing ? (
                  <text x={cx} y={cy + 10} textAnchor="middle" fontSize={28} fontWeight={700} fill={p.primary}>
                    ?
                  </text>
                ) : (
                  <>
                    <ShapeSvg kind={cell.shape} cx={cx} cy={cy} size={size} fill={cell.fill} palette={p} rotation={cell.rotation} sides={cell.sides} />
                    {cell.innerShape && (
                      <ShapeSvg kind={cell.innerShape} cx={cx} cy={cy} size={size * 0.42} fill="accent" palette={p} rotation={cell.rotation} />
                    )}
                    {cell.dots ? dotOffsets(cell.dots, 20).map((d, di) => (
                      <circle key={di} cx={cx + d.dx} cy={cy + d.dy} r={3.2} fill={p.danger} />
                    )) : null}
                  </>
                )}
                {cell.label && (
                  <text x={cx} y={y + cellH - 10} textAnchor="middle" fontSize={11} fontWeight={600} fill={p.muted}>
                    {cell.label}
                  </text>
                )}
              </g>
            );
          })}
        </>,
      );
    }

    case 'TRANSFORM_VIEW': {
      const w = 520;
      const h = 220;
      const boxS = 128;
      const lx = 58;
      const rx = w - 58 - boxS;
      const by = 60;
      const scx = lx + boxS / 2;
      const scy = by + boxS / 2;
      const flipTransform =
        interactiveRotationDeg || interactiveFlipX || interactiveFlipY
          ? `translate(${scx} ${scy}) scale(${interactiveFlipX ? -1 : 1} ${interactiveFlipY ? -1 : 1}) rotate(${interactiveRotationDeg}) translate(${-scx} ${-scy})`
          : undefined;
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          <rect x={lx} y={by} width={boxS} height={boxS} rx={10} fill={p.surface} stroke={p.border} strokeWidth={1.6} />
          <g transform={flipTransform}>
            {spec.elements.map((el, i) => (
              <ShapeSvg
                key={i}
                kind={el.shape}
                cx={lx + (el.x / 100) * boxS}
                cy={by + (el.y / 100) * boxS}
                size={el.size ?? 24}
                fill={el.fill}
                palette={p}
                rotation={el.rotation}
              />
            ))}
            {spec.glyph && (
              <text x={scx} y={scy + 11} textAnchor="middle" fontFamily="ui-monospace, monospace" fontSize={30} fontWeight={700} fill={p.ink}>
                {spec.glyph}
              </text>
            )}
          </g>
          <text x={scx} y={by + boxS + 18} textAnchor="middle" fontSize={11} fontWeight={600} fill={p.muted}>
            {spec.sourceLabel ?? 'Original'}
            {(interactiveRotationDeg || interactiveFlipX || interactiveFlipY) ? ' (Preview)' : ''}
          </text>
          {spec.mode === 'mirror_vertical' ? (
            <>
              <line x1={w / 2} y1={by - 8} x2={w / 2} y2={by + boxS + 8} stroke={p.primary} strokeWidth={2.5} strokeDasharray="6 4" />
              <text x={w / 2} y={by - 14} textAnchor="middle" fontSize={11} fontWeight={600} fill={p.primary}>Mirror Line</text>
            </>
          ) : spec.mode === 'water_horizontal' ? (
            <>
              <line x1={lx} y1={by + boxS + 14} x2={rx + boxS} y2={by + boxS + 14} stroke={p.secondary} strokeWidth={2.5} strokeDasharray="6 4" />
              <text x={w / 2} y={by + boxS + 28} textAnchor="middle" fontSize={11} fontWeight={600} fill={p.secondary}>Water Surface</text>
            </>
          ) : (
            <>
              <text x={w / 2} y={by + boxS / 2 - 4} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.primary}>
                {spec.mode === 'rotation_cw' ? `Rotate ${spec.angleDeg ?? 90}° CW` : 'Reflect Diagonal'}
              </text>
              <text x={w / 2} y={by + boxS / 2 + 16} textAnchor="middle" fontSize={20} fill={p.primary}>→</text>
            </>
          )}
          <rect x={rx} y={by} width={boxS} height={boxS} rx={10} fill={p.primarySoft} stroke={p.primary} strokeWidth={1.6} strokeDasharray="5 4" />
          <text x={rx + boxS / 2} y={by + boxS / 2 + 11} textAnchor="middle" fontSize={34} fontWeight={700} fill={p.primary}>?</text>
          <text x={rx + boxS / 2} y={by + boxS + 18} textAnchor="middle" fontSize={11} fontWeight={600} fill={p.muted}>Result</text>
        </>,
      );
    }

    case 'PAPER_FOLD_CUT': {
      const w = 520;
      const h = 195;
      const s = 100;
      const y = 62;
      const totalSteps = Math.max(2, spec.folds.length + 1);
      const gap = 36;
      const sx = (w - (totalSteps * s + (totalSteps - 1) * gap)) / 2;
      const previewPunches = unfoldStep > 0 ? computeUnfoldedPunches(spec.punches, spec.folds, unfoldStep) : spec.punches;
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          {Array.from({ length: totalSteps }).map((_, i) => {
            const x = sx + i * (s + gap);
            const f = spec.folds[i];
            return (
              <g key={i}>
                <rect x={x} y={y} width={s} height={s} rx={4} fill={p.surface} stroke={p.border} strokeWidth={1.6} />
                {i < spec.folds.length ? (
                  <>
                    {(f === 'right_to_left' || f === 'left_to_right') && (
                      <line x1={x + s / 2} y1={y} x2={x + s / 2} y2={y + s} stroke={p.primary} strokeWidth={1.8} strokeDasharray="4 3" />
                    )}
                    {(f === 'bottom_to_top' || f === 'top_to_bottom') && (
                      <line x1={x} y1={y + s / 2} x2={x + s} y2={y + s / 2} stroke={p.primary} strokeWidth={1.8} strokeDasharray="4 3" />
                    )}
                    {f === 'diag_tl_br' && (
                      <line x1={x} y1={y} x2={x + s} y2={y + s} stroke={p.primary} strokeWidth={1.8} strokeDasharray="4 3" />
                    )}
                    <text x={x + s / 2} y={y + s + 17} textAnchor="middle" fontSize={10.5} fill={p.muted}>
                      Fold {i + 1}: {f.replace(/_/g, ' ')}
                    </text>
                    <text x={x + s + gap / 2} y={y + s / 2 + 6} textAnchor="middle" fontSize={18} fill={p.primary}>→</text>
                  </>
                ) : (
                  <>
                    {previewPunches.map((pu, pi) => (
                      <ShapeSvg
                        key={pi}
                        kind={pu.shape}
                        cx={x + (pu.x / 100) * s}
                        cy={y + (pu.y / 100) * s}
                        size={(pu.r ?? 7) * 2}
                        fill="solid"
                        palette={p}
                      />
                    ))}
                    <text x={x + s / 2} y={y + s + 17} textAnchor="middle" fontSize={10.5} fontWeight={600} fill={p.primary}>
                      {unfoldStep > 0 ? `Unfold preview (${previewPunches.length})` : `Punch (${spec.punches.length} cut)`}
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </>,
      );
    }

    case 'EMBEDDED_COUNT': {
      const w = 440;
      const h = 230;
      const cx = w / 2;
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          {spec.mode === 'triangle_subdivide' ? (
            <>
              <polygon points={`${cx},58 115,195 325,195`} fill={p.surface} stroke={p.ink} strokeWidth={2} />
              {Array.from({ length: Math.max(0, (spec.levels ?? 1) - 1) }).map((_, idx) => {
                const t = (idx + 1) / (spec.levels ?? 1);
                const ly = 58 + 137 * t;
                return (
                  <line
                    key={idx}
                    x1={cx - (cx - 115) * t}
                    y1={ly}
                    x2={cx + (325 - cx) * t}
                    y2={ly}
                    stroke={p.primary}
                    strokeWidth={1.6}
                  />
                );
              })}
              {Array.from({ length: spec.verticalSplits ?? 1 }).map((_, idx) => {
                const bx = 115 + (210 * (idx + 1)) / ((spec.verticalSplits ?? 1) + 1);
                return <line key={idx} x1={cx} y1={58} x2={bx} y2={195} stroke={p.ink} strokeWidth={1.6} />;
              })}
            </>
          ) : (() => {
            const rows = spec.rows ?? 3;
            const cols = spec.cols ?? 3;
            const cell = Math.min(44, Math.floor(136 / Math.max(rows, cols)));
            const sx = (w - cols * cell) / 2;
            const sy = 56 + (140 - rows * cell) / 2;
            return Array.from({ length: rows * cols }).map((_, idx) => {
              const r = Math.floor(idx / cols);
              const c = idx % cols;
              const x = sx + c * cell;
              const y = sy + r * cell;
              return (
                <g key={idx}>
                  <rect x={x} y={y} width={cell} height={cell} fill={p.surface} stroke={p.ink} strokeWidth={1.5} />
                  {spec.diagonals && (
                    <>
                      <line x1={x} y1={y} x2={x + cell} y2={y + cell} stroke={p.primary} strokeWidth={1.1} />
                      <line x1={x + cell} y1={y} x2={x} y2={y + cell} stroke={p.primary} strokeWidth={1.1} />
                    </>
                  )}
                </g>
              );
            });
          })()}
          {spec.caption && (
            <text x={cx} y={h - 10} textAnchor="middle" fontSize={11} fill={p.muted}>{spec.caption}</text>
          )}
        </>,
      );
    }

    case 'CUBE_NET_DICE': {
      const w = 500;
      const h = 215;
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          {spec.mode === 'dice_views' && spec.views && spec.views.map((v, idx) => {
            const dw = 104;
            const gap = 36;
            const sx = (w - (spec.views!.length * dw + (spec.views!.length - 1) * gap)) / 2;
            const ox = sx + idx * (dw + gap) + dw / 2;
            const oy = 112;
            return (
              <g key={idx}>
                <polygon points={`${ox},${oy - 44} ${ox + 42},${oy - 22} ${ox},${oy} ${ox - 42},${oy - 22}`} fill={p.primarySoft} stroke={p.ink} strokeWidth={1.8} strokeLinejoin="round" />
                <polygon points={`${ox - 42},${oy - 22} ${ox},${oy} ${ox},${oy + 48} ${ox - 42},${oy + 24}`} fill={p.surface} stroke={p.ink} strokeWidth={1.8} strokeLinejoin="round" />
                <polygon points={`${ox + 42},${oy - 22} ${ox},${oy} ${ox},${oy + 48} ${ox + 42},${oy + 24}`} fill={p.surfaceAlt} stroke={p.ink} strokeWidth={1.8} strokeLinejoin="round" />
                <text x={ox} y={oy - 17} textAnchor="middle" fontSize={16} fontWeight={700} fill={p.ink}>{v.top}</text>
                <text x={ox - 21} y={oy + 18} textAnchor="middle" fontSize={16} fontWeight={700} fill={p.ink}>{v.front}</text>
                <text x={ox + 21} y={oy + 18} textAnchor="middle" fontSize={16} fontWeight={700} fill={p.ink}>{v.right}</text>
                <text x={ox} y={oy + 70} textAnchor="middle" fontSize={11} fontWeight={600} fill={p.muted}>{v.label}</text>
              </g>
            );
          })}
          {spec.mode === 'cube_net' && spec.netFaces && (() => {
            const s = 48;
            const ox = (w - 4 * s) / 2;
            const oy = 52;
            const face = (gx: number, gy: number, lbl: string, fill: string, key: string) => (
              <g key={key}>
                <rect x={ox + gx * s} y={oy + gy * s} width={s} height={s} fill={fill} stroke={p.ink} strokeWidth={1.8} />
                <text x={ox + gx * s + s / 2} y={oy + gy * s + s / 2 + 6} textAnchor="middle" fontSize={16} fontWeight={700} fill={p.ink}>{lbl}</text>
              </g>
            );
            return (
              <>
                {face(1, 0, spec.netFaces.top, p.primarySoft, 'top')}
                {spec.netFaces.middle.map((f, i) => face(i, 1, f, i % 2 === 0 ? p.surface : p.surfaceAlt, `m${i}`))}
                {face(1, 2, spec.netFaces.bottom, p.secondarySoft, 'bot')}
              </>
            );
          })()}
          {spec.mode === 'painted_cube' && (() => {
            const n = Math.min(6, Math.max(2, spec.cubeN ?? 3));
            const s = Math.floor(110 / n);
            const ox = w / 2 - (n * s) / 2;
            const oy = 68;
            return (
              <>
                {Array.from({ length: n * n }).map((_, idx) => (
                  <rect
                    key={idx}
                    x={ox + (idx % n) * s}
                    y={oy + Math.floor(idx / n) * s}
                    width={s}
                    height={s}
                    fill={p.primarySoft}
                    stroke={p.ink}
                    strokeWidth={1.4}
                  />
                ))}
                <text x={w / 2} y={oy + n * s + 22} textAnchor="middle" fontSize={12} fontWeight={600} fill={p.ink}>
                  {n} × {n} × {n} cube ({spec.paintedFaces ?? 'all faces painted'})
                </text>
              </>
            );
          })()}
        </>,
      );
    }

    case 'DATA_TABLE': {
      const cols = spec.headers.length;
      const rows = spec.rows.length;
      const colW = Math.max(76, Math.min(130, Math.floor(520 / Math.max(cols, 1))));
      const w = Math.max(440, cols * colW + 40);
      const rowH = 30;
      const headH = 34;
      const h = 56 + headH + rows * rowH + (spec.footnote ? 24 : 12);
      const sx = (w - cols * colW) / 2;
      const sy = 50;
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title + (spec.unit ? ` (${spec.unit})` : '')} width={w} p={p} />
          <rect x={sx} y={sy} width={cols * colW} height={headH} rx={4} fill={p.primarySoft} stroke={p.border} strokeWidth={1} />
          {spec.headers.map((hd, ci) => (
            <text key={ci} x={sx + ci * colW + colW / 2} y={sy + 21} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={p.ink}>
              {hd}
            </text>
          ))}
          {spec.rows.map((row, ri) => {
            const ry = sy + headH + ri * rowH;
            return (
              <g key={ri}>
                <rect x={sx} y={ry} width={cols * colW} height={rowH} fill={ri % 2 === 0 ? p.bg : p.surface} stroke={p.grid} strokeWidth={1} />
                {row.map((val, ci) => {
                  const isHi = spec.highlightCell && spec.highlightCell.row === ri && spec.highlightCell.col === ci;
                  return (
                    <g key={ci}>
                      {isHi && <rect x={sx + ci * colW + 1} y={ry + 1} width={colW - 2} height={rowH - 2} fill={p.warningSoft} />}
                      <text x={sx + ci * colW + colW / 2} y={ry + 19} textAnchor="middle" fontSize={11.5} fontWeight={ci === 0 || isHi ? 700 : 500} fill={isHi ? p.warning : p.ink}>
                        {val}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
          {spec.footnote && <text x={sx} y={h - 10} fontSize={10.5} fill={p.muted}>{spec.footnote}</text>}
        </>,
      );
    }

    case 'BAR_CHART': {
      const w = 540;
      const h = 250;
      const padL = 56;
      const padR = 24;
      const padT = 56;
      const padB = 50;
      const cw = w - padL - padR;
      const ch = h - padT - padB;
      const maxV = niceMax(Math.max(...spec.series.flatMap((s) => s.values), 1));
      const groupW = cw / Math.max(spec.categories.length, 1);
      const sCount = Math.max(spec.series.length, 1);
      const barW = Math.min(34, (groupW * 0.72) / sCount);
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          {[0, 1, 2, 3, 4].map((i) => {
            const val = (maxV * i) / 4;
            const gy = padT + ch - (val / maxV) * ch;
            return (
              <g key={i}>
                <line x1={padL} y1={gy} x2={w - padR} y2={gy} stroke={p.grid} strokeWidth={1} />
                <text x={padL - 8} y={gy + 4} textAnchor="end" fontSize={10.5} fill={p.muted}>{round2(val)}</text>
              </g>
            );
          })}
          {spec.categories.map((cat, ci) => {
            const gx = padL + ci * groupW + (groupW - barW * sCount) / 2;
            return (
              <g key={ci}>
                {spec.series.map((s, si) => {
                  const val = s.values[ci] ?? 0;
                  const bh = (val / maxV) * ch;
                  const bx = gx + si * barW;
                  const by = padT + ch - bh;
                  return (
                    <g key={si}>
                      <rect x={bx} y={by} width={barW - 2} height={bh} rx={3} fill={seriesColor(p, s.colorKey, si)} />
                      {spec.showValues !== false && (
                        <text x={bx + (barW - 2) / 2} y={by - 5} textAnchor="middle" fontSize={9.5} fontWeight={600} fill={p.ink}>{val}</text>
                      )}
                    </g>
                  );
                })}
                <text x={padL + ci * groupW + groupW / 2} y={padT + ch + 18} textAnchor="middle" fontSize={11} fill={p.ink}>{cat}</text>
              </g>
            );
          })}
          {spec.series.length > 1 && spec.series.map((s, si) => {
            const lx = padL + si * 130;
            return (
              <g key={si}>
                <rect x={lx} y={h - 19} width={10} height={10} rx={2} fill={seriesColor(p, s.colorKey, si)} />
                <text x={lx + 14} y={h - 10} fontSize={10.5} fill={p.muted}>{s.name}</text>
              </g>
            );
          })}
        </>,
      );
    }

    case 'LINE_CHART': {
      const w = 540;
      const h = 250;
      const padL = 56;
      const padR = 28;
      const padT = 56;
      const padB = 50;
      const cw = w - padL - padR;
      const ch = h - padT - padB;
      const maxV = niceMax(Math.max(...spec.series.flatMap((s) => s.values), 1));
      const step = spec.categories.length > 1 ? cw / (spec.categories.length - 1) : cw;
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          {[0, 1, 2, 3, 4].map((i) => {
            const val = (maxV * i) / 4;
            const gy = padT + ch - (val / maxV) * ch;
            return (
              <g key={i}>
                <line x1={padL} y1={gy} x2={w - padR} y2={gy} stroke={p.grid} strokeWidth={1} />
                <text x={padL - 8} y={gy + 4} textAnchor="end" fontSize={10.5} fill={p.muted}>{round2(val)}</text>
              </g>
            );
          })}
          {spec.categories.map((cat, ci) => (
            <text key={ci} x={padL + ci * step} y={padT + ch + 18} textAnchor="middle" fontSize={11} fill={p.ink}>{cat}</text>
          ))}
          {spec.series.map((s, si) => {
            const col = seriesColor(p, s.colorKey, si);
            const pts = s.values.map((v, i) => `${round2(padL + i * step)},${round2(padT + ch - (v / maxV) * ch)}`).join(' ');
            return (
              <g key={si}>
                <polyline points={pts} fill="none" stroke={col} strokeWidth={2.5} strokeLinejoin="round" />
                {s.values.map((v, i) => {
                  const px = padL + i * step;
                  const py = padT + ch - (v / maxV) * ch;
                  return (
                    <g key={i}>
                      <circle cx={px} cy={py} r={4} fill={p.bg} stroke={col} strokeWidth={2.2} />
                      {spec.showValues !== false && (
                        <text x={px} y={py - 9 - si * 2} textAnchor="middle" fontSize={9.5} fontWeight={600} fill={col}>{v}</text>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}
          {spec.series.length > 1 && spec.series.map((s, si) => {
            const lx = padL + si * 130;
            return (
              <g key={si}>
                <line x1={lx} y1={h - 14} x2={lx + 14} y2={h - 14} stroke={seriesColor(p, s.colorKey, si)} strokeWidth={2.5} />
                <text x={lx + 18} y={h - 10} fontSize={10.5} fill={p.muted}>{s.name}</text>
              </g>
            );
          })}
        </>,
      );
    }

    case 'PIE_CHART': {
      const w = 520;
      const h = 240;
      const cx = 148;
      const cy = 140;
      const r = 78;
      const total = spec.slices.reduce((a, s) => a + s.value, 0) || 1;
      const cols = sliceColors(p);
      let angle = 0;
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          {spec.slices.map((sl, i) => {
            const sweep = (sl.value / total) * 360;
            const path = pieArcPath(cx, cy, r, angle, angle + sweep);
            angle += sweep;
            const col = cols[i % cols.length];
            const ly = 72 + i * 24;
            return (
              <g key={i}>
                <path d={path} fill={col} stroke={p.bg} strokeWidth={2} />
                <rect x={268} y={ly - 10} width={12} height={12} rx={3} fill={col} />
                <text x={288} y={ly} fontSize={11.5} fontWeight={600} fill={p.ink}>
                  {sl.label}: {sl.display ?? `${round2((sl.value / total) * 100)}%`}
                </text>
              </g>
            );
          })}
          {spec.totalLabel && <text x={cx} y={h - 8} textAnchor="middle" fontSize={11} fontWeight={600} fill={p.muted}>{spec.totalLabel}</text>}
        </>,
      );
    }

    case 'HISTOGRAM': {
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
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          {[0, 1, 2, 3, 4].map((i) => {
            const val = (maxF * i) / 4;
            const gy = padT + ch - (val / maxF) * ch;
            return (
              <g key={i}>
                <line x1={padL} y1={gy} x2={w - padR} y2={gy} stroke={p.grid} strokeWidth={1} />
                <text x={padL - 8} y={gy + 4} textAnchor="end" fontSize={10.5} fill={p.muted}>{round2(val)}</text>
              </g>
            );
          })}
          {spec.bins.map((b, i) => {
            const bh = (b.frequency / maxF) * ch;
            const bx = padL + i * bw;
            const by = padT + ch - bh;
            return (
              <g key={i}>
                <rect x={bx} y={by} width={bw} height={bh} fill={p.secondary} stroke={p.bg} strokeWidth={1.5} />
                <text x={bx + bw / 2} y={by - 5} textAnchor="middle" fontSize={10} fontWeight={700} fill={p.ink}>{b.frequency}</text>
                <text x={bx + bw / 2} y={padT + ch + 18} textAnchor="middle" fontSize={10.5} fill={p.ink}>{b.range}</text>
              </g>
            );
          })}
        </>,
      );
    }

    case 'MIXED_CHART': {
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
      const pts = spec.categories.map((_, i) => `${round2(padL + i * step + step / 2)},${round2(padT + ch - (spec.lineValues[i] / maxL) * ch)}`).join(' ');
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          {[0, 1, 2, 3, 4].map((i) => {
            const gy = padT + ch - (i / 4) * ch;
            return (
              <g key={i}>
                <line x1={padL} y1={gy} x2={w - padR} y2={gy} stroke={p.grid} strokeWidth={1} />
                <text x={padL - 8} y={gy + 4} textAnchor="end" fontSize={10} fill={p.primary}>{round2((maxB * i) / 4)}</text>
                <text x={w - padR + 8} y={gy + 4} textAnchor="start" fontSize={10} fill={p.warning}>{round2((maxL * i) / 4)}</text>
              </g>
            );
          })}
          {spec.categories.map((cat, i) => {
            const cx = padL + i * step + step / 2;
            const bh = (spec.barValues[i] / maxB) * ch;
            const bw = Math.min(34, step * 0.52);
            return (
              <g key={i}>
                <rect x={cx - bw / 2} y={padT + ch - bh} width={bw} height={bh} rx={3} fill={p.primarySoft} stroke={p.primary} strokeWidth={1.5} />
                <text x={cx} y={padT + ch - bh - 4} textAnchor="middle" fontSize={9.5} fill={p.primary}>{spec.barValues[i]}</text>
                <text x={cx} y={padT + ch + 18} textAnchor="middle" fontSize={11} fill={p.ink}>{cat}</text>
              </g>
            );
          })}
          <polyline points={pts} fill="none" stroke={p.warning} strokeWidth={2.5} />
          {spec.categories.map((_, i) => (
            <circle key={i} cx={padL + i * step + step / 2} cy={padT + ch - (spec.lineValues[i] / maxL) * ch} r={4} fill={p.bg} stroke={p.warning} strokeWidth={2.2} />
          ))}
          <rect x={padL} y={h - 19} width={10} height={10} rx={2} fill={p.primary} />
          <text x={padL + 14} y={h - 10} fontSize={10.5} fill={p.muted}>{spec.barLabel}</text>
          <line x1={padL + 180} y1={h - 14} x2={padL + 196} y2={h - 14} stroke={p.warning} strokeWidth={2.5} />
          <text x={padL + 200} y={h - 10} fontSize={10.5} fill={p.muted}>{spec.lineLabel}</text>
        </>,
      );
    }

    case 'SEATING_DIAGRAM': {
      const w = 500;
      const h = spec.mode === 'circular' ? 245 : 190;
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          {spec.mode === 'circular' ? (
            <>
              <circle cx={w / 2} cy={134} r={74} fill={p.surface} stroke={p.border} strokeWidth={2} strokeDasharray="4 3" />
              <text x={w / 2} y={138} textAnchor="middle" fontSize={11} fill={p.muted}>
                {spec.facing === 'outward' ? 'Facing Out' : 'Facing Center'}
              </text>
              {spec.seats.map((s, i) => {
                const ang = ((-90 + (i * 360) / spec.seats.length) * Math.PI) / 180;
                const sx = w / 2 + 74 * Math.cos(ang);
                const sy = 134 + 74 * Math.sin(ang);
                return (
                  <g key={i}>
                    <circle cx={sx} cy={sy} r={20} fill={s.highlight ? p.primarySoft : p.bg} stroke={s.highlight ? p.primary : p.ink} strokeWidth={1.8} />
                    <text x={sx} y={sy + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill={s.highlight ? p.primary : p.ink}>{s.label}</text>
                  </g>
                );
              })}
            </>
          ) : (() => {
            const count = spec.seats.length;
            const sw = Math.min(64, Math.floor(410 / Math.max(count, 1)));
            const sx = (w - count * sw) / 2;
            return spec.seats.map((s, i) => (
              <g key={i}>
                <rect x={sx + i * sw + 3} y={76} width={sw - 6} height={44} rx={8} fill={s.highlight ? p.primarySoft : p.surface} stroke={s.highlight ? p.primary : p.ink} strokeWidth={1.7} />
                <text x={sx + i * sw + sw / 2} y={102} textAnchor="middle" fontSize={12.5} fontWeight={700} fill={p.ink}>{s.label}</text>
                {s.position && <text x={sx + i * sw + sw / 2} y={136} textAnchor="middle" fontSize={10} fill={p.muted}>{s.position}</text>}
              </g>
            ));
          })()}
          {spec.caption && <text x={w / 2} y={h - 10} textAnchor="middle" fontSize={11} fill={p.muted}>{spec.caption}</text>}
        </>,
      );
    }

    case 'BLOOD_TREE': {
      const w = 520;
      const h = 235;
      const pos = (gen: number, col: number) => ({ x: 85 + col * 90, y: 74 + gen * 64 });
      const byId = new Map(spec.nodes.map((n) => [n.id, pos(n.gen, n.col)]));
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          {spec.edges.map((e, i) => {
            const a = byId.get(e.from);
            const b = byId.get(e.to);
            if (!a || !b) return null;
            if (e.relation === 'spouse') {
              return (
                <g key={i}>
                  <line x1={a.x} y1={a.y - 3} x2={b.x} y2={b.y - 3} stroke={p.danger} strokeWidth={1.6} />
                  <line x1={a.x} y1={a.y + 3} x2={b.x} y2={b.y + 3} stroke={p.danger} strokeWidth={1.6} />
                </g>
              );
            }
            return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={p.muted} strokeWidth={1.8} strokeDasharray={e.relation === 'sibling' ? '4 3' : undefined} />;
          })}
          {spec.nodes.map((n) => {
            const pt = pos(n.gen, n.col);
            const fill = n.highlight ? p.warningSoft : p.surface;
            const stroke = n.highlight ? p.warning : p.ink;
            return (
              <g key={n.id}>
                {n.gender === 'F' ? (
                  <circle cx={pt.x} cy={pt.y} r={20} fill={fill} stroke={stroke} strokeWidth={1.8} />
                ) : (
                  <rect x={pt.x - 20} y={pt.y - 18} width={40} height={36} rx={n.gender === 'U' ? 10 : 4} fill={fill} stroke={stroke} strokeWidth={1.8} />
                )}
                <text x={pt.x} y={pt.y + 4} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={p.ink}>{n.label}</text>
              </g>
            );
          })}
          <text x={20} y={h - 10} fontSize={10.5} fill={p.muted}>□ Male   ○ Female   ══ Spouse   — Parent</text>
        </>,
      );
    }

    case 'DIRECTION_MAP': {
      const w = 480;
      const h = 240;
      const xs = spec.points.map((pt) => pt.x);
      const ys = spec.points.map((pt) => pt.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const scale = Math.min(280 / Math.max(maxX - minX, 1), 130 / Math.max(maxY - minY, 1));
      const ox = w / 2 - ((minX + maxX) / 2) * scale;
      const oy = 138 + ((minY + maxY) / 2) * scale;
      const mapped = spec.points.map((pt) => ({ x: ox + pt.x * scale, y: oy - pt.y * scale }));
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          <text x={w - 38} y={66} textAnchor="middle" fontSize={11} fontWeight={700} fill={p.primary}>N ↑</text>
          {mapped.slice(0, -1).map((a, i) => {
            const b = mapped[i + 1];
            return (
              <g key={i}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={p.primary} strokeWidth={2.5} />
                {spec.segmentLabels?.[i] && (
                  <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 6} textAnchor="middle" fontSize={10.5} fontWeight={600} fill={p.ink}>
                    {spec.segmentLabels[i]}
                  </text>
                )}
              </g>
            );
          })}
          {spec.showDisplacement && mapped.length >= 2 && (
            <line x1={mapped[0].x} y1={mapped[0].y} x2={mapped[mapped.length - 1].x} y2={mapped[mapped.length - 1].y} stroke={p.danger} strokeWidth={2} strokeDasharray="5 4" />
          )}
          {mapped.map((pt, i) => {
            const isEnd = i === 0 || i === mapped.length - 1;
            const lbl = spec.points[i].label ?? (i === 0 ? spec.startLabel : i === mapped.length - 1 ? spec.endLabel : '');
            return (
              <g key={i}>
                <circle cx={pt.x} cy={pt.y} r={isEnd ? 6 : 4} fill={i === 0 ? p.secondary : i === mapped.length - 1 ? p.danger : p.primary} />
                {lbl && <text x={pt.x} y={pt.y + 16} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={p.ink}>{lbl}</text>}
              </g>
            );
          })}
        </>,
      );
    }

    case 'VENN_DIAGRAM': {
      const w = 480;
      const h = 235;
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          <rect x={44} y={48} width={w - 88} height={168} rx={8} fill={p.surface} stroke={p.border} strokeWidth={1.5} />
          {spec.mode === 'two_set' ? (
            <>
              <circle cx={195} cy={134} r={64} fill={p.primarySoft} fillOpacity={0.72} stroke={p.primary} strokeWidth={2} />
              <circle cx={285} cy={134} r={64} fill={p.secondarySoft} fillOpacity={0.72} stroke={p.secondary} strokeWidth={2} />
              <text x={155} y={66} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.primary}>{spec.sets[0] ?? 'A'}</text>
              <text x={325} y={66} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.secondary}>{spec.sets[1] ?? 'B'}</text>
              <text x={172} y={138} textAnchor="middle" fontSize={14} fontWeight={700} fill={p.ink}>{spec.regions.aOnly ?? ''}</text>
              <text x={240} y={138} textAnchor="middle" fontSize={14} fontWeight={700} fill={p.ink}>{spec.regions.ab ?? ''}</text>
              <text x={308} y={138} textAnchor="middle" fontSize={14} fontWeight={700} fill={p.ink}>{spec.regions.bOnly ?? ''}</text>
            </>
          ) : (
            <>
              <circle cx={205} cy={118} r={52} fill={p.primarySoft} fillOpacity={0.6} stroke={p.primary} strokeWidth={1.8} />
              <circle cx={275} cy={118} r={52} fill={p.secondarySoft} fillOpacity={0.6} stroke={p.secondary} strokeWidth={1.8} />
              <circle cx={240} cy={160} r={52} fill={p.tertiarySoft} fillOpacity={0.6} stroke={p.tertiary} strokeWidth={1.8} />
              <text x={148} y={76} fontSize={11} fontWeight={700} fill={p.primary}>{spec.sets[0] ?? 'A'}</text>
              <text x={315} y={76} fontSize={11} fontWeight={700} fill={p.secondary}>{spec.sets[1] ?? 'B'}</text>
              <text x={240} y={210} textAnchor="middle" fontSize={11} fontWeight={700} fill={p.tertiary}>{spec.sets[2] ?? 'C'}</text>
              {([
                ['aOnly', 186, 108], ['bOnly', 294, 108], ['cOnly', 240, 184],
                ['ab', 240, 106], ['ac', 214, 152], ['bc', 266, 152], ['abc', 240, 134],
              ] as Array<[string, number, number]>).map(([k, x, y]) =>
                spec.regions[k] !== undefined ? (
                  <text key={k} x={x} y={y} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={p.ink}>{spec.regions[k]}</text>
                ) : null,
              )}
            </>
          )}
          {spec.outside !== undefined && <text x={w - 58} y={206} textAnchor="end" fontSize={11} fontWeight={600} fill={p.muted}>Neither: {spec.outside}</text>}
          {spec.universeTotal !== undefined && <text x={54} y={206} fontSize={11} fontWeight={600} fill={p.muted}>Total U = {spec.universeTotal}</text>}
        </>,
      );
    }

    case 'RANKING_LINE': {
      const w = 520;
      const h = 155;
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          <line x1={48} y1={90} x2={w - 48} y2={90} stroke={p.ink} strokeWidth={2.5} />
          <text x={48} y={138} fontSize={10.5} fill={p.muted}>Left / Top End</text>
          <text x={w - 48} y={138} textAnchor="end" fontSize={10.5} fill={p.muted}>Right / Bottom End</text>
          {spec.markers.map((m, i) => {
            const mx = 48 + (m.pos / 100) * (w - 96);
            return (
              <g key={i}>
                <circle cx={mx} cy={90} r={8} fill={m.highlight ? p.primary : p.bg} stroke={m.highlight ? p.primary : p.ink} strokeWidth={2} />
                <text x={mx} y={72} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={p.ink}>{m.label}</text>
                {m.sublabel && <text x={mx} y={114} textAnchor="middle" fontSize={10.5} fill={p.primary}>{m.sublabel}</text>}
              </g>
            );
          })}
        </>,
      );
    }

    case 'GEOMETRY_FIGURE': {
      const w = 480;
      const h = 230;
      const l = spec.labels;
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          {spec.mode === 'right_triangle' && (
            <>
              <polygon points="145,188 335,188 145,68" fill={p.primarySoft} stroke={p.ink} strokeWidth={2} strokeLinejoin="round" />
              <rect x={145} y={172} width={16} height={16} fill="none" stroke={p.ink} strokeWidth={1.4} />
              <text x={132} y={132} textAnchor="end" fontSize={12} fontWeight={700} fill={p.ink}>{l.height ?? ''}</text>
              <text x={240} y={208} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.ink}>{l.base ?? ''}</text>
              <text x={255} y={118} fontSize={12} fontWeight={700} fill={p.primary}>{l.hyp ?? ''}</text>
            </>
          )}
          {spec.mode === 'rectangle' && (
            <>
              <rect x={120} y={72} width={240} height={114} fill={p.primarySoft} stroke={p.ink} strokeWidth={2} />
              <line x1={120} y1={186} x2={360} y2={72} stroke={p.primary} strokeWidth={1.5} strokeDasharray="5 4" />
              <text x={240} y={206} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.ink}>{l.length ?? ''}</text>
              <text x={108} y={132} textAnchor="end" fontSize={12} fontWeight={700} fill={p.ink}>{l.breadth ?? ''}</text>
              {l.diagonal && <text x={240} y={122} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={p.primary}>{l.diagonal}</text>}
            </>
          )}
          {spec.mode === 'circle_sector' && (
            <>
              <circle cx={240} cy={134} r={68} fill={p.surface} stroke={p.ink} strokeWidth={2} />
              <path d={pieArcPath(240, 134, 68, 0, 90)} fill={p.primarySoft} stroke={p.primary} strokeWidth={2} />
              <text x={278} y={118} fontSize={12} fontWeight={700} fill={p.primary}>{l.angle ?? 'θ'}</text>
              <text x={240} y={216} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.ink}>{l.radius ?? ''}</text>
            </>
          )}
          {spec.mode === 'cylinder' && (
            <>
              <rect x={175} y={76} width={130} height={106} fill={p.primarySoft} stroke={p.ink} strokeWidth={1.8} />
              <ellipse cx={240} cy={76} rx={65} ry={18} fill={p.bg} stroke={p.ink} strokeWidth={1.8} />
              <ellipse cx={240} cy={182} rx={65} ry={18} fill={p.primarySoft} stroke={p.ink} strokeWidth={1.8} />
              <text x={240} y={64} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={p.ink}>{l.radius ?? ''}</text>
              <text x={318} y={132} fontSize={11.5} fontWeight={700} fill={p.ink}>{l.height ?? ''}</text>
            </>
          )}
          {spec.mode === 'cone' && (
            <>
              <polygon points="240,62 170,184 310,184" fill={p.primarySoft} stroke={p.ink} strokeWidth={1.8} />
              <ellipse cx={240} cy={184} rx={70} ry={16} fill={p.surface} stroke={p.ink} strokeWidth={1.8} />
              <line x1={240} y1={62} x2={240} y2={184} stroke={p.primary} strokeWidth={1.5} strokeDasharray="4 3" />
              <text x={248} y={128} fontSize={11.5} fontWeight={700} fill={p.primary}>{l.height ?? ''}</text>
              <text x={275} y={198} textAnchor="middle" fontSize={11.5} fontWeight={700} fill={p.ink}>{l.radius ?? ''}</text>
            </>
          )}
          {spec.mode === 'trapezium' && (
            <>
              <polygon points="170,74 310,74 355,184 125,184" fill={p.primarySoft} stroke={p.ink} strokeWidth={2} />
              <line x1={170} y1={74} x2={170} y2={184} stroke={p.primary} strokeWidth={1.5} strokeDasharray="4 3" />
              <text x={240} y={64} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.ink}>{l.top ?? ''}</text>
              <text x={240} y={204} textAnchor="middle" fontSize={12} fontWeight={700} fill={p.ink}>{l.base ?? ''}</text>
              <text x={176} y={132} fontSize={11.5} fontWeight={700} fill={p.primary}>{l.height ?? ''}</text>
            </>
          )}
          {(spec.mode === 'coordinate_line' || spec.mode === 'triangle' || spec.mode === 'circle_chord') && (
            <>
              <line x1={110} y1={184} x2={370} y2={184} stroke={p.ink} strokeWidth={1.5} />
              <line x1={240} y1={54} x2={240} y2={205} stroke={p.ink} strokeWidth={1.5} />
              {spec.points && spec.points.length >= 2 && (
                <>
                  <line
                    x1={240 + spec.points[0].x * 16}
                    y1={184 - spec.points[0].y * 16}
                    x2={240 + spec.points[1].x * 16}
                    y2={184 - spec.points[1].y * 16}
                    stroke={p.primary}
                    strokeWidth={2.2}
                  />
                  {spec.points.map((pt, i) => (
                    <g key={i}>
                      <circle cx={240 + pt.x * 16} cy={184 - pt.y * 16} r={4.5} fill={p.primary} />
                      <text x={240 + pt.x * 16} y={184 - pt.y * 16 - 8} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={p.ink}>{pt.label}</text>
                    </g>
                  ))}
                </>
              )}
            </>
          )}
        </>,
      );
    }

    case 'PROBABILITY_TREE': {
      const w = 520;
      const h = 235;
      const rx = 56;
      const ry = 136;
      const bc = Math.max(spec.branches.length, 1);
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          <circle cx={rx} cy={ry} r={18} fill={p.primarySoft} stroke={p.primary} strokeWidth={1.8} />
          <text x={rx} y={ry + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={p.ink}>{spec.rootLabel}</text>
          {spec.branches.map((br, bi) => {
            const by = 82 + (bc === 1 ? 54 : (bi * 108) / (bc - 1));
            const bx = 220;
            return (
              <g key={bi}>
                <line x1={rx + 18} y1={ry} x2={bx - 28} y2={by} stroke={p.ink} strokeWidth={1.7} />
                <text x={(rx + bx) / 2} y={(ry + by) / 2 - 5} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={p.primary}>{br.prob}</text>
                <rect x={bx - 28} y={by - 15} width={56} height={30} rx={6} fill={p.surface} stroke={p.ink} strokeWidth={1.5} />
                <text x={bx} y={by + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={p.ink}>{br.label}</text>
                {br.children.map((ch, ci) => {
                  const cy = by + (ci - (br.children.length - 1) / 2) * 34;
                  const cx = 408;
                  return (
                    <g key={ci}>
                      <line x1={bx + 28} y1={by} x2={cx - 32} y2={cy} stroke={ch.highlight ? p.secondary : p.muted} strokeWidth={ch.highlight ? 2.2 : 1.4} />
                      <text x={(bx + cx) / 2} y={(by + cy) / 2 - 4} textAnchor="middle" fontSize={10} fontWeight={700} fill={ch.highlight ? p.secondary : p.muted}>{ch.prob}</text>
                      <rect x={cx - 32} y={cy - 12} width={92} height={24} rx={5} fill={ch.highlight ? p.secondarySoft : p.surface} stroke={ch.highlight ? p.secondary : p.border} strokeWidth={1.4} />
                      <text x={cx + 14} y={cy + 4} textAnchor="middle" fontSize={10.5} fontWeight={600} fill={p.ink}>{ch.label}</text>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </>,
      );
    }

    case 'FLOW_NETWORK': {
      const maxLvl = Math.max(...spec.nodes.map((n) => n.level), 0);
      const maxRow = Math.max(...spec.nodes.map((n) => n.row), 0);
      const w = Math.max(520, (maxLvl + 1) * 145 + 60);
      const h = Math.max(195, (maxRow + 1) * 68 + 80);
      const stepX = (w - 130) / Math.max(maxLvl, 1);
      const pos = (lvl: number, row: number) => ({ x: maxLvl === 0 ? w / 2 : 65 + lvl * stepX, y: 76 + row * 64 });
      const byId = new Map(spec.nodes.map((n) => [n.id, pos(n.level, n.row)]));
      return svgFrame(
        w,
        h,
        <>
          <Header title={spec.title} width={w} p={p} />
          {spec.edges.map((e, i) => {
            const a = byId.get(e.from);
            const b = byId.get(e.to);
            if (!a || !b) return null;
            return (
              <g key={i}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={p.muted} strokeWidth={1.8} strokeDasharray={e.dashed ? '4 3' : undefined} />
                {e.label && (
                  <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 6} textAnchor="middle" fontSize={10} fontWeight={600} fill={p.primary}>{e.label}</text>
                )}
              </g>
            );
          })}
          {spec.nodes.map((n) => {
            const pt = pos(n.level, n.row);
            const fill = n.tone === 'accent' ? p.primarySoft : n.tone === 'positive' ? p.secondarySoft : n.tone === 'warning' ? p.warningSoft : n.tone === 'negative' ? p.dangerSoft : p.surface;
            const stroke = n.tone === 'accent' ? p.primary : n.tone === 'positive' ? p.secondary : n.tone === 'warning' ? p.warning : n.tone === 'negative' ? p.danger : p.border;
            return (
              <g key={n.id}>
                <rect x={pt.x - 54} y={pt.y - 20} width={108} height={40} rx={7} fill={fill} stroke={stroke} strokeWidth={1.6} />
                <text x={pt.x} y={pt.y + (n.sublabel ? -2 : 4)} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={p.ink}>{n.label}</text>
                {n.sublabel && <text x={pt.x} y={pt.y + 12} textAnchor="middle" fontSize={9.5} fill={p.muted}>{n.sublabel}</text>}
              </g>
            );
          })}
          {spec.footerNote && <text x={w / 2} y={h - 10} textAnchor="middle" fontSize={10.5} fill={p.muted}>{spec.footerNote}</text>}
        </>,
      );
    }
  }
};
