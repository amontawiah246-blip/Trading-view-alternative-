import React, { useRef, useState } from 'react';
import { DrawingToolId } from '../types/chart';
import {
  ToolDragDots,
  ToolFibIcon,
  ToolHLineIcon,
  ToolHRayIcon,
  ToolLongIcon,
  ToolRangeIcon,
  ToolRectIcon,
  ToolShortIcon,
  ToolTrendLineIcon,
} from './TradingIcons';

interface FloatingDrawingBarProps {
  visible: boolean;
  activeTool: DrawingToolId;
  onSelectTool: (tool: DrawingToolId) => void;
  favoriteIds?: string[];
}

const TOOLS: Array<{ id: Exclude<DrawingToolId, 'cursor' | 'measure' | 'eraser'>; label: string; icon: React.ReactNode }> = [
  { id: 'hline', label: 'Horizontal Line', icon: <ToolHLineIcon /> },
  { id: 'trendline', label: 'Trend Line', icon: <ToolTrendLineIcon /> },
  { id: 'range', label: 'Fixed Range Volume Profile', icon: <ToolRangeIcon /> },
  { id: 'hray', label: 'Horizontal Ray', icon: <ToolHRayIcon /> },
  { id: 'rectangle', label: 'Rectangle', icon: <ToolRectIcon /> },
  { id: 'long', label: 'Long Position', icon: <ToolLongIcon /> },
  { id: 'short', label: 'Short Position', icon: <ToolShortIcon /> },
  { id: 'fib', label: 'Fib Retracement', icon: <ToolFibIcon /> },
];

export const FloatingDrawingBar: React.FC<FloatingDrawingBarProps> = ({
  visible,
  activeTool,
  onSelectTool,
  favoriteIds,
}) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );

  const displayedTools = favoriteIds
    ? TOOLS.filter((t) => favoriteIds.includes(t.id))
    : TOOLS;

  if (!visible || displayedTools.length === 0) return null;

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset({
      x: Math.max(-50, Math.min(50, dragRef.current.origX + dx)),
      y: Math.max(-380, Math.min(6, dragRef.current.origY + dy)),
    });
  };

  const handleDragEnd = () => {
    dragRef.current = null;
  };

  return (
    <div
      style={{
        transform: `translate3d(calc(-50% + ${offset.x}px), ${offset.y}px, 0)`,
        width: 'min(360px, calc(100% - 76px))',
      }}
      className="absolute left-1/2 bottom-[3px] z-20 flex h-[38px] min-[390px]:h-[40px] items-center justify-between rounded-[9px] border border-[#EAECEF] bg-white px-[4px] shadow-[0_1px_5px_rgba(0,0,0,0.07)]"
    >
      {/* 6-dot drag handle */}
      <div
        role="button"
        aria-label="Drag drawing toolbar"
        onPointerDown={handleDragStart}
        onPointerMove={handleDragMove}
        onPointerUp={handleDragEnd}
        onPointerCancel={handleDragEnd}
        className="flex h-full w-[19px] shrink-0 cursor-grab items-center justify-center touch-none active:cursor-grabbing"
      >
        <ToolDragDots />
      </div>

      {/* Exact 8 tool buttons from screenshot sized evenly */}
      <div className="flex flex-1 min-w-0 items-center justify-around">
        {displayedTools.map((tool) => {
          const isActive = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              title={tool.label}
              aria-label={tool.label}
              aria-pressed={isActive}
              onClick={() => onSelectTool(isActive ? 'cursor' : tool.id)}
              className={`flex h-[32px] flex-1 min-w-0 max-w-[40px] items-center justify-center rounded-[7px] transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#E6EEFF] text-[#1848CC]'
                  : 'text-[#2A2E39] hover:bg-[#F3F4F6] active:bg-[#EAECEF]'
              }`}
            >
              {tool.icon}
            </button>
          );
        })}
      </div>
    </div>
  );
};
