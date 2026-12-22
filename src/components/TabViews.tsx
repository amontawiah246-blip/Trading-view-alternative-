import React, { useState } from 'react';
import { ChevronRight, Search, TrendingUp, SlidersHorizontal, Bell, ShieldCheck, Palette } from 'lucide-react';
import { SymbolId } from '../types/chart';
import { INITIAL_SYMBOLS, WATCHLIST_ITEMS } from '../data/marketData';
import { SymbolBadge } from './TradingIcons';

export const WatchlistTab: React.FC<{ onOpenSymbol: (id: SymbolId) => void }> = ({
  onOpenSymbol,
}) => {
  const [filter, setFilter] = useState<'All' | 'Crypto' | 'Metals' | 'Futures' | 'Forex'>('All');
  const categories = ['All', 'Crypto', 'Metals', 'Futures', 'Forex'] as const;

  const visible =
    filter === 'All' ? WATCHLIST_ITEMS : WATCHLIST_ITEMS.filter((item) => item.category === filter);

  return (
    <div className="flex flex-1 flex-col bg-white overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#ECEEF2] px-4 py-3.5">
        <h1 className="text-[18px] font-semibold tracking-tight text-[#131722]">Watchlist</h1>
        <span className="text-[12.5px] text-[#787B86] tabular-nums">{visible.length} symbols</span>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto px-4 py-2.5 border-b border-[#F0F3FA] no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
              filter === cat
                ? 'bg-[#131722] text-white'
                : 'bg-[#F3F4F8] text-[#4B5563] hover:bg-[#E7E9F0]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[#F0F3FA]">
        {visible.map((row) => (
          <button
            key={row.id}
            type="button"
            onClick={() => onOpenSymbol(row.selectableSymbol ?? 'BTCUSD')}
            className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-[#F8F9FD] active:bg-[#F0F3FA] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <SymbolBadge
                type={
                  row.selectableSymbol
                    ? INITIAL_SYMBOLS[row.selectableSymbol].badgeType
                    : row.category === 'Crypto'
                    ? 'btc'
                    : row.category === 'Metals'
                    ? 'goldbars'
                    : 'nasdaq'
                }
                size={28}
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[14.5px] font-semibold text-[#131722]">{row.ticker}</span>
                  <span className="text-[11px] text-[#9CA3AF]">{row.exchange}</span>
                </div>
                <div className="truncate text-[12px] text-[#787B86]">{row.name}</div>
              </div>
            </div>
            <div className="text-right tabular-nums shrink-0 pl-3">
              <div className="text-[14.5px] font-medium text-[#131722]">{row.price}</div>
              <div
                className={`text-[12px] font-medium ${
                  row.isPositive ? 'text-[#1848CC]' : 'text-[#991F29]'
                }`}
              >
                {row.change} ({row.changePct})
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export const ExploreTab: React.FC<{ onOpenSymbol: (id: SymbolId) => void }> = ({
  onOpenSymbol,
}) => {
  const [query, setQuery] = useState('');
  const ideas = [
    {
      symbol: 'BTCUSD' as SymbolId,
      title: 'Bitcoin holds 45,000 pivot after liquidity sweep',
      meta: 'Crypto · 15m · Updated 4m ago',
      metric: '+1.00%',
      positive: true,
    },
    {
      symbol: 'XAUUSD' as SymbolId,
      title: 'Gold intraday consolidation near 2,642 resistance',
      meta: 'Metals · 5m · Updated 12m ago',
      metric: '+0.44%',
      positive: true,
    },
    {
      symbol: 'MNQZ2026' as SymbolId,
      title: 'Nasdaq futures pullback toward London session open',
      meta: 'Futures · 30m · Updated 19m ago',
      metric: '-0.54%',
      positive: false,
    },
  ].filter(
    (item) =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.symbol.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="flex flex-1 flex-col bg-white overflow-hidden">
      <div className="border-b border-[#ECEEF2] px-4 py-3.5">
        <h1 className="text-[18px] font-semibold tracking-tight text-[#131722]">Explore</h1>
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#787B86]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search markets, setups, indicators..."
            className="h-10 w-full rounded-lg border border-[#E0E3EB] bg-[#F8F9FD] pl-9 pr-3 text-[13.5px] text-[#131722] outline-none focus:border-[#1848CC]"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {ideas.map((item, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onOpenSymbol(item.symbol)}
            className="w-full rounded-xl border border-[#ECEEF2] p-3.5 text-left hover:bg-[#F8F9FD] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[#131722]">{item.symbol}</span>
              <span
                className={`text-[12.5px] font-semibold tabular-nums ${
                  item.positive ? 'text-[#1848CC]' : 'text-[#991F29]'
                }`}
              >
                {item.metric}
              </span>
            </div>
            <p className="mt-1.5 text-[14px] font-medium text-[#131722] leading-snug">
              {item.title}
            </p>
            <div className="mt-2 flex items-center justify-between text-[12px] text-[#787B86]">
              <span>{item.meta}</span>
              <TrendingUp className="h-3.5 w-3.5" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export const CommunityTab: React.FC<{ onOpenSymbol: (id: SymbolId) => void }> = ({
  onOpenSymbol,
}) => {
  const posts = [
    {
      author: 'Marcus V.',
      pair: 'BTCUSD' as SymbolId,
      tf: '15m',
      time: '11m ago',
      summary:
        'Clean displacement back above 45,300 after taking out the 44,585 low. Watching the 45,500 reclaim for continuation.',
    },
    {
      author: 'Elena R.',
      pair: 'XAUUSD' as SymbolId,
      tf: '5m',
      time: '34m ago',
      summary:
        'Asia range swept below 2,630 and held firm into London open. Keeping alerts active at the daily mid.',
    },
    {
      author: 'Devon K.',
      pair: 'MNQZ2026' as SymbolId,
      tf: '30m',
      time: '1h ago',
      summary:
        'Lower high formed near 21,960 heading into NY AM session window. Waiting for volume expansion before sizing.',
    },
  ];

  return (
    <div className="flex flex-1 flex-col bg-white overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#ECEEF2] px-4 py-3.5">
        <h1 className="text-[18px] font-semibold tracking-tight text-[#131722]">Community</h1>
        <span className="text-[12.5px] text-[#787B86]">Ideas feed</span>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[#F0F3FA]">
        {posts.map((post, i) => (
          <div key={i} className="px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="text-[13.5px] font-semibold text-[#131722]">
                {post.author}
                <span className="ml-2 font-normal text-[#787B86]">· {post.time}</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenSymbol(post.pair)}
                className="text-[12px] font-semibold text-[#1848CC] hover:underline cursor-pointer"
              >
                {post.pair} {post.tf}
              </button>
            </div>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#363A45]">{post.summary}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ProfileTab: React.FC<{
  useGradientBg: boolean;
  onToggleGradient: () => void;
  onOpenChart: () => void;
}> = ({ useGradientBg, onToggleGradient, onOpenChart }) => (
  <div className="flex flex-1 flex-col bg-white overflow-hidden">
    <div className="border-b border-[#ECEEF2] px-4 py-4 flex items-center gap-3.5">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#609F96] text-[20px] font-semibold text-white">
        A
      </div>
      <div>
        <div className="text-[16px] font-semibold text-[#131722]">Alex Trader</div>
        <div className="text-[12.5px] text-[#787B86]">Chart workspace · BTCUSD default</div>
      </div>
    </div>

    <div className="flex-1 overflow-y-auto divide-y divide-[#F0F3FA]">
      <button
        type="button"
        onClick={onToggleGradient}
        className="flex w-full items-center justify-between px-4 py-4 text-left hover:bg-[#F8F9FD] cursor-pointer"
      >
        <span className="flex items-center gap-3 text-[14px] text-[#131722]">
          <Palette className="h-4.5 w-4.5 text-[#787B86]" />
          Chart Background
        </span>
        <span className="text-[13px] text-[#787B86]">
          {useGradientBg ? 'Vertical Gradient' : 'Solid White'}
        </span>
      </button>
      <button
        type="button"
        onClick={onOpenChart}
        className="flex w-full items-center justify-between px-4 py-4 text-left hover:bg-[#F8F9FD] cursor-pointer"
      >
        <span className="flex items-center gap-3 text-[14px] text-[#131722]">
          <SlidersHorizontal className="h-4.5 w-4.5 text-[#787B86]" />
          Scale & Indicators
        </span>
        <ChevronRight className="h-4 w-4 text-[#9CA3AF]" />
      </button>
      <div className="flex items-center justify-between px-4 py-4">
        <span className="flex items-center gap-3 text-[14px] text-[#131722]">
          <Bell className="h-4.5 w-4.5 text-[#787B86]" />
          Price Alerts
        </span>
        <span className="text-[13px] text-[#787B86] tabular-nums">1 active</span>
      </div>
      <div className="flex items-center justify-between px-4 py-4">
        <span className="flex items-center gap-3 text-[14px] text-[#131722]">
          <ShieldCheck className="h-4.5 w-4.5 text-[#787B86]" />
          Data Feed
        </span>
        <span className="text-[13px] text-[#056656] font-medium">Continuous</span>
      </div>
    </div>
  </div>
);
