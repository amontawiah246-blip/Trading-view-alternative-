import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bell, Check, ChevronRight, Lock, Plus, RotateCcw, SlidersHorizontal, Trash2, Unlock } from 'lucide-react';
import {
  ChartType,
  CompareOverlay,
  DrawingObject,
  IndicatorItem,
  IndicatorTemplate,
  PriceAlert,
  SymbolConfig,
  SymbolId,
  TimeframeId,
} from '../types/chart';
import { formatPrice, INITIAL_SYMBOLS, SYMBOL_WHEEL_ORDER } from '../data/marketData';
import { TOOL_PLACEMENT_SPEC } from '../data/drawingToolsCatalog';
import { SymbolBadge, TvEyeIcon, TvEyeOffIcon } from './TradingIcons';

interface AnalysisHubSheetProps {
  open: boolean;
  onClose: () => void;
  symbol: SymbolConfig;
  activeTimeframe: TimeframeId;
  indicators: IndicatorItem[];
  drawings: DrawingObject[];
  useGradientBg: boolean;
  chartType: ChartType;
  compareOverlays: CompareOverlay[];
  alerts: PriceAlert[];
  templates: IndicatorTemplate[];
  onChangeChartType: (type: ChartType) => void;
  onAddCompare: (symbolId: SymbolId, mode: 'percent' | 'price') => void;
  onToggleCompare: (symbolId: SymbolId) => void;
  onToggleCompareMode: (symbolId: SymbolId) => void;
  onRemoveCompare: (symbolId: SymbolId) => void;
  onAddAlert: (alert: Omit<PriceAlert, 'id' | 'createdAt' | 'triggered'>) => void;
  onToggleAlert: (id: string) => void;
  onResetAlert: (id: string) => void;
  onRemoveAlert: (id: string) => void;
  onSaveTemplate: (name: string) => void;
  onApplyTemplate: (template: IndicatorTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  onStartReplay: () => void;
  onToggleDrawingLock: (id: string) => void;
  onToggleDrawingVisible: (id: string) => void;
  onToggleGradient: () => void;
  onToggleIndicator: (id: string) => void;
  onRemoveIndicator: (id: string) => void;
  onRemoveDrawing: (id: string) => void;
  onClearDrawings: () => void;
  onResetChart: () => void;
  onOpenIndicators: () => void;
  onOpenCompare: () => void;
  onOpenChartSettings?: () => void;
  onActionToast: (message: string) => void;
}

type HubSubView = 'main' | 'settings' | 'objects' | 'details' | 'technicals' | 'chartType' | 'compare' | 'alerts' | 'templates';

// Crisp TradingView-style hairline icons matching Screenshots 194414 & 194427
const HubIcon = ({ children, className = 'h-[24px] w-[24px]' }: { children: React.ReactNode; className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.55"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

const LayoutSetupIcon = () => (
  <HubIcon>
    <rect x="4.5" y="5.5" width="15" height="13" rx="2" />
  </HubIcon>
);

const ManageUnnamedIcon = () => (
  <HubIcon>
    <path d="M12.5 18.5H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4.5" />
    <path d="M4 13.5l3.5-3.5 3.2 3.2 4-4.5" />
    <path d="M17.2 14l2.1 1.2v2.4l-2.1 1.2-2.1-1.2v-2.4L17.2 14Z" />
    <circle cx="17.2" cy="16.4" r="0.8" fill="currentColor" stroke="none" />
  </HubIcon>
);

const ChartSettingsIcon = () => (
  <HubIcon>
    <path d="M12 4l6.9 4v8L12 20l-6.9-4V8L12 4Z" />
    <circle cx="12" cy="12" r="2.7" />
  </HubIcon>
);

const NewChartIcon = () => (
  <HubIcon>
    <path d="M12.5 18.5H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4.5" />
    <path d="M4 13.5l3.5-3.5 3.2 3.2 4-4.5" />
    <path d="M17.5 13.5v6M14.5 16.5h6" />
  </HubIcon>
);

const SaveCloudIcon = () => (
  <HubIcon>
    <path d="M7.5 17.5H6a3.5 3.5 0 0 1-.6-6.95A5.5 5.5 0 0 1 16 9.2a4 4 0 0 1 2.2 7.55" />
    <path d="M12 19v-6.5" />
    <path d="M9.5 15l2.5-2.5 2.5 2.5" />
  </HubIcon>
);

const OpenFolderIcon = () => (
  <HubIcon>
    <path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h4l2 2H18.5A1.5 1.5 0 0 1 20 9.5v7.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17V7.5Z" />
    <path d="M4 10h16" />
  </HubIcon>
);

const TradeBrokerIcon = () => (
  <HubIcon className="h-[24px] w-[28px]">
    <path d="M3.5 15.2l5-5 3.1 3.1 4.1-4.1" />
    <path d="M5.2 16.9l3.3-3.3 3.1 3.1 5.8-5.8" />
    <path d="M13 6.2l4.2 4.2 3.6-3.6" />
    <path d="M11.6 7.6l5.6 5.6 5-5" />
  </HubIcon>
);

const HubIndicatorsIcon = () => (
  <HubIcon>
    <path d="M4.5 18.5v-4" />
    <path d="M9 18.5v-6.5" />
    <path d="M13.5 18.5v-5" />
    <path d="M18 18.5v-8.5" />
    <path d="M4.5 11.5l4.2-3.5 4.2 2.2 5.4-4.8" />
    <path d="M4.5 18.5h15" />
  </HubIcon>
);

const CompareIcon = () => (
  <HubIcon>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 8.2v7.6M8.2 12h7.6" />
  </HubIcon>
);

const AlertsIcon = () => (
  <HubIcon>
    <circle cx="12" cy="13" r="6.8" />
    <path d="M12 9.5V13l2.4 1.6" />
    <path d="M5.5 6.8L8.2 4.6" />
    <path d="M18.5 6.8l-2.7-2.2" />
    <path d="M7.5 18.6L6 20.4" />
    <path d="M16.5 18.6l1.5 1.8" />
  </HubIcon>
);

const BarReplayIcon = () => (
  <HubIcon>
    <path d="M11.8 6.8L5.6 12l6.2 5.2V6.8Z" />
    <path d="M18.4 6.8L12.2 12l6.2 5.2V6.8Z" />
  </HubIcon>
);

const IndicatorTemplatesIcon = () => (
  <HubIcon>
    <rect x="4.8" y="4.8" width="5.8" height="5.8" rx="1.2" />
    <rect x="13.4" y="4.8" width="5.8" height="5.8" rx="1.2" />
    <rect x="4.8" y="13.4" width="5.8" height="5.8" rx="1.2" />
    <rect x="13.4" y="13.4" width="5.8" height="5.8" rx="1.2" />
  </HubIcon>
);

const ChartTypeIcon = () => (
  <HubIcon>
    <line x1="8.5" y1="4.5" x2="8.5" y2="7.5" />
    <rect x="6.5" y="7.5" width="4" height="8" rx="0.6" />
    <line x1="8.5" y1="15.5" x2="8.5" y2="19.5" />
    <line x1="15.5" y1="6.5" x2="15.5" y2="10.2" />
    <rect x="13.5" y="10.2" width="4" height="5.2" rx="0.6" />
    <line x1="15.5" y1="15.4" x2="15.5" y2="19.2" />
  </HubIcon>
);

const ObjectTreeIcon = () => (
  <HubIcon>
    <path d="M12 5L4.5 9.2 12 13.4l7.5-4.2L12 5Z" />
    <path d="M4.5 13.2L12 17.4l7.5-4.2" />
    <path d="M4.5 16.2L12 20.4l7.5-4.2" />
  </HubIcon>
);

const SymbolDetailsIcon = () => (
  <HubIcon>
    <circle cx="12" cy="12" r="8" />
    <line x1="12" y1="11.2" x2="12" y2="16" />
    <circle cx="12" cy="8.1" r="0.85" fill="currentColor" stroke="none" />
  </HubIcon>
);

const FinancialsIcon = () => (
  <HubIcon>
    <rect x="4.8" y="12.5" width="3.2" height="6.5" rx="0.5" />
    <rect x="10.4" y="6" width="3.2" height="13" rx="0.5" />
    <rect x="16" y="9.8" width="3.2" height="9.2" rx="0.5" />
  </HubIcon>
);

const ForecastIcon = () => (
  <HubIcon>
    <line x1="12" y1="4.5" x2="12" y2="19.5" strokeDasharray="2 2.2" />
    <path d="M4.5 16l4-4 3 2.8 5.5-5.8" />
    <path d="M13.5 9H17v3.5" />
  </HubIcon>
);

const TechnicalsIcon = () => (
  <HubIcon>
    <path d="M5 16.5a7.5 7.5 0 1 1 14 0" />
    <path d="M12 9v1.5" />
    <path d="M7.5 11.5l1.1 1" />
    <path d="M16.5 11.5l-1.1 1" />
    <path d="M12 15.5l4-3.8" />
    <circle cx="12" cy="15.8" r="1.1" fill="currentColor" stroke="none" />
  </HubIcon>
);

const PublishIdeaIcon = () => (
  <HubIcon>
    <path d="M9.5 16v-1.2a6 6 0 1 1 5 0V16h-5Z" />
    <path d="M9.8 18.6h4.4" />
    <path d="M10.8 20.6h2.4" />
    <path d="M12 8.2v4.6M9.7 10.5h4.6" />
  </HubIcon>
);

const PineEditorIcon = () => (
  <HubIcon>
    <path d="M12 5.2L4.2 18.2h15.6L12 5.2Z" />
    <path d="M7.5 18.2l5-5.2 2.6 2.8 2.2-2.2" />
  </HubIcon>
);

const HelpCenterIcon = () => (
  <HubIcon className="h-[20px] w-[20px]">
    <circle cx="12" cy="12" r="8.2" />
    <path d="M9.7 9.6a2.3 2.3 0 1 1 3.7 1.85c-.8.58-1.4 1.05-1.4 2.05" />
    <circle cx="12" cy="16.4" r="0.85" fill="currentColor" stroke="none" />
  </HubIcon>
);

export const AnalysisHubSheet: React.FC<AnalysisHubSheetProps> = ({
  open,
  onClose,
  symbol,
  activeTimeframe,
  indicators,
  drawings,
  useGradientBg,
  chartType,
  compareOverlays,
  alerts,
  templates,
  onChangeChartType,
  onAddCompare,
  onToggleCompare,
  onToggleCompareMode,
  onRemoveCompare,
  onAddAlert,
  onToggleAlert,
  onResetAlert,
  onRemoveAlert,
  onSaveTemplate,
  onApplyTemplate,
  onDeleteTemplate,
  onStartReplay,
  onToggleDrawingLock,
  onToggleDrawingVisible,
  onToggleGradient,
  onToggleIndicator,
  onRemoveIndicator,
  onRemoveDrawing,
  onClearDrawings,
  onResetChart,
  onOpenIndicators,
  onOpenChartSettings,
  onActionToast,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [subView, setSubView] = useState<HubSubView>('main');
  const [isScrolled, setIsScrolled] = useState(false);
  const [alertPrice, setAlertPrice] = useState('');
  const [alertCondition, setAlertCondition] = useState<'crossing' | 'above' | 'below'>('crossing');
  const [alertNote, setAlertNote] = useState('');
  const [compareMode, setCompareMode] = useState<'percent' | 'price'>('percent');
  const [templateName, setTemplateName] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const dragStartYRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      setExpanded(false);
      setSubView('main');
      setIsScrolled(false);
    } else {
      setAlertPrice(String(Number(symbol.price.toFixed(Math.max(0, symbol.decimals)))));
    }
  }, [open, symbol.price, symbol.decimals]);

  if (!open) return null;

  const isPositive = symbol.change >= 0;

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartYRef.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleHeaderPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const dy = e.clientY - dragStartYRef.current;
    dragStartYRef.current = null;
    if (dy < -40) {
      setExpanded(true);
    } else if (dy > 55) {
      if (expanded) setExpanded(false);
      else onClose();
    } else if (Math.abs(dy) < 6) {
      setExpanded((v) => !v);
    }
  };

