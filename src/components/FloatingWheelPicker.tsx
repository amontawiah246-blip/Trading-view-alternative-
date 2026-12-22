import React, { useEffect, useRef } from 'react';

export interface WheelPickerItem {
  id: string;
  label: string;
  sublabel?: string;
  icon: React.ReactNode;
}

interface FloatingWheelPickerProps {
  open: boolean;
  items: WheelPickerItem[];
  scrollIndex: number; // continuous float index for silky scrub + momentum
  anchorLeft?: number;
  width?: number;
  onSelect: (id: string) => void;
  onWheelDelta?: (deltaIndex: number) => void;
  onClose?: () => void;
}

const ITEM_HEIGHT = 34;
const VISIBLE_HALF = 3.2;
const CONTAINER_HEIGHT = Math.round(ITEM_HEIGHT * (VISIBLE_HALF * 2 + 1)); // ~252px

export const FloatingWheelPicker: React.FC<FloatingWheelPickerProps> = ({
  open,
  items,
  scrollIndex,
  anchorLeft,
  width = 166,
  onSelect,
  onWheelDelta,
  onClose,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || items.length === 0) return null;

  const activeIdx = Math.max(0, Math.min(items.length - 1, Math.round(scrollIndex)));

  return (
    <div
      className="pointer-events-none absolute inset-0 z-40"
      aria-modal="false"
      role="listbox"
    >
      <div
        ref={cardRef}
        onWheel={(e) => {
          if (onWheelDelta) {
            e.preventDefault();
            onWheelDelta(e.deltaY / 68);
          }
        }}
        style={{
          width,
          height: CONTAINER_HEIGHT,
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}
        className="pointer-events-auto absolute overflow-hidden rounded-[14px] bg-white shadow-[0_12px_34px_rgba(19,23,34,0.18),0_2px_8px_rgba(19,23,34,0.08)] wheel-pop-in"
      >
        {/* Top white fade gradient matching screenshot */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[64px] bg-gradient-to-b from-white via-white/85 to-transparent"
        />

        {/* Items rendered around continuous scrollIndex with smooth scale & opacity falloff */}
        <div className="relative h-full w-full">
          {items.map((item, idx) => {
            const dist = idx - scrollIndex;
            if (Math.abs(dist) > VISIBLE_HALF + 0.8) return null;

            const absDist = Math.abs(dist);
            const yPx = CONTAINER_HEIGHT / 2 + dist * ITEM_HEIGHT;
            const scale = Math.max(0.86, 1.06 - absDist * 0.065);
            const opacity = Math.max(0.08, 1 - absDist * 0.28);
            const isHighlighted = idx === activeIdx;

            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={isHighlighted}
                onClick={() => onSelect(item.id)}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  height: ITEM_HEIGHT,
                  top: yPx - ITEM_HEIGHT / 2,
                  opacity,
                  transform: `scale(${scale})`,
                  transformOrigin: 'left center',
                }}
                className="flex items-center gap-[10px] px-[16px] text-left cursor-pointer will-change-transform"
              >
                <span className="flex shrink-0 items-center justify-center">{item.icon}</span>
                <span
                  className={`truncate text-[14.5px] leading-none tracking-[-0.01em] ${
                    isHighlighted
                      ? 'font-semibold text-[#131722]'
                      : absDist < 1.5
                      ? 'font-normal text-[#4B5563]'
                      : 'font-normal text-[#8E939E]'
                  }`}
                >
                  {item.label}
                </span>
                {item.sublabel && (
                  <span className="ml-auto text-[11px] text-[#9CA3AF] tabular-nums">
                    {item.sublabel}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom white fade gradient matching screenshot */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[64px] bg-gradient-to-t from-white via-white/85 to-transparent"
        />
      </div>
    </div>
  );
};
