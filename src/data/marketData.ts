import {
  Candle,
  IndicatorCatalogEntry,
  IndicatorItem,
  SymbolConfig,
  SymbolId,
  TimeframeId,
  WatchlistEntry,
} from '../types/chart';

// Exact 56 visible BTCUSD candlesticks extracted pixel-by-pixel from the reference screenshot.
// Right-most bar sits directly next to the 45,149.36 neutral price box while the
// blue dotted level + countdown tag is anchored at 45,448.15 (08:36).
const SCREENSHOT_BTC_OHLC: Array<[number, number, number, number]> = [
  [44954.49, 45049.61, 44872.05, 44872.05], //  0 D
  [44872.05, 44932.93, 44872.05, 44932.93], //  1 U
  [44932.93, 45036.93, 44930.39, 44993.80], //  2 U
  [44997.60, 45018.00, 44903.00, 44911.37], //  3 D (corrected legend hit)
  [44912.63, 45038.20, 44903.76, 45002.68], //  4 U
  [45002.68, 45119.37, 44902.49, 45024.24], //  5 U
  [45024.24, 45091.46, 44943.07, 44969.71], //  6 D
  [44969.71, 44978.00, 44768.05, 44840.34], //  7 D
  [44840.34, 44931.66, 44816.24, 44841.61], //  8 U
  [44841.61, 44852.00, 44795.95, 44795.95], //  9 D
  [44794.68, 45124.44, 44773.12, 45030.59], // 10 U
  [45029.32, 45097.80, 44974.78, 44996.34], // 11 D
  [44996.34, 45352.73, 44969.71, 45290.59], // 12 U
  [45290.59, 45558.20, 45280.44, 45499.85], // 13 U
  [45499.85, 45517.61, 45357.80, 45418.68], // 14 D
  [45418.68, 45719.27, 45385.71, 45663.46], // 15 U
  [45663.46, 45729.41, 45503.66, 45615.27], // 16 D
  [45614.00, 45759.85, 45570.88, 45666.00], // 17 U
  [45666.00, 45841.02, 45638.10, 45801.71], // 18 U
  [45801.71, 45862.59, 45707.85, 45829.61], // 19 U
  [45820.73, 45837.22, 45638.10, 45650.78], // 20 D
  [45650.78, 45705.32, 45558.20, 45627.95], // 21 D
  [45627.95, 45663.46, 45508.73, 45565.80], // 22 D
  [45565.80, 45606.39, 45496.05, 45598.78], // 23 U
  [45598.78, 45605.00, 44930.39, 44946.88], // 24 D (big drop)
  [44945.61, 45028.05, 44704.63, 44854.29], // 25 D
  [44854.29, 44892.34, 44660.24, 44750.29], // 26 D
  [44750.29, 44839.07, 44634.88, 44831.46], // 27 U
  [44831.46, 44945.61, 44816.24, 44880.93], // 28 U
  [44880.93, 44889.80, 44585.41, 44714.78], // 29 D (wick low)
  [44714.78, 44854.29, 44638.68, 44802.29], // 30 U
  [44802.29, 44812.44, 44669.12, 44751.56], // 31 D
  [44751.56, 44882.20, 44722.39, 44869.51], // 32 U
  [44869.51, 44939.27, 44831.46, 44846.68], // 33 D
  [44846.68, 44924.05, 44809.90, 44903.76], // 34 U
  [44903.76, 44917.71, 44784.54, 44858.10], // 35 D
  [44858.10, 45230.98, 44858.10, 45230.98], // 36 U (tall blue rally)
  [45222.10, 45559.46, 45184.05, 45451.66], // 37 U
  [45451.66, 45570.88, 45399.66, 45484.63], // 38 U
  [45484.63, 45606.39, 45463.07, 45496.05], // 39 U
  [45496.05, 45626.68, 45494.78, 45558.20], // 40 U
  [45558.20, 45610.20, 45241.12, 45352.73], // 41 D
  [45352.73, 45407.27, 45282.98, 45319.76], // 42 D
  [45319.76, 45378.10, 45299.46, 45334.98], // 43 U
  [45334.98, 45441.51, 45237.32, 45441.51], // 44 U
  [45441.51, 45690.10, 45381.90, 45534.10], // 45 U (high wick)
  [45534.10, 45626.68, 45504.93, 45556.93], // 46 U
  [45556.93, 45602.59, 45522.68, 45522.68], // 47 D
  [45522.68, 45554.39, 45437.71, 45473.22], // 48 D
  [45473.22, 45506.20, 45389.51, 45389.51], // 49 D
  [45389.51, 45419.95, 45186.59, 45222.10], // 50 D
  [45222.10, 45362.88, 45200.54, 45342.59], // 51 U
  [45342.59, 45471.95, 45290.59, 45426.29], // 52 U
  [45426.29, 45503.66, 45262.68, 45271.56], // 53 D
  [45271.56, 45303.27, 45137.12, 45170.10], // 54 D
  [45170.10, 45227.17, 45099.07, 45146.00], // 55 D (last bar near 45,149.36)
];

