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
  | 'eraser'
  | 'measure'
  // Trend tools
  | 'trendline'
  | 'ray'
  | 'info-line'
  | 'extended-line'
  | 'trend-angle'
  | 'hline'
  | 'hray'
  | 'vline'
  | 'crossline'
  | 'parallel-channel'
  // Gann & Fibonacci
  | 'fib'
  | 'fib-extension'
  | 'fib-timezone'
  // Forecasting & measurement
  | 'long'
  | 'short'
  | 'range'
  | 'anchored-vwap'
  | 'price-range'
  | 'date-range'
  | 'date-price-range'
  // Geometric shapes
  | 'brush'
  | 'highlighter'
  | 'arrow'
  | 'rectangle'
  | 'circle'
  | 'ellipse'
  | 'triangle'
  | 'path'
  // Annotation
  | 'text'
  | 'callout'
  | 'price-label';

export type DrawingHideMode = 'none' | 'drawings' | 'indicators' | 'positions' | 'all';

export type DrawingMagnetMode = 'off' | 'weak' | 'strong';

export type DrawingLineStyle = 'solid' | 'dashed' | 'dotted';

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
  strokeOpacity?: number; // 0..100
  fillColor?: string;
  fillOpacity?: number; // 0..100
  textColor?: string;
  profitColor?: string;
  stopColor?: string;
  lineWidth?: number;
  lineStyle?: DrawingLineStyle;
  extendLeft?: boolean;
  extendRight?: boolean;
  text?: string;
  fontSize?: number;
  locked?: boolean;
  visible?: boolean;
  fibLevels?: number[];
  /** Optional explicit TP/SL prices for long/short positions so edge handles resize independently */
  targetPrice?: number;
  stopPrice?: number;
}

export interface DrawingTemplate {
  id: string;
  name: string;
  color: string;
  strokeOpacity?: number;
  fillColor?: string;
  fillOpacity?: number;
  textColor?: string;
  lineWidth?: number;
  lineStyle?: DrawingLineStyle;
  profitColor?: string;
  stopColor?: string;
}

export type ChartType = 'candles' | 'hollow' | 'bars' | 'line' | 'area' | 'heikin-ashi';

export interface CompareOverlay {
  symbolId: SymbolId;
  color: string;
  mode: 'percent' | 'price';
  visible: boolean;
}

export interface PriceAlert {
  id: string;
  symbol: SymbolId;
  price: number;
  condition: 'crossing' | 'above' | 'below';
  note?: string;
  active: boolean;
  triggered: boolean;
  createdAt: number;
}

export interface IndicatorTemplate {
  id: string;
  name: string;
  indicators: IndicatorItem[];
  createdAt: number;
}

export interface ReplayState {
  mode: 'off' | 'selecting' | 'active';
  barIndex: number;
  playing: boolean;
  speedMs: number;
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

export type VisibilityMode = 'Visible on tap' | 'Always visible' | 'Always invisible';
export type ButtonVisibilityMode = 'Always visible' | 'Visible on tap' | 'Hidden';
export type LabelLineMode = 'Value, line' | 'Value' | 'Hidden';

export interface ChartSettings {
  // Symbol
  colorBarsBasedOnPrevClose: boolean;
  showBody: boolean;
  bodyBullColor: string;
  bodyBearColor: string;
  showBorders: boolean;
  borderBullColor: string;
  borderBearColor: string;
  showWick: boolean;
  wickBullColor: string;
  wickBearColor: string;
  precision: 'Default' | '1/10' | '1/100' | '1/1000' | '1/10000' | '1/100000';
  timezone: 'UTC' | 'New York' | 'London' | 'Tokyo' | 'Local';

