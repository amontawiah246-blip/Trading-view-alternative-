import React from 'react';
import {
  ToolFibIcon,
  ToolHLineIcon,
  ToolHRayIcon,
  ToolLongIcon,
  ToolRangeIcon,
  ToolRectIcon,
  ToolShortIcon,
  ToolTrendLineIcon,
} from './TradingIcons';

const C = ({ children, strokeWidth = 1.3 }: { children: React.ReactNode; strokeWidth?: number }) => (
  <svg
    width="26"
    height="26"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="shrink-0"
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const PencilStarIcon: React.FC<{ className?: string }> = ({ className = 'w-[22px] h-[22px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M14.5 3.5L18 7L8.5 16.5L4.5 17.5L5.5 13.5L14.5 3.5Z" />
    <line x1="12.5" y1="5.5" x2="16" y2="9" />
    <path d="M16.5 13.5L17.6 15.8L20 16.1L18.2 17.8L18.7 20.2L16.5 19L14.3 20.2L14.8 17.8L13 16.1L15.4 15.8L16.5 13.5Z" strokeWidth="1.25" />
  </svg>
);

export const ToolMenuIcon: React.FC<{ kind: string; className?: string }> = ({
  kind,
  className = 'w-[22px] h-[22px]',
}) => {
  switch (kind) {
    case 'hide-drawings':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M2.5 11.5C4.6 7.8 7.6 6 11 6C14.4 6 17.4 7.8 19.5 11.5" />
          <path d="M4.5 18.5L17.5 4.5" />
          <circle cx="11" cy="11" r="2.2" />
          <path d="M14.5 17.5L19 13L20.5 14.5L16 19H14.5V17.5Z" />
        </svg>
      );
    case 'hide-indicators':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M2.5 11.5C4.6 7.8 7.6 6 11 6C14.4 6 17.4 7.8 19.5 11.5" />
          <path d="M4.5 18.5L17.5 4.5" />
          <circle cx="11" cy="11" r="2.2" />
          <text x="13" y="20.5" fill="currentColor" stroke="none" fontSize="8.5" fontStyle="italic" fontFamily="serif">ƒx</text>
        </svg>
      );
    case 'hide-positions':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M2.5 11.5C4.6 7.8 7.6 6 11 6C14.4 6 17.4 7.8 19.5 11.5" />
          <path d="M4.5 18.5L17.5 4.5" />
          <circle cx="11" cy="11" r="2.2" />
          <path d="M14 16L16.5 18.5L20 14.5" />
        </svg>
      );
    case 'hide-all':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M2.5 12C4.8 8 8 6.2 12 6.2C16 6.2 19.2 8 21.5 12C19.2 16 16 17.8 12 17.8C8 17.8 4.8 16 2.5 12Z" />
          <circle cx="12" cy="12" r="2.6" />
          <path d="M4.5 19.5L19.5 4.5" />
        </svg>
      );
    case 'remove-drawings':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M4 6.5H16" />
          <path d="M7.5 6.5V4.5H12.5V6.5" />
          <path d="M5.5 6.5L6.5 19H12" />
          <path d="M14.5 17.5L19 13L20.5 14.5L16 19H14.5V17.5Z" />
        </svg>
      );
    case 'remove-indicators':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M4 6.5H16" />
          <path d="M7.5 6.5V4.5H12.5V6.5" />
          <path d="M5.5 6.5L6.5 19H12" />
          <text x="13" y="20.5" fill="currentColor" stroke="none" fontSize="8.5" fontStyle="italic" fontFamily="serif">ƒx</text>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M4.5 6.5H19.5" />
          <path d="M9 6.5V4.2H15V6.5" />
          <path d="M6.5 6.5L7.5 19.5H16.5L17.5 6.5" />
        </svg>
      );
  }
};