// Deterministic PRNG for historical left-buffer bars & secondary symbols
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildBtcCandles(): Candle[] {
  const baseEnd = Math.floor(new Date('2026-12-22T16:30:00Z').getTime() / 1000);
  const step = 15 * 60;
  const rng = mulberry32(4219);

  // Build 70 preceding bars walking backward cleanly into SCREENSHOT_BTC_OHLC[0].open
  const historyCount = 70;
  const histOhlc: Array<[number, number, number, number]> = [];
  let cursorClose = SCREENSHOT_BTC_OHLC[0][0];
  for (let i = 0; i < historyCount; i++) {
    const move = (rng() - 0.505) * 145;
    const open = cursorClose - move;
    const hiExt = rng() * 68;
    const loExt = rng() * 68;
    const high = Math.max(open, cursorClose) + hiExt;
    const low = Math.min(open, cursorClose) - loExt;
    histOhlc.unshift([open, high, low, cursorClose]);
    cursorClose = open;
  }

  const combined = [...histOhlc, ...SCREENSHOT_BTC_OHLC];
  const total = combined.length;
  return combined.map(([o, h, l, c], i) => ({
    time: baseEnd - (total - 1 - i) * step,
    open: Number(o.toFixed(2)),
    high: Number(h.toFixed(2)),
    low: Number(l.toFixed(2)),
    close: Number(c.toFixed(2)),
    volume: Math.round(120 + Math.abs(c - o) * 2.4 + rng() * 180),
  }));
}

function generateSeries(
  count: number,
  endTimeSec: number,
  stepSec: number,
  startPrice: number,
  targetEndPrice: number,
  volatility: number,
  seed: number,
  decimals: number
): Candle[] {
  const rng = mulberry32(seed);
  const bars: Candle[] = [];
  let p = startPrice;
  const driftPerBar = (targetEndPrice - startPrice) / count;
  for (let i = 0; i < count; i++) {
    const wave = Math.sin(i * 0.24) * volatility * 0.55 + Math.cos(i * 0.09) * volatility * 0.3;
    const impulse = (rng() - 0.49) * volatility * 2.1 + driftPerBar + wave * 0.18;
    const open = p;
    const close = i === count - 1 ? targetEndPrice : p + impulse;
    const high = Math.max(open, close) + rng() * volatility * 0.9;
    const low = Math.min(open, close) - rng() * volatility * 0.9;
    bars.push({
      time: endTimeSec - (count - 1 - i) * stepSec,
      open: Number(open.toFixed(decimals)),
      high: Number(high.toFixed(decimals)),
      low: Number(low.toFixed(decimals)),
      close: Number(close.toFixed(decimals)),
      volume: Math.round(80 + rng() * 420),
    });
    p = close;
  }
  return bars;
}

const END_SEC = Math.floor(new Date('2026-12-22T16:30:00Z').getTime() / 1000);

