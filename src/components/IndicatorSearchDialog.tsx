import React, { useMemo, useState } from 'react';
import { Plus, Search, Settings, Star, Trash2, X } from 'lucide-react';
import { IndicatorCatalogEntry, IndicatorItem } from '../types/chart';
import { INDICATOR_CATALOG } from '../data/marketData';
import { TvEyeIcon, TvEyeOffIcon } from './TradingIcons';

type CatalogTab = 'technicals' | 'community' | 'personal' | 'favorites';

interface IndicatorSearchDialogProps {
  open: boolean;
  onClose: () => void;
  activeIndicators: IndicatorItem[];
  favoriteIds: string[];
  onToggleFavorite: (catalogId: string) => void;
  onAddIndicator: (entry: IndicatorCatalogEntry) => void;
  onToggleActiveVisibility: (id: string) => void;
  onOpenSettings: (indicator: IndicatorItem) => void;
  onRemoveIndicator: (id: string) => void;
}

export const IndicatorSearchDialog: React.FC<IndicatorSearchDialogProps> = ({
  open,
  onClose,
  activeIndicators,
  favoriteIds,
  onToggleFavorite,
  onAddIndicator,
  onToggleActiveVisibility,
  onOpenSettings,
  onRemoveIndicator,
}) => {
  const [tab, setTab] = useState<CatalogTab>('technicals');
  const [query, setQuery] = useState('');

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INDICATOR_CATALOG.filter((item) => {
      const matchesTab =
        q.length > 0
          ? true
          : tab === 'favorites'
          ? favoriteIds.includes(item.catalogId)
          : item.tab === tab;
      const matchesQuery =
        q.length === 0 ||
        item.title.toLowerCase().includes(q) ||
        item.shortLabel.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [tab, query, favoriteIds]);

  if (!open) return null;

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
        aria-label="Indicators"
        className="relative z-10 flex w-full max-w-[460px] max-h-[86dvh] flex-col rounded-t-[20px] sm:rounded-[16px] bg-white shadow-[0_-6px_28px_rgba(19,23,34,0.2)] overflow-hidden pb-safe"
      >
        <div className="mx-auto mt-2.5 h-1 w-9 rounded-full bg-[#D1D4DC] sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#ECEEF2]">
          <h2 className="text-[16px] font-semibold text-[#131722]">Indicators</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close indicators"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#787B86] hover:bg-[#F3F4F6] hover:text-[#131722] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search */}
        <div className="px-4 pt-3 pb-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#787B86]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search built-in, community, scripts..."
              className="h-10 w-full rounded-lg border border-[#E0E3EB] bg-[#F8F9FD] pl-9 pr-3 text-[13.5px] text-[#131722] outline-none focus:border-[#1848CC] focus:bg-white"
            />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-[#ECEEF2] px-4 no-scrollbar">
          {(
            [
              { id: 'technicals', label: 'Technicals' },
              { id: 'community', label: 'Community' },
              { id: 'personal', label: 'Personal' },
              { id: 'favorites', label: 'Favorites' },
            ] as const
          ).map((t) => {
            const active = tab === t.id && query.trim().length === 0;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setQuery('');
                }}
                className={`relative whitespace-nowrap shrink-0 px-3 py-2.5 text-[13px] transition-colors cursor-pointer ${
                  active
                    ? 'font-semibold text-[#131722]'
                    : 'font-medium text-[#787B86] hover:text-[#131722]'
                }`}
              >
                {t.label}
                {active && (
                  <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-t bg-[#131722]" />
                )}
              </button>
            );
          })}
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-4 py-2">
          {/* Active indicators quick management inside Personal tab */}
          {tab === 'personal' && query.trim().length === 0 && activeIndicators.length > 0 && (
            <div className="mb-3">
              <div className="py-1.5 text-[11.5px] font-semibold uppercase tracking-wide text-[#787B86]">
                On Chart ({activeIndicators.length})
              </div>
              <div className="divide-y divide-[#F0F3FA] rounded-xl border border-[#ECEEF2] px-2">
                {activeIndicators.map((ind) => (
                  <div key={ind.id} className="flex items-center justify-between gap-2 py-2.5 px-1">
                    <div className="min-w-0">
                      <div
                        className={`truncate text-[13px] font-medium ${
                          ind.visible ? 'text-[#131722]' : 'text-[#9CA3AF]'
                        }`}
                      >
                        {ind.displayLabel}
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleActiveVisibility(ind.id)}
                        aria-label="Toggle visibility"
                        className="flex h-8 w-8 items-center justify-center rounded-md text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
                      >
                        {ind.visible ? (
                          <TvEyeIcon className="h-4 w-4" />
                        ) : (
                          <TvEyeOffIcon className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenSettings(ind);
                        }}
                        aria-label="Indicator settings"
                        className="flex h-8 w-8 items-center justify-center rounded-md text-[#131722] hover:bg-[#F3F4F6] cursor-pointer"
                      >
                        <Settings className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveIndicator(ind.id)}
                        aria-label="Remove indicator"
                        className="flex h-8 w-8 items-center justify-center rounded-md text-[#991F29] hover:bg-[#F4DEDF]/50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Catalog items */}
          <div className="divide-y divide-[#F0F3FA]">
            {filteredCatalog.length === 0 ? (
              <div className="py-10 text-center text-[13px] text-[#787B86]">
                {tab === 'favorites'
                  ? 'No favorites yet. Tap the star beside any indicator.'
                  : 'No matching indicators found.'}
              </div>
            ) : (
              filteredCatalog.map((entry) => {
                const isFav = favoriteIds.includes(entry.catalogId);
                return (
                  <div
                    key={entry.catalogId}
                    className="flex items-center justify-between gap-2 py-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onAddIndicator(entry);
                        onClose();
                      }}
                      className="flex min-w-0 flex-1 items-start gap-2.5 text-left rounded-lg py-1 px-1 -mx-1 hover:bg-[#F8F9FD] transition-colors cursor-pointer"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#F0F3FA] text-[#131722]">
                        <Plus className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[13.5px] font-medium text-[#131722]">
                          {entry.title}
                        </div>
                        <div className="truncate text-[11.5px] text-[#787B86]">
                          {entry.author} · {entry.description}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(entry.catalogId)}
                      aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors cursor-pointer ${
                        isFav
                          ? 'text-[#F7931A] hover:bg-[#F7931A]/10'
                          : 'text-[#C4C7CE] hover:bg-[#F3F4F6] hover:text-[#787B86]'
                      }`}
                    >
                      <Star className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