export const DrawingCatalogIcon: React.FC<{ id: string }> = ({ id }) => {
  // Reuse our exact screenshot-matched hairline icons for the 8 core favorites
  if (id === 'hline') return <span className="inline-flex scale-[1.12]"><ToolHLineIcon /></span>;
  if (id === 'trendline') return <span className="inline-flex scale-[1.12]"><ToolTrendLineIcon /></span>;
  if (id === 'hray') return <span className="inline-flex scale-[1.12]"><ToolHRayIcon /></span>;
  if (id === 'fib') return <span className="inline-flex scale-[1.12]"><ToolFibIcon /></span>;
  if (id === 'range') return <span className="inline-flex scale-[1.12]"><ToolRangeIcon /></span>;
  if (id === 'long') return <span className="inline-flex scale-[1.12]"><ToolLongIcon /></span>;
  if (id === 'short') return <span className="inline-flex scale-[1.12]"><ToolShortIcon /></span>;
  if (id === 'rectangle') return <span className="inline-flex scale-[1.12]"><ToolRectIcon /></span>;

  switch (id) {
    // ===== TOOLS TAB =====
    case 'measure':
      return (
        <C>
          <path d="M4.2 15.8L15.8 4.2L19.8 8.2L8.2 19.8L4.2 15.8Z" />
          <path d="M13 7L14.5 8.5M10.5 9.5L12.5 11.5M8 12L9.5 13.5" />
        </C>
      );
    case 'eraser':
      return (
        <C>
          <path d="M4.8 15.2L13.5 6.5L18.5 11.5L10.8 19.2H6.5L4.8 17.5V15.2Z" />
          <line x1="9.5" y1="10.5" x2="14.5" y2="15.5" />
          <line x1="10.8" y1="19.2" x2="19.2" y2="19.2" />
        </C>
      );
    case 'keep-drawing':
      return (
        <C>
          <path d="M13.2 4.2L16.2 7.2L7.5 15.9L4.2 16.6L4.9 13.3L13.2 4.2Z" />
          <rect x="13" y="13.8" width="6.6" height="5.5" rx="1.2" />
          <path d="M14.6 13.8V12.2C14.6 11.2 15.4 10.5 16.3 10.5C17.2 10.5 18 11.2 18 12.2V13.8" />
        </C>
      );
    case 'hide-drawings':
      return (
        <C>
          <path d="M3 11.5C5.2 7.8 8 6.2 11.5 6.2C15 6.2 17.8 7.8 20 11.5" />
          <circle cx="11.5" cy="11.5" r="2.3" />
          <path d="M4.8 18.2L17.8 5.2" />
          <path d="M14.2 18.2L18.2 14.2L19.6 15.6L15.6 19.6H14.2V18.2Z" />
        </C>
      );
    case 'lock-drawings':
      return (
        <C>
          <rect x="6" y="10.5" width="12" height="9.2" rx="1.8" />
          <path d="M8.5 10.5V7.8C8.5 5.9 10 4.4 12 4.4C14 4.4 15.5 5.9 15.5 7.8V10.5" />
          <circle cx="12" cy="15.1" r="1.2" />
        </C>
      );
    case 'magnet':
      return (
        <C>
          <path d="M6.5 5.5V12.5C6.5 15.6 8.9 18 12 18C15.1 18 17.5 15.6 17.5 12.5V5.5" />
          <path d="M9.6 5.5V12.5C9.6 13.9 10.7 15 12 15C13.3 15 14.4 13.9 14.4 12.5V5.5" />
          <line x1="6.5" y1="5.5" x2="9.6" y2="5.5" />
          <line x1="14.4" y1="5.5" x2="17.5" y2="5.5" />
          <line x1="6.5" y1="8.8" x2="9.6" y2="8.8" />
          <line x1="14.4" y1="8.8" x2="17.5" y2="8.8" />
        </C>
      );
    case 'remove-drawings':
      return (
        <C>
          <path d="M4.2 6.8H16.2" />
          <path d="M7.6 6.8V4.6H12.8V6.8" />
          <path d="M5.8 6.8L6.8 19.2H12.2" />
          <path d="M14.5 17.8L18.8 13.5L20.2 14.9L15.9 19.2H14.5V17.8Z" />
        </C>
      );
    case 'zoom-in':
      return (
        <C>
          <circle cx="10.8" cy="10.8" r="6.2" />
          <line x1="15.3" y1="15.3" x2="19.6" y2="19.6" />
          <line x1="10.8" y1="8.2" x2="10.8" y2="13.4" />
          <line x1="8.2" y1="10.8" x2="13.4" y2="10.8" />
        </C>
      );
    case 'zoom-out':
      return (
        <C>
          <circle cx="10.8" cy="10.8" r="6.2" />
          <line x1="15.3" y1="15.3" x2="19.6" y2="19.6" />
          <line x1="8.2" y1="10.8" x2="13.4" y2="10.8" />
        </C>
      );

    // ===== TREND TOOLS =====
    case 'ray':
      return (
        <C>
          <circle cx="5" cy="19" r="2" />
          <circle cx="12" cy="12" r="2" />
          <line x1="6.4" y1="17.6" x2="10.6" y2="13.4" />
          <line x1="13.4" y1="10.6" x2="19.8" y2="4.2" />
        </C>
      );
    case 'info-line':
      return (
        <C>
          <circle cx="5.2" cy="17.8" r="1.9" />
          <circle cx="17.2" cy="5.8" r="1.9" />
          <line x1="6.6" y1="16.4" x2="15.8" y2="7.2" />
          <rect x="12.6" y="13.8" width="6.8" height="4.8" rx="1" />
        </C>
      );
    case 'extended-line':
      return (
        <C>
          <line x1="3.5" y1="20.5" x2="8.2" y2="15.8" />
          <circle cx="9.6" cy="14.4" r="1.9" />
          <line x1="11" y1="13" x2="13" y2="11" />
          <circle cx="14.4" cy="9.6" r="1.9" />
          <line x1="15.8" y1="8.2" x2="20.5" y2="3.5" />
        </C>
      );
    case 'trend-angle':
      return (
        <C>
          <circle cx="5" cy="18.5" r="1.9" />
          <circle cx="16.8" cy="6.7" r="1.9" />
          <line x1="6.4" y1="17.1" x2="15.4" y2="8.1" />
          <line x1="6.9" y1="18.5" x2="20" y2="18.5" />
          <path d="M12.8 18.5C12.8 15.8 11.7 13.7 10.2 12.6" strokeDasharray="1.8 1.8" />
        </C>
      );
    case 'vline':
      return (
        <C>
          <line x1="12" y1="3" x2="12" y2="10" />
          <circle cx="12" cy="12" r="2.1" />
          <line x1="12" y1="14" x2="12" y2="21" />
        </C>
      );
    case 'crossline':
      return (
        <C>
          <line x1="3.5" y1="12" x2="9.9" y2="12" />
          <line x1="14.1" y1="12" x2="20.5" y2="12" />
          <line x1="12" y1="3.5" x2="12" y2="9.9" />
          <line x1="12" y1="14.1" x2="12" y2="20.5" />
          <circle cx="12" cy="12" r="2" />
        </C>
      );
    case 'parallel-channel':
      return (
        <C>
          <circle cx="5.2" cy="14" r="1.7" />
          <circle cx="15.2" cy="4.6" r="1.7" />
          <line x1="6.4" y1="12.8" x2="14" y2="5.8" />
          <circle cx="8.8" cy="19.2" r="1.7" />
          <circle cx="18.8" cy="9.8" r="1.7" />
          <line x1="10" y1="18" x2="17.6" y2="11" />
          <line x1="7.5" y1="15.6" x2="16.5" y2="7.2" strokeDasharray="2 2" />
        </C>
      );
    case 'regression-trend':
      return (
        <C>
          <path d="M4.5 11.5L19.5 6.5V14.5L4.5 19.5V11.5Z" />
          <line x1="4.5" y1="15.5" x2="19.5" y2="10.5" strokeDasharray="2 1.8" />
        </C>
      );
    case 'flat-top-bottom':
      return (
        <C>
          <circle cx="5" cy="9.5" r="1.7" />
          <circle cx="19" cy="5.5" r="1.7" />
          <line x1="6.7" y1="9" x2="17.3" y2="6" />
          <circle cx="5" cy="18.2" r="1.7" />
          <circle cx="19" cy="18.2" r="1.7" />
          <line x1="6.7" y1="18.2" x2="17.3" y2="18.2" />
        </C>
      );
    case 'disjoint-channel':
      return (
        <C>
          <circle cx="5" cy="11" r="1.7" />
          <circle cx="18.5" cy="5.5" r="1.7" />
          <line x1="6.6" y1="10.4" x2="16.9" y2="6.2" />
          <circle cx="5" cy="13.5" r="1.7" />
          <circle cx="18.5" cy="18.8" r="1.7" />
          <line x1="6.6" y1="14.1" x2="16.9" y2="18.2" />
        </C>
      );
    case 'pitchfork':
      return (
        <C>
          <circle cx="5" cy="19" r="1.6" />
          <circle cx="8" cy="11" r="1.6" />
          <circle cx="14.5" cy="16.5" r="1.6" />
          <line x1="6.2" y1="17.8" x2="19.2" y2="4.8" />
          <line x1="9.2" y1="9.8" x2="15" y2="4" />
          <line x1="15.7" y1="15.3" x2="20" y2="11" />
          <line x1="8.8" y1="12.2" x2="13.3" y2="15.5" />
        </C>
      );
    case 'schiff-pitchfork':
      return (
        <C>
          <circle cx="4.8" cy="17.5" r="1.6" />
          <circle cx="10.5" cy="10.5" r="1.6" />
          <circle cx="15" cy="17.5" r="1.6" />
          <line x1="6.3" y1="16.8" x2="19.2" y2="5.2" />
          <line x1="11.6" y1="9.4" x2="15.8" y2="4.2" />
          <line x1="16" y1="16.2" x2="20.2" y2="10.8" />
        </C>
      );
    case 'mod-schiff-pitchfork':
      return (
        <C>
          <circle cx="5" cy="18" r="1.6" />
          <circle cx="12" cy="11.5" r="1.6" />
          <rect x="14.2" y="4.5" width="5.2" height="5.2" rx="0.8" fill="currentColor" opacity="0.55" />
          <line x1="6.2" y1="16.8" x2="16.5" y2="7.5" />
          <line x1="5" y1="18" x2="16.5" y2="16.5" />
        </C>
      );
    case 'inside-pitchfork':
      return (
        <C>
          <circle cx="5" cy="18.5" r="1.6" />
          <circle cx="18.5" cy="18.5" r="1.6" />
          <circle cx="11.8" cy="6.5" r="2.2" fill="currentColor" opacity="0.55" stroke="none" />
          <line x1="6" y1="17" x2="11.8" y2="7" />
          <line x1="17.5" y1="17" x2="11.8" y2="7" />
          <line x1="11.8" y1="8.5" x2="11.8" y2="20" />
        </C>
      );

    // ===== GANN & FIBONACCI =====
    case 'fib-extension':
      return (
        <C>
          <circle cx="5" cy="8.5" r="1.6" />
          <circle cx="12" cy="4.8" r="1.6" />
          <circle cx="7" cy="13.5" r="1.6" />
          <line x1="6.4" y1="7.8" x2="10.6" y2="5.6" />
          <line x1="10.8" y1="6" x2="7.8" y2="12" />
          <line x1="8.6" y1="13.5" x2="19.5" y2="13.5" />
          <line x1="5" y1="16.6" x2="19.5" y2="16.6" />
          <line x1="5" y1="19.7" x2="19.5" y2="19.7" />
        </C>
      );
    case 'fib-channel':
      return (
        <C>
          <circle cx="5" cy="13" r="1.6" />
          <circle cx="16.5" cy="6" r="1.6" />
          <line x1="6.3" y1="12.2" x2="15.2" y2="6.8" />
          <line x1="5.2" y1="16" x2="18.2" y2="8.2" />
          <line x1="6.2" y1="18.8" x2="19.2" y2="11" />
        </C>
      );
    case 'fib-timezone':
      return (
        <C>
          <line x1="5.5" y1="4.5" x2="5.5" y2="19.5" />
          <line x1="8.8" y1="4.5" x2="8.8" y2="19.5" />
          <line x1="13.2" y1="4.5" x2="13.2" y2="19.5" />
          <line x1="18.5" y1="4.5" x2="18.5" y2="19.5" />
          <circle cx="5.5" cy="9" r="1.6" />
          <circle cx="13.2" cy="15" r="1.6" />
          <line x1="6.9" y1="10.1" x2="11.8" y2="13.9" strokeDasharray="1.8 1.6" />
        </C>
      );
    case 'fib-speed-fan':
      return (
        <C>
          <line x1="5" y1="19" x2="5" y2="4.8" />
          <line x1="5" y1="19" x2="19.2" y2="19" />
          <line x1="5" y1="19" x2="19" y2="5" />
          <line x1="5" y1="19" x2="11.8" y2="4.8" />
          <line x1="5" y1="19" x2="19.2" y2="11.5" />
          <line x1="5" y1="11.8" x2="19.2" y2="11.8" strokeDasharray="1.5 1.8" />
        </C>
      );
    case 'fib-trend-time':
      return (
        <C>
          <circle cx="4.8" cy="7" r="1.6" />
          <circle cx="9.2" cy="17.5" r="1.6" />
          <circle cx="13.5" cy="13.5" r="1.6" />
          <path d="M5.4 8.5L8.6 16M10.4 16.4L12.4 14.6" />
          <line x1="14" y1="4.5" x2="14" y2="19.5" />
          <line x1="17" y1="4.5" x2="17" y2="19.5" />
          <line x1="19.8" y1="4.5" x2="19.8" y2="19.5" />
        </C>
      );
    case 'fib-circles':
      return (
        <C>
          <circle cx="12" cy="12" r="7.5" />
          <circle cx="12" cy="12" r="4.8" />
          <circle cx="12" cy="12" r="2.2" />
          <circle cx="16.8" cy="7.2" r="1.3" fill="white" />
        </C>
      );
    case 'fib-spiral':
      return (
        <C>
          <path d="M12 12C12 10.6 13.1 9.6 14.4 9.6C16.2 9.6 17.5 11.1 17.5 12.9C17.5 15.8 15 17.8 12 17.8C8.1 17.8 5.2 14.7 5.2 10.8C5.2 6.8 8.3 4.2 12.4 4.2" />
          <circle cx="12" cy="12" r="1.4" />
        </C>
      );
    case 'fib-arcs':
      return (
        <C>
          <path d="M4.8 7.5C6.5 13 9.2 15.8 12 15.8C14.8 15.8 17.5 13 19.2 7.5" />
          <path d="M7.4 7.5C8.5 11 10.2 12.8 12 12.8C13.8 12.8 15.5 11 16.6 7.5" />
          <path d="M9.8 7.5C10.5 9.2 11.2 9.9 12 9.9C12.8 9.9 13.5 9.2 14.2 7.5" />
        </C>
      );
    case 'fib-wedge':
      return (
        <C>
          <circle cx="5.5" cy="18.5" r="1.6" />
          <line x1="5.5" y1="16.9" x2="5.5" y2="5" />
          <line x1="7.1" y1="18.5" x2="19" y2="18.5" />
          <path d="M5.5 5.8C11.8 6.4 17.2 11.8 18.2 18.5" />
          <path d="M5.5 9.8C9.8 10.2 13.8 13.8 14.4 18.5" />
        </C>
      );
    case 'pitchfan':
      return (
        <C>
          <circle cx="5" cy="12" r="1.6" />
          <line x1="6.4" y1="11.2" x2="19" y2="4.5" />
          <line x1="6.6" y1="12" x2="19.5" y2="12" />
          <line x1="6.4" y1="12.8" x2="19" y2="19.5" />
          <line x1="6.4" y1="11.5" x2="18.8" y2="8.2" />
          <line x1="6.4" y1="12.5" x2="18.8" y2="15.8" />
        </C>
      );
    case 'gann-box':
      return (
        <C>
          <rect x="5" y="5" width="14" height="14" />
          <line x1="9.7" y1="5" x2="9.7" y2="19" />
          <line x1="14.3" y1="5" x2="14.3" y2="19" />
          <line x1="5" y1="9.7" x2="19" y2="9.7" />
          <line x1="5" y1="14.3" x2="19" y2="14.3" />
        </C>
      );
    case 'gann-fixed-square':
    case 'gann-square':
      return (
        <C>
          <rect x="5" y="5" width="14" height="14" />
          <line x1="5" y1="19" x2="19" y2="5" />
          <line x1="5" y1="12" x2="19" y2="12" />
          <line x1="12" y1="5" x2="12" y2="19" />
          <path d="M5 19L19 10M5 19L10 5" />
        </C>
      );
    case 'gann-fan':
      return (
        <C>
          <circle cx="5" cy="19" r="1.6" />
          <line x1="6.3" y1="17.7" x2="19.2" y2="4.8" />
          <line x1="6.1" y1="17.4" x2="13.5" y2="4.8" />
          <line x1="6.5" y1="18.1" x2="19.2" y2="10.2" />
          <line x1="6.6" y1="18.6" x2="19.2" y2="15.2" />
        </C>
      );

    // ===== PATTERNS =====
    case 'xabcd':
    case 'cypher':
      return (
        <C>
          <path d="M4.5 18L8.2 7L12.5 14L16 6.2L19.5 16.5" />
          <line x1="4.5" y1="18" x2="12.5" y2="14" strokeDasharray="1.8 1.6" />
          <line x1="8.2" y1="7" x2="16" y2="6.2" strokeDasharray="1.8 1.6" />
          <circle cx="4.5" cy="18" r="1.5" />
          <circle cx="8.2" cy="7" r="1.5" />
          <circle cx="12.5" cy="14" r="1.5" />
          <circle cx="16" cy="6.2" r="1.5" />
          <circle cx="19.5" cy="16.5" r="1.5" />
        </C>
      );
    case 'head-shoulders':
      return (
        <C>
          <path d="M3.5 17.5L6.5 11L9 15.5L12 5.5L15 15.5L17.5 11L20.5 17.5" />
          <line x1="4" y1="15.5" x2="20" y2="15.5" strokeDasharray="1.6 1.6" />
        </C>
      );
    case 'abcd':
      return (
        <C>
          <path d="M5 17.5L9 7L15 15.5L19 6.5" />
          <line x1="5" y1="17.5" x2="15" y2="15.5" strokeDasharray="1.6 1.6" />
          <line x1="9" y1="7" x2="19" y2="6.5" strokeDasharray="1.6 1.6" />
          <circle cx="5" cy="17.5" r="1.5" />
          <circle cx="9" cy="7" r="1.5" />
          <circle cx="15" cy="15.5" r="1.5" />
          <circle cx="19" cy="6.5" r="1.5" />
        </C>
      );
    case 'triangle-pattern':
      return (
        <C>
          <path d="M5.5 6.5L19 12L5.5 18.2V6.5Z" />
          <line x1="5.5" y1="6.5" x2="12" y2="15.2" />
          <line x1="5.5" y1="18.2" x2="13.5" y2="9.8" />
        </C>
      );
    case 'three-drives':
      return (
        <C>
          <path d="M4.2 17.5L7.5 12L9.5 15L13 8.5L15 12L18.8 5.2" />
          <line x1="4.2" y1="17.5" x2="18.8" y2="12" strokeDasharray="1.5 1.5" />
        </C>
      );
    case 'elliott-impulse':
    case 'elliott-correction':
    case 'elliott-triangle':
    case 'elliott-double':
    case 'elliott-triple': {
      const topLabels: Record<string, string> = {
        'elliott-impulse': '1  5',
        'elliott-correction': 'A  C',
        'elliott-triangle': 'A  E',
        'elliott-double': 'W  Y',
        'elliott-triple': 'W  Z',
      };
      return (
        <C>
          <text x="12" y="8" textAnchor="middle" fill="currentColor" stroke="none" fontSize="6" fontWeight="600">
            {topLabels[id]}
          </text>
          <path d="M5 17.8L8.5 12.2L12 16.8L15.5 12.2L19 17.8" />
          <circle cx="5" cy="17.8" r="1.3" />
          <circle cx="8.5" cy="12.2" r="1.3" />
          <circle cx="12" cy="16.8" r="1.3" />
          <circle cx="15.5" cy="12.2" r="1.3" />
          <circle cx="19" cy="17.8" r="1.3" />
        </C>
      );
    }
    case 'cyclic-lines':
      return (
        <C>
          <line x1="5.5" y1="4.5" x2="5.5" y2="19.5" />
          <line x1="9.8" y1="4.5" x2="9.8" y2="19.5" />
          <line x1="14.2" y1="4.5" x2="14.2" y2="19.5" />
          <line x1="18.5" y1="4.5" x2="18.5" y2="19.5" />
          <circle cx="5.5" cy="11.5" r="1.5" />
          <circle cx="9.8" cy="11.5" r="1.5" />
        </C>
      );
    case 'time-cycles':
      return (
        <C>
          <path d="M4.5 16.5C4.5 11 7 8 9 8C11 8 12.5 10.5 12.5 14C12.5 10.5 14 8 16 8C18 8 19.5 11 19.5 16.5" />
        </C>
      );
    case 'sine-line':
      return (
        <C>
          <path d="M4 12C6 4.5 9.8 4.5 12 12C14.2 19.5 18 19.5 20 12" />
          <circle cx="4" cy="12" r="1.4" />
          <circle cx="20" cy="12" r="1.4" />
        </C>
      );

    // ===== FORECASTING & MEASUREMENT =====
    case 'position-forecast':
    case 'bar-pattern':
      return (
        <C>
          <line x1="6.5" y1="6" x2="6.5" y2="18" />
          <rect x="5" y="9" width="3" height="6" />
          <line x1="12" y1="4.5" x2="12" y2="19.5" />
          <rect x="10.5" y="7" width="3" height="8" />
          <line x1="17.5" y1="7" x2="17.5" y2="17.5" />
          <rect x="16" y="10" width="3" height="4.5" />
        </C>
      );
    case 'ghost-feed':
      return (
        <C>
          <line x1="6" y1="12" x2="6" y2="18" />
          <rect x="4.8" y="13.5" width="2.4" height="3" />
          <line x1="10.5" y1="9" x2="10.5" y2="16" />
          <rect x="9.3" y="11" width="2.4" height="3.2" />
          <line x1="15" y1="6" x2="15" y2="13" />
          <rect x="13.8" y="7.5" width="2.4" height="3.5" />
          <line x1="19" y1="8" x2="19" y2="14" strokeDasharray="1.5 1.5" />
        </C>
      );
    case 'sector':
      return (
        <C>
          <circle cx="5.5" cy="5.5" r="1.6" />
          <circle cx="5.5" cy="18.5" r="1.6" />
          <circle cx="18.5" cy="18.5" r="1.6" />
          <line x1="5.5" y1="7.1" x2="5.5" y2="16.9" />
          <line x1="7.1" y1="18.5" x2="16.9" y2="18.5" />
          <path d="M7 5.8C13 6.5 17.5 11.2 18.2 17" />
        </C>
      );
    case 'anchored-vwap':
      return (
        <C>
          <line x1="7" y1="6" x2="7" y2="18" />
          <rect x="5.6" y="9" width="2.8" height="5.5" />
          <line x1="12" y1="4.5" x2="12" y2="19" />
          <rect x="10.6" y="7" width="2.8" height="7" />
          <line x1="17" y1="8" x2="17" y2="18" />
          <path d="M4.5 17.5L19.5 6.5" strokeWidth="1.5" />
        </C>
      );
    case 'anchored-vp':
      return (
        <C>
          <line x1="17" y1="4" x2="17" y2="20" />
          <line x1="5" y1="12" x2="10" y2="12" />
          <circle cx="10.5" cy="12" r="1.4" />
          <rect x="12" y="6.5" width="5" height="2.8" />
          <rect x="8.5" y="9.3" width="8.5" height="3" />
          <rect x="13" y="12.3" width="4" height="2.8" />
          <rect x="11" y="15.1" width="6" height="2.6" />
        </C>
      );
    case 'price-range':
      return (
        <C>
          <line x1="6" y1="5.5" x2="18" y2="5.5" />
          <line x1="6" y1="18.5" x2="18" y2="18.5" />
          <line x1="12" y1="7.5" x2="12" y2="17.5" />
          <path d="M9.5 10L12 7.5L14.5 10" />
          <circle cx="12" cy="5.5" r="1.4" />
        </C>
      );
    case 'date-range':
      return (
        <C>
          <line x1="5.5" y1="6" x2="5.5" y2="18" />
          <line x1="18.5" y1="6" x2="18.5" y2="18" />
          <line x1="7" y1="12" x2="16.8" y2="12" />
          <path d="M14.3 9.5L16.8 12L14.3 14.5" />
          <circle cx="5.5" cy="18" r="1.4" />
        </C>
      );
    case 'date-price-range':
      return (
        <C>
          <rect x="5.5" y="5.5" width="13" height="13" />
          <line x1="12" y1="8.2" x2="12" y2="16.5" />
          <path d="M10 10.2L12 8.2L14 10.2" />
          <line x1="8.2" y1="12" x2="15.8" y2="12" />
          <path d="M13.8 10L15.8 12L13.8 14" />
        </C>
      );

    // ===== GEOMETRIC SHAPES =====
    case 'brush':
      return (
        <C>
          <path d="M15.5 4L18.5 7L9.5 16L6 16.8L6.8 13.3L15.5 4Z" />
          <path d="M4.2 19.6C6.2 18.2 8.5 18.2 10.5 19.5C12.2 20.5 14.5 20.2 16 18.8" />
        </C>
      );
    case 'highlighter':
      return (
        <C>
          <path d="M14 4L19 9L12.5 15.5L7.5 10.5L14 4Z" />
          <path d="M7.5 10.5L5.2 14.8L8.2 17.8L12.5 15.5" />
          <line x1="4.5" y1="19" x2="18.5" y2="19" />
        </C>
      );
    case 'arrow-marker':
      return (
        <C>
          <path d="M5 19L16 8" />
          <path d="M13.5 5.5L19 5L18.5 10.5L16 8L13.5 5.5Z" />
        </C>
      );
    case 'arrow':
      return (
        <C>
          <circle cx="5" cy="19" r="1.8" />
          <line x1="6.4" y1="17.6" x2="17.6" y2="6.4" />
          <path d="M13.8 5.8L18.5 5.5L18.2 10.2" />
        </C>
      );
    case 'arrow-up':
      return (
        <C>
          <path d="M12 4.5L18.5 11.5H14.6V19H9.4V11.5H5.5L12 4.5Z" />
        </C>
      );
    case 'arrow-down':
      return (
        <C>
          <path d="M12 19.5L5.5 12.5H9.4V5H14.6V12.5H18.5L12 19.5Z" />
        </C>
      );
    case 'rotated-rectangle':
      return (
        <C>
          <path d="M12 4.5L19.5 12L12 19.5L4.5 12L12 4.5Z" />
          <circle cx="12" cy="4.5" r="1.3" fill="white" />
          <circle cx="19.5" cy="12" r="1.3" fill="white" />
          <circle cx="12" cy="19.5" r="1.3" fill="white" />
          <circle cx="4.5" cy="12" r="1.3" fill="white" />
        </C>
      );
    case 'path':
      return (
        <C>
          <circle cx="4.5" cy="17" r="1.5" />
          <circle cx="9.2" cy="11.5" r="1.5" />
          <circle cx="14" cy="14.5" r="1.5" />
          <path d="M5.6 15.8L8.1 12.8M10.4 12.3L12.7 13.7M15.1 13.3L19.2 8.2" />
          <path d="M16 8H19.4V11.4" />
        </C>
      );
    case 'circle':
      return (
        <C>
          <circle cx="12" cy="12" r="6.8" />
          <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="16.8" cy="7.2" r="1.5" fill="white" />
        </C>
      );
    case 'ellipse':
      return (
        <C>
          <ellipse cx="12" cy="12" rx="7.8" ry="5.2" />
          <circle cx="12" cy="6.8" r="1.3" fill="white" />
          <circle cx="12" cy="17.2" r="1.3" fill="white" />
          <circle cx="4.2" cy="12" r="1.3" fill="white" />
          <circle cx="19.8" cy="12" r="1.3" fill="white" />
        </C>
      );
    case 'polyline':
      return (
        <C>
          <path d="M5.5 18L7.5 10L13 6L18 10L16 17.5H9.5" />
          <circle cx="5.5" cy="18" r="1.3" fill="white" />
          <circle cx="7.5" cy="10" r="1.3" fill="white" />
          <circle cx="13" cy="6" r="1.3" fill="white" />
          <circle cx="18" cy="10" r="1.3" fill="white" />
          <circle cx="16" cy="17.5" r="1.3" fill="white" />
        </C>
      );
    case 'triangle':
      return (
        <C>
          <path d="M5.5 18.5L9.5 6L18.5 18.5H5.5Z" />
          <circle cx="5.5" cy="18.5" r="1.3" fill="white" />
          <circle cx="9.5" cy="6" r="1.3" fill="white" />
          <circle cx="18.5" cy="18.5" r="1.3" fill="white" />
        </C>
      );
    case 'arc':
      return (
        <C>
          <path d="M5 17C11 16 16 11.5 17.5 5.5" />
          <line x1="5" y1="17" x2="17.5" y2="17" strokeDasharray="1.8 1.6" />
          <circle cx="5" cy="17" r="1.4" fill="white" />
          <circle cx="17.5" cy="5.5" r="1.4" fill="white" />
        </C>
      );
    case 'curve':
      return (
        <C>
          <path d="M5.5 18.5C5.8 10.2 10.2 6.8 18.5 6.8" />
          <circle cx="5.5" cy="18.5" r="1.4" fill="white" />
          <circle cx="11.2" cy="9.2" r="1.4" fill="white" />
          <circle cx="18.5" cy="6.8" r="1.4" fill="white" />
        </C>
      );
    case 'double-curve':
      return (
        <C>
          <path d="M5.5 18C12 18 8 6 18.5 6" />
          <circle cx="5.5" cy="18" r="1.4" fill="white" />
          <circle cx="12" cy="12" r="1.4" fill="white" />
          <circle cx="18.5" cy="6" r="1.4" fill="white" />
        </C>
      );

    // ===== ANNOTATION =====
    case 'text':
      return (
        <C>
          <text x="12" y="18" textAnchor="middle" fill="currentColor" stroke="none" fontSize="18" fontFamily="Georgia, serif">T</text>
        </C>
      );
    case 'anchored-text':
      return (
        <C>
          <text x="10" y="16.5" textAnchor="middle" fill="currentColor" stroke="none" fontSize="15.5" fontFamily="Georgia, serif">T</text>
          <path d="M17.5 11.5V18M15 15.5C15 17 16 18 17.5 18C19 18 20 17 20 15.5M15.8 12.8H19.2" strokeWidth="1.2" />
        </C>
      );
    case 'note':
      return (
        <C>
          <rect x="6" y="4.5" width="12" height="8.5" rx="1.2" />
          <path d="M9.5 7.2H14.5M12 7.2V10.5" />
          <line x1="12" y1="13" x2="12" y2="18.5" />
          <circle cx="12" cy="18.8" r="1.3" fill="white" />
        </C>
      );
    case 'price-note':
      return (
        <C>
          <rect x="6" y="4.5" width="12" height="8.5" rx="1.2" />
          <text x="12" y="11" textAnchor="middle" fill="currentColor" stroke="none" fontSize="8" fontWeight="600">$</text>
          <line x1="12" y1="13" x2="12" y2="18.5" />
          <circle cx="12" cy="18.8" r="1.3" fill="white" />
        </C>
      );
    case 'pin':
      return (
        <C>
          <path d="M12 20C12 20 18 14.3 18 9.8C18 6.5 15.3 4 12 4C8.7 4 6 6.5 6 9.8C6 14.3 12 20 12 20Z" />
          <circle cx="12" cy="9.8" r="2.3" />
        </C>
      );
    case 'table':
      return (
        <C>
          <rect x="4.5" y="5.5" width="15" height="13" rx="1.2" />
          <line x1="4.5" y1="10" x2="19.5" y2="10" />
          <line x1="4.5" y1="14.2" x2="19.5" y2="14.2" />
          <line x1="10" y1="5.5" x2="10" y2="18.5" />
        </C>
      );
    case 'callout':
      return (
        <C>
          <path d="M5 6.5H19V14.5H10.5L6.2 18.5V14.5H5V6.5Z" />
        </C>
      );
    case 'comment':
      return (
        <C>
          <path d="M5.5 11.8C5.5 8 8.3 6 12 6C15.7 6 18.5 8 18.5 11.8C18.5 15.6 15.7 17.5 12 17.5H6L5.5 11.8Z" />
        </C>
      );
    case 'price-label':
      return (
        <C>
          <path d="M7.5 6H18.5V14.5H9L6 18V6H7.5Z" />
          <circle cx="6.2" cy="18.2" r="1.2" fill="white" />
        </C>
      );
    case 'signpost':
      return (
        <C>
          <circle cx="12" cy="9.5" r="5" />
          <path d="M12 6.8L12.9 8.6L14.8 8.9L13.4 10.2L13.7 12.1L12 11.2L10.3 12.1L10.6 10.2L9.2 8.9L11.1 8.6L12 6.8Z" strokeWidth="1" />
          <line x1="12" y1="14.5" x2="12" y2="19.8" />
        </C>
      );
    case 'flag-mark':
      return (
        <C>
          <line x1="6.8" y1="4.8" x2="6.8" y2="19.5" />
          <path d="M6.8 6H17.8L14.8 9.8L17.8 13.6H6.8" />
        </C>
      );
    case 'image':
      return (
        <C>
          <rect x="4.5" y="5.5" width="15" height="13" rx="1.6" />
          <circle cx="9.2" cy="9.6" r="1.4" />
          <path d="M4.8 16L9.5 11.8L13.5 15.2L15.8 13L19.2 16.4" />
        </C>
      );
    case 'post':
      return (
        <C>
          <path d="M5.5 5H9.2L18.5 19H14.8L5.5 5Z" />
          <line x1="18" y1="5" x2="6" y2="19" />
        </C>
      );
    case 'idea':
      return (
        <C>
          <path d="M9.5 15.5V14.2C7.8 13.2 6.8 11.5 6.8 9.6C6.8 6.8 9.1 4.5 12 4.5C14.9 4.5 17.2 6.8 17.2 9.6C17.2 11.5 16.2 13.2 14.5 14.2V15.5H9.5Z" />
          <line x1="9.8" y1="18" x2="14.2" y2="18" />
          <line x1="10.8" y1="20" x2="13.2" y2="20" />
        </C>
      );

    // ===== VISUALS =====
    case 'emojis':
      return (
        <C>
          <circle cx="12" cy="12" r="7.5" />
          <circle cx="9.5" cy="10.2" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="10.2" r="0.9" fill="currentColor" stroke="none" />
          <path d="M8.8 14.2C9.6 15.6 10.8 16.2 12 16.2C13.2 16.2 14.4 15.6 15.2 14.2" />
        </C>
      );
    case 'stickers':
      return (
        <C>
          <path d="M5.5 6.5C5.5 5.4 6.4 4.5 7.5 4.5H16.5C17.6 4.5 18.5 5.4 18.5 6.5V14.2L14.2 18.5H7.5C6.4 18.5 5.5 17.6 5.5 16.5V6.5Z" />
          <path d="M14.2 18.5V15.2C14.2 14.6 14.6 14.2 15.2 14.2H18.5" />
          <circle cx="9.6" cy="9.8" r="0.8" fill="currentColor" stroke="none" />
          <circle cx="14.4" cy="9.8" r="0.8" fill="currentColor" stroke="none" />
          <path d="M9 13C9.8 14.1 10.9 14.6 12 14.6C13.1 14.6 14.2 14.1 15 13" />
        </C>
      );
    case 'icons':
      return (
        <C>
          <path d="M12 19.2C12 19.2 4.5 14.6 4.5 9.2C4.5 6.8 6.4 5 8.7 5C10.1 5 11.3 5.7 12 6.8C12.7 5.7 13.9 5 15.3 5C17.6 5 19.5 6.8 19.5 9.2C19.5 14.6 12 19.2 12 19.2Z" />
        </C>
      );

    default:
      return <span className="inline-flex scale-[1.12]"><ToolTrendLineIcon /></span>;
  }
};
