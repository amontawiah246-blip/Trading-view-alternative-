import React from 'react';

export const SymbolBadge: React.FC<{
  type: 'btc' | 'gold' | 'nasdaq' | 'sp500' | 'dow' | 'oil' | 'goldbars';
  size?: number;
}> = ({ type, size = 20 }) => {
  if (type === 'btc') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#F7931A" />
        <path
          d="M15.6 10.6c.22-1.48-.9-2.28-2.44-2.81l.5-2-1.22-.3-.49 1.95c-.32-.08-.65-.16-.97-.23l.49-1.96-1.22-.3-.5 2c-.26-.06-.52-.12-.77-.18l.01-.01-1.68-.42-.32 1.3s.9.21.88.22c.49.12.58.45.57.71l-.57 2.28c.03.01.08.02.13.04l-.13-.03-.8 3.2c-.06.15-.21.38-.56.29.01.02-.88-.22-.88-.22l-.6 1.39 1.59.4c.3.07.59.15.87.22l-.5 2.02 1.22.3.5-2c.33.09.66.17.98.25l-.5 1.99 1.22.3.5-2.02c2.08.39 3.64.23 4.3-1.64.53-1.51-.03-2.38-1.12-2.95.8-.18 1.4-.71 1.56-1.79zm-2.79 3.91c-.38 1.51-2.93.69-3.75.49l.67-2.68c.83.21 3.47.62 3.08 2.19zm.38-3.93c-.34 1.37-2.47.67-3.16.5l.61-2.43c.69.17 2.91.49 2.55 1.93z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  if (type === 'gold' || type === 'goldbars') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#E0A510" />
        <path
          d="M9.6 7.5H14.4L15.4 11H8.6L9.6 7.5ZM6.5 12.2H11.3L12.1 15.7H5.7L6.5 12.2ZM12.7 12.2H17.5L18.3 15.7H11.9L12.7 12.2Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  if (type === 'sp500') {
    return (
      <span
        style={{ width: size, height: size, fontSize: Math.max(7, size * 0.36) }}
        className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#D9303E] font-bold tracking-tight text-white tabular-nums"
      >
        500
      </span>
    );
  }
  if (type === 'dow') {
    return (
      <span
        style={{ width: size, height: size, fontSize: Math.max(8, size * 0.42) }}
        className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#56B4E9] font-bold text-white tabular-nums"
      >
        30
      </span>
    );
  }
  if (type === 'oil') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="11" fill="#9AA1AD" />
        <path
          d="M12 6C12 6 7.5 11.4 7.5 14.3C7.5 16.9 9.5 18.8 12 18.8C14.5 18.8 16.5 16.9 16.5 14.3C16.5 11.4 12 6 12 6Z"
          fill="#FFFFFF"
        />
      </svg>
    );
  }
  return (
    <span
      style={{ width: size, height: size, fontSize: Math.max(7, size * 0.35) }}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#56B4E9] font-bold tracking-tight text-white tabular-nums"
    >
      100
    </span>
  );
};

export const MarketStatusBadges: React.FC<{ onClick?: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    title="Continuous 24/7 market feed"
    className="inline-flex h-[24px] shrink-0 items-center overflow-hidden rounded-full cursor-pointer active:opacity-80 transition-opacity"
  >
    <span className="flex h-full w-[25px] items-center justify-center bg-[#DAF0EC]">
      <span className="h-[10px] w-[10px] rounded-full bg-[#056656]" />
    </span>
    <span className="flex h-full w-[25px] items-center justify-center bg-[#FCDDE8]">
      <svg width="13" height="10" viewBox="0 0 14 10" fill="none" aria-hidden="true">
        <path
          d="M1.5 3.4C2.9 1.6 4.8 1.6 6.8 3.2C8.8 4.8 10.6 4.8 12.5 3.1"
          stroke="#AD1457"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M1.5 7.1C2.9 5.3 4.8 5.3 6.8 6.9C8.8 8.5 10.6 8.5 12.5 6.8"
          stroke="#AD1457"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  </button>
);