export const INITIAL_SYMBOLS: Record<SymbolId, SymbolConfig> = {
  BTCUSD: {
    id: 'BTCUSD',
    name: 'Bitcoin / U.S. Dollar',
    exchange: 'BITSTAMP',
    currency: 'USD',
    currencies: ['USD', 'EUR', 'GBP', 'USDT'],
    defaultTimeframe: '15m',
    badgeColor: '#F7931A',
    badgeGlyph: '₿',
    badgeType: 'btc',
    price: 45448.15,
    change: 452.16,
    changePercent: 1.0,
    lastCloseBoxPrice: 45149.36,
    decimals: 2,
    tickStep: 100,
    boldEvery: 500,
    countdownSeconds: 8 * 60 + 36, // 08:36 exact match
    yMinDefault: 44530,
    yMaxDefault: 45965,
    candles: buildBtcCandles(),
    dateTickLabel: '22',
  },
  XAUUSD: {
    id: 'XAUUSD',
    name: 'Gold Spot / U.S. Dollar',
    exchange: 'OANDA',
    currency: 'USD',
    currencies: ['USD', 'EUR', 'CHF'],
    defaultTimeframe: '5m',
    badgeColor: '#D4A017',
    badgeGlyph: 'Au',
    badgeType: 'gold',
    price: 2642.8,
    change: 11.45,
    changePercent: 0.44,
    lastCloseBoxPrice: 2639.2,
    decimals: 2,
    tickStep: 5,
    boldEvery: 20,
    countdownSeconds: 2 * 60 + 14,
    yMinDefault: 2610,
    yMaxDefault: 2662,
    candles: generateSeries(126, END_SEC, 5 * 60, 2619, 2639.2, 2.7, 9021, 2),
    dateTickLabel: '22',
  },
  MNQZ2026: {
    id: 'MNQZ2026',
    name: 'Micro E-mini Nasdaq-100 Futures',
    exchange: 'CME_MINI',
    currency: 'USD',
    currencies: ['USD'],
    defaultTimeframe: '30m',
    badgeColor: '#56B4E9',
    badgeGlyph: '100',
    badgeType: 'nasdaq',
    price: 21842.5,
    change: -118.25,
    changePercent: -0.54,
    lastCloseBoxPrice: 21818.75,
    decimals: 2,
    tickStep: 50,
    boldEvery: 200,
    countdownSeconds: 18 * 60 + 42,
    yMinDefault: 21620,
    yMaxDefault: 22120,
    candles: generateSeries(126, END_SEC, 30 * 60, 21985, 21818.75, 28, 7731, 2),
    dateTickLabel: '22',
  },
  MESZ2026: {
    id: 'MESZ2026',
    name: 'Micro E-mini S&P 500 Index Futures',
    exchange: 'CME_MINI',
    currency: 'USD',
    currencies: ['USD'],
    defaultTimeframe: '15m',
    badgeColor: '#DC2626',
    badgeGlyph: '500',
    badgeType: 'sp500',
    price: 7202.25,
    change: 14.5,
    changePercent: 0.2,
    lastCloseBoxPrice: 7202.25,
    decimals: 2,
    tickStep: 4,
    boldEvery: 20,
    countdownSeconds: 6 * 60 + 18,
    yMinDefault: 7150,
    yMaxDefault: 7218,
    candles: generateSeries(126, END_SEC, 15 * 60, 7168, 7202.25, 3.8, 5500, 2),
    dateTickLabel: '22',
  },
  MGCZ2026: {
    id: 'MGCZ2026',
    name: 'Micro Gold Futures (Dec 2026)',
    exchange: 'COMEX',
    currency: 'USD',
    currencies: ['USD'],
    defaultTimeframe: '15m',
    badgeColor: '#D4A017',
    badgeGlyph: 'Au',
    badgeType: 'goldbars',
    price: 2668.4,
    change: 8.9,
    changePercent: 0.33,
    lastCloseBoxPrice: 2666.1,
    decimals: 2,
    tickStep: 5,
    boldEvery: 20,
    countdownSeconds: 4 * 60 + 51,
    yMinDefault: 2642,
    yMaxDefault: 2682,
    candles: generateSeries(126, END_SEC, 15 * 60, 2652, 2666.1, 2.2, 6610, 2),
    dateTickLabel: '22',
  },
  MYMZ2026: {
    id: 'MYMZ2026',
    name: 'Micro E-mini Dow Jones Futures',
    exchange: 'CBOT',
    currency: 'USD',
    currencies: ['USD'],
    defaultTimeframe: '15m',
    badgeColor: '#56B4E9',
    badgeGlyph: '30',
    badgeType: 'dow',
    price: 44128.0,
    change: -92.0,
    changePercent: -0.21,
    lastCloseBoxPrice: 44115.0,
    decimals: 2,
    tickStep: 50,
    boldEvery: 200,
    countdownSeconds: 9 * 60 + 12,
    yMinDefault: 43880,
    yMaxDefault: 44360,
    candles: generateSeries(126, END_SEC, 15 * 60, 44245, 44115, 29, 3030, 2),
    dateTickLabel: '22',
  },
  MCLF2027: {
    id: 'MCLF2027',
    name: 'Micro WTI Crude Oil Futures',
    exchange: 'NYMEX',
    currency: 'USD',
    currencies: ['USD'],
    defaultTimeframe: '15m',
    badgeColor: '#64748B',
    badgeGlyph: 'CL',
    badgeType: 'oil',
    price: 71.84,
    change: 0.62,
    changePercent: 0.87,
    lastCloseBoxPrice: 71.72,
    decimals: 2,
    tickStep: 0.5,
    boldEvery: 2,
    countdownSeconds: 7 * 60 + 44,
    yMinDefault: 69.8,
    yMaxDefault: 73.1,
    candles: generateSeries(126, END_SEC, 15 * 60, 70.6, 71.72, 0.24, 4123, 2),
    dateTickLabel: '22',
  },
  NAS100: {
    id: 'NAS100',
    name: 'US Tech 100 Cash Index',
    exchange: 'CAPITALCOM',
    currency: 'USD',
    currencies: ['USD'],
    defaultTimeframe: '15m',
    badgeColor: '#56B4E9',
    badgeGlyph: '100',
    badgeType: 'nasdaq',
    price: 21794.6,
    change: 84.2,
    changePercent: 0.39,
    lastCloseBoxPrice: 21788.1,
    decimals: 2,
    tickStep: 40,
    boldEvery: 200,
    countdownSeconds: 5 * 60 + 9,
    yMinDefault: 21580,
    yMaxDefault: 21960,
    candles: generateSeries(126, END_SEC, 15 * 60, 21690, 21788.1, 22, 1008, 2),
    dateTickLabel: '22',
  },
};

