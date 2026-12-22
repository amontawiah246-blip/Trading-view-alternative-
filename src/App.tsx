import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  ChevronDown,
  ChevronUp,
  Copy,
  MoreHorizontal,
  RotateCcw,
  Settings,
  Trash2,
} from 'lucide-react';
import {
  AppTabId,
  Candle,
  DrawingHideMode,
  DrawingMagnetMode,
  DrawingObject,
  DrawingToolId,
  IndicatorCatalogEntry,
  IndicatorItem,
  SymbolId,
  TimeframeId,
} from './types/chart';
import {
  ALL_TF_VISIBLE,
  INITIAL_INDICATORS,
  INITIAL_SYMBOLS,
  SYMBOL_WHEEL_ORDER,
  TIMEFRAMES,
  formatIndicatorLabel,
  formatPrice,
} from './data/marketData';
import { CandlestickChart } from './components/CandlestickChart';
import { FloatingDrawingBar } from './components/FloatingDrawingBar';
import { FloatingWheelPicker, WheelPickerItem } from './components/FloatingWheelPicker';
import { DrawingsSheet } from './components/DrawingsSheet';
import { AnalysisHubSheet } from './components/AnalysisHubSheet';
import { DEFAULT_FAVORITE_DRAWING_IDS } from './data/drawingToolsCatalog';
import {
  SymbolPickerSheet,
  TimeframePickerSheet,
} from './components/BottomSheets';
import { IndicatorSettingsModal } from './components/IndicatorSettingsModal';
import { IndicatorSearchDialog } from './components/IndicatorSearchDialog';
import { CommunityTab, ExploreTab, ProfileTab, WatchlistTab } from './components/TabViews';
import {
  FountainPenIcon,
  HollowMoreIcon,
  IndicatorsActionIcon,
  MarketStatusBadges,
  NavChartIcon,
  NavCommunityIcon,
  NavExploreIcon,
  NavProfileIcon,
  NavWatchlistIcon,
  RedoActionIcon,
  SymbolBadge,
  TvEyeIcon,
  TvEyeOffIcon,
  UndoActionIcon,
} from './components/TradingIcons';

const TIMEFRAME_SECONDS: Record<TimeframeId, number> = {
  '1m': 60,
  '5m': 300,
  '15m': 900,
  '30m': 1800,
  '1h': 3600,
  '4h': 14400,
  '1D': 86400,
};