export const TvEyeOffIcon: React.FC<{ className?: string }> = ({
  className = 'w-[17px] h-[17px]',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M3 12C5.2 8.2 8.4 6.5 12 6.5C15.6 6.5 18.8 8.2 21 12C18.8 15.8 15.6 17.5 12 17.5C8.4 17.5 5.2 15.8 3 12Z"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12" r="2.7" stroke="currentColor" strokeWidth="1.35" />
    <path d="M4.5 19.5L19.5 4.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
  </svg>
);

export const TvEyeIcon: React.FC<{ className?: string }> = ({
  className = 'w-[17px] h-[17px]',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M3 12C5.2 8.2 8.4 6.5 12 6.5C15.6 6.5 18.8 8.2 21 12C18.8 15.8 15.6 17.5 12 17.5C8.4 17.5 5.2 15.8 3 12Z"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12" r="2.7" stroke="currentColor" strokeWidth="1.35" />
  </svg>
);

export const TradingViewLogoMark: React.FC<{ className?: string }> = ({
  className = 'w-[34px] h-[19px]',
}) => (
  <svg viewBox="0 0 40 22" className={className} aria-label="ChartView watermark">
    <g fill="#FFFFFF" stroke="#FFFFFF" strokeWidth="3.2" strokeLinejoin="round">
      <path d="M3 4H16V18H10.5V9.2H3V4Z" />
      <circle cx="21.4" cy="7.1" r="3.4" />
      <path d="M27.8 4H35L29.6 18H22.8L27.8 4Z" />
    </g>
    <g fill="#0F0F0F">
      <path d="M3 4H16V18H10.5V9.2H3V4Z" />
      <circle cx="21.4" cy="7.1" r="3.4" />
      <path d="M27.8 4H35L29.6 18H22.8L27.8 4Z" />
    </g>
  </svg>
);

/* ====== EXACT FLOATING DRAWING TOOLBAR ICONS (1px hairline weight matched to screenshot) ====== */

export const ToolDragDots: React.FC = () => (
  <svg width="7" height="12" viewBox="0 0 8 12" fill="#B8B8B8" aria-hidden="true">
    <circle cx="2" cy="2" r="0.95" />
    <circle cx="6" cy="2" r="0.95" />
    <circle cx="2" cy="6" r="0.95" />
    <circle cx="6" cy="6" r="0.95" />
    <circle cx="2" cy="10" r="0.95" />
    <circle cx="6" cy="10" r="0.95" />
  </svg>
);

const TOOL_ICON_CLASS =
  'h-[20px] w-[20px] min-[380px]:h-[21px] min-[380px]:w-[21px] min-[410px]:h-[22px] min-[410px]:w-[22px] shrink-0';

// 1. Horizontal Line: ──○──
export const ToolHLineIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.05" className={TOOL_ICON_CLASS}>
    <line x1="1.8" y1="12" x2="9.7" y2="12" strokeLinecap="round" />
    <circle cx="12" cy="12" r="2.2" fill="none" />
    <line x1="14.3" y1="12" x2="22.2" y2="12" strokeLinecap="round" />
  </svg>
);

// 2. Trend Line: diagonal with open circle endpoints
export const ToolTrendLineIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.05" className={TOOL_ICON_CLASS}>
    <circle cx="4.3" cy="19.7" r="2.15" />
    <line x1="5.85" y1="18.15" x2="18.15" y2="5.85" strokeLinecap="round" />
    <circle cx="19.7" cy="4.3" r="2.15" />
  </svg>
);

// 3. Fixed Range Volume Profile: left vertical bar w/ bottom circle + 3 stepped bars + right vertical line w/ top circle
export const ToolRangeIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.05" className={TOOL_ICON_CLASS}>
    <line x1="4.4" y1="2.2" x2="4.4" y2="17.3" strokeLinecap="round" />
    <circle cx="4.4" cy="19.6" r="2.1" />
    {/* 3 stepped histogram bars attached to left line */}
    <rect x="4.4" y="5.6" width="4.6" height="3.1" fill="none" />
    <rect x="4.4" y="8.7" width="8.0" height="3.1" fill="none" />
    <rect x="4.4" y="11.8" width="3.4" height="3.1" fill="none" />
    {/* Right vertical line w/ top circle */}
    <circle cx="19.6" cy="4.4" r="2.1" />
    <line x1="19.6" y1="6.7" x2="19.6" y2="21.8" strokeLinecap="round" />
  </svg>
);

// 4. Horizontal Ray: ○────
export const ToolHRayIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.05" className={TOOL_ICON_CLASS}>
    <circle cx="4.2" cy="12" r="2.15" />
    <line x1="6.5" y1="12" x2="22.2" y2="12" strokeLinecap="round" />
  </svg>
);

// 5. Rectangle: square with 4 corner open circles
export const ToolRectIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.05" className={TOOL_ICON_CLASS}>
    <line x1="6.4" y1="4.2" x2="17.6" y2="4.2" />
    <line x1="6.4" y1="19.8" x2="17.6" y2="19.8" />
    <line x1="4.2" y1="6.4" x2="4.2" y2="17.6" />
    <line x1="19.8" y1="6.4" x2="19.8" y2="17.6" />
    <circle cx="4.2" cy="4.2" r="2.1" />
    <circle cx="19.8" cy="4.2" r="2.1" />
    <circle cx="4.2" cy="19.8" r="2.1" />
    <circle cx="19.8" cy="19.8" r="2.1" />
  </svg>
);

