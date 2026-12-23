import React, { useEffect, useState } from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight, MoreHorizontal, X } from 'lucide-react';
import {
  ButtonVisibilityMode,
  ChartSettings,
  DEFAULT_CHART_SETTINGS,
  DrawingLineStyle,
  LabelLineMode,
  VisibilityMode,
} from '../types/chart';
import { TV_COLOR_MATRIX } from '../data/drawingToolsCatalog';

export type SettingsSection =
  | 'root'
  | 'symbol'
  | 'status'
  | 'scales'
  | 'canvas'
  | 'trading'
  | 'alerts'
  | 'events';

interface ChartSettingsModalProps {
  open: boolean;
  initialSection?: SettingsSection;
  settings: ChartSettings;
  onClose: () => void;
  onApply: (next: ChartSettings) => void;
}

const CHECKER_BG: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(45deg, #D1D4DC 25%, transparent 25%), linear-gradient(-45deg, #D1D4DC 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #D1D4DC 75%), linear-gradient(-45deg, transparent 75%, #D1D4DC 75%)',
  backgroundSize: '8px 8px',
  backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0px',
  backgroundColor: '#FFFFFF',
};

const HEX_WITH_ALPHA = (hex: string, opacity: number) => {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, opacity / 100))})`;
};

// Crisp hairline category icons matching Screenshot 115658
const SymbolIcon = () => (
  <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.5">
    <line x1="8" y1="4" x2="8" y2="7" />
    <rect x="6" y="7" width="4" height="9" rx="0.5" />
    <line x1="8" y1="16" x2="8" y2="20" />
    <line x1="16" y1="5" x2="16" y2="10" />
    <rect x="14" y="10" width="4" height="5" rx="0.5" />
    <line x1="16" y1="15" x2="16" y2="19" />
  </svg>
);

const StatusLineIcon = () => (
  <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round">
    <line x1="4.5" y1="8.5" x2="19.5" y2="8.5" />
    <line x1="4.5" y1="12.5" x2="13.5" y2="12.5" />
    <line x1="4.5" y1="16.5" x2="16.5" y2="16.5" />
  </svg>
);

const ScalesIcon = () => (
  <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5.5 4.5v14h14" />
    <path d="M5.5 9.5h2.5M5.5 13.5h2.5M10.5 18.5v-2.5M15.5 18.5v-2.5" />
    <path d="M10.5 11.5l3-3 3.5 2.5" />
  </svg>
);

const CanvasIcon = () => (
  <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.5 5.5l4 4L9 19H5v-4l9.5-9.5Z" />
    <path d="M12.5 7.5l4 4" />
  </svg>
);

const TradingIcon = () => (
  <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3.5 14.5l4.8-4.8 3.2 3.2 4.5-4.5" />
    <path d="M5.2 16.5l3.1-3.1 3.2 3.2 6.8-6.8" />
    <path d="M13 6l3.6 3.6 3.9-3.9" />
  </svg>
);

const AlertsIcon = () => (
  <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="13" r="6.8" />
    <path d="M12 9.5V13l2.4 1.6" />
    <path d="M5.5 6.8L8.2 4.6" />
    <path d="M18.5 6.8l-2.7-2.2" />
    <path d="M7.5 18.6L6 20.4" />
    <path d="M16.5 18.6l1.5 1.8" />
  </svg>
);

const EventsIcon = () => (
  <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4.5" y="6" width="15" height="13.5" rx="2" />
    <line x1="4.5" y1="10.2" x2="19.5" y2="10.2" />
    <line x1="8.5" y1="4" x2="8.5" y2="7.2" />
    <line x1="15.5" y1="4" x2="15.5" y2="7.2" />
    <circle cx="12" cy="14.8" r="1.2" fill="currentColor" stroke="none" />
  </svg>
);

const SectionHeader: React.FC<{ children: React.ReactNode; first?: boolean }> = ({ children, first }) => (
  <div className={`${first ? 'pt-2' : 'pt-7'} pb-3 text-[11px] font-medium uppercase tracking-[0.04em] text-[#787B86]`}>
    {children}
  </div>
);

const HintBadge: React.FC<{ symbol?: '?' | 'i'; title?: string }> = ({ symbol = '?', title }) => (
  <span
    title={title}
    className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-[#B2B6BE] text-[11px] font-semibold leading-none text-white"
  >
    {symbol}
  </span>
);

const TvCheckbox: React.FC<{
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  hint?: '?' | 'i';
  hintText?: string;
  disabled?: boolean;
}> = ({ checked, onChange, label, hint, hintText, disabled }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`flex min-w-0 items-center gap-[12px] text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed`}
  >
    <span
      className={`flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-[4px] transition-colors ${
        checked
          ? 'bg-[#131722] border border-[#131722] text-white'
          : 'bg-white border-[1.5px] border-[#A3A6AF] text-transparent'
      }`}
    >
      <Check className="h-[13px] w-[13px]" strokeWidth={3} />
    </span>
    <span className="flex items-center gap-2 text-[14.5px] leading-snug text-[#131722]">
      <span>{label}</span>
      {hint && <HintBadge symbol={hint} title={hintText} />}
    </span>
  </button>
);

