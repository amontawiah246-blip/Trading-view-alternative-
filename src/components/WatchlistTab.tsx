import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownUp,
  Check,
  Menu,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { SymbolId } from '../types/chart';

type FlagColor = 'none' | 'red' | 'blue' | 'green' | 'orange' | 'purple';

const FLAG_HEX: Record<Exclude<FlagColor, 'none'>, string> = {
  red: '#F7525F',
  blue: '#2962FF',
  green: '#089981',
  orange: '#FF9800',
  purple: '#9C27B0',
};

const FLAG_CYCLE: FlagColor[] = ['red', 'none', 'blue', 'green', 'orange', 'purple'];

type BadgeKind =
  | 'nas100'
  | 'us500'
  | 'gold'
  | 'silver'
  | 'us30'
  | 'usoil'
  | 'xalusd'
  | 'uk100'
  | 'eurusd'
  | 'btc'
  | 'eth'
  | 'gbpusd'
  | 'es';

interface WatchRowItem {
  id: string;
  ticker: string;
  description: string;
  priceMain: string;
  priceSup?: string;
  change: string;
  changePct: string;
  changeNum: number;
  changePctNum: number;
  isPositive: boolean;
  badge: BadgeKind;
  selectableSymbol?: SymbolId;
}

interface WatchlistCollection {
  id: string;
  name: string;
  itemIds: string[];
}

const ALL_WATCH_CATALOG: WatchRowItem[] = [
  {
    id: 'NAS100',
    ticker: 'NAS100',
    description: 'US Tech 100 Index',
    priceMain: '27,402.27',
    change: '-503.63',
    changePct: '-1.8%',
    changeNum: -503.63,
    changePctNum: -1.8,
    isPositive: false,
    badge: 'nas100',
    selectableSymbol: 'NAS100',
  },
  {
    id: 'US500',
    ticker: 'US500',
    description: 'US 500 Index',
    priceMain: '7,302.47',
    change: '-53.59',
    changePct: '-0.73%',
    changeNum: -53.59,
    changePctNum: -0.73,
    isPositive: false,
    badge: 'us500',
    selectableSymbol: 'MESZ2026',
  },
  {
    id: 'GOLD',
    ticker: 'GOLD',
    description: 'Gold',
    priceMain: '3,595.350',
    change: '-22.180',
    changePct: '-0.61%',
    changeNum: -22.18,
    changePctNum: -0.61,
    isPositive: false,
    badge: 'gold',
    selectableSymbol: 'XAUUSD',
  },
  {
    id: 'SILVER',
    ticker: 'SILVER',
    description: 'Silver',
    priceMain: '41.273',
    priceSup: '0',
    change: '-0.7936',
    changePct: '-1.89%',
    changeNum: -0.7936,
    changePctNum: -1.89,
    isPositive: false,
    badge: 'silver',
    selectableSymbol: 'MGCZ2026',
  },
  {
    id: 'XAGGBP',
    ticker: 'XAGGBP',
    description: 'Silver/GBP',
    priceMain: '32.2911',
    priceSup: '2',
    change: '-0.67162',
    changePct: '-2.04%',
    changeNum: -0.67162,
    changePctNum: -2.04,
    isPositive: false,
    badge: 'silver',
  },
  {
    id: 'XAGAUD',
    ticker: 'XAGAUD',
    description: 'Silver/AUD',
    priceMain: '63.5168',
    priceSup: '6',
    change: '-1.34976',
    changePct: '-2.08%',
    changeNum: -1.34976,
    changePctNum: -2.08,
    isPositive: false,
    badge: 'silver',
  },
  {
    id: 'XAGEUR',
    ticker: 'XAGEUR',
    description: 'Silver/EUR',
    priceMain: '38.5956',
    priceSup: '0',
    change: '-0.75656',
    changePct: '-1.92%',
    changeNum: -0.75656,
    changePctNum: -1.92,
    isPositive: false,
    badge: 'silver',
  },
  {
    id: 'US30',
    ticker: 'US30',
    description: 'US Wall Street 30 Index',
    priceMain: '49,763.9',
    change: '-126.1',
    changePct: '-0.25%',
    changeNum: -126.1,
    changePctNum: -0.25,
    isPositive: false,
    badge: 'us30',
    selectableSymbol: 'MYMZ2026',
  },
  {
    id: 'SPX500USD',
    ticker: 'SPX500USD',
    description: 'US SPX 500',
    priceMain: '7,302.9',
    change: '-53.7',
    changePct: '-0.73%',
    changeNum: -53.7,
    changePctNum: -0.73,
    isPositive: false,
    badge: 'us500',
    selectableSymbol: 'MESZ2026',
  },
  {
    id: 'USOIL',
    ticker: 'USOIL',
    description: 'Crude Oil Spot',
    priceMain: '84.415',
    change: '+2.725',
    changePct: '+3.34%',
    changeNum: 2.725,
    changePctNum: 3.34,
    isPositive: true,
    badge: 'usoil',
    selectableSymbol: 'MCLF2027',
  },
  {
    id: 'XALUSD',
    ticker: 'XALUSD',
    description: 'Aluminium vs US Dollar',
    priceMain: '2,680.350',
    change: '-32.950',
    changePct: '-1.21%',
    changeNum: -32.95,
    changePctNum: -1.21,
    isPositive: false,
    badge: 'xalusd',
  },
  {
    id: 'UK100',
    ticker: 'UK100',
    description: 'UK 100 Index',
    priceMain: '10,806.85',
    change: '+20.83',
    changePct: '+0.19%',
    changeNum: 20.83,
    changePctNum: 0.19,
    isPositive: true,
    badge: 'uk100',
  },
  {
    id: 'EURUSD',
    ticker: 'EURUSD',
    description: 'Euro vs US Dollar',
    priceMain: '1.0694',
    priceSup: '4',
    change: '-0.00041',
    changePct: '-0.04%',
    changeNum: -0.00041,
    changePctNum: -0.04,
    isPositive: false,
    badge: 'eurusd',
  },
  // Extra searchable symbols users can add
  {
    id: 'BTCUSD',
    ticker: 'BTCUSD',
    description: 'Bitcoin / U.S. Dollar',
    priceMain: '45,448.15',
    change: '+452.16',
    changePct: '+1.00%',
    changeNum: 452.16,
    changePctNum: 1.0,
    isPositive: true,
    badge: 'btc',
    selectableSymbol: 'BTCUSD',
  },
  {
    id: 'MNQZ2026',
    ticker: 'MNQZ2026',
    description: 'Micro E-mini Nasdaq-100',
    priceMain: '21,842.50',
    change: '-118.25',
    changePct: '-0.54%',
    changeNum: -118.25,
    changePctNum: -0.54,
    isPositive: false,
    badge: 'nas100',
    selectableSymbol: 'MNQZ2026',
  },
  {
    id: 'ETHUSD',
    ticker: 'ETHUSD',
    description: 'Ethereum / U.S. Dollar',
    priceMain: '2,418.60',
    change: '+38.20',
    changePct: '+1.61%',
    changeNum: 38.2,
    changePctNum: 1.61,
    isPositive: true,
    badge: 'eth',
  },
  {
    id: 'GBPUSD',
    ticker: 'GBPUSD',
    description: 'British Pound / US Dollar',
    priceMain: '1.2694',
    priceSup: '2',
    change: '+0.0038',
    changePct: '+0.30%',
    changeNum: 0.0038,
    changePctNum: 0.3,
    isPositive: true,
    badge: 'gbpusd',
  },
  {
    id: 'ES1!',
    ticker: 'ES1!',
    description: 'E-mini S&P 500 Futures',
    priceMain: '5,972.25',
    change: '+24.50',
    changePct: '+0.41%',
    changeNum: 24.5,
    changePctNum: 0.41,
    isPositive: true,
    badge: 'es',
    selectableSymbol: 'MESZ2026',
  },
];

