import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  Candle,
  ChartPoint,
  ChartSettings,
  ChartType,
  CompareOverlay,
  DEFAULT_CHART_SETTINGS,
  DrawingHideMode,
  DrawingLineStyle,
  DrawingMagnetMode,
  DrawingObject,
  DrawingToolId,
  IndicatorItem,
  IndicatorLineStyle,
  IndicatorSource,
  PriceAlert,
  ReplayState,
  SymbolConfig,
  TimeframeId,
} from '../types/chart';
import { formatCountdown, formatPrice, INITIAL_SYMBOLS } from '../data/marketData';
import { DEFAULT_FIB_LEVELS, TOOL_PLACEMENT_SPEC } from '../data/drawingToolsCatalog';
import { TradingViewLogoMark } from './TradingIcons';

interface CandlestickChartProps {
  symbol: SymbolConfig;
  activeTimeframe: TimeframeId;
  indicators: IndicatorItem[];
  activeTool: DrawingToolId;
  drawings: DrawingObject[];
  selectedDrawingId: string | null;
  onSelectDrawing: (id: string | null) => void;
  onAddDrawing: (drawing: DrawingObject) => void;
  onUpdateDrawing: (id: string, patch: Partial<DrawingObject>, commit?: boolean) => void;
  onCommitDrawingDrag: (beforeSnapshot: DrawingObject[]) => void;
  onRemoveDrawing?: (id: string) => void;
  onRequestTextEdit: (id: string, initialText: string) => void;
  onToolComplete: () => void;
  onCancelTool: () => void;
  countdownSeconds: number;
  autoScale: boolean;
  onToggleAutoScale: () => void;
  onSetAutoScale: (val: boolean) => void;
  logScale: boolean;
  onToggleLogScale: () => void;
  useGradientBg: boolean;
  onCrosshairChange: (candle: Candle | null) => void;
  resetSignal: number;
  hideMode?: DrawingHideMode;
  drawingsLocked?: boolean;
  magnetMode?: DrawingMagnetMode;
  zoomSignal?: { id: number; dir: 1 | -1 } | null;
  chartType?: ChartType;
  compareOverlays?: CompareOverlay[];
  alerts?: PriceAlert[];
  replayState?: ReplayState;
  onSelectReplayBar?: (barIndex: number) => void;
  chartSettings?: ChartSettings;
  onOpenChartSettings?: () => void;
}

const PRICE_AXIS_WIDTH = 66;
const BULL_COLOR = '#1848CC';
const BEAR_COLOR = '#0F0F0F';
const WICK_COLOR = '#131722';

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  tl: number,
  tr: number,
  br: number,
  bl: number
) {
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  if (tr > 0) ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
  ctx.lineTo(x + w, y + h - br);
  if (br > 0) ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  ctx.lineTo(x + bl, y + h);
  if (bl > 0) ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
  ctx.lineTo(x, y + tl);
  if (tl > 0) ctx.quadraticCurveTo(x, y, x + tl, y);
  ctx.closePath();
}

function getSourceValues(candles: Candle[], source: IndicatorSource = 'close'): number[] {
  return candles.map((c) => {
    switch (source) {
      case 'open':
        return c.open;
      case 'hl2':
        return (c.high + c.low) / 2;
      case 'hlc3':
        return (c.high + c.low + c.close) / 3;
      case 'ohlc4':
        return (c.open + c.high + c.low + c.close) / 4;
      default:
        return c.close;
    }
  });
}

function hexToRgba(hex: string, alphaPercent: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) {
    return `rgba(24, 72, 204, ${Math.max(0, Math.min(1, alphaPercent / 100))})`;
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alphaPercent / 100))})`;
}

function dashForStyle(style: IndicatorLineStyle | DrawingLineStyle): number[] {
  if (style === 'dashed') return [5, 4];
  if (style === 'dotted') return [1.5, 2.5];
  return [];
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatCrosshairTime(unixSeconds: number, timeframe: TimeframeId): string {
  const d = new Date(unixSeconds * 1000);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const mon = MONTHS_SHORT[d.getUTCMonth()];
  if (timeframe === '1D') {
    const yr = String(d.getUTCFullYear()).slice(-2);
    return `${day} ${mon} '${yr}`;
  }
  const hh = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  return `${day} ${mon} ${hh}:${mm}`;
}

function computeHeikinAshi(candles: Candle[]): Candle[] {
  const out: Candle[] = [];
  for (let i = 0; i < candles.length; i++) {
    const c = candles[i];
    const haClose = (c.open + c.high + c.low + c.close) / 4;
    const haOpen = i === 0 ? (c.open + c.close) / 2 : (out[i - 1].open + out[i - 1].close) / 2;
    const haHigh = Math.max(c.high, haOpen, haClose);
    const haLow = Math.min(c.low, haOpen, haClose);
    out.push({ time: c.time, open: haOpen, high: haHigh, low: haLow, close: haClose, volume: c.volume });
  }
  return out;
}

function computeEMA(values: number[], period: number): number[] {
  const p = Math.max(1, period);
  const k = 2 / (p + 1);
  const ema: number[] = [];
  values.forEach((v, i) => {
    if (i === 0) ema.push(v);
    else ema.push(v * k + ema[i - 1] * (1 - k));
  });
  return ema;
}

function computeSMA(values: number[], period: number): number[] {
  const p = Math.max(1, period);
  const out: number[] = [];
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= p) sum -= values[i - p];
    out.push(sum / Math.min(i + 1, p));
  }
  return out;
}

function computeBB(values: number[], period: number, mult: number) {
  const p = Math.max(2, period);
  const mid = computeSMA(values, p);
  const upper: number[] = [];
  const lower: number[] = [];
  for (let i = 0; i < values.length; i++) {
    const start = Math.max(0, i - p + 1);
    let sq = 0;
    const len = i - start + 1;
    for (let j = start; j <= i; j++) {
      const d = values[j] - mid[i];
      sq += d * d;
    }
    const sd = Math.sqrt(sq / len);
    upper.push(mid[i] + sd * mult);
    lower.push(mid[i] - sd * mult);
  }
  return { upper, mid, lower };
}

function computeVWAP(candles: Candle[], source: IndicatorSource = 'hlc3'): number[] {
  const src = getSourceValues(candles, source);
  let cumPV = 0;
  let cumV = 0;
  return candles.map((c, i) => {
    const v = Math.max(1, c.volume);
    cumPV += src[i] * v;
    cumV += v;
    return cumPV / cumV;
  });
}

function computeUTBot(
  candles: Candle[],
  keyVal = 3,
  atrPeriod = 10,
  srcValues?: number[]
): { stop: number[]; trend: number[] } {
  const p = Math.max(1, atrPeriod);
  const atr: number[] = [];
  for (let i = 0; i < candles.length; i++) {
    const tr =
      i === 0
        ? candles[i].high - candles[i].low
        : Math.max(
            candles[i].high - candles[i].low,
            Math.abs(candles[i].high - candles[i - 1].close),
            Math.abs(candles[i].low - candles[i - 1].close)
          );
    if (i < p) {
      atr.push(tr);
    } else {
      atr.push((atr[i - 1] * (p - 1) + tr) / p);
    }
  }
  const stop: number[] = [];
  const trend: number[] = [];
  for (let i = 0; i < candles.length; i++) {
    const nLoss = keyVal * atr[i] * 0.45;
    const c = srcValues ? srcValues[i] : candles[i].close;
    const prevC = i > 0 ? (srcValues ? srcValues[i - 1] : candles[i - 1].close) : c;
    if (i === 0) {
      stop.push(c - nLoss);
      trend.push(1);
    } else {
      const prev = stop[i - 1];
      let next = prev;
      if (c > prev && prevC > prev) next = Math.max(prev, c - nLoss);
      else if (c < prev && prevC < prev) next = Math.min(prev, c + nLoss);
      else if (c > prev) next = c - nLoss;
      else next = c + nLoss;
      stop.push(next);
      trend.push(c >= next ? 1 : -1);
    }
  }
  return { stop, trend };
}

function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function distToRay(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, ((px - ax) * dx + (py - ay) * dy) / lenSq);
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function distToLine(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy);
  if (len === 0) return Math.hypot(px - ax, py - ay);
  return Math.abs(dy * px - dx * py + bx * ay - by * ax) / len;
}

function drawArrowHead(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  headLen = 10
) {
  const angle = Math.atan2(y1 - y0, x1 - x0);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - headLen * Math.cos(angle - Math.PI / 6), y1 - headLen * Math.sin(angle - Math.PI / 6));
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - headLen * Math.cos(angle + Math.PI / 6), y1 - headLen * Math.sin(angle + Math.PI / 6));
  ctx.stroke();
}