export const SYMBOL_WHEEL_ORDER: SymbolId[] = [
  'XAUUSD',
  'BTCUSD',
  'MNQZ2026',
  'MESZ2026',
  'MGCZ2026',
  'MYMZ2026',
  'MCLF2027',
  'NAS100',
];

export const ALL_TF_VISIBLE: Record<TimeframeId, boolean> = {
  '1m': true,
  '5m': true,
  '15m': true,
  '30m': true,
  '1h': true,
  '4h': true,
  '1D': true,
};

export function formatIndicatorLabel(ind: IndicatorItem): string {
  switch (ind.kind) {
    case 'ut-bot':
      return `UT Bot ${ind.inputs.keyValue ?? 3} ${ind.inputs.atrPeriod ?? 10}`;
    case 'ayn-shark':
      return `AYN-Indicator by Shark ${ind.inputs.length ?? 10}`;
    case 'killzones': {
      const cnt = ind.inputs.sessionCount ?? 3;
      const asia = ind.inputs.asiaSession ?? '0100-0500';
      const lndn = ind.inputs.lndnSession ?? '0700-1000';
      const nyam = (ind.inputs.nyamSession ?? '1430-1630').slice(0, 6);
      return `K... ${cnt} ASIA ${asia} LNDN ${lndn} NYAM ${nyam}`;
    }
    case 'luxa-hist':
      return 'LuxA... Historical Colored AI';
    case 'ema':
      return `EMA ${ind.inputs.length ?? 20} ${ind.inputs.source ?? 'close'}`;
    case 'sma':
      return `SMA ${ind.inputs.length ?? 50} ${ind.inputs.source ?? 'close'}`;
    case 'bb':
      return `BB ${ind.inputs.length ?? 20} ${ind.inputs.multiplier ?? 2}`;
    case 'vwap':
      return 'VWAP Session';
    case 'supertrend':
      return `Supertrend ${ind.inputs.atrPeriod ?? 10} ${ind.inputs.multiplier ?? 3}`;
    default:
      return ind.displayLabel;
  }
}

