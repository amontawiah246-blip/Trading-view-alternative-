import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Candle,
  ChartPoint,
  DrawingHideMode,
  DrawingMagnetMode,
  DrawingObject,
  DrawingToolId,
  IndicatorItem,
  IndicatorLineStyle,
  IndicatorSource,
  SymbolConfig,
  TimeframeId,
} from '../types/chart';
import { formatCountdown, formatPrice } from '../data/marketData';
import { TradingViewLogoMark } from './TradingIcons';

interface CandlestickChartProps {
  symbol: SymbolConfig;
  activeTimeframe: TimeframeId;
  indicators: IndicatorItem[];
  activeTool: DrawingToolId;
  drawings: DrawingObject[];
  onAddDrawing: (drawing: DrawingObject) => void;
  onRemoveDrawing?: (id: string) => void;
  onToolComplete: () => void;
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
}

const PRICE_AXIS_WIDTH = 66;
const BULL_COLOR = '#1848CC';
const BEAR_COLOR = '#0F0F0F';
const WICK_COLOR = '#131722';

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
  if (clean.length !== 6) return `rgba(24, 72, 204, ${Math.max(0, Math.min(1, alphaPercent / 100))})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alphaPercent / 100))})`;
}

function dashForStyle(style: IndicatorLineStyle): number[] {
  if (style === 'dashed') return [5, 4];
  if (style === 'dotted') return [1.5, 2.5];
  return [];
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

function computeUTBot(candles: Candle[], keyVal = 3, atrPeriod = 10, srcValues?: number[]): { stop: number[]; trend: number[] } {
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

export const CandlestickChart: React.FC<CandlestickChartProps> = ({
  symbol,
  activeTimeframe,
  indicators,
  activeTool,
  drawings,
  onAddDrawing,
  onRemoveDrawing,
  onToolComplete,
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
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [size, setSize] = useState({ width: 390, height: 600 });

  // View state: barSpacing in px per candle, rightOffset = pixels of blank space between last candle and price axis
  // On mobile (~390px wide, plot ~328px), 56 candles fit at ~5.6px spacing with ~12px right padding to match the screenshot!
  const getDefaultBarSpacing = useCallback((w: number) => {
    const plotW = Math.max(200, w - PRICE_AXIS_WIDTH);
    if (w <= 520) return (plotW - 10) / 56;
    return Math.min(11.5, Math.max(6.2, plotW / 92));
  }, []);

  const [barSpacing, setBarSpacing] = useState<number>(() => getDefaultBarSpacing(390));
  const [rightBarOffset, setRightBarOffset] = useState<number>(1.8); // small gap between final bar and price axis
  const [manualPriceRange, setManualPriceRange] = useState<{ min: number; max: number } | null>(null);
  const [crosshair, setCrosshair] = useState<{ x: number; y: number } | null>(null);
  const [draftDrawing, setDraftDrawing] = useState<{ start: ChartPoint; current: ChartPoint } | null>(
    null
  );

  const dragStateRef = useRef<{
    mode: 'none' | 'pan' | 'scale' | 'draw';
    startX: number;
    startY: number;
    initialOffset: number;
    initialRange: { min: number; max: number } | null;
    drawStart?: ChartPoint;
  }>({
    mode: 'none',
    startX: 0,
    startY: 0,
    initialOffset: 1.8,
    initialRange: null,
  });

  const activePointersRef = useRef<Set<number>>(new Set());
  const pinchRef = useRef<{ dist: number; spacing: number; midX: number; offset: number } | null>(
    null
  );
  const velSamplesRef = useRef<Array<{ t: number; offset: number }>>([]);
  const momentumRafRef = useRef<number | null>(null);
  const latestOffsetRef = useRef<number>(1.8);
  const latestSpacingRef = useRef<number>(barSpacing);
  const initializedWidthRef = useRef(false);
  const canvasSizeRef = useRef<{ w: number; h: number; dpr: number }>({ w: 0, h: 0, dpr: 0 });

  latestOffsetRef.current = rightBarOffset;
  latestSpacingRef.current = barSpacing;

  const stopMomentum = useCallback(() => {
    if (momentumRafRef.current !== null) {
      window.cancelAnimationFrame(momentumRafRef.current);
      momentumRafRef.current = null;
    }
  }, []);

  useEffect(() => stopMomentum, [stopMomentum]);

  // Reset view when symbol or resetSignal changes
  useEffect(() => {
    stopMomentum();
    setBarSpacing(getDefaultBarSpacing(size.width));
    setRightBarOffset(1.8);
    setManualPriceRange(null);
    setDraftDrawing(null);
    setCrosshair(null);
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

  // Clear manual range when auto scale is re-enabled
  useEffect(() => {
    if (autoScale) setManualPriceRange(null);
  }, [autoScale]);

  const candles = symbol.candles;
  const totalBars = candles.length;
  const plotWidth = Math.max(100, size.width - PRICE_AXIS_WIDTH);
  const chartTopPad = 14;
  const chartBottomPad = 56; // leave clean breathing room above floating toolbar like screenshot
  const plotHeight = Math.max(120, size.height - chartTopPad - chartBottomPad);

  // Coordinate helpers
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
      // Keep reference price tag inside frame on default zoom
      if (Math.abs(rightBarOffset - 1.8) < 2) {
        min = Math.min(min, symbol.price);
        max = Math.max(max, symbol.price);
      }
      const padTop = (max - min) * 0.08;
      const padBot = (max - min) * 0.14;
      autoMin = min - padBot;
      autoMax = max + padTop;
    }

    // Blend smoothly from exact BTCUSD screenshot framing to auto range so panning never jumps vertically
    if (symbol.id === 'BTCUSD' && size.width <= 520) {
      const dist = Math.abs(rightBarOffset - 1.8);
      if (dist <= 0.01) {
        return { min: symbol.yMinDefault, max: symbol.yMaxDefault };
      }
      if (dist < 6) {
        const u = dist / 6;
        const t = u * u * (3 - 2 * u); // smoothstep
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
    rightBarOffset,
    size.width,
    xToIndex,
    plotWidth,
    totalBars,
    candles,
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

    // Clear (gradient is rendered by CSS background behind canvas for silky smoothness)
    ctx.clearRect(0, 0, size.width, size.height);

    // Collect indicator price labels to render on axis after ticks
    const indicatorPriceLabels: Array<{ price: number; color: string }> = [];

    // Filter indicators visible on current timeframe AND enabled with showPlot
    const hideIndicators = hideMode === 'indicators' || hideMode === 'all';
    const activeVisibleIndicators = hideIndicators
      ? []
      : indicators.filter(
          (ind) => ind.visible && ind.style.showPlot && ind.timeframeVisibility[activeTimeframe]
        );

    // Clip candle & overlay area to left of price axis
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, plotWidth, size.height);
    ctx.clip();

    // 1. Background area/ribbon/band indicators (render BEHIND candles)
    const firstVisible = Math.max(0, Math.floor(xToIndex(-barSpacing)));
    const lastVisible = Math.min(totalBars - 1, Math.ceil(xToIndex(plotWidth + barSpacing)));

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
        // Shaded channel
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

        // Upper/lower/mid lines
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

    // 2. Candlesticks (crisp pixel-snapped edges matching TradingView)
    const bodyWidth = Math.max(2, Math.floor(barSpacing * 0.72));
    const halfBody = bodyWidth / 2;

    for (let i = firstVisible; i <= lastVisible; i++) {
      const c = candles[i];
      const cx = Math.round(indexToX(i)) + 0.5;
      const isBull = c.close >= c.open;

      const yHigh = Math.round(priceToY(c.high));
      const yLow = Math.round(priceToY(c.low));
      const yOpen = Math.round(priceToY(c.open));
      const yClose = Math.round(priceToY(c.close));

      // Wick (thin 1px sharp dark charcoal like screenshot)
      ctx.strokeStyle = WICK_COLOR;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, yHigh);
      ctx.lineTo(cx, yLow);
      ctx.stroke();

      // Body
      const top = Math.min(yOpen, yClose);
      const height = Math.max(1.5, Math.abs(yClose - yOpen));
      ctx.fillStyle = isBull ? BULL_COLOR : BEAR_COLOR;
      ctx.fillRect(Math.round(cx - halfBody), top, bodyWidth, height);
    }

    // 3. Foreground line & trailing-stop indicators (render IN FRONT of candles)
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
      } else if (ind.kind === 'ayn-shark' || ind.kind === 'ema' || ind.kind === 'sma' || ind.kind === 'vwap') {
        let vals: number[];
        if (ind.kind === 'vwap') {
          vals = computeVWAP(candles, ind.inputs.source ?? 'hlc3');
        } else {
          const src = getSourceValues(candles, ind.inputs.source ?? 'close');
          const len = ind.inputs.length ?? (ind.kind === 'sma' ? 50 : ind.kind === 'ema' ? 20 : 10);
          const useSma = ind.kind === 'sma' || (ind.kind === 'ayn-shark' && ind.inputs.smoothing === 'SMA');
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

    // 6. Dotted horizontal blue price line at symbol.price (45,448.15)
    const refY = Math.round(priceToY(symbol.price)) + 0.5;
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

    // 7. User Drawing Objects
    const renderDrawing = (
      tool: Exclude<DrawingToolId, 'cursor' | 'eraser'>,
      pts: ChartPoint[],
      color: string,
      isDraft = false
    ) => {
      if (pts.length === 0) return;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1.5;
      if (isDraft) ctx.setLineDash([4, 3]);

      const p0x = indexToX(pts[0].barIndex);
      const p0y = priceToY(pts[0].price);

      if (tool === 'hline') {
        ctx.beginPath();
        ctx.moveTo(0, p0y);
        ctx.lineTo(plotWidth, p0y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(p0x, p0y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.stroke();
      } else if (tool === 'hray') {
        ctx.beginPath();
        ctx.moveTo(p0x, p0y);
        ctx.lineTo(plotWidth, p0y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(p0x, p0y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.stroke();
      } else if (pts.length >= 2) {
        const p1x = indexToX(pts[1].barIndex);
        const p1y = priceToY(pts[1].price);

        if (tool === 'trendline') {
          ctx.beginPath();
          ctx.moveTo(p0x, p0y);
          ctx.lineTo(p1x, p1y);
          ctx.stroke();
          ctx.setLineDash([]);
          [
            [p0x, p0y],
            [p1x, p1y],
          ].forEach(([ax, ay]) => {
            ctx.beginPath();
            ctx.arc(ax, ay, 3.5, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFFFF';
            ctx.fill();
            ctx.stroke();
          });
        } else if (tool === 'rectangle') {
          const rx = Math.min(p0x, p1x);
          const ry = Math.min(p0y, p1y);
          const rw = Math.abs(p1x - p0x);
          const rh = Math.abs(p1y - p0y);
          ctx.fillStyle = 'rgba(24, 72, 204, 0.12)';
          ctx.fillRect(rx, ry, rw, rh);
          ctx.strokeRect(rx, ry, rw, rh);
          ctx.setLineDash([]);
          [
            [rx, ry],
            [rx + rw, ry],
            [rx, ry + rh],
            [rx + rw, ry + rh],
          ].forEach(([ax, ay]) => {
            ctx.beginPath();
            ctx.arc(ax, ay, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFFFF';
            ctx.fill();
            ctx.stroke();
          });
        } else if (tool === 'range') {
          // Fixed Range Volume Profile histogram across selected bars
          const iStart = Math.max(0, Math.floor(Math.min(pts[0].barIndex, pts[1].barIndex)));
          const iEnd = Math.min(totalBars - 1, Math.ceil(Math.max(pts[0].barIndex, pts[1].barIndex)));
          const leftX = Math.min(p0x, p1x);
          const rightX = Math.max(p0x, p1x);
          const rangeW = Math.max(24, rightX - leftX);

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

          const bins = 18;
          const stepP = (hi - lo) / bins;
          const vols = new Array(bins).fill(0);
          for (let bi = iStart; bi <= iEnd; bi++) {
            const c = candles[bi];
            const bIdx = Math.min(bins - 1, Math.max(0, Math.floor((c.close - lo) / stepP)));
            vols[bIdx] += c.volume;
          }
          const maxVol = Math.max(...vols, 1);
          const pocIdx = vols.indexOf(maxVol);

          // Boundary vertical lines
          ctx.strokeStyle = 'rgba(24, 72, 204, 0.55)';
          ctx.lineWidth = 1;
          const topY = priceToY(hi);
          const botY = priceToY(lo);
          ctx.beginPath();
          ctx.moveTo(leftX, topY);
          ctx.lineTo(leftX, botY);
          ctx.moveTo(rightX, topY);
          ctx.lineTo(rightX, botY);
          ctx.stroke();

          // Histogram bars
          for (let b = 0; b < bins; b++) {
            const yTop = priceToY(lo + (b + 1) * stepP);
            const yBot = priceToY(lo + b * stepP);
            const barW = (vols[b] / maxVol) * (rangeW * 0.72);
            ctx.fillStyle = b === pocIdx ? 'rgba(153, 31, 41, 0.55)' : 'rgba(24, 72, 204, 0.28)';
            ctx.fillRect(leftX, yTop, barW, Math.max(1.5, yBot - yTop - 1));
          }

          // POC horizontal line
          const pocY = priceToY(lo + (pocIdx + 0.5) * stepP);
          ctx.strokeStyle = '#991F29';
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(leftX, pocY);
          ctx.lineTo(rightX, pocY);
          ctx.stroke();
        } else if (tool === 'long' || tool === 'short') {
          const rx = Math.min(p0x, p1x);
          const rw = Math.max(48, Math.abs(p1x - p0x));
          const entryY = p0y;
          const dist = Math.max(24, Math.abs(p1y - p0y));
          const tpY = tool === 'long' ? entryY - dist * 1.5 : entryY + dist * 1.5;
          const slY = tool === 'long' ? entryY + dist * 0.75 : entryY - dist * 0.75;

          ctx.fillStyle = 'rgba(5, 102, 86, 0.18)';
          ctx.fillRect(rx, Math.min(entryY, tpY), rw, Math.abs(tpY - entryY));
          ctx.fillStyle = 'rgba(153, 31, 41, 0.18)';
          ctx.fillRect(rx, Math.min(entryY, slY), rw, Math.abs(slY - entryY));

          ctx.strokeStyle = '#131722';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(rx, entryY);
          ctx.lineTo(rx + rw, entryY);
          ctx.stroke();

          ctx.font = '600 10px "Public Sans", sans-serif';
          ctx.fillStyle = '#056656';
          ctx.textAlign = 'left';
          ctx.fillText(`${tool === 'long' ? 'LONG' : 'SHORT'} 2.0R`, rx + 5, entryY + (tool === 'long' ? -6 : 12));
        } else if (tool === 'fib') {
          const levels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
          const left = Math.min(p0x, p1x);
          const right = Math.max(p0x, p1x, left + 40);
          levels.forEach((lvl) => {
            const p = pts[0].price + (pts[1].price - pts[0].price) * lvl;
            const y = priceToY(p);
            ctx.strokeStyle = lvl === 0.618 || lvl === 0.5 ? '#1848CC' : '#787B86';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(left, y);
            ctx.lineTo(right, y);
            ctx.stroke();
            ctx.font = '500 9.5px "Public Sans", sans-serif';
            ctx.fillStyle = '#131722';
            ctx.textAlign = 'left';
            ctx.fillText(`${lvl} (${formatPrice(p, symbol.decimals)})`, left + 2, y - 3);
          });
        } else if (tool === 'measure') {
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
          ctx.fillRect(rx, ry, rw, rh);
          ctx.strokeStyle = isUp ? 'rgba(24, 72, 204, 0.55)' : 'rgba(217, 48, 62, 0.55)';
          ctx.lineWidth = 1;
          ctx.strokeRect(rx, ry, rw, rh);

          // Center measurement badge
          const label = `${isUp ? '+' : ''}${formatPrice(priceDiff, symbol.decimals)} (${isUp ? '+' : ''}${pct.toFixed(2)}%)  ${Math.abs(barDiff)} bars`;
          ctx.font = '600 10.5px "Public Sans", sans-serif';
          const tw = ctx.measureText(label).width;
          const bx = rx + rw / 2 - (tw + 12) / 2;
          const by = isUp ? ry - 26 : ry + rh + 6;
          const clampedBy = Math.max(8, Math.min(size.height - 32, by));
          ctx.fillStyle = isUp ? '#1848CC' : '#D9303E';
          ctx.fillRect(bx, clampedBy, tw + 12, 20);
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, bx + (tw + 12) / 2, clampedBy + 10.5);
        }
      }
      ctx.restore();
    };

    const hideAllDrawings = hideMode === 'drawings' || hideMode === 'all';
    if (!hideAllDrawings) {
      drawings
        .filter((d) => {
          if (d.symbol !== symbol.id) return false;
          if (hideMode === 'positions' && (d.tool === 'long' || d.tool === 'short')) return false;
          return true;
        })
        .forEach((d) => renderDrawing(d.tool, d.points, d.color, false));
    }

    if (draftDrawing && activeTool !== 'cursor' && activeTool !== 'eraser') {
      renderDrawing(activeTool, [draftDrawing.start, draftDrawing.current], '#1848CC', true);
    }

    // 8. Crosshair lines (only when actively hovering/touch-inspecting)
    if (crosshair) {
      ctx.save();
      ctx.strokeStyle = '#787B86';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(crosshair.x, 0);
      ctx.lineTo(crosshair.x, size.height);
      ctx.moveTo(0, crosshair.y);
      ctx.lineTo(plotWidth, crosshair.y);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore(); // end plot clip

    // 9. Right Price Axis Labels (exact TradingView typography, smart spacing & bold major anchors)
    const { min, max } = priceRange;
    const rawSpan = Math.max(symbol.tickStep, max - min);
    const axisTopLimit = 14;
    const axisBottomLimit = size.height - 76; // clean clearance above A / L toggles
    const usableAxisH = Math.max(80, axisBottomLimit - axisTopLimit);

    // Choose a clean "nice" step dynamically when user zooms/scales vertically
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
    const labelFont = '11.5px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    const refBoxH = 34;
    const closeBoxH = 20;
    const lastCloseY = priceToY(symbol.lastCloseBoxPrice);
    const crosshairY = crosshair ? crosshair.y : -999;

    const showLastCloseBox = lastCloseY >= 12 && lastCloseY <= axisBottomLimit + 4;
    const showRefBox = refY >= 18 && refY <= axisBottomLimit + 4;

    for (let tick = firstTick; tick <= max; tick += step) {
      const y = priceToY(tick);
      if (y < axisTopLimit || y > axisBottomLimit) continue;

      // Skip ticks hidden cleanly behind the last-close outlined box or crosshair badge
      if (showLastCloseBox && Math.abs(y - lastCloseY) < closeBoxH * 0.56) continue;
      if (crosshair && Math.abs(y - crosshairY) < 12) continue;
      // On BTCUSD default framing, allow the subtle peek under the blue tag just like the reference screenshot
      const isDefaultBtcPeek =
        symbol.id === 'BTCUSD' && Math.abs(rightBarOffset - 1.8) < 0.5 && Math.abs(tick - 45400) < 0.5;
      if (showRefBox && !isDefaultBtcPeek && Math.abs(y - refY) < refBoxH * 0.44) continue;

      const isMajor =
        Math.abs(Math.round(tick / boldInterval) * boldInterval - tick) < Math.max(0.001, step * 0.01);
      ctx.font = `${isMajor ? '600' : '400'} ${labelFont}`;
      ctx.fillStyle = isMajor ? '#0F0F0F' : '#1E222D';
      ctx.fillText(formatPrice(tick, symbol.decimals), tickRightX, Math.round(y) + 0.5);
    }

    // 10. Crisp outlined box for last close price (45,149.36) matching TradingView
    if (showLastCloseBox) {
      const boxX = plotWidth + 1;
      const boxW = PRICE_AXIS_WIDTH - 2;
      const boxTop = Math.round(lastCloseY - closeBoxH / 2);
      ctx.fillStyle = useGradientBg ? 'rgba(229, 229, 229, 0.94)' : '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(boxX, boxTop, boxW, closeBoxH, 2);
      ctx.fill();
      ctx.strokeStyle = '#363A45';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.roundRect(boxX + 0.5, boxTop + 0.5, boxW - 1, closeBoxH - 1, 2);
      ctx.stroke();

      ctx.font = '400 11px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = '#131722';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        formatPrice(symbol.lastCloseBoxPrice, symbol.decimals),
        tickRightX,
        lastCloseY + 0.5
      );
    }

    // 11. Optional indicator price labels on right axis (when indicator visible + showPriceLabel enabled)
    indicatorPriceLabels.forEach(({ price, color }) => {
      const iy = priceToY(price);
      if (iy < 16 || iy > axisBottomLimit) return;
      if (Math.abs(iy - refY) < 24 || Math.abs(iy - lastCloseY) < 18) return;
      if (crosshair && Math.abs(iy - crosshairY) < 16) return;
      const ih = 18;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(plotWidth, Math.round(iy - ih / 2), PRICE_AXIS_WIDTH, ih, [2, 0, 0, 2]);
      ctx.fill();
      ctx.font = '500 10.5px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(formatPrice(price, symbol.decimals), tickRightX, iy + 0.5);
    });

    // 12. Solid royal blue live price + countdown tag (45,448.15 / 08:36) pinned flush right
    if (showRefBox) {
      const tagX = plotWidth;
      const tagW = PRICE_AXIS_WIDTH;
      const tagTop = Math.round(refY - refBoxH / 2);
      ctx.fillStyle = '#1848CC';
      ctx.beginPath();
      ctx.roundRect(tagX, tagTop, tagW, refBoxH, [2, 0, 0, 2]);
      ctx.fill();

      ctx.font = '500 11.5px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(formatPrice(symbol.price, symbol.decimals), tagX + 6, refY - 7);

      ctx.font = '400 10.5px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.96)';
      ctx.fillText(formatCountdown(countdownSeconds), tagX + 6, refY + 7.5);
    }

    // 13. Crosshair price tag
    if (crosshair) {
      const cp = yToPrice(crosshair.y);
      const cy = crosshair.y;
      const ch = 20;
      ctx.fillStyle = '#131722';
      ctx.beginPath();
      ctx.roundRect(plotWidth, Math.round(cy - ch / 2), PRICE_AXIS_WIDTH, ch, [2, 0, 0, 2]);
      ctx.fill();
      ctx.font = '500 11px "Public Sans", -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(formatPrice(cp, symbol.decimals), tickRightX, cy + 0.5);
    }
  }, [
    size,
    candles,
    symbol,
    activeTimeframe,
    indicators,
    barSpacing,
    rightBarOffset,
    priceRange,
    countdownSeconds,
    drawings,
    draftDrawing,
    activeTool,
    crosshair,
    useGradientBg,
    plotWidth,
    totalBars,
    indexToX,
    xToIndex,
    priceToY,
    yToPrice,
    hideMode,
  ]);

  // Pointer & Wheel Handlers
  const getLocalCoords = (
    e: React.PointerEvent<HTMLCanvasElement> | WheelEvent
  ) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  // Attach non-passive wheel listener so vertical wheel zooms smoothly and horizontal trackpad swipes pan smoothly without scrolling the page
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

  // Smooth zoom signal handler (from Drawings -> Tools -> Zoom In / Zoom Out)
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

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    stopMomentum();
    activePointersRef.current.add(e.pointerId);

    // If a second pointer touches down, let touch pinch-zoom take over cleanly
    if (activePointersRef.current.size >= 2) {
      dragStateRef.current.mode = 'none';
      return;
    }

    const { x, y } = getLocalCoords(e);
    e.currentTarget.setPointerCapture(e.pointerId);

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

    // Drawing tool active
    if (activeTool !== 'cursor') {
      if (activeTool === 'eraser') {
        if (!drawingsLocked && onRemoveDrawing) {
          let hitId: string | null = null;
          let minDist = 20;
          for (let i = drawings.length - 1; i >= 0; i--) {
            const d = drawings[i];
            if (d.symbol !== symbol.id || d.points.length === 0) continue;
            if (d.tool === 'hline') {
              const dist = Math.abs(priceToY(d.points[0].price) - y);
              if (dist < minDist) {
                minDist = dist;
                hitId = d.id;
              }
            } else if (d.tool === 'hray') {
              const ax = indexToX(d.points[0].barIndex);
              if (x >= ax - 14) {
                const dist = Math.abs(priceToY(d.points[0].price) - y);
                if (dist < minDist) {
                  minDist = dist;
                  hitId = d.id;
                }
              }
            } else if (d.points.length >= 2) {
              const ax = indexToX(d.points[0].barIndex);
              const ay = priceToY(d.points[0].price);
              const bx = indexToX(d.points[1].barIndex);
              const by = priceToY(d.points[1].price);
              const dx = bx - ax;
              const dy = by - ay;
              const lenSq = dx * dx + dy * dy;
              const t = lenSq > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / lenSq)) : 0;
              const distSeg = Math.hypot(x - (ax + t * dx), y - (ay + t * dy));
              const inBox =
                x >= Math.min(ax, bx) - 10 &&
                x <= Math.max(ax, bx) + 10 &&
                y >= Math.min(ay, by) - 10 &&
                y <= Math.max(ay, by) + 10;
              if (distSeg < minDist || (d.tool !== 'trendline' && inBox && minDist > 12)) {
                minDist = Math.min(minDist, distSeg);
                hitId = d.id;
              }
            }
          }
          if (hitId) onRemoveDrawing(hitId);
        }
        return;
      }

      if (drawingsLocked && activeTool !== 'measure') {
        return;
      }

      const pt: ChartPoint = snapPointToCandle(xToIndex(x), yToPrice(y));

      if (activeTool === 'hline' || activeTool === 'hray') {
        onAddDrawing({
          id: `drw-${Date.now()}`,
          tool: activeTool,
          symbol: symbol.id,
          points: [pt],
          color: '#1848CC',
        });
        onToolComplete();
        return;
      }

      dragStateRef.current = {
        mode: 'draw',
        startX: x,
        startY: y,
        initialOffset: rightBarOffset,
        initialRange: null,
        drawStart: pt,
      };
      setDraftDrawing({ start: pt, current: pt });
      return;
    }

    // Pan chart (track velocity samples for smooth inertia on release)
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

    if (ds.mode === 'pan') {
      const dx = x - ds.startX;
      // Natural 1:1 drag: dragging LEFT (dx < 0) moves chart LEFT (offset increases),
      // dragging RIGHT (dx > 0) moves chart RIGHT into history (offset decreases).
      const dBars = dx / barSpacing;
      const next = clampOffset(ds.initialOffset - dBars, barSpacing);
      setRightBarOffset(next);

      const now = performance.now();
      const samples = velSamplesRef.current;
      samples.push({ t: now, offset: next });
      while (samples.length > 6 || (samples.length > 2 && now - samples[0].t > 120)) {
        samples.shift();
      }

      // Allow smooth vertical panning when auto scale is unlocked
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

    if (ds.mode === 'draw' && ds.drawStart && activeTool !== 'cursor' && activeTool !== 'eraser') {
      setDraftDrawing({
        start: ds.drawStart,
        current: snapPointToCandle(xToIndex(x), yToPrice(y)),
      });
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

    if (ds.mode === 'pan') {
      const samples = velSamplesRef.current;
      const now = performance.now();
      if (samples.length >= 2 && now - samples[samples.length - 1].t < 80) {
        const first = samples[0];
        const last = samples[samples.length - 1];
        const dt = last.t - first.t;
        if (dt > 8) {
          let v = (last.offset - first.offset) / dt; // bars per ms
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

    if (ds.mode === 'draw' && draftDrawing && activeTool !== 'cursor' && activeTool !== 'eraser') {
      if (activeTool === 'measure') {
        setDraftDrawing(null);
        onToolComplete();
      } else {
        const dx = Math.abs(draftDrawing.current.barIndex - draftDrawing.start.barIndex);
        const dy = Math.abs(draftDrawing.current.price - draftDrawing.start.price);
        if (dx > 0.2 || dy > symbol.tickStep * 0.05) {
          onAddDrawing({
            id: `drw-${Date.now()}`,
            tool: activeTool,
            symbol: symbol.id,
            points: [draftDrawing.start, draftDrawing.current],
            color: '#1848CC',
          });
        }
        setDraftDrawing(null);
        onToolComplete();
      }
    }
    dragStateRef.current.mode = 'none';
  };

  const handlePointerLeave = () => {
    if (dragStateRef.current.mode === 'none') {
      setCrosshair(null);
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
    if (e.touches.length < 2) {
      pinchRef.current = null;
    }
    if (e.touches.length === 0) {
      activePointersRef.current.clear();
    }
  };

  const handleScrollLatest = () => {
    stopMomentum();
    setRightBarOffset(1.8);
    setBarSpacing(getDefaultBarSpacing(size.width));
    setManualPriceRange(null);
    onSetAutoScale(true);
  };

  return (
    <div
      ref={containerRef}
      className={`relative flex-1 w-full overflow-hidden touch-none ${
        useGradientBg ? 'chart-gradient-bg' : 'chart-gradient-bg-flat'
      }`}
    >
      <canvas
        ref={canvasRef}
        className={`block h-full w-full ${activeTool !== 'cursor' ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      />

      {/* Right jump-to-latest chevron button (exact position above toolbar) */}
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

      {/* Bottom-left TradingView watermark logo & date tick "22" */}
      <div className="pointer-events-none absolute left-[10px] bottom-[48px] z-10">
        <TradingViewLogoMark className="h-[19px] w-[34px]" />
      </div>
      <div className="pointer-events-none absolute left-[14px] bottom-[10px] z-10 text-[11.5px] font-semibold text-[#131722] tabular-nums leading-none">
        {symbol.dateTickLabel}
      </div>

      {/* Bottom-right Auto ("A") and Log ("L") scale toggles matching exact screenshot colors & position */}
      <div
        style={{ right: 9, bottom: 48 }}
        className="absolute z-10 flex items-center gap-[5px]"
      >
        <button
          type="button"
          onClick={onToggleAutoScale}
          title="Auto scale"
          aria-pressed={autoScale}
          className={`flex h-[22px] w-[22px] items-center justify-center rounded-[4px] text-[11.5px] font-medium transition-colors cursor-pointer ${
            autoScale
              ? 'bg-[#222222] text-white'
              : 'bg-[#DBDBDB] text-[#222222]'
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
            logScale
              ? 'bg-[#222222] text-white'
              : 'bg-[#DCDCDC] text-[#222222]'
          }`}
        >
          L
        </button>
      </div>
    </div>
  );
};