  // Status line
  showLogo: boolean;
  showTitle: boolean;
  titleDisplay: 'Name' | 'Description' | 'Ticker';
  showOpenMarketStatus: boolean;
  showChartValues: boolean;
  showBarChangeValues: boolean;
  showVolume: boolean;
  showLastDayChangeValues: boolean;
  showIndicatorTitles: boolean;
  showIndicatorInputs: boolean;
  showIndicatorValues: boolean;
  showStatusBackground: boolean;
  statusBackgroundOpacity: number; // 0..100

  // Scales and lines
  currencyAndUnit: VisibilityMode;
  scaleModesAL: VisibilityMode;
  lockPriceToBarRatio: boolean;
  priceToBarRatio: number;
  scalesPlacement: 'Auto' | 'Left' | 'Right';
  noOverlappingLabels: boolean;
  plusButton: boolean;
  countdownToBarClose: boolean;
  symbolLabelMode: LabelLineMode;
  symbolLineColor: string;
  symbolLineStyle: DrawingLineStyle;
  valueAccordingToScale: boolean;
  indicatorsLabelMode: 'Value' | 'Hidden';
  highLowMode: LabelLineMode;
  highLowColor: string;
  highLowLineStyle: DrawingLineStyle;
  bidAskMode: LabelLineMode;
  bidColor: string;
  askColor: string;
  dayOfWeekOnLabels: boolean;
  dateFormat: "Mon 29 Sep '97" | '29 Sep 97' | '1997-09-29' | '29/09/1997';
  timeHoursFormat: '24-hours' | '12-hours';
  saveLeftEdgeOnIntervalChange: boolean;

  // Canvas
  backgroundType: 'Gradient' | 'Solid';
  backgroundColorTop: string;
  backgroundColorBottom: string;
  showVerticalGrid: boolean;
  verticalGridColor: string;
  verticalGridOpacity: number;
  verticalGridStyle: DrawingLineStyle;
  showHorizontalGrid: boolean;
  horizontalGridColor: string;
  horizontalGridOpacity: number;
  horizontalGridStyle: DrawingLineStyle;
  crosshairColor: string;
  crosshairStyle: DrawingLineStyle;
  watermarkMode: 'Replay mode' | 'Symbol' | 'Hidden';
  watermarkColor: string;
  watermarkOpacity: number;
  scaleTextColor: string;
  scaleTextSize: number;
  scaleLinesColor: string;
  scaleLinesOpacity: number;
  navigationButtons: ButtonVisibilityMode;
  paneButtons: ButtonVisibilityMode;
  marginTop: number;
  marginBottom: number;
  marginRight: number;

  // Trading
  oneTapTrading: boolean;
  switchLimitStopOnDrag: boolean;
  showOnlyRejectionNotifications: boolean;
  showPositionsAndOrders: boolean;
  showReversePositionButton: boolean;
  tradingControls: ButtonVisibilityMode;
  showProfitLossValue: boolean;
  showPositionsPnL: boolean;
  positionsPnLMode: 'Money' | 'Ticks' | '%';
  showBracketsPnL: boolean;
  bracketsPnLMode: 'Money' | 'Ticks' | '%';
  showExecutionMarks: boolean;
  showExecutionLabels: boolean;
  extendPriceLinesAcrossChart: boolean;
  orderPositionAlignment: 'Left' | 'Center' | 'Right';
  showTradesInSnapshots: boolean;

  // Alerts
  showAlertLines: boolean;
  alertLineColor: string;
  alertLineAltColor: string;
  onlyActiveAlerts: boolean;
  autoHideToasts: boolean;