export const INITIAL_INDICATORS: IndicatorItem[] = [
  {
    id: 'ut-bot',
    kind: 'ut-bot',
    displayLabel: 'UT Bot 3 10',
    fullName: 'UT Bot Alerts',
    visible: false,
    category: 'overlay',
    inputs: {
      keyValue: 3,
      atrPeriod: 10,
      source: 'close',
      useHeikinAshi: false,
    },
    defaultInputs: {
      keyValue: 3,
      atrPeriod: 10,
      source: 'close',
      useHeikinAshi: false,
    },
    style: {
      primaryColor: '#056656',
      secondaryColor: '#991F29',
      lineWidth: 1.5,
      lineStyle: 'solid',
      plotType: 'step',
      fillOpacity: 15,
      showPlot: true,
      showPriceLabel: true,
    },
    defaultStyle: {
      primaryColor: '#056656',
      secondaryColor: '#991F29',
      lineWidth: 1.5,
      lineStyle: 'solid',
      plotType: 'step',
      fillOpacity: 15,
      showPlot: true,
      showPriceLabel: true,
    },
    timeframeVisibility: { ...ALL_TF_VISIBLE },
  },
  {
    id: 'ayn-shark',
    kind: 'ayn-shark',
    displayLabel: 'AYN-Indicator by Shark 10',
    fullName: 'AYN-Indicator by Shark',
    visible: false,
    category: 'overlay',
    inputs: {
      length: 10,
      source: 'close',
      smoothing: 'EMA',
    },
    defaultInputs: {
      length: 10,
      source: 'close',
      smoothing: 'EMA',
    },
    style: {
      primaryColor: '#AD1457',
      secondaryColor: '#1848CC',
      lineWidth: 1.5,
      lineStyle: 'solid',
      plotType: 'line',
      fillOpacity: 12,
      showPlot: true,
      showPriceLabel: false,
    },
    defaultStyle: {
      primaryColor: '#AD1457',
      secondaryColor: '#1848CC',
      lineWidth: 1.5,
      lineStyle: 'solid',
      plotType: 'line',
      fillOpacity: 12,
      showPlot: true,
      showPriceLabel: false,
    },
    timeframeVisibility: { ...ALL_TF_VISIBLE },
  },
  {
    id: 'asia-lndn-nyam',
    kind: 'killzones',
    displayLabel: 'K... 3 ASIA 0100-0500 LNDN 0700-1000 NYAM 1430-1',
    fullName: 'Killzones 3 — ASIA / LNDN / NYAM',
    visible: true,
    hasError: true,
    errorMessage:
      'Study alert: Security time-session index mismatch on current intraday feed. Session ranges (ASIA 0100-0500, LNDN 0700-1000, NYAM 1430-1630) may render offset.',
    category: 'session',
    inputs: {
      sessionCount: 3,
      asiaSession: '0100-0500',
      lndnSession: '0700-1000',
      nyamSession: '1430-1630',
      showLabels: true,
    },
    defaultInputs: {
      sessionCount: 3,
      asiaSession: '0100-0500',
      lndnSession: '0700-1000',
      nyamSession: '1430-1630',
      showLabels: true,
    },
    style: {
      primaryColor: '#1848CC',
      secondaryColor: '#991F29',
      lineWidth: 1,
      lineStyle: 'dashed',
      plotType: 'area',
      fillOpacity: 8,
      showPlot: true,
      showPriceLabel: false,
    },
    defaultStyle: {
      primaryColor: '#1848CC',
      secondaryColor: '#991F29',
      lineWidth: 1,
      lineStyle: 'dashed',
      plotType: 'area',
      fillOpacity: 8,
      showPlot: true,
      showPriceLabel: false,
    },
    timeframeVisibility: { ...ALL_TF_VISIBLE },
  },
  {
    id: 'luxa-hist',
    kind: 'luxa-hist',
    displayLabel: 'LuxA... Historical Colored AI',
    fullName: 'LuxAlgo — Historical Colored AI',
    visible: false,
    category: 'volatility',
    inputs: {
      fastLength: 9,
      slowLength: 21,
      source: 'close',
      smoothing: 'EMA',
    },
    defaultInputs: {
      fastLength: 9,
      slowLength: 21,
      source: 'close',
      smoothing: 'EMA',
    },
    style: {
      primaryColor: '#1848CC',
      secondaryColor: '#0F0F0F',
      lineWidth: 1,
      lineStyle: 'solid',
      plotType: 'area',
      fillOpacity: 16,
      showPlot: true,
      showPriceLabel: false,
    },
    defaultStyle: {
      primaryColor: '#1848CC',
      secondaryColor: '#0F0F0F',
      lineWidth: 1,
      lineStyle: 'solid',
      plotType: 'area',
      fillOpacity: 16,
      showPlot: true,
      showPriceLabel: false,
    },
    timeframeVisibility: { ...ALL_TF_VISIBLE },
  },
];

