import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { DrawingLineStyle, DrawingObject } from '../types/chart';
import {
  DEFAULT_FIB_LEVELS,
  DRAWING_COLOR_PALETTE,
  TOOL_PLACEMENT_SPEC,
} from '../data/drawingToolsCatalog';

interface DrawingSettingsModalProps {
  drawing: DrawingObject | null;
  decimals: number;
  onSave: (updated: DrawingObject) => void;
  onClose: () => void;
}

type SettingsTab = 'style' | 'coordinates' | 'extra';

const ALL_FIB_RATIOS = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.272, 1.618];
const WIDTH_OPTIONS = [1, 1.5, 2, 3, 4];

export const DrawingSettingsModal: React.FC<DrawingSettingsModalProps> = ({
  drawing,
  decimals,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<DrawingObject | null>(null);
  const [tab, setTab] = useState<SettingsTab>('style');

  useEffect(() => {
    if (drawing) {
      setDraft({
        ...drawing,
        points: drawing.points.map((p) => ({ ...p })),
        fibLevels: drawing.fibLevels ? [...drawing.fibLevels] : undefined,
      });
      setTab('style');
    } else {
      setDraft(null);
    }
  }, [drawing]);

  if (!draft) return null;

  const isFib = draft.tool === 'fib' || draft.tool === 'fib-extension';
  const isText = draft.tool === 'text' || draft.tool === 'callout' || draft.tool === 'price-label';
  const supportsExtend =
    draft.tool === 'trendline' ||
    draft.tool === 'ray' ||
    draft.tool === 'extended-line' ||
    draft.tool === 'info-line' ||
    draft.tool === 'hline' ||
    draft.tool === 'hray';
  const supportsFill =
    draft.tool === 'rectangle' ||
    draft.tool === 'circle' ||
    draft.tool === 'ellipse' ||
    draft.tool === 'triangle' ||
    draft.tool === 'parallel-channel' ||
    draft.tool === 'fib' ||
    draft.tool === 'fib-extension' ||
    draft.tool === 'highlighter';

  const specLabel = TOOL_PLACEMENT_SPEC[draft.tool]?.label ?? draft.tool;
  const activeFibLevels = draft.fibLevels ?? DEFAULT_FIB_LEVELS;

  const toggleFibLevel = (lvl: number) => {
    const exists = activeFibLevels.some((v) => Math.abs(v - lvl) < 0.001);
    const next = exists
      ? activeFibLevels.filter((v) => Math.abs(v - lvl) >= 0.001)
      : [...activeFibLevels, lvl].sort((a, b) => a - b);
    setDraft({ ...draft, fibLevels: next });
  };

  const updatePoint = (index: number, field: 'price' | 'barIndex', raw: string) => {
    const num = Number(raw);
    if (!Number.isFinite(num)) return;
    const nextPts = draft.points.map((pt, i) => (i === index ? { ...pt, [field]: num } : pt));
    setDraft({ ...draft, points: nextPts });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/30 animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${specLabel} settings`}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[420px] rounded-t-[18px] sm:rounded-[16px] bg-white shadow-[0_12px_36px_rgba(19,23,34,0.2)] overflow-hidden flex flex-col max-h-[82dvh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#ECEEF2] px-4 py-3.5">
          <h3 className="text-[16px] font-semibold text-[#131722]">{specLabel}</h3>
          <button
            type="button"
            aria-label="Close settings"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#5D626E] hover:bg-[#F3F4F6] cursor-pointer"
          >
            <X className="h-[18px] w-[18px]" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#ECEEF2] px-4 gap-5 text-[13px] font-medium">
          <button
            type="button"
            onClick={() => setTab('style')}
            className={`py-2.5 border-b-2 transition-colors cursor-pointer ${
              tab === 'style'
                ? 'border-[#1848CC] text-[#1848CC]'
                : 'border-transparent text-[#5D626E] hover:text-[#131722]'
            }`}
          >
            Style
          </button>
          <button
            type="button"
            onClick={() => setTab('coordinates')}
            className={`py-2.5 border-b-2 transition-colors cursor-pointer ${
              tab === 'coordinates'
                ? 'border-[#1848CC] text-[#1848CC]'
                : 'border-transparent text-[#5D626E] hover:text-[#131722]'
            }`}
          >
            Coordinates
          </button>
          {(isFib || isText) && (
            <button
              type="button"
              onClick={() => setTab('extra')}
              className={`py-2.5 border-b-2 transition-colors cursor-pointer ${
                tab === 'extra'
                  ? 'border-[#1848CC] text-[#1848CC]'
                  : 'border-transparent text-[#5D626E] hover:text-[#131722]'
              }`}
            >
              {isFib ? 'Levels' : 'Text'}
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {tab === 'style' && (
            <>
              <div>
                <div className="mb-2 text-[12px] font-medium text-[#5D626E]">Color</div>
                <div className="flex flex-wrap gap-2">
                  {DRAWING_COLOR_PALETTE.map((hex) => {
                    const active = draft.color.toLowerCase() === hex.toLowerCase();
                    return (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => setDraft({ ...draft, color: hex })}
                        className={`h-[28px] w-[28px] rounded-full border cursor-pointer ${
                          active
                            ? 'border-[#131722] ring-2 ring-[#1848CC]/35 scale-105'
                            : 'border-black/15'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 text-[12px] font-medium text-[#5D626E]">Line width</div>
                <div className="flex gap-1.5">
                  {WIDTH_OPTIONS.map((w) => {
                    const active = Math.abs((draft.lineWidth ?? 1.5) - w) < 0.05;
                    return (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setDraft({ ...draft, lineWidth: w })}
                        className={`flex h-9 flex-1 items-center justify-center rounded-[8px] text-[12.5px] font-medium tabular-nums cursor-pointer ${
                          active
                            ? 'bg-[#EEF2FF] text-[#1848CC] border border-[#1848CC]/35'
                            : 'bg-[#F3F4F6] text-[#131722] hover:bg-[#EAECEF]'
                        }`}
                      >
                        {w}px
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 text-[12px] font-medium text-[#5D626E]">Line style</div>
                <div className="flex gap-1.5">
                  {(['solid', 'dashed', 'dotted'] as DrawingLineStyle[]).map((st) => {
                    const active = (draft.lineStyle ?? 'solid') === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setDraft({ ...draft, lineStyle: st })}
                        className={`flex h-9 flex-1 items-center justify-center rounded-[8px] text-[12.5px] font-medium capitalize cursor-pointer ${
                          active
                            ? 'bg-[#EEF2FF] text-[#1848CC] border border-[#1848CC]/35'
                            : 'bg-[#F3F4F6] text-[#131722] hover:bg-[#EAECEF]'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              {supportsFill && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[12px] font-medium text-[#5D626E]">
                    <span>Fill opacity</span>
                    <span className="tabular-nums text-[#131722]">{draft.fillOpacity ?? 12}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={60}
                    step={2}
                    value={draft.fillOpacity ?? 12}
                    onChange={(e) => setDraft({ ...draft, fillOpacity: Number(e.target.value) })}
                    className="w-full accent-[#1848CC]"
                  />
                </div>
              )}

              {supportsExtend && (
                <div className="space-y-2 pt-1">
                  <div className="text-[12px] font-medium text-[#5D626E]">Extend</div>
                  <div className="flex gap-2">
                    <label className="flex flex-1 items-center justify-between rounded-[9px] bg-[#F3F4F6] px-3 py-2.5 text-[13px] text-[#131722] cursor-pointer">
                      <span>Extend left</span>
                      <input
                        type="checkbox"
                        checked={Boolean(draft.extendLeft)}
                        onChange={(e) => setDraft({ ...draft, extendLeft: e.target.checked })}
                        className="h-4 w-4 accent-[#1848CC]"
                      />
                    </label>
                    <label className="flex flex-1 items-center justify-between rounded-[9px] bg-[#F3F4F6] px-3 py-2.5 text-[13px] text-[#131722] cursor-pointer">
                      <span>Extend right</span>
                      <input
                        type="checkbox"
                        checked={Boolean(draft.extendRight)}
                        onChange={(e) => setDraft({ ...draft, extendRight: e.target.checked })}
                        className="h-4 w-4 accent-[#1848CC]"
                      />
                    </label>
                  </div>
                </div>
              )}
            </>
          )}

          {tab === 'coordinates' && (
            <div className="space-y-3">
              {draft.points.length > 8 ? (
                <p className="rounded-[10px] bg-[#F3F4F6] px-3 py-3 text-[13px] text-[#5D626E]">
                  Freehand stroke with {draft.points.length} sampled points.
                </p>
              ) : (
                draft.points.map((pt, idx) => (
                  <div key={idx} className="grid grid-cols-2 gap-2.5 rounded-[10px] bg-[#F7F8FA] p-3 border border-[#ECEEF2]">
                    <div className="col-span-2 text-[11.5px] font-semibold uppercase tracking-[0.03em] text-[#5D626E]">
                      Point #{idx + 1}
                    </div>
                    <label className="block space-y-1">
                      <span className="text-[11.5px] text-[#5D626E]">Price</span>
                      <input
                        type="number"
                        step={decimals >= 2 ? '0.01' : '1'}
                        value={Number(pt.price.toFixed(Math.max(0, decimals)))}
                        onChange={(e) => updatePoint(idx, 'price', e.target.value)}
                        className="h-9 w-full rounded-[8px] border border-[#DDE1E8] bg-white px-2.5 text-[13px] tabular-nums text-[#131722] outline-none focus:border-[#1848CC]"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11.5px] text-[#5D626E]">Bar index</span>
                      <input
                        type="number"
                        step="1"
                        value={Math.round(pt.barIndex)}
                        onChange={(e) => updatePoint(idx, 'barIndex', e.target.value)}
                        className="h-9 w-full rounded-[8px] border border-[#DDE1E8] bg-white px-2.5 text-[13px] tabular-nums text-[#131722] outline-none focus:border-[#1848CC]"
                      />
                    </label>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'extra' && isFib && (
            <div className="grid grid-cols-3 gap-2">
              {ALL_FIB_RATIOS.map((lvl) => {
                const checked = activeFibLevels.some((v) => Math.abs(v - lvl) < 0.001);
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => toggleFibLevel(lvl)}
                    className={`flex h-10 items-center justify-between rounded-[9px] border px-3 text-[12.5px] font-medium tabular-nums cursor-pointer ${
                      checked
                        ? 'border-[#1848CC]/40 bg-[#EEF2FF] text-[#1848CC]'
                        : 'border-[#E8EAEE] bg-[#F7F8FA] text-[#5D626E]'
                    }`}
                  >
                    <span>{lvl}</span>
                    <span className="text-[11px]">{checked ? 'On' : 'Off'}</span>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'extra' && isText && (
            <div className="space-y-3">
              <label className="block space-y-1.5">
                <span className="text-[12px] font-medium text-[#5D626E]">Label text</span>
                <textarea
                  rows={3}
                  value={draft.text ?? ''}
                  onChange={(e) => setDraft({ ...draft, text: e.target.value })}
                  placeholder="Enter note..."
                  className="w-full rounded-[10px] border border-[#DDE1E8] bg-white p-2.5 text-[13.5px] text-[#131722] outline-none focus:border-[#1848CC]"
                />
              </label>
              <div>
                <div className="mb-1.5 flex items-center justify-between text-[12px] font-medium text-[#5D626E]">
                  <span>Font size</span>
                  <span className="tabular-nums text-[#131722]">{draft.fontSize ?? 12}px</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={22}
                  step={1}
                  value={draft.fontSize ?? 12}
                  onChange={(e) => setDraft({ ...draft, fontSize: Number(e.target.value) })}
                  className="w-full accent-[#1848CC]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-[#ECEEF2] px-4 py-3 pb-safe">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-[9px] border border-[#DDE1E8] bg-white px-4 text-[13px] font-medium text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            className="h-9 rounded-[9px] bg-[#1848CC] px-4 text-[13px] font-medium text-white hover:bg-[#143DB0] cursor-pointer"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
};
