export interface Candle {
  time: number; // unix seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type SymbolId =
  | 'XAUUSD'
  | 'BTCUSD'
  | 'MNQZ2026'
  | 'MESZ2026'
  | 'MGCZ2026'
  | 'MYMZ2026'
  | 'MCLF2027'
  | 'NAS100';

export type TimeframeId = '1m' | '5m' | '15m' | '30m' | '1h' | '4h' | '1D';

export interface SymbolConfig {
  id: SymbolId;
  name: string;
  exchange: string;
  currency: string;
  currencies: string[];
  defaultTimeframe: TimeframeId;
  badgeColor: string;
  badgeGlyph: string;
  badgeType: 'btc' | 'gold' | 'nasdaq' | 'sp500' | 'dow' | 'oil' | 'goldbars';
  price: number;
  change: number;
  changePercent: number;
  lastCloseBoxPrice: number;
  decimals: number;
  tickStep: number;
  boldEvery: number;
  countdownSeconds: number;
  yMinDefault: number;
  yMaxDefault: number;
  candles: Candle[];
  dateTickLabel: string;
}

export type IndicatorKind =
  | 'ut-bot'
  | 'ayn-shark'
  | 'killzones'
  | 'luxa-hist'
  | 'ema'
  | 'sma'
  | 'bb'
  | 'vwap'
  | 'supertrend';

export type IndicatorLineStyle = 'solid' | 'dashed' | 'dotted';

export type IndicatorSource = 'close' | 'open' | 'hl2' | 'hlc3' | 'ohlc4';

export type IndicatorPlotType = 'line' | 'step' | 'area' | 'bands';

export interface IndicatorInputs {
  // Generic / numeric parameters
  length?: number;
  fastLength?: number;
  slowLength?: number;
  keyValue?: number;
  atrPeriod?: number;
  multiplier?: number;
  source?: IndicatorSource;
  smoothing?: 'EMA' | 'SMA';
  useHeikinAshi?: boolean;
  // Session killzone parameters
  sessionCount?: number;
  asiaSession?: string;
  lndnSession?: string;
  nyamSession?: string;
  showLabels?: boolean;
}

export interface IndicatorStyle {
  primaryColor: string;
  secondaryColor: string;
  lineWidth: number;
  lineStyle: IndicatorLineStyle;
  plotType: IndicatorPlotType;
  fillOpacity: number; // 0..100
  showPlot: boolean;
  showPriceLabel: boolean;
}

export interface IndicatorItem {
  id: string;
  kind: IndicatorKind;
  displayLabel: string;
  fullName: string;
  visible: boolean;
  hasError?: boolean;
  errorMessage?: string;
  category: 'overlay' | 'session' | 'volatility';
  inputs: IndicatorInputs;
  defaultInputs: IndicatorInputs;
  style: IndicatorStyle;
  defaultStyle: IndicatorStyle;
  timeframeVisibility: Record<TimeframeId, boolean>;
}

export interface IndicatorCatalogEntry {
  catalogId: string;
  kind: IndicatorKind;
  title: string;
  shortLabel: string;
  author: string;
  tab: 'technicals' | 'community' | 'personal';
  category: 'overlay' | 'session' | 'volatility';
  description: string;
  defaultInputs: IndicatorInputs;
  defaultStyle: IndicatorStyle;
  hasError?: boolean;
  errorMessage?: string;
}

export type DrawingToolId =
  | 'cursor'
  | 'hline'
  | 'trendline'
  | 'range'
  | 'hray'
  | 'rectangle'
  | 'long'
  | 'short'
  | 'fib'
  | 'measure'
  | 'eraser';

export type DrawingHideMode = 'none' | 'drawings' | 'indicators' | 'positions' | 'all';

export type DrawingMagnetMode = 'off' | 'weak' | 'strong';

export interface ChartPoint {
  barIndex: number; // float index relative to candle array
  price: number;
}

export interface DrawingObject {
  id: string;
  tool: Exclude<DrawingToolId, 'cursor' | 'measure' | 'eraser'>;
  symbol: SymbolId;
  points: ChartPoint[];
  color: string;
}

export type AppTabId = 'watchlist' | 'chart' | 'explore' | 'community' | 'profile';

export interface WatchlistEntry {
  id: SymbolId | string;
  ticker: string;
  name: string;
  exchange: string;
  price: string;
  change: string;
  changePct: string;
  isPositive: boolean;
  category: 'Crypto' | 'Metals' | 'Futures' | 'Forex';
  selectableSymbol?: SymbolId;
}