export const INDICATOR_CATALOG: IndicatorCatalogEntry[] = [
  {
    catalogId: 'cat-ema',
    kind: 'ema',
    title: 'Moving Average Exponential',
    shortLabel: 'EMA 20 close',
    author: 'Built-in',
    tab: 'technicals',
    category: 'overlay',
    description: 'Weighted moving average giving greater focus to recent closes.',
    defaultInputs: { length: 20, source: 'close' },
    defaultStyle: {
      primaryColor: '#1848CC',
      secondaryColor: '#0F0F0F',
      lineWidth: 1.5,
      lineStyle: 'solid',
      plotType: 'line',
      fillOpacity: 10,
      showPlot: true,
      showPriceLabel: true,
    },
  },
  {
    catalogId: 'cat-sma',
    kind: 'sma',
    title: 'Moving Average Simple',
    shortLabel: 'SMA 50 close',
    author: 'Built-in',
    tab: 'technicals',
    category: 'overlay',
    description: 'Equal-weighted arithmetic average across the selected period.',
    defaultInputs: { length: 50, source: 'close' },
    defaultStyle: {
      primaryColor: '#F7931A',
      secondaryColor: '#0F0F0F',
      lineWidth: 1.5,
      lineStyle: 'solid',
      plotType: 'line',
      fillOpacity: 10,
      showPlot: true,
      showPriceLabel: true,
    },
  },
  {
    catalogId: 'cat-bb',
    kind: 'bb',
    title: 'Bollinger Bands',
    shortLabel: 'BB 20 2',
    author: 'Built-in',
    tab: 'technicals',
    category: 'volatility',
    description: 'Volatility envelope using standard deviation bands around an SMA.',
    defaultInputs: { length: 20, multiplier: 2, source: 'close' },
    defaultStyle: {
      primaryColor: '#1848CC',
      secondaryColor: '#787B86',
      lineWidth: 1.25,
      lineStyle: 'solid',
      plotType: 'bands',
      fillOpacity: 10,
      showPlot: true,
      showPriceLabel: false,
    },
  },
  {
    catalogId: 'cat-vwap',
    kind: 'vwap',
    title: 'Volume Weighted Average Price',
    shortLabel: 'VWAP Session',
    author: 'Built-in',
    tab: 'technicals',
    category: 'overlay',
    description: 'Cumulative intraday price benchmark weighted by volume.',
    defaultInputs: { source: 'hlc3' },
    defaultStyle: {
      primaryColor: '#056656',
      secondaryColor: '#056656',
      lineWidth: 1.75,
      lineStyle: 'dashed',
      plotType: 'line',
      fillOpacity: 0,
      showPlot: true,
      showPriceLabel: true,
    },
  },
  {
    catalogId: 'cat-supertrend',
    kind: 'supertrend',
    title: 'Supertrend',
    shortLabel: 'Supertrend 10 3',
    author: 'Built-in',
    tab: 'technicals',
    category: 'overlay',
    description: 'ATR-based trend-following stop and reversal guide.',
    defaultInputs: { atrPeriod: 10, multiplier: 3, source: 'hl2' },
    defaultStyle: {
      primaryColor: '#056656',
      secondaryColor: '#991F29',
      lineWidth: 1.6,
      lineStyle: 'solid',
      plotType: 'step',
      fillOpacity: 12,
      showPlot: true,
      showPriceLabel: false,
    },
  },
  {
    catalogId: 'cat-ut-bot',
    kind: 'ut-bot',
    title: 'UT Bot Alerts',
    shortLabel: 'UT Bot 3 10',
    author: 'QuantNomad',
    tab: 'community',
    category: 'overlay',
    description: 'ATR trailing stop crossover alert script.',
    defaultInputs: { keyValue: 3, atrPeriod: 10, source: 'close', useHeikinAshi: false },
    defaultStyle: {
      primaryColor: '#056656',
      secondaryColor: '#991F29',
      lineWidth: 1.5,
      lineStyle: 'solid',
      plotType: 'step',
      fillOpacity: 15,
      showPlot: true,
      showPriceLabel: true,
    },
  },
  {
    catalogId: 'cat-ayn',
    kind: 'ayn-shark',
    title: 'AYN-Indicator by Shark',
    shortLabel: 'AYN-Indicator by Shark 10',
    author: 'Shark',
    tab: 'community',
    category: 'overlay',
    description: 'Adaptive short-length smoothed trend baseline.',
    defaultInputs: { length: 10, source: 'close', smoothing: 'EMA' },
    defaultStyle: {
      primaryColor: '#AD1457',
      secondaryColor: '#1848CC',
      lineWidth: 1.5,
      lineStyle: 'solid',
      plotType: 'line',
      fillOpacity: 12,
      showPlot: true,
      showPriceLabel: false,
    },
  },
  {
    catalogId: 'cat-killzones',
    kind: 'killzones',
    title: 'Killzones 3 — ASIA / LNDN / NYAM',
    shortLabel: 'K... 3 ASIA 0100-0500 LNDN 0700-1000 NYAM 1430-1',
    author: 'ICT Sessions',
    tab: 'personal',
    category: 'session',
    description: 'Marks Asian, London, and New York AM session windows.',
    defaultInputs: {
      sessionCount: 3,
      asiaSession: '0100-0500',
      lndnSession: '0700-1000',
      nyamSession: '1430-1630',
      showLabels: true,
    },
    defaultStyle: {
      primaryColor: '#1848CC',
      secondaryColor: '#991F29',
      lineWidth: 1,
      lineStyle: 'dashed',
      plotType: 'area',
      fillOpacity: 8,
      showPlot: true,
      showPriceLabel: false,
    },
    hasError: true,
    errorMessage:
      'Study alert: Security time-session index mismatch on current intraday feed. Session ranges (ASIA 0100-0500, LNDN 0700-1000, NYAM 1430-1630) may render offset.',
  },
  {
    catalogId: 'cat-luxa',
    kind: 'luxa-hist',
    title: 'LuxAlgo — Historical Colored AI',
    shortLabel: 'LuxA... Historical Colored AI',
    author: 'LuxAlgo',
    tab: 'community',
    category: 'volatility',
    description: 'Dual moving-average ribbon shaded by directional momentum.',
    defaultInputs: { fastLength: 9, slowLength: 21, source: 'close', smoothing: 'EMA' },
    defaultStyle: {
      primaryColor: '#1848CC',
      secondaryColor: '#0F0F0F',
      lineWidth: 1,
      lineStyle: 'solid',
      plotType: 'area',
      fillOpacity: 16,
      showPlot: true,
      showPriceLabel: false,
    },
  },
];

