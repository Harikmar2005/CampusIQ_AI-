import { z } from 'zod';

export type VisualGeneratorType =
  | 'SHAPE_SERIES'
  | 'TRANSFORM_VIEW'
  | 'PAPER_FOLD_CUT'
  | 'EMBEDDED_COUNT'
  | 'CUBE_NET_DICE'
  | 'DATA_TABLE'
  | 'BAR_CHART'
  | 'LINE_CHART'
  | 'PIE_CHART'
  | 'HISTOGRAM'
  | 'MIXED_CHART'
  | 'SEATING_DIAGRAM'
  | 'BLOOD_TREE'
  | 'DIRECTION_MAP'
  | 'VENN_DIAGRAM'
  | 'RANKING_LINE'
  | 'GEOMETRY_FIGURE'
  | 'PROBABILITY_TREE'
  | 'FLOW_NETWORK';

export type QuestionVisualType = 'NONE' | 'SVG_GENERATOR' | 'IMAGE_ASSET';

export type QuestionVerificationStatus =
  | 'DRAFT'
  | 'AUTO_VALIDATED'
  | 'TRAINER_REVIEWED'
  | 'PUBLISHED'
  | 'REJECTED';

// ============================================================================
// STRUCTURED DIAGRAM PAYLOADS (Compact JSON — no repeated raw SVG markup)
// ============================================================================

export type ShapeKind =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'diamond'
  | 'pentagon'
  | 'hexagon'
  | 'arrow'
  | 'star'
  | 'cross'
  | 'dot'
  | 'ring'
  | 'semicircle';

export interface SeriesCell {
  label?: string;
  shape: ShapeKind;
  rotation?: number; // degrees
  fill?: 'solid' | 'outline' | 'striped' | 'accent';
  dots?: number;
  innerShape?: ShapeKind;
  sides?: number;
  isMissing?: boolean;
  scale?: number;
  highlight?: boolean;
}

export interface ShapeSeriesData {
  generator: 'SHAPE_SERIES';
  mode: 'series' | 'classification' | 'completion_grid' | 'pattern';
  title: string;
  columns?: number;
  cells: SeriesCell[];
}

export interface TransformViewData {
  generator: 'TRANSFORM_VIEW';
  mode: 'mirror_vertical' | 'water_horizontal' | 'rotation_cw' | 'reflection_diag';
  title: string;
  angleDeg?: number;
  sourceLabel?: string;
  glyph?: string;
  elements: Array<{
    shape: ShapeKind;
    x: number; // 0..100 local box
    y: number; // 0..100 local box
    size?: number;
    rotation?: number;
    fill?: 'solid' | 'outline' | 'accent';
  }>;
  showAnswerOverlay?: boolean;
  interactive?: boolean;
}

export interface PaperFoldCutData {
  generator: 'PAPER_FOLD_CUT';
  title: string;
  folds: Array<'right_to_left' | 'bottom_to_top' | 'left_to_right' | 'top_to_bottom' | 'diag_tl_br'>;
  punches: Array<{
    shape: 'circle' | 'square' | 'triangle' | 'diamond';
    x: number; // 0..100 inside final folded sheet
    y: number; // 0..100 inside final folded sheet
    r?: number;
  }>;
  interactive?: boolean;
}

export interface EmbeddedCountData {
  generator: 'EMBEDDED_COUNT';
  mode: 'triangle_subdivide' | 'grid_squares' | 'grid_rectangles' | 'composite_pattern' | 'embedded_probe';
  title: string;
  rows?: number;
  cols?: number;
  levels?: number; // horizontal divisions inside triangle
  verticalSplits?: number; // vertical lines from apex
  diagonals?: boolean;
  highlightLabel?: string;
  probeShape?: ShapeKind;
  caption?: string;
}

export interface CubeNetDiceData {
  generator: 'CUBE_NET_DICE';
  mode: 'dice_views' | 'cube_net' | 'painted_cube';
  title: string;
  views?: Array<{
    label: string;
    top: string;
    front: string;
    right: string;
  }>;
  netFaces?: {
    top: string;
    middle: [string, string, string, string];
    bottom: string;
  };
  cubeN?: number;
  paintedFaces?: string;
}

export interface DataTableData {
  generator: 'DATA_TABLE';
  title: string;
  unit?: string;
  headers: string[];
  rows: Array<Array<string | number>>;
  highlightCell?: { row: number; col: number };
  footnote?: string;
}

export interface BarChartData {
  generator: 'BAR_CHART';
  title: string;
  yLabel?: string;
  unit?: string;
  categories: string[];
  series: Array<{
    name: string;
    values: number[];
    colorKey?: 'primary' | 'secondary' | 'tertiary';
  }>;
  showValues?: boolean;
}

export interface LineChartData {
  generator: 'LINE_CHART';
  title: string;
  yLabel?: string;
  unit?: string;
  categories: string[];
  series: Array<{
    name: string;
    values: number[];
    colorKey?: 'primary' | 'secondary' | 'tertiary';
  }>;
  showValues?: boolean;
}

export interface PieChartData {
  generator: 'PIE_CHART';
  title: string;
  totalLabel?: string;
  totalValue?: number;
  unit?: string;
  slices: Array<{
    label: string;
    value: number; // percentage or absolute value
    display?: string;
  }>;
}

