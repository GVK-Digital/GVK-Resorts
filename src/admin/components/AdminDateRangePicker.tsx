import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { formatShortDate } from '../api';

interface AdminDateRangePickerProps {
  fromDate: string;
  toDate: string;
  onChange: (range: { fromDate: string; toDate: string }) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(baseKey: string, delta: number): string {
  const [y, m, d] = baseKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + delta);
  return toDateKey(dt);
}

function formatCompactDayMonth(dateKey: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return dateKey;
  const m = Number(dateKey.slice(5, 7)) - 1;
  const d = dateKey.slice(8, 10);
  return `${d} ${(MONTH_NAMES[m] || '').slice(0, 3)}`;
}

function formatPeriodSummary(fromDate: string, toDate: string, placeholder: string): string {
  if (!fromDate && !toDate) return placeholder;
  if (fromDate && toDate) {
    if (fromDate === toDate) return formatShortDate(fromDate);
    if (fromDate.slice(0, 7) === toDate.slice(0, 7)) {
      const m = Number(fromDate.slice(5, 7)) - 1;
      return `${fromDate.slice(8, 10)}–${toDate.slice(8, 10)} ${(MONTH_NAMES[m] || '').slice(0, 3)}`;
    }
    if (fromDate.slice(0, 4) === toDate.slice(0, 4)) {
      return `${formatCompactDayMonth(fromDate)} – ${formatCompactDayMonth(toDate)}`;
    }
    return `${formatShortDate(fromDate)} – ${formatShortDate(toDate)}`;
  }
  if (fromDate) return `From ${formatShortDate(fromDate)}`;
  return `Until ${formatShortDate(toDate)}`;
}