const CATALOG_MAP = new Map<string, WatchRowItem>(ALL_WATCH_CATALOG.map((item) => [item.id, item]));

const DEFAULT_WATCHLIST_IDS = [
  'NAS100',
  'US500',
  'GOLD',
  'SILVER',
  'XAGGBP',
  'XAGAUD',
  'XAGEUR',
  'US30',
  'SPX500USD',
  'USOIL',
  'XALUSD',
  'UK100',
  'EURUSD',
];

const DEFAULT_FLAGS: Record<string, FlagColor> = DEFAULT_WATCHLIST_IDS.reduce(
  (acc, id) => {
    acc[id] = 'red';
    return acc;
  },
  {} as Record<string, FlagColor>
);

const STORAGE_KEY = 'chartview_watchlists_v1';

interface PersistedWatchState {
  lists: WatchlistCollection[];
  activeListId: string;
  flags: Record<string, FlagColor>;
}

function loadWatchState(): PersistedWatchState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedWatchState;
      if (Array.isArray(parsed.lists) && parsed.lists.length > 0 && parsed.activeListId) {
        return {
          lists: parsed.lists,
          activeListId: parsed.activeListId,
          flags: parsed.flags ?? DEFAULT_FLAGS,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    lists: [
      {
        id: 'default-watchlist',
        name: 'Watchlist',
        itemIds: [...DEFAULT_WATCHLIST_IDS],
      },
    ],
    activeListId: 'default-watchlist',
    flags: { ...DEFAULT_FLAGS },
  };
}

// Left-edge TradingView ribbon bookmark flag icon pointing right
const RowFlagRibbon: React.FC<{ color: FlagColor }> = ({ color }) => {
  if (color === 'none') {
    return <span className="inline-block h-[18px] w-[10px] shrink-0" />;
  }
  return (
    <svg
      width="11"
      height="19"
      viewBox="0 0 11 19"
      className="block shrink-0"
      aria-hidden="true"
    >
      <path d="M0 0H11L7.8 9.5L11 19H0V0Z" fill={FLAG_HEX[color]} />
    </svg>
  );
};

// Chip flag bookmark icon matching the light-gray rounded chip in the list selector bar
const HeaderFlagChipIcon: React.FC<{ color?: string }> = ({ color = '#F7525F' }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 4H19L15.2 12L19 20H5V4Z" fill={color} />
  </svg>
);

