import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MoreVertical, Search, Star, X } from 'lucide-react';
import {
  DrawingHideMode,
  DrawingMagnetMode,
  DrawingToolId,
} from '../types/chart';
import {
  DRAWING_CATALOG_ITEMS,
  DRAWING_CATEGORY_TABS,
  DrawingCatalogItem,
  DrawingCategoryId,
} from '../data/drawingToolsCatalog';
import {
  DrawingCatalogIcon,
  PencilStarIcon,
  ToolMenuIcon,
} from './DrawingCatalogIcons';

interface DrawingsSheetProps {
  open: boolean;
  onClose: () => void;
  activeTool: DrawingToolId;
  onSelectTool: (tool: DrawingToolId) => void;
  onSelectNonInteractiveTool: (label: string) => void;
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  showFavoritesBar: boolean;
  onToggleShowFavoritesBar: () => void;
  keepDrawing: boolean;
  onToggleKeepDrawing: () => void;
  hideMode: DrawingHideMode;
  onSetHideMode: (mode: DrawingHideMode) => void;
  drawingsLocked: boolean;
  onToggleLockDrawings: () => void;
  magnetMode: DrawingMagnetMode;
  onSetMagnetMode: (mode: DrawingMagnetMode) => void;
  drawingsCount: number;
  indicatorsCount: number;
  onRemoveDrawings: () => void;
  onRemoveIndicators: () => void;
  onRemoveAllObjects: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}

type ToolPopupKind = 'hide' | 'magnet' | 'remove' | null;

