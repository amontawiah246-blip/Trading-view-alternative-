import React, { useRef, useState } from 'react';
import {
  BellPlus,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Layers,
  Lock,
  Plus,
  Settings,
  Trash2,
  Unlock,
} from 'lucide-react';
import { DrawingLineStyle, DrawingObject, DrawingTemplate } from '../types/chart';
import {
  TOOL_PLACEMENT_SPEC,
  TV_COLOR_MATRIX,
  TV_CUSTOM_COLORS_DEFAULT,
} from '../data/drawingToolsCatalog';

interface DrawingEditBarProps {
  drawing: DrawingObject;
  templates: DrawingTemplate[];
  onSaveTemplate: (name: string, drawing: DrawingObject) => void;
  onApplyTemplate: (template: DrawingTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  onUpdate: (patch: Partial<DrawingObject>, commit?: boolean) => void;
  onOpenSettings: () => void;
  onClone: () => void;
  onDelete: () => void;
  onAddAlert?: () => void;
  onOpenObjectTree?: () => void;
  onMoveVisualOrder?: (dir: 'front' | 'back') => void;
}

type PopoverKind =
  | 'none'
  | 'templates'
  | 'strokeColor'
  | 'fillColor'
  | 'textColor'
  | 'profitColor'
  | 'stopColor'
  | 'width'
  | 'style'
  | 'more';

const WIDTH_OPTIONS = [1, 2, 3, 4];
const STYLE_OPTIONS: Array<{ id: DrawingLineStyle; label: string }> = [
  { id: 'solid', label: 'Line' },
  { id: 'dashed', label: 'Dashed line' },
  { id: 'dotted', label: 'Dotted line' },
];

// Crisp inline icons matching Screenshots 000627 & 001819
const DragDotsIcon = () => (
  <svg width="10" height="16" viewBox="0 0 10 16" fill="#9DA1AB" aria-hidden="true">
    <circle cx="2.5" cy="3" r="1.2" />
    <circle cx="7.5" cy="3" r="1.2" />
    <circle cx="2.5" cy="8" r="1.2" />
    <circle cx="7.5" cy="8" r="1.2" />
    <circle cx="2.5" cy="13" r="1.2" />
    <circle cx="7.5" cy="13" r="1.2" />
  </svg>
);

const TemplatesIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="4" width="6.5" height="6.5" rx="1.4" />
    <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4" />
    <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4" />
    <path d="M16.75 13.75v6M13.75 16.75h6" />
  </svg>
);

const PencilColorIcon = ({ color }: { color: string }) => (
  <div className="flex flex-col items-center justify-center gap-[1.5px]">
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4L16.5 3.5Z" />
      <path d="M14.5 5.5l3 3" />
    </svg>
    <span className="h-[3px] w-[17px] rounded-[1px]" style={{ backgroundColor: color }} />
  </div>
);

const BucketFillIcon = ({ color, dotted = true }: { color: string; dotted?: boolean }) => (
  <div className="flex flex-col items-center justify-center gap-[1.5px]">
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 11l-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2a2 2 0 0 0 2.8 0L19 11Z" />
      <path d="M5 2l5 5" />
      <path d="M2 13h15" />
      <path d="M22 20.5a2 2 0 1 1-4 0c0-1.6 2-3.5 2-3.5s2 1.9 2 3.5Z" />
    </svg>
    <span
      className="h-[3.5px] w-[18px] rounded-[1px]"
      style={{
        backgroundColor: color,
        backgroundImage: dotted
          ? 'linear-gradient(45deg, rgba(255,255,255,0.45) 25%, transparent 25%, transparent 75%, rgba(255,255,255,0.45) 75%)'
          : undefined,
        backgroundSize: '4px 4px',
      }}
    />
  </div>
);

