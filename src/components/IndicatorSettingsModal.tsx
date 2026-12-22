import React, { useEffect, useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import {
  IndicatorInputs,
  IndicatorItem,
  IndicatorLineStyle,
  IndicatorPlotType,
  IndicatorSource,
  IndicatorStyle,
  TimeframeId,
} from '../types/chart';
import { ALL_TF_VISIBLE, TIMEFRAMES, formatIndicatorLabel } from '../data/marketData';

type SettingsTab = 'inputs' | 'style' | 'visibility';

interface IndicatorSettingsModalProps {
  indicator: IndicatorItem | null;
  onClose: () => void;
  onSave: (updated: IndicatorItem) => void;
}

const COLOR_SWATCHES = [
  '#1848CC',
  '#0F0F0F',
  '#056656',
  '#991F29',
  '#AD1457',
  '#F7931A',
  '#787B86',
  '#2962FF',
];

const SOURCE_OPTIONS: Array<{ value: IndicatorSource; label: string }> = [
  { value: 'close', label: 'Close' },
  { value: 'open', label: 'Open' },
  { value: 'hl2', label: 'HL2' },
  { value: 'hlc3', label: 'HLC3' },
  { value: 'ohlc4', label: 'OHLC4' },
];

const TF_LABELS: Record<TimeframeId, string> = {
  '1m': '1 minute',
  '5m': '5 minutes',
  '15m': '15 minutes',
  '30m': '30 minutes',
  '1h': '1 hour',
  '4h': '4 hours',
  '1D': '1 day',
};

export const IndicatorSettingsModal: React.FC<IndicatorSettingsModalProps> = ({
  indicator,
  onClose,
  onSave,
}) => {
  const [tab, setTab] = useState<SettingsTab>('inputs');
  const [inputs, setInputs] = useState<IndicatorInputs>({});
  const [style, setStyle] = useState<IndicatorStyle | null>(null);
  const [tfVis, setTfVis] = useState<Record<TimeframeId, boolean>>({ ...ALL_TF_VISIBLE });

  useEffect(() => {
    if (indicator) {
      setTab('inputs');
      setInputs({ ...indicator.inputs });
      setStyle({ ...indicator.style });
      setTfVis({ ...indicator.timeframeVisibility });
    }
  }, [indicator]);

  if (!indicator || !style) return null;

  const updateInput = <K extends keyof IndicatorInputs>(key: K, value: IndicatorInputs[K]) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
  };

  const updateStyle = <K extends keyof IndicatorStyle>(key: K, value: IndicatorStyle[K]) => {
    setStyle((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleResetDefaults = () => {
    setInputs({ ...indicator.defaultInputs });
    setStyle({ ...indicator.defaultStyle });
    setTfVis({ ...ALL_TF_VISIBLE });
  };

  const handleApply = () => {
    const draft: IndicatorItem = {
      ...indicator,
      inputs,
      style,
      timeframeVisibility: tfVis,
    };
    draft.displayLabel = formatIndicatorLabel(draft);
    onSave(draft);
    onClose();
  };

  const hasSecondaryColor =
    indicator.kind === 'ut-bot' ||
    indicator.kind === 'luxa-hist' ||
    indicator.kind === 'supertrend' ||
    indicator.kind === 'killzones' ||
    indicator.kind === 'bb';

  const hasFill =
    indicator.kind === 'luxa-hist' ||
    indicator.kind === 'killzones' ||
    indicator.kind === 'bb' ||
    style.plotType === 'area' ||
    style.plotType === 'bands';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        className="absolute inset-0 bg-black/40 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${indicator.fullName} settings`}
        className="relative z-10 flex w-full max-w-[460px] max-h-[88dvh] flex-col rounded-t-[20px] sm:rounded-[16px] bg-white shadow-[0_-6px_28px_rgba(19,23,34,0.2)] overflow-hidden pb-safe"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-3 border-b border-[#ECEEF2]">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
            </button>
            <h2 className="truncate text-[15.5px] font-semibold text-[#131722]">
              {indicator.fullName}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#787B86] hover:bg-[#F3F4F6] hover:text-[#131722] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 3 Standard TradingView Tabs */}
        <div className="grid grid-cols-3 border-b border-[#ECEEF2] bg-white">
          {(
            [
              { id: 'inputs', label: 'Inputs' },
              { id: 'style', label: 'Style' },
              { id: 'visibility', label: 'Visibility' },
            ] as const
          ).map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`relative py-3 text-[13.5px] font-medium transition-colors cursor-pointer ${
                  active ? 'text-[#131722] font-semibold' : 'text-[#787B86] hover:text-[#131722]'
                }`}
              >
                {t.label}
                {active && (
                  <span className="absolute inset-x-4 bottom-0 h-[2px] rounded-t bg-[#131722]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {/* TAB 1: INPUTS */}
          {tab === 'inputs' && (
            <div className="space-y-3.5">
              {indicator.kind === 'ut-bot' && (
                <>
                  <NumberRow
                    label="Key Value (Sensitivity)"
                    value={inputs.keyValue ?? 3}
                    min={0.5}
                    max={15}
                    step={0.5}
                    onChange={(v) => updateInput('keyValue', v)}
                  />
                  <NumberRow
                    label="ATR Period"
                    value={inputs.atrPeriod ?? 10}
                    min={1}
                    max={100}
                    step={1}
                    onChange={(v) => updateInput('atrPeriod', Math.round(v))}
                  />
                  <SelectRow
                    label="Source"
                    value={inputs.source ?? 'close'}
                    options={SOURCE_OPTIONS}
                    onChange={(v) => updateInput('source', v as IndicatorSource)}
                  />
                  <CheckboxRow
                    label="Signals from Heikin Ashi Candles"
                    checked={Boolean(inputs.useHeikinAshi)}
                    onChange={(c) => updateInput('useHeikinAshi', c)}
                  />
                </>
              )}

              {indicator.kind === 'ayn-shark' && (
                <>
                  <NumberRow
                    label="Length"
                    value={inputs.length ?? 10}
                    min={2}
                    max={200}
                    step={1}
                    onChange={(v) => updateInput('length', Math.round(v))}
                  />
                  <SelectRow
                    label="Source"
                    value={inputs.source ?? 'close'}
                    options={SOURCE_OPTIONS}
                    onChange={(v) => updateInput('source', v as IndicatorSource)}
                  />
                  <SelectRow
                    label="Smoothing Method"
                    value={inputs.smoothing ?? 'EMA'}
                    options={[
                      { value: 'EMA', label: 'EMA' },
                      { value: 'SMA', label: 'SMA' },
                    ]}
                    onChange={(v) => updateInput('smoothing', v as 'EMA' | 'SMA')}
                  />
                </>
              )}

              {indicator.kind === 'killzones' && (
                <>
                  <NumberRow
                    label="Session Count / Period"
                    value={inputs.sessionCount ?? 3}
                    min={1}
                    max={3}
                    step={1}
                    onChange={(v) => updateInput('sessionCount', Math.round(v))}
                  />
                  <TextRow
                    label="ASIA Session (UTC)"
                    value={inputs.asiaSession ?? '0100-0500'}
                    onChange={(v) => updateInput('asiaSession', v)}
                  />
                  <TextRow
                    label="LNDN Session (UTC)"
                    value={inputs.lndnSession ?? '0700-1000'}
                    onChange={(v) => updateInput('lndnSession', v)}
                  />
                  <TextRow
                    label="NYAM Session (UTC)"
                    value={inputs.nyamSession ?? '1430-1630'}
                    onChange={(v) => updateInput('nyamSession', v)}
                  />
                  <CheckboxRow
                    label="Show Session Labels on Chart"
                    checked={inputs.showLabels ?? true}
                    onChange={(c) => updateInput('showLabels', c)}
                  />
                  {indicator.hasError && indicator.errorMessage && (
                    <div className="rounded-lg bg-[#F4DEDF]/60 px-3 py-2.5 text-[12px] leading-snug text-[#991F29]">
                      {indicator.errorMessage}
                    </div>
                  )}
                </>
              )}

              {indicator.kind === 'luxa-hist' && (
                <>
                  <NumberRow
                    label="Fast Length"
                    value={inputs.fastLength ?? 9}
                    min={2}
                    max={100}
                    step={1}
                    onChange={(v) => updateInput('fastLength', Math.round(v))}
                  />
                  <NumberRow
                    label="Slow Length"
                    value={inputs.slowLength ?? 21}
                    min={3}
                    max={200}
                    step={1}
                    onChange={(v) => updateInput('slowLength', Math.round(v))}
                  />
                  <SelectRow
                    label="Smoothing"
                    value={inputs.smoothing ?? 'EMA'}
                    options={[
                      { value: 'EMA', label: 'EMA' },
                      { value: 'SMA', label: 'SMA' },
                    ]}
                    onChange={(v) => updateInput('smoothing', v as 'EMA' | 'SMA')}
                  />
                  <SelectRow
                    label="Source"
                    value={inputs.source ?? 'close'}
                    options={SOURCE_OPTIONS}
                    onChange={(v) => updateInput('source', v as IndicatorSource)}
                  />
                </>
              )}

              {(indicator.kind === 'ema' || indicator.kind === 'sma') && (
                <>
                  <NumberRow
                    label="Length"
                    value={inputs.length ?? (indicator.kind === 'ema' ? 20 : 50)}
                    min={2}
                    max={200}
                    step={1}
                    onChange={(v) => updateInput('length', Math.round(v))}
                  />
                  <SelectRow
                    label="Source"
                    value={inputs.source ?? 'close'}
                    options={SOURCE_OPTIONS}
                    onChange={(v) => updateInput('source', v as IndicatorSource)}
                  />
                </>
              )}

              {indicator.kind === 'bb' && (
                <>
                  <NumberRow
                    label="Length"
                    value={inputs.length ?? 20}
                    min={5}
                    max={100}
                    step={1}
                    onChange={(v) => updateInput('length', Math.round(v))}
                  />
                  <NumberRow
                    label="StdDev Multiplier"
                    value={inputs.multiplier ?? 2}
                    min={0.5}
                    max={5}
                    step={0.5}
                    onChange={(v) => updateInput('multiplier', v)}
                  />
                  <SelectRow
                    label="Source"
                    value={inputs.source ?? 'close'}
                    options={SOURCE_OPTIONS}
                    onChange={(v) => updateInput('source', v as IndicatorSource)}
                  />
                </>
              )}

              {indicator.kind === 'vwap' && (
                <SelectRow
                  label="Source"
                  value={inputs.source ?? 'hlc3'}
                  options={SOURCE_OPTIONS}
                  onChange={(v) => updateInput('source', v as IndicatorSource)}
                />
              )}

              {indicator.kind === 'supertrend' && (
                <>
                  <NumberRow
                    label="ATR Period"
                    value={inputs.atrPeriod ?? 10}
                    min={1}
                    max={100}
                    step={1}
                    onChange={(v) => updateInput('atrPeriod', Math.round(v))}
                  />
                  <NumberRow
                    label="Factor / Multiplier"
                    value={inputs.multiplier ?? 3}
                    min={0.5}
                    max={10}
                    step={0.5}
                    onChange={(v) => updateInput('multiplier', v)}
                  />
                </>
              )}
            </div>
          )}

          {/* TAB 2: STYLE */}
          {tab === 'style' && (
            <div className="space-y-4">
              <CheckboxRow
                label="Show plot on chart"
                checked={style.showPlot}
                onChange={(c) => updateStyle('showPlot', c)}
              />

              <div className="space-y-2">
                <label className="text-[12.5px] font-medium text-[#4B5563]">
                  {hasSecondaryColor ? 'Primary / Bullish Color' : 'Plot Color'}
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => updateStyle('primaryColor', hex)}
                      aria-label={`Select color ${hex}`}
                      className={`h-7 w-7 rounded-full border transition-transform cursor-pointer ${
                        style.primaryColor.toLowerCase() === hex.toLowerCase()
                          ? 'scale-110 ring-2 ring-[#131722] ring-offset-1 border-white'
                          : 'border-black/15'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                  <input
                    type="color"
                    value={style.primaryColor}
                    onChange={(e) => updateStyle('primaryColor', e.target.value)}
                    aria-label="Custom primary color"
                    className="h-7 w-9 cursor-pointer rounded border border-[#E0E3EB] bg-white p-0.5"
                  />
                </div>
              </div>

              {hasSecondaryColor && (
                <div className="space-y-2">
                  <label className="text-[12.5px] font-medium text-[#4B5563]">
                    Secondary / Bearish Color
                  </label>
                  <div className="flex items-center gap-2 flex-wrap">
                    {COLOR_SWATCHES.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => updateStyle('secondaryColor', hex)}
                        aria-label={`Select secondary color ${hex}`}
                        className={`h-7 w-7 rounded-full border transition-transform cursor-pointer ${
                          style.secondaryColor.toLowerCase() === hex.toLowerCase()
                            ? 'scale-110 ring-2 ring-[#131722] ring-offset-1 border-white'
                            : 'border-black/15'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                    <input
                      type="color"
                      value={style.secondaryColor}
                      onChange={(e) => updateStyle('secondaryColor', e.target.value)}
                      aria-label="Custom secondary color"
                      className="h-7 w-9 cursor-pointer rounded border border-[#E0E3EB] bg-white p-0.5"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="font-medium text-[#4B5563]">Line Thickness</span>
                  <span className="tabular-nums text-[#131722] font-semibold">
                    {style.lineWidth.toFixed(1)} px
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[1, 1.5, 2, 3].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => updateStyle('lineWidth', w)}
                      className={`flex h-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                        style.lineWidth === w
                          ? 'border-[#131722] bg-[#131722]/5'
                          : 'border-[#E0E3EB] hover:bg-[#F8F9FD]'
                      }`}
                    >
                      <span
                        className="w-8 rounded-full bg-[#131722]"
                        style={{ height: `${w}px` }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <SelectRow
                  label="Line Style"
                  value={style.lineStyle}
                  options={[
                    { value: 'solid', label: 'Solid' },
                    { value: 'dashed', label: 'Dashed' },
                    { value: 'dotted', label: 'Dotted' },
                  ]}
                  onChange={(v) => updateStyle('lineStyle', v as IndicatorLineStyle)}
                />
                <SelectRow
                  label="Plot Type"
                  value={style.plotType}
                  options={[
                    { value: 'line', label: 'Line' },
                    { value: 'step', label: 'Step Line' },
                    { value: 'area', label: 'Area / Ribbon' },
                    { value: 'bands', label: 'Bands' },
                  ]}
                  onChange={(v) => updateStyle('plotType', v as IndicatorPlotType)}
                />
              </div>

              {hasFill && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-medium text-[#4B5563]">Fill Opacity</span>
                    <span className="tabular-nums text-[#131722] font-semibold">
                      {style.fillOpacity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={60}
                    step={2}
                    value={style.fillOpacity}
                    onChange={(e) => updateStyle('fillOpacity', Number(e.target.value))}
                    className="w-full accent-[#1848CC]"
                  />
                </div>
              )}

              <CheckboxRow
                label="Labels on price scale"
                checked={style.showPriceLabel}
                onChange={(c) => updateStyle('showPriceLabel', c)}
              />
            </div>
          )}

          {/* TAB 3: VISIBILITY */}
          {tab === 'visibility' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[12.5px] text-[#787B86]">
                  Show indicator on selected timeframes
                </span>
                <div className="flex items-center gap-2 text-[12px]">
                  <button
                    type="button"
                    onClick={() => setTfVis({ ...ALL_TF_VISIBLE })}
                    className="font-medium text-[#1848CC] hover:underline cursor-pointer"
                  >
                    All
                  </button>
                  <span className="text-[#D1D4DC]">·</span>
                  <button
                    type="button"
                    onClick={() =>
                      setTfVis({
                        '1m': false,
                        '5m': false,
                        '15m': false,
                        '30m': false,
                        '1h': false,
                        '4h': false,
                        '1D': false,
                      })
                    }
                    className="font-medium text-[#787B86] hover:underline cursor-pointer"
                  >
                    None
                  </button>
                </div>
              </div>

              <div className="divide-y divide-[#F0F3FA] rounded-xl border border-[#ECEEF2] px-3">
                {TIMEFRAMES.map((tf) => (
                  <label
                    key={tf}
                    className="flex h-11 items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 text-[13.5px] text-[#131722]">
                      <span className="w-9 font-semibold tabular-nums">{tf}</span>
                      <span className="text-[#787B86] text-[12.5px]">{TF_LABELS[tf]}</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={tfVis[tf]}
                      onChange={(e) =>
                        setTfVis((prev) => ({ ...prev, [tf]: e.target.checked }))
                      }
                      className="h-4.5 w-4.5 rounded border-[#D1D4DC] accent-[#131722]"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#ECEEF2] bg-white px-4 py-3">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="rounded-lg px-3 py-2 text-[13px] font-medium text-[#787B86] hover:bg-[#F3F4F6] hover:text-[#131722] transition-colors cursor-pointer"
          >
            Defaults
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E0E3EB] bg-white px-4 py-2 text-[13px] font-medium text-[#131722] hover:bg-[#F3F4F6] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="rounded-lg bg-[#131722] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#262B38] transition-colors cursor-pointer"
            >
              OK
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const NumberRow: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
}> = ({ label, value, min, max, step, onChange }) => (
  <div className="flex items-center justify-between gap-4">
    <label className="text-[13.5px] text-[#131722]">{label}</label>
    <input
      type="number"
      value={value}
      min={min}
      max={max}
      step={step}
      onChange={(e) => {
        const parsed = parseFloat(e.target.value);
        if (Number.isFinite(parsed)) {
          onChange(Math.max(min, Math.min(max, parsed)));
        }
      }}
      className="h-9 w-[96px] rounded-lg border border-[#D4D7DF] bg-[#F8F9FD] px-2.5 text-right text-[13.5px] font-medium text-[#131722] tabular-nums outline-none focus:border-[#1848CC] focus:bg-white"
    />
  </div>
);

const TextRow: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
}> = ({ label, value, onChange }) => (
  <div className="flex items-center justify-between gap-3">
    <label className="text-[13.5px] text-[#131722]">{label}</label>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 w-[124px] rounded-lg border border-[#D4D7DF] bg-[#F8F9FD] px-2.5 text-right text-[13px] font-medium text-[#131722] tabular-nums outline-none focus:border-[#1848CC] focus:bg-white"
    />
  </div>
);

const SelectRow: React.FC<{
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (val: string) => void;
}> = ({ label, value, options, onChange }) => (
  <div className="flex items-center justify-between gap-3">
    <label className="text-[13px] text-[#4B5563] font-medium">{label}</label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 min-w-[110px] rounded-lg border border-[#D4D7DF] bg-[#F8F9FD] px-2.5 text-[13px] font-medium text-[#131722] outline-none focus:border-[#1848CC] focus:bg-white cursor-pointer"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </div>
);

const CheckboxRow: React.FC<{
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}> = ({ label, checked, onChange }) => (
  <label className="flex items-center justify-between py-1 cursor-pointer">
    <span className="text-[13.5px] text-[#131722]">{label}</span>
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="h-4.5 w-4.5 rounded border-[#D1D4DC] accent-[#131722]"
    />
  </label>
);
