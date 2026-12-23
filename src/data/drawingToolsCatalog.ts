import { DrawingToolId } from '../types/chart';

export type DrawingCategoryId =
  | 'favorites'
  | 'tools'
  | 'trend'
  | 'gann'
  | 'patterns'
  | 'forecasting'
  | 'shapes'
  | 'annotation'
  | 'visuals';

export interface DrawingCatalogItem {
  id: string;
  label: string;
  category: Exclude<DrawingCategoryId, 'favorites' | 'tools'>;
  categoryHeading: string;
  interactiveTool?: DrawingToolId;
}

export const DRAWING_CATEGORY_TABS: Array<{ id: DrawingCategoryId; label: string }> = [
  { id: 'favorites', label: 'Favorites' },
  { id: 'tools', label: 'Tools' },
  { id: 'trend', label: 'Trend tools' },
  { id: 'gann', label: 'Gann and Fibonacci' },
  { id: 'patterns', label: 'Patterns' },
  { id: 'forecasting', label: 'Forecasting and measurement' },
  { id: 'shapes', label: 'Geometric shapes' },
  { id: 'annotation', label: 'Annotation' },
  { id: 'visuals', label: 'Visuals' },
];

export const DEFAULT_FAVORITE_DRAWING_IDS: string[] = [
  'hline',
  'trendline',
  'hray',
  'fib',
  'range',
  'long',
  'short',
  'rectangle',
];