export const TIMEFRAMES: TimeframeId[] = ['1m', '5m', '15m', '30m', '1h', '4h', '1D'];

export const WATCHLIST_ITEMS: WatchlistEntry[] = [
  {
    id: 'BTCUSD',
    ticker: 'BTCUSD',
    name: 'Bitcoin / U.S. Dollar',
    exchange: 'BITSTAMP',
    price: '45,448.15',
    change: '+452.16',
    changePct: '+1.00%',
    isPositive: true,
    category: 'Crypto',
    selectableSymbol: 'BTCUSD',
  },
  {
    id: 'XAUUSD',
    ticker: 'XAUUSD',
    name: 'Gold Spot / U.S. Dollar',
    exchange: 'OANDA',
    price: '2,642.80',
    change: '+11.45',
    changePct: '+0.44%',
    isPositive: true,
    category: 'Metals',
    selectableSymbol: 'XAUUSD',
  },
  {
    id: 'MNQZ2026',
    ticker: 'MNQZ2026',
    name: 'Micro E-mini Nasdaq-100',
    exchange: 'CME_MINI',
    price: '21,842.50',
    change: '-118.25',
    changePct: '-0.54%',
    isPositive: false,
    category: 'Futures',
    selectableSymbol: 'MNQZ2026',
  },
  {
    id: 'MESZ2026',
    ticker: 'MESZ2026',
    name: 'Micro E-mini S&P 500 Futures',
    exchange: 'CME_MINI',
    price: '7,202.25',
    change: '+14.50',
    changePct: '+0.20%',
    isPositive: true,
    category: 'Futures',
    selectableSymbol: 'MESZ2026',
  },
  {
    id: 'MGCZ2026',
    ticker: 'MGCZ2026',
    name: 'Micro Gold Futures (Dec 2026)',
    exchange: 'COMEX',
    price: '2,668.40',
    change: '+8.90',
    changePct: '+0.33%',
    isPositive: true,
    category: 'Metals',
    selectableSymbol: 'MGCZ2026',
  },
  {
    id: 'MYMZ2026',
    ticker: 'MYMZ2026',
    name: 'Micro E-mini Dow Jones Futures',
    exchange: 'CBOT',
    price: '44,128.00',
    change: '-92.00',
    changePct: '-0.21%',
    isPositive: false,
    category: 'Futures',
    selectableSymbol: 'MYMZ2026',
  },
  {
    id: 'MCLF2027',
    ticker: 'MCLF2027',
    name: 'Micro WTI Crude Oil Futures',
    exchange: 'NYMEX',
    price: '71.84',
    change: '+0.62',
    changePct: '+0.87%',
    isPositive: true,
    category: 'Futures',
    selectableSymbol: 'MCLF2027',
  },
  {
    id: 'NAS100',
    ticker: 'NAS100',
    name: 'US Tech 100 Cash Index',
    exchange: 'CAPITALCOM',
    price: '21,794.60',
    change: '+84.20',
    changePct: '+0.39%',
    isPositive: true,
    category: 'Futures',
    selectableSymbol: 'NAS100',
  },
  {
    id: 'ETHUSD',
    ticker: 'ETHUSD',
    name: 'Ethereum / U.S. Dollar',
    exchange: 'COINBASE',
    price: '2,418.60',
    change: '+38.20',
    changePct: '+1.61%',
    isPositive: true,
    category: 'Crypto',
  },
  {
    id: 'EURUSD',
    ticker: 'EURUSD',
    name: 'Euro / U.S. Dollar',
    exchange: 'FXCM',
    price: '1.0842',
    change: '-0.0021',
    changePct: '-0.19%',
    isPositive: false,
    category: 'Forex',
  },
  {
    id: 'GBPUSD',
    ticker: 'GBPUSD',
    name: 'British Pound / U.S. Dollar',
    exchange: 'FXCM',
    price: '1.2694',
    change: '+0.0038',
    changePct: '+0.30%',
    isPositive: true,
    category: 'Forex',
  },
  {
    id: 'ES1!',
    ticker: 'ES1!',
    name: 'E-mini S&P 500 Futures',
    exchange: 'CME_MINI',
    price: '5,972.25',
    change: '+24.50',
    changePct: '+0.41%',
    isPositive: true,
    category: 'Futures',
  },
];

export function formatPrice(price: number, decimals = 2): string {
  return price.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const h = Math.floor(clamped / 3600);
  const m = Math.floor((clamped % 3600) / 60);
  const s = clamped % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