// Crisp circular badges matching Screenshot_20261222-163519_916c6831.png
const WatchlistBadge: React.FC<{ badge: BadgeKind }> = ({ badge }) => {
  switch (badge) {
    case 'nas100':
      return (
        <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#0091B5] text-white font-semibold text-[15px] tracking-[-0.04em] leading-none">
          100
        </div>
      );
    case 'us500':
      return (
        <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#B80B30] text-white font-semibold text-[15px] tracking-[-0.04em] leading-none">
          500
        </div>
      );
    case 'us30':
      return (
        <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#00A5DB] text-white font-semibold text-[16px] tracking-[-0.03em] leading-none">
          30
        </div>
      );
    case 'uk100':
      return (
        <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#356994] text-white font-semibold text-[15px] tracking-[-0.04em] leading-none">
          100
        </div>
      );
    case 'gold':
      return (
        <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#D4A008]">
          <svg width="24" height="18" viewBox="0 0 26 18" fill="none" aria-hidden="true">
            <path d="M8.5 2h9l1.6 6.2H6.9L8.5 2Z" fill="#FFFFFF" />
            <path d="M3.2 10h9l1.5 6H1.7l1.5-6Z" fill="#FFFFFF" />
            <path d="M13.8 10h9l1.5 6h-12l1.5-6Z" fill="#FFFFFF" />
          </svg>
        </div>
      );
    case 'silver':
      return (
        <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#A9AEB8]">
          <svg width="24" height="18" viewBox="0 0 26 18" fill="none" aria-hidden="true">
            <path d="M8.5 2h9l1.6 6.2H6.9L8.5 2Z" fill="#FFFFFF" />
            <path d="M3.2 10h9l1.5 6H1.7l1.5-6Z" fill="#FFFFFF" />
            <path d="M13.8 10h9l1.5 6h-12l1.5-6Z" fill="#FFFFFF" />
          </svg>
        </div>
      );
    case 'usoil':
      return (
        <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#0F0F0F]">
          <svg width="16" height="21" viewBox="0 0 18 24" fill="none" aria-hidden="true">
            <path
              d="M9 2.2C9 2.2 2.5 10.6 2.5 15.2a6.5 6.5 0 0 0 13 0C15.5 10.6 9 2.2 9 2.2Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>
      );
    case 'xalusd':
      return (
        <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#A9AEB8]">
          <svg width="20" height="20" viewBox="0 0 22 22" fill="none" aria-hidden="true">
            <rect x="7.5" y="3" width="7" height="7" rx="1" fill="#FFFFFF" />
            <rect x="3" y="12" width="7" height="7" rx="1" fill="#FFFFFF" />
            <rect x="12" y="12" width="7" height="7" rx="1" fill="#FFFFFF" />
          </svg>
        </div>
      );
    case 'eurusd':
      return (
        <div className="relative h-[38px] w-[38px] shrink-0" aria-hidden="true">
          {/* US flag circle (top-right) */}
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            className="absolute right-0 top-[1px] rounded-full shadow-[0_0_0_1.5px_#FFFFFF]"
          >
            <clipPath id="wl-us-clip">
              <circle cx="12" cy="12" r="12" />
            </clipPath>
            <g clipPath="url(#wl-us-clip)">
              <rect width="24" height="24" fill="#FFFFFF" />
              <rect y="0" width="24" height="2.4" fill="#D9303E" />
              <rect y="4.8" width="24" height="2.4" fill="#D9303E" />
              <rect y="9.6" width="24" height="2.4" fill="#D9303E" />
              <rect y="14.4" width="24" height="2.4" fill="#D9303E" />
              <rect y="19.2" width="24" height="2.4" fill="#D9303E" />
              <rect width="12" height="12" fill="#1F3E7A" />
              <circle cx="3.2" cy="3.2" r="0.9" fill="#FFFFFF" />
              <circle cx="6.8" cy="3.2" r="0.9" fill="#FFFFFF" />
              <circle cx="10.2" cy="3.2" r="0.9" fill="#FFFFFF" />
              <circle cx="5" cy="6.2" r="0.9" fill="#FFFFFF" />
              <circle cx="8.5" cy="6.2" r="0.9" fill="#FFFFFF" />
              <circle cx="3.2" cy="9.2" r="0.9" fill="#FFFFFF" />
              <circle cx="6.8" cy="9.2" r="0.9" fill="#FFFFFF" />
              <circle cx="10.2" cy="9.2" r="0.9" fill="#FFFFFF" />
            </g>
          </svg>
          {/* EU flag circle (bottom-left) */}
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            className="absolute bottom-[1px] left-0 rounded-full shadow-[0_0_0_1.5px_#FFFFFF]"
          >
            <circle cx="12" cy="12" r="12" fill="#1B56B5" />
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
              return (
                <circle
                  key={i}
                  cx={12 + Math.cos(a) * 6.8}
                  cy={12 + Math.sin(a) * 6.8}
                  r="1"
                  fill="#FFDA2D"
                />
              );
            })}
          </svg>
        </div>
      );
    case 'gbpusd':
      return (
        <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#1B3A7A] text-white font-semibold text-[13px] tracking-[-0.02em]">
          GBP
        </div>
      );
    case 'btc':
      return (
        <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#F7931A] text-white font-bold text-[19px]">
          ₿
        </div>
      );
    case 'eth':
      return (
        <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#627EEA] text-white font-semibold text-[13px]">
          ETH
        </div>
      );
    case 'es':
      return (
        <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-[#B80B30] text-white font-semibold text-[14px]">
          ES
        </div>
      );
  }
};

// TradingView-style mark inside the Upgrade pill
const TvUpgradeMark: React.FC = () => (
  <svg width="20" height="14" viewBox="0 0 28 18" fill="none" aria-hidden="true">
    <path d="M1 3h8v12H5V7H1V3Z" fill="#0F0F0F" />
    <circle cx="11.5" cy="12.5" r="2.8" fill="#0F0F0F" />
    <path d="M17.2 15L22.5 3H27l-5.3 12h-4.5Z" fill="#0F0F0F" />
  </svg>
);