export const CandlestickChart: React.FC<CandlestickChartProps> = ({
  symbol,
  activeTimeframe,
  indicators,
  activeTool,
  drawings,
  selectedDrawingId,
  onSelectDrawing,
  onAddDrawing,
  onUpdateDrawing,
  onCommitDrawingDrag,
  onRemoveDrawing,
  onRequestTextEdit,
  onToolComplete,
  onCancelTool,
  countdownSeconds,
  autoScale,
  onToggleAutoScale,
  onSetAutoScale,
  logScale,
  onToggleLogScale,
  useGradientBg,
  onCrosshairChange,
  resetSignal,
  hideMode = 'none',
  drawingsLocked = false,
  magnetMode = 'off',
  zoomSignal = null,
  chartType = 'candles',
  compareOverlays = [],
  alerts = [],
  replayState = { mode: 'off', barIndex: 0, playing: false, speedMs: 900 },
  onSelectReplayBar,
  chartSettings = DEFAULT_CHART_SETTINGS,
  onOpenChartSettings,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [size, setSize] = useState({ width: 390, height: 600 });

  const getDefaultBarSpacing = useCallback((w: number) => {
    const plotW = Math.max(200, w - PRICE_AXIS_WIDTH);
    if (w <= 520) return (plotW - 10) / 56;
    return Math.min(11.5, Math.max(6.2, plotW / 92));
  }, []);

  const [barSpacing, setBarSpacing] = useState<number>(() => getDefaultBarSpacing(390));
  const [rightBarOffset, setRightBarOffset] = useState<number>(1.8);
  const [manualPriceRange, setManualPriceRange] = useState<{ min: number; max: number } | null>(null);
  const [crosshair, setCrosshair] = useState<{ x: number; y: number } | null>(null);

  // Interactive placement & editing states
  const [placementPoints, setPlacementPoints] = useState<ChartPoint[]>([]);
  const [cursorPoint, setCursorPoint] = useState<ChartPoint | null>(null);
  const [freehandPoints, setFreehandPoints] = useState<ChartPoint[]>([]);
  const [replayHoverIdx, setReplayHoverIdx] = useState<number | null>(null);
  const [isDraggingAnchor, setIsDraggingAnchor] = useState(false);

  const dragStateRef = useRef<{
    mode: 'none' | 'pan' | 'scale' | 'draw-drag' | 'freehand' | 'handle' | 'body';
    startX: number;
    startY: number;
    initialOffset: number;
    initialRange: { min: number; max: number } | null;
    drawStart?: ChartPoint;
    drawingId?: string;
    handleIndex?: number;
    handleKind?:
      | 'point'
      | 'rect-t'
      | 'rect-b'
      | 'rect-l'
      | 'rect-r'
      | 'rect-tl'
      | 'rect-tr'
      | 'rect-bl'
      | 'rect-br'
      | 'pos-tp'
      | 'pos-sl'
      | 'pos-r'
      | 'pos-l'
      | 'range-top'
      | 'range-bot';
    initialPoints?: ChartPoint[];
    initialTargetPrice?: number;
    initialStopPrice?: number;
    beforeSnapshot?: DrawingObject[];
    moved?: boolean;
  }>({
    mode: 'none',
    startX: 0,
    startY: 0,
    initialOffset: 1.8,
    initialRange: null,
  });

  const activePointersRef = useRef<Set<number>>(new Set());
  const pinchRef = useRef<{ dist: number; spacing: number; midX: number; offset: number } | null>(null);
  const velSamplesRef = useRef<Array<{ t: number; offset: number }>>([]);
  const momentumRafRef = useRef<number | null>(null);
  const latestOffsetRef = useRef<number>(1.8);
  const latestSpacingRef = useRef<number>(barSpacing);
  const initializedWidthRef = useRef(false);
  const canvasSizeRef = useRef<{ w: number; h: number; dpr: number }>({ w: 0, h: 0, dpr: 0 });
  const lastTapRef = useRef<{ t: number; x: number; y: number; drawingId?: string }>({ t: 0, x: 0, y: 0 });

  latestOffsetRef.current = rightBarOffset;
  latestSpacingRef.current = barSpacing;

  const stopMomentum = useCallback(() => {
    if (momentumRafRef.current !== null) {
      window.cancelAnimationFrame(momentumRafRef.current);
      momentumRafRef.current = null;
    }
  }, []);

  useEffect(() => stopMomentum, [stopMomentum]);

  // Clear placement draft when activeTool changes
  useEffect(() => {
    setPlacementPoints([]);
    setCursorPoint(null);
    setFreehandPoints([]);
    setIsDraggingAnchor(false);
    if (activeTool === 'cursor' || activeTool === 'eraser') {
      setCrosshair(null);
      onCrosshairChange(null);
    }
  }, [activeTool]);

  // Reset view when symbol or resetSignal changes
  useEffect(() => {
    stopMomentum();
    setBarSpacing(getDefaultBarSpacing(size.width));
    setRightBarOffset(1.8);
    setManualPriceRange(null);
    setPlacementPoints([]);
    setCursorPoint(null);
    setFreehandPoints([]);
    setCrosshair(null);
    setIsDraggingAnchor(false);
    onCrosshairChange(null);
  }, [symbol.id, resetSignal, getDefaultBarSpacing, stopMomentum]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.round(entry.contentRect.width);
        const h = Math.round(entry.contentRect.height);
        if (w > 0 && h > 0) {
          setSize({ width: w, height: h });
          if (!initializedWidthRef.current) {
            initializedWidthRef.current = true;
            setBarSpacing(getDefaultBarSpacing(w));
          }
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [getDefaultBarSpacing]);

  useEffect(() => {
    if (autoScale) setManualPriceRange(null);
  }, [autoScale]);

  // Replay-sliced candles
  const rawCandles = useMemo(() => {
    if (replayState.mode === 'active') {
      const end = Math.max(2, Math.min(symbol.candles.length, replayState.barIndex + 1));
      return symbol.candles.slice(0, end);
    }
    return symbol.candles;
  }, [symbol.candles, replayState.mode, replayState.barIndex]);

  const candles = useMemo(
    () => (chartType === 'heikin-ashi' ? computeHeikinAshi(rawCandles) : rawCandles),
    [rawCandles, chartType]
  );

  const livePrice =
    replayState.mode === 'active' && rawCandles.length > 0
      ? rawCandles[rawCandles.length - 1].close
      : symbol.price;

  const lastCloseRef =
    replayState.mode === 'active' && rawCandles.length >= 2
      ? rawCandles[rawCandles.length - 2].close
      : symbol.lastCloseBoxPrice;

  const totalBars = candles.length;
  const plotWidth = Math.max(100, size.width - PRICE_AXIS_WIDTH);
  const chartTopPad = 14;
  const chartBottomPad = 56;
  const plotHeight = Math.max(120, size.height - chartTopPad - chartBottomPad);

  const indexToX = useCallback(
    (barIdx: number) => {
      const rightMostCenter = plotWidth - rightBarOffset * barSpacing;
      return rightMostCenter - (totalBars - 1 - barIdx) * barSpacing;
    },
    [plotWidth, rightBarOffset, barSpacing, totalBars]
  );

  const xToIndex = useCallback(
    (x: number) => {
      const rightMostCenter = plotWidth - rightBarOffset * barSpacing;
      return totalBars - 1 - (rightMostCenter - x) / barSpacing;
    },
    [plotWidth, rightBarOffset, barSpacing, totalBars]
  );

  const clampOffset = useCallback(
    (offset: number, spacing: number) => {
      const minOffset = Math.min(-10, 8 - totalBars);
      const maxOffset = Math.max(18, Math.round((plotWidth / Math.max(2, spacing)) * 0.72));
      return Math.max(minOffset, Math.min(maxOffset, offset));
    },
    [totalBars, plotWidth]
  );

  const computePriceRange = useCallback((): { min: number; max: number } => {
    if (manualPriceRange && !autoScale) return manualPriceRange;

    const startIdx = Math.max(0, Math.floor(xToIndex(0)) - 1);
    const endIdx = Math.min(totalBars - 1, Math.ceil(xToIndex(plotWidth)) + 1);
    let min = Infinity;
    let max = -Infinity;
    for (let i = startIdx; i <= endIdx; i++) {
      if (candles[i].low < min) min = candles[i].low;
      if (candles[i].high > max) max = candles[i].high;
    }

    let autoMin: number;
    let autoMax: number;
    if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) {
      autoMin = symbol.yMinDefault;
      autoMax = symbol.yMaxDefault;
    } else {
      if (Math.abs(rightBarOffset - 1.8) < 2) {
        min = Math.min(min, livePrice);
        max = Math.max(max, livePrice);
      }
      const topPct = Math.max(0.02, Math.min(0.4, chartSettings.marginTop / 100));
      const botPct = Math.max(0.02, Math.min(0.4, chartSettings.marginBottom / 100));
      const padTop = (max - min) * topPct;
      const padBot = (max - min) * botPct;
      autoMin = min - padBot;
      autoMax = max + padTop;
    }

    if (symbol.id === 'BTCUSD' && size.width <= 520 && replayState.mode !== 'active') {
      const dist = Math.abs(rightBarOffset - 1.8);
      if (dist <= 0.01) {
        return { min: symbol.yMinDefault, max: symbol.yMaxDefault };
      }
      if (dist < 6) {
        const u = dist / 6;
        const t = u * u * (3 - 2 * u);
        return {
          min: symbol.yMinDefault + (autoMin - symbol.yMinDefault) * t,
          max: symbol.yMaxDefault + (autoMax - symbol.yMaxDefault) * t,
        };
      }
    }

    return { min: autoMin, max: autoMax };
  }, [
    manualPriceRange,
    autoScale,
    symbol,
    livePrice,
    rightBarOffset,
    size.width,
    replayState.mode,
    xToIndex,
    plotWidth,
    totalBars,
    candles,
    chartSettings.marginTop,
    chartSettings.marginBottom,
  ]);

  const priceRange = computePriceRange();

  const priceToY = useCallback(
    (price: number) => {
      const { min, max } = priceRange;
      if (logScale && min > 0 && max > 0 && price > 0) {
        const lMin = Math.log(min);
        const lMax = Math.log(max);
        return chartTopPad + plotHeight * (1 - (Math.log(price) - lMin) / (lMax - lMin));
      }
      return chartTopPad + plotHeight * (1 - (price - min) / (max - min));
    },
    [priceRange, logScale, chartTopPad, plotHeight]
  );

  const yToPrice = useCallback(
    (y: number) => {
      const { min, max } = priceRange;
      const ratio = 1 - (y - chartTopPad) / plotHeight;
      if (logScale && min > 0 && max > 0) {
        const lMin = Math.log(min);
        const lMax = Math.log(max);
        return Math.exp(lMin + ratio * (lMax - lMin));
      }
      return min + ratio * (max - min);
    },
    [priceRange, logScale, chartTopPad, plotHeight]
  );

  // Main canvas render
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.round(size.width * dpr);
    const targetH = Math.round(size.height * dpr);
    if (
      canvasSizeRef.current.w !== targetW ||
      canvasSizeRef.current.h !== targetH ||
      canvasSizeRef.current.dpr !== dpr
    ) {
      canvas.width = targetW;
      canvas.height = targetH;
      canvasSizeRef.current = { w: targetW, h: targetH, dpr };
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size.width, size.height);

    const indicatorPriceLabels: Array<{ price: number; color: string }> = [];
    const hideIndicators = hideMode === 'indicators' || hideMode === 'all';
    const activeVisibleIndicators = hideIndicators
      ? []
      : indicators.filter(
          (ind) => ind.visible && ind.style.showPlot && ind.timeframeVisibility[activeTimeframe]
        );

    const firstVisible = Math.max(0, Math.floor(xToIndex(-barSpacing)));
    const lastVisible = Math.min(totalBars - 1, Math.ceil(xToIndex(plotWidth + barSpacing)));

    // Clip candle & overlay area
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, plotWidth, size.height);
    ctx.clip();

    // 0.5 Optional Horizontal & Vertical Grid Lines from Chart Settings
    if (chartSettings.showHorizontalGrid) {
      const { min: gMin, max: gMax } = priceRange;
      const gSpan = Math.max(symbol.tickStep, gMax - gMin);
      const targetLines = Math.max(4, Math.floor(plotHeight / 52));
      const roughStep = gSpan / targetLines;
      const pow10 = Math.pow(10, Math.floor(Math.log10(roughStep)));
      const norm = roughStep / pow10;
      const gStep = (norm <= 1.2 ? 1 : norm <= 2.2 ? 2 : norm <= 4.5 ? 4 : norm <= 6.5 ? 5 : 10) * pow10;
      const firstTickG = Math.ceil(gMin / gStep) * gStep;
      ctx.save();
      ctx.strokeStyle = hexToRgba(chartSettings.horizontalGridColor, chartSettings.horizontalGridOpacity);
      ctx.lineWidth = 1;
      ctx.setLineDash(dashForStyle(chartSettings.horizontalGridStyle));
      for (let t = firstTickG; t <= gMax; t += gStep) {
        const gy = Math.round(priceToY(t)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(plotWidth, gy);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (chartSettings.showVerticalGrid) {
      const barStep = Math.max(6, Math.round(64 / Math.max(2, barSpacing)));
      ctx.save();
      ctx.strokeStyle = hexToRgba(chartSettings.verticalGridColor, chartSettings.verticalGridOpacity);
      ctx.lineWidth = 1;
      ctx.setLineDash(dashForStyle(chartSettings.verticalGridStyle));
      const firstV = Math.floor(firstVisible / barStep) * barStep;
      for (let i = firstV; i <= lastVisible; i += barStep) {
        const gx = Math.round(indexToX(i)) + 0.5;
        if (gx < 0 || gx > plotWidth) continue;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, size.height);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 1. Background area/ribbon/band indicators
    activeVisibleIndicators.forEach((ind) => {
      if (ind.kind === 'luxa-hist') {
        const src = getSourceValues(candles, ind.inputs.source ?? 'close');
        const fn = ind.inputs.smoothing === 'SMA' ? computeSMA : computeEMA;
        const fast = fn(src, ind.inputs.fastLength ?? 9);
        const slow = fn(src, ind.inputs.slowLength ?? 21);
        for (let i = Math.max(1, firstVisible); i <= lastVisible; i++) {
          const x0 = indexToX(i - 1);
          const x1 = indexToX(i);
          if (x1 < -20 || x0 > plotWidth + 20) continue;
          ctx.fillStyle = hexToRgba(
            fast[i] >= slow[i] ? ind.style.primaryColor : ind.style.secondaryColor,
            ind.style.fillOpacity
          );
          ctx.beginPath();
          ctx.moveTo(x0, priceToY(fast[i - 1]));
          ctx.lineTo(x1, priceToY(fast[i]));
          ctx.lineTo(x1, priceToY(slow[i]));
          ctx.lineTo(x0, priceToY(slow[i - 1]));
          ctx.closePath();
          ctx.fill();
        }
      } else if (ind.kind === 'bb') {
        const src = getSourceValues(candles, ind.inputs.source ?? 'close');
        const { upper, mid, lower } = computeBB(src, ind.inputs.length ?? 20, ind.inputs.multiplier ?? 2);
        ctx.fillStyle = hexToRgba(ind.style.primaryColor, ind.style.fillOpacity);
        ctx.beginPath();
        for (let i = firstVisible; i <= lastVisible; i++) {
          const x = indexToX(i);
          if (i === firstVisible) ctx.moveTo(x, priceToY(upper[i]));
          else ctx.lineTo(x, priceToY(upper[i]));
        }
        for (let i = lastVisible; i >= firstVisible; i--) {
          ctx.lineTo(indexToX(i), priceToY(lower[i]));
        }
        ctx.closePath();
        ctx.fill();

        ctx.save();
        ctx.setLineDash(dashForStyle(ind.style.lineStyle));
        ctx.lineWidth = ind.style.lineWidth;
        [
          { vals: upper, col: ind.style.primaryColor },
          { vals: lower, col: ind.style.primaryColor },
          { vals: mid, col: ind.style.secondaryColor },
        ].forEach(({ vals, col }) => {
          ctx.strokeStyle = col;
          ctx.beginPath();
          for (let i = firstVisible; i <= lastVisible; i++) {
            if (i === firstVisible) ctx.moveTo(indexToX(i), priceToY(vals[i]));
            else ctx.lineTo(indexToX(i), priceToY(vals[i]));
          }
          ctx.stroke();
        });
        ctx.restore();
      }
    });

    // 1.5 Watermark behind candles (Replay mode / Symbol / Hidden)
    if (replayState.mode === 'active' && chartSettings.watermarkMode !== 'Hidden') {
      ctx.save();
      ctx.font = '600 40px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = hexToRgba(chartSettings.watermarkColor, Math.max(8, chartSettings.watermarkOpacity));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('«  Replay', plotWidth / 2, chartTopPad + plotHeight * 0.44);
      ctx.restore();
    } else if (chartSettings.watermarkMode === 'Symbol') {
      ctx.save();
      ctx.font = '700 44px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = hexToRgba(chartSettings.watermarkColor, chartSettings.watermarkOpacity);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${symbol.id}, ${activeTimeframe}`, plotWidth / 2, chartTopPad + plotHeight * 0.46);
      ctx.restore();
    }

    // 2. Price series rendered according to ChartType
    const bodyWidth = Math.max(2, Math.floor(barSpacing * 0.72));
    const halfBody = bodyWidth / 2;
    const hasReplayCut = replayState.mode === 'selecting' && replayHoverIdx !== null;

    if (chartType === 'line' || chartType === 'area') {
      if (firstVisible <= lastVisible) {
        const drawLinePass = (from: number, to: number, alpha: number) => {
          if (from > to) return;
          ctx.save();
          ctx.globalAlpha = alpha;
          if (chartType === 'area') {
            const grad = ctx.createLinearGradient(0, chartTopPad, 0, chartTopPad + plotHeight);
            grad.addColorStop(0, 'rgba(24, 72, 204, 0.24)');
            grad.addColorStop(1, 'rgba(24, 72, 204, 0.01)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(indexToX(from), chartTopPad + plotHeight);
            for (let i = from; i <= to; i++) {
              ctx.lineTo(indexToX(i), priceToY(candles[i].close));
            }
            ctx.lineTo(indexToX(to), chartTopPad + plotHeight);
            ctx.closePath();
            ctx.fill();
          }
          ctx.strokeStyle = BULL_COLOR;
          ctx.lineWidth = 1.85;
          ctx.beginPath();
          for (let i = from; i <= to; i++) {
            const x = indexToX(i);
            const y = priceToY(candles[i].close);
            if (i === from) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.restore();
        };
        if (hasReplayCut && replayHoverIdx !== null) {
          drawLinePass(firstVisible, Math.min(lastVisible, replayHoverIdx), 1);
          drawLinePass(Math.max(firstVisible, replayHoverIdx), lastVisible, 0.28);
        } else {
          drawLinePass(firstVisible, lastVisible, 1);
        }
      }
    } else if (chartType === 'bars') {
      const tickW = Math.max(2, Math.floor(barSpacing * 0.34));
      for (let i = firstVisible; i <= lastVisible; i++) {
        const c = candles[i];
        const cx = Math.round(indexToX(i)) + 0.5;
        const isBull = c.close >= c.open;
        ctx.save();
        if (hasReplayCut && replayHoverIdx !== null && i > replayHoverIdx) {
          ctx.globalAlpha = 0.28;
        }
        ctx.strokeStyle = isBull ? BULL_COLOR : BEAR_COLOR;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cx, Math.round(priceToY(c.high)));
        ctx.lineTo(cx, Math.round(priceToY(c.low)));
        ctx.moveTo(cx - tickW, Math.round(priceToY(c.open)) + 0.5);
        ctx.lineTo(cx, Math.round(priceToY(c.open)) + 0.5);
        ctx.moveTo(cx, Math.round(priceToY(c.close)) + 0.5);
        ctx.lineTo(cx + tickW, Math.round(priceToY(c.close)) + 0.5);
        ctx.stroke();
        ctx.restore();
      }
    } else {
      // 'candles', 'hollow', 'heikin-ashi'
      const bullBody = chartSettings.bodyBullColor || BULL_COLOR;
      const bearBody = chartSettings.bodyBearColor || BEAR_COLOR;
      const bullBorder = chartSettings.borderBullColor || BULL_COLOR;
      const bearBorder = chartSettings.borderBearColor || BEAR_COLOR;
      const bullWick = chartSettings.wickBullColor || WICK_COLOR;
      const bearWick = chartSettings.wickBearColor || BEAR_COLOR;
      for (let i = firstVisible; i <= lastVisible; i++) {
        const c = candles[i];
        const cx = Math.round(indexToX(i)) + 0.5;
        const isBull = c.close >= c.open;

        const yHigh = Math.round(priceToY(c.high));
        const yLow = Math.round(priceToY(c.low));
        const yOpen = Math.round(priceToY(c.open));
        const yClose = Math.round(priceToY(c.close));

        ctx.save();
        if (hasReplayCut && replayHoverIdx !== null && i > replayHoverIdx) {
          ctx.globalAlpha = 0.28;
        }
        if (chartSettings.showWick) {
          ctx.strokeStyle =
            chartType === 'hollow' ? (isBull ? bullBorder : bearBorder) : isBull ? bullWick : bearWick;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx, yHigh);
          ctx.lineTo(cx, yLow);
          ctx.stroke();
        }

        const top = Math.min(yOpen, yClose);
        const height = Math.max(1.5, Math.abs(yClose - yOpen));
        const rx = Math.round(cx - halfBody);
        if (chartType === 'hollow' && isBull) {
          ctx.fillStyle = '#FFFFFF';
          if (chartSettings.showBody) ctx.fillRect(rx, top, bodyWidth, height);
          if (chartSettings.showBorders) {
            ctx.strokeStyle = bullBorder;
            ctx.lineWidth = 1.1;
            ctx.strokeRect(rx + 0.5, top + 0.5, Math.max(1, bodyWidth - 1), Math.max(1, height - 1));
          }
        } else {
          if (chartSettings.showBody) {
            ctx.fillStyle = isBull ? bullBody : bearBody;
            ctx.fillRect(rx, top, bodyWidth, height);
          }
          if (chartSettings.showBorders && (bullBorder !== bullBody || bearBorder !== bearBody || !chartSettings.showBody)) {
            ctx.strokeStyle = isBull ? bullBorder : bearBorder;
            ctx.lineWidth = 1;
            ctx.strokeRect(rx + 0.5, top + 0.5, Math.max(1, bodyWidth - 1), Math.max(1, height - 1));
          }
        }
        ctx.restore();
      }
    }

    // 2.5 Compare Overlays
    const compareTags: Array<{ label: string; y: number; color: string }> = [];
    compareOverlays
      .filter((ov) => ov.visible && ov.symbolId !== symbol.id)
      .forEach((ov) => {
        const ovCfg = INITIAL_SYMBOLS[ov.symbolId];
        if (!ovCfg || ovCfg.candles.length === 0) return;
        const ovCandles = ovCfg.candles;
        const baseIdx = Math.max(0, Math.min(ovCandles.length - 1, firstVisible));
        const mainBase = candles[Math.max(0, Math.min(candles.length - 1, firstVisible))]?.close || 1;
        const ovBase = ovCandles[baseIdx]?.close || 1;

        let ovMin = Infinity;
        let ovMax = -Infinity;
        for (let i = firstVisible; i <= lastVisible; i++) {
          const ci = Math.min(ovCandles.length - 1, Math.max(0, i));
          const val = ovCandles[ci].close;
          if (val < ovMin) ovMin = val;
          if (val > ovMax) ovMax = val;
        }
        const ovSpan = Math.max(1e-6, ovMax - ovMin);

        ctx.save();
        ctx.strokeStyle = ov.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        let lastY = 0;
        let lastPct = 0;
        for (let i = firstVisible; i <= lastVisible; i++) {
          const ci = Math.min(ovCandles.length - 1, Math.max(0, i));
          const val = ovCandles[ci].close;
          const x = indexToX(i);
          let mappedY: number;
          if (ov.mode === 'percent') {
            const pct = (val - ovBase) / ovBase;
            lastPct = pct * 100;
            mappedY = priceToY(mainBase * (1 + pct));
          } else {
            const norm = (val - ovMin) / ovSpan;
            mappedY = chartTopPad + plotHeight * (0.85 - norm * 0.7);
          }
          if (i === firstVisible) ctx.moveTo(x, mappedY);
          else ctx.lineTo(x, mappedY);
          lastY = mappedY;
        }
        ctx.stroke();
        ctx.restore();
        compareTags.push({
          label:
            ov.mode === 'percent'
              ? `${ov.symbolId} ${lastPct >= 0 ? '+' : ''}${lastPct.toFixed(2)}%`
              : ov.symbolId,
          y: Math.max(18, Math.min(size.height - 80, lastY)),
          color: ov.color,
        });
      });

    // 3. Foreground line & trailing-stop indicators
    activeVisibleIndicators.forEach((ind) => {
      if (ind.kind === 'ut-bot' || ind.kind === 'supertrend') {
        const src =
          ind.kind === 'ut-bot'
            ? getSourceValues(candles, ind.inputs.source ?? 'close')
            : getSourceValues(candles, 'hl2');
        const mult = ind.kind === 'ut-bot' ? ind.inputs.keyValue ?? 3 : ind.inputs.multiplier ?? 3;
        const { stop, trend } = computeUTBot(candles, mult, ind.inputs.atrPeriod ?? 10, src);
        ctx.save();
        ctx.lineWidth = ind.style.lineWidth;
        ctx.setLineDash(dashForStyle(ind.style.lineStyle));
        for (let i = Math.max(1, firstVisible); i <= lastVisible; i++) {
          ctx.strokeStyle = trend[i] > 0 ? ind.style.primaryColor : ind.style.secondaryColor;
          ctx.beginPath();
          const x0 = indexToX(i - 1);
          const y0 = priceToY(stop[i - 1]);
          const x1 = indexToX(i);
          const y1 = priceToY(stop[i]);
          ctx.moveTo(x0, y0);
          if (ind.style.plotType === 'step') {
            ctx.lineTo(x1, y0);
            ctx.lineTo(x1, y1);
          } else {
            ctx.lineTo(x1, y1);
          }
          ctx.stroke();
        }
        ctx.restore();
        if (ind.style.showPriceLabel && stop.length > 0) {
          indicatorPriceLabels.push({
            price: stop[stop.length - 1],
            color: trend[trend.length - 1] > 0 ? ind.style.primaryColor : ind.style.secondaryColor,
          });
        }
      } else if (
        ind.kind === 'ayn-shark' ||
        ind.kind === 'ema' ||
        ind.kind === 'sma' ||
        ind.kind === 'vwap'
      ) {
        let vals: number[];
        if (ind.kind === 'vwap') {
          vals = computeVWAP(candles, ind.inputs.source ?? 'hlc3');
        } else {
          const src = getSourceValues(candles, ind.inputs.source ?? 'close');
          const len = ind.inputs.length ?? (ind.kind === 'sma' ? 50 : ind.kind === 'ema' ? 20 : 10);
          const useSma =
            ind.kind === 'sma' || (ind.kind === 'ayn-shark' && ind.inputs.smoothing === 'SMA');
          vals = useSma ? computeSMA(src, len) : computeEMA(src, len);
        }
        ctx.save();
        ctx.strokeStyle = ind.style.primaryColor;
        ctx.lineWidth = ind.style.lineWidth;
        ctx.setLineDash(dashForStyle(ind.style.lineStyle));
        ctx.beginPath();
        for (let i = firstVisible; i <= lastVisible; i++) {
          const x = indexToX(i);
          const y = priceToY(vals[i]);
          if (i === firstVisible) ctx.moveTo(x, y);
          else if (ind.style.plotType === 'step') {
            ctx.lineTo(x, priceToY(vals[i - 1]));
            ctx.lineTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
        ctx.restore();
        if (ind.style.showPriceLabel && vals.length > 0) {
          indicatorPriceLabels.push({
            price: vals[vals.length - 1],
            color: ind.style.primaryColor,
          });
        }
      }
    });

    // 4. Dotted horizontal blue live price line
    const refY = Math.round(priceToY(livePrice)) + 0.5;
    if (refY >= 0 && refY <= size.height) {
      ctx.save();
      ctx.strokeStyle = '#1848CC';
      ctx.lineWidth = 1;
      ctx.setLineDash([1.5, 2.5]);
      ctx.beginPath();
      ctx.moveTo(0, refY);
      ctx.lineTo(plotWidth, refY);
      ctx.stroke();
      ctx.restore();
    }

    // 4.8 Optional High & Low horizontal lines from Chart Settings
    if (chartSettings.highLowMode === 'Value, line') {
      let visHi = -Infinity;
      let visLo = Infinity;
      for (let i = firstVisible; i <= lastVisible; i++) {
        if (candles[i].high > visHi) visHi = candles[i].high;
        if (candles[i].low < visLo) visLo = candles[i].low;
      }
      ctx.save();
      ctx.strokeStyle = chartSettings.highLowColor || '#787B86';
      ctx.lineWidth = 1;
      ctx.setLineDash(dashForStyle(chartSettings.highLowLineStyle));
      if (Number.isFinite(visHi)) {
        const yH = Math.round(priceToY(visHi)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, yH);
        ctx.lineTo(plotWidth, yH);
        ctx.stroke();
      }
      if (Number.isFinite(visLo)) {
        const yL = Math.round(priceToY(visLo)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, yL);
        ctx.lineTo(plotWidth, yL);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Price Alert Horizontal Lines
    const symbolAlerts = chartSettings.showAlertLines
      ? alerts.filter(
          (a) => a.symbol === symbol.id && (!chartSettings.onlyActiveAlerts || (a.active && !a.triggered))
        )
      : [];
    symbolAlerts.forEach((al) => {
      const ay = Math.round(priceToY(al.price)) + 0.5;
      if (ay < -10 || ay > size.height + 10) return;
      ctx.save();
      ctx.strokeStyle = al.triggered
        ? '#9DA1AB'
        : al.active
        ? chartSettings.alertLineColor || '#D9303E'
        : '#C6C9D0';
      ctx.lineWidth = 1.1;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(0, ay);
      ctx.lineTo(plotWidth, ay);
      ctx.stroke();
      ctx.restore();
    });

    // 6. Bar Replay cutoff selection line & centered scissors icon (Screenshot 000851)
    if (replayState.mode === 'selecting' && replayHoverIdx !== null) {
      const cutX = Math.round(indexToX(replayHoverIdx)) + 0.5;
      ctx.save();
      ctx.strokeStyle = '#2962FF';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cutX, 0);
      ctx.lineTo(cutX, size.height);
      ctx.stroke();

      // Scissors icon centered on the vertical cutoff line
      const sy = chartTopPad + plotHeight * 0.45;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(cutX, sy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2962FF';
      ctx.lineWidth = 1.7;
      // Blades pointing up along line
      ctx.beginPath();
      ctx.moveTo(cutX - 3.5, sy + 3);
      ctx.lineTo(cutX + 4.5, sy - 7);
      ctx.moveTo(cutX + 3.5, sy + 3);
      ctx.lineTo(cutX - 4.5, sy - 7);
      ctx.stroke();
      // Handles
      ctx.beginPath();
      ctx.arc(cutX - 4, sy + 5.5, 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cutX + 4, sy + 5.5, 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 7. User Drawing Objects (all 32 tools!)
    const drawHandles = (handlePts: Array<[number, number]>, _color: string, isSelected: boolean) => {
      ctx.save();
      ctx.setLineDash([]);
      handlePts.forEach(([hx, hy]) => {
        ctx.beginPath();
        ctx.arc(hx, hy, isSelected ? 7.5 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = isSelected ? 2.4 : 1.6;
        ctx.strokeStyle = '#2962FF';
        ctx.stroke();
      });
      ctx.restore();
    };

    const drawSquareHandles = (handlePts: Array<[number, number]>) => {
      ctx.save();
      ctx.setLineDash([]);
      const sz = 14;
      handlePts.forEach(([hx, hy]) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#2962FF';
        ctx.lineWidth = 2.4;
        traceRoundedRect(ctx, hx - sz / 2, hy - sz / 2, sz, sz, 3.5, 3.5, 3.5, 3.5);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    };

    const getPositionGeometry = (
      tool: 'long' | 'short',
      pts: ChartPoint[],
      targetPrice?: number,
      stopPrice?: number
    ) => {
      const entry = pts[0].price;
      const distPrice = Math.max(symbol.tickStep * 2, Math.abs(pts[1].price - entry));
      const tpPrice =
        targetPrice !== undefined
          ? targetPrice
          : tool === 'long'
          ? entry + distPrice * 1.5
          : entry - distPrice * 1.5;
      const slPrice =
        stopPrice !== undefined
          ? stopPrice
          : tool === 'long'
          ? entry - distPrice * 0.75
          : entry + distPrice * 0.75;
      const leftBar = Math.min(pts[0].barIndex, pts[1].barIndex);
      const rightBar = Math.max(pts[0].barIndex, pts[1].barIndex, leftBar + 6);
      return { entry, tpPrice, slPrice, leftBar, rightBar };
    };

    const getRangeProfileBounds = (pts: ChartPoint[]) => {
      const iStart = Math.max(0, Math.floor(Math.min(pts[0].barIndex, pts[1].barIndex)));
      const iEnd = Math.min(totalBars - 1, Math.ceil(Math.max(pts[0].barIndex, pts[1].barIndex)));
      let hi = -Infinity;
      let lo = Infinity;
      for (let bi = iStart; bi <= iEnd; bi++) {
        if (candles[bi].high > hi) hi = candles[bi].high;
        if (candles[bi].low < lo) lo = candles[bi].low;
      }
      if (!Number.isFinite(hi) || hi <= lo) {
        hi = Math.max(pts[0].price, pts[1].price) + symbol.tickStep;
        lo = Math.min(pts[0].price, pts[1].price) - symbol.tickStep;
      }
      return { iStart, iEnd, hi, lo };
    };

    const drawExtendedRay = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      extLeft: boolean,
      extRight: boolean
    ) => {
      const dx = x1 - x0;
      const dy = y1 - y0;
      let sx = x0;
      let sy = y0;
      let ex = x1;
      let ey = y1;
      if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
        const scale = (plotWidth + size.height + 200) / Math.max(1, Math.hypot(dx, dy));
        if (extLeft) {
          sx = x0 - dx * scale;
          sy = y0 - dy * scale;
        }
        if (extRight) {
          ex = x1 + dx * scale;
          ey = y1 + dy * scale;
        }
      }
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    };

    const renderDrawing = (
      obj: Pick<
        DrawingObject,
        | 'points'
        | 'color'
        | 'strokeOpacity'
        | 'fillColor'
        | 'fillOpacity'
        | 'textColor'
        | 'profitColor'
        | 'stopColor'
        | 'targetPrice'
        | 'stopPrice'
        | 'lineWidth'
        | 'lineStyle'
        | 'extendLeft'
        | 'extendRight'
        | 'text'
        | 'fontSize'
        | 'fibLevels'
        | 'locked'
      > & { tool: Exclude<DrawingToolId, 'cursor' | 'eraser'> },
      isDraft = false,
      isSelected = false
    ) => {
      const { tool, points: pts, color } = obj;
      if (pts.length === 0) return;

      const lw = obj.lineWidth ?? TOOL_PLACEMENT_SPEC[tool]?.defaultLineWidth ?? 1.5;
      const lStyle = obj.lineStyle ?? 'solid';
      const strokeOp = obj.strokeOpacity ?? 100;
      const fillOp = obj.fillOpacity ?? TOOL_PLACEMENT_SPEC[tool]?.defaultFillOpacity ?? 12;
      const fillCol = obj.fillColor ?? color;

      ctx.save();
      ctx.strokeStyle = strokeOp < 100 ? hexToRgba(color, strokeOp) : color;
      ctx.fillStyle = fillCol;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (isDraft) ctx.setLineDash([4, 3]);
      else ctx.setLineDash(dashForStyle(lStyle));

      const p0x = indexToX(pts[0].barIndex);
      const p0y = priceToY(pts[0].price);

      // Single-point tools
      if (tool === 'hline') {
        ctx.beginPath();
        ctx.moveTo(0, p0y);
        ctx.lineTo(plotWidth, p0y);
        ctx.stroke();
        if (isSelected || isDraft) drawHandles([[p0x, p0y]], color, isSelected);
      } else if (tool === 'hray') {
        ctx.beginPath();
        ctx.moveTo(obj.extendLeft ? 0 : p0x, p0y);
        ctx.lineTo(plotWidth, p0y);
        ctx.stroke();
        if (isSelected || isDraft) drawHandles([[p0x, p0y]], color, isSelected);
      } else if (tool === 'vline') {
        ctx.beginPath();
        ctx.moveTo(p0x, 0);
        ctx.lineTo(p0x, size.height);
        ctx.stroke();
        if (isSelected || isDraft) drawHandles([[p0x, p0y]], color, isSelected);
      } else if (tool === 'crossline') {
        ctx.beginPath();
        ctx.moveTo(0, p0y);
        ctx.lineTo(plotWidth, p0y);
        ctx.moveTo(p0x, 0);
        ctx.lineTo(p0x, size.height);
        ctx.stroke();
        if (isSelected || isDraft) drawHandles([[p0x, p0y]], color, isSelected);
      } else if (tool === 'anchored-vwap') {
        const startIdx = Math.max(0, Math.min(totalBars - 1, Math.round(pts[0].barIndex)));
        let cumPV = 0;
        let cumV = 0;
        ctx.beginPath();
        for (let i = startIdx; i < totalBars; i++) {
          const c = candles[i];
          const typ = (c.high + c.low + c.close) / 3;
          const v = Math.max(1, c.volume);
          cumPV += typ * v;
          cumV += v;
          const vx = indexToX(i);
          const vy = priceToY(cumPV / cumV);
          if (i === startIdx) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.stroke();
        if (isSelected || isDraft) drawHandles([[p0x, p0y]], color, isSelected);
      } else if (tool === 'price-label') {
        const txt = obj.text?.trim() || formatPrice(pts[0].price, symbol.decimals);
        const fSize = obj.fontSize ?? 11.5;
        ctx.font = `600 ${fSize}px "Public Sans", sans-serif`;
        const tw = ctx.measureText(txt).width;
        const bw = tw + 14;
        const bh = fSize + 10;
        ctx.setLineDash([]);
        ctx.fillStyle = color;
        traceRoundedRect(ctx, p0x + 8, p0y - bh / 2, bw, bh, 4, 4, 4, 4);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(p0x, p0y);
        ctx.lineTo(p0x + 9, p0y - 5);
        ctx.lineTo(p0x + 9, p0y + 5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, p0x + 15, p0y + 0.5);
        if (isSelected) drawHandles([[p0x, p0y]], color, true);
      } else if (tool === 'text') {
        const txt = obj.text?.trim() || 'Text';
        const fSize = obj.fontSize ?? 13;
        ctx.font = `500 ${fSize}px "Public Sans", sans-serif`;
        const lines = txt.split('\n');
        ctx.setLineDash([]);
        if (isSelected) {
          const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width), 28);
          ctx.strokeStyle = '#1848CC';
          ctx.lineWidth = 1;
          ctx.setLineDash([3, 2]);
          ctx.strokeRect(p0x - 4, p0y - fSize, maxW + 8, lines.length * (fSize + 4) + 4);
        }
        ctx.fillStyle = color;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        lines.forEach((line, li) => {
          ctx.fillText(line, p0x, p0y + li * (fSize + 4));
        });
        if (isSelected) drawHandles([[p0x, p0y]], color, true);
      } else if (tool === 'brush' || tool === 'highlighter') {
        if (pts.length >= 2) {
          if (tool === 'highlighter') {
            ctx.strokeStyle = hexToRgba(color, fillOp || 32);
            ctx.lineWidth = Math.max(8, lw);
            ctx.setLineDash([]);
          }
          ctx.beginPath();
          pts.forEach((pt, idx) => {
            const x = indexToX(pt.barIndex);
            const y = priceToY(pt.price);
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
        }
        if (isSelected && pts.length > 0) {
          drawHandles(
            [
              [p0x, p0y],
              [indexToX(pts[pts.length - 1].barIndex), priceToY(pts[pts.length - 1].price)],
            ],
            color,
            true
          );
        }
      } else if (tool === 'path') {
        if (pts.length >= 2) {
          ctx.beginPath();
          pts.forEach((pt, idx) => {
            const x = indexToX(pt.barIndex);
            const y = priceToY(pt.price);
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
          const prev = pts[pts.length - 2];
          const last = pts[pts.length - 1];
          drawArrowHead(ctx, indexToX(prev.barIndex), priceToY(prev.price), indexToX(last.barIndex), priceToY(last.price), 9);
        }
        if (isSelected || isDraft) {
          drawHandles(
            pts.map((pt) => [indexToX(pt.barIndex), priceToY(pt.price)] as [number, number]),
            color,
            isSelected
          );
        }
      } else if (pts.length >= 2) {
        const p1x = indexToX(pts[1].barIndex);
        const p1y = priceToY(pts[1].price);

        if (tool === 'trendline') {
          drawExtendedRay(p0x, p0y, p1x, p1y, Boolean(obj.extendLeft), Boolean(obj.extendRight));
          if (isSelected || isDraft) drawHandles([[p0x, p0y], [p1x, p1y]], color, isSelected);
        } else if (tool === 'ray') {
          drawExtendedRay(p0x, p0y, p1x, p1y, Boolean(obj.extendLeft), true);
          if (isSelected || isDraft) drawHandles([[p0x, p0y], [p1x, p1y]], color, isSelected);
        } else if (tool === 'extended-line') {
          drawExtendedRay(p0x, p0y, p1x, p1y, true, true);
          if (isSelected || isDraft) drawHandles([[p0x, p0y], [p1x, p1y]], color, isSelected);
        } else if (tool === 'info-line' || tool === 'trend-angle') {
          drawExtendedRay(p0x, p0y, p1x, p1y, Boolean(obj.extendLeft), Boolean(obj.extendRight));
          const midX = (p0x + p1x) / 2;
          const midY = (p0y + p1y) / 2;
          const pDiff = pts[1].price - pts[0].price;
          const pct = pts[0].price !== 0 ? (pDiff / pts[0].price) * 100 : 0;
          const bars = Math.round(pts[1].barIndex - pts[0].barIndex);
          const angleDeg = (-Math.atan2(p1y - p0y, p1x - p0x) * 180) / Math.PI;
          if (tool === 'trend-angle') {
            ctx.save();
            ctx.setLineDash([2, 2]);
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p0x, p0y);
            ctx.lineTo(p0x + 42, p0y);
            ctx.stroke();
            ctx.beginPath();
            const rad = Math.atan2(p1y - p0y, p1x - p0x);
            ctx.arc(p0x, p0y, 24, rad < 0 ? rad : 0, rad < 0 ? 0 : rad);
            ctx.stroke();
            ctx.restore();
          }
          const lbl =
            tool === 'trend-angle'
              ? `${angleDeg.toFixed(1)}°`
              : `${pDiff >= 0 ? '+' : ''}${formatPrice(pDiff, symbol.decimals)} (${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%) · ${Math.abs(bars)}b`;
          ctx.font = '600 10px "Public Sans", sans-serif';
          const tw = ctx.measureText(lbl).width;
          ctx.setLineDash([]);
          ctx.fillStyle = color;
          traceRoundedRect(ctx, midX - tw / 2 - 5, midY - 22, tw + 10, 17, 4, 4, 4, 4);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(lbl, midX, midY - 13);
          if (isSelected || isDraft) drawHandles([[p0x, p0y], [p1x, p1y]], color, isSelected);
        } else if (tool === 'arrow') {
          ctx.beginPath();
          ctx.moveTo(p0x, p0y);
          ctx.lineTo(p1x, p1y);
          ctx.stroke();
          ctx.setLineDash([]);
          drawArrowHead(ctx, p0x, p0y, p1x, p1y, 11);
          if (isSelected || isDraft) drawHandles([[p0x, p0y], [p1x, p1y]], color, isSelected);
        } else if (tool === 'callout') {
          const txt = obj.text?.trim() || 'Note';
          const fSize = obj.fontSize ?? 11.5;
          ctx.font = `500 ${fSize}px "Public Sans", sans-serif`;
          const tw = ctx.measureText(txt).width;
          const bw = Math.max(44, tw + 16);
          const bh = fSize + 14;
          ctx.beginPath();
          ctx.moveTo(p0x, p0y);
          ctx.lineTo(p1x, p1y);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#FFFFFF';
          traceRoundedRect(ctx, p1x - bw / 2, p1y - bh / 2, bw, bh, 6, 6, 6, 6);
          ctx.fill();
          ctx.strokeStyle = color;
          ctx.lineWidth = lw;
          ctx.stroke();
          ctx.fillStyle = '#131722';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(txt, p1x, p1y + 0.5);
          if (isSelected || isDraft) drawHandles([[p0x, p0y], [p1x, p1y]], color, isSelected);
        } else if (tool === 'rectangle') {
          const rx = Math.min(p0x, p1x);
          const ry = Math.min(p0y, p1y);
          const rw = Math.abs(p1x - p0x);
          const rh = Math.abs(p1y - p0y);
          if (fillOp > 0) {
            ctx.fillStyle = hexToRgba(fillCol, fillOp);
            ctx.fillRect(rx, ry, rw, rh);
          }
          if (strokeOp > 0) {
            ctx.strokeStyle = strokeOp < 100 ? hexToRgba(color, strokeOp) : color;
            ctx.strokeRect(rx, ry, rw, rh);
          }
          if (obj.text?.trim()) {
            const fSize = obj.fontSize ?? 12;
            ctx.save();
            ctx.setLineDash([]);
            ctx.font = `500 ${fSize}px "Public Sans", sans-serif`;
            ctx.fillStyle = obj.textColor ?? '#131722';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(obj.text.trim(), rx + rw / 2, ry + rh / 2);
            ctx.restore();
          }
          if (isSelected) {
            // 4 corner circles + 4 edge midpoint rounded squares (Screenshot 000627)
            drawHandles(
              [
                [rx, ry],
                [rx + rw, ry],
                [rx, ry + rh],
                [rx + rw, ry + rh],
              ],
              color,
              true
            );
            drawSquareHandles([
              [rx + rw / 2, ry],
              [rx + rw / 2, ry + rh],
              [rx, ry + rh / 2],
              [rx + rw, ry + rh / 2],
            ]);
          } else if (isDraft) {
            drawHandles([[p0x, p0y], [p1x, p1y]], color, false);
          }
        } else if (tool === 'circle') {
          const r = Math.hypot(p1x - p0x, p1y - p0y);
          ctx.beginPath();
          ctx.arc(p0x, p0y, r, 0, Math.PI * 2);
          ctx.fillStyle = hexToRgba(color, fillOp);
          ctx.fill();
          ctx.stroke();
          if (isSelected || isDraft) drawHandles([[p0x, p0y], [p1x, p1y]], color, isSelected);
        } else if (tool === 'ellipse') {
          const cx = (p0x + p1x) / 2;
          const cy = (p0y + p1y) / 2;
          const rx = Math.max(2, Math.abs(p1x - p0x) / 2);
          const ry = Math.max(2, Math.abs(p1y - p0y) / 2);
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.fillStyle = hexToRgba(color, fillOp);
          ctx.fill();
          ctx.stroke();
          if (isSelected || isDraft) drawHandles([[p0x, p0y], [p1x, p1y]], color, isSelected);
        } else if (tool === 'triangle') {
          if (pts.length >= 3) {
            const p2x = indexToX(pts[2].barIndex);
            const p2y = priceToY(pts[2].price);
            ctx.beginPath();
            ctx.moveTo(p0x, p0y);
            ctx.lineTo(p1x, p1y);
            ctx.lineTo(p2x, p2y);
            ctx.closePath();
            ctx.fillStyle = hexToRgba(color, fillOp);
            ctx.fill();
            ctx.stroke();
            if (isSelected || isDraft) {
              drawHandles([[p0x, p0y], [p1x, p1y], [p2x, p2y]], color, isSelected);
            }
          } else {
            ctx.beginPath();
            ctx.moveTo(p0x, p0y);
            ctx.lineTo(p1x, p1y);
            ctx.stroke();
            drawHandles([[p0x, p0y], [p1x, p1y]], color, isSelected);
          }
        } else if (tool === 'parallel-channel') {
          const offsetY = pts.length >= 3 ? priceToY(pts[2].price) - (p0y + (p1y - p0y) * 0.5) : 32;
          ctx.beginPath();
          ctx.moveTo(p0x, p0y);
          ctx.lineTo(p1x, p1y);
          ctx.lineTo(p1x, p1y + offsetY);
          ctx.lineTo(p0x, p0y + offsetY);
          ctx.closePath();
          ctx.fillStyle = hexToRgba(color, fillOp);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(p0x, p0y);
          ctx.lineTo(p1x, p1y);
          ctx.moveTo(p0x, p0y + offsetY);
          ctx.lineTo(p1x, p1y + offsetY);
          ctx.stroke();
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p0x, p0y + offsetY / 2);
          ctx.lineTo(p1x, p1y + offsetY / 2);
          ctx.stroke();
          ctx.restore();
          const handles: Array<[number, number]> = [[p0x, p0y], [p1x, p1y]];
          if (pts.length >= 3) handles.push([indexToX(pts[2].barIndex), priceToY(pts[2].price)]);
          if (isSelected || isDraft) drawHandles(handles, color, isSelected);
        } else if (tool === 'fib') {
          const levels = obj.fibLevels && obj.fibLevels.length > 0 ? obj.fibLevels : DEFAULT_FIB_LEVELS;
          const left = Math.min(p0x, p1x);
          const right = Math.max(p0x, p1x, left + 40);
          levels.forEach((lvl, li) => {
            const p = pts[0].price + (pts[1].price - pts[0].price) * lvl;
            const y = priceToY(p);
            if (li < levels.length - 1 && fillOp > 0) {
              const pNext = pts[0].price + (pts[1].price - pts[0].price) * levels[li + 1];
              const yNext = priceToY(pNext);
              ctx.fillStyle = hexToRgba(li % 2 === 0 ? color : '#787B86', fillOp);
              ctx.fillRect(left, Math.min(y, yNext), right - left, Math.abs(yNext - y));
            }
            ctx.strokeStyle = lvl === 0.618 || lvl === 0.5 ? color : '#787B86';
            ctx.lineWidth = lvl === 0 || lvl === 1 || lvl === 0.618 ? Math.max(1, lw * 0.85) : 1;
            ctx.beginPath();
            ctx.moveTo(left, y);
            ctx.lineTo(right, y);
            ctx.stroke();
            ctx.font = '500 9.5px "Public Sans", sans-serif';
            ctx.fillStyle = '#131722';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';
            ctx.fillText(`${lvl} (${formatPrice(p, symbol.decimals)})`, left + 2, y - 3);
          });
          if (isSelected || isDraft) drawHandles([[p0x, p0y], [p1x, p1y]], color, isSelected);
        } else if (tool === 'fib-extension') {
          const baseDiff = pts[1].price - pts[0].price;
          const anchor = pts.length >= 3 ? pts[2] : pts[1];
          const levels = obj.fibLevels && obj.fibLevels.length > 0 ? obj.fibLevels : [0, 0.618, 1, 1.618];
          const startX = indexToX(anchor.barIndex);
          const endX = Math.max(startX + 80, plotWidth - 16);
          ctx.save();
          ctx.setLineDash([3, 3]);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p0x, p0y);
          ctx.lineTo(p1x, p1y);
          if (pts.length >= 3) ctx.lineTo(startX, priceToY(anchor.price));
          ctx.stroke();
          ctx.restore();
          levels.forEach((lvl) => {
            const p = anchor.price + baseDiff * lvl;
            const y = priceToY(p);
            ctx.strokeStyle = lvl === 1 || lvl === 1.618 ? color : '#787B86';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(startX, y);
            ctx.lineTo(endX, y);
            ctx.stroke();
            ctx.font = '500 9.5px "Public Sans", sans-serif';
            ctx.fillStyle = '#131722';
            ctx.textAlign = 'left';
            ctx.fillText(`${lvl} (${formatPrice(p, symbol.decimals)})`, startX + 4, y - 3);
          });
          const handles: Array<[number, number]> = [[p0x, p0y], [p1x, p1y]];
          if (pts.length >= 3) handles.push([startX, priceToY(anchor.price)]);
          if (isSelected || isDraft) drawHandles(handles, color, isSelected);
        } else if (tool === 'fib-timezone') {
          const span = Math.max(0.5, pts[1].barIndex - pts[0].barIndex);
          const seq = [0, 1, 2, 3, 5, 8, 13, 21];
          seq.forEach((f) => {
            const bx = indexToX(pts[0].barIndex + span * f);
            if (bx < -20 || bx > plotWidth + 20) return;
            ctx.strokeStyle = f === 0 || f === 1 ? color : '#787B86';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(bx, 0);
            ctx.lineTo(bx, size.height);
            ctx.stroke();
            ctx.font = '500 9.5px "Public Sans", sans-serif';
            ctx.fillStyle = '#131722';
            ctx.textAlign = 'left';
            ctx.fillText(`${f}`, bx + 3, 28);
          });
          if (isSelected || isDraft) drawHandles([[p0x, p0y], [p1x, p1y]], color, isSelected);
        } else if (tool === 'range') {
          const { iStart, iEnd, hi, lo } = getRangeProfileBounds(pts);
          const leftX = Math.min(p0x, p1x);
          const rightX = Math.max(p0x, p1x);
          const rangeW = Math.max(24, rightX - leftX);
          const topY = priceToY(hi);
          const botY = priceToY(lo);

          // Soft blue-gray full-range background box (Screenshots 001148 & 001153)
          ctx.save();
          ctx.setLineDash([]);
          ctx.fillStyle = 'rgba(96, 125, 139, 0.14)';
          ctx.fillRect(leftX, Math.min(topY, botY), rangeW, Math.abs(botY - topY));

          if (isDraft) {
            // Thin diagonal connector between anchor 1 and anchor 2 during placement (Screenshot 001137)
            ctx.strokeStyle = '#787B86';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p0x, p0y);
            ctx.lineTo(p1x, p1y);
            ctx.stroke();
          }

          // Split Up (bullish teal) + Down (bearish coral) volume bars per price bin
          const bins = 24;
          const stepP = (hi - lo) / bins;
          const upVols = new Array(bins).fill(0);
          const dnVols = new Array(bins).fill(0);
          for (let bi = iStart; bi <= iEnd; bi++) {
            const c = candles[bi];
            const bIdx = Math.min(bins - 1, Math.max(0, Math.floor((c.close - lo) / stepP)));
            if (c.close >= c.open) upVols[bIdx] += c.volume;
            else dnVols[bIdx] += c.volume;
          }
          const totals = upVols.map((u, idx) => u + dnVols[idx]);
          const maxVol = Math.max(...totals, 1);
          const pocIdx = totals.indexOf(maxVol);

          for (let b = 0; b < bins; b++) {
            const yTop = priceToY(lo + (b + 1) * stepP);
            const yBot = priceToY(lo + b * stepP);
            const bh = Math.max(1.5, yBot - yTop - 0.8);
            const totW = (totals[b] / maxVol) * (rangeW * 0.78);
            const upRatio = totals[b] > 0 ? upVols[b] / totals[b] : 0.5;
            const upW = totW * upRatio;
            const dnW = totW - upW;
            if (upW > 0.2) {
              ctx.fillStyle = 'rgba(38, 166, 154, 0.68)';
              ctx.fillRect(leftX, yTop, upW, bh);
            }
            if (dnW > 0.2) {
              ctx.fillStyle = 'rgba(239, 83, 80, 0.62)';
              ctx.fillRect(leftX + upW, yTop, dnW, bh);
            }
          }

          // Crisp black horizontal POC line spanning full width
          const pocY = Math.round(priceToY(lo + (pocIdx + 0.5) * stepP)) + 0.5;
          ctx.strokeStyle = '#0F0F0F';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(leftX, pocY);
          ctx.lineTo(rightX, pocY);
          ctx.stroke();
          ctx.restore();

          if (isSelected) {
            const midX = (leftX + rightX) / 2;
            drawHandles(
              [
                [midX, Math.min(topY, botY)],
                [midX, Math.max(topY, botY)],
              ],
              '#2962FF',
              true
            );
          } else if (isDraft) {
            drawHandles([[p0x, p0y], [p1x, p1y]], '#2962FF', false);
          }
        } else if (tool === 'long' || tool === 'short') {
          const { entry, tpPrice, slPrice, leftBar, rightBar } = getPositionGeometry(
            tool,
            pts,
            obj.targetPrice,
            obj.stopPrice
          );
          const rx = indexToX(leftBar);
          const rightX = indexToX(rightBar);
          const rw = Math.max(54, rightX - rx);
          const entryY = priceToY(entry);
          const tpY = priceToY(tpPrice);
          const slY = priceToY(slPrice);

          const profitBase = obj.profitColor ?? '#5B76C9';
          const stopBase = obj.stopColor ?? '#8E929B';

          ctx.save();
          ctx.setLineDash([]);
          // Profit zone (soft royal-blue indigo fill ~40%)
          ctx.fillStyle = hexToRgba(profitBase, 40);
          ctx.fillRect(rx, Math.min(entryY, tpY), rw, Math.abs(tpY - entryY));
          // Stop zone (soft neutral gray fill ~42%)
          ctx.fillStyle = hexToRgba(stopBase, 42);
          ctx.fillRect(rx, Math.min(entryY, slY), rw, Math.abs(slY - entryY));

          // Entry line
          ctx.strokeStyle = '#787B86';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(rx, entryY);
          ctx.lineTo(rx + rw, entryY);
          ctx.stroke();

          // Dashed diagonal line inside zone from entry to end anchor
          ctx.strokeStyle = '#2A2E39';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(rx, entryY);
          ctx.lineTo(rx + rw, tpY);
          ctx.stroke();
          ctx.setLineDash([]);

          // Compute Target, Stop, RR & Open PnL labels matching Screenshot 001819
          const tpDiff = Math.abs(tpPrice - entry);
          const slDiff = Math.abs(slPrice - entry);
          const tpPct = entry !== 0 ? (tpDiff / entry) * 100 : 0;
          const slPct = entry !== 0 ? (slDiff / entry) * 100 : 0;
          const rr = slDiff > 0 ? tpDiff / slDiff : 0;
          const pnl = tool === 'long' ? livePrice - entry : entry - livePrice;
          const pnlStr = `${pnl >= 0 ? '' : '-'}${formatPrice(Math.abs(pnl), symbol.decimals)}`;

          const drawPill = (label: string, cx: number, cy: number, bg: string) => {
            ctx.font = '500 10.5px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif';
            const tw = ctx.measureText(label).width;
            const pw = tw + 12;
            const ph = 18;
            ctx.fillStyle = bg;
            traceRoundedRect(ctx, cx - pw / 2, cy - ph / 2, pw, ph, 4, 4, 4, 4);
            ctx.fill();
            ctx.fillStyle = obj.textColor ?? '#FFFFFF';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, cx, cy + 0.5);
          };

          const midX = rx + rw / 2;
          const tpLabel = `Target: ${formatPrice(tpDiff, symbol.decimals)} (${tpPct.toFixed(2)}%)`;
          const slLabel = `Stop: ${formatPrice(slDiff, symbol.decimals)} (${slPct.toFixed(2)}%)`;
          const centerLabel = `Open PnL: ${pnlStr}  Risk/reward ratio: ${rr.toFixed(2)}`;

          if (tool === 'long') {
            drawPill(tpLabel, midX, tpY - 12, '#2962FF');
            drawPill(slLabel, midX, slY + 12, '#434651');
          } else {
            drawPill(tpLabel, midX, tpY + 12, '#2962FF');
            drawPill(slLabel, midX, slY - 12, '#434651');
          }
          drawPill(centerLabel, midX, entryY + (tool === 'long' ? -12 : 12), '#2962FF');
          ctx.restore();

          if (isSelected) {
            // Entry-left circle + TP, SL, and Right-edge width rounded squares
            drawHandles([[rx, entryY]], '#2962FF', true);
            drawSquareHandles([
              [rx + rw, entryY],
              [rx, tpY],
              [rx, slY],
            ]);
          } else if (isDraft) {
            drawHandles([[p0x, p0y], [p1x, p1y]], '#2962FF', false);
          }
        } else if (
          tool === 'measure' ||
          tool === 'price-range' ||
          tool === 'date-range' ||
          tool === 'date-price-range'
        ) {
          const rx = Math.min(p0x, p1x);
          const ry = Math.min(p0y, p1y);
          const rw = Math.abs(p1x - p0x);
          const rh = Math.abs(p1y - p0y);
          const priceDiff = pts[1].price - pts[0].price;
          const pct = pts[0].price !== 0 ? (priceDiff / pts[0].price) * 100 : 0;
          const barDiff = Math.round(pts[1].barIndex - pts[0].barIndex);
          const isUp = priceDiff >= 0;

          ctx.setLineDash([]);
          ctx.fillStyle = isUp ? 'rgba(24, 72, 204, 0.14)' : 'rgba(217, 48, 62, 0.14)';
          if (tool === 'date-range') {
            ctx.fillRect(rx, Math.min(p0y, p1y) - 24, rw, Math.max(48, rh));
          } else {
            ctx.fillRect(rx, ry, rw, rh);
          }
          ctx.strokeStyle = isUp ? 'rgba(24, 72, 204, 0.65)' : 'rgba(217, 48, 62, 0.65)';
          ctx.lineWidth = 1;
          ctx.strokeRect(rx, ry, rw, rh);

          let label = `${isUp ? '+' : ''}${formatPrice(priceDiff, symbol.decimals)} (${isUp ? '+' : ''}${pct.toFixed(2)}%)  ${Math.abs(barDiff)} bars`;
          if (tool === 'price-range') {
            label = `${isUp ? '+' : ''}${formatPrice(priceDiff, symbol.decimals)} (${isUp ? '+' : ''}${pct.toFixed(2)}%)`;
          } else if (tool === 'date-range') {
            label = `${Math.abs(barDiff)} bars`;
          }
          ctx.font = '600 10.5px "Public Sans", sans-serif';
          const tw = ctx.measureText(label).width;
          const bx = rx + rw / 2 - (tw + 12) / 2;
          const by = isUp ? ry - 26 : ry + rh + 6;
          const clampedBy = Math.max(8, Math.min(size.height - 32, by));
          ctx.fillStyle = isUp ? '#1848CC' : '#D9303E';
          traceRoundedRect(ctx, bx, clampedBy, tw + 12, 20, 4, 4, 4, 4);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, bx + (tw + 12) / 2, clampedBy + 10.5);
          if (isSelected && tool !== 'measure') {
            drawHandles([[p0x, p0y], [p1x, p1y]], color, true);
          }
        }
      }
      ctx.restore();
    };

    const hideAllDrawings = hideMode === 'drawings' || hideMode === 'all';
    if (!hideAllDrawings) {
      drawings
        .filter((d) => {
          if (d.symbol !== symbol.id) return false;
          if (d.visible === false) return false;
          if (hideMode === 'positions' && (d.tool === 'long' || d.tool === 'short')) return false;
          return true;
        })
        .forEach((d) => renderDrawing(d, false, d.id === selectedDrawingId));
    }

    // Active placement draft
    if (activeTool !== 'cursor' && activeTool !== 'eraser') {
      const spec = TOOL_PLACEMENT_SPEC[activeTool];
      const defaultColor = spec?.defaultColor ?? '#1848CC';
      if (freehandPoints.length >= 2) {
        renderDrawing(
          {
            tool: activeTool,
            points: freehandPoints,
            color: defaultColor,
            lineWidth: spec?.defaultLineWidth,
            fillOpacity: spec?.defaultFillOpacity,
          },
          true,
          false
        );
      } else if (placementPoints.length > 0) {
        const previewPts = cursorPoint ? [...placementPoints, cursorPoint] : placementPoints;
        renderDrawing(
          {
            tool: activeTool,
            points: previewPts,
            color: defaultColor,
            lineWidth: spec?.defaultLineWidth,
            fillOpacity: spec?.defaultFillOpacity,
          },
          true,
          false
        );
      }
    }

    // 8. Crosshair (Exact TradingView 1px solid #2962FF blue crosshair + solid dot during drawing placement)
    if (crosshair) {
      const chX = Math.round(crosshair.x) + 0.5;
      const chY = Math.round(crosshair.y) + 0.5;
      const isDrawingAim = activeTool !== 'cursor' || isDraggingAnchor;

      ctx.save();
      if (isDrawingAim) {
        ctx.strokeStyle = '#2962FF';
        ctx.lineWidth = 1;
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = chartSettings.crosshairColor || '#787B86';
        ctx.lineWidth = 1;
        ctx.setLineDash(
          chartSettings.crosshairStyle === 'solid'
            ? []
            : chartSettings.crosshairStyle === 'dotted'
            ? [1.5, 2.5]
            : [4, 4]
        );
      }
      ctx.beginPath();
      ctx.moveTo(chX, 0);
      ctx.lineTo(chX, size.height);
      ctx.moveTo(0, chY);
      ctx.lineTo(plotWidth, chY);
      ctx.stroke();

      if (isDrawingAim) {
        // Small solid blue center dot (no halo ring!) matching Screenshots 000601–001137
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(chX, chY, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#2962FF';
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore(); // end plot clip

    // 9. Right Price Axis
    const { min, max } = priceRange;
    const rawSpan = Math.max(symbol.tickStep, max - min);
    const axisTopLimit = 14;
    const axisBottomLimit = size.height - 76;
    const usableAxisH = Math.max(80, axisBottomLimit - axisTopLimit);

    let step = symbol.tickStep;
    const approxPxPerDefaultStep = (step / rawSpan) * usableAxisH;
    if (approxPxPerDefaultStep < 28 || approxPxPerDefaultStep > 92) {
      const targetTicks = Math.max(4, Math.floor(usableAxisH / 40));
      const roughStep = rawSpan / targetTicks;
      const pow10 = Math.pow(10, Math.floor(Math.log10(roughStep)));
      const norm = roughStep / pow10;
      const mult = norm <= 1.2 ? 1 : norm <= 2.2 ? 2 : norm <= 4.5 ? 4 : norm <= 6.5 ? 5 : 10;
      step = mult * pow10;
    }
    const boldInterval =
      Math.abs(step - symbol.tickStep) < 0.0001 ? symbol.boldEvery : step * 5;
    const firstTick = Math.ceil(min / step) * step;

    const tickRightX = size.width - 6;
    const scaleFontSize = chartSettings.scaleTextSize || 11.5;
    const labelFont = `${scaleFontSize}px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const refBoxH = 34;
    const closeBoxH = 20;
    const lastCloseY = priceToY(lastCloseRef);
    const crosshairY = crosshair ? crosshair.y : -999;

    const showLastCloseBox = lastCloseY >= 12 && lastCloseY <= axisBottomLimit + 4;
    const showRefBox = refY >= 18 && refY <= axisBottomLimit + 4;

    for (let tick = firstTick; tick <= max; tick += step) {
      const y = priceToY(tick);
      if (y < axisTopLimit || y > axisBottomLimit) continue;
      if (showLastCloseBox && Math.abs(y - lastCloseY) < closeBoxH * 0.56) continue;
      if (crosshair && Math.abs(y - crosshairY) < 12) continue;
      const isDefaultBtcPeek =
        symbol.id === 'BTCUSD' &&
        replayState.mode !== 'active' &&
        Math.abs(rightBarOffset - 1.8) < 0.5 &&
        Math.abs(tick - 45400) < 0.5;
      if (showRefBox && !isDefaultBtcPeek && Math.abs(y - refY) < refBoxH * 0.44) continue;

      const isMajor =
        Math.abs(Math.round(tick / boldInterval) * boldInterval - tick) < Math.max(0.001, step * 0.01);
      ctx.font = `${isMajor ? '600' : '400'} ${labelFont}`;
      ctx.fillStyle = chartSettings.scaleTextColor || (isMajor ? '#0F0F0F' : '#1E222D');
      ctx.fillText(formatPrice(tick, symbol.decimals), tickRightX, Math.round(y) + 0.5);
    }

    // 10. Crisp outlined last close box
    if (showLastCloseBox) {
      const boxX = plotWidth + 1;
      const boxW = PRICE_AXIS_WIDTH - 2;
      const boxTop = Math.round(lastCloseY - closeBoxH / 2);
      ctx.fillStyle = useGradientBg ? 'rgba(229, 229, 229, 0.94)' : '#FFFFFF';
      traceRoundedRect(ctx, boxX, boxTop, boxW, closeBoxH, 2, 2, 2, 2);
      ctx.fill();
      ctx.strokeStyle = '#363A45';
      ctx.lineWidth = 0.9;
      traceRoundedRect(ctx, boxX + 0.5, boxTop + 0.5, boxW - 1, closeBoxH - 1, 2, 2, 2, 2);
      ctx.stroke();

      ctx.font = '400 11px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = '#131722';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(formatPrice(lastCloseRef, symbol.decimals), tickRightX, lastCloseY + 0.5);
    }

    // 10.5 Compare overlay right-edge pills
    compareTags.forEach((tag) => {
      const th = 17;
      ctx.font = '600 9.5px "Public Sans", sans-serif';
      const tw = ctx.measureText(tag.label).width;
      const tx = Math.max(8, plotWidth - tw - 14);
      ctx.fillStyle = tag.color;
      traceRoundedRect(ctx, tx, Math.round(tag.y - th / 2), tw + 10, th, 3, 3, 3, 3);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(tag.label, tx + 5, tag.y + 0.5);
    });

    // 10.7 Alert bell tags on right price axis
    symbolAlerts.forEach((al) => {
      const ay = priceToY(al.price);
      if (ay < 16 || ay > axisBottomLimit) return;
      const ah = 18;
      ctx.fillStyle = al.triggered ? '#9DA1AB' : al.active ? '#D9303E' : '#C6C9D0';
      traceRoundedRect(ctx, plotWidth, Math.round(ay - ah / 2), PRICE_AXIS_WIDTH, ah, 2, 0, 0, 2);
      ctx.fill();
      ctx.font = '500 10px "Public Sans", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(formatPrice(al.price, symbol.decimals), tickRightX, ay + 0.5);
    });

    // 11. Indicator price labels on right axis
    indicatorPriceLabels.forEach(({ price, color }) => {
      const iy = priceToY(price);
      if (iy < 16 || iy > axisBottomLimit) return;
      if (Math.abs(iy - refY) < 24 || Math.abs(iy - lastCloseY) < 18) return;
      if (crosshair && Math.abs(iy - crosshairY) < 16) return;
      const ih = 18;
      ctx.fillStyle = color;
      traceRoundedRect(ctx, plotWidth, Math.round(iy - ih / 2), PRICE_AXIS_WIDTH, ih, 2, 0, 0, 2);
      ctx.fill();
      ctx.font = '500 10.5px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(formatPrice(price, symbol.decimals), tickRightX, iy + 0.5);
    });

    // 12. Solid royal blue live price + countdown tag
    if (showRefBox && chartSettings.symbolLabelMode !== 'Hidden') {
      const showCd = chartSettings.countdownToBarClose;
      const boxH = showCd ? refBoxH : 22;
      const tagX = plotWidth;
      const tagW = PRICE_AXIS_WIDTH;
      const tagTop = Math.round(refY - boxH / 2);
      ctx.fillStyle = chartSettings.symbolLineColor || '#1848CC';
      traceRoundedRect(ctx, tagX, tagTop, tagW, boxH, 2, 0, 0, 2);
      ctx.fill();

      ctx.font = '500 11.5px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(formatPrice(livePrice, symbol.decimals), tagX + 6, showCd ? refY - 7 : refY + 0.5);

      if (showCd) {
        ctx.font = '400 10.5px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.96)';
        ctx.fillText(
          replayState.mode === 'active' ? 'REPLAY' : formatCountdown(countdownSeconds),
          tagX + 6,
          refY + 7.5
        );
      }
    }

    // 12.5 Right Price Axis Selection Highlight Strip & Boundary Pills (Screenshots 000627, 001148, 001819)
    const activeSel =
      selectedDrawingId && activeTool === 'cursor'
        ? drawings.find((d) => d.id === selectedDrawingId && d.symbol === symbol.id && d.visible !== false)
        : undefined;
    if (activeSel && activeSel.points.length >= 2) {
      const drawAxisPill = (priceVal: number, bg: string) => {
        const py = Math.max(12, Math.min(axisBottomLimit + 4, priceToY(priceVal)));
        const ph = 18;
        ctx.fillStyle = bg;
        traceRoundedRect(ctx, plotWidth, Math.round(py - ph / 2), PRICE_AXIS_WIDTH, ph, 2, 0, 0, 2);
        ctx.fill();
        ctx.font = '500 10.5px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(formatPrice(priceVal, symbol.decimals), tickRightX, py + 0.5);
      };

      if (activeSel.tool === 'rectangle') {
        const pMax = Math.max(activeSel.points[0].price, activeSel.points[1].price);
        const pMin = Math.min(activeSel.points[0].price, activeSel.points[1].price);
        const yTop = Math.max(0, priceToY(pMax));
        const yBot = Math.min(axisBottomLimit + 10, priceToY(pMin));
        ctx.fillStyle = 'rgba(41, 98, 255, 0.22)';
        ctx.fillRect(plotWidth, yTop, PRICE_AXIS_WIDTH, Math.max(0, yBot - yTop));
        drawAxisPill(pMax, '#2962FF');
        drawAxisPill(pMin, '#2962FF');
      } else if (activeSel.tool === 'range') {
        let hi = -Infinity;
        let lo = Infinity;
        const iStart = Math.max(0, Math.floor(Math.min(activeSel.points[0].barIndex, activeSel.points[1].barIndex)));
        const iEnd = Math.min(totalBars - 1, Math.ceil(Math.max(activeSel.points[0].barIndex, activeSel.points[1].barIndex)));
        for (let bi = iStart; bi <= iEnd; bi++) {
          if (candles[bi].high > hi) hi = candles[bi].high;
          if (candles[bi].low < lo) lo = candles[bi].low;
        }
        if (Number.isFinite(hi) && hi > lo) {
          const yTop = Math.max(0, priceToY(hi));
          const yBot = Math.min(axisBottomLimit + 10, priceToY(lo));
          ctx.fillStyle = 'rgba(41, 98, 255, 0.22)';
          ctx.fillRect(plotWidth, yTop, PRICE_AXIS_WIDTH, Math.max(0, yBot - yTop));
          drawAxisPill(hi, '#2962FF');
          drawAxisPill(lo, '#2962FF');
        }
      } else if (activeSel.tool === 'long' || activeSel.tool === 'short') {
        const entry = activeSel.points[0].price;
        const distP = Math.max(symbol.tickStep * 2, Math.abs(activeSel.points[1].price - entry));
        const tpP =
          activeSel.targetPrice !== undefined
            ? activeSel.targetPrice
            : activeSel.tool === 'long'
            ? entry + distP * 1.5
            : entry - distP * 1.5;
        const slP =
          activeSel.stopPrice !== undefined
            ? activeSel.stopPrice
            : activeSel.tool === 'long'
            ? entry - distP * 0.75
            : entry + distP * 0.75;
        const yTop = Math.max(0, Math.min(priceToY(tpP), priceToY(slP)));
        const yBot = Math.min(axisBottomLimit + 10, Math.max(priceToY(tpP), priceToY(slP)));
        ctx.fillStyle = 'rgba(41, 98, 255, 0.20)';
        ctx.fillRect(plotWidth, yTop, PRICE_AXIS_WIDTH, Math.max(0, yBot - yTop));
        drawAxisPill(tpP, '#2962FF');
        drawAxisPill(slP, '#434651');
      }
    }

    // 13. Crosshair price tag & bottom time axis pill
    if (crosshair) {
      const cp = yToPrice(crosshair.y);
      const cy = Math.max(12, Math.min(axisBottomLimit + 4, crosshair.y));
      const ch = 20;
      ctx.fillStyle = '#0F0F0F';
      traceRoundedRect(ctx, plotWidth, Math.round(cy - ch / 2), PRICE_AXIS_WIDTH, ch, 2, 0, 0, 2);
      ctx.fill();
      ctx.font = '500 11px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(formatPrice(cp, symbol.decimals), tickRightX, cy + 0.5);

      // Bottom time axis pill aligned under crosshair vertical line
      if (candles.length > 0) {
        const rawIdx = Math.round(xToIndex(crosshair.x));
        const clampedIdx = Math.max(0, Math.min(candles.length - 1, rawIdx));
        const barStepSec =
          candles.length >= 2
            ? Math.max(60, Math.abs(candles[candles.length - 1].time - candles[candles.length - 2].time))
            : 900;
        const ts = candles[clampedIdx].time + (rawIdx - clampedIdx) * barStepSec;
        const timeLabel = formatCrosshairTime(ts, activeTimeframe);
        ctx.font = '500 10.5px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif';
        const tw = ctx.measureText(timeLabel).width;
        const pillW = tw + 12;
        const pillH = 20;
        const pillX = Math.max(4, Math.min(plotWidth - pillW - 4, crosshair.x - pillW / 2));
        const pillY = size.height - pillH - 2;
        ctx.fillStyle = '#131722';
        traceRoundedRect(ctx, pillX, pillY, pillW, pillH, 3, 3, 3, 3);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(timeLabel, pillX + pillW / 2, pillY + pillH / 2 + 0.5);
      }
    }
  }, [
    size,
    candles,
    symbol,
    livePrice,
    lastCloseRef,
    activeTimeframe,
    indicators,
    barSpacing,
    rightBarOffset,
    priceRange,
    countdownSeconds,
    drawings,
    selectedDrawingId,
    placementPoints,
    cursorPoint,
    freehandPoints,
    activeTool,
    crosshair,
    isDraggingAnchor,
    useGradientBg,
    plotWidth,
    plotHeight,
    totalBars,
    indexToX,
    xToIndex,
    priceToY,
    yToPrice,
    hideMode,
    chartType,
    compareOverlays,
    alerts,
    replayState.mode,
    replayHoverIdx,
    chartSettings,
  ]);

  const getLocalCoords = (e: React.PointerEvent<HTMLCanvasElement> | WheelEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      stopMomentum();
      const { x } = getLocalCoords(e);
      const isHorizontalPan = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (isHorizontalPan) {
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        const s = latestSpacingRef.current;
        setRightBarOffset((prev) => clampOffset(prev + delta / s, s));
      } else {
        const oldS = latestSpacingRef.current;
        const zoomFactor = Math.exp(-e.deltaY * 0.0022);
        const newS = Math.max(3, Math.min(28, oldS * zoomFactor));
        if (Math.abs(newS - oldS) > 0.001) {
          const anchorX = Math.min(plotWidth, Math.max(0, x));
          const oldOffset = latestOffsetRef.current;
          const nextOffset = oldOffset + (plotWidth - anchorX) * (1 / newS - 1 / oldS);
          setBarSpacing(newS);
          setRightBarOffset(clampOffset(nextOffset, newS));
        }
      }
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [stopMomentum, clampOffset, plotWidth]);

  const lastZoomIdRef = useRef<number | null>(null);
  useEffect(() => {
    if (!zoomSignal || lastZoomIdRef.current === zoomSignal.id) return;
    lastZoomIdRef.current = zoomSignal.id;
    stopMomentum();
    const oldS = latestSpacingRef.current;
    const factor = zoomSignal.dir > 0 ? 1.25 : 0.8;
    const newS = Math.max(3, Math.min(28, oldS * factor));
    const midX = plotWidth / 2;
    const oldOffset = latestOffsetRef.current;
    const nextOffset = oldOffset + (plotWidth - midX) * (1 / newS - 1 / oldS);
    setBarSpacing(newS);
    setRightBarOffset(clampOffset(nextOffset, newS));
  }, [zoomSignal, plotWidth, clampOffset, stopMomentum]);

  const snapPointToCandle = (barIndex: number, price: number): ChartPoint => {
    if (magnetMode === 'off' || candles.length === 0) return { barIndex, price };
    const idx = Math.max(0, Math.min(candles.length - 1, Math.round(barIndex)));
    const c = candles[idx];
    const candidates = [c.open, c.high, c.low, c.close];
    const py = priceToY(price);
    let bestPrice = price;
    let bestDist = Infinity;
    for (const cand of candidates) {
      const dist = Math.abs(priceToY(cand) - py);
      if (dist < bestDist) {
        bestDist = dist;
        bestPrice = cand;
      }
    }
    if (magnetMode === 'strong' || bestDist <= 22) {
      return { barIndex: idx, price: bestPrice };
    }
    return { barIndex, price };
  };

  const hitTestDrawing = (x: number, y: number): DrawingObject | null => {
    if (hideMode === 'drawings' || hideMode === 'all') return null;
    const thresh = 18;
    for (let i = drawings.length - 1; i >= 0; i--) {
      const d = drawings[i];
      if (d.symbol !== symbol.id || d.visible === false || d.points.length === 0) continue;
      if (hideMode === 'positions' && (d.tool === 'long' || d.tool === 'short')) continue;

      const p0x = indexToX(d.points[0].barIndex);
      const p0y = priceToY(d.points[0].price);

      if (d.tool === 'hline') {
        if (Math.abs(p0y - y) < thresh) return d;
      } else if (d.tool === 'hray') {
        if (x >= (d.extendLeft ? 0 : p0x - 12) && Math.abs(p0y - y) < thresh) return d;
      } else if (d.tool === 'vline') {
        if (Math.abs(p0x - x) < thresh) return d;
      } else if (d.tool === 'crossline') {
        if (Math.abs(p0x - x) < thresh || Math.abs(p0y - y) < thresh) return d;
      } else if (d.tool === 'text' || d.tool === 'price-label' || d.tool === 'anchored-vwap') {
        if (Math.hypot(x - p0x, y - p0y) < 38) return d;
      } else if (d.tool === 'brush' || d.tool === 'highlighter' || d.tool === 'path') {
        for (let k = 0; k < d.points.length - 1; k++) {
          const ax = indexToX(d.points[k].barIndex);
          const ay = priceToY(d.points[k].price);
          const bx = indexToX(d.points[k + 1].barIndex);
          const by = priceToY(d.points[k + 1].price);
          if (distToSegment(x, y, ax, ay, bx, by) < thresh) return d;
        }
      } else if (d.points.length >= 2) {
        const p1x = indexToX(d.points[1].barIndex);
        const p1y = priceToY(d.points[1].price);
        if (d.tool === 'trendline' || d.tool === 'info-line' || d.tool === 'trend-angle' || d.tool === 'arrow') {
          if (distToSegment(x, y, p0x, p0y, p1x, p1y) < thresh) return d;
        } else if (d.tool === 'ray') {
          if (distToRay(x, y, p0x, p0y, p1x, p1y) < thresh) return d;
        } else if (d.tool === 'extended-line') {
          if (distToLine(x, y, p0x, p0y, p1x, p1y) < thresh) return d;
        } else if (d.tool === 'circle') {
          const r = Math.hypot(p1x - p0x, p1y - p0y);
          if (Math.hypot(x - p0x, y - p0y) <= r + 10) return d;
        } else if (d.tool === 'callout') {
          if (distToSegment(x, y, p0x, p0y, p1x, p1y) < thresh || Math.hypot(x - p1x, y - p1y) < 36) return d;
        } else if (d.tool === 'long' || d.tool === 'short') {
          const entry = d.points[0].price;
          const distP = Math.max(symbol.tickStep * 2, Math.abs(d.points[1].price - entry));
          const tpP = d.targetPrice ?? (d.tool === 'long' ? entry + distP * 1.5 : entry - distP * 1.5);
          const slP = d.stopPrice ?? (d.tool === 'long' ? entry - distP * 0.75 : entry + distP * 0.75);
          const leftX = indexToX(Math.min(d.points[0].barIndex, d.points[1].barIndex));
          const rightX = Math.max(leftX + 54, indexToX(Math.max(d.points[0].barIndex, d.points[1].barIndex)));
          const minY = Math.min(priceToY(tpP), priceToY(slP)) - 12;
          const maxY = Math.max(priceToY(tpP), priceToY(slP)) + 12;
          if (x >= leftX - 10 && x <= rightX + 10 && y >= minY && y <= maxY) return d;
        } else {
          const minX = Math.min(p0x, p1x) - 10;
          const maxX = Math.max(p0x, p1x) + 10;
          const minY = Math.min(p0y, p1y) - 10;
          const maxY = Math.max(p0y, p1y) + 10;
          if (d.tool === 'fib-timezone') {
            if (Math.abs(x - p0x) < thresh || Math.abs(x - p1x) < thresh) return d;
          } else if (d.tool === 'range') {
            if (x >= minX && x <= maxX) return d;
          } else if (x >= minX && x <= maxX && y >= minY && y <= maxY) {
            return d;
          }
        }
      }
    }
    return null;
  };

  const commitNewDrawing = (tool: Exclude<DrawingToolId, 'cursor' | 'eraser' | 'measure'>, pts: ChartPoint[]) => {
    const spec = TOOL_PLACEMENT_SPEC[tool];
    const id = `drw-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newObj: DrawingObject = {
      id,
      tool,
      symbol: symbol.id,
      points: pts,
      color: spec?.defaultColor ?? '#1848CC',
      lineWidth: spec?.defaultLineWidth ?? 1.5,
      lineStyle: 'solid',
      fillOpacity: spec?.defaultFillOpacity ?? 12,
      visible: true,
      locked: false,
      fibLevels: tool === 'fib' || tool === 'fib-extension' ? [...DEFAULT_FIB_LEVELS] : undefined,
      text: tool === 'text' ? 'Note' : tool === 'callout' ? 'Callout' : undefined,
    };
    onAddDrawing(newObj);
    onSelectDrawing(id);
    setPlacementPoints([]);
    setCursorPoint(null);
    setFreehandPoints([]);
    setIsDraggingAnchor(false);
    setCrosshair(null);
    onCrosshairChange(null);
    if (tool === 'text' || tool === 'callout') {
      onRequestTextEdit(id, newObj.text ?? '');
    }
    onToolComplete();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    stopMomentum();
    activePointersRef.current.add(e.pointerId);
    if (activePointersRef.current.size >= 2) {
      dragStateRef.current.mode = 'none';
      return;
    }

    const { x, y } = getLocalCoords(e);
    e.currentTarget.setPointerCapture(e.pointerId);

    // Bar Replay bar selection mode
    if (replayState.mode === 'selecting' && x < plotWidth) {
      const idx = Math.max(2, Math.min(symbol.candles.length - 1, Math.round(xToIndex(x))));
      setReplayHoverIdx(idx);
      onSelectReplayBar?.(idx);
      return;
    }

    // Price axis vertical drag to scale
    if (x >= plotWidth) {
      dragStateRef.current = {
        mode: 'scale',
        startX: x,
        startY: y,
        initialOffset: rightBarOffset,
        initialRange: { ...priceRange },
      };
      onSetAutoScale(false);
      return;
    }

    // Active Drawing Tool
    if (activeTool !== 'cursor') {
      if (activeTool === 'eraser') {
        if (!drawingsLocked && onRemoveDrawing) {
          const hit = hitTestDrawing(x, y);
          if (hit && !hit.locked) onRemoveDrawing(hit.id);
        }
        return;
      }

      if (drawingsLocked && activeTool !== 'measure') return;

      const spec = TOOL_PLACEMENT_SPEC[activeTool];
      const pt = snapPointToCandle(xToIndex(x), yToPrice(y));

      // Freehand tools (Brush, Highlighter)
      if (spec.isFreehand) {
        dragStateRef.current = {
          mode: 'freehand',
          startX: x,
          startY: y,
          initialOffset: rightBarOffset,
          initialRange: null,
        };
        setFreehandPoints([pt]);
        return;
      }

      // Single-point tools (hline, hray, vline, crossline, anchored-vwap, text, price-label)
      if (spec.anchors === 1 && activeTool !== 'measure') {
        commitNewDrawing(activeTool, [pt]);
        return;
      }

      // Multi-point Path tool
      if (spec.isMultiPoint) {
        const now = performance.now();
        const isDblTap =
          placementPoints.length >= 2 &&
          now - lastTapRef.current.t < 320 &&
          Math.hypot(x - lastTapRef.current.x, y - lastTapRef.current.y) < 26;
        lastTapRef.current = { t: now, x, y };
        if (isDblTap) {
          commitNewDrawing(activeTool as Exclude<DrawingToolId, 'cursor' | 'eraser' | 'measure'>, placementPoints);
        } else {
          setPlacementPoints((prev) => [...prev, pt]);
          setCursorPoint(pt);
        }
        return;
      }

      // 2-point or 3-point tools (tap-to-place OR press-drag release!)
      const nextPts = [...placementPoints, pt];
      if (nextPts.length >= spec.anchors) {
        if (activeTool === 'measure') {
          setPlacementPoints(nextPts);
          setCursorPoint(null);
          dragStateRef.current.mode = 'none';
          // Keep measurement visible briefly until next tap or tool complete
          window.setTimeout(() => {
            setPlacementPoints([]);
            onToolComplete();
          }, 900);
        } else {
          commitNewDrawing(activeTool, nextPts);
        }
        return;
      }

      // First (or second for 3-pt) anchor dropped — keep crosshair pinned at snapped point
      setPlacementPoints(nextPts);
      setCursorPoint(pt);
      setCrosshair({ x: indexToX(pt.barIndex), y: priceToY(pt.price) });
      const snapIdx = Math.round(pt.barIndex);
      if (snapIdx >= 0 && snapIdx < totalBars) onCrosshairChange(candles[snapIdx]);
      setIsDraggingAnchor(true);
      dragStateRef.current = {
        mode: 'draw-drag',
        startX: x,
        startY: y,
        initialOffset: rightBarOffset,
        initialRange: null,
        drawStart: pt,
        moved: false,
      };
      return;
    }

    // Cursor Mode: check anchor/edge handle drag on currently selected drawing first
    if (selectedDrawingId && !drawingsLocked) {
      const sel = drawings.find((d) => d.id === selectedDrawingId && d.symbol === symbol.id);
      if (sel && !sel.locked && sel.visible !== false && sel.points.length <= 8) {
        const startHandleDrag = (
          handleKind: NonNullable<typeof dragStateRef.current.handleKind>,
          handleIndex: number,
          hx: number,
          hy: number
        ) => {
          dragStateRef.current = {
            mode: 'handle',
            startX: x,
            startY: y,
            initialOffset: rightBarOffset,
            initialRange: null,
            drawingId: sel.id,
            handleIndex,
            handleKind,
            initialPoints: sel.points.map((p) => ({ ...p })),
            initialTargetPrice: sel.targetPrice,
            initialStopPrice: sel.stopPrice,
            beforeSnapshot: drawings.map((d) => ({ ...d, points: d.points.map((p) => ({ ...p })) })),
            moved: false,
          };
          setIsDraggingAnchor(true);
          setCrosshair({ x: hx, y: hy });
          const hIdx = Math.round(xToIndex(hx));
          if (hIdx >= 0 && hIdx < totalBars) onCrosshairChange(candles[hIdx]);
        };

        if (sel.tool === 'rectangle' && sel.points.length >= 2) {
          const x0 = indexToX(sel.points[0].barIndex);
          const x1 = indexToX(sel.points[1].barIndex);
          const y0 = priceToY(sel.points[0].price);
          const y1 = priceToY(sel.points[1].price);
          const rx = Math.min(x0, x1);
          const rx2 = Math.max(x0, x1);
          const ry = Math.min(y0, y1);
          const ry2 = Math.max(y0, y1);
          const rectHandles: Array<[NonNullable<typeof dragStateRef.current.handleKind>, number, number]> = [
            ['rect-tl', rx, ry],
            ['rect-tr', rx2, ry],
            ['rect-bl', rx, ry2],
            ['rect-br', rx2, ry2],
            ['rect-t', (rx + rx2) / 2, ry],
            ['rect-b', (rx + rx2) / 2, ry2],
            ['rect-l', rx, (ry + ry2) / 2],
            ['rect-r', rx2, (ry + ry2) / 2],
          ];
          for (const [kind, hx, hy] of rectHandles) {
            if (Math.hypot(x - hx, y - hy) <= 22) {
              startHandleDrag(kind, 0, hx, hy);
              return;
            }
          }
        } else if ((sel.tool === 'long' || sel.tool === 'short') && sel.points.length >= 2) {
          const entry = sel.points[0].price;
          const distP = Math.max(symbol.tickStep * 2, Math.abs(sel.points[1].price - entry));
          const tpP = sel.targetPrice ?? (sel.tool === 'long' ? entry + distP * 1.5 : entry - distP * 1.5);
          const slP = sel.stopPrice ?? (sel.tool === 'long' ? entry - distP * 0.75 : entry + distP * 0.75);
          const leftBar = Math.min(sel.points[0].barIndex, sel.points[1].barIndex);
          const rightBar = Math.max(sel.points[0].barIndex, sel.points[1].barIndex, leftBar + 6);
          const lx = indexToX(leftBar);
          const rx = indexToX(rightBar);
          const ey = priceToY(entry);
          const tpy = priceToY(tpP);
          const sly = priceToY(slP);
          const posHandles: Array<[NonNullable<typeof dragStateRef.current.handleKind>, number, number]> = [
            ['pos-tp', lx, tpy],
            ['pos-sl', lx, sly],
            ['pos-r', rx, ey],
            ['pos-l', lx, ey],
          ];
          for (const [kind, hx, hy] of posHandles) {
            if (Math.hypot(x - hx, y - hy) <= 22) {
              startHandleDrag(kind, 0, hx, hy);
              return;
            }
          }
        } else if (sel.tool === 'range' && sel.points.length >= 2) {
          const iStart = Math.max(0, Math.floor(Math.min(sel.points[0].barIndex, sel.points[1].barIndex)));
          const iEnd = Math.min(totalBars - 1, Math.ceil(Math.max(sel.points[0].barIndex, sel.points[1].barIndex)));
          let hi = -Infinity;
          let lo = Infinity;
          for (let bi = iStart; bi <= iEnd; bi++) {
            if (candles[bi].high > hi) hi = candles[bi].high;
            if (candles[bi].low < lo) lo = candles[bi].low;
          }
          const midX = (indexToX(sel.points[0].barIndex) + indexToX(sel.points[1].barIndex)) / 2;
          if (Number.isFinite(hi) && hi > lo) {
            if (Math.hypot(x - midX, y - priceToY(hi)) <= 22) {
              startHandleDrag('range-top', 0, midX, priceToY(hi));
              return;
            }
            if (Math.hypot(x - midX, y - priceToY(lo)) <= 22) {
              startHandleDrag('range-bot', 1, midX, priceToY(lo));
              return;
            }
          }
        }

        for (let hi = 0; hi < sel.points.length; hi++) {
          const hx = indexToX(sel.points[hi].barIndex);
          const hy = priceToY(sel.points[hi].price);
          if (Math.hypot(x - hx, y - hy) <= 22) {
            startHandleDrag('point', hi, hx, hy);
            return;
          }
        }
      }
    }

    // Cursor Mode: check drawing body tap / drag
    const hit = hitTestDrawing(x, y);
    if (hit) {
      const now = performance.now();
      const isDbl =
        now - lastTapRef.current.t < 330 && lastTapRef.current.drawingId === hit.id;
      lastTapRef.current = { t: now, x, y, drawingId: hit.id };
      onSelectDrawing(hit.id);

      if (isDbl && (hit.tool === 'text' || hit.tool === 'callout' || hit.tool === 'price-label')) {
        onRequestTextEdit(hit.id, hit.text ?? '');
        return;
      }

      if (!hit.locked && !drawingsLocked) {
        dragStateRef.current = {
          mode: 'body',
          startX: x,
          startY: y,
          initialOffset: rightBarOffset,
          initialRange: null,
          drawingId: hit.id,
          initialPoints: hit.points.map((p) => ({ ...p })),
          initialTargetPrice: hit.targetPrice,
          initialStopPrice: hit.stopPrice,
          beforeSnapshot: drawings.map((d) => ({ ...d, points: d.points.map((p) => ({ ...p })) })),
          moved: false,
        };
      }
      return;
    }

    // Empty chart / candle tap: check for double-tap to open Chart Settings!
    if (selectedDrawingId) {
      onSelectDrawing(null);
    }

    if (activeTool === 'cursor' && x < plotWidth) {
      const now = performance.now();
      const isDoubleTapChart =
        !lastTapRef.current.drawingId &&
        now - lastTapRef.current.t < 330 &&
        Math.hypot(x - lastTapRef.current.x, y - lastTapRef.current.y) < 32;
      lastTapRef.current = { t: now, x, y, drawingId: undefined };
      if (isDoubleTapChart && onOpenChartSettings) {
        dragStateRef.current.mode = 'none';
        onOpenChartSettings();
        return;
      }
    }

    velSamplesRef.current = [{ t: performance.now(), offset: rightBarOffset }];
    dragStateRef.current = {
      mode: 'pan',
      startX: x,
      startY: y,
      initialOffset: rightBarOffset,
      initialRange: manualPriceRange && !autoScale ? { ...manualPriceRange } : null,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (pinchRef.current || activePointersRef.current.size >= 2) return;
    const { x, y } = getLocalCoords(e);
    const ds = dragStateRef.current;

    if (replayState.mode === 'selecting' && x < plotWidth) {
      const idx = Math.max(2, Math.min(symbol.candles.length - 1, Math.round(xToIndex(x))));
      setReplayHoverIdx(idx);
      return;
    }

    if (ds.mode === 'pan') {
      const dx = x - ds.startX;
      const dBars = dx / barSpacing;
      const next = clampOffset(ds.initialOffset - dBars, barSpacing);
      setRightBarOffset(next);
      const now = performance.now();
      const samples = velSamplesRef.current;
      samples.push({ t: now, offset: next });
      while (samples.length > 6 || (samples.length > 2 && now - samples[0].t > 120)) {
        samples.shift();
      }
      if (ds.initialRange && !autoScale) {
        const dy = y - ds.startY;
        const pricePerPx = (ds.initialRange.max - ds.initialRange.min) / Math.max(1, plotHeight);
        const shift = dy * pricePerPx;
        setManualPriceRange({
          min: ds.initialRange.min + shift,
          max: ds.initialRange.max + shift,
        });
      }
      return;
    }

    if (ds.mode === 'scale' && ds.initialRange) {
      const dy = y - ds.startY;
      const factor = Math.pow(1.006, dy);
      const center = (ds.initialRange.max + ds.initialRange.min) / 2;
      const halfSpan = ((ds.initialRange.max - ds.initialRange.min) / 2) * factor;
      setManualPriceRange({
        min: center - Math.max(halfSpan, symbol.tickStep * 2),
        max: center + Math.max(halfSpan, symbol.tickStep * 2),
      });
      return;
    }

    if (ds.mode === 'freehand') {
      const pt = { barIndex: xToIndex(x), price: yToPrice(y) };
      setCrosshair({ x, y });
      setFreehandPoints((prev) => {
        const last = prev[prev.length - 1];
        if (last && Math.hypot(indexToX(last.barIndex) - x, priceToY(last.price) - y) < 3) {
          return prev;
        }
        return [...prev, pt];
      });
      return;
    }

    if (ds.mode === 'draw-drag') {
      if (Math.hypot(x - ds.startX, y - ds.startY) > 6) ds.moved = true;
      const snapped = snapPointToCandle(xToIndex(x), yToPrice(y));
      setCursorPoint(snapped);
      setCrosshair({ x: indexToX(snapped.barIndex), y: priceToY(snapped.price) });
      const snapIdx = Math.round(snapped.barIndex);
      if (snapIdx >= 0 && snapIdx < totalBars) onCrosshairChange(candles[snapIdx]);
      return;
    }

    if (ds.mode === 'handle' && ds.drawingId && ds.initialPoints !== undefined && ds.handleIndex !== undefined) {
      ds.moved = true;
      const snapped = snapPointToCandle(xToIndex(x), yToPrice(y));
      const kind = ds.handleKind ?? 'point';

      if (kind.startsWith('rect-') && ds.initialPoints.length >= 2) {
        const minB = Math.min(ds.initialPoints[0].barIndex, ds.initialPoints[1].barIndex);
        const maxB = Math.max(ds.initialPoints[0].barIndex, ds.initialPoints[1].barIndex);
        const minP = Math.min(ds.initialPoints[0].price, ds.initialPoints[1].price);
        const maxP = Math.max(ds.initialPoints[0].price, ds.initialPoints[1].price);
        let nMinB = minB;
        let nMaxB = maxB;
        let nMinP = minP;
        let nMaxP = maxP;
        if (kind === 'rect-t' || kind === 'rect-tl' || kind === 'rect-tr') nMaxP = snapped.price;
        if (kind === 'rect-b' || kind === 'rect-bl' || kind === 'rect-br') nMinP = snapped.price;
        if (kind === 'rect-l' || kind === 'rect-tl' || kind === 'rect-bl') nMinB = snapped.barIndex;
        if (kind === 'rect-r' || kind === 'rect-tr' || kind === 'rect-br') nMaxB = snapped.barIndex;
        onUpdateDrawing(
          ds.drawingId,
          {
            points: [
              { barIndex: nMinB, price: nMaxP },
              { barIndex: nMaxB, price: nMinP },
            ],
          },
          false
        );
      } else if (kind === 'pos-tp') {
        onUpdateDrawing(ds.drawingId, { targetPrice: snapped.price }, false);
      } else if (kind === 'pos-sl') {
        onUpdateDrawing(ds.drawingId, { stopPrice: snapped.price }, false);
      } else if (kind === 'pos-r' && ds.initialPoints.length >= 2) {
        const minBar = Math.min(ds.initialPoints[0].barIndex, ds.initialPoints[1].barIndex);
        const nextPts = [
          { ...ds.initialPoints[0], barIndex: minBar },
          { ...ds.initialPoints[1], barIndex: Math.max(minBar + 2, snapped.barIndex) },
        ];
        onUpdateDrawing(ds.drawingId, { points: nextPts }, false);
      } else if (kind === 'pos-l' && ds.initialPoints.length >= 2) {
        const maxBar = Math.max(ds.initialPoints[0].barIndex, ds.initialPoints[1].barIndex);
        const nextPts = [
          { barIndex: Math.min(maxBar - 2, snapped.barIndex), price: snapped.price },
          { ...ds.initialPoints[1], barIndex: maxBar },
        ];
        onUpdateDrawing(ds.drawingId, { points: nextPts }, false);
      } else if (kind === 'range-top' || kind === 'range-bot') {
        // Horizontal range adjustment via dragging top/bottom handles
        const nextPts = ds.initialPoints.map((p, idx) =>
          idx === ds.handleIndex ? { ...p, barIndex: snapped.barIndex } : p
        );
        onUpdateDrawing(ds.drawingId, { points: nextPts }, false);
      } else {
        const nextPts = ds.initialPoints.map((p, idx) => (idx === ds.handleIndex ? snapped : p));
        onUpdateDrawing(ds.drawingId, { points: nextPts }, false);
      }
      setCrosshair({ x: indexToX(snapped.barIndex), y: priceToY(snapped.price) });
      const snapIdx = Math.round(snapped.barIndex);
      if (snapIdx >= 0 && snapIdx < totalBars) onCrosshairChange(candles[snapIdx]);
      return;
    }

    if (ds.mode === 'body' && ds.drawingId && ds.initialPoints) {
      const dx = x - ds.startX;
      const dy = y - ds.startY;
      if (Math.hypot(dx, dy) > 4) ds.moved = true;
      if (!ds.moved) return;
      const dBar = dx / barSpacing;
      const pStart = yToPrice(ds.startY);
      const pCur = yToPrice(y);
      const dPrice = pCur - pStart;
      const nextPts = ds.initialPoints.map((p) => ({
        barIndex: p.barIndex + dBar,
        price: p.price + dPrice,
      }));
      const patch: Partial<DrawingObject> = { points: nextPts };
      if (ds.initialTargetPrice !== undefined) patch.targetPrice = ds.initialTargetPrice + dPrice;
      if (ds.initialStopPrice !== undefined) patch.stopPrice = ds.initialStopPrice + dPrice;
      onUpdateDrawing(ds.drawingId, patch, false);
      return;
    }

    // Live elastic preview & crosshair while aiming or tap-placing 2nd/3rd anchor
    if (activeTool !== 'cursor' && activeTool !== 'eraser' && x < plotWidth) {
      const snapped = snapPointToCandle(xToIndex(x), yToPrice(y));
      if (placementPoints.length > 0) setCursorPoint(snapped);
      setCrosshair({ x: indexToX(snapped.barIndex), y: priceToY(snapped.price) });
      const snapIdx = Math.round(snapped.barIndex);
      if (snapIdx >= 0 && snapIdx < totalBars) onCrosshairChange(candles[snapIdx]);
      return;
    }

    // Desktop hover crosshair
    if (e.pointerType === 'mouse' && x < plotWidth) {
      setCrosshair({ x, y });
      const idx = Math.round(xToIndex(x));
      if (idx >= 0 && idx < totalBars) {
        onCrosshairChange(candles[idx]);
      } else {
        onCrosshairChange(null);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    activePointersRef.current.delete(e.pointerId);
    const ds = dragStateRef.current;
    setIsDraggingAnchor(false);
    if (ds.mode === 'handle' || ds.mode === 'freehand') {
      if (e.pointerType !== 'mouse') {
        setCrosshair(null);
        onCrosshairChange(null);
      }
    }

    if (ds.mode === 'pan') {
      const samples = velSamplesRef.current;
      const now = performance.now();
      if (samples.length >= 2 && now - samples[samples.length - 1].t < 80) {
        const first = samples[0];
        const last = samples[samples.length - 1];
        const dt = last.t - first.t;
        if (dt > 8) {
          let v = (last.offset - first.offset) / dt;
          v = Math.max(-0.18, Math.min(0.18, v));
          if (Math.abs(v) > 0.002) {
            let prevTime = now;
            let currentOffset = last.offset;
            const stepMomentum = (frameNow: number) => {
              const fdt = Math.min(48, Math.max(1, frameNow - prevTime));
              prevTime = frameNow;
              const spacing = latestSpacingRef.current;
              const nextOffset = clampOffset(currentOffset + v * fdt, spacing);
              const hitEdge = Math.abs(nextOffset - (currentOffset + v * fdt)) > 0.001;
              currentOffset = nextOffset;
              setRightBarOffset(currentOffset);
              v *= Math.exp(-fdt / 190);
              if (!hitEdge && Math.abs(v) > 0.0005) {
                momentumRafRef.current = window.requestAnimationFrame(stepMomentum);
              } else {
                momentumRafRef.current = null;
              }
            };
            momentumRafRef.current = window.requestAnimationFrame(stepMomentum);
          }
        }
      }
      velSamplesRef.current = [];
    }

    if (ds.mode === 'freehand' && activeTool !== 'cursor' && activeTool !== 'eraser') {
      if (freehandPoints.length >= 2 && activeTool !== 'measure') {
        commitNewDrawing(activeTool, freehandPoints);
      } else {
        setFreehandPoints([]);
      }
    }

    // Support press-drag-release placement for 2-anchor tools while keeping tap-to-place active!
    if (ds.mode === 'draw-drag' && ds.moved && activeTool !== 'cursor' && activeTool !== 'eraser') {
      const spec = TOOL_PLACEMENT_SPEC[activeTool];
      const { x, y } = getLocalCoords(e);
      const endPt = snapPointToCandle(xToIndex(x), yToPrice(y));
      if (spec.anchors === 2 && placementPoints.length === 1) {
        if (activeTool === 'measure') {
          setPlacementPoints([placementPoints[0], endPt]);
          setCursorPoint(null);
          window.setTimeout(() => {
            setPlacementPoints([]);
            onToolComplete();
          }, 900);
        } else {
          commitNewDrawing(activeTool, [placementPoints[0], endPt]);
        }
      } else if (spec.anchors === 3 && placementPoints.length === 1) {
        setPlacementPoints([placementPoints[0], endPt]);
        setCursorPoint(endPt);
      }
    }

    if ((ds.mode === 'handle' || ds.mode === 'body') && ds.moved && ds.beforeSnapshot) {
      onCommitDrawingDrag(ds.beforeSnapshot);
    }

    dragStateRef.current.mode = 'none';
  };

  const handlePointerLeave = () => {
    if (dragStateRef.current.mode === 'none') {
      setCrosshair(null);
      setReplayHoverIdx(null);
      onCrosshairChange(null);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 2) {
      stopMomentum();
      dragStateRef.current.mode = 'none';
      const rect = canvasRef.current!.getBoundingClientRect();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left;
      pinchRef.current = {
        dist: Math.max(10, Math.hypot(dx, dy)),
        spacing: latestSpacingRef.current,
        midX: Math.min(plotWidth, Math.max(0, midX)),
        offset: latestOffsetRef.current,
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const ratio = Math.hypot(dx, dy) / pinchRef.current.dist;
      const oldS = pinchRef.current.spacing;
      const newS = Math.max(3, Math.min(28, oldS * ratio));
      const nextOffset =
        pinchRef.current.offset +
        (plotWidth - pinchRef.current.midX) * (1 / newS - 1 / oldS);
      setBarSpacing(newS);
      setRightBarOffset(clampOffset(nextOffset, newS));
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length < 2) pinchRef.current = null;
    if (e.touches.length === 0) activePointersRef.current.clear();
  };

  const handleScrollLatest = () => {
    stopMomentum();
    setRightBarOffset(1.8);
    setBarSpacing(getDefaultBarSpacing(size.width));
    setManualPriceRange(null);
    onSetAutoScale(true);
  };

  // Compact active-tool hint pill copy
  const activeSpec =
    activeTool !== 'cursor' && activeTool !== 'eraser' ? TOOL_PLACEMENT_SPEC[activeTool] : null;
  const placementHint = (() => {
    if (activeTool === 'eraser') return 'Tap a drawing to erase';
    if (!activeSpec) return null;
    if (activeSpec.isFreehand) return `${activeSpec.label} · Draw on chart`;
    if (activeSpec.isMultiPoint) {
      return placementPoints.length === 0
        ? `${activeSpec.label} · Tap points`
        : `${activeSpec.label} · ${placementPoints.length} pts`;
    }
    if (activeSpec.anchors === 1) return `${activeSpec.label} · Tap chart to place`;
    return `${activeSpec.label} · Tap point ${placementPoints.length + 1} of ${activeSpec.anchors}`;
  })();

  const customBgStyle: React.CSSProperties | undefined =
    chartSettings.backgroundType === 'Solid'
      ? { background: chartSettings.backgroundColorTop }
      : chartSettings.backgroundColorTop !== '#FFFFFF' ||
        chartSettings.backgroundColorBottom !== '#DBDBDB'
      ? {
          background: `linear-gradient(180deg, ${chartSettings.backgroundColorTop} 0%, ${chartSettings.backgroundColorBottom} 100%)`,
        }
      : undefined;

  return (
    <div
      ref={containerRef}
      style={customBgStyle}
      className={`relative flex-1 w-full overflow-hidden touch-none ${
        customBgStyle
          ? ''
          : useGradientBg
          ? 'chart-gradient-bg'
          : 'chart-gradient-bg-flat'
      }`}
    >
      <canvas
        ref={canvasRef}
        className={`block h-full w-full ${
          activeTool !== 'cursor' || replayState.mode === 'selecting'
            ? 'cursor-crosshair'
            : 'cursor-grab active:cursor-grabbing'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      />

      {/* Minimal placement status bar only when a drawing tool is active */}
      {placementHint && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="pointer-events-auto absolute top-[54px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-[9px] border border-[#DDE1E8] bg-white/95 px-3 py-1.5 shadow-[0_4px_14px_rgba(19,23,34,0.12)] whitespace-nowrap"
        >
          <span className="h-[6px] w-[6px] rounded-full bg-[#1848CC]" />
          <span className="text-[11.5px] font-medium text-[#131722]">{placementHint}</span>
          {activeSpec?.isMultiPoint && placementPoints.length >= 2 && (
            <button
              type="button"
              onClick={() =>
                commitNewDrawing(
                  activeTool as Exclude<DrawingToolId, 'cursor' | 'eraser' | 'measure'>,
                  placementPoints
                )
              }
              className="rounded-[6px] bg-[#1848CC] px-2 py-0.5 text-[11px] font-semibold text-white cursor-pointer"
            >
              Done
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setPlacementPoints([]);
              setCursorPoint(null);
              setFreehandPoints([]);
              onCancelTool();
            }}
            className="rounded-[6px] bg-[#F3F4F6] px-2 py-0.5 text-[11px] font-medium text-[#5D626E] hover:bg-[#EAECEF] cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Right jump-to-latest chevron button */}
      {chartSettings.navigationButtons !== 'Hidden' && (
        <button
          type="button"
          onClick={handleScrollLatest}
          title="Jump to latest bar"
          aria-label="Jump to latest bar"
          style={{ right: PRICE_AXIS_WIDTH + 16, bottom: 74 }}
          className="absolute z-10 flex h-[28px] w-[28px] items-center justify-center rounded-[5px] bg-white text-[#131722] shadow-[0_1px_5px_rgba(19,23,34,0.14)] active:scale-95 transition-transform cursor-pointer"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
            <path d="M7 6L13 12L7 18" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M13 6L19 12L13 18" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}

      {/* Bottom-left TradingView watermark logo & date tick */}
      <div className="pointer-events-none absolute left-[10px] bottom-[48px] z-10">
        <TradingViewLogoMark className="h-[19px] w-[34px]" />
      </div>
      <div className="pointer-events-none absolute left-[14px] bottom-[10px] z-10 text-[11.5px] font-semibold text-[#131722] tabular-nums leading-none">
        {symbol.dateTickLabel}
      </div>

      {/* Bottom-right Auto ("A") and Log ("L") scale toggles */}
      {chartSettings.scaleModesAL !== 'Always invisible' && (
        <div style={{ right: 9, bottom: 48 }} className="absolute z-10 flex items-center gap-[5px]">
          <button
            type="button"
            onClick={onToggleAutoScale}
            title="Auto scale"
            aria-pressed={autoScale}
            className={`flex h-[22px] w-[22px] items-center justify-center rounded-[4px] text-[11.5px] font-medium transition-colors cursor-pointer ${
              autoScale ? 'bg-[#222222] text-white' : 'bg-[#DBDBDB] text-[#222222]'
            }`}
          >
            A
          </button>
          <button
            type="button"
            onClick={onToggleLogScale}
            title="Logarithmic scale"
            aria-pressed={logScale}
            className={`flex h-[22px] w-[22px] items-center justify-center rounded-[4px] text-[11.5px] font-medium border border-white/60 transition-colors cursor-pointer ${
              logScale ? 'bg-[#222222] text-white' : 'bg-[#DCDCDC] text-[#222222]'
            }`}
          >
            L
          </button>
        </div>
      )}
    </div>
  );
};