  const fireAndClose = (msg: string) => {
    onActionToast(msg);
    onClose();
  };

  const subTitle: Record<HubSubView, string> = {
    main: 'Analysis hub',
    settings: 'Chart settings',
    objects: 'Object Tree',
    details: 'Symbol details',
    technicals: 'Technicals',
    chartType: 'Chart type',
    compare: 'Compare symbol',
    alerts: 'Alerts',
    templates: 'Indicator templates',
  };

  const openSub = (view: HubSubView) => {
    setSubView(view);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end bg-black/25 animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Analysis hub"
        onClick={(e) => e.stopPropagation()}
        className={`relative flex w-full flex-col rounded-t-[20px] bg-white shadow-[0_-8px_28px_rgba(19,23,34,0.14)] overflow-hidden animate-sheet-up transition-[height,max-height] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          expanded ? 'h-[94dvh] max-h-[94dvh]' : 'h-[72dvh] max-h-[720px]'
        }`}
      >
        {/* Drag handle & Title header */}
        <div
          onPointerDown={handleHeaderPointerDown}
          onPointerUp={handleHeaderPointerUp}
          className={`shrink-0 bg-white touch-none cursor-grab active:cursor-grabbing ${
            isScrolled || subView !== 'main' ? 'border-b border-[#ECEEF2]' : ''
          }`}
        >
          <div className="flex justify-center pt-[10px] pb-[10px]">
            <span className="h-[3.5px] w-[36px] rounded-full bg-[#B6BAC2]" />
          </div>
          <div className="flex items-center gap-2 px-[16px] pb-[14px]">
            {subView !== 'main' && (
              <button
                type="button"
                aria-label="Back to Analysis hub"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setSubView('main')}
                className="flex h-[28px] w-[28px] -ml-1 items-center justify-center rounded-full text-[#131722] hover:bg-[#F2F3F5] cursor-pointer"
              >
                <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={2} />
              </button>
            )}
            <h2 className="text-[19px] font-semibold leading-tight tracking-[-0.015em] text-[#131722]">
              {subTitle[subView]}
            </h2>
          </div>
        </div>

