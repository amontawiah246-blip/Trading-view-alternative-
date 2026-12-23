import React from 'react';
import { Pause, Play, Settings, X } from 'lucide-react';
import { ReplayState, TimeframeId } from '../types/chart';

interface BarReplayBarProps {
  replayState: ReplayState;
  totalBars: number;
  activeTimeframe?: TimeframeId;
  onJumpToSelect?: () => void;
  onTogglePlay: () => void;
  onStepForward: () => void;
  onCycleSpeed: () => void;
  onJumpToLive?: () => void;
  onOpenSettings?: () => void;
  onExit: () => void;
}

const speedLabel = (ms: number) => {
  if (ms >= 1400) return '0.5x';
  if (ms >= 800) return '1x';
  if (ms >= 420) return '2x';
  return '4x';
};

export const BarReplayBar: React.FC<BarReplayBarProps> = ({
  replayState,
  totalBars,
  activeTimeframe = '15m',
  onJumpToSelect,
  onTogglePlay,
  onStepForward,
  onCycleSpeed,
  onJumpToLive,
  onOpenSettings,
  onExit,
}) => {
  if (replayState.mode === 'off') return null;

  if (replayState.mode === 'selecting') {
    return (
      <div className="pointer-events-auto absolute bottom-[12px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-[10px] border border-[#2962FF]/25 bg-white px-4 py-2 shadow-[0_6px_20px_rgba(19,23,34,0.16)] whitespace-nowrap">
        <span className="h-[8px] w-[8px] rounded-full bg-[#2962FF]" />
        <span className="text-[12.5px] font-medium text-[#131722]">Tap a bar to cut &amp; replay</span>
        <button
          type="button"
          onClick={onExit}
          aria-label="Cancel replay selection"
          className="ml-1 flex h-[26px] items-center rounded-[6px] bg-[#F3F4F6] px-2.5 text-[12px] font-medium text-[#5D626E] hover:bg-[#EAECEF] hover:text-[#131722] cursor-pointer"
        >
          Cancel
        </button>
      </div>
    );
  }

  const atEnd = replayState.barIndex >= totalBars - 1;

  return (
    <div className="pointer-events-auto absolute inset-x-0 bottom-0 z-30 flex h-[52px] items-center justify-between border-t border-[#ECEEF2] bg-white px-2.5 shadow-[0_-2px_10px_rgba(19,23,34,0.06)]">
      {/* Left group: Jump to bar, Play/Pause, Step forward, Speed, Timeframe */}
      <div className="flex items-center gap-1 min-[390px]:gap-1.5">
        <button
          type="button"
          onClick={onJumpToSelect ?? onExit}
          title="Select bar"
          aria-label="Select replay starting bar"
          className="flex h-[36px] w-[34px] items-center justify-center rounded-[7px] text-[#131722] hover:bg-[#F3F4F6] active:bg-[#EAECEF] cursor-pointer"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 6v12" />
            <path d="M18 6l-9 6 9 6V6z" fill="currentColor" stroke="none" />
          </svg>
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={replayState.playing ? 'Pause replay' : 'Play replay'}
          className="flex h-[36px] w-[36px] items-center justify-center rounded-[7px] text-[#131722] hover:bg-[#F3F4F6] active:bg-[#EAECEF] cursor-pointer"
        >
          {replayState.playing ? (
            <Pause className="h-[19px] w-[19px]" strokeWidth={1.9} />
          ) : (
            <Play className="h-[19px] w-[19px] translate-x-[0.5px]" strokeWidth={1.9} />
          )}
        </button>

        <button
          type="button"
          disabled={atEnd}
          onClick={onStepForward}
          title="Step forward"
          aria-label="Step forward one bar"
          className="flex h-[36px] w-[34px] items-center justify-center rounded-[7px] text-[#131722] hover:bg-[#F3F4F6] active:bg-[#EAECEF] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 6l9 6-9 6V6z" />
            <path d="M18 6v12" />
          </svg>
        </button>

        <button
          type="button"
          onClick={onCycleSpeed}
          aria-label="Change replay speed"
          className="flex h-[32px] min-w-[36px] items-center justify-center rounded-[7px] px-2 text-[13.5px] font-medium tabular-nums text-[#131722] hover:bg-[#F3F4F6] active:bg-[#EAECEF] cursor-pointer"
        >
          {speedLabel(replayState.speedMs)}
        </button>

        <span className="h-[22px] w-px bg-[#ECEEF2] mx-0.5" aria-hidden="true" />

        <span className="flex h-[32px] items-center px-1.5 text-[13.5px] font-medium tabular-nums text-[#131722]">
          {activeTimeframe}
        </span>
      </div>

      {/* Right group: Jump to live, Settings gear, Close X */}
      <div className="flex items-center gap-0.5 min-[390px]:gap-1">
        <button
          type="button"
          onClick={onJumpToLive ?? onExit}
          title="Jump to live chart"
          aria-label="Jump to live chart"
          className="flex h-[36px] w-[34px] items-center justify-center rounded-[7px] text-[#131722] hover:bg-[#F3F4F6] active:bg-[#EAECEF] cursor-pointer"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 6l7 6-7 6" />
            <path d="M12 6l7 6-7 6" />
          </svg>
        </button>

        {onOpenSettings && (
          <button
            type="button"
            onClick={onOpenSettings}
            title="Replay settings"
            aria-label="Replay settings"
            className="flex h-[36px] w-[34px] items-center justify-center rounded-[7px] text-[#131722] hover:bg-[#F3F4F6] active:bg-[#EAECEF] cursor-pointer"
          >
            <Settings className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>
        )}

        <button
          type="button"
          onClick={onExit}
          title="Exit Bar Replay"
          aria-label="Exit Bar Replay"
          className="flex h-[36px] w-[34px] items-center justify-center rounded-[7px] text-[#131722] hover:bg-[#F3F4F6] active:bg-[#EAECEF] cursor-pointer"
        >
          <X className="h-[19px] w-[19px]" strokeWidth={1.9} />
        </button>
      </div>
    </div>
  );
};