const TextColorIcon = ({ color }: { color: string }) => (
  <div className="flex flex-col items-center justify-center gap-[1.5px]">
    <span className="text-[16px] font-medium leading-none tracking-tight">T</span>
    <span className="h-[3px] w-[16px] rounded-[1px]" style={{ backgroundColor: color }} />
  </div>
);

// Convert HSV (0..360, 0..1, 0..1) to #rrggbb
function hsvToHex(h: number, s: number, v: number): string {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  const toHex = (n: number) => Math.round((n + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

interface ColorGridProps {
  color: string;
  opacity: number;
  customColors: string[];
  onAddCustom: (hex: string) => void;
  onChangeColor: (hex: string) => void;
  onChangeOpacity: (val: number) => void;
}

const TvColorPopover: React.FC<ColorGridProps> = ({
  color,
  opacity,
  customColors,
  onAddCustom,
  onChangeColor,
  onChangeOpacity,
}) => {
  const [customMode, setCustomMode] = useState(false);
  const [hue, setHue] = useState(0);
  const [sat, setSat] = useState(0.2);
  const [val, setVal] = useState(0.85);
  const [hexInput, setHexInput] = useState(color.toLowerCase());
  const svRef = useRef<HTMLDivElement>(null);

  if (customMode) {
    const updateSV = (clientX: number, clientY: number) => {
      const rect = svRef.current?.getBoundingClientRect();
      if (!rect) return;
      const s = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const v = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / rect.height));
      setSat(s);
      setVal(v);
      const hex = hsvToHex(hue, s, v);
      setHexInput(hex);
      onChangeColor(hex);
    };

    return (
      <div className="w-[238px] rounded-[12px] border border-[#E0E3EB] bg-white p-3 shadow-[0_8px_28px_rgba(19,23,34,0.18)] space-y-2.5">
        <div className="flex items-center gap-2">
          <span
            className="h-[26px] w-[26px] shrink-0 rounded-[5px] border border-black/15"
            style={{ backgroundColor: hexInput }}
          />
          <input
            type="text"
            value={hexInput}
            onChange={(e) => {
              const v = e.target.value;
              setHexInput(v);
              if (/^#[0-9a-fA-F]{6}$/.test(v)) onChangeColor(v);
            }}
            className="h-[28px] w-[86px] rounded-[6px] border border-[#DDE1E8] px-2 text-[12.5px] tabular-nums text-[#131722] outline-none focus:border-[#1848CC]"
          />
          <button
            type="button"
            onClick={() => {
              if (/^#[0-9a-fA-F]{6}$/.test(hexInput)) {
                onAddCustom(hexInput);
                onChangeColor(hexInput);
              }
              setCustomMode(false);
            }}
            className="ml-auto h-[28px] rounded-[6px] bg-[#131722] px-3 text-[12px] font-medium text-white cursor-pointer"
          >
            Add
          </button>
        </div>

        <div className="flex gap-2.5">
          {/* 2D Saturation/Value box */}
          <div
            ref={svRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              updateSV(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (e.buttons === 1) updateSV(e.clientX, e.clientY);
            }}
            style={{
              background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hue}, 100%, 50%))`,
            }}
            className="relative h-[156px] flex-1 rounded-[6px] cursor-crosshair touch-none"
          >
            <span
              style={{ left: `${sat * 100}%`, top: `${(1 - val) * 100}%` }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 h-[14px] w-[14px] rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.4)]"
            />
          </div>

          {/* Vertical Hue Slider */}
          <div
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              const r = e.currentTarget.getBoundingClientRect();
              const h = Math.max(0, Math.min(359, ((e.clientY - r.top) / r.height) * 360));
              setHue(h);
              const hex = hsvToHex(h, sat, val);
              setHexInput(hex);
              onChangeColor(hex);
            }}
            onPointerMove={(e) => {
              if (e.buttons !== 1) return;
              const r = e.currentTarget.getBoundingClientRect();
              const h = Math.max(0, Math.min(359, ((e.clientY - r.top) / r.height) * 360));
              setHue(h);
              const hex = hsvToHex(h, sat, val);
              setHexInput(hex);
              onChangeColor(hex);
            }}
            style={{
              background:
                'linear-gradient(to bottom, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
            }}
            className="relative h-[156px] w-[18px] rounded-[4px] cursor-pointer touch-none"
          >
            <span
              style={{ top: `${(hue / 360) * 100}%` }}
              className="pointer-events-none absolute inset-x-[-2px] -translate-y-1/2 h-[6px] rounded-[2px] border-[1.5px] border-[#131722] bg-white/70"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-[244px] rounded-[12px] border border-[#E0E3EB] bg-white p-3 shadow-[0_8px_28px_rgba(19,23,34,0.18)] space-y-2.5">
      {/* 10x8 TradingView color grid */}
      <div className="space-y-[3.5px]">
        {TV_COLOR_MATRIX.map((row, ri) => (
          <div key={ri} className="grid grid-cols-10 gap-[3.5px]">
            {row.map((hex) => {
              const active = color.toLowerCase() === hex.toLowerCase();
              return (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Color ${hex}`}
                  onClick={() => onChangeColor(hex)}
                  style={{ backgroundColor: hex }}
                  className={`aspect-square w-full rounded-[3.5px] cursor-pointer transition-transform active:scale-90 ${
                    active
                      ? 'ring-2 ring-[#131722] ring-offset-1 z-10'
                      : hex === '#FFFFFF'
                      ? 'border border-[#E0E3EB]'
                      : ''
                  }`}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Custom colors row + "+" */}
      <div className="flex items-center gap-[5px] border-t border-[#ECEEF2] pt-2">
        {customColors.slice(0, 7).map((hex, i) => (
          <button
            key={`${hex}-${i}`}
            type="button"
            aria-label={`Custom color ${hex}`}
            onClick={() => onChangeColor(hex)}
            style={{ backgroundColor: hex }}
            className="h-[19px] w-[19px] rounded-[3.5px] border border-black/10 cursor-pointer"
          />
        ))}
        <button
          type="button"
          aria-label="Add custom color"
          onClick={() => {
            setHexInput(color.toLowerCase());
            setCustomMode(true);
          }}
          className="flex h-[20px] w-[20px] items-center justify-center rounded-[4px] text-[#5D626E] hover:bg-[#F3F4F6] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Checkered Opacity Slider matching Screenshots 000642 & 000656 */}
      <div className="space-y-1">
        <div className="text-[11.5px] text-[#5D626E]">Opacity</div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 h-[12px] rounded-full overflow-hidden border border-[#DDE1E8]">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  'linear-gradient(45deg, #D5D8DE 25%, transparent 25%), linear-gradient(-45deg, #D5D8DE 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #D5D8DE 75%), linear-gradient(-45deg, transparent 75%, #D5D8DE 75%)',
                backgroundSize: '8px 8px',
                backgroundPosition: '0 0, 0 4px, 4px -4px, -4px 0',
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background: `linear-gradient(to right, transparent 0%, ${color} 100%)`,
              }}
            />
            <input
              type="range"
              min={0}
              max={100}
              value={opacity}
              onChange={(e) => onChangeOpacity(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <span
              style={{ left: `${opacity}%` }}
              className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-[14px] w-[14px] rounded-full border-2 border-[#131722] bg-white shadow"
            />
          </div>
          <span className="flex h-[26px] min-w-[44px] items-center justify-center rounded-[6px] border border-[#DDE1E8] bg-white px-1.5 text-[11.5px] font-medium tabular-nums text-[#131722]">
            {opacity}%
          </span>
        </div>
      </div>
    </div>
  );
};

export const DrawingEditBar: React.FC<DrawingEditBarProps> = ({
  drawing,
  templates,
  onSaveTemplate,
  onApplyTemplate,
  onDeleteTemplate,
  onUpdate,
  onOpenSettings,
  onClone,
  onDelete,
  onAddAlert,
  onOpenObjectTree,
  onMoveVisualOrder,
}) => {
  const [popover, setPopover] = useState<PopoverKind>('none');
  const [customColors, setCustomColors] = useState<string[]>(TV_CUSTOM_COLORS_DEFAULT);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [savingTpl, setSavingTpl] = useState(false);
  const [tplName, setTplName] = useState('');
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  const isPosition = drawing.tool === 'long' || drawing.tool === 'short';
  const isRangeProfile = drawing.tool === 'range';
  const hasFill =
    drawing.tool === 'rectangle' ||
    drawing.tool === 'circle' ||
    drawing.tool === 'ellipse' ||
    drawing.tool === 'triangle' ||
    drawing.tool === 'parallel-channel' ||
    drawing.tool === 'fib' ||
    drawing.tool === 'fib-extension';

  const activeWidth = drawing.lineWidth ?? 1;
  const activeStyle = drawing.lineStyle ?? 'solid';
  const strokeColor = drawing.color;
  const strokeOpacity = drawing.strokeOpacity ?? 100;
  const fillColor = drawing.fillColor ?? drawing.color;
  const fillOpacity = drawing.fillOpacity ?? 24;
  const textColor = drawing.textColor ?? '#131722';
  const profitColor = drawing.profitColor ?? '#5B76C9';
  const stopColor = drawing.stopColor ?? '#8E929B';
  const toolLabel = TOOL_PLACEMENT_SPEC[drawing.tool]?.label ?? drawing.tool;

  const toggle = (k: PopoverKind) => setPopover((p) => (p === k ? 'none' : k));

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: offset.x, origY: offset.y };
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    setOffset({
      x: Math.max(-80, Math.min(80, dragRef.current.origX + (e.clientX - dragRef.current.startX))),
      y: Math.max(-10, Math.min(280, dragRef.current.origY + (e.clientY - dragRef.current.startY))),
    });
  };

  const handleDragEnd = () => {
    dragRef.current = null;
  };

  const addCustom = (hex: string) => {
    setCustomColors((prev) => (prev.includes(hex) ? prev : [hex, ...prev].slice(0, 7)));
  };

  return (
    <>
      <div
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
        className="pointer-events-auto relative flex flex-col items-center max-w-full"
      >
        {/* Main TradingView floating edit pill matching Screenshots 000627, 001148, 001819 */}
        <div className="flex h-[42px] items-center gap-[2px] rounded-[11px] border border-[#E4E7EC] bg-white px-[5px] shadow-[0_4px_18px_rgba(19,23,34,0.14)] overflow-x-auto no-scrollbar">
          {/* 6-dot drag handle */}
          <div
            role="button"
            aria-label="Drag drawing toolbar"
            onPointerDown={handleDragStart}
            onPointerMove={handleDragMove}
            onPointerUp={handleDragEnd}
            onPointerCancel={handleDragEnd}
            className="flex h-[34px] w-[20px] shrink-0 items-center justify-center cursor-grab active:cursor-grabbing touch-none"
          >
            <DragDotsIcon />
          </div>

          {/* Drawing Templates (⊞+) */}
          <button
            type="button"
            aria-label="Drawing templates"
            onClick={() => toggle('templates')}
            className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[7px] text-[#131722] cursor-pointer ${
              popover === 'templates' ? 'bg-[#EFEFF2]' : 'hover:bg-[#F3F4F6]'
            }`}
          >
            <TemplatesIcon />
          </button>

          {/* Position tool toolbar (Screenshot 001819) */}
          {isPosition ? (
            <>
              <button
                type="button"
                aria-label="Text color"
                onClick={() => toggle('textColor')}
                className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[7px] text-[#131722] cursor-pointer ${
                  popover === 'textColor' ? 'bg-[#EFEFF2]' : 'hover:bg-[#F3F4F6]'
                }`}
              >
                <TextColorIcon color={textColor} />
              </button>
              <button
                type="button"
                aria-label="Profit target color"
                onClick={() => toggle('profitColor')}
                className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[7px] text-[#131722] cursor-pointer ${
                  popover === 'profitColor' ? 'bg-[#EFEFF2]' : 'hover:bg-[#F3F4F6]'
                }`}
              >
                <BucketFillIcon color={profitColor} />
              </button>
              <button
                type="button"
                aria-label="Stop loss color"
                onClick={() => toggle('stopColor')}
                className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[7px] text-[#131722] cursor-pointer ${
                  popover === 'stopColor' ? 'bg-[#EFEFF2]' : 'hover:bg-[#F3F4F6]'
                }`}
              >
                <BucketFillIcon color={stopColor} />
              </button>
            </>
          ) : isRangeProfile ? null : (
            <>
              {/* Border / Line Color (Pencil with underline bar) */}
              <button
                type="button"
                aria-label="Line color"
                onClick={() => toggle('strokeColor')}
                className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[7px] text-[#131722] cursor-pointer ${
                  popover === 'strokeColor' ? 'bg-[#EFEFF2]' : 'hover:bg-[#F3F4F6]'
                }`}
              >
                <PencilColorIcon color={strokeOpacity === 0 ? '#C6C9D0' : strokeColor} />
              </button>

              {/* Fill Color (Bucket with dotted underline bar) */}
              {hasFill && (
                <button
                  type="button"
                  aria-label="Fill color"
                  onClick={() => toggle('fillColor')}
                  className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[7px] text-[#131722] cursor-pointer ${
                    popover === 'fillColor' ? 'bg-[#EFEFF2]' : 'hover:bg-[#F3F4F6]'
                  }`}
                >
                  <BucketFillIcon color={fillColor} />
                </button>
              )}

              {/* Text Color (T with underline bar) */}
              <button
                type="button"
                aria-label="Text color"
                onClick={() => toggle('textColor')}
                className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[7px] text-[#131722] cursor-pointer ${
                  popover === 'textColor' ? 'bg-[#EFEFF2]' : 'hover:bg-[#F3F4F6]'
                }`}
              >
                <TextColorIcon color={textColor} />
              </button>

              {/* Width selector (1px..4px) */}
              <button
                type="button"
                aria-label="Line width"
                onClick={() => toggle('width')}
                className={`flex h-[34px] shrink-0 items-center justify-center rounded-[7px] px-[8px] text-[13px] font-medium tabular-nums text-[#131722] cursor-pointer ${
                  popover === 'width' ? 'bg-[#EFEFF2]' : 'hover:bg-[#F3F4F6]'
                }`}
              >
                {Math.round(activeWidth)}px
              </button>

              {/* Line style selector */}
              <button
                type="button"
                aria-label="Line style"
                onClick={() => toggle('style')}
                className={`flex h-[34px] w-[32px] shrink-0 items-center justify-center rounded-[7px] text-[#131722] cursor-pointer ${
                  popover === 'style' ? 'bg-[#EFEFF2]' : 'hover:bg-[#F3F4F6]'
                }`}
              >
                <span
                  className="block w-[16px]"
                  style={{
                    borderTop: `1.6px ${activeStyle} #131722`,
                  }}
                />
              </button>
            </>
          )}

          {/* Delete */}
          <button
            type="button"
            aria-label="Remove drawing"
            onClick={() => {
              setPopover('none');
              onDelete();
            }}
            className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[7px] text-[#131722] hover:bg-[#FEE4E2]/70 hover:text-[#B4232E] cursor-pointer"
          >
            <Trash2 className="h-[17px] w-[17px]" strokeWidth={1.6} />
          </button>

          {/* More (⋯) bottom sheet trigger */}
          <button
            type="button"
            aria-label="More drawing actions"
            onClick={() => toggle('more')}
            className={`flex h-[34px] w-[32px] shrink-0 items-center justify-center rounded-[7px] text-[#131722] cursor-pointer ${
              popover === 'more' ? 'bg-[#EFEFF2]' : 'hover:bg-[#F3F4F6]'
            }`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="6" cy="12" r="1.4" />
              <circle cx="12" cy="12" r="1.4" />
              <circle cx="18" cy="12" r="1.4" />
            </svg>
          </button>
        </div>

        {/* Templates Dropdown matching Screenshot 000635 */}
        {popover === 'templates' && (
          <div className="mt-[6px] w-[240px] max-h-[300px] overflow-y-auto rounded-[12px] border border-[#E0E3EB] bg-white py-1.5 shadow-[0_8px_28px_rgba(19,23,34,0.18)]">
            {savingTpl ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = tplName.trim();
                  if (!clean) return;
                  onSaveTemplate(clean, drawing);
                  setTplName('');
                  setSavingTpl(false);
                }}
                className="flex gap-1.5 px-2.5 py-1.5"
              >
                <input
                  type="text"
                  autoFocus
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                  placeholder="Template name..."
                  className="h-8 flex-1 rounded-[6px] border border-[#DDE1E8] px-2 text-[12.5px] outline-none focus:border-[#1848CC]"
                />
                <button
                  type="submit"
                  className="h-8 rounded-[6px] bg-[#131722] px-2.5 text-[12px] font-medium text-white cursor-pointer"
                >
                  Save
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSavingTpl(true)}
                className="w-full px-3.5 py-2 text-left text-[13.5px] text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
              >
                Save drawing template as...
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onUpdate(
                  {
                    color: '#1848CC',
                    strokeOpacity: 100,
                    fillColor: '#1848CC',
                    fillOpacity: 14,
                    lineWidth: 1,
                    lineStyle: 'solid',
                  },
                  true
                );
                setPopover('none');
              }}
              className="w-full px-3.5 py-2 text-left text-[13.5px] text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
            >
              Apply default drawing template
            </button>

            <div className="my-1.5 h-px bg-[#ECEEF2]" />

            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="flex items-center justify-between pl-3.5 pr-1.5 py-1.5 hover:bg-[#F3F4F6]"
              >
                <button
                  type="button"
                  onClick={() => {
                    onApplyTemplate(tpl);
                    setPopover('none');
                  }}
                  className="flex flex-1 min-w-0 items-center gap-2 text-left text-[13.5px] text-[#131722] cursor-pointer"
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-[3px] border border-black/15"
                    style={{ backgroundColor: tpl.fillColor ?? tpl.color }}
                  />
                  <span className="truncate">{tpl.name}</span>
                </button>
                <button
                  type="button"
                  aria-label={`Delete template ${tpl.name}`}
                  onClick={() => onDeleteTemplate(tpl.id)}
                  className="flex h-7 w-7 items-center justify-center rounded text-[#787B86] hover:text-[#B4232E] cursor-pointer"
                >
                  <Trash2 className="h-[14px] w-[14px]" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Color Matrix Popovers */}
        {popover === 'strokeColor' && (
          <div className="mt-[6px]">
            <TvColorPopover
              color={strokeColor}
              opacity={strokeOpacity}
              customColors={customColors}
              onAddCustom={addCustom}
              onChangeColor={(hex) => onUpdate({ color: hex }, true)}
              onChangeOpacity={(v) => onUpdate({ strokeOpacity: v }, false)}
            />
          </div>
        )}

        {popover === 'fillColor' && (
          <div className="mt-[6px]">
            <TvColorPopover
              color={fillColor}
              opacity={fillOpacity}
              customColors={customColors}
              onAddCustom={addCustom}
              onChangeColor={(hex) => onUpdate({ fillColor: hex }, true)}
              onChangeOpacity={(v) => onUpdate({ fillOpacity: v }, false)}
            />
          </div>
        )}

        {popover === 'textColor' && (
          <div className="mt-[6px]">
            <TvColorPopover
              color={textColor}
              opacity={100}
              customColors={customColors}
              onAddCustom={addCustom}
              onChangeColor={(hex) => onUpdate({ textColor: hex }, true)}
              onChangeOpacity={() => {}}
            />
          </div>
        )}

        {popover === 'profitColor' && (
          <div className="mt-[6px]">
            <TvColorPopover
              color={profitColor}
              opacity={fillOpacity}
              customColors={customColors}
              onAddCustom={addCustom}
              onChangeColor={(hex) => onUpdate({ profitColor: hex }, true)}
              onChangeOpacity={(v) => onUpdate({ fillOpacity: v }, false)}
            />
          </div>
        )}

        {popover === 'stopColor' && (
          <div className="mt-[6px]">
            <TvColorPopover
              color={stopColor}
              opacity={fillOpacity}
              customColors={customColors}
              onAddCustom={addCustom}
              onChangeColor={(hex) => onUpdate({ stopColor: hex }, true)}
              onChangeOpacity={(v) => onUpdate({ fillOpacity: v }, false)}
            />
          </div>
        )}

        {/* Width dropdown matching Screenshot 000717 */}
        {popover === 'width' && (
          <div className="mt-[6px] w-[104px] rounded-[12px] border border-[#E0E3EB] bg-white p-1.5 shadow-[0_8px_24px_rgba(19,23,34,0.16)] space-y-0.5">
            {WIDTH_OPTIONS.map((w) => {
              const active = Math.round(activeWidth) === w;
              return (
                <button
                  key={w}
                  type="button"
                  onClick={() => {
                    onUpdate({ lineWidth: w }, true);
                    setPopover('none');
                  }}
                  className={`flex h-[34px] w-full items-center gap-2.5 rounded-[7px] px-2.5 text-[13px] font-medium tabular-nums cursor-pointer ${
                    active ? 'bg-[#131722] text-white' : 'text-[#131722] hover:bg-[#F3F4F6]'
                  }`}
                >
                  <span
                    className="block w-[18px] rounded-full"
                    style={{
                      height: `${w}px`,
                      backgroundColor: active ? '#FFFFFF' : '#131722',
                    }}
                  />
                  <span>{w}px</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Line Style dropdown matching Screenshot 000724 */}
        {popover === 'style' && (
          <div className="mt-[6px] w-[148px] rounded-[12px] border border-[#E0E3EB] bg-white p-1.5 shadow-[0_8px_24px_rgba(19,23,34,0.16)] space-y-0.5">
            {STYLE_OPTIONS.map((st) => {
              const active = activeStyle === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    onUpdate({ lineStyle: st.id }, true);
                    setPopover('none');
                  }}
                  className={`flex h-[36px] w-full items-center gap-2.5 rounded-[7px] px-2.5 text-[13px] font-medium cursor-pointer ${
                    active ? 'bg-[#131722] text-white' : 'text-[#131722] hover:bg-[#F3F4F6]'
                  }`}
                >
                  <span
                    className="block w-[20px]"
                    style={{
                      borderTop: `1.8px ${st.id} ${active ? '#FFFFFF' : '#131722'}`,
                    }}
                  />
                  <span>{st.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* TradingView "More" Bottom Sheet matching Screenshot 000742 */}
      {popover === 'more' && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/25 animate-fade-in"
          onClick={() => setPopover('none')}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded-t-[20px] bg-white pb-safe shadow-[0_-8px_28px_rgba(19,23,34,0.16)] animate-sheet-up"
          >
            <div className="flex justify-center pt-2.5 pb-2">
              <span className="h-[3.5px] w-[36px] rounded-full bg-[#B6BAC2]" />
            </div>

            <button
              type="button"
              onClick={() => {
                setPopover('none');
                onAddAlert?.();
              }}
              className="flex w-full items-center gap-3.5 px-5 py-3.5 text-left text-[15px] text-[#131722] hover:bg-[#F7F8FA] border-b border-[#ECEEF2] cursor-pointer"
            >
              <BellPlus className="h-5 w-5 text-[#2A2E39]" strokeWidth={1.6} />
              <span>Add alert on {toolLabel.toLowerCase()}...</span>
            </button>

            <div className="py-1 border-b border-[#ECEEF2]">
              <button
                type="button"
                onClick={() => {
                  onMoveVisualOrder?.('front');
                  setPopover('none');
                }}
                className="flex w-full items-center justify-between px-5 py-3 text-left text-[15px] text-[#131722] hover:bg-[#F7F8FA] cursor-pointer"
              >
                <span className="flex items-center gap-3.5">
                  <Layers className="h-5 w-5 text-[#2A2E39]" strokeWidth={1.6} />
                  <span>Bring to front</span>
                </span>
                <ChevronRight className="h-4 w-4 text-[#9DA1AB]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onMoveVisualOrder?.('back');
                  setPopover('none');
                }}
                className="flex w-full items-center justify-between px-5 py-3 pl-[52px] text-left text-[15px] text-[#131722] hover:bg-[#F7F8FA] cursor-pointer"
              >
                <span>Send to back</span>
                <ChevronRight className="h-4 w-4 text-[#9DA1AB]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPopover('none');
                  onOpenObjectTree?.();
                }}
                className="flex w-full items-center px-5 py-3 pl-[52px] text-left text-[15px] text-[#131722] hover:bg-[#F7F8FA] cursor-pointer"
              >
                Object tree...
              </button>
            </div>

            <div className="py-1 border-b border-[#ECEEF2]">
              <button
                type="button"
                onClick={() => {
                  setPopover('none');
                  onClone();
                }}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-left text-[15px] text-[#131722] hover:bg-[#F7F8FA] cursor-pointer"
              >
                <Copy className="h-5 w-5 text-[#2A2E39]" strokeWidth={1.6} />
                <span>Clone</span>
              </button>
            </div>

            <div className="py-1 border-b border-[#ECEEF2]">
              <button
                type="button"
                onClick={() => {
                  onUpdate({ locked: !drawing.locked }, true);
                  setPopover('none');
                }}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-left text-[15px] text-[#131722] hover:bg-[#F7F8FA] cursor-pointer"
              >
                {drawing.locked ? (
                  <Unlock className="h-5 w-5 text-[#2A2E39]" strokeWidth={1.6} />
                ) : (
                  <Lock className="h-5 w-5 text-[#2A2E39]" strokeWidth={1.6} />
                )}
                <span>{drawing.locked ? 'Unlock' : 'Lock'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onUpdate({ visible: drawing.visible === false }, true);
                  setPopover('none');
                }}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-left text-[15px] text-[#131722] hover:bg-[#F7F8FA] cursor-pointer"
              >
                {drawing.visible === false ? (
                  <Eye className="h-5 w-5 text-[#2A2E39]" strokeWidth={1.6} />
                ) : (
                  <EyeOff className="h-5 w-5 text-[#2A2E39]" strokeWidth={1.6} />
                )}
                <span>{drawing.visible === false ? 'Show' : 'Hide'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPopover('none');
                  onDelete();
                }}
                className="flex w-full items-center gap-3.5 px-5 py-3 text-left text-[15px] text-[#131722] hover:bg-[#F7F8FA] cursor-pointer"
              >
                <Trash2 className="h-5 w-5 text-[#2A2E39]" strokeWidth={1.6} />
                <span>Remove</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setPopover('none');
                onOpenSettings();
              }}
              className="flex w-full items-center gap-3.5 px-5 py-3.5 text-left text-[15px] text-[#131722] hover:bg-[#F7F8FA] cursor-pointer"
            >
              <Settings className="h-5 w-5 text-[#2A2E39]" strokeWidth={1.6} />
              <span>Settings...</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};