export const WatchlistTab: React.FC<{ onOpenSymbol: (id: SymbolId) => void }> = ({
  onOpenSymbol,
}) => {
  const initial = useMemo(() => loadWatchState(), []);
  const [lists, setLists] = useState<WatchlistCollection[]>(initial.lists);
  const [activeListId, setActiveListId] = useState<string>(initial.activeListId);
  const [flagFilterOnly, setFlagFilterOnly] = useState(false);
  const [flags, setFlags] = useState<Record<string, FlagColor>>(initial.flags);

  // Modals & sheets
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [listsSheetOpen, setListsSheetOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [addListModalOpen, setAddListModalOpen] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2000);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    try {
      const payload: PersistedWatchState = { lists, activeListId, flags };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [lists, activeListId, flags]);

  const activeList = useMemo(
    () => lists.find((l) => l.id === activeListId) ?? lists[0],
    [lists, activeListId]
  );

  const displayedItems = useMemo(() => {
    const items = activeList.itemIds
      .map((id) => CATALOG_MAP.get(id))
      .filter((x): x is WatchRowItem => Boolean(x));
    if (flagFilterOnly) {
      return items.filter((item) => (flags[item.id] ?? 'none') !== 'none');
    }
    return items;
  }, [activeList, flagFilterOnly, flags]);

  // Keep a ref to latest lists/order for window pointer handlers during hold-to-drag
  const listScrollRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const displayedItemsRef = useRef<WatchRowItem[]>(displayedItems);
  displayedItemsRef.current = displayedItems;
  const activeListIdRef = useRef<string>(activeList.id);
  activeListIdRef.current = activeList.id;

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);

  const dragRef = useRef<{
    timer: number | null;
    active: boolean;
    id: string;
    startClientX: number;
    startClientY: number;
    lastClientY: number;
    pointerId: number | null;
    autoScrollRaf: number | null;
    slotHeight: number;
    suppressedClick: boolean;
  }>({
    timer: null,
    active: false,
    id: '',
    startClientX: 0,
    startClientY: 0,
    lastClientY: 0,
    pointerId: null,
    autoScrollRaf: null,
    slotHeight: 68,
    suppressedClick: false,
  });

  const stopAutoScroll = useCallback(() => {
    if (dragRef.current.autoScrollRaf !== null) {
      cancelAnimationFrame(dragRef.current.autoScrollRaf);
      dragRef.current.autoScrollRaf = null;
    }
  }, []);

  const swapItemInActiveList = useCallback((movingId: string, targetId: string) => {
    if (movingId === targetId) return;
    setLists((prev) =>
      prev.map((l) => {
        if (l.id !== activeListIdRef.current) return l;
        const next = [...l.itemIds];
        const fromIdx = next.indexOf(movingId);
        const toIdx = next.indexOf(targetId);
        if (fromIdx === -1 || toIdx === -1) return l;
        const [moved] = next.splice(fromIdx, 1);
        next.splice(toIdx, 0, moved);
        return { ...l, itemIds: next };
      })
    );
  }, []);

  const handleReorderCheck = useCallback(
    (clientY: number) => {
      const dr = dragRef.current;
      if (!dr.active || !dr.id) return;

      setDragOffsetY(clientY - dr.startClientY);

      const items = displayedItemsRef.current;
      const curIdx = items.findIndex((it) => it.id === dr.id);
      if (curIdx === -1) return;

      // Compare finger Y with adjacent sibling midpoints
      if (curIdx > 0) {
        const prevItem = items[curIdx - 1];
        const prevEl = rowRefs.current[prevItem.id];
        if (prevEl) {
          const rect = prevEl.getBoundingClientRect();
          if (clientY < rect.top + rect.height * 0.55) {
            swapItemInActiveList(dr.id, prevItem.id);
            dr.startClientY -= rect.height;
            setDragOffsetY(clientY - dr.startClientY);
            if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
              try {
                navigator.vibrate(6);
              } catch {
                // ignore
              }
            }
            return;
          }
        }
      }

      if (curIdx < items.length - 1) {
        const nextItem = items[curIdx + 1];
        const nextEl = rowRefs.current[nextItem.id];
        if (nextEl) {
          const rect = nextEl.getBoundingClientRect();
          if (clientY > rect.top + rect.height * 0.45) {
            swapItemInActiveList(dr.id, nextItem.id);
            dr.startClientY += rect.height;
            setDragOffsetY(clientY - dr.startClientY);
            if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
              try {
                navigator.vibrate(6);
              } catch {
                // ignore
              }
            }
          }
        }
      }
    },
    [swapItemInActiveList]
  );

  // Prevent native touch scroll while actively dragging a row
  useEffect(() => {
    const el = listScrollRef.current;
    if (!el) return;
    const onTouchMove = (e: TouchEvent) => {
      if (dragRef.current.active) {
        e.preventDefault();
      }
    };
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => el.removeEventListener('touchmove', onTouchMove);
  }, []);

  // Global pointer move/up listeners while dragging or waiting for long-press
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const dr = dragRef.current;
      if (dr.pointerId === null || e.pointerId !== dr.pointerId) return;
      dr.lastClientY = e.clientY;

      if (!dr.active) {
        const moved = Math.hypot(e.clientX - dr.startClientX, e.clientY - dr.startClientY);
        if (moved > 8) {
          // User is scrolling normally, cancel long-press drag
          if (dr.timer) {
            window.clearTimeout(dr.timer);
            dr.timer = null;
          }
          dr.pointerId = null;
        }
        return;
      }

      handleReorderCheck(e.clientY);
    };

    const finishDrag = (e: PointerEvent) => {
      const dr = dragRef.current;
      if (dr.pointerId === null || e.pointerId !== dr.pointerId) return;
      if (dr.timer) {
        window.clearTimeout(dr.timer);
        dr.timer = null;
      }
      stopAutoScroll();
      if (dr.active) {
        dr.active = false;
        dr.suppressedClick = true;
        setDraggingId(null);
        setDragOffsetY(0);
        window.setTimeout(() => {
          dragRef.current.suppressedClick = false;
        }, 80);
      }
      dr.pointerId = null;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
    };
  }, [handleReorderCheck, stopAutoScroll]);

  const startAutoScrollLoop = useCallback(() => {
    const step = () => {
      const dr = dragRef.current;
      const container = listScrollRef.current;
      if (!dr.active || !container) {
        dr.autoScrollRaf = null;
        return;
      }
      const rect = container.getBoundingClientRect();
      const edge = 60;
      let delta = 0;
      if (dr.lastClientY < rect.top + edge) {
        delta = -Math.ceil(((rect.top + edge - dr.lastClientY) / edge) * 9);
      } else if (dr.lastClientY > rect.bottom - edge) {
        delta = Math.ceil(((dr.lastClientY - (rect.bottom - edge)) / edge) * 9);
      }
      if (delta !== 0) {
        const before = container.scrollTop;
        container.scrollTop += delta;
        const scrolled = container.scrollTop - before;
        if (scrolled !== 0) {
          dr.startClientY -= scrolled;
          handleReorderCheck(dr.lastClientY);
        }
      }
      dr.autoScrollRaf = requestAnimationFrame(step);
    };
    stopAutoScroll();
    dragRef.current.autoScrollRaf = requestAnimationFrame(step);
  }, [handleReorderCheck, stopAutoScroll]);

  const handleRowPointerDown = (
    item: WatchRowItem,
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (editMode) return;

    const dr = dragRef.current;
    if (dr.timer) window.clearTimeout(dr.timer);
    dr.active = false;
    dr.id = item.id;
    dr.startClientX = e.clientX;
    dr.startClientY = e.clientY;
    dr.lastClientY = e.clientY;
    dr.pointerId = e.pointerId;
    dr.suppressedClick = false;
    const rowEl = rowRefs.current[item.id];
    dr.slotHeight = rowEl ? rowEl.getBoundingClientRect().height : 68;

    dr.timer = window.setTimeout(() => {
      dr.timer = null;
      dr.active = true;
      setDraggingId(item.id);
      setDragOffsetY(dr.lastClientY - dr.startClientY);
      startAutoScrollLoop();
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(14);
        } catch {
          // ignore
        }
      }
    }, 220);
  };

  const handleRowClick = (item: WatchRowItem) => {
    if (dragRef.current.suppressedClick || dragRef.current.active || editMode) return;
    if (item.selectableSymbol) {
      onOpenSymbol(item.selectableSymbol);
    } else {
      showToast(`${item.ticker} · Preview chart coming soon`);
    }
  };

  const handleCycleFlag = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFlags((prev) => {
      const cur = prev[id] ?? 'none';
      const next = FLAG_CYCLE[(FLAG_CYCLE.indexOf(cur) + 1) % FLAG_CYCLE.length];
      return { ...prev, [id]: next };
    });
  };

  const handleSortList = (mode: 'alpha' | 'pct' | 'flag') => {
    setLists((prev) =>
      prev.map((l) => {
        if (l.id !== activeList.id) return l;
        const next = [...l.itemIds];
        next.sort((a, b) => {
          const ia = CATALOG_MAP.get(a);
          const ib = CATALOG_MAP.get(b);
          if (!ia || !ib) return 0;
          if (mode === 'alpha') return ia.ticker.localeCompare(ib.ticker);
          if (mode === 'pct') return ib.changePctNum - ia.changePctNum;
          const fa = (flags[a] ?? 'none') === 'none' ? 1 : 0;
          const fb = (flags[b] ?? 'none') === 'none' ? 1 : 0;
          return fa - fb;
        });
        return { ...l, itemIds: next };
      })
    );
    setMoreMenuOpen(false);
    showToast(
      mode === 'alpha'
        ? 'Sorted alphabetically'
        : mode === 'pct'
        ? 'Sorted by % change'
        : 'Sorted by flag'
    );
  };

  const handleResetDefaultOrder = () => {
    setLists((prev) =>
      prev.map((l) =>
        l.id === 'default-watchlist' ? { ...l, itemIds: [...DEFAULT_WATCHLIST_IDS] } : l
      )
    );
    setFlags({ ...DEFAULT_FLAGS });
    setMoreMenuOpen(false);
    showToast('Restored default watchlist');
  };

  const handleRemoveSymbol = (id: string) => {
    setLists((prev) =>
      prev.map((l) =>
        l.id === activeList.id ? { ...l, itemIds: l.itemIds.filter((x) => x !== id) } : l
      )
    );
  };

  const handleToggleSymbolInList = (id: string) => {
    setLists((prev) =>
      prev.map((l) => {
        if (l.id !== activeList.id) return l;
        const exists = l.itemIds.includes(id);
        return {
          ...l,
          itemIds: exists ? l.itemIds.filter((x) => x !== id) : [...l.itemIds, id],
        };
      })
    );
  };

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) return;
    const newId = `list-${Date.now()}`;
    setLists((prev) => [...prev, { id: newId, name: trimmed, itemIds: ['NAS100', 'GOLD', 'EURUSD'] }]);
    setActiveListId(newId);
    setFlagFilterOnly(false);
    setNewListName('');
    setAddListModalOpen(false);
    showToast(`Created "${trimmed}"`);
  };

  const handleDeleteList = (id: string) => {
    if (lists.length <= 1 || id === 'default-watchlist') return;
    const next = lists.filter((l) => l.id !== id);
    setLists(next);
    if (activeListId === id) setActiveListId(next[0].id);
    showToast('Deleted list');
  };

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ALL_WATCH_CATALOG;
    return ALL_WATCH_CATALOG.filter(
      (item) =>
        item.ticker.toLowerCase().includes(q) || item.description.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div className="relative flex flex-1 flex-col bg-white overflow-hidden select-none">
      {/* Top Header Bar: More (...), Gradient Upgrade Pill, Search */}
      <div className="flex h-[54px] shrink-0 items-center justify-between px-4 bg-white">
        <div className="relative">
          <button
            type="button"
            onClick={() => setMoreMenuOpen((o) => !o)}
            aria-label="Watchlist options"
            className="flex h-[36px] w-[36px] -ml-1.5 items-center justify-center rounded-full text-[#131722] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
          >
            <MoreHorizontal className="h-[22px] w-[22px]" strokeWidth={2.2} />
          </button>

          {moreMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setMoreMenuOpen(false)}
              />
              <div className="absolute left-0 top-[40px] z-40 w-[216px] rounded-[12px] border border-[#E6E9EF] bg-white py-1.5 shadow-[0_10px_28px_rgba(19,23,34,0.16)]">
                <button
                  type="button"
                  onClick={() => {
                    setEditMode((v) => !v);
                    setMoreMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13.5px] text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
                >
                  <Trash2 className="h-4 w-4 text-[#787B86]" />
                  {editMode ? 'Done removing' : 'Remove symbols'}
                </button>
                <div className="my-1 border-t border-[#F0F2F5]" />
                <button
                  type="button"
                  onClick={() => handleSortList('alpha')}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13.5px] text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
                >
                  <ArrowDownUp className="h-4 w-4 text-[#787B86]" />
                  Sort A–Z
                </button>
                <button
                  type="button"
                  onClick={() => handleSortList('pct')}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13.5px] text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
                >
                  <ArrowDownUp className="h-4 w-4 text-[#787B86]" />
                  Sort by % change
                </button>
                <button
                  type="button"
                  onClick={() => handleSortList('flag')}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13.5px] text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
                >
                  <ArrowDownUp className="h-4 w-4 text-[#787B86]" />
                  Sort by flag
                </button>
                <div className="my-1 border-t border-[#F0F2F5]" />
                <button
                  type="button"
                  onClick={handleResetDefaultOrder}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[13.5px] text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4 text-[#787B86]" />
                  Reset default order
                </button>
              </div>
            </>
          )}
        </div>

        {/* Center gradient-bordered Upgrade pill */}
        <button
          type="button"
          onClick={() => showToast('All watchlist features unlocked on this device')}
          className="flex h-[36px] items-center justify-center rounded-full p-[1.8px] bg-gradient-to-r from-[#00D2FF] via-[#4F7CFF] to-[#D91BFF] active:scale-[0.97] transition-transform cursor-pointer"
        >
          <span className="flex h-full items-center gap-1.5 rounded-full bg-white px-[18px] text-[14px] font-semibold tracking-[-0.01em] text-[#0F0F0F]">
            <TvUpgradeMark />
            <span>Upgrade</span>
          </span>
        </button>

        {/* Right Search icon */}
        <button
          type="button"
          onClick={() => {
            setSearchQuery('');
            setSearchOpen(true);
          }}
          aria-label="Search symbols"
          className="flex h-[36px] w-[36px] -mr-1.5 items-center justify-center rounded-full text-[#131722] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
        >
          <Search className="h-[22px] w-[22px]" strokeWidth={1.9} />
        </button>
      </div>

      {/* List Selector Strip: Hamburger, Flagged chip, Watchlist tab(s), + Add list */}
      <div className="flex h-[48px] shrink-0 items-center border-b border-[#ECEEF2] bg-white px-3 gap-2 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => setListsSheetOpen(true)}
          aria-label="Manage watchlists"
          className="flex h-[34px] w-[32px] shrink-0 items-center justify-center rounded-lg text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
        >
          <Menu className="h-[20px] w-[20px]" strokeWidth={1.9} />
        </button>

        <span className="h-[22px] w-px bg-[#ECEEF2] shrink-0" aria-hidden="true" />

        {/* Flagged list chip */}
        <button
          type="button"
          onClick={() => setFlagFilterOnly((v) => !v)}
          aria-label="Filter flagged symbols"
          aria-pressed={flagFilterOnly}
          className={`flex h-[34px] w-[42px] shrink-0 items-center justify-center rounded-[10px] transition-colors cursor-pointer ${
            flagFilterOnly
              ? 'bg-[#FFE5E8] ring-1 ring-[#F7525F]/40'
              : 'bg-[#F0F1F4] hover:bg-[#E7E9EF]'
          }`}
        >
          <HeaderFlagChipIcon />
        </button>

        {/* Watchlist tabs */}
        {lists.map((list) => {
          const isActive = list.id === activeList.id && !flagFilterOnly;
          return (
            <button
              key={list.id}
              type="button"
              onClick={() => {
                setActiveListId(list.id);
                setFlagFilterOnly(false);
              }}
              className={`shrink-0 whitespace-nowrap rounded-[10px] px-3 h-[34px] text-[15px] tracking-[-0.015em] transition-colors cursor-pointer ${
                isActive
                  ? 'font-medium text-[#131722]'
                  : 'font-normal text-[#5D606B] hover:text-[#131722]'
              }`}
            >
              {list.name}
            </button>
          );
        })}

        {/* + Add list slanted-feel soft gray pill */}
        <button
          type="button"
          onClick={() => setAddListModalOpen(true)}
          className="ml-0.5 flex h-[34px] shrink-0 items-center gap-1 rounded-[10px] bg-[#F0F1F4] px-3.5 text-[14.5px] font-medium tracking-[-0.01em] text-[#131722] hover:bg-[#E7E9EF] whitespace-nowrap transition-colors cursor-pointer"
          style={{ transform: 'skewX(-10deg)' }}
        >
          <span className="flex items-center gap-1" style={{ transform: 'skewX(10deg)' }}>
            <Plus className="h-[16px] w-[16px]" strokeWidth={2} />
            <span>Add list</span>
          </span>
        </button>
      </div>

      {/* Edit mode bar if user selected "Remove symbols" */}
      {editMode && (
        <div className="flex shrink-0 items-center justify-between border-b border-[#ECEEF2] bg-[#F8F9FD] px-4 py-2 text-[12.5px]">
          <span className="text-[#5D606B]">Tap remove or hold any row to rearrange</span>
          <button
            type="button"
            onClick={() => setEditMode(false)}
            className="font-semibold text-[#2962FF] cursor-pointer"
          >
            Done
          </button>
        </div>
      )}

      {/* Scrollable Watchlist Rows */}
      <div
        ref={listScrollRef}
        className={`flex-1 overflow-y-auto overflow-x-hidden bg-white ${
          draggingId ? 'touch-none' : 'touch-pan-y'
        }`}
      >
        {displayedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <p className="text-[14.5px] font-medium text-[#131722]">No symbols in this view</p>
            <p className="mt-1 text-[13px] text-[#787B86]">
              Tap the search icon above to add pairs to {activeList.name}.
            </p>
          </div>
        ) : (
          displayedItems.map((row) => {
            const isDragging = draggingId === row.id;
            const flagColor = flags[row.id] ?? 'none';

            return (
              <div
                key={row.id}
                ref={(el) => {
                  rowRefs.current[row.id] = el;
                }}
                onPointerDown={(e) => handleRowPointerDown(row, e)}
                onClick={() => handleRowClick(row)}
                style={
                  isDragging
                    ? {
                        transform: `translate3d(0, ${dragOffsetY}px, 0) scale(1.015)`,
                        zIndex: 30,
                      }
                    : undefined
                }
                className={`relative flex h-[66px] w-full items-center bg-white pr-4 transition-[box-shadow,background-color] ${
                  isDragging
                    ? 'shadow-[0_10px_28px_rgba(19,23,34,0.18)] ring-1 ring-[#2962FF]/25 rounded-[6px] cursor-grabbing'
                    : 'hover:bg-[#FAFAFC] active:bg-[#F5F6F9] cursor-pointer'
                }`}
              >
                {/* Flush-left Flag Ribbon (tap flag to cycle color) */}
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => handleCycleFlag(row.id, e)}
                  aria-label={`Toggle flag for ${row.ticker}`}
                  className="flex h-full w-[19px] shrink-0 items-center justify-start cursor-pointer"
                >
                  <RowFlagRibbon color={flagColor} />
                </button>

                {/* Circular Symbol Icon Badge */}
                <div className="mr-3 shrink-0">
                  <WatchlistBadge badge={row.badge} />
                </div>

                {/* Middle: Ticker + Description */}
                <div className="flex min-w-0 flex-1 flex-col justify-center">
                  <span className="truncate text-[15.5px] font-medium tracking-[-0.015em] text-[#131722] leading-[1.28]">
                    {row.ticker}
                  </span>
                  <span className="truncate text-[13px] font-normal text-[#787B86] leading-[1.3] mt-[1px]">
                    {row.description}
                  </span>
                </div>

                {/* Right: Price (with pip superscript) & Change / % */}
                <div className="flex shrink-0 flex-col items-end justify-center pl-2 tabular-nums text-right">
                  <div className="flex items-start text-[15.5px] font-medium tracking-[-0.015em] text-[#131722] leading-[1.28]">
                    <span>{row.priceMain}</span>
                    {row.priceSup !== undefined && (
                      <span className="ml-[0.5px] -mt-[1px] text-[10.5px] font-medium leading-none">
                        {row.priceSup}
                      </span>
                    )}
                  </div>
                  <div
                    className={`mt-[1px] flex items-center gap-1.5 text-[12.5px] font-normal leading-[1.3] ${
                      row.isPositive ? 'text-[#089981]' : 'text-[#F23645]'
                    }`}
                  >
                    <span>{row.change}</span>
                    <span>{row.changePct}</span>
                  </div>
                </div>

                {/* Optional Remove button only when user enables "Remove symbols" */}
                {editMode && (
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveSymbol(row.id);
                    }}
                    aria-label={`Remove ${row.ticker}`}
                    className="ml-2.5 flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-[#FFE5E8] text-[#F23645] cursor-pointer"
                  >
                    <X className="h-4 w-4" strokeWidth={2.2} />
                  </button>
                )}

                {/* Indented bottom hairline divider matching TradingView */}
                {!isDragging && (
                  <div
                    className="pointer-events-none absolute bottom-0 left-[69px] right-0 h-px bg-[#F1F3F6]"
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Subtle transient toast */}
      {toast && (
        <div className="pointer-events-none absolute bottom-4 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#131722]/90 px-3.5 py-2 text-[12.5px] font-medium text-white shadow-lg">
          {toast}
        </div>
      )}

      {/* Search / Add Symbols Sheet */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-white"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex h-[58px] shrink-0 items-center gap-2 border-b border-[#ECEEF2] px-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#787B86]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search symbol or description..."
                className="h-10 w-full rounded-[10px] bg-[#F3F4F6] pl-9 pr-3 text-[14.5px] text-[#131722] outline-none focus:ring-2 focus:ring-[#2962FF]/25"
              />
            </div>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="px-2.5 py-2 text-[14px] font-medium text-[#131722] cursor-pointer"
            >
              Done
            </button>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-[#F1F3F6]">
            {searchMatches.map((item) => {
              const inList = activeList.itemIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    if (item.selectableSymbol) {
                      setSearchOpen(false);
                      onOpenSymbol(item.selectableSymbol);
                    } else {
                      handleToggleSymbolInList(item.id);
                    }
                  }}
                  className="flex items-center justify-between px-4 py-3 hover:bg-[#F8F9FD] cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <WatchlistBadge badge={item.badge} />
                    <div className="min-w-0">
                      <div className="text-[15px] font-medium text-[#131722]">{item.ticker}</div>
                      <div className="truncate text-[12.5px] text-[#787B86]">
                        {item.description}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleSymbolInList(item.id);
                    }}
                    aria-label={inList ? `Remove ${item.ticker}` : `Add ${item.ticker}`}
                    className={`flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full transition-colors cursor-pointer ${
                      inList
                        ? 'bg-[#2962FF] text-white'
                        : 'bg-[#F0F1F4] text-[#131722] hover:bg-[#E2E6F0]'
                    }`}
                  >
                    {inList ? <Check className="h-4 w-4" strokeWidth={2.3} /> : <Plus className="h-4 w-4" strokeWidth={2.2} />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Manage Lists Sheet */}
      {listsSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-black/30"
          onClick={() => setListsSheetOpen(false)}
        >
          <div
            className="w-full rounded-t-[18px] bg-white pb-6 pt-2 shadow-[0_-8px_28px_rgba(19,23,34,0.16)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#D1D4DC]" />
            <div className="flex items-center justify-between px-4 pb-3 border-b border-[#F0F2F5]">
              <h2 className="text-[17px] font-semibold text-[#131722]">Lists</h2>
              <button
                type="button"
                onClick={() => {
                  setListsSheetOpen(false);
                  setAddListModalOpen(true);
                }}
                className="flex items-center gap-1 rounded-[8px] bg-[#F0F1F4] px-3 py-1.5 text-[13px] font-medium text-[#131722] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add list
              </button>
            </div>
            <div className="max-h-[50vh] overflow-y-auto divide-y divide-[#F1F3F6]">
              {lists.map((list) => (
                <div
                  key={list.id}
                  onClick={() => {
                    setActiveListId(list.id);
                    setFlagFilterOnly(false);
                    setListsSheetOpen(false);
                  }}
                  className="flex items-center justify-between px-4 py-3.5 hover:bg-[#F8F9FD] cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-[15px] ${
                        list.id === activeList.id
                          ? 'font-semibold text-[#131722]'
                          : 'font-normal text-[#5D606B]'
                      }`}
                    >
                      {list.name}
                    </span>
                    <span className="text-[12.5px] text-[#9598A1] tabular-nums">
                      {list.itemIds.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {list.id === activeList.id && (
                      <Check className="h-4 w-4 text-[#2962FF]" strokeWidth={2.4} />
                    )}
                    {list.id !== 'default-watchlist' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteList(list.id);
                        }}
                        aria-label={`Delete ${list.name}`}
                        className="p-1.5 text-[#F23645] hover:bg-[#FFE5E8] rounded-lg cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Create New List Modal */}
      {addListModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4"
          onClick={() => setAddListModalOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateList}
            className="w-full max-w-[330px] rounded-[14px] bg-white p-4 shadow-[0_12px_32px_rgba(19,23,34,0.2)] space-y-3"
          >
            <div className="text-[16px] font-semibold text-[#131722]">Create new list</div>
            <input
              type="text"
              autoFocus
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              placeholder="List name"
              className="h-10 w-full rounded-[9px] border border-[#DDE1E8] bg-white px-3 text-[14px] text-[#131722] outline-none focus:border-[#2962FF]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddListModalOpen(false)}
                className="h-9 rounded-[8px] border border-[#DDE1E8] bg-white px-3.5 text-[13px] font-medium text-[#131722] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-[8px] bg-[#131722] px-4 text-[13px] font-medium text-white cursor-pointer"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
