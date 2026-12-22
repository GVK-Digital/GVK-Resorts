import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Ban,
  CheckCircle2,
  Eye,
  Layers,
  AlertCircle,
} from 'lucide-react';
import { adminFetch, formatDateTimeIST, formatINR, formatShortDate, getCachedAdminData, setCachedAdminData } from '../api';
import AdminDatePicker from './AdminDatePicker';
import AdminSelect from './AdminSelect';
import type { AvailabilityFilterPreset, CalendarDayInfo } from '../types';

interface AvailabilitySectionProps {
  onOpenBookingRef?: (bookingRef: string, dateKey?: string) => void;
  onDataChanged?: () => void;
  refreshTrigger?: number;
  filterPreset?: AvailabilityFilterPreset;
}

const BLOCK_REASONS = [
  'Already Booked',
  'Maintenance',
  'Private Reservation',
  'Resort Closed',
  'Other',
];

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function AvailabilitySection({
  onOpenBookingRef,
  onDataChanged,
  refreshTrigger,
  filterPreset,
}: AvailabilitySectionProps) {
  const now = useMemo(() => new Date(), []);
  const [monthCursor, setMonthCursor] = useState(() => {
    if (filterPreset?.dateKey && /^\d{4}-\d{2}-\d{2}$/.test(filterPreset.dateKey)) {
      return {
        year: Number(filterPreset.dateKey.slice(0, 4)),
        month: Number(filterPreset.dateKey.slice(5, 7)) - 1,
      };
    }
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
    };
  });
  const monthKey = `${monthCursor.year}-${String(monthCursor.month + 1).padStart(2, '0')}`;
  const initialAvail = getCachedAdminData<{
    ok: boolean;
    todayIST: string;
    days: CalendarDayInfo[];
    upcomingOccupied: any[];
  }>(`/api/admin/availability?month=${monthKey}`);

  const [viewMode, setViewMode] = useState<'monthly' | 'weekly'>('monthly');
  const [days, setDays] = useState<CalendarDayInfo[]>(() => initialAvail?.days || []);
  const [upcomingOccupied, setUpcomingOccupied] = useState<any[]>(
    () => initialAvail?.upcomingOccupied || []
  );
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [selectedDateKey, setSelectedDateKey] = useState<string>(() => {
    if (filterPreset?.dateKey) return filterPreset.dateKey;
    const firstFutureOrToday = initialAvail?.days?.find((d) => !d.isPast) || initialAvail?.days?.[0];
    return firstFutureOrToday?.date || '';
  });
  const selectedDateKeyRef = React.useRef(selectedDateKey);
  selectedDateKeyRef.current = selectedDateKey;
  const handledPresetKeyRef = React.useRef<number | undefined>(undefined);
  const [highlightUnavailable, setHighlightUnavailable] = useState<boolean>(
    Boolean(filterPreset?.focusUnavailable)
  );
  const upcomingPanelRef = React.useRef<HTMLDivElement | null>(null);
  const todayIST = useMemo(
    () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date()),
    []
  );
  const [multiMode, setMultiMode] = useState(false);
  const [selectedMultiDates, setSelectedMultiDates] = useState<string[]>([]);
  const [weekIndex, setWeekIndex] = useState(0);

  const [rangeStart, setRangeStart] = useState('');
  const [rangeEnd, setRangeEnd] = useState('');
  const [blockReason, setBlockReason] = useState('Maintenance');
  const [blockNote, setBlockNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showBookingCancelBox, setShowBookingCancelBox] = useState(false);
  const [bookingCancelReason, setBookingCancelReason] = useState('');

  const loadAvailability = useCallback(async (silent = false) => {
    if (!silent) {
      const cached = getCachedAdminData<{
        ok: boolean;
        todayIST: string;
        days: CalendarDayInfo[];
        upcomingOccupied: any[];
      }>(`/api/admin/availability?month=${monthKey}`);
      if (cached?.days) {
        setDays(cached.days);
        setUpcomingOccupied(cached.upcomingOccupied || []);
      }
    }
    setError('');
    try {
      const data = await adminFetch<{
        ok: boolean;
        todayIST: string;
        days: CalendarDayInfo[];
        upcomingOccupied: any[];
      }>(`/api/admin/availability?month=${monthKey}`);
      setDays(data.days || []);
      setUpcomingOccupied(data.upcomingOccupied || []);
      if (!selectedDateKeyRef.current && data.days?.length) {
        const firstFutureOrToday = data.days.find((d) => !d.isPast) || data.days[0];
        if (firstFutureOrToday) setSelectedDateKey(firstFutureOrToday.date);
      }
    } catch (err: any) {
      if (!silent) setError(err?.message || 'Failed to load availability calendar.');
    }
  }, [monthKey]);

  useEffect(() => {
    void loadAvailability(false);
  }, [loadAvailability]);

  useEffect(() => {
    if (refreshTrigger) {
      void loadAvailability(true);
    }
  }, [refreshTrigger, loadAvailability]);

  const jumpToDateKey = useCallback((dateKey: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return;
    setMonthCursor({
      year: Number(dateKey.slice(0, 4)),
      month: Number(dateKey.slice(5, 7)) - 1,
    });
    setSelectedDateKey(dateKey);
    setViewMode('monthly');
  }, []);

  useEffect(() => {
    if (filterPreset?.requestKey === undefined) return;
    if (handledPresetKeyRef.current === filterPreset.requestKey) return;
    if (filterPreset.dateKey) {
      handledPresetKeyRef.current = filterPreset.requestKey;
      jumpToDateKey(filterPreset.dateKey);
      setHighlightUnavailable(false);
    } else if (filterPreset.focusUnavailable) {
      setHighlightUnavailable(true);
      setViewMode('monthly');
      if (upcomingOccupied.length > 0 && upcomingOccupied[0]?.date) {
        handledPresetKeyRef.current = filterPreset.requestKey;
        jumpToDateKey(upcomingOccupied[0].date);
      } else if (days.length > 0) {
        handledPresetKeyRef.current = filterPreset.requestKey;
      }
      setTimeout(() => {
        upcomingPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 120);
    } else {
      handledPresetKeyRef.current = filterPreset.requestKey;
    }
  }, [
    filterPreset?.requestKey,
    filterPreset?.dateKey,
    filterPreset?.focusUnavailable,
    jumpToDateKey,
    upcomingOccupied,
    days.length,
  ]);

  const monthWeeks = useMemo(() => {
    if (!days.length) return [];
    const firstDow = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
    const padded: Array<CalendarDayInfo | null> = [
      ...Array(firstDow).fill(null),
      ...days,
    ];
    const weeks: Array<Array<CalendarDayInfo | null>> = [];
    for (let i = 0; i < padded.length; i += 7) {
      const slice = padded.slice(i, i + 7);
      while (slice.length < 7) slice.push(null);
      weeks.push(slice);
    }
    return weeks;
  }, [days]);

  const selectedDayInfo = useMemo(
    () => days.find((d) => d.date === selectedDateKey) || null,
    [days, selectedDateKey]
  );

  const handleDayClick = (day: CalendarDayInfo) => {
    setError('');
    setFeedback('');
    setSelectedDateKey(day.date);
    setShowBookingCancelBox(false);
    setBookingCancelReason('');

    if (multiMode && !day.isPast) {
      setSelectedMultiDates((prev) =>
        prev.includes(day.date) ? prev.filter((x) => x !== day.date) : [...prev, day.date].sort()
      );
    }
  };

  const applyBookingStatusChange = async (
    bookingRef: string,
    bookingStatus: string,
    extraPayload: Record<string, any> = {}
  ) => {
    setSubmitting(true);
    setError('');
    setFeedback('');
    try {
      const res = await adminFetch<{
        ok: boolean;
        cancellationEmail?: { sent?: boolean; recipient?: string; error?: string };
      }>(`/api/admin/bookings/${encodeURIComponent(bookingRef)}`, {
        method: 'PATCH',
        body: JSON.stringify({ bookingStatus, ...extraPayload }),
      });
      setShowBookingCancelBox(false);
      setBookingCancelReason('');
      const emailNote =
        bookingStatus === 'Cancelled'
          ? res.cancellationEmail?.sent
            ? ` Cancellation & refund instructions email sent to ${res.cancellationEmail.recipient}.`
            : res.cancellationEmail?.error
            ? ` (Customer email skipped: ${res.cancellationEmail.error})`
            : ''
          : '';
      setFeedback(`Booking ${bookingRef} updated to ${bookingStatus}.${emailNote}`);
      // Optimistically update calendar state right away without blanking the grid
      setDays((prev) =>
        prev.map((d) => {
          if (d.booking?.bookingRef !== bookingRef) return d;
          if (bookingStatus === 'Cancelled') {
            return {
              ...d,
              state: 'available',
              available: !d.isPast,
              reason: '',
              note: '',
              booking: undefined,
            };
          }
          if (bookingStatus === 'Confirmed' || bookingStatus === 'Completed') {
            return { ...d, state: 'booked', available: false, reason: 'Already Booked' };
          }
          if (bookingStatus === 'Pending') {
            return { ...d, state: 'pending', available: false, reason: 'Pending Reservation' };
          }
          return d;
        })
      );
      if (bookingStatus === 'Cancelled') {
        setUpcomingOccupied((prev) => prev.filter((item) => item.bookingRef !== bookingRef));
      }
      void loadAvailability(true);
      if (onDataChanged) void onDataChanged();
    } catch (err: any) {
      setError(err?.message || 'Failed to update booking status.');
    } finally {
      setSubmitting(false);
    }
  };

  const applyUpdate = async (payload: any, successMsg: string) => {
    setSubmitting(true);
    setError('');
    setFeedback('');
    try {
      const res = await adminFetch<{ ok: boolean; updatedDates?: string[]; status?: string; reason?: string }>(
        '/api/admin/availability/update',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
      setFeedback(successMsg);
      setBlockNote('');
      setSelectedMultiDates([]);
      if (payload.startDate && payload.endDate) {
        setRangeStart('');
        setRangeEnd('');
      }

      // Optimistically reflect updated dates in the calendar immediately
      const affectedList: string[] =
        res.updatedDates || payload.dates || (payload.date ? [String(payload.date)] : []);
      const affected = new Set<string>(affectedList);
      if (affected.size > 0) {
        const isAvailable = (res.status || payload.status) === 'available';
        const nextState: CalendarDayInfo['state'] = isAvailable ? 'available' : 'blocked';
        const appliedReason = String(res.reason || payload.reason || 'Blocked');
        const appliedNote = String(payload.note || '');
        setDays((prev) => {
          const nextDays: CalendarDayInfo[] = prev.map((d) => {
            if (!affected.has(d.date)) return d;
            return {
              ...d,
              state: d.isPast ? d.state : nextState,
              available: isAvailable && !d.isPast,
              reason: isAvailable ? '' : appliedReason,
              note: isAvailable ? '' : appliedNote,
              booking: undefined,
            };
          });
          setUpcomingOccupied((prevUpcoming) => {
            let nextUpcoming = prevUpcoming.filter((item) => !affected.has(item.date));
            if (!isAvailable) {
              const additions = Array.from(affected)
                .filter((dk) => dk >= todayIST)
                .map((dk) => ({
                  date: dk,
                  status: 'blocked',
                  reason: appliedReason,
                  note: appliedNote,
                }));
              nextUpcoming = [...nextUpcoming, ...additions].sort((a, b) =>
                String(a.date || '').localeCompare(String(b.date || ''))
              );
            }
            const cachePath = `/api/admin/availability?month=${monthKey}`;
            const existingCache = getCachedAdminData<{ ok: boolean; todayIST: string; days: CalendarDayInfo[]; upcomingOccupied: any[] }>(cachePath);
            if (existingCache) {
              setCachedAdminData(cachePath, {
                ...existingCache,
                days: nextDays,
                upcomingOccupied: nextUpcoming,
              });
            }
            return nextUpcoming;
          });
          return nextDays;
        });
      }

      void loadAvailability(true);
      if (onDataChanged) void onDataChanged();
    } catch (err: any) {
      setError(err?.message || 'Failed to update date availability.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePrevMonth = () => {
    setWeekIndex(0);
    setMonthCursor((prev) =>
      prev.month === 0 ? { year: prev.year - 1, month: 11 } : { year: prev.year, month: prev.month - 1 }
    );
  };

  const handleNextMonth = () => {
    setWeekIndex(0);
    setMonthCursor((prev) =>
      prev.month === 11 ? { year: prev.year + 1, month: 0 } : { year: prev.year, month: prev.month + 1 }
    );
  };

  const getCellMeta = (day: CalendarDayInfo, isSelected: boolean, isMulti: boolean) => {
    const ring = isMulti
      ? 'ring-2 ring-[#253775]'
      : isSelected
      ? 'ring-2 ring-[#20242B]'
      : '';

    if (day.isPast) {
      return {
        label: 'Past',
        dotColor: 'bg-[#737373]',
        textColor: 'text-[#737373]',
        boxClass: `bg-[#F5F5F5] border-[#E5E5E5] ${ring}`,
      };
    }
    if (day.state === 'booked') {
      return {
        label: 'Booked',
        dotColor: 'bg-[#253775]',
        textColor: 'text-[#253775]',
        boxClass: `bg-[#FFFFFF] border-[#253775]/40 hover:bg-[#F5F5F5] ${ring}`,
      };
    }
    if (day.state === 'pending') {
      return {
        label: 'Pending',
        dotColor: 'bg-[#D97706]',
        textColor: 'text-[#D97706]',
        boxClass: `bg-[#FFFFFF] border-[#D97706]/40 hover:bg-[#FFFBEB]/50 ${ring}`,
      };
    }
    if (day.state === 'blocked') {
      return {
        label: 'Blocked',
        dotColor: 'bg-[#FF0008]',
        textColor: 'text-[#FF0008]',
        boxClass: `bg-[#FFFFFF] border-[#FF0008]/40 hover:bg-[#FFF5F5] ${ring}`,
      };
    }
    return {
      label: 'Available',
      dotColor: 'bg-[#16A34A]',
      textColor: 'text-[#16A34A]',
      boxClass: `bg-[#FFFFFF] border-[#16A34A]/35 hover:bg-[#F0FDF4]/60 ${ring}`,
    };
  };

  const visibleWeeks = viewMode === 'weekly' && monthWeeks[weekIndex] ? [monthWeeks[weekIndex]] : monthWeeks;

  return (
    <div className="space-y-5 text-[14px]">
      {/* Legend, View Switcher & Multi-Select */}
      <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-[13px] font-medium text-[#20242B]">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" />
            <span>Available</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#253775]" />
            <span>Booked</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF0008]" />
            <span>Blocked</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D97706]" />
            <span>Pending</span>
          </span>
          <span className="flex items-center gap-1.5 text-[#737373]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#737373]" />
            <span>Past Date</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="h-10 inline-flex items-center rounded-lg bg-[#F5F5F5] p-1 border border-[#E5E5E5]">
            <button
              type="button"
              onClick={() => setViewMode('monthly')}
              className={`h-full px-3 rounded-md text-[13px] font-medium cursor-pointer transition-colors inline-flex items-center ${
                viewMode === 'monthly'
                  ? 'bg-[#253775] text-[#FFFFFF] shadow-xs'
                  : 'text-[#737373] hover:text-[#20242B]'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('weekly');
                setWeekIndex(0);
              }}
              className={`h-full px-3 rounded-md text-[13px] font-medium cursor-pointer transition-colors inline-flex items-center ${
                viewMode === 'weekly'
                  ? 'bg-[#253775] text-[#FFFFFF] shadow-xs'
                  : 'text-[#737373] hover:text-[#20242B]'
              }`}
            >
              Weekly
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setMultiMode((m) => !m);
              setSelectedMultiDates([]);
            }}
            className={`h-10 px-3.5 text-[13px] font-medium rounded-lg border cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
              multiMode
                ? 'bg-[#253775] text-[#FFFFFF] border-[#253775]'
                : 'bg-[#FFFFFF] text-[#20242B] border-[#E5E5E5] hover:border-[#253775]'
            }`}
          >
            <Layers className="size-3.5" />
            <span>{multiMode ? `Multi-Select (${selectedMultiDates.length})` : 'Multi-Select Dates'}</span>
          </button>
          {multiMode && selectedMultiDates.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedMultiDates([])}
              className="h-10 px-3 text-[12.5px] font-medium text-[#253775] hover:underline cursor-pointer"
            >
              Clear ({selectedMultiDates.length})
            </button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3.5 rounded-lg bg-[#FFF5F5] border border-[#FF0008]/30 text-[#FF0008] text-[13px] font-medium flex items-start gap-2">
          <AlertCircle className="size-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      {feedback && (
        <div className="p-3.5 rounded-lg bg-[#F0FDF4] border border-[#16A34A]/30 text-[#16A34A] text-[13px] font-medium flex items-center gap-2">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Calendar Grid + Date Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-3 sm:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 sm:mb-5">
            <div className="flex items-center justify-between sm:justify-start w-full sm:w-auto gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-2 rounded-lg border border-[#E5E5E5] hover:border-[#253775] hover:bg-[#F5F5F5] cursor-pointer transition-colors"
                aria-label="Previous month"
              >
                <ChevronLeft className="size-4 text-[#20242B]" />
              </button>
              <h2 className="text-[17px] sm:text-[18px] font-semibold text-[#20242B] sm:min-w-[170px] text-center">
                {MONTH_NAMES[monthCursor.month]} {monthCursor.year}
              </h2>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-2 rounded-lg border border-[#E5E5E5] hover:border-[#253775] hover:bg-[#F5F5F5] cursor-pointer transition-colors"
                aria-label="Next month"
              >
                <ChevronRight className="size-4 text-[#20242B]" />
              </button>
            </div>

            {viewMode === 'weekly' && monthWeeks.length > 0 && (
              <div className="flex items-center justify-between sm:justify-start w-full sm:w-auto gap-2 text-[13px]">
                <button
                  type="button"
                  disabled={weekIndex <= 0}
                  onClick={() => setWeekIndex((w) => Math.max(0, w - 1))}
                  className="px-3 py-1.5 border border-[#E5E5E5] rounded-lg disabled:opacity-40 cursor-pointer"
                >
                  Prev Week
                </button>
                <span className="text-[#737373] font-medium">
                  Week {weekIndex + 1} / {monthWeeks.length}
                </span>
                <button
                  type="button"
                  disabled={weekIndex >= monthWeeks.length - 1}
                  onClick={() => setWeekIndex((w) => Math.min(monthWeeks.length - 1, w + 1))}
                  className="px-3 py-1.5 border border-[#E5E5E5] rounded-lg disabled:opacity-40 cursor-pointer"
                >
                  Next Week
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center mb-1.5 sm:mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="text-[11px] sm:text-[12px] font-semibold text-[#737373] py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="space-y-1.5 sm:space-y-2">
            {visibleWeeks.map((week, wIdx) => (
                <div key={wIdx} className="grid grid-cols-7 gap-1 sm:gap-2">
                  {week.map((day, dIdx) => {
                    if (!day) {
                      return <div key={`empty-${wIdx}-${dIdx}`} className="h-[58px] sm:h-[74px]" />;
                    }
                    const isSelected = day.date === selectedDateKey;
                    const isMulti = selectedMultiDates.includes(day.date);
                    const meta = getCellMeta(day, isSelected, isMulti);
                    const mobileLabel = meta.label === 'Available' ? 'Open' : meta.label;

                    return (
                      <button
                        key={day.date}
                        type="button"
                        onClick={() => handleDayClick(day)}
                        className={`h-[58px] sm:h-[74px] px-0.5 py-1.5 sm:p-2 rounded-lg border text-center sm:text-left flex flex-col justify-between items-center sm:items-stretch overflow-hidden transition-all cursor-pointer ${meta.boxClass}`}
                      >
                        <div className="flex items-center justify-center sm:justify-between gap-1 w-full">
                          {day.isToday ? (
                            <span
                              className={`text-[11.5px] sm:text-[13.5px] font-semibold tabular-nums ${
                                'w-5 h-5 rounded-full bg-[#253775] text-[#FFFFFF] inline-flex items-center justify-center sm:w-auto sm:h-auto sm:rounded-none sm:bg-transparent sm:text-[#20242B]'
                              }`}
                            >
                              {Number(day.date.slice(8, 10))}
                            </span>
                          ) : (
                            <span
                              className={`text-[12.5px] sm:text-[13.5px] font-semibold tabular-nums leading-none ${
                                day.isPast ? 'text-[#737373]' : 'text-[#20242B]'
                              }`}
                            >
                              {Number(day.date.slice(8, 10))}
                            </span>
                          )}

                          {day.isToday ? (
                            <>
                              <span className="hidden sm:inline-block text-[10px] px-1.5 py-0.5 rounded-md bg-[#253775] text-[#FFFFFF] font-medium">
                                Today
                              </span>
                              <span className={`sm:hidden w-1.5 h-1.5 rounded-full shrink-0 ${meta.dotColor}`} />
                            </>
                          ) : (
                            <span className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full shrink-0 ${meta.dotColor}`} />
                          )}
                        </div>

                        <div
                          className={`sm:hidden text-[9px] leading-none font-semibold tracking-[-0.03em] w-full text-center ${meta.textColor}`}
                        >
                          {mobileLabel}
                        </div>
                        <div
                          className={`hidden sm:block text-[11px] font-medium truncate w-full ${meta.textColor}`}
                        >
                          {meta.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
        </div>

        {/* Date Details & Quick Controls */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3.5">
              <div>
                <p className="text-[12px] font-medium text-[#737373]">Selected Date Details</p>
                <h3 className="text-[18px] font-semibold text-[#20242B] mt-0.5">
                  {selectedDayInfo ? formatShortDate(selectedDayInfo.date) : 'Select a date'}
                </h3>
              </div>
              {selectedDayInfo && (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-medium border ${
                    selectedDayInfo.isPast
                      ? 'bg-[#F5F5F5] text-[#737373] border-[#E5E5E5]'
                      : selectedDayInfo.state === 'booked'
                      ? 'bg-[#FFFFFF] text-[#253775] border-[#253775]/40'
                      : selectedDayInfo.state === 'pending'
                      ? 'bg-[#FFFFFF] text-[#D97706] border-[#D97706]/40'
                      : selectedDayInfo.state === 'blocked'
                      ? 'bg-[#FFFFFF] text-[#FF0008] border-[#FF0008]/40'
                      : 'bg-[#FFFFFF] text-[#16A34A] border-[#16A34A]/40'
                  }`}
                >
                  {selectedDayInfo.isPast
                    ? 'Past Date'
                    : selectedDayInfo.state.charAt(0).toUpperCase() + selectedDayInfo.state.slice(1)}
                </span>
              )}
            </div>

            {selectedDayInfo && (
              <>
                {selectedDayInfo.booking ? (
                  <div className="space-y-3">
                    <div className="p-4 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] space-y-2 text-[13.5px]">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#253775]">Occupied by Full-Resort Booking</span>
                        <span className="font-mono text-[12.5px] font-semibold text-[#253775]">
                          {selectedDayInfo.booking.bookingRef}
                        </span>
                      </div>
                      <p className="text-[#20242B] font-medium">
                        {selectedDayInfo.booking.guestName} · {selectedDayInfo.booking.phone}
                      </p>
                      <p className="text-[#737373] text-[13px]">
                        {selectedDayInfo.booking.experienceTitle} · {selectedDayInfo.booking.guestCount} Guests ·{' '}
                        {formatINR(selectedDayInfo.booking.amountPaid)} paid ({selectedDayInfo.booking.paymentStatus})
                      </p>
                      <p className="text-[13px] text-[#20242B]">
                        Booking Status:{' '}
                        <span className="font-semibold">{selectedDayInfo.booking.bookingStatus}</span>
                      </p>
                      {onOpenBookingRef && (
                        <button
                          type="button"
                          onClick={() => onOpenBookingRef(selectedDayInfo.booking!.bookingRef, selectedDayInfo.date)}
                          className="mt-1 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#253775] hover:underline cursor-pointer"
                        >
                          <Eye className="size-3.5" />
                          <span>Open Full Booking Record</span>
                        </button>
                      )}
                    </div>

                    {selectedDayInfo.isPast ? (
                      <p className="text-[12.5px] text-[#737373]">
                        This reservation date is in the past (Asia/Kolkata). Open the full booking record above for details.
                      </p>
                    ) : (
                      <div className="p-4 rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] space-y-2.5">
                        <p className="text-[13px] font-semibold text-[#20242B]">
                          Quick Change Booking Status
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {(['Confirmed', 'Pending', 'Completed'] as const).map((st) => {
                            const isCurrent = selectedDayInfo.booking?.bookingStatus === st;
                            return (
                              <button
                                key={st}
                                type="button"
                                disabled={submitting || isCurrent}
                                onClick={() =>
                                  applyBookingStatusChange(selectedDayInfo.booking!.bookingRef, st)
                                }
                                className={`h-11 sm:h-10 px-2.5 rounded-lg text-[13px] font-medium border cursor-pointer transition-colors ${
                                  isCurrent
                                    ? st === 'Pending'
                                      ? 'bg-[#D97706] text-[#FFFFFF] border-[#D97706]'
                                      : st === 'Confirmed'
                                      ? 'bg-[#16A34A] text-[#FFFFFF] border-[#16A34A]'
                                      : 'bg-[#253775] text-[#FFFFFF] border-[#253775]'
                                    : 'bg-[#FFFFFF] text-[#20242B] border-[#E5E5E5] hover:border-[#253775] hover:bg-[#F5F5F5]'
                                }`}
                              >
                                {st}
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => setShowBookingCancelBox((v) => !v)}
                            className="h-11 sm:h-10 px-2.5 rounded-lg text-[13px] font-medium border border-[#FF0008]/40 text-[#FF0008] hover:bg-[#FFF5F5] cursor-pointer transition-colors"
                          >
                            Cancel
                          </button>
                        </div>

                        {showBookingCancelBox && (
                          <div className="pt-2.5 border-t border-[#E5E5E5] space-y-2">
                            <input
                              type="text"
                              value={bookingCancelReason}
                              onChange={(e) => setBookingCancelReason(e.target.value)}
                              placeholder="Cancellation reason (min 3 chars)"
                              className="w-full h-11 sm:h-10 border border-[#E5E5E5] focus:border-[#FF0008] rounded-lg px-3 text-[13px] bg-[#F5F5F5] outline-none"
                            />
                            <button
                              type="button"
                              disabled={submitting || bookingCancelReason.trim().length < 3}
                              onClick={() =>
                                applyBookingStatusChange(
                                  selectedDayInfo.booking!.bookingRef,
                                  'Cancelled',
                                  { cancellationReason: bookingCancelReason.trim() }
                                )
                              }
                              className="w-full h-11 sm:h-10 px-3 bg-[#FF0008] hover:bg-[#D90007] disabled:opacity-50 text-[#FFFFFF] text-[13.5px] font-medium rounded-lg cursor-pointer inline-flex items-center justify-center"
                            >
                              Confirm Cancel &amp; Release Date
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : selectedDayInfo.state === 'blocked' ? (
                  <div className="p-4 rounded-lg bg-[#FFF5F5] border border-[#FF0008]/30 space-y-1.5 text-[13.5px]">
                    <p className="font-semibold text-[#FF0008]">
                      Reason: {selectedDayInfo.reason || 'Blocked'}
                    </p>
                    {selectedDayInfo.note && (
                      <p className="text-[#20242B]">Note: {selectedDayInfo.note}</p>
                    )}
                    {selectedDayInfo.updatedBy && (
                      <p className="text-[12px] text-[#737373]">
                        Updated by {selectedDayInfo.updatedBy} · {formatDateTimeIST(selectedDayInfo.updatedAt || '')}
                      </p>
                    )}
                  </div>
                ) : selectedDayInfo.isPast ? (
                  <p className="text-[14px] text-[#737373]">
                    This date is in the past (Asia/Kolkata) and cannot be modified.
                  </p>
                ) : (
                  <p className="text-[14px] text-[#16A34A] font-medium">
                    Resort is OPEN and available for public booking on this date.
                  </p>
                )}

                {((multiMode && selectedMultiDates.length > 0) ||
                  (!selectedDayInfo.isPast && !selectedDayInfo.booking)) && (
                  <div className="space-y-3 pt-3 border-t border-[#E5E5E5]">
                    <div>
                      <label className="block text-[13px] font-medium text-[#20242B] mb-1">
                        Unavailable / Block Reason
                      </label>
                      <AdminSelect
                        value={blockReason}
                        onChange={(e) => setBlockReason(e.target.value)}
                        className="text-[13.5px]"
                      >
                        {BLOCK_REASONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </AdminSelect>
                    </div>

                    <div>
                      <label className="block text-[13px] font-medium text-[#20242B] mb-1">
                        Administrator Note (optional)
                      </label>
                      <input
                        type="text"
                        value={blockNote}
                        onChange={(e) => setBlockNote(e.target.value)}
                        placeholder="e.g. Pool maintenance or VIP hold"
                        className="w-full h-10 border border-[#E5E5E5] focus:border-[#253775] rounded-lg px-3 text-[13.5px] bg-[#FFFFFF] outline-none"
                      />
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      {multiMode && selectedMultiDates.length > 0 ? (
                        <>
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() =>
                              applyUpdate(
                                {
                                  dates: selectedMultiDates,
                                  status: 'unavailable',
                                  reason: blockReason,
                                  note: blockNote,
                                },
                                `Marked ${selectedMultiDates.length} selected date(s) as unavailable.`
                              )
                            }
                            className="w-full sm:flex-1 h-11 sm:h-10 px-4 bg-[#FF0008] hover:bg-[#D90007] disabled:opacity-60 disabled:cursor-not-allowed text-[#FFFFFF] text-[14px] font-medium rounded-lg cursor-pointer inline-flex items-center justify-center gap-1.5"
                          >
                            <Ban className="size-4" />
                            <span>{submitting ? 'Blocking...' : `Block ${selectedMultiDates.length} Dates`}</span>
                          </button>
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() =>
                              applyUpdate(
                                { dates: selectedMultiDates, status: 'available' },
                                `Restored ${selectedMultiDates.length} date(s) to available.`
                              )
                            }
                            className="w-full sm:flex-1 h-11 sm:h-10 px-4 bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 disabled:cursor-not-allowed text-[#FFFFFF] text-[14px] font-medium rounded-lg cursor-pointer inline-flex items-center justify-center gap-1.5"
                          >
                            <CheckCircle2 className="size-4" />
                            <span>{submitting ? 'Updating...' : 'Mark Available'}</span>
                          </button>
                        </>
                      ) : (
                        <>
                          {selectedDayInfo.state !== 'blocked' && (
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() =>
                                applyUpdate(
                                  {
                                    date: selectedDayInfo.date,
                                    status: 'unavailable',
                                    reason: blockReason,
                                    note: blockNote,
                                  },
                                  `${formatShortDate(selectedDayInfo.date)} marked UNAVAILABLE (${blockReason}).`
                                )
                              }
                              className="w-full sm:flex-1 h-11 sm:h-10 px-4 bg-[#FF0008] hover:bg-[#D90007] disabled:opacity-60 disabled:cursor-not-allowed text-[#FFFFFF] text-[14px] font-medium rounded-lg cursor-pointer inline-flex items-center justify-center gap-1.5"
                            >
                              <Ban className="size-4" />
                              <span>{submitting ? 'Blocking...' : 'Mark Unavailable / Block'}</span>
                            </button>
                          )}
                          {selectedDayInfo.state === 'blocked' && (
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() =>
                                applyUpdate(
                                  { date: selectedDayInfo.date, status: 'available' },
                                  `${formatShortDate(selectedDayInfo.date)} restored to AVAILABLE.`
                                )
                              }
                              className="w-full sm:flex-1 h-11 sm:h-10 px-4 bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 disabled:cursor-not-allowed text-[#FFFFFF] text-[14px] font-medium rounded-lg cursor-pointer inline-flex items-center justify-center gap-1.5"
                            >
                              <CheckCircle2 className="size-4" />
                              <span>{submitting ? 'Restoring...' : 'Restore to Available'}</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                    {error && (
                      <div role="alert" className="p-2.5 rounded-lg bg-[#FFF5F5] border border-[#FF0008]/30 text-[#FF0008] text-[12.5px] font-medium flex items-start gap-2">
                        <AlertCircle className="size-4 shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </div>
                    )}
                    {feedback && (
                      <div className="p-2.5 rounded-lg bg-[#F0FDF4] border border-[#16A34A]/30 text-[#16A34A] text-[12.5px] font-medium flex items-center gap-2">
                        <CheckCircle2 className="size-4 shrink-0" />
                        <span>{feedback}</span>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
            <div className="flex items-center gap-2">
              <CalendarIcon className="size-4 text-[#253775]" />
              <h3 className="text-[18px] font-semibold text-[#20242B]">
                Block or Restore Date Range
              </h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[13px] font-medium text-[#20242B] mb-1">Start Date</label>
                <AdminDatePicker
                  value={rangeStart}
                  onChange={(val) => {
                    setRangeStart(val);
                    if (val && rangeEnd && rangeEnd < val) {
                      setRangeEnd(val);
                    }
                  }}
                  minDate={todayIST}
                  placeholder="dd-mm-yyyy"
                  ariaLabel="Start Date"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#20242B] mb-1">End Date</label>
                <AdminDatePicker
                  value={rangeEnd}
                  onChange={setRangeEnd}
                  placeholder="dd-mm-yyyy"
                  ariaLabel="End Date"
                  minDate={rangeStart || todayIST}
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                disabled={submitting || !rangeStart || !rangeEnd}
                onClick={() =>
                  applyUpdate(
                    {
                      startDate: rangeStart,
                      endDate: rangeEnd,
                      status: 'unavailable',
                      reason: blockReason,
                      note: blockNote,
                    },
                    `Blocked range ${rangeStart} to ${rangeEnd}.`
                  )
                }
                className="w-full sm:flex-1 h-11 sm:h-10 px-4 bg-[#253775] hover:bg-[#1D2B5C] disabled:opacity-50 disabled:cursor-not-allowed text-[#FFFFFF] text-[14px] font-medium rounded-lg cursor-pointer inline-flex items-center justify-center"
              >
                {submitting ? 'Blocking...' : 'Block Range'}
              </button>
              <button
                type="button"
                disabled={submitting || !rangeStart || !rangeEnd}
                onClick={() =>
                  applyUpdate(
                    { startDate: rangeStart, endDate: rangeEnd, status: 'available' },
                    `Restored range ${rangeStart} to ${rangeEnd} to Available.`
                  )
                }
                className="w-full sm:flex-1 h-11 sm:h-10 px-4 bg-[#FFFFFF] border border-[#16A34A] text-[#16A34A] hover:bg-[#F0FDF4] disabled:opacity-50 disabled:cursor-not-allowed text-[14px] font-medium rounded-lg cursor-pointer inline-flex items-center justify-center"
              >
                {submitting ? 'Updating...' : 'Mark Range Available'}
              </button>
            </div>
          </div>

          <div
            ref={upcomingPanelRef}
            className={`bg-[#FFFFFF] border rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors ${
              highlightUnavailable ? 'border-[#FF0008]/50 ring-4 ring-[#FF0008]/10' : 'border-[#E5E5E5]'
            }`}
          >
            <h3 className="text-[18px] font-semibold text-[#20242B] mb-3">
              Upcoming Booked &amp; Blocked ({upcomingOccupied.length})
            </h3>
            {upcomingOccupied.length === 0 ? (
              <p className="text-[13px] text-[#737373]">No upcoming blocked or booked dates.</p>
            ) : (
              <div className="space-y-2 max-h-[210px] overflow-y-auto pr-1">
                {upcomingOccupied.map((row) => (
                  <button
                    key={row.date}
                    type="button"
                    onClick={() => {
                      setHighlightUnavailable(false);
                      jumpToDateKey(row.date);
                    }}
                    className={`w-full text-left flex items-center justify-between gap-2 p-3 rounded-lg border text-[13px] cursor-pointer transition-colors ${
                      selectedDateKey === row.date
                        ? 'border-[#253775] bg-[#F5F5F5]/70'
                        : 'border-[#E5E5E5] bg-[#FFFFFF] hover:border-[#253775]/45'
                    }`}
                  >
                    <div>
                      <span className="font-medium text-[#20242B]">{formatShortDate(row.date)}</span>
                      <span className="text-[#737373] ml-2">
                        {row.reason || row.status}
                        {row.bookingRef ? ` (${row.bookingRef})` : ''}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${
                        row.status === 'blocked'
                          ? 'border-[#FF0008]/40 text-[#FF0008] bg-[#FFFFFF]'
                          : row.status === 'pending'
                          ? 'border-[#D97706]/40 text-[#D97706] bg-[#FFFFFF]'
                          : 'border-[#253775]/40 text-[#253775] bg-[#FFFFFF]'
                      }`}
                    >
                      {row.status === 'blocked' ? 'Blocked' : row.status === 'pending' ? 'Pending' : 'Booked'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
