import React, { useState } from 'react';
import { Check, Search, Trash2, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { IndicatorItem, SymbolConfig, SymbolId, TimeframeId } from '../types/chart';
import { TIMEFRAMES, formatPrice } from '../data/marketData';
import { SymbolBadge, TvEyeIcon, TvEyeOffIcon } from './TradingIcons';

interface SheetShellProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const SheetShell: React.FC<SheetShellProps> = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-black/35 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 flex w-full max-w-[460px] max-h-[82dvh] flex-col rounded-t-[20px] sm:rounded-[16px] bg-white shadow-[0_-4px_24px_rgba(19,23,34,0.16)] overflow-hidden pb-safe">
        <div className="mx-auto mt-2.5 h-1 w-9 rounded-full bg-[#D1D4DC] sm:hidden" />
        <div className="flex items-center justify-between border-b border-[#ECEEF2] px-4 py-3">
          <h2 className="text-[15px] font-semibold text-[#131722]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#787B86] hover:bg-[#F3F4F6] hover:text-[#131722] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-4 py-3">{children}</div>
      </div>
    </div>
  );
};

export const SymbolPickerSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  symbols: Record<SymbolId, SymbolConfig>;
  activeSymbol: SymbolId;
  onSelectSymbol: (id: SymbolId) => void;
}> = ({ open, onClose, symbols, activeSymbol, onSelectSymbol }) => {
  const [query, setQuery] = useState('');
  const list = Object.values(symbols).filter(
    (s) =>
      s.id.toLowerCase().includes(query.toLowerCase()) ||
      s.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <SheetShell open={open} onClose={onClose} title="Symbol Search">
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#787B86]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search BTCUSD, XAUUSD, MNQ..."
          className="h-10 w-full rounded-lg border border-[#E0E3EB] bg-[#F8F9FD] pl-9 pr-3 text-[13.5px] text-[#131722] outline-none focus:border-[#1848CC]"
        />
      </div>
      <div className="divide-y divide-[#F0F3FA]">
        {list.map((sym) => {
          const isSelected = sym.id === activeSymbol;
          const up = sym.change >= 0;
          return (
            <button
              key={sym.id}
              type="button"
              onClick={() => {
                onSelectSymbol(sym.id);
                onClose();
              }}
              className="flex w-full items-center justify-between py-3 text-left hover:bg-[#F8F9FD] px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                <SymbolBadge type={sym.badgeType} size={26} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[14px] font-semibold text-[#131722]">{sym.id}</span>
                    <span className="text-[11px] text-[#787B86]">{sym.exchange}</span>
                  </div>
                  <div className="truncate text-[12px] text-[#787B86]">{sym.name}</div>
                </div>
              </div>
              <div className="text-right shrink-0 pl-2 tabular-nums">
                <div className="text-[13.5px] font-medium text-[#131722]">
                  {formatPrice(sym.price, sym.decimals)}
                </div>
                <div className={`text-[11.5px] font-medium ${up ? 'text-[#1848CC]' : 'text-[#991F29]'}`}>
                  {up ? '+' : ''}
                  {sym.changePercent.toFixed(2)}%
                </div>
              </div>
              {isSelected && <Check className="ml-2 h-4 w-4 shrink-0 text-[#1848CC]" />}
            </button>
          );
        })}
      </div>
    </SheetShell>
  );
};

export const TimeframePickerSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  activeTimeframe: TimeframeId;
  onSelectTimeframe: (tf: TimeframeId) => void;
}> = ({ open, onClose, activeTimeframe, onSelectTimeframe }) => (
  <SheetShell open={open} onClose={onClose} title="Time Interval">
    <div className="grid grid-cols-4 gap-2 py-1">
      {TIMEFRAMES.map((tf) => {
        const active = tf === activeTimeframe;
        return (
          <button
            key={tf}
            type="button"
            onClick={() => {
              onSelectTimeframe(tf);
              onClose();
            }}
            className={`h-11 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
              active
                ? 'bg-[#1848CC] text-white'
                : 'bg-[#F3F4F8] text-[#131722] hover:bg-[#E7E9F0]'
            }`}
          >
            {tf}
          </button>
        );
      })}
    </div>
  </SheetShell>
);

export const IndicatorsSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  indicators: IndicatorItem[];
  onToggleIndicator: (id: string) => void;
}> = ({ open, onClose, indicators, onToggleIndicator }) => (
  <SheetShell open={open} onClose={onClose} title="Active Indicators">
    <div className="divide-y divide-[#F0F3FA]">
      {indicators.map((ind) => (
        <div key={ind.id} className="flex items-start justify-between gap-3 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`truncate text-[13.5px] font-medium ${
                  ind.visible ? 'text-[#131722]' : 'text-[#9CA3AF]'
                }`}
              >
                {ind.fullName}
              </span>
            </div>
            {ind.hasError && ind.errorMessage && (
              <p className="mt-1 text-[11.5px] leading-snug text-[#991F29] bg-[#F4DEDF]/55 rounded-md px-2 py-1">
                {ind.errorMessage}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onToggleIndicator(ind.id)}
            aria-label={ind.visible ? `Hide ${ind.displayLabel}` : `Show ${ind.displayLabel}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E0E3EB] text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
          >
            {ind.visible ? <TvEyeIcon className="h-4 w-4" /> : <TvEyeOffIcon className="h-4 w-4" />}
          </button>
        </div>
      ))}
    </div>
  </SheetShell>
);

export const ChartOptionsSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  drawingCount: number;
  useGradientBg: boolean;
  onToggleGradient: () => void;
  onOpenIndicators: () => void;
  onClearDrawings: () => void;
  onResetChart: () => void;
}> = ({
  open,
  onClose,
  drawingCount,
  useGradientBg,
  onToggleGradient,
  onOpenIndicators,
  onClearDrawings,
  onResetChart,
}) => (
  <SheetShell open={open} onClose={onClose} title="Chart Options">
    <div className="space-y-1.5">
      <button
        type="button"
        onClick={() => {
          onClose();
          onOpenIndicators();
        }}
        className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-[13.5px] font-medium text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
      >
        <span className="flex items-center gap-3">
          <SlidersHorizontal className="h-4 w-4 text-[#787B86]" />
          Indicators
        </span>
      </button>
      <button
        type="button"
        onClick={() => {
          onToggleGradient();
          onClose();
        }}
        className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-[13.5px] font-medium text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
      >
        <span className="flex items-center gap-3">
          <SlidersHorizontal className="h-4 w-4 text-[#787B86]" />
          Canvas background gradient
        </span>
        <span className="text-[12px] text-[#787B86]">{useGradientBg ? 'Gradient' : 'Solid'}</span>
      </button>
      <button
        type="button"
        onClick={() => {
          onResetChart();
          onClose();
        }}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[13.5px] font-medium text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
      >
        <RotateCcw className="h-4 w-4 text-[#787B86]" />
        Reset chart view & scale
      </button>
      <button
        type="button"
        disabled={drawingCount === 0}
        onClick={() => {
          onClearDrawings();
          onClose();
        }}
        className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-left text-[13.5px] font-medium text-[#991F29] hover:bg-[#F4DEDF]/40 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      >
        <span className="flex items-center gap-3">
          <Trash2 className="h-4 w-4" />
          Remove all drawings
        </span>
        <span className="text-[12px] tabular-nums">{drawingCount}</span>
      </button>
    </div>
  </SheetShell>
);