        {/* Scrollable Content */}
        <div
          ref={scrollRef}
          onScroll={(e) => {
            const top = e.currentTarget.scrollTop;
            setIsScrolled(top > 6);
            if (top > 40 && !expanded) {
              setExpanded(true);
            }
          }}
          className="flex-1 overflow-y-auto px-[16px]"
        >
          {subView === 'main' && (
            <div className="pb-[18px]">
              {/* Top 3x2 Outlined Grid (exact match to Screenshot 194414) */}
              <div className="grid grid-cols-3 gap-[10px] pt-[2px] pb-[18px]">
                <button
                  type="button"
                  onClick={() => fireAndClose('Single chart layout active')}
                  className="flex h-[68px] flex-col items-center justify-center gap-[6px] rounded-[12px] border border-[#E8EAEE] bg-white px-2 text-center text-[#131722] hover:bg-[#F7F8FA] active:bg-[#EFEFF2] transition-colors cursor-pointer"
                >
                  <LayoutSetupIcon />
                  <span className="truncate max-w-full text-[11.5px] font-normal leading-tight">
                    Layout setup
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => fireAndClose('Managing Unnamed layout')}
                  className="flex h-[68px] flex-col items-center justify-center gap-[6px] rounded-[12px] border border-[#E8EAEE] bg-white px-2 text-center text-[#131722] hover:bg-[#F7F8FA] active:bg-[#EFEFF2] transition-colors cursor-pointer"
                >
                  <ManageUnnamedIcon />
                  <span className="truncate max-w-full text-[11.5px] font-normal leading-tight">
                    Manage Unnamed
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (onOpenChartSettings) {
                      onClose();
                      onOpenChartSettings();
                    } else {
                      setSubView('settings');
                      if (scrollRef.current) scrollRef.current.scrollTop = 0;
                    }
                  }}
                  className="flex h-[68px] flex-col items-center justify-center gap-[6px] rounded-[12px] border border-[#E8EAEE] bg-white px-2 text-center text-[#131722] hover:bg-[#F7F8FA] active:bg-[#EFEFF2] transition-colors cursor-pointer"
                >
                  <ChartSettingsIcon />
                  <span className="truncate max-w-full text-[11.5px] font-normal leading-tight">
                    Chart settings
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onResetChart();
                    fireAndClose('Created new chart view');
                  }}
                  className="flex h-[68px] flex-col items-center justify-center gap-[6px] rounded-[12px] border border-[#E8EAEE] bg-white px-2 text-center text-[#131722] hover:bg-[#F7F8FA] active:bg-[#EFEFF2] transition-colors cursor-pointer"
                >
                  <NewChartIcon />
                  <span className="truncate max-w-full text-[11.5px] font-normal leading-tight">
                    New
                  </span>
                </button>

                <button
                  type="button"
                  disabled
                  className="flex h-[68px] flex-col items-center justify-center gap-[6px] rounded-[12px] border border-[#EEF0F4] bg-white px-2 text-center text-[#B2B6BE] cursor-not-allowed"
                >
                  <SaveCloudIcon />
                  <span className="truncate max-w-full text-[11.5px] font-normal leading-tight">
                    Save
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => fireAndClose('No saved layouts yet')}
                  className="flex h-[68px] flex-col items-center justify-center gap-[6px] rounded-[12px] border border-[#E8EAEE] bg-white px-2 text-center text-[#131722] hover:bg-[#F7F8FA] active:bg-[#EFEFF2] transition-colors cursor-pointer"
                >
                  <OpenFolderIcon />
                  <span className="truncate max-w-full text-[11.5px] font-normal leading-tight">
                    Open
                  </span>
                </button>
              </div>

              {/* Hairline section divider */}
              <div className="-mx-[16px] h-px bg-[#ECEEF2] mb-[20px]" />

              {/* Full-width Trade with your broker gradient-border button */}
              <button
                type="button"
                onClick={() => fireAndClose('Select a connected broker to trade')}
                style={{
                  background:
                    'linear-gradient(90deg, #2962FF 0%, #9333EA 26%, #EC4899 50%, #9333EA 74%, #2962FF 100%)',
                }}
                className="mb-[18px] block w-full rounded-[12px] p-[1.15px] transition-transform active:scale-[0.99] cursor-pointer"
              >
                <span className="flex h-[74px] w-full flex-col items-center justify-center gap-[7px] rounded-[11px] bg-[#F3F4F6] text-[#131722] hover:bg-[#ECEEF2] transition-colors">
                  <TradeBrokerIcon />
                  <span className="text-[12px] font-normal leading-tight">
                    Trade with your broker
                  </span>
                </span>
              </button>

              {/* TOOLS Section */}
              <div className="mb-[10px] pl-[10px] text-[12px] font-medium uppercase tracking-[0.03em] text-[#5D626E]">
                TOOLS
              </div>

              {/* 2x2 grid */}
              <div className="grid grid-cols-2 gap-[10px] mb-[10px]">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenIndicators();
                  }}
                  className="flex h-[78px] flex-col items-center justify-center gap-[7px] rounded-[12px] bg-[#F3F4F6] px-2 text-center text-[#131722] hover:bg-[#EAECEF] active:bg-[#E1E4EA] transition-colors cursor-pointer"
                >
                  <HubIndicatorsIcon />
                  <span className="text-[12px] font-normal leading-tight">Indicators</span>
                </button>

                <button
                  type="button"
                  onClick={() => openSub('compare')}
                  className="flex h-[78px] flex-col items-center justify-center gap-[7px] rounded-[12px] bg-[#F3F4F6] px-2 text-center text-[#131722] hover:bg-[#EAECEF] active:bg-[#E1E4EA] transition-colors cursor-pointer"
                >
                  <CompareIcon />
                  <span className="text-[12px] font-normal leading-tight">Compare</span>
                </button>

                <button
                  type="button"
                  onClick={() => openSub('alerts')}
                  className="flex h-[78px] flex-col items-center justify-center gap-[7px] rounded-[12px] bg-[#F3F4F6] px-2 text-center text-[#131722] hover:bg-[#EAECEF] active:bg-[#E1E4EA] transition-colors cursor-pointer"
                >
                  <AlertsIcon />
                  <span className="text-[12px] font-normal leading-tight">Alerts</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartReplay();
                  }}
                  className="flex h-[78px] flex-col items-center justify-center gap-[7px] rounded-[12px] bg-[#F3F4F6] px-2 text-center text-[#131722] hover:bg-[#EAECEF] active:bg-[#E1E4EA] transition-colors cursor-pointer"
                >
                  <BarReplayIcon />
                  <span className="text-[12px] font-normal leading-tight">Bar Replay</span>
                </button>
              </div>

              {/* 3-column row */}
              <div className="grid grid-cols-3 gap-[10px] mb-[18px]">
                <button
                  type="button"
                  onClick={() => openSub('templates')}
                  className="flex h-[78px] flex-col items-center justify-center gap-[7px] rounded-[12px] bg-[#F3F4F6] px-1.5 text-center text-[#131722] hover:bg-[#EAECEF] active:bg-[#E1E4EA] transition-colors cursor-pointer"
                >
                  <IndicatorTemplatesIcon />
                  <span className="text-[11.5px] font-normal leading-tight">
                    Indicator templates
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => openSub('chartType')}
                  className="flex h-[78px] flex-col items-center justify-center gap-[7px] rounded-[12px] bg-[#F3F4F6] px-1.5 text-center text-[#131722] hover:bg-[#EAECEF] active:bg-[#E1E4EA] transition-colors cursor-pointer"
                >
                  <ChartTypeIcon />
                  <span className="text-[11.5px] font-normal leading-tight">Chart type</span>
                </button>

                <button
                  type="button"
                  onClick={() => openSub('objects')}
                  className="flex h-[78px] flex-col items-center justify-center gap-[7px] rounded-[12px] bg-[#F3F4F6] px-1.5 text-center text-[#131722] hover:bg-[#EAECEF] active:bg-[#E1E4EA] transition-colors cursor-pointer"
                >
                  <ObjectTreeIcon />
                  <span className="text-[11.5px] font-normal leading-tight">Object Tree</span>
                </button>
              </div>

              {/* INFO Section (Screenshot 194427) */}
              <div className="mb-[10px] pl-[10px] text-[12px] font-medium uppercase tracking-[0.03em] text-[#5D626E]">
                INFO
              </div>

              <div className="grid grid-cols-2 gap-[10px] mb-[18px]">
                <button
                  type="button"
                  onClick={() => {
                    setSubView('details');
                    if (scrollRef.current) scrollRef.current.scrollTop = 0;
                  }}
                  className="flex h-[78px] flex-col items-center justify-center gap-[7px] rounded-[12px] bg-[#F3F4F6] px-2 text-center text-[#131722] hover:bg-[#EAECEF] active:bg-[#E1E4EA] transition-colors cursor-pointer"
                >
                  <SymbolDetailsIcon />
                  <span className="text-[12px] font-normal leading-tight">Symbol details</span>
                </button>

                <button
                  type="button"
                  disabled
                  className="flex h-[78px] flex-col items-center justify-center gap-[7px] rounded-[12px] bg-[#F9FAFB] px-2 text-center text-[#B2B6BE] cursor-not-allowed"
                >
                  <FinancialsIcon />
                  <span className="text-[12px] font-normal leading-tight">Financials</span>
                </button>

                <button
                  type="button"
                  disabled
                  className="flex h-[78px] flex-col items-center justify-center gap-[7px] rounded-[12px] bg-[#F9FAFB] px-2 text-center text-[#B2B6BE] cursor-not-allowed"
                >
                  <ForecastIcon />
                  <span className="text-[12px] font-normal leading-tight">Forecast</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSubView('technicals');
                    if (scrollRef.current) scrollRef.current.scrollTop = 0;
                  }}
                  className="flex h-[78px] flex-col items-center justify-center gap-[7px] rounded-[12px] bg-[#F3F4F6] px-2 text-center text-[#131722] hover:bg-[#EAECEF] active:bg-[#E1E4EA] transition-colors cursor-pointer"
                >
                  <TechnicalsIcon />
                  <span className="text-[12px] font-normal leading-tight">Technicals</span>
                </button>
              </div>

              {/* MORE Section (Screenshot 194427) */}
              <div className="mb-[10px] pl-[10px] text-[12px] font-medium uppercase tracking-[0.03em] text-[#5D626E]">
                MORE
              </div>

              <div className="grid grid-cols-2 gap-[10px] mb-[6px]">
                <button
                  type="button"
                  onClick={() => fireAndClose(`Draft idea opened for ${symbol.id}`)}
                  className="flex h-[78px] flex-col items-center justify-center gap-[7px] rounded-[12px] bg-[#F3F4F6] px-2 text-center text-[#131722] hover:bg-[#EAECEF] active:bg-[#E1E4EA] transition-colors cursor-pointer"
                >
                  <PublishIdeaIcon />
                  <span className="text-[12px] font-normal leading-tight">Publish idea</span>
                </button>

                <button
                  type="button"
                  onClick={() => fireAndClose('Pine Editor is available on desktop')}
                  className="flex h-[78px] flex-col items-center justify-center gap-[7px] rounded-[12px] bg-[#F3F4F6] px-2 text-center text-[#131722] hover:bg-[#EAECEF] active:bg-[#E1E4EA] transition-colors cursor-pointer"
                >
                  <PineEditorIcon />
                  <span className="text-[12px] font-normal leading-tight">Pine Editor</span>
                </button>
              </div>
            </div>
          )}

          {/* Chart Settings Sub-View (preserves all previous ChartOptionsSheet capabilities) */}
          {subView === 'settings' && (
            <div className="py-3 space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  onToggleGradient();
                }}
                className="flex w-full items-center justify-between rounded-[12px] bg-[#F3F4F6] px-4 py-3.5 text-left text-[14px] text-[#131722] hover:bg-[#EAECEF] cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  <SlidersHorizontal className="h-4 w-4 text-[#5D626E]" />
                  Canvas background gradient
                </span>
                <span className="text-[12.5px] font-medium text-[#1848CC]">
                  {useGradientBg ? 'Gradient' : 'Solid'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onResetChart();
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-[12px] bg-[#F3F4F6] px-4 py-3.5 text-left text-[14px] text-[#131722] hover:bg-[#EAECEF] cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  <RotateCcw className="h-4 w-4 text-[#5D626E]" />
                  Reset chart view &amp; scale
                </span>
                <ChevronRight className="h-4 w-4 text-[#787B86]" />
              </button>

              <button
                type="button"
                disabled={drawings.length === 0}
                onClick={() => {
                  onClearDrawings();
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-[12px] bg-[#F3F4F6] px-4 py-3.5 text-left text-[14px] text-[#991F29] hover:bg-[#F4DEDF]/50 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <span className="flex items-center gap-3">
                  <Trash2 className="h-4 w-4" />
                  Remove all drawings
                </span>
                <span className="text-[12.5px] tabular-nums">{drawings.length}</span>
              </button>
            </div>
          )}

          {/* Object Tree Sub-View */}
          {subView === 'objects' && (
            <div className="py-3 space-y-4">
              <div>
                <div className="mb-2 text-[11.5px] font-medium uppercase tracking-[0.03em] text-[#5D626E]">
                  Indicators ({indicators.length})
                </div>
                {indicators.length === 0 ? (
                  <p className="rounded-[10px] bg-[#F3F4F6] px-3 py-3 text-[13px] text-[#787B86]">
                    No active indicators on chart.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {indicators.map((ind) => (
                      <div
                        key={ind.id}
                        className="flex items-center justify-between gap-2 rounded-[10px] bg-[#F3F4F6] px-3 py-2.5"
                      >
                        <span
                          className={`truncate text-[13px] ${
                            ind.visible ? 'text-[#131722] font-medium' : 'text-[#9DA1AB]'
                          }`}
                        >
                          {ind.fullName}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onToggleIndicator(ind.id)}
                            aria-label={ind.visible ? 'Hide indicator' : 'Show indicator'}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#131722] hover:bg-black/5 cursor-pointer"
                          >
                            {ind.visible ? (
                              <TvEyeIcon className="h-4 w-4" />
                            ) : (
                              <TvEyeOffIcon className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveIndicator(ind.id)}
                            aria-label="Remove indicator"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#991F29] hover:bg-[#F4DEDF]/60 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="mb-2 text-[11.5px] font-medium uppercase tracking-[0.03em] text-[#5D626E]">
                  Drawings ({drawings.length})
                </div>
                {drawings.length === 0 ? (
                  <p className="rounded-[10px] bg-[#F3F4F6] px-3 py-3 text-[13px] text-[#787B86]">
                    No drawings on chart.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {drawings.map((d) => {
                      const label = TOOL_PLACEMENT_SPEC[d.tool]?.label ?? d.tool;
                      const hidden = d.visible === false;
                      return (
                        <div
                          key={d.id}
                          className="flex items-center justify-between gap-2 rounded-[10px] bg-[#F3F4F6] px-3 py-2.5"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/10"
                              style={{ backgroundColor: d.color }}
                            />
                            <span
                              className={`truncate text-[13px] ${
                                hidden ? 'text-[#9DA1AB]' : 'font-medium text-[#131722]'
                              }`}
                            >
                              {label} · {d.symbol}
                            </span>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onToggleDrawingLock(d.id)}
                              aria-label={d.locked ? 'Unlock drawing' : 'Lock drawing'}
                              className={`flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer ${
                                d.locked
                                  ? 'text-[#1848CC] bg-[#EEF2FF]'
                                  : 'text-[#5D626E] hover:bg-black/5'
                              }`}
                            >
                              {d.locked ? (
                                <Lock className="h-3.5 w-3.5" />
                              ) : (
                                <Unlock className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onToggleDrawingVisible(d.id)}
                              aria-label={hidden ? 'Show drawing' : 'Hide drawing'}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#131722] hover:bg-black/5 cursor-pointer"
                            >
                              {hidden ? (
                                <TvEyeOffIcon className="h-4 w-4" />
                              ) : (
                                <TvEyeIcon className="h-4 w-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveDrawing(d.id)}
                              aria-label="Remove drawing"
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#991F29] hover:bg-[#F4DEDF]/60 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Symbol Details Sub-View */}
          {subView === 'details' && (
            <div className="py-3 space-y-3">
              <div className="flex items-center gap-3 rounded-[12px] bg-[#F3F4F6] p-3.5">
                <SymbolBadge type={symbol.badgeType} size={34} />
                <div className="min-w-0">
                  <div className="text-[16px] font-semibold text-[#131722]">{symbol.id}</div>
                  <div className="truncate text-[12.5px] text-[#5D626E]">{symbol.name}</div>
                </div>
              </div>
              <div className="divide-y divide-[#ECEEF2] rounded-[12px] border border-[#E8EAEE] px-4">
                <div className="flex items-center justify-between py-3 text-[13.5px]">
                  <span className="text-[#5D626E]">Exchange</span>
                  <span className="font-medium text-[#131722]">{symbol.exchange}</span>
                </div>
                <div className="flex items-center justify-between py-3 text-[13.5px]">
                  <span className="text-[#5D626E]">Last price</span>
                  <span className="font-medium tabular-nums text-[#131722]">
                    {formatPrice(symbol.price, symbol.decimals)} {symbol.currency}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 text-[13.5px]">
                  <span className="text-[#5D626E]">Change</span>
                  <span
                    className={`font-medium tabular-nums ${
                      isPositive ? 'text-[#1848CC]' : 'text-[#991F29]'
                    }`}
                  >
                    {isPositive ? '+' : ''}
                    {formatPrice(symbol.change, symbol.decimals)} ({isPositive ? '+' : ''}
                    {symbol.changePercent.toFixed(2)}%)
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 text-[13.5px]">
                  <span className="text-[#5D626E]">Interval</span>
                  <span className="font-medium text-[#131722]">{activeTimeframe}</span>
                </div>
              </div>
            </div>
          )}

          {/* Technicals Sub-View */}
          {subView === 'technicals' && (
            <div className="py-4 text-center space-y-3">
              <div className="text-[13px] text-[#5D626E]">
                {symbol.id} · {activeTimeframe} Summary
              </div>
              <div
                className={`text-[22px] font-semibold ${
                  isPositive ? 'text-[#1848CC]' : 'text-[#991F29]'
                }`}
              >
                {isPositive ? 'Buy' : 'Sell'}
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2">
                <div className="rounded-[10px] bg-[#F3F4F6] py-3">
                  <div className="text-[15px] font-semibold text-[#991F29] tabular-nums">
                    {isPositive ? 3 : 12}
                  </div>
                  <div className="text-[11.5px] text-[#5D626E]">Sell</div>
                </div>
                <div className="rounded-[10px] bg-[#F3F4F6] py-3">
                  <div className="text-[15px] font-semibold text-[#131722] tabular-nums">9</div>
                  <div className="text-[11.5px] text-[#5D626E]">Neutral</div>
                </div>
                <div className="rounded-[10px] bg-[#F3F4F6] py-3">
                  <div className="text-[15px] font-semibold text-[#1848CC] tabular-nums">
                    {isPositive ? 14 : 5}
                  </div>
                  <div className="text-[11.5px] text-[#5D626E]">Buy</div>
                </div>
              </div>
            </div>
          )}
          {/* Chart Type Sub-View */}
          {subView === 'chartType' && (
            <div className="py-3 space-y-1.5">
              {(
                [
                  { id: 'candles', label: 'Candles', desc: 'Solid OHLC bodies with wicks' },
                  { id: 'hollow', label: 'Hollow candles', desc: 'Hollow bullish bodies' },
                  { id: 'bars', label: 'Bars', desc: 'Classic OHLC bar ticks' },
                  { id: 'line', label: 'Line', desc: 'Connected close prices' },
                  { id: 'area', label: 'Area', desc: 'Line with soft blue fill' },
                  { id: 'heikin-ashi', label: 'Heikin Ashi', desc: 'Smoothed trend candles' },
                ] as Array<{ id: ChartType; label: string; desc: string }>
              ).map((item) => {
                const active = chartType === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChangeChartType(item.id);
                      onClose();
                    }}
                    className={`flex w-full items-center justify-between rounded-[12px] px-4 py-3 text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#EEF2FF] text-[#1848CC] border border-[#1848CC]/30'
                        : 'bg-[#F3F4F6] text-[#131722] hover:bg-[#EAECEF]'
                    }`}
                  >
                    <div>
                      <div className="text-[14px] font-medium">{item.label}</div>
                      <div className="text-[11.5px] text-[#5D626E]">{item.desc}</div>
                    </div>
                    {active && <Check className="h-4 w-4 shrink-0 text-[#1848CC]" strokeWidth={2.5} />}
                  </button>
                );
              })}
            </div>
          )}

          {/* Compare Overlay Sub-View */}
          {subView === 'compare' && (
            <div className="py-3 space-y-4">
              <div className="flex items-center gap-1.5 rounded-[10px] bg-[#F3F4F6] p-1">
                {(['percent', 'price'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCompareMode(m)}
                    className={`flex-1 rounded-[8px] py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                      compareMode === m ? 'bg-white text-[#131722] shadow-sm' : 'text-[#5D626E]'
                    }`}
                  >
                    {m === 'percent' ? 'Normalized %' : 'Scaled Price'}
                  </button>
                ))}
              </div>

              {compareOverlays.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11.5px] font-medium uppercase tracking-[0.03em] text-[#5D626E]">
                    Active Overlays
                  </div>
                  {compareOverlays.map((ov) => (
                    <div
                      key={ov.symbolId}
                      className="flex items-center justify-between gap-2 rounded-[10px] bg-[#F3F4F6] px-3 py-2.5"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: ov.color }}
                        />
                        <span className="text-[13.5px] font-medium text-[#131722]">{ov.symbolId}</span>
                        <button
                          type="button"
                          onClick={() => onToggleCompareMode(ov.symbolId)}
                          className="rounded bg-white px-1.5 py-0.5 text-[10.5px] font-medium text-[#5D626E] border border-[#DDE1E8] cursor-pointer"
                        >
                          {ov.mode === 'percent' ? '%' : 'Price'}
                        </button>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onToggleCompare(ov.symbolId)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#131722] hover:bg-black/5 cursor-pointer"
                        >
                          {ov.visible ? (
                            <TvEyeIcon className="h-4 w-4" />
                          ) : (
                            <TvEyeOffIcon className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveCompare(ov.symbolId)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#991F29] hover:bg-[#F4DEDF]/60 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-1.5">
                <div className="text-[11.5px] font-medium uppercase tracking-[0.03em] text-[#5D626E]">
                  Add Symbol to Compare
                </div>
                {SYMBOL_WHEEL_ORDER.filter((id) => id !== symbol.id).map((id) => {
                  const cfg = INITIAL_SYMBOLS[id];
                  const added = compareOverlays.some((o) => o.symbolId === id);
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={added}
                      onClick={() => onAddCompare(id, compareMode)}
                      className="flex w-full items-center justify-between rounded-[11px] bg-[#F7F8FA] border border-[#ECEEF2] px-3 py-2.5 text-left hover:bg-[#F0F2F5] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <SymbolBadge type={cfg.badgeType} size={24} />
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[#131722]">{cfg.id}</div>
                          <div className="truncate text-[11.5px] text-[#5D626E]">{cfg.name}</div>
                        </div>
                      </div>
                      <span className="text-[12px] font-medium text-[#1848CC]">
                        {added ? 'Added' : 'Add'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Alerts Sub-View */}
          {subView === 'alerts' && (
            <div className="py-3 space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const price = Number(alertPrice);
                  if (!Number.isFinite(price) || price <= 0) return;
                  onAddAlert({
                    symbol: symbol.id,
                    price,
                    condition: alertCondition,
                    note: alertNote.trim() || undefined,
                    active: true,
                  });
                  setAlertNote('');
                }}
                className="rounded-[12px] bg-[#F7F8FA] border border-[#ECEEF2] p-3 space-y-2.5"
              >
                <div className="text-[12px] font-semibold text-[#131722]">
                  New alert for {symbol.id}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <span className="text-[11px] text-[#5D626E]">Price</span>
                    <input
                      type="number"
                      step={symbol.decimals >= 2 ? '0.01' : '1'}
                      value={alertPrice}
                      onChange={(e) => setAlertPrice(e.target.value)}
                      className="h-9 w-full rounded-[8px] border border-[#DDE1E8] bg-white px-2.5 text-[13px] tabular-nums text-[#131722] outline-none focus:border-[#1848CC]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] text-[#5D626E]">Condition</span>
                    <select
                      value={alertCondition}
                      onChange={(e) => setAlertCondition(e.target.value as 'crossing' | 'above' | 'below')}
                      className="h-9 w-full rounded-[8px] border border-[#DDE1E8] bg-white px-2 text-[13px] text-[#131722] outline-none focus:border-[#1848CC]"
                    >
                      <option value="crossing">Crossing</option>
                      <option value="above">Above</option>
                      <option value="below">Below</option>
                    </select>
                  </label>
                </div>
                <input
                  type="text"
                  placeholder="Optional note (e.g. Breakout level)"
                  value={alertNote}
                  onChange={(e) => setAlertNote(e.target.value)}
                  className="h-9 w-full rounded-[8px] border border-[#DDE1E8] bg-white px-2.5 text-[13px] text-[#131722] outline-none focus:border-[#1848CC]"
                />
                <button
                  type="submit"
                  className="flex h-9 w-full items-center justify-center gap-1.5 rounded-[9px] bg-[#1848CC] text-[13px] font-medium text-white hover:bg-[#143DB0] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Create Alert
                </button>
              </form>

              <div className="space-y-1.5">
                <div className="text-[11.5px] font-medium uppercase tracking-[0.03em] text-[#5D626E]">
                  {symbol.id} Alerts ({alerts.filter((a) => a.symbol === symbol.id).length})
                </div>
                {alerts.filter((a) => a.symbol === symbol.id).length === 0 ? (
                  <p className="rounded-[10px] bg-[#F3F4F6] px-3 py-3 text-[13px] text-[#787B86]">
                    No alerts set for {symbol.id}.
                  </p>
                ) : (
                  alerts
                    .filter((a) => a.symbol === symbol.id)
                    .map((al) => (
                      <div
                        key={al.id}
                        className="flex items-center justify-between gap-2 rounded-[10px] bg-[#F3F4F6] px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-[13.5px] font-medium tabular-nums text-[#131722]">
                            <Bell
                              className={`h-3.5 w-3.5 shrink-0 ${
                                al.triggered
                                  ? 'text-[#9DA1AB]'
                                  : al.active
                                  ? 'text-[#D9303E]'
                                  : 'text-[#9DA1AB]'
                              }`}
                            />
                            <span>{formatPrice(al.price, symbol.decimals)}</span>
                            <span className="text-[11.5px] font-normal capitalize text-[#5D626E]">
                              {al.condition}
                            </span>
                          </div>
                          {al.note && (
                            <div className="truncate text-[11.5px] text-[#5D626E] pl-5">{al.note}</div>
                          )}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {al.triggered ? (
                            <button
                              type="button"
                              onClick={() => onResetAlert(al.id)}
                              className="rounded-md bg-white border border-[#DDE1E8] px-2 py-1 text-[11px] font-medium text-[#1848CC] cursor-pointer"
                            >
                              Rearm
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onToggleAlert(al.id)}
                              className={`rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer ${
                                al.active
                                  ? 'bg-[#EEF2FF] text-[#1848CC]'
                                  : 'bg-white text-[#787B86] border border-[#DDE1E8]'
                              }`}
                            >
                              {al.active ? 'Active' : 'Paused'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onRemoveAlert(al.id)}
                            aria-label="Delete alert"
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#991F29] hover:bg-[#F4DEDF]/60 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))
                )}
              </div>
            </div>
          )}

          {/* Indicator Templates Sub-View */}
          {subView === 'templates' && (
            <div className="py-3 space-y-4">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const clean = templateName.trim();
                  if (!clean) return;
                  onSaveTemplate(clean);
                  setTemplateName('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  placeholder="Template name (e.g. Scalp setup)"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  className="h-9 flex-1 rounded-[9px] border border-[#DDE1E8] bg-white px-3 text-[13px] text-[#131722] outline-none focus:border-[#1848CC]"
                />
                <button
                  type="submit"
                  disabled={!templateName.trim()}
                  className="h-9 rounded-[9px] bg-[#1848CC] px-3.5 text-[13px] font-medium text-white hover:bg-[#143DB0] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                >
                  Save
                </button>
              </form>

              <div className="space-y-1.5">
                <div className="text-[11.5px] font-medium uppercase tracking-[0.03em] text-[#5D626E]">
                  Saved Templates ({templates.length})
                </div>
                {templates.length === 0 ? (
                  <p className="rounded-[10px] bg-[#F3F4F6] px-3 py-3 text-[13px] text-[#787B86]">
                    Save your current {indicators.length} indicators to reuse them anytime.
                  </p>
                ) : (
                  templates.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="flex items-center justify-between gap-2 rounded-[10px] bg-[#F3F4F6] px-3 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onApplyTemplate(tpl);
                          onClose();
                        }}
                        className="flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div className="truncate text-[13.5px] font-medium text-[#131722]">
                          {tpl.name}
                        </div>
                        <div className="text-[11.5px] text-[#5D626E]">
                          {tpl.indicators.length} indicators · Tap to apply
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTemplate(tpl.id)}
                        aria-label="Delete template"
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#991F29] hover:bg-[#F4DEDF]/60 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Help Center Footer (shown when expanded/scrolled matching Screenshot 194427) */}
        {subView === 'main' && expanded && (
          <div className="shrink-0 border-t border-[#ECEEF2] bg-white pb-safe">
            <button
              type="button"
              onClick={() => fireAndClose('Help Center opened')}
              className="flex h-[56px] w-full items-center justify-center gap-[9px] text-[15px] font-medium text-[#131722] hover:bg-[#F7F8FA] active:bg-[#EFEFF2] transition-colors cursor-pointer"
            >
              <HelpCenterIcon />
              <span>Help Center</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