export const DrawingsSheet: React.FC<DrawingsSheetProps> = ({
  open,
  onClose,
  activeTool,
  onSelectTool,
  onSelectNonInteractiveTool,
  favoriteIds,
  onToggleFavorite,
  showFavoritesBar,
  onToggleShowFavoritesBar,
  keepDrawing,
  onToggleKeepDrawing,
  hideMode,
  onSetHideMode,
  drawingsLocked,
  onToggleLockDrawings,
  magnetMode,
  onSetMagnetMode,
  drawingsCount,
  indicatorsCount,
  onRemoveDrawings,
  onRemoveIndicators,
  onRemoveAllObjects,
  onZoomIn,
  onZoomOut,
}) => {
  const [activeCategory, setActiveCategory] = useState<DrawingCategoryId>('favorites');
  const [searchQuery, setSearchQuery] = useState('');
  const [openPopup, setOpenPopup] = useState<ToolPopupKind>(null);
  const [removeMode, setRemoveMode] = useState<'drawings' | 'indicators' | 'all'>('drawings');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      setOpenPopup(null);
    }
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    setOpenPopup(null);
  }, [activeCategory]);

  const query = searchQuery.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!query) return [];
    return DRAWING_CATALOG_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(query) ||
        item.categoryHeading.toLowerCase().includes(query)
    );
  }, [query]);

  const groupedFavorites = useMemo(() => {
    const groups: Array<{ heading: string; category: string; items: DrawingCatalogItem[] }> = [];
    const byCategory = new Map<string, { heading: string; category: string; items: DrawingCatalogItem[] }>();
    DRAWING_CATALOG_ITEMS.forEach((item) => {
      if (!favoriteIds.includes(item.id)) return;
      let group = byCategory.get(item.category);
      if (!group) {
        group = { heading: item.categoryHeading, category: item.category, items: [] };
        byCategory.set(item.category, group);
        groups.push(group);
      }
      group.items.push(item);
    });
    return groups;
  }, [favoriteIds]);

  const categoryItems = useMemo(() => {
    if (activeCategory === 'favorites' || activeCategory === 'tools') return [];
    return DRAWING_CATALOG_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  if (!open) return null;

  const handleCardPress = (item: DrawingCatalogItem) => {
    if (item.interactiveTool) {
      onSelectTool(item.interactiveTool);
      onClose();
    } else {
      onSelectNonInteractiveTool(item.label);
      onClose();
    }
  };

  const renderToolCard = (item: DrawingCatalogItem) => {
    const isFav = favoriteIds.includes(item.id);
    const isSelected = Boolean(item.interactiveTool && activeTool === item.interactiveTool);
    return (
      <div key={item.id} className="relative">
        <button
          type="button"
          onClick={() => handleCardPress(item)}
          className={`flex h-[84px] w-full flex-col items-center justify-center gap-[7px] rounded-[12px] px-2 pt-2 pb-1.5 text-center transition-colors cursor-pointer ${
            isSelected
              ? 'bg-[#E6EEFF] text-[#1848CC] ring-1 ring-[#1848CC]/30'
              : 'bg-[#F3F4F6] text-[#131722] hover:bg-[#EAECEF] active:bg-[#E1E4EA]'
          }`}
        >
          <span className="flex h-[28px] w-[28px] items-center justify-center">
            <DrawingCatalogIcon id={item.id} />
          </span>
          <span className="line-clamp-2 text-[11px] font-normal leading-[1.22] tracking-[-0.01em]">
            {item.label}
          </span>
        </button>

        {/* Star favorite toggle at top-right */}
        <button
          type="button"
          aria-label={isFav ? `Remove ${item.label} from favorites` : `Add ${item.label} to favorites`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(item.id);
          }}
          className="absolute right-[5px] top-[5px] flex h-[22px] w-[22px] items-center justify-center rounded-full hover:bg-black/5 cursor-pointer"
        >
          <Star
            className={`h-[13.5px] w-[13.5px] transition-colors ${
              isFav
                ? 'fill-[#FFB800] text-[#FFB800]'
                : 'fill-transparent text-transparent hover:text-[#9CA3AF]'
            }`}
            strokeWidth={1.7}
          />
        </button>
      </div>
    );
  };

  const hideLabel =
    hideMode === 'indicators'
      ? 'Hide indicators'
      : hideMode === 'positions'
      ? 'Hide positions'
      : hideMode === 'all'
      ? 'Hide all'
      : 'Hide drawings';

  const magnetLabel =
    magnetMode === 'strong'
      ? 'Strong magnet'
      : magnetMode === 'weak'
      ? 'Weak magnet'
      : 'Magnet';

  const removeLabel =
    removeMode === 'indicators'
      ? 'Remove indicators'
      : removeMode === 'all'
      ? 'Remove all'
      : 'Remove drawings';

  const triggerPrimaryRemove = () => {
    if (removeMode === 'indicators') onRemoveIndicators();
    else if (removeMode === 'all') onRemoveAllObjects();
    else onRemoveDrawings();
    setOpenPopup(null);
    onClose();
  };

  const totalObjectsCount = drawingsCount + indicatorsCount;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end bg-black/25 animate-fade-in"
      onClick={() => {
        if (openPopup) {
          setOpenPopup(null);
          return;
        }
        onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Drawings"
        onClick={(e) => {
          e.stopPropagation();
          if (openPopup) setOpenPopup(null);
        }}
        className="relative flex h-[68vh] max-h-[600px] w-full flex-col rounded-t-[20px] bg-white shadow-[0_-8px_28px_rgba(19,23,34,0.14)] overflow-hidden animate-sheet-up"
      >
        {/* Top drag handle */}
        <div className="flex justify-center pt-[10px] pb-[6px] shrink-0">
          <span className="h-[3.5px] w-[34px] rounded-full bg-[#D0D3DA]" />
        </div>

        {/* Title */}
        <div className="px-[16px] pt-[2px] pb-[12px] shrink-0">
          <h2 className="text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#131722]">
            Drawings
          </h2>
        </div>

        {/* Search input */}
        <div className="px-[16px] pb-[12px] shrink-0">
          <div className="flex h-[38px] items-center gap-2 rounded-[10px] bg-[#F2F3F5] px-[12px]">
            <Search className="h-[16px] w-[16px] shrink-0 text-[#787B86]" strokeWidth={1.9} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search drawing tools"
              className="w-full bg-transparent text-[14px] text-[#131722] placeholder:text-[#787B86] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="flex h-[20px] w-[20px] items-center justify-center rounded-full text-[#787B86] hover:bg-black/5 cursor-pointer"
              >
                <X className="h-[14px] w-[14px]" />
              </button>
            )}
          </div>
        </div>

        {/* Scrollable Category Tab Bar */}
        {!query && (
          <div className="shrink-0 flex items-center gap-[4px] overflow-x-auto px-[16px] pb-[12px] no-scrollbar">
            {DRAWING_CATEGORY_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`shrink-0 whitespace-nowrap rounded-[8px] px-[12px] py-[6px] text-[13px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F0F1F4] font-medium text-[#131722]'
                      : 'bg-transparent font-normal text-[#787B86] hover:text-[#131722]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Scrollable body */}
        <div
          ref={scrollRef}
          className="relative flex-1 overflow-y-auto px-[16px] pb-[20px]"
        >
          {/* Live Search View */}
          {query ? (
            searchResults.length === 0 ? (
              <div className="flex h-[180px] flex-col items-center justify-center text-center text-[13px] text-[#787B86]">
                No drawing tools match &ldquo;{searchQuery.trim()}&rdquo;
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-[10px] pb-4">
                {searchResults.map(renderToolCard)}
              </div>
            )
          ) : activeCategory === 'favorites' ? (
            /* ===== FAVORITES TAB (Screenshot 185927) ===== */
            groupedFavorites.length === 0 ? (
              <div className="flex h-[180px] flex-col items-center justify-center px-6 text-center text-[13px] text-[#787B86]">
                Tap the star on any drawing tool to pin it to Favorites.
              </div>
            ) : (
              <div className="flex flex-col gap-[16px] pb-4">
                {groupedFavorites.map((group) => (
                  <div key={group.category}>
                    <div className="mb-[8px] text-[11px] font-medium uppercase tracking-[0.04em] text-[#787B86]">
                      {group.heading}
                    </div>
                    <div className="grid grid-cols-3 gap-[10px]">
                      {group.items.map(renderToolCard)}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : activeCategory === 'tools' ? (
            /* ===== TOOLS TAB (Screenshots 190005, 190037, 190109) ===== */
            <div className="relative grid grid-cols-3 gap-[10px] pb-6 pt-1">
              {/* Row 1: Measure, Eraser, Keep drawing */}
              <button
                type="button"
                onClick={() => {
                  onSelectTool('measure');
                  onClose();
                }}
                className={`flex h-[84px] flex-col items-center justify-center gap-[7px] rounded-[12px] px-2 text-center transition-colors cursor-pointer ${
                  activeTool === 'measure'
                    ? 'bg-[#E6EEFF] text-[#1848CC] ring-1 ring-[#1848CC]/30'
                    : 'bg-[#F3F4F6] text-[#131722] hover:bg-[#EAECEF]'
                }`}
              >
                <DrawingCatalogIcon id="measure" />
                <span className="text-[11px] leading-[1.22]">Measure</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectTool('eraser');
                  onClose();
                }}
                className={`flex h-[84px] flex-col items-center justify-center gap-[7px] rounded-[12px] px-2 text-center transition-colors cursor-pointer ${
                  activeTool === 'eraser'
                    ? 'bg-[#E6EEFF] text-[#1848CC] ring-1 ring-[#1848CC]/30'
                    : 'bg-[#F3F4F6] text-[#131722] hover:bg-[#EAECEF]'
                }`}
              >
                <DrawingCatalogIcon id="eraser" />
                <span className="text-[11px] leading-[1.22]">Eraser</span>
              </button>

              <button
                type="button"
                onClick={onToggleKeepDrawing}
                className={`flex h-[84px] flex-col items-center justify-center gap-[7px] rounded-[12px] border px-2 text-center transition-colors cursor-pointer ${
                  keepDrawing
                    ? 'border-[#131722] bg-[#131722] text-white'
                    : 'border-[#E8EAEE] bg-white text-[#131722] hover:bg-[#F7F8FA]'
                }`}
              >
                <DrawingCatalogIcon id="keep-drawing" />
                <span className="text-[11px] leading-[1.22]">Keep drawing</span>
              </button>

              {/* Row 2: Hide drawings (split), Lock all drawings, Weak magnet (split) */}
              <div className="relative">
                <div
                  className={`flex h-[84px] w-full overflow-hidden rounded-[12px] border transition-colors ${
                    hideMode !== 'none'
                      ? 'border-[#131722] bg-[#131722] text-white'
                      : 'border-[#E8EAEE] bg-white text-[#131722]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSetHideMode(hideMode === 'none' ? 'drawings' : 'none')}
                    className="flex flex-1 min-w-0 flex-col items-center justify-center gap-[6px] pl-1.5 pr-0.5 text-center cursor-pointer"
                  >
                    <DrawingCatalogIcon id="hide-drawings" />
                    <span className="line-clamp-2 text-[10.5px] leading-[1.18]">{hideLabel}</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Hide options"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenPopup((p) => (p === 'hide' ? null : 'hide'));
                    }}
                    className={`flex w-[24px] shrink-0 items-center justify-center border-l cursor-pointer ${
                      hideMode !== 'none'
                        ? 'border-white/20 hover:bg-white/10'
                        : 'border-[#E8EAEE] hover:bg-[#F3F4F6]'
                    }`}
                  >
                    <MoreVertical className="h-[15px] w-[15px]" strokeWidth={1.8} />
                  </button>
                </div>

                {/* Hide popup menu (Screenshot 190109) */}
                {openPopup === 'hide' && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute left-0 top-[90px] z-30 w-[238px] rounded-[14px] border border-[#E8EAEE] bg-white py-[6px] shadow-[0_10px_30px_rgba(19,23,34,0.16)]"
                  >
                    {(
                      [
                        { mode: 'drawings', label: 'Hide drawings', icon: 'hide-drawings' },
                        { mode: 'indicators', label: 'Hide indicators', icon: 'hide-indicators' },
                        {
                          mode: 'positions',
                          label: 'Hide positions and orders',
                          icon: 'hide-positions',
                        },
                        { mode: 'all', label: 'Hide all', icon: 'hide-all' },
                      ] as const
                    ).map((opt) => {
                      const active = hideMode === opt.mode;
                      return (
                        <button
                          key={opt.mode}
                          type="button"
                          onClick={() => {
                            onSetHideMode(active ? 'none' : opt.mode);
                            setOpenPopup(null);
                          }}
                          className="flex w-full items-center gap-[12px] px-[14px] py-[11px] text-left text-[13.5px] text-[#131722] hover:bg-[#F5F6F8] cursor-pointer"
                        >
                          <span
                            className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-[1.6px] ${
                              active ? 'border-[#131722]' : 'border-[#B8BCC6]'
                            }`}
                          >
                            {active && <span className="h-[9px] w-[9px] rounded-full bg-[#131722]" />}
                          </span>
                          <ToolMenuIcon kind={opt.icon} className="h-[20px] w-[20px] shrink-0 text-[#131722]" />
                          <span className="leading-snug">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={onToggleLockDrawings}
                className={`flex h-[84px] flex-col items-center justify-center gap-[7px] rounded-[12px] border px-2 text-center transition-colors cursor-pointer ${
                  drawingsLocked
                    ? 'border-[#131722] bg-[#131722] text-white'
                    : 'border-[#E8EAEE] bg-white text-[#131722] hover:bg-[#F7F8FA]'
                }`}
              >
                <DrawingCatalogIcon id="lock-drawings" />
                <span className="line-clamp-2 text-[10.5px] leading-[1.18]">
                  Lock all drawings
                </span>
              </button>

              <div className="relative">
                <div
                  className={`flex h-[84px] w-full overflow-hidden rounded-[12px] border transition-colors ${
                    magnetMode !== 'off'
                      ? 'border-[#131722] bg-[#131722] text-white'
                      : 'border-[#E8EAEE] bg-white text-[#131722]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSetMagnetMode(magnetMode === 'off' ? 'weak' : 'off')}
                    className="flex flex-1 min-w-0 flex-col items-center justify-center gap-[6px] pl-1.5 pr-0.5 text-center cursor-pointer"
                  >
                    <DrawingCatalogIcon id="magnet" />
                    <span className="line-clamp-2 text-[10.5px] leading-[1.18]">{magnetLabel}</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Magnet options"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenPopup((p) => (p === 'magnet' ? null : 'magnet'));
                    }}
                    className={`flex w-[24px] shrink-0 items-center justify-center border-l cursor-pointer ${
                      magnetMode !== 'off'
                        ? 'border-white/20 hover:bg-white/10'
                        : 'border-[#E8EAEE] hover:bg-[#F3F4F6]'
                    }`}
                  >
                    <MoreVertical className="h-[15px] w-[15px]" strokeWidth={1.8} />
                  </button>
                </div>

                {/* Magnet popup menu */}
                {openPopup === 'magnet' && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 top-[90px] z-30 w-[196px] rounded-[14px] border border-[#E8EAEE] bg-white py-[6px] shadow-[0_10px_30px_rgba(19,23,34,0.16)]"
                  >
                    {(
                      [
                        { mode: 'off', label: 'Off' },
                        { mode: 'weak', label: 'Weak magnet' },
                        { mode: 'strong', label: 'Strong magnet' },
                      ] as const
                    ).map((opt) => {
                      const active = magnetMode === opt.mode;
                      return (
                        <button
                          key={opt.mode}
                          type="button"
                          onClick={() => {
                            onSetMagnetMode(opt.mode);
                            setOpenPopup(null);
                          }}
                          className="flex w-full items-center gap-[12px] px-[14px] py-[11px] text-left text-[13.5px] text-[#131722] hover:bg-[#F5F6F8] cursor-pointer"
                        >
                          <span
                            className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-[1.6px] ${
                              active ? 'border-[#131722]' : 'border-[#B8BCC6]'
                            }`}
                          >
                            {active && <span className="h-[9px] w-[9px] rounded-full bg-[#131722]" />}
                          </span>
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Row 3: Remove drawings (split), Zoom In, Zoom Out */}
              <div className="relative">
                <div className="flex h-[84px] w-full overflow-hidden rounded-[12px] border border-[#E8EAEE] bg-white text-[#131722]">
                  <button
                    type="button"
                    onClick={triggerPrimaryRemove}
                    className="flex flex-1 min-w-0 flex-col items-center justify-center gap-[6px] pl-1.5 pr-0.5 text-center hover:bg-[#F7F8FA] cursor-pointer"
                  >
                    <DrawingCatalogIcon id="remove-drawings" />
                    <span className="line-clamp-2 text-[10.5px] leading-[1.18]">{removeLabel}</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Remove options"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenPopup((p) => (p === 'remove' ? null : 'remove'));
                    }}
                    className="flex w-[24px] shrink-0 items-center justify-center border-l border-[#E8EAEE] hover:bg-[#F3F4F6] cursor-pointer"
                  >
                    <MoreVertical className="h-[15px] w-[15px]" strokeWidth={1.8} />
                  </button>
                </div>

                {/* Remove popup menu (Screenshot 190037) */}
                {openPopup === 'remove' && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute bottom-[90px] left-0 z-30 w-[238px] rounded-[14px] border border-[#E8EAEE] bg-white py-[6px] shadow-[0_10px_30px_rgba(19,23,34,0.16)]"
                  >
                    {(
                      [
                        {
                          mode: 'drawings',
                          label: `Remove ${drawingsCount} drawing${drawingsCount === 1 ? '' : 's'}`,
                          icon: 'remove-drawings',
                          action: onRemoveDrawings,
                        },
                        {
                          mode: 'indicators',
                          label: `Remove ${indicatorsCount} indicator${indicatorsCount === 1 ? '' : 's'}`,
                          icon: 'remove-indicators',
                          action: onRemoveIndicators,
                        },
                        {
                          mode: 'all',
                          label: `Remove ${totalObjectsCount} object${totalObjectsCount === 1 ? '' : 's'}`,
                          icon: 'remove-all',
                          action: onRemoveAllObjects,
                        },
                      ] as const
                    ).map((opt) => {
                      const active = removeMode === opt.mode;
                      return (
                        <button
                          key={opt.mode}
                          type="button"
                          onClick={() => {
                            setRemoveMode(opt.mode);
                            opt.action();
                            setOpenPopup(null);
                            onClose();
                          }}
                          className="flex w-full items-center gap-[12px] px-[14px] py-[11px] text-left text-[13.5px] text-[#131722] hover:bg-[#F5F6F8] cursor-pointer"
                        >
                          <span
                            className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-[1.6px] ${
                              active ? 'border-[#131722]' : 'border-[#B8BCC6]'
                            }`}
                          >
                            {active && <span className="h-[9px] w-[9px] rounded-full bg-[#131722]" />}
                          </span>
                          <ToolMenuIcon kind={opt.icon} className="h-[20px] w-[20px] shrink-0 text-[#131722]" />
                          <span className="leading-snug">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={onZoomIn}
                className="flex h-[84px] flex-col items-center justify-center gap-[7px] rounded-[12px] border border-[#E8EAEE] bg-white px-2 text-center text-[#131722] hover:bg-[#F7F8FA] active:bg-[#EFEFF2] cursor-pointer"
              >
                <DrawingCatalogIcon id="zoom-in" />
                <span className="text-[11px] leading-[1.22]">Zoom In</span>
              </button>

              <button
                type="button"
                onClick={onZoomOut}
                className="flex h-[84px] flex-col items-center justify-center gap-[7px] rounded-[12px] border border-[#E8EAEE] bg-white px-2 text-center text-[#131722] hover:bg-[#F7F8FA] active:bg-[#EFEFF2] cursor-pointer"
              >
                <DrawingCatalogIcon id="zoom-out" />
                <span className="text-[11px] leading-[1.22]">Zoom Out</span>
              </button>
            </div>
          ) : (
            /* ===== CATALOG CATEGORY TABS (Screenshots 190151 - 190317) ===== */
            <div className="grid grid-cols-3 gap-[10px] pb-4 pt-1">
              {categoryItems.map(renderToolCard)}
            </div>
          )}
        </div>

        {/* Sticky footer ONLY on Favorites tab (Screenshot 185927) */}
        {!query && activeCategory === 'favorites' && (
          <div className="shrink-0 flex items-center justify-between border-t border-[#ECEEF2] bg-white px-[16px] py-[13px] pb-safe">
            <div className="flex items-center gap-[12px] text-[#131722]">
              <PencilStarIcon className="h-[22px] w-[22px] text-[#131722]" />
              <span className="text-[14px] font-normal">Show favorites on Chart</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={showFavoritesBar}
              aria-label="Show favorites on Chart"
              onClick={onToggleShowFavoritesBar}
              className={`relative h-[26px] w-[46px] shrink-0 rounded-full transition-colors cursor-pointer ${
                showFavoritesBar ? 'bg-[#131722]' : 'bg-[#D1D4DC]'
              }`}
            >
              <span
                className={`absolute top-[3px] left-[3px] h-[20px] w-[20px] rounded-full bg-white shadow-sm transition-transform ${
                  showFavoritesBar ? 'translate-x-[20px]' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