export default function AdminDateRangePicker({
  fromDate,
  toDate,
  onChange,
  placeholder = 'Select date period',
  ariaLabel = 'Filter by date period',
  className = '',
}: AdminDateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  const todayKey = useMemo(() => toDateKey(new Date()), []);

  const [draftStart, setDraftStart] = useState(fromDate);
  const [draftEnd, setDraftEnd] = useState(toDate);
  const [hoveredKey, setHoveredKey] = useState('');

  const initialCursor = useMemo(() => {
    const src = /^\d{4}-\d{2}-\d{2}$/.test(fromDate) ? fromDate : todayKey;
    return {
      year: Number(src.slice(0, 4)),
      month: Number(src.slice(5, 7)) - 1,
    };
  }, [fromDate, todayKey]);

  const [cursor, setCursor] = useState(initialCursor);

  useEffect(() => {
    if (open) {
      setDraftStart(fromDate);
      setDraftEnd(toDate);
      setHoveredKey('');
      setCursor(initialCursor);
    }
  }, [open, fromDate, toDate, initialCursor]);

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const popWidth = Math.min(328, window.innerWidth - 16);
    const popHeight = 398;
    const spaceBelow = window.innerHeight - rect.bottom;
    const top =
      spaceBelow >= popHeight || rect.top < popHeight
        ? Math.min(window.innerHeight - popHeight - 8, rect.bottom + 6)
        : Math.max(8, rect.top - popHeight - 6);
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - popWidth - 8));
    setCoords({ top, left });
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    const handleReposition = () => updatePosition();

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(cursor.year, cursor.month, 1).getDay();
    const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
    const cells: Array<{ day: number | null; dateKey: string | null }> = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ day: null, dateKey: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dateKey = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ day: d, dateKey });
    }
    return cells;
  }, [cursor]);

  const yearOptions = useMemo(() => {
    const base = new Date().getFullYear();
    const list: number[] = [];
    for (let y = base - 2; y <= base + 4; y++) list.push(y);
    return list;
  }, []);

  const shiftMonth = (delta: number) => {
    const next = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: next.getFullYear(), month: next.getMonth() });
  };

  const handleDayClick = (clickedKey: string) => {
    if (!draftStart || (draftStart && draftEnd)) {
      setDraftStart(clickedKey);
      setDraftEnd('');
      setHoveredKey(clickedKey);
      return;
    }

    const start = clickedKey < draftStart ? clickedKey : draftStart;
    const end = clickedKey < draftStart ? draftStart : clickedKey;
    setDraftStart(start);
    setDraftEnd(end);
    onChange({ fromDate: start, toDate: end });
    setOpen(false);
  };

  const applyPreset = (start: string, end: string) => {
    setDraftStart(start);
    setDraftEnd(end);
    onChange({ fromDate: start, toDate: end });
    setOpen(false);
  };

  const monthStartKey = `${todayKey.slice(0, 7)}-01`;
  const lastDayOfThisMonth = new Date(
    Number(todayKey.slice(0, 4)),
    Number(todayKey.slice(5, 7)),
    0
  );
  const monthEndKey = toDateKey(lastDayOfThisMonth);

  const presets = [
    { label: 'Today', from: todayKey, to: todayKey },
    { label: 'Next 7 Days', from: todayKey, to: addDays(todayKey, 6) },
    { label: 'This Month', from: monthStartKey, to: monthEndKey },
    { label: 'Next 30 Days', from: todayKey, to: addDays(todayKey, 29) },
    { label: 'Last 30 Days', from: addDays(todayKey, -29), to: todayKey },
  ];

  // Compute preview visual bounds when dragging/hovering between start and end
  const previewStart =
    draftStart && !draftEnd && hoveredKey
      ? hoveredKey < draftStart
        ? hoveredKey
        : draftStart
      : draftStart;
  const previewEnd =
    draftStart && !draftEnd && hoveredKey
      ? hoveredKey < draftStart
        ? draftStart
        : hoveredKey
      : draftEnd;

  const hasValue = Boolean(fromDate || toDate);

  return (
    <div className={`relative ${className}`}>
      <div
        className={`w-full h-10 flex items-center gap-1 border rounded-lg bg-[#FFFFFF] transition-colors ${
          open
            ? 'border-[#253775] ring-4 ring-[#253775]/10'
            : 'border-[#E5E5E5] hover:border-[#253775]/60'
        }`}
      >
        <button
          ref={triggerRef}
          type="button"
          aria-label={ariaLabel}
          aria-expanded={open}
          data-from-date={fromDate}
          data-to-date={toDate}
          onClick={() => setOpen((v) => !v)}
          className="flex-1 min-w-0 h-full flex items-center gap-2 px-3 text-[13px] text-left cursor-pointer outline-none"
        >
          <Calendar className="size-4 text-[#253775] shrink-0" />
          <span
            className={`truncate ${
              hasValue ? 'text-[#20242B] font-medium' : 'text-[#737373]'
            }`}
          >
            {formatPeriodSummary(fromDate, toDate, placeholder)}
          </span>
        </button>

        {hasValue && (
          <button
            type="button"
            aria-label="Clear selected date period"
            onClick={() => {
              onChange({ fromDate: '', toDate: '' });
              setOpen(false);
            }}
            className="mr-2 p-1 rounded text-[#737373] hover:text-[#FF0008] hover:bg-[#FFF5F5] shrink-0 cursor-pointer"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div
          ref={popoverRef}
          role="dialog"
          aria-label={ariaLabel}
          style={{ top: coords.top, left: coords.left }}
          className="fixed z-[80] w-[328px] max-w-[calc(100vw-16px)] bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-2xl p-3.5 select-none"
        >
          {/* Quick Time Period Presets */}
          <div className="flex flex-wrap gap-1.5 pb-2.5 mb-2.5 border-b border-[#E5E5E5]">
            {presets.map((p) => {
              const active = fromDate === p.from && toDate === p.to;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p.from, p.to)}
                  className={`px-2 py-1 rounded-md text-[11.5px] font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#253775] text-[#FFFFFF] border-[#253775]'
                      : 'bg-[#F5F5F5] hover:bg-[#FFFFFF] hover:border-[#253775] text-[#20242B] border-[#E5E5E5]'
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          {/* Selection Guidance Pill */}
          <div className="text-[11.5px] font-medium text-[#737373] bg-[#F5F5F5]/80 rounded-lg px-2.5 py-1.5 mb-2.5 flex items-center justify-between gap-2">
            {!draftStart ? (
              <span>Click start date on calendar</span>
            ) : !draftEnd ? (
              <span className="text-[#253775]">
                Start: <strong>{formatShortDate(draftStart)}</strong> · Click end date
              </span>
            ) : (
              <span className="text-[#20242B]">
                {draftStart === draftEnd
                  ? `Selected: ${formatShortDate(draftStart)}`
                  : `${formatShortDate(draftStart)} → ${formatShortDate(draftEnd)}`}
              </span>
            )}
          </div>

          {/* Month & Year Navigation */}
          <div className="flex items-center justify-between gap-1.5 mb-2">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="p-1.5 rounded-lg border border-[#E5E5E5] hover:border-[#253775] hover:bg-[#F5F5F5] text-[#20242B] cursor-pointer"
            >
              <ChevronLeft className="size-3.5" />
            </button>

            <div className="flex items-center gap-1 flex-1 justify-center">
              <select
                value={cursor.month}
                onChange={(e) => setCursor({ ...cursor, month: Number(e.target.value) })}
                aria-label="Select month"
                className="border border-[#E5E5E5] rounded-md px-1.5 py-1 text-[12.5px] font-semibold text-[#20242B] bg-[#FFFFFF] outline-none cursor-pointer"
              >
                {MONTH_NAMES.map((name, idx) => (
                  <option key={name} value={idx}>
                    {name.slice(0, 3)}
                  </option>
                ))}
              </select>
              <select
                value={cursor.year}
                onChange={(e) => setCursor({ ...cursor, year: Number(e.target.value) })}
                aria-label="Select year"
                className="border border-[#E5E5E5] rounded-md px-1.5 py-1 text-[12.5px] font-semibold text-[#20242B] bg-[#FFFFFF] outline-none cursor-pointer tabular-nums"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="p-1.5 rounded-lg border border-[#E5E5E5] hover:border-[#253775] hover:bg-[#F5F5F5] text-[#20242B] cursor-pointer"
            >
              <ChevronRight className="size-3.5" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-0.5 mb-1 text-center text-[11px] font-semibold text-[#737373]">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          {/* Range Day Grid */}
          <div
            className="grid grid-cols-7 gap-y-1"
            onMouseLeave={() => setHoveredKey('')}
          >
            {calendarCells.map((cell, idx) => {
              if (!cell.day || !cell.dateKey) {
                return <div key={`empty-${idx}`} className="h-8" />;
              }
              const dk = cell.dateKey;
              const isEndpoint = dk === draftStart || dk === draftEnd;
              const isInRange =
                Boolean(previewStart && previewEnd) &&
                dk >= previewStart &&
                dk <= previewEnd;
              const isPreviewStart = Boolean(previewStart && dk === previewStart);
              const isPreviewEnd = Boolean(previewEnd && dk === previewEnd);
              const isToday = dk === todayKey;

              return (
                <button
                  key={dk}
                  type="button"
                  onMouseEnter={() => {
                    if (draftStart && !draftEnd) setHoveredKey(dk);
                  }}
                  onClick={() => handleDayClick(dk)}
                  className={`h-8 text-[12.5px] tabular-nums transition-colors cursor-pointer ${
                    isEndpoint
                      ? 'bg-[#253775] text-[#FFFFFF] font-semibold rounded-lg'
                      : isInRange
                      ? `bg-[#253775]/12 text-[#253775] font-medium ${
                          isPreviewStart && isPreviewEnd
                            ? 'rounded-lg'
                            : isPreviewStart
                            ? 'rounded-l-lg'
                            : isPreviewEnd
                            ? 'rounded-r-lg'
                            : ''
                        }`
                      : isToday
                      ? 'border border-[#253775] text-[#253775] font-semibold rounded-lg hover:bg-[#F5F5F5]'
                      : 'text-[#20242B] rounded-lg hover:bg-[#F5F5F5]'
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between gap-2 pt-2.5 mt-2.5 border-t border-[#E5E5E5]">
            <button
              type="button"
              onClick={() => {
                setDraftStart('');
                setDraftEnd('');
                onChange({ fromDate: '', toDate: '' });
                setOpen(false);
              }}
              className="px-2.5 py-1 text-[12px] font-medium text-[#737373] hover:text-[#FF0008] cursor-pointer"
            >
              Clear
            </button>

            {draftStart && !draftEnd ? (
              <button
                type="button"
                onClick={() => {
                  onChange({ fromDate: draftStart, toDate: draftStart });
                  setOpen(false);
                }}
                className="px-3 py-1 rounded-md bg-[#253775] hover:bg-[#1E2E63] text-[#FFFFFF] text-[12px] font-medium cursor-pointer transition-colors"
              >
                Apply Only {formatShortDate(draftStart)}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => applyPreset(todayKey, todayKey)}
                className="px-2.5 py-1 rounded-md bg-[#F5F5F5] hover:bg-[#253775] hover:text-[#FFFFFF] text-[12px] font-medium text-[#253775] cursor-pointer transition-colors"
              >
                Today
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
