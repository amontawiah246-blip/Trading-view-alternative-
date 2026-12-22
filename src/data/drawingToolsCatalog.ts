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
  { id: 'ray', label: 'Ray', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'info-line', label: 'Info line', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'extended-line', label: 'Extended line', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'trend-angle', label: 'Trend angle', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'hline', label: 'Horizontal line', category: 'trend', categoryHeading: 'TREND TOOLS', interactiveTool: 'hline' },
  { id: 'hray', label: 'Horizontal ray', category: 'trend', categoryHeading: 'TREND TOOLS', interactiveTool: 'hray' },
  { id: 'vline', label: 'Vertical line', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'crossline', label: 'Crossline', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'parallel-channel', label: 'Parallel channel', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'regression-trend', label: 'Regression trend', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'flat-top-bottom', label: 'Flat top/bottom', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'disjoint-channel', label: 'Disjoint channel', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'pitchfork', label: 'Pitchfork', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'schiff-pitchfork', label: 'Schiff pitchfork', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'mod-schiff-pitchfork', label: 'Modified Schiff pitchfork', category: 'trend', categoryHeading: 'TREND TOOLS' },
  { id: 'inside-pitchfork', label: 'Inside pitchfork', category: 'trend', categoryHeading: 'TREND TOOLS' },

  // GANN AND FIBONACCI (Screenshot 190202)
  { id: 'fib', label: 'Fib retracement', category: 'gann', categoryHeading: 'GANN AND FIBONACCI', interactiveTool: 'fib' },
  { id: 'fib-extension', label: 'Trend-based fib extension', category: 'gann', categoryHeading: 'GANN AND FIBONACCI' },
  { id: 'fib-channel', label: 'Fib channel', category: 'gann', categoryHeading: 'GANN AND FIBONACCI' },
  { id: 'fib-timezone', label: 'Fib time zone', category: 'gann', categoryHeading: 'GANN AND FIBONACCI' },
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
  { id: 'anchored-vwap', label: 'Anchored VWAP', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT' },
  { id: 'range', label: 'Fixed range volume profile', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT', interactiveTool: 'range' },
  { id: 'anchored-vp', label: 'Anchored volume profile', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT' },
  { id: 'price-range', label: 'Price range', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT', interactiveTool: 'measure' },
  { id: 'date-range', label: 'Date range', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT', interactiveTool: 'measure' },
  { id: 'date-price-range', label: 'Date and price range', category: 'forecasting', categoryHeading: 'FORECASTING AND MEASUREMENT', interactiveTool: 'measure' },

  // GEOMETRIC SHAPES (Screenshot 190251)
  { id: 'brush', label: 'Brush', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'highlighter', label: 'Highlighter', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'arrow-marker', label: 'Arrow marker', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'arrow', label: 'Arrow', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'arrow-up', label: 'Arrow mark up', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'arrow-down', label: 'Arrow mark down', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'rectangle', label: 'Rectangle', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES', interactiveTool: 'rectangle' },
  { id: 'rotated-rectangle', label: 'Rotated rectangle', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'path', label: 'Path', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'circle', label: 'Circle', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'ellipse', label: 'Ellipse', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'polyline', label: 'Polyline', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'triangle', label: 'Triangle', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'arc', label: 'Arc', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'curve', label: 'Curve', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },
  { id: 'double-curve', label: 'Double curve', category: 'shapes', categoryHeading: 'GEOMETRIC SHAPES' },

  // ANNOTATION (Screenshot 190307)
  { id: 'text', label: 'Text', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'anchored-text', label: 'Anchored text', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'note', label: 'Note', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'price-note', label: 'Price note', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'pin', label: 'Pin', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'table', label: 'Table', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'callout', label: 'Callout', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'comment', label: 'Comment', category: 'annotation', categoryHeading: 'ANNOTATION' },
  { id: 'price-label', label: 'Price label', category: 'annotation', categoryHeading: 'ANNOTATION' },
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