  // Events
  showIdeas: boolean;
  ideasFilter: 'All ideas' | 'My ideas' | 'Following';
  showEconomicEvents: boolean;
  onlyFutureEvents: boolean;
  showEventsBreaks: boolean;
  eventsBreaksColor: string;
  eventsBreaksStyle: DrawingLineStyle;
  showLatestNews: boolean;
  newsNotification: boolean;
}

export const DEFAULT_CHART_SETTINGS: ChartSettings = {
  // Symbol
  colorBarsBasedOnPrevClose: true,
  showBody: true,
  bodyBullColor: '#1848CC',
  bodyBearColor: '#0F0F0F',
  showBorders: true,
  borderBullColor: '#1848CC',
  borderBearColor: '#0F0F0F',
  showWick: true,
  wickBullColor: '#131722',
  wickBearColor: '#0F0F0F',
  precision: 'Default',
  timezone: 'UTC',

  // Status line
  showLogo: true,
  showTitle: true,
  titleDisplay: 'Name',
  showOpenMarketStatus: true,
  showChartValues: true,
  showBarChangeValues: true,
  showVolume: false,
  showLastDayChangeValues: false,
  showIndicatorTitles: true,
  showIndicatorInputs: true,
  showIndicatorValues: true,
  showStatusBackground: true,
  statusBackgroundOpacity: 50,

  // Scales and lines
  currencyAndUnit: 'Visible on tap',
  scaleModesAL: 'Visible on tap',
  lockPriceToBarRatio: false,
  priceToBarRatio: 3.2311925,
  scalesPlacement: 'Auto',
  noOverlappingLabels: true,
  plusButton: true,
  countdownToBarClose: true,
  symbolLabelMode: 'Value, line',
  symbolLineColor: '#1848CC',
  symbolLineStyle: 'dotted',
  valueAccordingToScale: true,
  indicatorsLabelMode: 'Value',
  highLowMode: 'Hidden',
  highLowColor: '#787B86',
  highLowLineStyle: 'dotted',
  bidAskMode: 'Hidden',
  bidColor: '#2962FF',
  askColor: '#F23645',
  dayOfWeekOnLabels: true,
  dateFormat: "Mon 29 Sep '97",
  timeHoursFormat: '24-hours',
  saveLeftEdgeOnIntervalChange: false,

  // Canvas
  backgroundType: 'Gradient',
  backgroundColorTop: '#FFFFFF',
  backgroundColorBottom: '#DBDBDB',
  showVerticalGrid: false,
  verticalGridColor: '#E0E3EB',
  verticalGridOpacity: 40,
  verticalGridStyle: 'solid',
  showHorizontalGrid: false,
  horizontalGridColor: '#E0E3EB',
  horizontalGridOpacity: 40,
  horizontalGridStyle: 'solid',
  crosshairColor: '#2962FF',
  crosshairStyle: 'solid',
  watermarkMode: 'Replay mode',
  watermarkColor: '#787B86',
  watermarkOpacity: 18,
  scaleTextColor: '#0F0F0F',
  scaleTextSize: 12,
  scaleLinesColor: '#E0E3EB',
  scaleLinesOpacity: 0,
  navigationButtons: 'Always visible',
  paneButtons: 'Always visible',
  marginTop: 10,
  marginBottom: 8,
  marginRight: 10,

  // Trading
  oneTapTrading: true,
  switchLimitStopOnDrag: false,
  showOnlyRejectionNotifications: false,
  showPositionsAndOrders: true,
  showReversePositionButton: true,
  tradingControls: 'Visible on tap',
  showProfitLossValue: true,
  showPositionsPnL: true,
  positionsPnLMode: 'Money',
  showBracketsPnL: true,
  bracketsPnLMode: 'Money',
  showExecutionMarks: true,
  showExecutionLabels: false,
  extendPriceLinesAcrossChart: true,
  orderPositionAlignment: 'Right',
  showTradesInSnapshots: true,

  // Alerts
  showAlertLines: true,
  alertLineColor: '#26A69A',
  alertLineAltColor: '#EF5350',
  onlyActiveAlerts: true,
  autoHideToasts: true,

  // Events
  showIdeas: false,
  ideasFilter: 'All ideas',
  showEconomicEvents: true,
  onlyFutureEvents: true,
  showEventsBreaks: false,
  eventsBreaksColor: '#787B86',
  eventsBreaksStyle: 'dashed',
  showLatestNews: true,
  newsNotification: false,
};