export interface HistogramData {
  generator: 'HISTOGRAM';
  title: string;
  xLabel?: string;
  yLabel?: string;
  bins: Array<{
    range: string;
    frequency: number;
  }>;
}

export interface MixedChartData {
  generator: 'MIXED_CHART';
  title: string;
  barLabel: string;
  lineLabel: string;
  categories: string[];
  barValues: number[];
  lineValues: number[];
  barUnit?: string;
  lineUnit?: string;
}

export interface SeatingDiagramData {
  generator: 'SEATING_DIAGRAM';
  mode: 'circular' | 'linear' | 'parallel';
  title: string;
  facing?: 'center' | 'outward' | 'north' | 'south';
  seats: Array<{
    label: string;
    position?: string;
    highlight?: boolean;
    facing?: 'north' | 'south' | 'center' | 'outward';
  }>;
  secondaryRow?: Array<{
    label: string;
    highlight?: boolean;
  }>;
  caption?: string;
}

export interface BloodTreeData {
  generator: 'BLOOD_TREE';
  title: string;
  nodes: Array<{
    id: string;
    label: string;
    gender: 'M' | 'F' | 'U';
    gen: number; // 0 = top, 1 = middle, 2 = bottom
    col: number; // 0..4 horizontal slot
    highlight?: boolean;
  }>;
  edges: Array<{
    from: string;
    to: string;
    relation: 'spouse' | 'parent' | 'sibling';
  }>;
}

export interface DirectionMapData {
  generator: 'DIRECTION_MAP';
  title: string;
  unit?: string;
  startLabel?: string;
  endLabel?: string;
  points: Array<{
    x: number;
    y: number;
    label?: string;
  }>;
  segmentLabels?: string[];
  showDisplacement?: boolean;
}

export interface VennDiagramData {
  generator: 'VENN_DIAGRAM';
  mode: 'two_set' | 'three_set';
  title: string;
  universeTotal?: number;
  outside?: number | string;
  sets: string[]; // length 2 or 3
  regions: Record<string, number | string>;
  // two_set keys: 'aOnly', 'bOnly', 'ab'
  // three_set keys: 'aOnly', 'bOnly', 'cOnly', 'ab', 'bc', 'ac', 'abc'
}

export interface RankingLineData {
  generator: 'RANKING_LINE';
  title: string;
  totalLabel?: string;
  markers: Array<{
    pos: number; // 0..100 normalized
    label: string;
    sublabel?: string;
    highlight?: boolean;
  }>;
}

export interface GeometryFigureData {
  generator: 'GEOMETRY_FIGURE';
  mode:
    | 'right_triangle'
    | 'triangle'
    | 'rectangle'
    | 'circle_sector'
    | 'circle_chord'
    | 'trapezium'
    | 'cylinder'
    | 'cone'
    | 'coordinate_line';
  title: string;
  labels: Record<string, string>;
  highlight?: string;
  points?: Array<{ x: number; y: number; label: string }>;
}

export interface ProbabilityTreeData {
  generator: 'PROBABILITY_TREE';
  title: string;
  rootLabel: string;
  branches: Array<{
    label: string;
    prob: string;
    children: Array<{
      label: string;
      prob: string;
      outcome?: string;
      highlight?: boolean;
    }>;
  }>;
}

export interface FlowNetworkData {
  generator: 'FLOW_NETWORK';
  mode: 'pipes_tank' | 'work_timeline' | 'decision_tree' | 'argument_map' | 'cause_effect' | 'sequence_flow';
  title: string;
  nodes: Array<{
    id: string;
    label: string;
    sublabel?: string;
    level: number; // column or tier
    row: number;
    tone?: 'default' | 'accent' | 'positive' | 'negative' | 'warning';
  }>;
  edges: Array<{
    from: string;
    to: string;
    label?: string;
    dashed?: boolean;
  }>;
  footerNote?: string;
}

export type VisualDiagramSpec =
  | ShapeSeriesData
  | TransformViewData
  | PaperFoldCutData
  | EmbeddedCountData
  | CubeNetDiceData
  | DataTableData
  | BarChartData
  | LineChartData
  | PieChartData
  | HistogramData
  | MixedChartData
  | SeatingDiagramData
  | BloodTreeData
  | DirectionMapData
  | VennDiagramData
  | RankingLineData
  | GeometryFigureData
  | ProbabilityTreeData
  | FlowNetworkData;

export const VisualDiagramSpecSchema = z.object({
  generator: z.enum([
    'SHAPE_SERIES',
    'TRANSFORM_VIEW',
    'PAPER_FOLD_CUT',
    'EMBEDDED_COUNT',
    'CUBE_NET_DICE',
    'DATA_TABLE',
    'BAR_CHART',
    'LINE_CHART',
    'PIE_CHART',
    'HISTOGRAM',
    'MIXED_CHART',
    'SEATING_DIAGRAM',
    'BLOOD_TREE',
    'DIRECTION_MAP',
    'VENN_DIAGRAM',
    'RANKING_LINE',
    'GEOMETRY_FIGURE',
    'PROBABILITY_TREE',
    'FLOW_NETWORK',
  ]),
  title: z.string().trim().min(2).max(160),
}).passthrough();