export const DRAWING_CATALOG_ITEMS: DrawingCatalogItem[] = [
  // TREND TOOLS (Screenshot 190151)
  { id: 'trendline', label: 'Trendline', category: 'trend', categoryHeading: 'TREND TOOLS', interactiveTool: 'trendline' },
  { id: 'ray', label: 'Ray', category: 'trend', categoryHeading: 'TREND TOOLS', interactiveTool: 'ray' },
  { id: 'info-line', label: 'Info line', category: 'trend', categoryHeading: 'TREND TOOLS', interactiveTool: 'info-line' },
  { id: 'extended-line', label: 'Extended line', category: 'trend', categoryHeading: 'TREND TOOLS', interactiveTool: 'extended-line' },
  { id: 'trend-angle', label: 'Trend angle', category: 'trend', categoryHeading: 'TREND TOOLS', interactiveTool: 'trend-angle' },
  { id: 'hline', label: 'Horizontal line', category: 'trend', categoryHeading: 'TREND TOOLS', interactiveTool: 'hline' },
  { id: 'hray', label: 'Horizontal ray', category: 'trend', categoryHeading: 'TREND TOOLS', interactiveTool: 'hray' },
  { id: 'vline', label: 'Vertical line', category: 'trend', categoryHeading: 'TREND TOOLS', interactiveTool: 'vline' },
  { id: 'crossline', label: 'Crossline', category: 'trend', categoryHeading: 'TREND TOOLS', interactiveTool: 'crossline' },
  { id: 'parallel-channel', label: 'Parallel channel', category: 'trend', categoryHeading: 'TREND TOOLS', interactiveTool: 'parallel-channel' },
  { id: 'regression-trend', label: 'Regression trend', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'flat-top-bottom', label: 'Flat top/bottom', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'disjoint-channel', label: 'Disjoint channel', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'pitchfork', label: 'Pitchfork', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'schiff-pitchfork', label: 'Schiff pitchfork', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'mod-schiff-pitchfork', label: 'Modified Schiff pitchfork', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'inside-pitchfork', label: 'Inside pitchfork', category: 'trend', categoryHeading: 'TREND TOOLS' },

  // GANN AND FIBONACCI (Screenshot 190202)
  { id: 'fib', label: 'Fib retracement', category: 'gann', categoryHeading: 'GANN AND FIBONACCI', interactiveTool: 'fib' },
  { id: 'fib-extension', label: 'Trend-based fib extension', category: 'gann', categoryHeading: 'GANN AND FIBONACCI', interactiveTool: 'fib-extension' },
  { id: 'fib-channel', label: 'Fib channel', category: 'gann', categoryHeading: 'GANN AND FIBONACCI' },
  { id: 'fib-timezone', label: 'Fib time zone', category: 'gann', categoryHeading: 'GANN AND FIBONACCI', interactiveTool: 'fib-timezone' },
  { id: 'fib-speed-fan', label: 'Fib speed resistance fan', category: 'gann', categoryHeading: 'GANN AND FIBONACCI' },
  { id: 'fib-trend-time', label: 'Trend-based fib time', category: 'gann', categoryHeading: 'GANN AND FIBONACCI' },
  { id: 'fib-circles', label: 'Fib circles', category: 'gann', categoryHeading: 'GANN AND FIBONACCI' },
  { id: 'fib-spiral', label: 'Fib spiral', category: 'gann', categoryHeading: 'GANN AND FIBONACCI' },
  { id: 'fib-arcs', label: 'Fib speed resistance arcs', category: 'gann', categoryHeading: 'GANN AND FIBONACCI' },
  { id: 'fib-wedge', label: 'Fib wedge', category: 'gann', categoryHeading: 'GANN AND FIBONACCI' },
  { id: 'pitchfan', label: 'Pitchfan', category: 'gann', categoryHeading: 'GANN AND FIBONACCI' },
  { id: 'gann-box', label: 'Gann box', category: 'gann', categoryHeading: 'GANN AND FIBONACCI' },
  { id: 'gann-fixed-square', label: 'Gann fixed square', category: 'gann', categoryHeading: 'GANN AND FIBONACCI' },
  { id: 'gann-square', label: 'Gann square', category: 'gann', categoryHeading: 'GANN AND FIBONACCI' },
  { id: 'gann-fan', label: 'Gann fan', category: 'gann', categoryHeading: 'GANN AND FIBONACCI' },

  // PATTERNS (Screenshot 190212)
  { id: 'xabcd', label: 'XABCD pattern', category: 'patterns', categoryHeading: 'PATTERNS' },
  { id: 'cypher', label: 'Cypher pattern', category: 'patterns', categoryHeading: 'PATTERNS' },
  { id: 'head-shoulders', label: 'Head and shoulders', category: 'patterns', categoryHeading: 'PATTERNS' },
  { id: 'abcd', label: 'ABCD pattern', category: 'patterns', categoryHeading: 'PATTERNS' },
  { id: 'triangle-pattern', label: 'Triangle pattern', category: 'patterns', categoryHeading: 'PATTERNS' },
  { id: 'three-drives', label: 'Three drives pattern', category: 'patterns', categoryHeading: 'PATTERNS' },
  { id: 'elliott-impulse', label: 'Elliott impulse wave (1·2·3·4·5)', category: 'patterns', categoryHeading: 'PATTERNS' },
  { id: 'elliott-correction', label: 'Elliott correction wave (A·B·C)', category: 'patterns', categoryHeading: 'PATTERNS' },
  { id: 'elliott-triangle', label: 'Elliott triangle wave (A·B·C·D·E)', category: 'patterns', categoryHeading: 'PATTERNS' },
  { id: 'elliott-double', label: 'Elliott double combo wave (W·X·Y)', category: 'patterns', categoryHeading: 'PATTERNS' },
  { id: 'elliott-triple', label: 'Elliott triple combo wave (W·X·Y·X·Z)', category: 'patterns', categoryHeading: 'PATTERNS' },
  { id: 'cyclic-lines', label: 'Cyclic lines', category: 'patterns', categoryHeading: 'PATTERNS' },
  { id: 'time-cycles', label: 'Time cycles', category: 'patterns', categoryHeading: 'PATTERNS' },
  { id: 'sine-line', label: 'Sine line', category: 'patterns', categoryHeading: 'PATTERNS' },

  // FORECASTING AND MEASUREMENT (Screenshot 190219)
  { id: 'long', label: 'Long position', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT', interactiveTool: 'long' },
  { id: 'short', label: 'Short position', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT', interactiveTool: 'short' },
  { id: 'position-forecast', label: 'Position forecast', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT' },
  { id: 'bar-pattern', label: 'Bar pattern', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT' },
  { id: 'ghost-feed', label: 'Ghost feed', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT' },
  { id: 'sector', label: 'Sector', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT' },
  { id: 'anchored-vwap', label: 'Anchored VWAP', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT', interactiveTool: 'anchored-vwap' },
  { id: 'range', label: 'Fixed range volume profile', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT', interactiveTool: 'range' },
  { id: 'anchored-vp', label: 'Anchored volume profile', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT' },
  { id: 'price-range', label: 'Price range', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT', interactiveTool: 'price-range' },
  { id: 'date-range', label: 'Date range', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT', interactiveTool: 'date-range' },
  { id: 'date-price-range', label: 'Date and price range', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT', interactiveTool: 'date-price-range' },

  // GEOMETRIC SHAPES (Screenshot 190251)
  { id: 'brush', label: 'Brush', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES', interactiveTool: 'brush' },
  { id: 'highlighter', label: 'Highlighter', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES', interactiveTool: 'highlighter' },
  { id: 'arrow-marker', label: 'Arrow marker', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'arrow', label: 'Arrow', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES', interactiveTool: 'arrow' },
  { id: 'arrow-up', label: 'Arrow mark up', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'arrow-down', label: 'Arrow mark down', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'rectangle', label: 'Rectangle', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES', interactiveTool: 'rectangle' },
  { id: 'rotated-rectangle', label: 'Rotated rectangle', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'path', label: 'Path', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES', interactiveTool: 'path' },
  { id: 'circle', label: 'Circle', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES', interactiveTool: 'circle' },
  { id: 'ellipse', label: 'Ellipse', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES', interactiveTool: 'ellipse' },
  { id: 'polyline', label: 'Polyline', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'triangle', label: 'Triangle', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES', interactiveTool: 'triangle' },
  { id: 'arc', label: 'Arc', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'curve', label: 'Curve', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'double-curve', label: 'Double curve', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },

  // ANNOTATION (Screenshot 190307)
  { id: 'text', label: 'Text', category: 'annotation', categoryHeading: 'ANNOTATION', interactiveTool: 'text' },
  { id: 'anchored-text', label: 'Anchored text', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'note', label: 'Note', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'price-note', label: 'Price note', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'pin', label: 'Pin', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'table', label: 'Table', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'callout', label: 'Callout', category: 'annotation', categoryHeading: 'ANNOTATION', interactiveTool: 'callout' },
  { id: 'comment', label: 'Comment', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'price-label', label: 'Price label', category: 'annotation', categoryHeading: 'ANNOTATION', interactiveTool: 'price-label' },
  { id: 'signpost', label: 'Signpost', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'flag-mark', label: 'Flag mark', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'image', label: 'Image', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'post', label: 'Post', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'idea', label: 'Idea', category: 'annotation', categoryHeading: 'ANNOTATION' },

  // VISUALS (Screenshot 190317)
  { id: 'emojis', label: 'Emojis', category: 'visuals', categoryHeading: 'VISUALS' },
  { id: 'stickers', label: 'Stickers', category: 'visuals', categoryHeading: 'VISUALS' },
  { id: 'icons', label: 'Icons', category: 'visuals', categoryHeading: 'VISUALS' },
];

export interface ToolPlacementSpec {
  label: string;
  anchors: number; // 0 for freehand or multi-point
  isFreehand?: boolean;
  isMultiPoint?: boolean;
  isTextTool?: boolean;
  defaultColor?: string;
  defaultLineWidth?: number;
  defaultFillOpacity?: number;
}

export const DEFAULT_FIB_LEVELS = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];

export const TOOL_PLACEMENT_SPEC: Record<Exclude<DrawingToolId, 'cursor' | 'eraser'>, ToolPlacementSpec> = {
  measure: { label: 'Measure', anchors: 2, defaultColor: '#1848CC' },
  trendline: { label: 'Trendline', anchors: 2 },
  ray: { label: 'Ray', anchors: 2 },
  'info-line': { label: 'Info line', anchors: 2 },
  'extended-line': { label: 'Extended line', anchors: 2 },
  'trend-angle': { label: 'Trend angle', anchors: 2 },
  hline: { label: 'Horizontal line', anchors: 1 },
  hray: { label: 'Horizontal ray', anchors: 1 },
  vline: { label: 'Vertical line', anchors: 1 },
  crossline: { label: 'Crossline', anchors: 1 },
  'parallel-channel': { label: 'Parallel channel', anchors: 3, defaultFillOpacity: 12 },
  fib: { label: 'Fib retracement', anchors: 2, defaultFillOpacity: 10 },
  'fib-extension': { label: 'Fib extension', anchors: 3, defaultFillOpacity: 8 },
  'fib-timezone': { label: 'Fib time zone', anchors: 2 },
  long: { label: 'Long position', anchors: 2, defaultColor: '#056656' },
  short: { label: 'Short position', anchors: 2, defaultColor: '#991F29' },
  range: { label: 'Volume profile', anchors: 2 },
  'anchored-vwap': { label: 'Anchored VWAP', anchors: 1, defaultColor: '#2962FF', defaultLineWidth: 2 },
  'price-range': { label: 'Price range', anchors: 2, defaultColor: '#1848CC' },
  'date-range': { label: 'Date range', anchors: 2, defaultColor: '#1848CC' },
  'date-price-range': { label: 'Date & price range', anchors: 2, defaultColor: '#1848CC' },
  brush: { label: 'Brush', anchors: 0, isFreehand: true, defaultLineWidth: 2.5 },
  highlighter: { label: 'Highlighter', anchors: 0, isFreehand: true, defaultColor: '#F59E0B', defaultLineWidth: 14, defaultFillOpacity: 32 },
  arrow: { label: 'Arrow', anchors: 2 },
  rectangle: { label: 'Rectangle', anchors: 2, defaultFillOpacity: 12 },
  circle: { label: 'Circle', anchors: 2, defaultFillOpacity: 12 },
  ellipse: { label: 'Ellipse', anchors: 2, defaultFillOpacity: 12 },
  triangle: { label: 'Triangle', anchors: 3, defaultFillOpacity: 12 },
  path: { label: 'Path', anchors: 0, isMultiPoint: true },
  text: { label: 'Text', anchors: 1, isTextTool: true, defaultColor: '#131722' },
  callout: { label: 'Callout', anchors: 2, isTextTool: true, defaultColor: '#1848CC' },
  'price-label': { label: 'Price label', anchors: 1, defaultColor: '#1848CC' },
};

export const DRAWING_COLOR_PALETTE = [
  '#1848CC',
  '#131722',
  '#056656',
  '#D9303E',
  '#F59E0B',
  '#7C3AED',
  '#0EA5E9',
  '#787B86',
];

// Authentic TradingView 10-column x 8-row color picker matrix (Screenshots 000642, 000656, 000710)
export const TV_COLOR_MATRIX: string[][] = [
  ['#FFFFFF', '#E0E3EB', '#B2B5BE', '#9598A1', '#787B86', '#5D606B', '#434651', '#2A2E39', '#131722', '#000000'],
  ['#F23645', '#FF9800', '#FFEB3B', '#4CAF50', '#089981', '#00BCD4', '#2962FF', '#673AB7', '#9C27B0', '#E91E63'],
  ['#FCCBCD', '#FFE0B2', '#FFF9C4', '#C8E6C9', '#ACE5DC', '#B2EBF2', '#BBD9FB', '#D1C4E9', '#E1BEE7', '#F8BBD0'],
  ['#FAA1A4', '#FFCC80', '#FFF59D', '#A5D6A7', '#70CCBD', '#80DEEA', '#90BFF9', '#B39DDB', '#CE93D8', '#F48FB1'],
  ['#F77C80', '#FFB74D', '#FFF176', '#81C784', '#42BDA8', '#4DD0E1', '#5B9CF6', '#9575CD', '#BA68C8', '#F06292'],
  ['#F7525F', '#FFA726', '#FFEE58', '#66BB6A', '#22AB94', '#26C6DA', '#3179F5', '#7E57C2', '#AB47BC', '#EC407A'],
  ['#B22833', '#F57C00', '#FBC02D', '#388E3C', '#06806B', '#0097A7', '#1848CC', '#512DA8', '#7B1FA2', '#C2185B'],
  ['#801922', '#E65100', '#F57F17', '#1B5E20', '#056656', '#006064', '#0C3299', '#311B92', '#4A148C', '#880E4F'],
];

export const TV_CUSTOM_COLORS_DEFAULT = ['#D1C8BE', '#E5E5E5', '#FF6D00', '#00E5FF', '#FFE57F', '#CBD9F6'];

export const DEFAULT_DRAWING_TEMPLATES: Array<{
  id: string;
  name: string;
  color: string;
  strokeOpacity: number;
  fillColor: string;
  fillOpacity: number;
  textColor: string;
  lineWidth: number;
  lineStyle: 'solid' | 'dashed' | 'dotted';
}> = [
  { id: 'tpl-breaker', name: 'breaker block', color: '#787B86', strokeOpacity: 0, fillColor: '#9C9C9C', fillOpacity: 42, textColor: '#131722', lineWidth: 1, lineStyle: 'solid' },
  { id: 'tpl-breakout', name: 'breakout resis', color: '#1848CC', strokeOpacity: 100, fillColor: '#1848CC', fillOpacity: 16, textColor: '#131722', lineWidth: 1, lineStyle: 'dashed' },
  { id: 'tpl-buy-zone', name: 'Buy zone', color: '#2962FF', strokeOpacity: 0, fillColor: '#2962FF', fillOpacity: 24, textColor: '#1848CC', lineWidth: 1, lineStyle: 'solid' },
  { id: 'tpl-fvg', name: 'fvg', color: '#9C9C9C', strokeOpacity: 0, fillColor: '#B2B5BE', fillOpacity: 32, textColor: '#131722', lineWidth: 1, lineStyle: 'solid' },
  { id: 'tpl-poi', name: 'poi', color: '#434651', strokeOpacity: 0, fillColor: '#787B86', fillOpacity: 28, textColor: '#131722', lineWidth: 1, lineStyle: 'solid' },
  { id: 'tpl-res', name: 'resistance zone', color: '#434651', strokeOpacity: 0, fillColor: '#9598A1', fillOpacity: 34, textColor: '#131722', lineWidth: 1, lineStyle: 'solid' },
  { id: 'tpl-sell-zone', name: 'sell zone', color: '#434651', strokeOpacity: 0, fillColor: '#787B86', fillOpacity: 36, textColor: '#131722', lineWidth: 1, lineStyle: 'solid' },
  { id: 'tpl-sup', name: 'support zone', color: '#2962FF', strokeOpacity: 0, fillColor: '#5B9CF6', fillOpacity: 28, textColor: '#0C3299', lineWidth: 1, lineStyle: 'solid' },
];