const CURRENCY_RATE: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  CHF: 0.88,
  USDT: 1,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTabId>('chart');
  const [activeSymbolId, setActiveSymbolId] = useState<SymbolId>('BTCUSD');
  const [timeframes, setTimeframes] = useState<Record<SymbolId, TimeframeId>>({
    XAUUSD: '5m',
    BTCUSD: '15m',
    MNQZ2026: '30m',
    MESZ2026: '15m',
    MGCZ2026: '15m',
    MYMZ2026: '15m',
    MCLF2027: '15m',
    NAS100: '15m',
  });
  const [currency, setCurrency] = useState<string>('USD');
  const [currencyMenuOpen, setCurrencyMenuOpen] = useState(false);

  const [indicators, setIndicators] = useState<IndicatorItem[]>(INITIAL_INDICATORS);
  const [legendExpanded, setLegendExpanded] = useState(true);
  const [openErrorId, setOpenErrorId] = useState<string | null>(null);
  const [selectedIndicatorId, setSelectedIndicatorId] = useState<string | null>(null);
  const [moreMenuIndicatorId, setMoreMenuIndicatorId] = useState<string | null>(null);
  const [editingIndicatorId, setEditingIndicatorId] = useState<string | null>(null);
  const [favoriteCatalogIds, setFavoriteCatalogIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('chartview_fav_indicators');
      if (saved) return JSON.parse(saved) as string[];
    } catch {
      // ignore storage errors
    }
    return ['cat-ema', 'cat-ut-bot'];
  });
  const [feedToast, setFeedToast] = useState<string | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressedRef = useRef(false);

  // Floating Wheel Picker state (Symbol or Timeframe long-press + slide)
  const [wheelMode, setWheelMode] = useState<'symbol' | 'timeframe' | null>(null);
  const [wheelIndex, setWheelIndex] = useState(1);
  const [isChartTransitioning, setIsChartTransitioning] = useState(false);
  const chartTransitionTimerRef = useRef<number | null>(null);
  const wheelPressRef = useRef<{
    timer: number | null;
    active: boolean;
    mode: 'symbol' | 'timeframe';
    startY: number;
    startIdx: number;
    currentIdx: number;
    lastY: number;
    lastT: number;
    velocity: number;
    raf: number | null;
  }>({
    timer: null,
    active: false,
    mode: 'symbol',
    startY: 0,
    startIdx: 0,
    currentIdx: 0,
    lastY: 0,
    lastT: 0,
    velocity: 0,
    raf: null,
  });

  const [showDrawingBar, setShowDrawingBar] = useState(true);
  const [drawingsSheetOpen, setDrawingsSheetOpen] = useState(false);
  const [favoriteDrawingIds, setFavoriteDrawingIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('chartview_fav_drawings');
      if (saved) return JSON.parse(saved) as string[];
    } catch {
      // ignore storage errors
    }
    return DEFAULT_FAVORITE_DRAWING_IDS;
  });
  const [keepDrawing, setKeepDrawing] = useState(false);
  const [drawingsLocked, setDrawingsLocked] = useState(false);
  const [hideMode, setHideMode] = useState<DrawingHideMode>('none');
  const [magnetMode, setMagnetMode] = useState<DrawingMagnetMode>('off');
  const [zoomSignal, setZoomSignal] = useState<{ id: number; dir: 1 | -1 } | null>(null);

  const [activeTool, setActiveTool] = useState<DrawingToolId>('cursor');
  const [drawings, setDrawings] = useState<DrawingObject[]>([]);
  const [redoStack, setRedoStack] = useState<DrawingObject[]>([]);

  const [autoScale, setAutoScale] = useState(true);
  const [logScale, setLogScale] = useState(false);
  const [useGradientBg, setUseGradientBg] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);

  const [countdowns, setCountdowns] = useState<Record<SymbolId, number>>({
    XAUUSD: INITIAL_SYMBOLS.XAUUSD.countdownSeconds,
    BTCUSD: INITIAL_SYMBOLS.BTCUSD.countdownSeconds,
    MNQZ2026: INITIAL_SYMBOLS.MNQZ2026.countdownSeconds,
    MESZ2026: INITIAL_SYMBOLS.MESZ2026.countdownSeconds,
    MGCZ2026: INITIAL_SYMBOLS.MGCZ2026.countdownSeconds,
    MYMZ2026: INITIAL_SYMBOLS.MYMZ2026.countdownSeconds,
    MCLF2027: INITIAL_SYMBOLS.MCLF2027.countdownSeconds,
    NAS100: INITIAL_SYMBOLS.NAS100.countdownSeconds,
  });

  const [hoverCandle, setHoverCandle] = useState<Candle | null>(null);

  // Bottom sheets
  const [symbolSheetOpen, setSymbolSheetOpen] = useState(false);
  const [timeframeSheetOpen, setTimeframeSheetOpen] = useState(false);
  const [indicatorsSheetOpen, setIndicatorsSheetOpen] = useState(false);
  const [optionsSheetOpen, setOptionsSheetOpen] = useState(false);

  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setFeedToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setFeedToast(null), 2400);
  };

  useEffect(() => {
    try {
      window.localStorage.setItem('chartview_fav_indicators', JSON.stringify(favoriteCatalogIds));
    } catch {
      // ignore storage errors
    }
  }, [favoriteCatalogIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem('chartview_fav_drawings', JSON.stringify(favoriteDrawingIds));
    } catch {
      // ignore storage errors
    }
  }, [favoriteDrawingIds]);

  // Live countdown ticker matching the 08:36 timer on the blue price tag
  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdowns((prev) => {
        const next = { ...prev };
        (Object.keys(next) as SymbolId[]).forEach((symId) => {
          next[symId] =
            next[symId] > 0 ? next[symId] - 1 : TIMEFRAME_SECONDS[timeframes[symId]];
        });
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timeframes]);

  // Derived active symbol converted if currency changed
  const baseSymbol = INITIAL_SYMBOLS[activeSymbolId];
  const rate = baseSymbol.currencies.includes(currency) ? CURRENCY_RATE[currency] ?? 1 : 1;
  const activeCurrency = baseSymbol.currencies.includes(currency) ? currency : baseSymbol.currency;

  const activeSymbol = useMemo(() => {
    if (rate === 1) return baseSymbol;
    return {
      ...baseSymbol,
      price: Number((baseSymbol.price * rate).toFixed(baseSymbol.decimals)),
      change: Number((baseSymbol.change * rate).toFixed(baseSymbol.decimals)),
      lastCloseBoxPrice: Number((baseSymbol.lastCloseBoxPrice * rate).toFixed(baseSymbol.decimals)),
      yMinDefault: baseSymbol.yMinDefault * rate,
      yMaxDefault: baseSymbol.yMaxDefault * rate,
      candles: baseSymbol.candles.map((c) => ({
        ...c,
        open: Number((c.open * rate).toFixed(baseSymbol.decimals)),
        high: Number((c.high * rate).toFixed(baseSymbol.decimals)),
        low: Number((c.low * rate).toFixed(baseSymbol.decimals)),
        close: Number((c.close * rate).toFixed(baseSymbol.decimals)),
      })),
    };
  }, [baseSymbol, rate]);

  // Compute wheel previous / current / next symbols
  const wheelIdx = SYMBOL_WHEEL_ORDER.indexOf(activeSymbolId);
  const prevSymId =
    SYMBOL_WHEEL_ORDER[(wheelIdx - 1 + SYMBOL_WHEEL_ORDER.length) % SYMBOL_WHEEL_ORDER.length];
  const nextSymId = SYMBOL_WHEEL_ORDER[(wheelIdx + 1) % SYMBOL_WHEEL_ORDER.length];

  const triggerChartTransition = () => {
    if (chartTransitionTimerRef.current) window.clearTimeout(chartTransitionTimerRef.current);
    setIsChartTransitioning(true);
    chartTransitionTimerRef.current = window.setTimeout(() => {
      setIsChartTransitioning(false);
    }, 260);
  };

  const handleSelectSymbol = (id: SymbolId) => {
    if (id !== activeSymbolId) {
      triggerChartTransition();
    }
    setActiveSymbolId(id);
    setHoverCandle(null);
    setOpenErrorId(null);
    setActiveTool('cursor');
    setActiveTab('chart');
  };

  const handleSelectTimeframe = (tf: TimeframeId) => {
    if (tf !== timeframes[activeSymbolId]) {
      triggerChartTransition();
    }
    setTimeframes((prev) => ({ ...prev, [activeSymbolId]: tf }));
    setCountdowns((prev) => ({
      ...prev,
      [activeSymbolId]: Math.min(TIMEFRAME_SECONDS[tf] - 1, Math.floor(TIMEFRAME_SECONDS[tf] * 0.57)),
    }));
    showToast(`${activeSymbolId} · ${tf} interval active`);
  };

  const handleToggleIndicator = (id: string) => {
    setIndicators((prev) =>
      prev.map((ind) => (ind.id === id ? { ...ind, visible: !ind.visible } : ind))
    );
  };

  const handleSaveIndicator = (updated: IndicatorItem) => {
    setIndicators((prev) => prev.map((ind) => (ind.id === updated.id ? updated : ind)));
    showToast(`Saved ${updated.fullName}`);
  };

  const handleRemoveIndicator = (id: string) => {
    const target = indicators.find((i) => i.id === id);
    setIndicators((prev) => prev.filter((ind) => ind.id !== id));
    if (selectedIndicatorId === id) setSelectedIndicatorId(null);
    if (moreMenuIndicatorId === id) setMoreMenuIndicatorId(null);
    if (openErrorId === id) setOpenErrorId(null);
    if (target) showToast(`Removed ${target.fullName}`);
  };

  const handleDuplicateIndicator = (id: string) => {
    const idx = indicators.findIndex((i) => i.id === id);
    if (idx === -1) return;
    const orig = indicators[idx];
    const copy: IndicatorItem = {
      ...orig,
      id: `${orig.kind}-${Date.now()}`,
      inputs: { ...orig.inputs },
      defaultInputs: { ...orig.defaultInputs },
      style: { ...orig.style },
      defaultStyle: { ...orig.defaultStyle },
      timeframeVisibility: { ...orig.timeframeVisibility },
    };
    const next = [...indicators];
    next.splice(idx + 1, 0, copy);
    setIndicators(next);
    setMoreMenuIndicatorId(null);
    showToast(`Duplicated ${orig.fullName}`);
  };

  const handleMoveIndicator = (id: string, dir: -1 | 1) => {
    const idx = indicators.findIndex((i) => i.id === id);
    const target = idx + dir;
    if (idx === -1 || target < 0 || target >= indicators.length) return;
    const next = [...indicators];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    setIndicators(next);
  };

  const handleResetIndicatorDefaults = (id: string) => {
    setIndicators((prev) =>
      prev.map((ind) => {
        if (ind.id !== id) return ind;
        const reset: IndicatorItem = {
          ...ind,
          inputs: { ...ind.defaultInputs },
          style: { ...ind.defaultStyle },
          timeframeVisibility: { ...ALL_TF_VISIBLE },
        };
        reset.displayLabel = formatIndicatorLabel(reset);
        return reset;
      })
    );
    setMoreMenuIndicatorId(null);
    showToast('Reset indicator to defaults');
  };

  const handleAddCatalogIndicator = (entry: IndicatorCatalogEntry) => {
    const created: IndicatorItem = {
      id: `${entry.kind}-${Date.now()}`,
      kind: entry.kind,
      displayLabel: entry.shortLabel,
      fullName: entry.title,
      visible: true,
      hasError: entry.hasError,
      errorMessage: entry.errorMessage,
      category: entry.category,
      inputs: { ...entry.defaultInputs },
      defaultInputs: { ...entry.defaultInputs },
      style: { ...entry.defaultStyle },
      defaultStyle: { ...entry.defaultStyle },
      timeframeVisibility: { ...ALL_TF_VISIBLE },
    };
    created.displayLabel = formatIndicatorLabel(created);
    setIndicators((prev) => [...prev, created]);
    setLegendExpanded(true);
    showToast(`Added ${entry.title}`);
  };

  const handleToggleFavorite = (catalogId: string) => {
    setFavoriteCatalogIds((prev) =>
      prev.includes(catalogId) ? prev.filter((id) => id !== catalogId) : [...prev, catalogId]
    );
  };

  const startLongPress = (id: string) => {
    longPressedRef.current = false;
    if (longPressTimerRef.current) window.clearTimeout(longPressTimerRef.current);
    longPressTimerRef.current = window.setTimeout(() => {
      longPressedRef.current = true;
      setSelectedIndicatorId(id);
      setOpenErrorId(null);
      setMoreMenuIndicatorId(null);
    }, 400);
  };

  const cancelLongPress = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const editingIndicator = editingIndicatorId
    ? indicators.find((i) => i.id === editingIndicatorId) ?? null
    : null;

  // Build floating wheel picker items matching screenshot icons & colors
  const symbolWheelItems: WheelPickerItem[] = useMemo(
    () =>
      SYMBOL_WHEEL_ORDER.map((id) => {
        const sym = INITIAL_SYMBOLS[id];
        return {
          id,
          label: sym.id,
          icon: <SymbolBadge type={sym.badgeType} size={22} />,
        };
      }),
    []
  );

  const timeframeWheelItems: WheelPickerItem[] = useMemo(
    () =>
      TIMEFRAMES.map((tf) => {
        const bg =
          tf === '1D'
            ? '#D9303E'
            : tf === '1h' || tf === '4h'
            ? '#056656'
            : '#1848CC';
        return {
          id: tf,
          label: tf,
          icon: (
            <span
              style={{ backgroundColor: bg }}
              className="inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-[9.5px] font-bold text-white tabular-nums"
            >
              {tf}
            </span>
          ),
        };
      }),
    []
  );

  const stopWheelMomentum = () => {
    if (wheelPressRef.current.raf !== null) {
      cancelAnimationFrame(wheelPressRef.current.raf);
      wheelPressRef.current.raf = null;
    }
  };

  const handleWheelPointerDown = (
    mode: 'symbol' | 'timeframe',
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    stopWheelMomentum();
    const wp = wheelPressRef.current;
    if (wp.timer) window.clearTimeout(wp.timer);

    const startIdx =
      mode === 'symbol'
        ? Math.max(0, SYMBOL_WHEEL_ORDER.indexOf(activeSymbolId))
        : Math.max(0, TIMEFRAMES.indexOf(timeframes[activeSymbolId]));

    wp.mode = mode;
    wp.active = false;
    wp.startY = e.clientY;
    wp.startIdx = startIdx;
    wp.currentIdx = startIdx;
    wp.lastY = e.clientY;
    wp.lastT = performance.now();
    wp.velocity = 0;

    e.currentTarget.setPointerCapture(e.pointerId);

    wp.timer = window.setTimeout(() => {
      wp.active = true;
      setWheelIndex(startIdx);
      setWheelMode(mode);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(12);
        } catch {
          // ignore
        }
      }
    }, 240);
  };

  const handleWheelPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const wp = wheelPressRef.current;
    if (!wp.active) return;

    const maxIdx =
      wp.mode === 'symbol' ? SYMBOL_WHEEL_ORDER.length - 1 : TIMEFRAMES.length - 1;
    const dy = e.clientY - wp.startY;
    // Slide down moves list down (highlights earlier items), slide up moves list up (highlights later items)
    const rawIdx = wp.startIdx - dy / 34;
    const clamped = Math.max(0, Math.min(maxIdx, rawIdx));

    const now = performance.now();
    const dt = Math.max(1, now - wp.lastT);
    wp.velocity = (wp.lastY - e.clientY) / dt;
    wp.lastY = e.clientY;
    wp.lastT = now;
    wp.currentIdx = clamped;
    setWheelIndex(clamped);
  };

  const handleWheelPointerUp = (mode: 'symbol' | 'timeframe') => {
    const wp = wheelPressRef.current;
    if (wp.timer) {
      window.clearTimeout(wp.timer);
      wp.timer = null;
    }

    if (wp.active) {
      wp.active = false;
      const maxIdx =
        mode === 'symbol' ? SYMBOL_WHEEL_ORDER.length - 1 : TIMEFRAMES.length - 1;
      // Add slight flick momentum projection for natural feel on quick swipe release
      const projected = Math.max(
        0,
        Math.min(maxIdx, wp.currentIdx + wp.velocity * 2.2)
      );
      const chosenIdx = Math.round(projected);

      if (mode === 'symbol') {
        const chosenSym = SYMBOL_WHEEL_ORDER[chosenIdx];
        if (chosenSym && chosenSym !== activeSymbolId) {
          handleSelectSymbol(chosenSym);
        }
      } else {
        const chosenTf = TIMEFRAMES[chosenIdx];
        if (chosenTf && chosenTf !== timeframes[activeSymbolId]) {
          handleSelectTimeframe(chosenTf);
        }
      }
      setWheelMode(null);
      return;
    }

    // Normal short tap: open full Symbol Search or Timeframe list
    if (mode === 'symbol') {
      setSymbolSheetOpen(true);
    } else {
      setTimeframeSheetOpen(true);
    }
  };

  const handleWheelScrollDelta = (deltaIndex: number) => {
    if (!wheelMode) return;
    const maxIdx =
      wheelMode === 'symbol' ? SYMBOL_WHEEL_ORDER.length - 1 : TIMEFRAMES.length - 1;
    setWheelIndex((prev) => {
      const next = Math.max(0, Math.min(maxIdx, prev + deltaIndex));
      wheelPressRef.current.currentIdx = next;
      return next;
    });
  };

  const handleAddDrawing = (drawing: DrawingObject) => {
    setDrawings((prev) => [...prev, drawing]);
    setRedoStack([]);
  };

  const handleRemoveDrawing = (id: string) => {
    setDrawings((prev) => prev.filter((d) => d.id !== id));
    showToast('Removed drawing');
  };

  const handleToggleFavoriteDrawing = (id: string) => {
    setFavoriteDrawingIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleUndo = () => {
    if (drawings.length === 0) return;
    const last = drawings[drawings.length - 1];
    setDrawings((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, last]);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const restored = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setDrawings((prev) => [...prev, restored]);
  };

  const isPositive = activeSymbol.change >= 0;

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-white text-[#131722]">
      {/* Active tab view */}
      {activeTab === 'chart' && (
        <div className="relative flex flex-1 flex-col overflow-hidden">
          {/* Interactive Candlestick Chart fills the entire upper workspace cleanly */}
          <div
            className="relative flex flex-1 flex-col overflow-hidden"
            onClick={() => {
              if (selectedIndicatorId || moreMenuIndicatorId || openErrorId || currencyMenuOpen) {
                setSelectedIndicatorId(null);
                setMoreMenuIndicatorId(null);
                setOpenErrorId(null);
                setCurrencyMenuOpen(false);
              }
            }}
          >
            <div
              className={`flex flex-1 flex-col overflow-hidden will-change-[filter,opacity,transform] transition-[filter,opacity,transform] duration-[260ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isChartTransitioning
                  ? 'blur-[5px] opacity-60 scale-[0.988]'
                  : wheelMode !== null
                  ? 'blur-[2.5px] opacity-85 scale-[0.994]'
                  : 'blur-0 opacity-100 scale-100'
              }`}
            >
              <CandlestickChart
                symbol={activeSymbol}
                activeTimeframe={timeframes[activeSymbolId]}
                indicators={indicators}
                activeTool={activeTool}
                drawings={drawings}
                onAddDrawing={handleAddDrawing}
                onRemoveDrawing={handleRemoveDrawing}
                onToolComplete={() => {
                  if (!keepDrawing || activeTool === 'measure') {
                    setActiveTool('cursor');
                  }
                }}
                countdownSeconds={countdowns[activeSymbolId]}
                autoScale={autoScale}
                onToggleAutoScale={() => setAutoScale((v) => !v)}
                onSetAutoScale={setAutoScale}
                logScale={logScale}
                onToggleLogScale={() => setLogScale((v) => !v)}
                useGradientBg={useGradientBg}
                onCrosshairChange={setHoverCandle}
                resetSignal={resetSignal}
                hideMode={hideMode}
                drawingsLocked={drawingsLocked}
                magnetMode={magnetMode}
                zoomSignal={zoomSignal}
              />
            </div>

            {/* Top Chart Overlay Header + Legend (floats seamlessly over top of chart gradient like screenshot) */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-20 px-[10px] pt-[8px]">
              {/* Row 1: Symbol icon, full name, live/continuous badges, USD selector */}
              <div className="flex items-center justify-between gap-2">
                <div className="pointer-events-auto flex min-w-0 items-center gap-[6px]">
                  <button
                    type="button"
                    onClick={() => setSymbolSheetOpen(true)}
                    className="flex min-w-0 items-center gap-[6px] rounded-md py-0.5 pr-1 hover:bg-black/5 transition-colors cursor-pointer"
                  >
                    <SymbolBadge type={activeSymbol.badgeType} size={20} />
                    <span className="truncate text-[16px] font-normal tracking-[-0.015em] text-[#131722] leading-[1.2]">
                      {activeSymbol.name}
                    </span>
                  </button>
                  <MarketStatusBadges
                    onClick={() =>
                      showToast('Continuous 24/7 spot feed · Real-time bar countdown active')
                    }
                  />
                </div>

                {/* Right USD dropdown */}
                <div className="pointer-events-auto relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setCurrencyMenuOpen((o) => !o)}
                    aria-label="Select display currency"
                    className="flex h-[27px] min-w-[56px] items-center justify-between gap-1.5 rounded-[4px] border border-[#E2E5EC] bg-white px-[8px] text-[12px] font-normal text-[#131722] hover:bg-[#F8F9FD] transition-colors cursor-pointer"
                  >
                    <span>{activeCurrency}</span>
                    <ChevronDown className="h-3.5 w-3.5 text-[#363A45]" strokeWidth={1.7} />
                  </button>
                  {currencyMenuOpen && (
                    <div
                      className="absolute right-0 top-[31px] z-30 w-[84px] rounded-md border border-[#E0E3EB] bg-white py-1 shadow-[0_4px_14px_rgba(19,23,34,0.12)]"
                    >
                      {baseSymbol.currencies.map((cur) => (
                        <button
                          key={cur}
                          type="button"
                          onClick={() => {
                            setCurrency(cur);
                            setCurrencyMenuOpen(false);
                          }}
                          className={`flex w-full items-center justify-between px-3 py-1.5 text-[12.5px] cursor-pointer ${
                            cur === activeCurrency
                              ? 'bg-[#E3ECFF] font-semibold text-[#1848CC]'
                              : 'text-[#131722] hover:bg-[#F3F4F6]'
                          }`}
                        >
                          {cur}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Row 2: Live Price & Change (or OHLC when inspecting with crosshair) */}
              <div className="mt-[2px] flex items-center">
                {hoverCandle ? (
                  <div className="inline-flex flex-wrap items-center gap-x-2 rounded bg-white/80 px-1 py-0.5 text-[12px] tabular-nums backdrop-blur-[1px]">
                    <span>
                      <span className="text-[#787B86]">O</span>{' '}
                      <span className="text-[#1848CC] font-medium">
                        {formatPrice(hoverCandle.open, activeSymbol.decimals)}
                      </span>
                    </span>
                    <span>
                      <span className="text-[#787B86]">H</span>{' '}
                      <span className="text-[#1848CC] font-medium">
                        {formatPrice(hoverCandle.high, activeSymbol.decimals)}
                      </span>
                    </span>
                    <span>
                      <span className="text-[#787B86]">L</span>{' '}
                      <span className="text-[#1848CC] font-medium">
                        {formatPrice(hoverCandle.low, activeSymbol.decimals)}
                      </span>
                    </span>
                    <span>
                      <span className="text-[#787B86]">C</span>{' '}
                      <span
                        className={`font-medium ${
                          hoverCandle.close >= hoverCandle.open
                            ? 'text-[#1848CC]'
                            : 'text-[#0F0F0F]'
                        }`}
                      >
                        {formatPrice(hoverCandle.close, activeSymbol.decimals)}
                      </span>
                    </span>
                  </div>
                ) : (
                  <span
                    className={`inline-block rounded-[2px] bg-white/65 px-[1px] text-[13.5px] font-normal tracking-[-0.01em] tabular-nums leading-[1.3] ${
                      isPositive ? 'text-[#1848CC]' : 'text-[#991F29]'
                    }`}
                  >
                    {formatPrice(activeSymbol.price, activeSymbol.decimals)}{' '}
                    {isPositive ? '+' : ''}
                    {formatPrice(activeSymbol.change, activeSymbol.decimals)} (
                    {isPositive ? '+' : ''}
                    {activeSymbol.changePercent.toFixed(2)}%)
                  </span>
                )}
              </div>

              {/* Rows 3..6: Indicator Legend Stack */}
              {legendExpanded && (
                <div className="mt-[4px] flex flex-col items-start gap-[3px]">
                  {indicators.map((ind, idx) => {
                    const isSelected = selectedIndicatorId === ind.id;
                    const tfVisible = ind.timeframeVisibility[timeframes[activeSymbolId]];
                    const effectivelyHidden = !ind.visible || !ind.style.showPlot || !tfVisible;
                    return (
                      <div
                        key={ind.id}
                        className="pointer-events-auto relative flex flex-col items-start max-w-[calc(100%-64px)]"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {isSelected ? (
                          <div className="relative z-30 flex h-[22px] items-center gap-[1px] rounded-[6px] border border-[#DDE1E8] bg-white px-[2px] shadow-[0_2px_8px_rgba(19,23,34,0.14)]">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedIndicatorId(null);
                                setMoreMenuIndicatorId(null);
                              }}
                              className="max-w-[116px] truncate pl-[3px] pr-[5px] text-left text-[12.5px] font-medium leading-none text-[#131722] cursor-pointer"
                              title={ind.fullName}
                            >
                              {ind.displayLabel}
                            </button>
                            <button
                              type="button"
                              title={ind.visible ? 'Hide' : 'Show'}
                              aria-label={ind.visible ? 'Hide indicator' : 'Show indicator'}
                              onClick={() => handleToggleIndicator(ind.id)}
                              className="flex h-[20px] w-[24px] items-center justify-center rounded-[5px] text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
                            >
                              {ind.visible ? (
                                <TvEyeIcon className="h-[15px] w-[15px]" />
                              ) : (
                                <TvEyeOffIcon className="h-[15px] w-[15px]" />
                              )}
                            </button>
                            <button
                              type="button"
                              title="Settings"
                              aria-label="Indicator settings"
                              onClick={() => {
                                setEditingIndicatorId(ind.id);
                                setSelectedIndicatorId(null);
                                setMoreMenuIndicatorId(null);
                              }}
                              className="flex h-[20px] w-[24px] items-center justify-center rounded-[5px] text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
                            >
                              <Settings className="h-[14px] w-[14px]" strokeWidth={1.85} />
                            </button>
                            <button
                              type="button"
                              title="Remove"
                              aria-label="Remove indicator"
                              onClick={() => handleRemoveIndicator(ind.id)}
                              className="flex h-[20px] w-[24px] items-center justify-center rounded-[5px] text-[#991F29] hover:bg-[#F4DEDF]/55 cursor-pointer"
                            >
                              <Trash2 className="h-[14px] w-[14px]" strokeWidth={1.85} />
                            </button>
                            <button
                              type="button"
                              title="More"
                              aria-label="More indicator actions"
                              onClick={() =>
                                setMoreMenuIndicatorId((cur) => (cur === ind.id ? null : ind.id))
                              }
                              className={`flex h-[20px] w-[24px] items-center justify-center rounded-[5px] text-[#131722] hover:bg-[#F3F4F6] cursor-pointer ${
                                moreMenuIndicatorId === ind.id ? 'bg-[#F0F3FA]' : ''
                              }`}
                            >
                              <MoreHorizontal className="h-[15px] w-[15px]" strokeWidth={2} />
                            </button>

                            {/* Contextual More menu (⋯) */}
                            {moreMenuIndicatorId === ind.id && (
                              <div className="absolute right-0 top-[28px] z-40 w-[184px] rounded-[10px] border border-[#E0E3EB] bg-white py-1 shadow-[0_8px_24px_rgba(19,23,34,0.16)]">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMoreMenuIndicatorId(null);
                                    setSelectedIndicatorId(null);
                                    showToast(`Alert created for ${ind.fullName}`);
                                  }}
                                  className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[12.5px] text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
                                >
                                  <Bell className="h-3.5 w-3.5 text-[#787B86]" />
                                  Add alert
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDuplicateIndicator(ind.id)}
                                  className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[12.5px] text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
                                >
                                  <Copy className="h-3.5 w-3.5 text-[#787B86]" />
                                  Duplicate
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={() => handleMoveIndicator(ind.id, -1)}
                                  className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[12.5px] text-[#131722] hover:bg-[#F3F4F6] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                                >
                                  <ArrowUp className="h-3.5 w-3.5 text-[#787B86]" />
                                  Move up
                                </button>
                                <button
                                  type="button"
                                  disabled={idx === indicators.length - 1}
                                  onClick={() => handleMoveIndicator(ind.id, 1)}
                                  className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[12.5px] text-[#131722] hover:bg-[#F3F4F6] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                                >
                                  <ArrowDown className="h-3.5 w-3.5 text-[#787B86]" />
                                  Move down
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleResetIndicatorDefaults(ind.id)}
                                  className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-[12.5px] text-[#131722] hover:bg-[#F3F4F6] cursor-pointer border-t border-[#F0F3FA] mt-0.5 pt-2"
                                >
                                  <RotateCcw className="h-3.5 w-3.5 text-[#787B86]" />
                                  Reset defaults
                                </button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="flex items-center gap-[10px] max-w-full">
                            <button
                              type="button"
                              onClick={() => {
                                if (longPressedRef.current) {
                                  longPressedRef.current = false;
                                  return;
                                }
                                setSelectedIndicatorId(ind.id);
                                setMoreMenuIndicatorId(null);
                                setOpenErrorId(null);
                              }}
                              onPointerDown={() => startLongPress(ind.id)}
                              onPointerUp={cancelLongPress}
                              onPointerLeave={cancelLongPress}
                              onPointerCancel={cancelLongPress}
                              className={`truncate rounded-[3px] px-[2px] -mx-[1px] text-left text-[13.5px] leading-[1.38] tracking-[-0.01em] transition-colors cursor-pointer bg-white/55 hover:bg-white/85 ${
                                ind.hasError && tfVisible
                                  ? 'text-[#131722] font-normal'
                                  : !effectivelyHidden
                                  ? 'text-[#131722] font-medium'
                                  : 'text-[#9DA1AB] font-normal'
                              }`}
                              title={ind.fullName}
                            >
                              {ind.displayLabel}
                            </button>

                            {ind.hasError ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenErrorId((cur) => (cur === ind.id ? null : ind.id));
                                  setSelectedIndicatorId(null);
                                  setMoreMenuIndicatorId(null);
                                }}
                                aria-label="Inspect indicator alert"
                                className="flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full bg-[#F4DEDF] text-[12px] font-bold text-[#991F29] hover:brightness-95 transition cursor-pointer"
                              >
                                !
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleToggleIndicator(ind.id)}
                                aria-label={ind.visible ? `Hide ${ind.displayLabel}` : `Show ${ind.displayLabel}`}
                                className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded text-[#131722] hover:bg-black/5 transition-colors cursor-pointer"
                              >
                                {ind.visible ? (
                                  <TvEyeIcon className="h-[17px] w-[17px]" />
                                ) : (
                                  <TvEyeOffIcon className="h-[17px] w-[17px]" />
                                )}
                              </button>
                            )}
                          </div>
                        )}

                        {ind.hasError && openErrorId === ind.id && ind.errorMessage && (
                          <div className="absolute left-0 top-[24px] z-30 w-[280px] rounded-lg border border-[#F4DEDF] bg-white p-2.5 text-[11.5px] leading-snug text-[#131722] shadow-[0_6px_18px_rgba(19,23,34,0.14)]">
                            <div className="font-semibold text-[#991F29] mb-1">
                              {ind.fullName}
                            </div>
                            <p className="text-[#4B5563]">{ind.errorMessage}</p>
                            <button
                              type="button"
                              onClick={() => {
                                setOpenErrorId(null);
                                setEditingIndicatorId(ind.id);
                              }}
                              className="mt-2 inline-flex items-center gap-1 rounded-md bg-[#F0F3FA] px-2.5 py-1 text-[11.5px] font-medium text-[#131722] hover:bg-[#E2E6F0] cursor-pointer"
                            >
                              <Settings className="h-3 w-3" />
                              Open settings
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Collapse / Expand indicator legend button */}
              <div className="pointer-events-auto mt-[4px]">
                <button
                  type="button"
                  onClick={() => {
                    setLegendExpanded((e) => !e);
                    setOpenErrorId(null);
                    setSelectedIndicatorId(null);
                    setMoreMenuIndicatorId(null);
                  }}
                  aria-label={legendExpanded ? 'Collapse indicators' : 'Expand indicators'}
                  className="flex h-[21px] w-[26px] items-center justify-center rounded-[4px] border border-[#DCDCDC] bg-white/95 text-[#131722] hover:bg-white transition-colors cursor-pointer"
                >
                  {legendExpanded ? (
                    <ChevronUp className="h-3.5 w-3.5" strokeWidth={2} />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" strokeWidth={2} />
                  )}
                </button>
              </div>
            </div>

            {/* Subtle transient notification toast */}
            {feedToast && (
              <div className="pointer-events-none absolute left-1/2 top-[60px] z-30 -translate-x-1/2 rounded-md bg-[#131722]/90 px-3 py-1.5 text-[11.5px] font-medium text-white shadow-md whitespace-nowrap">
                {feedToast}
              </div>
            )}

            {/* Floating Favorite Drawing Toolbar */}
            <FloatingDrawingBar
              visible={showDrawingBar}
              activeTool={activeTool}
              onSelectTool={(tool) => setActiveTool(tool)}
              favoriteIds={favoriteDrawingIds}
            />

            {/* Animated Floating Vertical Wheel Picker — centered in the exact middle of the chart */}
            <FloatingWheelPicker
              open={wheelMode !== null}
              items={wheelMode === 'timeframe' ? timeframeWheelItems : symbolWheelItems}
              scrollIndex={wheelIndex}
              width={wheelMode === 'timeframe' ? 128 : 172}
              onWheelDelta={handleWheelScrollDelta}
              onSelect={(id) => {
                if (wheelMode === 'symbol') handleSelectSymbol(id as SymbolId);
                else if (wheelMode === 'timeframe') handleSelectTimeframe(id as TimeframeId);
                setWheelMode(null);
              }}
              onClose={() => setWheelMode(null)}
            />
          </div>

          {/* Symbol Wheel / Timeframe / Actions Strip (exact match to zoomed TradingView bottom bar) */}
          <div className="relative flex h-[56px] shrink-0 items-center justify-between bg-white pl-[12px] pr-[6px] overflow-hidden border-t border-[#F4F5F8]">
            {/* Left vertical drum wheel: faded prev symbol above, bold active middle, faded next below */}
            <div className="relative flex h-full w-[144px] shrink-0 items-center overflow-hidden">
              {/* Previous faded row */}
              <button
                type="button"
                onClick={() => handleSelectSymbol(prevSymId)}
                className="absolute top-[-3px] left-0 flex w-full items-center text-[13.5px] leading-none text-[#C8CBD3] hover:text-[#787B86] transition-colors cursor-pointer"
              >
                <span className="w-[74px] text-left truncate">{prevSymId}</span>
                <span className="text-left pl-1">{timeframes[prevSymId]}</span>
              </button>

              {/* Active center row — normal tap opens sheet, long-press + slide scrubs floating wheel picker */}
              <div className="flex w-full items-center text-[15px] font-medium text-[#131722] leading-none">
                <button
                  type="button"
                  onPointerDown={(e) => handleWheelPointerDown('symbol', e)}
                  onPointerMove={handleWheelPointerMove}
                  onPointerUp={() => handleWheelPointerUp('symbol')}
                  onPointerCancel={() => {
                    if (wheelPressRef.current.timer) {
                      window.clearTimeout(wheelPressRef.current.timer);
                      wheelPressRef.current.timer = null;
                    }
                    wheelPressRef.current.active = false;
                    setWheelMode(null);
                  }}
                  aria-label="Symbol selector (tap for search, hold and slide to quick switch)"
                  className="w-[74px] truncate text-left py-1.5 hover:text-[#1848CC] transition-colors cursor-pointer touch-none"
                >
                  {activeSymbolId}
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => handleWheelPointerDown('timeframe', e)}
                  onPointerMove={handleWheelPointerMove}
                  onPointerUp={() => handleWheelPointerUp('timeframe')}
                  onPointerCancel={() => {
                    if (wheelPressRef.current.timer) {
                      window.clearTimeout(wheelPressRef.current.timer);
                      wheelPressRef.current.timer = null;
                    }
                    wheelPressRef.current.active = false;
                    setWheelMode(null);
                  }}
                  aria-label="Timeframe selector (tap for list, hold and slide to quick switch)"
                  className="px-1 py-1.5 text-left hover:text-[#1848CC] transition-colors cursor-pointer touch-none"
                >
                  {timeframes[activeSymbolId]}
                </button>
              </div>

              {/* Next faded row */}
              <button
                type="button"
                onClick={() => handleSelectSymbol(nextSymId)}
                className="absolute bottom-[-3px] left-0 flex w-full items-center text-[13.5px] leading-none text-[#C8CBD3] hover:text-[#787B86] transition-colors cursor-pointer"
              >
                <span className="w-[74px] text-left truncate">{nextSymId}</span>
                <span className="text-left pl-1">{timeframes[nextSymId]}</span>
              </button>
            </div>

            {/* Action icons: Drawing pen, Indicators, More (...), divider, Undo, Redo */}
            <div className="flex flex-1 items-center justify-end gap-[2px] min-[390px]:gap-[6px] sm:gap-2">
              <button
                type="button"
                onClick={() => setDrawingsSheetOpen(true)}
                aria-label="Open drawing tools"
                aria-pressed={drawingsSheetOpen || activeTool !== 'cursor'}
                className={`flex h-[42px] w-[42px] items-center justify-center rounded-lg transition-colors cursor-pointer ${
                  drawingsSheetOpen || activeTool !== 'cursor'
                    ? 'bg-[#F0F1F4] text-[#131722]'
                    : 'text-[#131722]'
                } hover:bg-[#F3F4F6]`}
              >
                <FountainPenIcon className="h-[25px] w-[25px]" />
              </button>

              <button
                type="button"
                onClick={() => setIndicatorsSheetOpen(true)}
                aria-label="Manage indicators"
                className="flex h-[42px] w-[42px] items-center justify-center rounded-lg text-[#131722] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
              >
                <IndicatorsActionIcon className="h-[26px] w-[26px]" />
              </button>

              <button
                type="button"
                onClick={() => setOptionsSheetOpen(true)}
                aria-label="Chart options"
                className="flex h-[42px] w-[38px] items-center justify-center rounded-lg text-[#131722] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
              >
                <HollowMoreIcon className="h-[23px] w-[23px]" />
              </button>

              <span className="mx-[3px] h-[24px] w-px bg-[#ECEEF2]" aria-hidden="true" />

              <button
                type="button"
                onClick={handleUndo}
                aria-label="Undo drawing"
                className="flex h-[42px] w-[34px] items-center justify-center rounded-lg text-[#131722] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
              >
                <UndoActionIcon className="h-[21px] w-[21px]" />
              </button>

              <button
                type="button"
                onClick={handleRedo}
                disabled={redoStack.length === 0}
                aria-label="Redo drawing"
                className="flex h-[42px] w-[30px] items-center justify-center rounded-lg text-[#C6C9D0] disabled:opacity-90 enabled:text-[#131722] enabled:hover:bg-[#F3F4F6] enabled:cursor-pointer"
              >
                <RedoActionIcon className="h-[21px] w-[21px]" />
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'watchlist' && <WatchlistTab onOpenSymbol={handleSelectSymbol} />}
      {activeTab === 'explore' && <ExploreTab onOpenSymbol={handleSelectSymbol} />}
      {activeTab === 'community' && <CommunityTab onOpenSymbol={handleSelectSymbol} />}
      {activeTab === 'profile' && (
        <ProfileTab
          useGradientBg={useGradientBg}
          onToggleGradient={() => setUseGradientBg((v) => !v)}
          onOpenChart={() => {
            setActiveTab('chart');
            setIndicatorsSheetOpen(true);
          }}
        />
      )}

      {/* Persistent 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Main navigation"
        className="grid h-[58px] shrink-0 grid-cols-5 items-center border-t border-[#ECEEF2] bg-white pb-safe"
      >
        {(
          [
            { id: 'watchlist', label: 'Watchlist', icon: NavWatchlistIcon },
            { id: 'chart', label: 'Chart', icon: NavChartIcon },
            { id: 'explore', label: 'Explore', icon: NavExploreIcon },
            { id: 'community', label: 'Community', icon: NavCommunityIcon },
            { id: 'profile', label: 'Profile', icon: NavProfileIcon },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          const IconComp = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className="flex h-full flex-col items-center justify-center gap-[3px] active:opacity-75 transition-opacity cursor-pointer"
            >
              <IconComp active={isActive} />
              <span
                className={`text-[10.5px] leading-none tracking-[-0.01em] ${
                  isActive ? 'font-semibold text-[#131722]' : 'font-normal text-[#131722]'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Sheets */}
      <SymbolPickerSheet
        open={symbolSheetOpen}
        onClose={() => setSymbolSheetOpen(false)}
        symbols={INITIAL_SYMBOLS}
        activeSymbol={activeSymbolId}
        onSelectSymbol={handleSelectSymbol}
      />
      <TimeframePickerSheet
        open={timeframeSheetOpen}
        onClose={() => setTimeframeSheetOpen(false)}
        activeTimeframe={timeframes[activeSymbolId]}
        onSelectTimeframe={handleSelectTimeframe}
      />
      <IndicatorSearchDialog
        open={indicatorsSheetOpen}
        onClose={() => setIndicatorsSheetOpen(false)}
        activeIndicators={indicators}
        favoriteIds={favoriteCatalogIds}
        onToggleFavorite={handleToggleFavorite}
        onAddIndicator={handleAddCatalogIndicator}
        onToggleActiveVisibility={handleToggleIndicator}
        onOpenSettings={(ind) => setEditingIndicatorId(ind.id)}
        onRemoveIndicator={handleRemoveIndicator}
      />
      <IndicatorSettingsModal
        indicator={editingIndicator}
        onClose={() => setEditingIndicatorId(null)}
        onSave={handleSaveIndicator}
      />
      <DrawingsSheet
        open={drawingsSheetOpen}
        onClose={() => setDrawingsSheetOpen(false)}
        activeTool={activeTool}
        onSelectTool={(tool) => {
          setActiveTool(tool);
          if (tool === 'measure') {
            showToast('Drag on chart to measure price & bars');
          } else if (tool === 'eraser') {
            showToast('Tap a drawing to erase it');
          }
        }}
        onSelectNonInteractiveTool={(label) => showToast(`${label} selected`)}
        favoriteIds={favoriteDrawingIds}
        onToggleFavorite={handleToggleFavoriteDrawing}
        showFavoritesBar={showDrawingBar}
        onToggleShowFavoritesBar={() => setShowDrawingBar((v) => !v)}
        keepDrawing={keepDrawing}
        onToggleKeepDrawing={() => {
          setKeepDrawing((v) => {
            showToast(!v ? 'Keep drawing enabled' : 'Keep drawing disabled');
            return !v;
          });
        }}
        hideMode={hideMode}
        onSetHideMode={(mode) => {
          setHideMode(mode);
          if (mode === 'none') showToast('All objects visible');
          else if (mode === 'drawings') showToast('Drawings hidden');
          else if (mode === 'indicators') showToast('Indicators hidden');
          else if (mode === 'positions') showToast('Positions hidden');
          else showToast('All drawings & indicators hidden');
        }}
        drawingsLocked={drawingsLocked}
        onToggleLockDrawings={() => {
          setDrawingsLocked((v) => {
            showToast(!v ? 'All drawings locked' : 'Drawings unlocked');
            return !v;
          });
        }}
        magnetMode={magnetMode}
        onSetMagnetMode={(mode) => {
          setMagnetMode(mode);
          showToast(
            mode === 'off'
              ? 'Magnet disabled'
              : mode === 'weak'
              ? 'Weak magnet enabled'
              : 'Strong magnet enabled'
          );
        }}
        drawingsCount={drawings.length}
        indicatorsCount={indicators.length}
        onRemoveDrawings={() => {
          setDrawings([]);
          setRedoStack([]);
          showToast('Removed all drawings');
        }}
        onRemoveIndicators={() => {
          setIndicators([]);
          setSelectedIndicatorId(null);
          setMoreMenuIndicatorId(null);
          setOpenErrorId(null);
          showToast('Removed all indicators');
        }}
        onRemoveAllObjects={() => {
          setDrawings([]);
          setRedoStack([]);
          setIndicators([]);
          setSelectedIndicatorId(null);
          setMoreMenuIndicatorId(null);
          setOpenErrorId(null);
          showToast('Removed all objects');
        }}
        onZoomIn={() => setZoomSignal({ id: Date.now(), dir: 1 })}
        onZoomOut={() => setZoomSignal({ id: Date.now(), dir: -1 })}
      />
      <AnalysisHubSheet
        open={optionsSheetOpen}
        onClose={() => setOptionsSheetOpen(false)}
        symbol={activeSymbol}
        activeTimeframe={timeframes[activeSymbolId]}
        indicators={indicators}
        drawings={drawings}
        useGradientBg={useGradientBg}
        onToggleGradient={() => {
          setUseGradientBg((v) => {
            showToast(!v ? 'Gradient background enabled' : 'Solid background enabled');
            return !v;
          });
        }}
        onToggleIndicator={handleToggleIndicator}
        onRemoveIndicator={handleRemoveIndicator}
        onRemoveDrawing={handleRemoveDrawing}
        onClearDrawings={() => {
          setDrawings([]);
          setRedoStack([]);
          showToast('Cleared all drawings');
        }}
        onResetChart={() => {
          setAutoScale(true);
          setLogScale(false);
          setResetSignal((n) => n + 1);
          showToast('Chart scale reset');
        }}
        onOpenIndicators={() => setIndicatorsSheetOpen(true)}
        onOpenCompare={() => setSymbolSheetOpen(true)}
        onActionToast={showToast}
      />
    </div>
  );
}