const TvSelect = <T extends string | number>({
  value,
  options,
  onChange,
  disabled,
  className = 'flex-1 max-w-[205px]',
}: {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
  disabled?: boolean;
  className?: string;
}) => (
  <div className={`relative ${className}`}>
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => {
        const raw = e.target.value;
        const found = options.find((o) => String(o.value) === raw);
        if (found) onChange(found.value);
      }}
      className={`h-[40px] w-full appearance-none rounded-[10px] border border-[#E0E3EB] bg-white pl-3 pr-8 text-[14px] text-[#131722] focus:border-[#131722] focus:outline-none disabled:bg-[#F7F8FA] disabled:text-[#A3A6AF] disabled:cursor-not-allowed cursor-pointer`}
    >
      {options.map((opt) => (
        <option key={String(opt.value)} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#131722] opacity-70" />
  </div>
);

interface ActivePicker {
  label: string;
  color: string;
  opacity?: number;
  lineStyle?: DrawingLineStyle;
  onChangeColor: (hex: string) => void;
  onChangeOpacity?: (val: number) => void;
  onChangeLineStyle?: (style: DrawingLineStyle) => void;
}

const ColorSquareButton: React.FC<{
  color: string;
  opacity?: number;
  splitColor?: string;
  lineStyle?: DrawingLineStyle;
  disabled?: boolean;
  onClick: () => void;
  ariaLabel: string;
}> = ({ color, opacity = 100, splitColor, lineStyle, disabled, onClick, ariaLabel }) => {
  const showLinePill = lineStyle !== undefined;
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      className={`inline-flex h-[40px] shrink-0 items-center justify-center rounded-[10px] border border-[#E0E3EB] bg-white p-[4px] transition-colors hover:border-[#B2B6BE] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed ${
        showLinePill ? 'gap-2.5 pr-3' : ''
      }`}
    >
      <span
        className="relative h-[30px] w-[30px] overflow-hidden rounded-[6px] border border-black/10"
        style={opacity < 100 ? CHECKER_BG : undefined}
      >
        {splitColor ? (
          <span
            className="absolute inset-0"
            style={{
              background: `linear-gradient(225deg, ${color} 0%, ${color} 50%, ${splitColor} 50%, ${splitColor} 100%)`,
            }}
          />
        ) : (
          <span
            className="absolute inset-0"
            style={{ backgroundColor: HEX_WITH_ALPHA(color, opacity) }}
          />
        )}
      </span>
      {showLinePill && (
        <span className="flex w-[26px] items-center justify-center">
          <svg viewBox="0 0 28 6" className="h-[6px] w-[26px]">
            <line
              x1="0"
              y1="3"
              x2="28"
              y2="3"
              stroke={disabled ? '#B2B6BE' : '#5D626E'}
              strokeWidth="1.6"
              strokeDasharray={
                lineStyle === 'dashed' ? '4 3' : lineStyle === 'dotted' ? '1.5 2.5' : undefined
              }
            />
          </svg>
        </span>
      )}
    </button>
  );
};

export const ChartSettingsModal: React.FC<ChartSettingsModalProps> = ({
  open,
  initialSection = 'root',
  settings,
  onClose,
  onApply,
}) => {
  const [section, setSection] = useState<SettingsSection>(initialSection);
  const [draft, setDraft] = useState<ChartSettings>(settings);
  const [picker, setPicker] = useState<ActivePicker | null>(null);
  const [footerMenuOpen, setFooterMenuOpen] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(settings);
      setSection(initialSection);
      setPicker(null);
      setFooterMenuOpen(false);
    }
  }, [open, settings, initialSection]);

  if (!open) return null;

  const patch = <K extends keyof ChartSettings>(key: K, value: ChartSettings[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const sectionTitles: Record<SettingsSection, string> = {
    root: 'Settings',
    symbol: 'Symbol',
    status: 'Status line',
    scales: 'Scales and lines',
    canvas: 'Canvas',
    trading: 'Trading',
    alerts: 'Alerts',
    events: 'Events',
  };

  const visibilityOptions: Array<{ value: VisibilityMode; label: string }> = [
    { value: 'Visible on tap', label: 'Visible on tap' },
    { value: 'Always visible', label: 'Always visible' },
    { value: 'Always invisible', label: 'Always invisible' },
  ];

  const buttonVisOptions: Array<{ value: ButtonVisibilityMode; label: string }> = [
    { value: 'Always visible', label: 'Always visible' },
    { value: 'Visible on tap', label: 'Visible on tap' },
    { value: 'Hidden', label: 'Hidden' },
  ];

  const labelLineOptions: Array<{ value: LabelLineMode; label: string }> = [
    { value: 'Value, line', label: 'Value, line' },
    { value: 'Value', label: 'Value' },
    { value: 'Hidden', label: 'Hidden' },
  ];

  const rootRows: Array<{ id: SettingsSection; label: string; icon: React.ReactNode }> = [
    { id: 'symbol', label: 'Symbol', icon: <SymbolIcon /> },
    { id: 'status', label: 'Status line', icon: <StatusLineIcon /> },
    { id: 'scales', label: 'Scales and lines', icon: <ScalesIcon /> },
    { id: 'canvas', label: 'Canvas', icon: <CanvasIcon /> },
    { id: 'trading', label: 'Trading', icon: <TradingIcon /> },
    { id: 'alerts', label: 'Alerts', icon: <AlertsIcon /> },
    { id: 'events', label: 'Events', icon: <EventsIcon /> },
  ];

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col bg-white animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Chart settings"
    >
      {/* Top Header Bar */}
      <div className="flex h-[58px] shrink-0 items-center justify-between px-4 bg-white">
        <div className="flex items-center gap-2">
          {section !== 'root' && (
            <button
              type="button"
              aria-label="Back to Settings"
              onClick={() => {
                setSection('root');
                setPicker(null);
              }}
              className="flex h-9 w-9 -ml-2 items-center justify-center rounded-full text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
            >
              <ChevronLeft className="h-[24px] w-[24px]" strokeWidth={1.7} />
            </button>
          )}
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#131722]">
            {sectionTitles[section]}
          </h2>
        </div>
        <button
          type="button"
          aria-label="Close chart settings"
          onClick={onClose}
          className="flex h-9 w-9 -mr-1.5 items-center justify-center rounded-full text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
        >
          <X className="h-[23px] w-[23px]" strokeWidth={1.7} />
        </button>
      </div>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-5 pb-6">
        {/* ROOT HUB */}
        {section === 'root' && (
          <div className="pt-1">
            {rootRows.map((row) => (
              <button
                key={row.id}
                type="button"
                onClick={() => setSection(row.id)}
                className="flex h-[54px] w-full items-center justify-between rounded-[10px] px-1 text-left text-[#131722] transition-colors hover:bg-[#F7F8FA] active:bg-[#EFEFF2] cursor-pointer"
              >
                <span className="flex items-center gap-4">
                  <span className="text-[#131722]">{row.icon}</span>
                  <span className="text-[16px] font-normal text-[#131722]">{row.label}</span>
                </span>
                <ChevronRight className="h-[19px] w-[19px] text-[#5D626E]" strokeWidth={1.7} />
              </button>
            ))}
          </div>
        )}

        {/* SYMBOL (Screenshot 115709) */}
        {section === 'symbol' && (
          <div className="space-y-4">
            <SectionHeader first>Candles</SectionHeader>
            <TvCheckbox
              checked={draft.colorBarsBasedOnPrevClose}
              onChange={(v) => patch('colorBarsBasedOnPrevClose', v)}
              label="Color bars based on previous close"
            />
            <div className="flex items-center justify-between gap-3">
              <TvCheckbox
                checked={draft.showBody}
                onChange={(v) => patch('showBody', v)}
                label="Body"
              />
              <div className="flex items-center gap-2.5">
                <ColorSquareButton
                  ariaLabel="Bull candle body color"
                  color={draft.bodyBullColor}
                  onClick={() =>
                    setPicker({
                      label: 'Body (Bull)',
                      color: draft.bodyBullColor,
                      onChangeColor: (hex) => patch('bodyBullColor', hex),
                    })
                  }
                />
                <ColorSquareButton
                  ariaLabel="Bear candle body color"
                  color={draft.bodyBearColor}
                  onClick={() =>
                    setPicker({
                      label: 'Body (Bear)',
                      color: draft.bodyBearColor,
                      onChangeColor: (hex) => patch('bodyBearColor', hex),
                    })
                  }
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <TvCheckbox
                checked={draft.showBorders}
                onChange={(v) => patch('showBorders', v)}
                label="Borders"
              />
              <div className="flex items-center gap-2.5">
                <ColorSquareButton
                  ariaLabel="Bull candle border color"
                  color={draft.borderBullColor}
                  onClick={() =>
                    setPicker({
                      label: 'Borders (Bull)',
                      color: draft.borderBullColor,
                      onChangeColor: (hex) => patch('borderBullColor', hex),
                    })
                  }
                />
                <ColorSquareButton
                  ariaLabel="Bear candle border color"
                  color={draft.borderBearColor}
                  onClick={() =>
                    setPicker({
                      label: 'Borders (Bear)',
                      color: draft.borderBearColor,
                      onChangeColor: (hex) => patch('borderBearColor', hex),
                    })
                  }
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <TvCheckbox
                checked={draft.showWick}
                onChange={(v) => patch('showWick', v)}
                label="Wick"
              />
              <div className="flex items-center gap-2.5">
                <ColorSquareButton
                  ariaLabel="Bull candle wick color"
                  color={draft.wickBullColor}
                  onClick={() =>
                    setPicker({
                      label: 'Wick (Bull)',
                      color: draft.wickBullColor,
                      onChangeColor: (hex) => patch('wickBullColor', hex),
                    })
                  }
                />
                <ColorSquareButton
                  ariaLabel="Bear candle wick color"
                  color={draft.wickBearColor}
                  onClick={() =>
                    setPicker({
                      label: 'Wick (Bear)',
                      color: draft.wickBearColor,
                      onChangeColor: (hex) => patch('wickBearColor', hex),
                    })
                  }
                />
              </div>
            </div>

            <SectionHeader>Data modification</SectionHeader>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[14.5px] text-[#131722]">Precision</span>
              <TvSelect
                value={draft.precision}
                options={[
                  { value: 'Default', label: 'Default' },
                  { value: '1/10', label: '1/10' },
                  { value: '1/100', label: '1/100' },
                  { value: '1/1000', label: '1/1000' },
                  { value: '1/10000', label: '1/10000' },
                  { value: '1/100000', label: '1/100000' },
                ]}
                onChange={(v) => patch('precision', v)}
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <span className="text-[14.5px] text-[#131722]">Timezone</span>
              <TvSelect
                value={draft.timezone}
                options={[
                  { value: 'UTC', label: 'UTC' },
                  { value: 'New York', label: 'New York (UTC-5)' },
                  { value: 'London', label: 'London (UTC+0)' },
                  { value: 'Tokyo', label: 'Tokyo (UTC+9)' },
                  { value: 'Local', label: 'Local' },
                ]}
                onChange={(v) => patch('timezone', v)}
              />
            </div>
          </div>
        )}

        {/* STATUS LINE (Screenshot 115732) */}
        {section === 'status' && (
          <div className="space-y-4">
            <SectionHeader first>Instrument</SectionHeader>
            <TvCheckbox checked={draft.showLogo} onChange={(v) => patch('showLogo', v)} label="Logo" />
            <div className="flex items-center justify-between gap-3">
              <TvCheckbox
                checked={draft.showTitle}
                onChange={(v) => patch('showTitle', v)}
                label="Title"
              />
              <TvSelect
                value={draft.titleDisplay}
                disabled={!draft.showTitle}
                options={[
                  { value: 'Name', label: 'Name' },
                  { value: 'Description', label: 'Description' },
                  { value: 'Ticker', label: 'Ticker' },
                ]}
                onChange={(v) => patch('titleDisplay', v)}
                className="w-[155px]"
              />
            </div>
            <TvCheckbox
              checked={draft.showOpenMarketStatus}
              onChange={(v) => patch('showOpenMarketStatus', v)}
              label="Open market status"
            />
            <TvCheckbox
              checked={draft.showChartValues}
              onChange={(v) => patch('showChartValues', v)}
              label="Chart values"
            />
            <TvCheckbox
              checked={draft.showBarChangeValues}
              onChange={(v) => patch('showBarChangeValues', v)}
              label="Bar change values"
            />
            <TvCheckbox
              checked={draft.showVolume}
              onChange={(v) => patch('showVolume', v)}
              label="Volume"
            />
            <TvCheckbox
              checked={draft.showLastDayChangeValues}
              onChange={(v) => patch('showLastDayChangeValues', v)}
              label="Last day change values"
            />

            <SectionHeader>Indicators</SectionHeader>
            <TvCheckbox
              checked={draft.showIndicatorTitles}
              onChange={(v) => patch('showIndicatorTitles', v)}
              label="Titles"
            />
            <div className="pl-7">
              <TvCheckbox
                checked={draft.showIndicatorInputs}
                onChange={(v) => patch('showIndicatorInputs', v)}
                disabled={!draft.showIndicatorTitles}
                label="Inputs"
              />
            </div>
            <TvCheckbox
              checked={draft.showIndicatorValues}
              onChange={(v) => patch('showIndicatorValues', v)}
              label="Values"
            />

            <div className="pt-2 flex items-center justify-between gap-4">
              <TvCheckbox
                checked={draft.showStatusBackground}
                onChange={(v) => patch('showStatusBackground', v)}
                label="Background"
              />
              <div className="relative flex w-[148px] items-center">
                <div
                  className="h-[8px] w-full overflow-hidden rounded-full border border-[#E0E3EB]"
                  style={CHECKER_BG}
                >
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${draft.statusBackgroundOpacity}%`,
                      background: 'linear-gradient(90deg, rgba(41,98,255,0.2), #2962FF)',
                    }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  disabled={!draft.showStatusBackground}
                  value={draft.statusBackgroundOpacity}
                  onChange={(e) => patch('statusBackgroundOpacity', Number(e.target.value))}
                  aria-label="Status line background opacity"
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 h-[20px] w-[20px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#F7F8FA] shadow-[0_1px_4px_rgba(19,23,34,0.3)]"
                  style={{ left: `${draft.statusBackgroundOpacity}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* SCALES AND LINES (Screenshots 115805 & 115849) */}
        {section === 'scales' && (
          <div className="space-y-4">
            <SectionHeader first>Price scale</SectionHeader>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Currency and Unit</span>
              <TvSelect
                value={draft.currencyAndUnit}
                options={visibilityOptions}
                onChange={(v) => patch('currencyAndUnit', v)}
                className="w-[175px]"
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Scale modes (A and L)</span>
              <TvSelect
                value={draft.scaleModesAL}
                options={visibilityOptions}
                onChange={(v) => patch('scaleModesAL', v)}
                className="w-[175px]"
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <TvCheckbox
                checked={draft.lockPriceToBarRatio}
                onChange={(v) => patch('lockPriceToBarRatio', v)}
                label="Lock price to bar ratio"
              />
              <input
                type="number"
                step="0.0001"
                disabled={!draft.lockPriceToBarRatio}
                value={draft.priceToBarRatio}
                onChange={(e) => patch('priceToBarRatio', Number(e.target.value) || 0)}
                className="h-[40px] w-[124px] rounded-[10px] border border-[#E0E3EB] px-3 text-[13.5px] tabular-nums text-[#131722] disabled:bg-[#F7F8FA] disabled:text-[#A3A6AF] focus:border-[#131722] focus:outline-none"
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Scales placement</span>
              <TvSelect
                value={draft.scalesPlacement}
                options={[
                  { value: 'Auto', label: 'Auto' },
                  { value: 'Right', label: 'Right' },
                  { value: 'Left', label: 'Left' },
                ]}
                onChange={(v) => patch('scalesPlacement', v)}
                className="w-[140px]"
              />
            </div>

            <SectionHeader>Price labels &amp; lines</SectionHeader>
            <TvCheckbox
              checked={draft.noOverlappingLabels}
              onChange={(v) => patch('noOverlappingLabels', v)}
              label="No overlapping labels"
            />
            <TvCheckbox
              checked={draft.plusButton}
              onChange={(v) => patch('plusButton', v)}
              label="Plus button"
              hint="?"
              hintText="Shows quick order/alert plus button on the price scale"
            />
            <TvCheckbox
              checked={draft.countdownToBarClose}
              onChange={(v) => patch('countdownToBarClose', v)}
              label="Countdown to bar close"
            />

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[14.5px] text-[#131722]">Symbol</span>
                <div className="flex items-center gap-2">
                  <TvSelect
                    value={draft.symbolLabelMode}
                    options={labelLineOptions}
                    onChange={(v) => patch('symbolLabelMode', v)}
                    className="w-[138px]"
                  />
                  <ColorSquareButton
                    ariaLabel="Symbol price line color"
                    color="#0F0F0F"
                    splitColor={draft.symbolLineColor}
                    onClick={() =>
                      setPicker({
                        label: 'Symbol line',
                        color: draft.symbolLineColor,
                        lineStyle: draft.symbolLineStyle,
                        onChangeColor: (hex) => patch('symbolLineColor', hex),
                        onChangeLineStyle: (s) => patch('symbolLineStyle', s),
                      })
                    }
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <div className="rounded-[10px] border border-[#E0E3EB] bg-white px-3 py-2 text-[13px] text-[#131722]">
                  Value according to scale
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="max-w-[160px] text-[14.5px] leading-snug text-[#131722]">
                Indicators and financials
              </span>
              <TvSelect
                value={draft.indicatorsLabelMode}
                options={[
                  { value: 'Value', label: 'Value' },
                  { value: 'Hidden', label: 'Hidden' },
                ]}
                onChange={(v) => patch('indicatorsLabelMode', v)}
                className="w-[138px]"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">High and low</span>
              <div className="flex items-center gap-2">
                <TvSelect
                  value={draft.highLowMode}
                  options={labelLineOptions}
                  onChange={(v) => patch('highLowMode', v)}
                  className="w-[138px]"
                />
                <ColorSquareButton
                  ariaLabel="High and low color"
                  color={draft.highLowColor}
                  onClick={() =>
                    setPicker({
                      label: 'High and low',
                      color: draft.highLowColor,
                      lineStyle: draft.highLowLineStyle,
                      onChangeColor: (hex) => patch('highLowColor', hex),
                      onChangeLineStyle: (s) => patch('highLowLineStyle', s),
                    })
                  }
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Bid and ask</span>
              <div className="flex items-center gap-2">
                <TvSelect
                  value={draft.bidAskMode}
                  options={labelLineOptions}
                  onChange={(v) => patch('bidAskMode', v)}
                  className="w-[122px]"
                />
                <ColorSquareButton
                  ariaLabel="Bid line color"
                  color={draft.bidColor}
                  onClick={() =>
                    setPicker({
                      label: 'Bid color',
                      color: draft.bidColor,
                      onChangeColor: (hex) => patch('bidColor', hex),
                    })
                  }
                />
                <ColorSquareButton
                  ariaLabel="Ask line color"
                  color={draft.askColor}
                  onClick={() =>
                    setPicker({
                      label: 'Ask color',
                      color: draft.askColor,
                      onChangeColor: (hex) => patch('askColor', hex),
                    })
                  }
                />
              </div>
            </div>

            <SectionHeader>Time scale</SectionHeader>
            <TvCheckbox
              checked={draft.dayOfWeekOnLabels}
              onChange={(v) => patch('dayOfWeekOnLabels', v)}
              label="Day of week on labels"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Date format</span>
              <TvSelect
                value={draft.dateFormat}
                options={[
                  { value: "Mon 29 Sep '97", label: "Mon 29 Sep '97" },
                  { value: '29 Sep 97', label: '29 Sep 97' },
                  { value: '1997-09-29', label: '1997-09-29' },
                  { value: '29/09/1997', label: '29/09/1997' },
                ]}
                onChange={(v) => patch('dateFormat', v)}
                className="w-[175px]"
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Time hours format</span>
              <TvSelect
                value={draft.timeHoursFormat}
                options={[
                  { value: '24-hours', label: '24-hours' },
                  { value: '12-hours', label: '12-hours' },
                ]}
                onChange={(v) => patch('timeHoursFormat', v)}
                className="w-[140px]"
              />
            </div>
            <TvCheckbox
              checked={draft.saveLeftEdgeOnIntervalChange}
              onChange={(v) => patch('saveLeftEdgeOnIntervalChange', v)}
              label="Save chart left edge position when changing interval"
            />
          </div>
        )}

        {/* CANVAS (Screenshots 115904 & 115912) */}
        {section === 'canvas' && (
          <div className="space-y-4">
            <SectionHeader first>Chart basic styles</SectionHeader>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Background</span>
              <div className="flex items-center gap-2">
                <TvSelect
                  value={draft.backgroundType}
                  options={[
                    { value: 'Gradient', label: 'Gradient' },
                    { value: 'Solid', label: 'Solid' },
                  ]}
                  onChange={(v) => patch('backgroundType', v)}
                  className="w-[126px]"
                />
                <ColorSquareButton
                  ariaLabel="Background top color"
                  color={draft.backgroundColorTop}
                  onClick={() =>
                    setPicker({
                      label: draft.backgroundType === 'Gradient' ? 'Background (Top)' : 'Background',
                      color: draft.backgroundColorTop,
                      onChangeColor: (hex) => patch('backgroundColorTop', hex),
                    })
                  }
                />
                {draft.backgroundType === 'Gradient' && (
                  <ColorSquareButton
                    ariaLabel="Background bottom color"
                    color={draft.backgroundColorBottom}
                    onClick={() =>
                      setPicker({
                        label: 'Background (Bottom)',
                        color: draft.backgroundColorBottom,
                        onChangeColor: (hex) => patch('backgroundColorBottom', hex),
                      })
                    }
                  />
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <TvCheckbox
                checked={draft.showVerticalGrid}
                onChange={(v) => patch('showVerticalGrid', v)}
                label="Vertical grid lines"
              />
              <ColorSquareButton
                ariaLabel="Vertical grid line style"
                color={draft.verticalGridColor}
                opacity={draft.showVerticalGrid ? draft.verticalGridOpacity : 0}
                lineStyle={draft.verticalGridStyle}
                disabled={!draft.showVerticalGrid}
                onClick={() =>
                  setPicker({
                    label: 'Vertical grid lines',
                    color: draft.verticalGridColor,
                    opacity: draft.verticalGridOpacity,
                    lineStyle: draft.verticalGridStyle,
                    onChangeColor: (hex) => patch('verticalGridColor', hex),
                    onChangeOpacity: (v) => patch('verticalGridOpacity', v),
                    onChangeLineStyle: (s) => patch('verticalGridStyle', s),
                  })
                }
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <TvCheckbox
                checked={draft.showHorizontalGrid}
                onChange={(v) => patch('showHorizontalGrid', v)}
                label="Horizontal grid lines"
              />
              <ColorSquareButton
                ariaLabel="Horizontal grid line style"
                color={draft.horizontalGridColor}
                opacity={draft.showHorizontalGrid ? draft.horizontalGridOpacity : 0}
                lineStyle={draft.horizontalGridStyle}
                disabled={!draft.showHorizontalGrid}
                onClick={() =>
                  setPicker({
                    label: 'Horizontal grid lines',
                    color: draft.horizontalGridColor,
                    opacity: draft.horizontalGridOpacity,
                    lineStyle: draft.horizontalGridStyle,
                    onChangeColor: (hex) => patch('horizontalGridColor', hex),
                    onChangeOpacity: (v) => patch('horizontalGridOpacity', v),
                    onChangeLineStyle: (s) => patch('horizontalGridStyle', s),
                  })
                }
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Cursor lines</span>
              <ColorSquareButton
                ariaLabel="Cursor lines style"
                color={draft.crosshairColor}
                lineStyle={draft.crosshairStyle}
                onClick={() =>
                  setPicker({
                    label: 'Cursor lines',
                    color: draft.crosshairColor,
                    lineStyle: draft.crosshairStyle,
                    onChangeColor: (hex) => patch('crosshairColor', hex),
                    onChangeLineStyle: (s) => patch('crosshairStyle', s),
                  })
                }
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Watermark</span>
              <div className="flex items-center gap-2">
                <TvSelect
                  value={draft.watermarkMode}
                  options={[
                    { value: 'Replay mode', label: 'Replay mode' },
                    { value: 'Symbol', label: 'Symbol' },
                    { value: 'Hidden', label: 'Hidden' },
                  ]}
                  onChange={(v) => patch('watermarkMode', v)}
                  className="w-[155px]"
                />
                <ColorSquareButton
                  ariaLabel="Watermark color"
                  color={draft.watermarkColor}
                  opacity={draft.watermarkOpacity}
                  onClick={() =>
                    setPicker({
                      label: 'Watermark',
                      color: draft.watermarkColor,
                      opacity: draft.watermarkOpacity,
                      onChangeColor: (hex) => patch('watermarkColor', hex),
                      onChangeOpacity: (v) => patch('watermarkOpacity', v),
                    })
                  }
                />
              </div>
            </div>

            <SectionHeader>Scales</SectionHeader>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Text</span>
              <div className="flex items-center gap-2">
                <ColorSquareButton
                  ariaLabel="Scale text color"
                  color={draft.scaleTextColor}
                  onClick={() =>
                    setPicker({
                      label: 'Scale text',
                      color: draft.scaleTextColor,
                      onChangeColor: (hex) => patch('scaleTextColor', hex),
                    })
                  }
                />
                <TvSelect
                  value={draft.scaleTextSize}
                  options={[
                    { value: 10, label: '10' },
                    { value: 11, label: '11' },
                    { value: 12, label: '12' },
                    { value: 13, label: '13' },
                    { value: 14, label: '14' },
                    { value: 16, label: '16' },
                  ]}
                  onChange={(v) => patch('scaleTextSize', v)}
                  className="w-[100px]"
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Lines</span>
              <ColorSquareButton
                ariaLabel="Scale lines color"
                color={draft.scaleLinesColor}
                opacity={draft.scaleLinesOpacity}
                onClick={() =>
                  setPicker({
                    label: 'Scale lines',
                    color: draft.scaleLinesColor,
                    opacity: draft.scaleLinesOpacity,
                    onChangeColor: (hex) => patch('scaleLinesColor', hex),
                    onChangeOpacity: (v) => patch('scaleLinesOpacity', v),
                  })
                }
              />
            </div>

            <SectionHeader>Buttons</SectionHeader>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Navigation</span>
              <TvSelect
                value={draft.navigationButtons}
                options={buttonVisOptions}
                onChange={(v) => patch('navigationButtons', v)}
                className="w-[168px]"
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Pane</span>
              <TvSelect
                value={draft.paneButtons}
                options={buttonVisOptions}
                onChange={(v) => patch('paneButtons', v)}
                className="w-[168px]"
              />
            </div>

            <SectionHeader>Margins</SectionHeader>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Top</span>
              <div className="flex items-center gap-2.5">
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={draft.marginTop}
                  onChange={(e) => patch('marginTop', Math.max(0, Math.min(40, Number(e.target.value) || 0)))}
                  className="h-[40px] w-[108px] rounded-[10px] border border-[#E0E3EB] px-3 text-[14px] tabular-nums text-[#131722] focus:border-[#131722] focus:outline-none"
                />
                <span className="w-[38px] text-[14px] text-[#131722]">%</span>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Bottom</span>
              <div className="flex items-center gap-2.5">
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={draft.marginBottom}
                  onChange={(e) =>
                    patch('marginBottom', Math.max(0, Math.min(40, Number(e.target.value) || 0)))
                  }
                  className="h-[40px] w-[108px] rounded-[10px] border border-[#E0E3EB] px-3 text-[14px] tabular-nums text-[#131722] focus:border-[#131722] focus:outline-none"
                />
                <span className="w-[38px] text-[14px] text-[#131722]">%</span>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Right</span>
              <div className="flex items-center gap-2.5">
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={draft.marginRight}
                  onChange={(e) =>
                    patch('marginRight', Math.max(0, Math.min(40, Number(e.target.value) || 0)))
                  }
                  className="h-[40px] w-[108px] rounded-[10px] border border-[#E0E3EB] px-3 text-[14px] tabular-nums text-[#131722] focus:border-[#131722] focus:outline-none"
                />
                <span className="w-[38px] text-[14px] text-[#131722]">bars</span>
              </div>
            </div>
          </div>
        )}

        {/* TRADING (Screenshots 115940 & 115947) */}
        {section === 'trading' && (
          <div className="space-y-4">
            <SectionHeader first>General</SectionHeader>
            <div>
              <TvCheckbox
                checked={draft.oneTapTrading}
                onChange={(v) => patch('oneTapTrading', v)}
                label="One-tap trading"
                hint="?"
              />
              <p className="mt-1 pl-[32px] text-[13px] leading-snug text-[#787B86]">
                Instantly place, edit, cancel orders, or close positions without confirmation
              </p>
            </div>
            <div>
              <TvCheckbox
                checked={draft.switchLimitStopOnDrag}
                onChange={(v) => patch('switchLimitStopOnDrag', v)}
                label="Switch between limit and stop orders on drag"
              />
              <p className="mt-1 pl-[32px] text-[13px] leading-snug text-[#787B86]">
                Changes the order type based on where you drag it relative to the current price
              </p>
            </div>
            <TvCheckbox
              checked={draft.showOnlyRejectionNotifications}
              onChange={(v) => patch('showOnlyRejectionNotifications', v)}
              label="Show only rejection notifications"
            />

            <SectionHeader>Appearance</SectionHeader>
            <TvCheckbox
              checked={draft.showPositionsAndOrders}
              onChange={(v) => patch('showPositionsAndOrders', v)}
              label="Positions and orders"
              hint="i"
            />
            <div className="space-y-3 pl-[32px]">
              <div>
                <TvCheckbox
                  checked={draft.showReversePositionButton}
                  onChange={(v) => patch('showReversePositionButton', v)}
                  label="Reverse position button"
                />
                <p className="mt-1 pl-[32px] text-[13px] leading-snug text-[#787B86]">
                  Adds the reverse button next to the open position on the chart
                </p>
              </div>
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[14.5px] text-[#131722]">Trading controls</span>
                  <TvSelect
                    value={draft.tradingControls}
                    options={buttonVisOptions}
                    onChange={(v) => patch('tradingControls', v)}
                    className="w-[162px]"
                  />
                </div>
                <p className="mt-1 text-[13px] leading-snug text-[#787B86]">
                  Sets visibility of elements for trade actions
                </p>
              </div>
            </div>

            <TvCheckbox
              checked={draft.showProfitLossValue}
              onChange={(v) => patch('showProfitLossValue', v)}
              label="Profit and loss value"
              hint="?"
            />
            <div className="space-y-3 pl-[32px]">
              <div className="flex items-center justify-between gap-3">
                <TvCheckbox
                  checked={draft.showPositionsPnL}
                  onChange={(v) => patch('showPositionsPnL', v)}
                  label="Positions"
                />
                <TvSelect
                  value={draft.positionsPnLMode}
                  options={[
                    { value: 'Money', label: 'Money' },
                    { value: 'Ticks', label: 'Ticks' },
                    { value: '%', label: '%' },
                  ]}
                  onChange={(v) => patch('positionsPnLMode', v)}
                  className="w-[120px]"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <TvCheckbox
                  checked={draft.showBracketsPnL}
                  onChange={(v) => patch('showBracketsPnL', v)}
                  label="Brackets"
                />
                <TvSelect
                  value={draft.bracketsPnLMode}
                  options={[
                    { value: 'Money', label: 'Money' },
                    { value: 'Ticks', label: 'Ticks' },
                    { value: '%', label: '%' },
                  ]}
                  onChange={(v) => patch('bracketsPnLMode', v)}
                  className="w-[120px]"
                />
              </div>
            </div>

            <TvCheckbox
              checked={draft.showExecutionMarks}
              onChange={(v) => patch('showExecutionMarks', v)}
              label="Execution marks"
              hint="i"
            />
            <div className="pl-[32px]">
              <TvCheckbox
                checked={draft.showExecutionLabels}
                onChange={(v) => patch('showExecutionLabels', v)}
                label="Execution labels"
              />
            </div>

            <TvCheckbox
              checked={draft.extendPriceLinesAcrossChart}
              onChange={(v) => patch('extendPriceLinesAcrossChart', v)}
              label="Extended price lines across the entire chart width"
            />

            <div className="flex items-center justify-between gap-3">
              <span className="text-[14.5px] text-[#131722]">Order and position alignment</span>
              <TvSelect
                value={draft.orderPositionAlignment}
                options={[
                  { value: 'Right', label: 'Right' },
                  { value: 'Center', label: 'Center' },
                  { value: 'Left', label: 'Left' },
                ]}
                onChange={(v) => patch('orderPositionAlignment', v)}
                className="w-[118px]"
              />
            </div>

            <div>
              <TvCheckbox
                checked={draft.showTradesInSnapshots}
                onChange={(v) => patch('showTradesInSnapshots', v)}
                label="Orders, executions, and positions in chart snapshots"
              />
              <p className="mt-1 pl-[32px] text-[13px] leading-snug text-[#787B86]">
                Shows your trades on the chart in snapshots
              </p>
            </div>
          </div>
        )}

        {/* ALERTS (Screenshot 115958) */}
        {section === 'alerts' && (
          <div className="space-y-4">
            <SectionHeader first>Chart line visibility</SectionHeader>
            <div className="flex items-center gap-4">
              <TvCheckbox
                checked={draft.showAlertLines}
                onChange={(v) => patch('showAlertLines', v)}
                label="Alert lines"
              />
              <ColorSquareButton
                ariaLabel="Alert line color"
                color={draft.alertLineColor}
                splitColor={draft.alertLineAltColor}
                onClick={() =>
                  setPicker({
                    label: 'Alert lines',
                    color: draft.alertLineColor,
                    onChangeColor: (hex) => patch('alertLineColor', hex),
                  })
                }
              />
            </div>
            <TvCheckbox
              checked={draft.onlyActiveAlerts}
              onChange={(v) => patch('onlyActiveAlerts', v)}
              label="Only active alerts"
            />
            <SectionHeader>Notifications</SectionHeader>
            <TvCheckbox
              checked={draft.autoHideToasts}
              onChange={(v) => patch('autoHideToasts', v)}
              label="Automatically hide toasts"
              hint="?"
            />
          </div>
        )}

        {/* EVENTS (Screenshot 120007) */}
        {section === 'events' && (
          <div className="space-y-4">
            <SectionHeader first>Events</SectionHeader>
            <div className="flex items-center justify-between gap-3">
              <TvCheckbox
                checked={draft.showIdeas}
                onChange={(v) => patch('showIdeas', v)}
                label="Ideas"
              />
              <div className="flex items-center gap-2">
                <TvSelect
                  value={draft.ideasFilter}
                  disabled={!draft.showIdeas}
                  options={[
                    { value: 'All ideas', label: 'All ideas' },
                    { value: 'My ideas', label: 'My ideas' },
                    { value: 'Following', label: 'Following' },
                  ]}
                  onChange={(v) => patch('ideasFilter', v)}
                  className="w-[126px]"
                />
                <HintBadge symbol="?" />
              </div>
            </div>

            <TvCheckbox
              checked={draft.showEconomicEvents}
              onChange={(v) => patch('showEconomicEvents', v)}
              label="Economic events"
            />
            <div className="space-y-3 pl-[32px]">
              <TvCheckbox
                checked={draft.onlyFutureEvents}
                onChange={(v) => patch('onlyFutureEvents', v)}
                label="Only future events"
              />
              <div className="flex items-center gap-4">
                <TvCheckbox
                  checked={draft.showEventsBreaks}
                  onChange={(v) => patch('showEventsBreaks', v)}
                  label="Events breaks"
                />
                <ColorSquareButton
                  ariaLabel="Events breaks line style"
                  color={draft.eventsBreaksColor}
                  lineStyle={draft.eventsBreaksStyle}
                  onClick={() =>
                    setPicker({
                      label: 'Events breaks',
                      color: draft.eventsBreaksColor,
                      lineStyle: draft.eventsBreaksStyle,
                      onChangeColor: (hex) => patch('eventsBreaksColor', hex),
                      onChangeLineStyle: (s) => patch('eventsBreaksStyle', s),
                    })
                  }
                />
              </div>
            </div>

            <TvCheckbox
              checked={draft.showLatestNews}
              onChange={(v) => patch('showLatestNews', v)}
              label="Latest news"
            />
            <TvCheckbox
              checked={draft.newsNotification}
              onChange={(v) => patch('newsNotification', v)}
              label="News notification"
            />
          </div>
        )}
      </div>

      {/* Color / Opacity / Line Style Popover */}
      {picker && (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/20 sm:items-center"
          onClick={() => setPicker(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[340px] rounded-t-[16px] bg-white p-4 shadow-[0_12px_36px_rgba(19,23,34,0.2)] sm:rounded-[16px]"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[14.5px] font-semibold text-[#131722]">{picker.label}</span>
              <button
                type="button"
                onClick={() => setPicker(null)}
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#5D626E] hover:bg-[#F3F4F6] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              {TV_COLOR_MATRIX.map((row, ri) => (
                <div key={ri} className="grid grid-cols-10 gap-1.5">
                  {row.map((hex) => {
                    const selected = picker.color.toLowerCase() === hex.toLowerCase();
                    return (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => {
                          picker.onChangeColor(hex);
                          setPicker((prev) => (prev ? { ...prev, color: hex } : null));
                        }}
                        className={`h-[24px] w-full rounded-[5px] border cursor-pointer transition-transform active:scale-95 ${
                          selected
                            ? 'border-[#131722] ring-2 ring-[#1848CC]/40'
                            : 'border-black/10'
                        }`}
                        style={{ backgroundColor: hex }}
                        aria-label={`Color ${hex}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
            {picker.onChangeOpacity && picker.opacity !== undefined && (
              <div className="mt-4 space-y-1.5">
                <div className="flex items-center justify-between text-[12px] text-[#5D626E]">
                  <span>Opacity</span>
                  <span className="tabular-nums font-medium text-[#131722]">
                    {picker.opacity}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={picker.opacity}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    picker.onChangeOpacity?.(val);
                    setPicker((prev) => (prev ? { ...prev, opacity: val } : null));
                  }}
                  className="w-full accent-[#1848CC] cursor-pointer"
                />
              </div>
            )}
            {picker.onChangeLineStyle && picker.lineStyle !== undefined && (
              <div className="mt-4 space-y-1.5">
                <div className="text-[12px] text-[#5D626E]">Line style</div>
                <div className="grid grid-cols-3 gap-2">
                  {(['solid', 'dashed', 'dotted'] as DrawingLineStyle[]).map((st) => {
                    const active = picker.lineStyle === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          picker.onChangeLineStyle?.(st);
                          setPicker((prev) => (prev ? { ...prev, lineStyle: st } : null));
                        }}
                        className={`flex h-[34px] items-center justify-center rounded-[8px] border cursor-pointer ${
                          active
                            ? 'border-[#131722] bg-[#F3F4F6]'
                            : 'border-[#E0E3EB] bg-white hover:bg-[#F7F8FA]'
                        }`}
                        title={st}
                      >
                        <svg viewBox="0 0 38 6" className="h-[6px] w-[38px]">
                          <line
                            x1="0"
                            y1="3"
                            x2="38"
                            y2="3"
                            stroke="#131722"
                            strokeWidth="2"
                            strokeDasharray={
                              st === 'dashed' ? '6 4' : st === 'dotted' ? '2 3.5' : undefined
                            }
                          />
                        </svg>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Bottom Footer Bar (••• / Cancel / Ok) */}
      <div className="relative flex shrink-0 items-center justify-between border-t border-[#ECEEF2] bg-white px-4 py-3 pb-safe">
        <div className="relative">
          <button
            type="button"
            aria-label="Template and reset options"
            onClick={() => setFooterMenuOpen((v) => !v)}
            className="flex h-[40px] w-[54px] items-center justify-center rounded-[10px] border border-[#E0E3EB] bg-white text-[#131722] hover:bg-[#F7F8FA] cursor-pointer"
          >
            <MoreHorizontal className="h-[20px] w-[20px]" />
          </button>
          {footerMenuOpen && (
            <div className="absolute bottom-[48px] left-0 z-20 w-[184px] overflow-hidden rounded-[12px] border border-[#E0E3EB] bg-white py-1 shadow-[0_8px_24px_rgba(19,23,34,0.14)]">
              <button
                type="button"
                onClick={() => {
                  setDraft(DEFAULT_CHART_SETTINGS);
                  setFooterMenuOpen(false);
                }}
                className="flex w-full items-center px-3.5 py-2.5 text-left text-[13.5px] text-[#131722] hover:bg-[#F7F8FA] cursor-pointer"
              >
                Apply defaults
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft(settings);
                  setFooterMenuOpen(false);
                }}
                className="flex w-full items-center px-3.5 py-2.5 text-left text-[13.5px] text-[#131722] hover:bg-[#F7F8FA] cursor-pointer"
              >
                Revert changes
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex h-[40px] items-center justify-center rounded-[10px] border border-[#131722] bg-white px-5 text-[14.5px] font-medium text-[#131722] hover:bg-[#F7F8FA] active:bg-[#EFEFF2] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(draft);
              onClose();
            }}
            className="flex h-[40px] items-center justify-center rounded-[10px] bg-[#131722] px-5 text-[14.5px] font-medium text-white hover:bg-[#2A2E39] active:bg-[#0F0F0F] cursor-pointer"
          >
            Ok
          </button>
        </div>
      </div>
    </div>
  );
};
