import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { formatShortDate } from '../api';

interface AdminDatePickerProps {
  value: string;
  onChange: (dateKey: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  required?: boolean;
  minDate?: string;
  maxDate?: string;
  className?: string;
  buttonClassName?: string;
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

function getTodayLocalKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function AdminDatePicker({
  value,
  onChange,
  placeholder = 'Select date (dd-mm-yyyy)',
  ariaLabel = 'Select date',
  required = false,
  minDate,
  maxDate,
  className = '',
  buttonClassName = '',
}: AdminDatePickerProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  const initialDate = useMemo(() => {
    const src = /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : getTodayLocalKey();
    return {
      year: Number(src.slice(0, 4)),
      month: Number(src.slice(5, 7)) - 1,
    };
  }, [value]);

  const [cursor, setCursor] = useState(initialDate);

  useEffect(() => {
    if (open) {
      setCursor(initialDate);
    }
  }, [open, initialDate]);

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const popWidth = 288;
    const popHeight = 312;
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

  const todayKey = useMemo(() => getTodayLocalKey(), []);
  const todayDisabled =
    Boolean(minDate && todayKey < minDate) || Boolean(maxDate && todayKey > maxDate);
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

  return (
    <div className={`relative ${className}`}>
      {required && (
        <input
          tabIndex={-1}
          aria-hidden="true"
          required
          value={value}
          onChange={() => {}}
          className="sr-only"
        />
      )}

      <div
        className={`w-full h-10 flex items-center gap-1 border rounded-lg bg-[#FFFFFF] transition-colors ${
          open
            ? 'border-[#253775] ring-4 ring-[#253775]/10'
            : 'border-[#E5E5E5] hover:border-[#253775]/60'
        } ${buttonClassName}`}
      >
        <button
          ref={triggerRef}
          type="button"
          aria-label={ariaLabel}
          aria-expanded={open}
          data-date-value={value}
          onClick={() => setOpen((v) => !v)}
          className="flex-1 min-w-0 h-full flex items-center gap-2 px-3 text-[13px] text-left cursor-pointer outline-none"
        >
          <Calendar className="size-4 text-[#253775] shrink-0" />
          <span
            className={`truncate ${
              value ? 'text-[#20242B] font-medium' : 'text-[#737373]'
            }`}
          >
            {value ? formatShortDate(value) : placeholder}
          </span>
        </button>

        {value && (
          <button
            type="button"
            aria-label="Clear selected date"
            onClick={() => {
              onChange('');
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
          className="fixed z-[80] w-[288px] bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-2xl p-3 select-none"
        >
          {/* Header Month & Year Controls */}
          <div className="flex items-center justify-between gap-1.5 mb-2.5">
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
          <div className="grid grid-cols-7 gap-1 mb-1 text-center text-[11px] font-semibold text-[#737373]">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          {/* Day Buttons */}
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell, idx) => {
              if (!cell.day || !cell.dateKey) {
                return <div key={`empty-${idx}`} className="h-8" />;
              }
              const isDisabled =
                Boolean(minDate && cell.dateKey < minDate) ||
                Boolean(maxDate && cell.dateKey > maxDate);
              const isSelected = value === cell.dateKey;
              const isToday = todayKey === cell.dateKey;

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => {
                    onChange(cell.dateKey!);
                    setOpen(false);
                  }}
                  className={`h-8 rounded-lg text-[12.5px] tabular-nums transition-colors ${
                    isDisabled
                      ? 'text-[#737373]/40 cursor-not-allowed'
                      : isSelected
                      ? 'bg-[#253775] text-[#FFFFFF] font-semibold cursor-pointer'
                      : isToday
                      ? 'border border-[#253775] text-[#253775] font-semibold hover:bg-[#F5F5F5] cursor-pointer'
                      : 'text-[#20242B] hover:bg-[#F5F5F5] cursor-pointer'
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {/* Footer Quick Actions */}
          <div className="flex items-center justify-between gap-2 pt-2.5 mt-2.5 border-t border-[#E5E5E5]">
            <button
              type="button"
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
              className="px-2.5 py-1 text-[12px] font-medium text-[#737373] hover:text-[#FF0008] cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={todayDisabled}
              onClick={() => {
                onChange(todayKey);
                setOpen(false);
              }}
              className="px-2.5 py-1 rounded-md bg-[#F5F5F5] hover:bg-[#253775] hover:text-[#FFFFFF] disabled:opacity-40 text-[12px] font-medium text-[#253775] cursor-pointer transition-colors"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