// 6. Long Position: 2 horizontal lines with left circles + subtle middle line + crisp thin 'L'
export const ToolLongIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.05" className={TOOL_ICON_CLASS}>
    <circle cx="4.0" cy="4.4" r="2.1" />
    <line x1="6.2" y1="4.4" x2="22.0" y2="4.4" strokeLinecap="round" />
    <path d="M11.7 7.6V12.6H15.0" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" />
    <line x1="4.8" y1="15.4" x2="22.0" y2="15.4" strokeLinecap="round" strokeOpacity="0.65" />
    <circle cx="4.0" cy="19.6" r="2.1" />
    <line x1="6.2" y1="19.6" x2="22.0" y2="19.6" strokeLinecap="round" />
  </svg>
);

// 7. Short Position: 2 horizontal lines with left circles + subtle middle line + crisp thin 'S'
export const ToolShortIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.05" className={TOOL_ICON_CLASS}>
    <circle cx="4.0" cy="4.4" r="2.1" />
    <line x1="6.2" y1="4.4" x2="22.0" y2="4.4" strokeLinecap="round" />
    <line x1="4.8" y1="8.7" x2="22.0" y2="8.7" strokeLinecap="round" strokeOpacity="0.65" />
    <path
      d="M14.5 12.2C14.2 11.7 13.5 11.3 12.6 11.3C11.5 11.3 10.7 11.8 10.7 12.5C10.7 13.8 14.6 13.3 14.6 14.9C14.6 15.6 13.9 16.2 12.7 16.2C11.7 16.2 11.0 15.8 10.7 15.2"
      strokeWidth="1.15"
      strokeLinecap="round"
    />
    <circle cx="4.0" cy="19.6" r="2.1" />
    <line x1="6.2" y1="19.6" x2="22.0" y2="19.6" strokeLinecap="round" />
  </svg>
);

// 8. Fib Retracement: 4 evenly spaced thin lines; right circle on line 2, left circle on line 4
export const ToolFibIcon: React.FC = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.05"
    className="h-[20px] w-[22px] min-[380px]:h-[21px] min-[380px]:w-[23px] min-[410px]:h-[22px] min-[410px]:w-[24px] shrink-0"
  >
    <line x1="1.6" y1="3.4" x2="22.4" y2="3.4" strokeLinecap="round" />
    <line x1="1.6" y1="9.1" x2="17.6" y2="9.1" strokeLinecap="round" />
    <circle cx="19.9" cy="9.1" r="2.1" />
    <line x1="1.6" y1="14.9" x2="22.4" y2="14.9" strokeLinecap="round" />
    <circle cx="4.1" cy="20.6" r="2.1" />
    <line x1="6.4" y1="20.6" x2="22.4" y2="20.6" strokeLinecap="round" />
  </svg>
);

/* ====== EXACT BOTTOM ACTION BAR ICONS (matched pixel-by-pixel to bottom.png) ====== */

// Pencil with squiggly drawing wave line underneath (exact match to zoomed reference screenshot)
export const FountainPenIcon: React.FC<{ className?: string }> = ({
  className = 'w-[25px] h-[25px]',
}) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
    {/* Tilted diagonal pencil body with rounded cap and sharp down-left tip */}
    <path
      d="M15.9 2.6L20.1 6.8L10.6 16.3L5.6 17.4L6.7 12.4L15.9 2.6Z"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
    <line x1="13.5" y1="5.0" x2="17.7" y2="9.2" strokeLinecap="round" />
    {/* Crisp sweeping squiggle wave beneath tip */}
    <path
      d="M3.2 21.1C5.2 19.3 6.8 18.8 8.6 19.9C10.4 21.0 12.1 20.0 13.7 18.8C15.0 17.9 16.4 18.2 17.6 19.4"
      strokeLinecap="round"
      strokeWidth="1.65"
    />
  </svg>
);

// Two separate hollow outlined zigzag chevron bars going up-right (exact match to zoomed reference screenshot)
export const IndicatorsActionIcon: React.FC<{ className?: string }> = ({
  className = 'w-[26px] h-[26px]',
}) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
    {/* Left lower up-right chevron bar */}
    <path
      d="M2.2 15.8L8.0 10.0L12.7 14.7L10.6 16.8L8.0 14.2L4.3 17.9L2.2 15.8Z"
      strokeLinejoin="round"
    />
    {/* Right upper down-right chevron bar */}
    <path
      d="M11.3 9.2L13.4 7.1L16.0 9.7L19.7 6.0L21.8 8.1L16.0 13.9L11.3 9.2Z"
      strokeLinejoin="round"
    />
  </svg>
);

// Three hollow outlined circles (exact match to zoomed reference ••• icon)
export const HollowMoreIcon: React.FC<{ className?: string }> = ({
  className = 'w-[23px] h-[23px]',
}) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
    <circle cx="5.2" cy="12" r="2.1" />
    <circle cx="12" cy="12" r="2.1" />
    <circle cx="18.8" cy="12" r="2.1" />
  </svg>
);

// Solid filled curved Undo arrow (exact screenshot!)
export const UndoActionIcon: React.FC<{ className?: string }> = ({
  className = 'w-[20px] h-[20px]',
}) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M11.2 7.2V3.8L4.4 10.4L11.2 17V13.4C15.8 13.4 18.8 14.8 21 18C20.2 12.3 16.9 7.6 11.2 7.2Z" />
  </svg>
);

// Solid filled curved Redo arrow (exact screenshot!)
export const RedoActionIcon: React.FC<{ className?: string }> = ({
  className = 'w-[20px] h-[20px]',
}) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M12.8 7.2V3.8L19.6 10.4L12.8 17V13.4C8.2 13.4 5.2 14.8 3 18C3.8 12.3 7.1 7.6 12.8 7.2Z" />
  </svg>
);

/* ====== EXACT BOTTOM NAVIGATION BAR ICONS (matched pixel-by-pixel to bottom.png) ====== */

// Watchlist: bookmark outline with 3 horizontal lines inside
export const NavWatchlistIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M6.2 4H17.8V19.8L12 16.5L6.2 19.8V4Z"
      fill={active ? '#131722' : 'none'}
      stroke="#131722"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <line
      x1="9"
      y1="7.8"
      x2="15"
      y2="7.8"
      stroke={active ? '#FFFFFF' : '#131722'}
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <line
      x1="9"
      y1="10.9"
      x2="15"
      y2="10.9"
      stroke={active ? '#FFFFFF' : '#131722'}
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <line
      x1="9"
      y1="14"
      x2="15"
      y2="14"
      stroke={active ? '#FFFFFF' : '#131722'}
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

// Chart: filled dark rounded square with crisp white zigzag line
export const NavChartIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect
      x="2.8"
      y="3.2"
      width="18.4"
      height="17.6"
      rx="5"
      fill={active ? '#131722' : 'none'}
      stroke="#131722"
      strokeWidth={active ? '0' : '1.75'}
    />
    <path
      d="M6.8 14.8L10.3 10.6L13.5 13.4L17.2 9.2"
      stroke={active ? '#FFFFFF' : '#131722'}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Explore: circle with diamond compass needle
export const NavExploreIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle
      cx="12"
      cy="12"
      r="8.8"
      fill={active ? '#131722' : 'none'}
      stroke="#131722"
      strokeWidth="1.75"
    />
    <path
      d="M15.6 8.4L13.4 13.4L8.4 15.6L10.6 10.6L15.6 8.4Z"
      fill={active ? '#FFFFFF' : 'none'}
      stroke={active ? '#FFFFFF' : '#131722'}
      strokeWidth="1.55"
      strokeLinejoin="round"
    />
  </svg>
);

// Community: two overlapping user silhouettes
export const NavCommunityIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle
      cx="9.5"
      cy="8.3"
      r="3.1"
      fill={active ? '#131722' : 'none'}
      stroke="#131722"
      strokeWidth="1.65"
    />
    <path
      d="M3.8 19C3.8 15.6 6.2 13.5 9.5 13.5C12.8 13.5 15.2 15.6 15.2 19"
      stroke="#131722"
      strokeWidth="1.65"
      strokeLinecap="round"
    />
    <circle cx="16.2" cy="9.7" r="2.2" stroke="#131722" strokeWidth="1.5" />
    <path
      d="M16.2 14.3C18.4 14.5 20.1 16.3 20.2 18.8"
      stroke="#131722"
      strokeWidth="1.55"
      strokeLinecap="round"
    />
  </svg>
);

// Profile: exact #609F96 circle with crisp white 'A' (no dark border ring in screenshot)
export const NavProfileIcon: React.FC<{ active?: boolean }> = ({ active }) => (
  <span
    className={`inline-flex h-[24px] w-[24px] items-center justify-center rounded-full bg-[#609F96] text-[12px] font-semibold text-white transition-transform ${
      active ? 'scale-105' : ''
    }`}
  >
    A
  </span>
);
