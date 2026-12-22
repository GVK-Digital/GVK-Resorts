import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search,
  Download,
  Plus,
  Eye,
  X,
  CreditCard,
  Ban,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { adminFetch, downloadAdminCsv, formatDateTimeIST, formatINR, formatShortDate, getCachedAdminData } from '../api';
import AdminDatePicker from './AdminDatePicker';
import AdminDateRangePicker from './AdminDateRangePicker';
import AdminSelect, { type AdminSelectOptionStyle } from './AdminSelect';
import ContactActionButtons from './ContactActionButtons';
import type {
  BookingRecord,
  BookingsFilterPreset,
  BookingStatus,
  InternalNoteRecord,
  PaymentRecord,
  PaymentStatus,
} from '../types';

interface BookingsSectionProps {
  initialBookingRef?: string;
  onClearInitialBookingRef?: () => void;
  onCloseInitialBookingModal?: () => void;
  onDataChanged?: () => void;
  refreshTrigger?: number;
  filterPreset?: BookingsFilterPreset;
}

const BOOKING_STATUS_OPTIONS: BookingStatus[] = ['Pending', 'Confirmed', 'Cancelled', 'Completed'];
const PAYMENT_STATUS_OPTIONS: PaymentStatus[] = [
  'Unpaid',
  'Advance Paid',
  'Fully Paid',
  'Partially Refunded',
  'Refunded',
];

const BOOKING_STATUS_SELECT_STYLES: Record<string, AdminSelectOptionStyle> = {
  Pending: {
    dot: 'bg-[#F59E0B]',
    text: 'text-[#D97706]',
    trigger: 'bg-[#FFFBEB] text-[#D97706] border-[#F59E0B]/40 hover:border-[#D97706]',
    hoverBg: 'hover:bg-[#FFFBEB]',
  },
  Confirmed: {
    dot: 'bg-[#16A34A]',
    text: 'text-[#16A34A]',
    trigger: 'bg-[#F0FDF4] text-[#16A34A] border-[#16A34A]/40 hover:border-[#15803D]',
    hoverBg: 'hover:bg-[#F0FDF4]',
  },
  Cancelled: {
    dot: 'bg-[#FF0008]',
    text: 'text-[#FF0008]',
    trigger: 'bg-[#FEF2F2] text-[#FF0008] border-[#FF0008]/40 hover:border-[#DC2626]',
    hoverBg: 'hover:bg-[#FEF2F2]',
  },
  Completed: {
    dot: 'bg-[#253775]',
    text: 'text-[#253775]',
    trigger: 'bg-[#EEF2FF] text-[#253775] border-[#253775]/40 hover:border-[#1D2B5C]',
    hoverBg: 'hover:bg-[#EEF2FF]',
  },
};

const statusBadge: Record<string, string> = {
  Confirmed: 'bg-[#F0FDF4] text-[#16A34A] border-[#16A34A]/40',
  Pending: 'bg-[#FFFBEB] text-[#D97706] border-[#F59E0B]/40',
  Cancelled: 'bg-[#FEF2F2] text-[#FF0008] border-[#FF0008]/40',
  Completed: 'bg-[#EEF2FF] text-[#253775] border-[#253775]/40',
  Unpaid: 'bg-[#FEF2F2] text-[#FF0008] border-[#FF0008]/40',
  'Advance Paid': 'bg-[#FFFBEB] text-[#D97706] border-[#F59E0B]/40',
  'Fully Paid': 'bg-[#F0FDF4] text-[#16A34A] border-[#16A34A]/40',
  'Partially Refunded': 'bg-[#FFFBEB] text-[#D97706] border-[#F59E0B]/40',
  Refunded: 'bg-[#F5F5F5] text-[#737373] border-[#E5E5E5]',
};

function filterBookingsFromCache(qs: string, filters: {
  searchQ: string;
  fromDate: string;
  toDate: string;
  exp: string;
  status: string;
  upcoming: boolean;
  pay: string;
  sort: string;
}): BookingRecord[] {
  const exact = getCachedAdminData<{ ok: boolean; bookings: BookingRecord[] }>(
    `/api/admin/bookings?${qs}`
  );
  if (exact?.bookings) return exact.bookings;

  const base = getCachedAdminData<{ ok: boolean; bookings: BookingRecord[] }>(
    '/api/admin/bookings?sort=created_desc'
  );
  if (!base?.bookings) return [];
  const q = filters.searchQ.trim().toLowerCase();
  const todayIST = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

  const list = base.bookings.filter((b) => {
    if (filters.status !== 'ALL' && b.bookingStatus !== filters.status) return false;
    if (filters.pay !== 'ALL' && b.paymentStatus !== filters.pay) return false;
    if (filters.exp !== 'ALL' && b.experienceId !== filters.exp) return false;
    if (filters.upcoming && ((b.bookingStatus !== 'Confirmed' && b.bookingStatus !== 'Pending') || (b.endDate || b.date) < todayIST)) {
      return false;
    }
    const endDk = b.endDate || b.date || '';
    if (filters.fromDate && endDk < filters.fromDate) return false;
    if (filters.toDate && (b.date || '') > filters.toDate) return false;
    if (q) {
      const hay = `${b.bookingRef} ${b.guestName} ${b.phone} ${b.email}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (filters.sort === 'date_asc') return [...list].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  if (filters.sort === 'date_desc') return [...list].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  if (filters.sort === 'created_asc') return [...list].sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
  return list;
}

export default function BookingsSection({
  initialBookingRef,
  onClearInitialBookingRef,
  onCloseInitialBookingModal,
  onDataChanged,
  refreshTrigger,
  filterPreset,
}: BookingsSectionProps) {
  const [searchQ, setSearchQ] = useState('');
  const [fromDateFilter, setFromDateFilter] = useState(filterPreset?.fromDate || '');
  const [toDateFilter, setToDateFilter] = useState(filterPreset?.toDate || '');
  const [expFilter, setExpFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<string>(filterPreset?.status || 'ALL');
  const [upcomingOnly, setUpcomingOnly] = useState<boolean>(Boolean(filterPreset?.upcoming));
  const [payFilter, setPayFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState(filterPreset?.sort || 'created_desc');

  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    const p = new URLSearchParams();
    if (filterPreset?.fromDate) p.set('fromDate', filterPreset.fromDate);
    if (filterPreset?.toDate) p.set('toDate', filterPreset.toDate);
    if (filterPreset?.status && filterPreset.status !== 'ALL') p.set('bookingStatus', filterPreset.status);
    if (filterPreset?.upcoming) p.set('upcoming', '1');
    p.set('sort', filterPreset?.sort || 'created_desc');
    return filterBookingsFromCache(p.toString(), {
      searchQ: '',
      fromDate: filterPreset?.fromDate || '',
      toDate: filterPreset?.toDate || '',
      exp: 'ALL',
      status: filterPreset?.status || 'ALL',
      upcoming: Boolean(filterPreset?.upcoming),
      pay: 'ALL',
      sort: filterPreset?.sort || 'created_desc',
    });
  });
  const [exportingCsv, setExportingCsv] = useState(false);
  const todayIST = React.useMemo(
    () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date()),
    []
  );
  const [error, setError] = useState('');
  const [rowFeedback, setRowFeedback] = useState('');
  const [updatingRowRef, setUpdatingRowRef] = useState('');

  const [detailBooking, setDetailBooking] = useState<BookingRecord | null>(null);
  const [openedViaExternalRef, setOpenedViaExternalRef] = useState(false);
  const [detailPayments, setDetailPayments] = useState<PaymentRecord[]>([]);
  const [detailNotes, setDetailNotes] = useState<InternalNoteRecord[]>([]);
  const [detailError, setDetailError] = useState('');
  const [detailFeedback, setDetailFeedback] = useState('');

  const [nextStatus, setNextStatus] = useState<BookingStatus>('Confirmed');
  const [cancelReason, setCancelReason] = useState('');
  const [addPaymentAmt, setAddPaymentAmt] = useState('');
  const [addPaymentMethod, setAddPaymentMethod] = useState('upi');
  const [addPaymentNote, setAddPaymentNote] = useState('');
  const [newInternalNote, setNewInternalNote] = useState('');
  const [savingDetail, setSavingDetail] = useState(false);

  const detailBookingRef = useRef<BookingRecord | null>(null);
  detailBookingRef.current = detailBooking;
  const bookingsListRef = useRef<BookingRecord[]>(bookings);
  bookingsListRef.current = bookings;
  const detailSessionIdRef = useRef(0);
  const activeModalBookingRef = useRef('');
  const nextStatusRef = useRef<BookingStatus>('Confirmed');
  nextStatusRef.current = nextStatus;
  const savingDetailRef = useRef(false);
  savingDetailRef.current = savingDetail;

  const [showManualModal, setShowManualModal] = useState(false);
  const [manualForm, setManualForm] = useState({
    guestName: '',
    phone: '',
    email: '',
    experienceId: 'day-outing',
    date: '',
    daysCount: 1,
    guestCount: 10,
    totalAmount: 15000,
    amountPaid: 7000,
    bookingStatus: 'Confirmed' as BookingStatus,
    paymentMethod: 'cash',
    note: '',
  });
  const [manualError, setManualError] = useState('');
  const [creatingManual, setCreatingManual] = useState(false);

  useEffect(() => {
    if (filterPreset?.requestKey === undefined) return;
    setSearchQ('');
    setFromDateFilter(filterPreset.fromDate || '');
    setToDateFilter(filterPreset.toDate || '');
    setExpFilter('ALL');
    setPayFilter('ALL');
    setStatusFilter(filterPreset.status || 'ALL');
    setUpcomingOnly(Boolean(filterPreset.upcoming));
    setSortBy(filterPreset.sort || 'created_desc');
  }, [
    filterPreset?.requestKey,
    filterPreset?.status,
    filterPreset?.upcoming,
    filterPreset?.fromDate,
    filterPreset?.toDate,
    filterPreset?.sort,
  ]);

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams();
    if (searchQ.trim()) params.set('q', searchQ.trim());
    if (fromDateFilter) params.set('fromDate', fromDateFilter);
    if (toDateFilter) params.set('toDate', toDateFilter);
    if (expFilter !== 'ALL') params.set('experienceId', expFilter);
    if (statusFilter !== 'ALL') params.set('bookingStatus', statusFilter);
    if (upcomingOnly) params.set('upcoming', '1');
    if (payFilter !== 'ALL') params.set('paymentStatus', payFilter);
    params.set('sort', sortBy);
    return params.toString();
  }, [
    searchQ,
    fromDateFilter,
    toDateFilter,
    expFilter,
    statusFilter,
    upcomingOnly,
    payFilter,
    sortBy,
  ]);

  const loadBookings = useCallback(async (silent = false) => {
    setError('');
    const qs = buildQueryString();
    if (!silent) {
      const cachedList = filterBookingsFromCache(qs, {
        searchQ,
        fromDate: fromDateFilter,
        toDate: toDateFilter,
        exp: expFilter,
        status: statusFilter,
        upcoming: upcomingOnly,
        pay: payFilter,
        sort: sortBy,
      });
      if (cachedList.length > 0 || getCachedAdminData('/api/admin/bookings?sort=created_desc')) {
        setBookings(cachedList);
      }
    }
    try {
      const data = await adminFetch<{ ok: boolean; bookings: BookingRecord[] }>(
        `/api/admin/bookings?${qs}`
      );
      setBookings(data.bookings || []);
    } catch (err: any) {
      if (!silent) setError(err?.message || 'Failed to load bookings.');
    }
  }, [
    buildQueryString,
    searchQ,
    fromDateFilter,
    toDateFilter,
    expFilter,
    statusFilter,
    upcomingOnly,
    payFilter,
    sortBy,
  ]);

  useEffect(() => {
    void loadBookings(false);
  }, [loadBookings]);

  const closeDetailModal = useCallback(() => {
    detailSessionIdRef.current += 1;
    activeModalBookingRef.current = '';
    const shouldReturn = openedViaExternalRef;
    setOpenedViaExternalRef(false);
    setDetailBooking(null);
    if (shouldReturn && onCloseInitialBookingModal) {
      onCloseInitialBookingModal();
    }
  }, [openedViaExternalRef, onCloseInitialBookingModal]);

  const openBookingDetail = useCallback(
    async (
      bookingRef: string,
      silent = false,
      previewBooking?: BookingRecord,
      overrideNextStatus?: BookingStatus
    ) => {
      let reqSessionId = detailSessionIdRef.current;
      if (!silent) {
        reqSessionId = ++detailSessionIdRef.current;
        activeModalBookingRef.current = bookingRef;
        setDetailError('');
        setDetailFeedback('');
        setCancelReason('');
        setAddPaymentAmt('');
        setAddPaymentNote('');
        setNewInternalNote('');
      } else if (!detailBookingRef.current || detailBookingRef.current.bookingRef !== bookingRef) {
        return;
      }

      const url = `/api/admin/bookings/${encodeURIComponent(bookingRef)}`;
      if (!silent) {
        const cached = getCachedAdminData<{
          ok: boolean;
          booking: BookingRecord;
          payments: PaymentRecord[];
          notes: InternalNoteRecord[];
        }>(url);

        if (cached?.booking) {
          setDetailBooking(cached.booking);
          setNextStatus(overrideNextStatus || cached.booking.bookingStatus);
          setDetailPayments(cached.payments || []);
          setDetailNotes(cached.notes || []);
        } else if (previewBooking) {
          setDetailBooking(previewBooking);
          setNextStatus(overrideNextStatus || previewBooking.bookingStatus);
          setDetailPayments([]);
          setDetailNotes([]);
        } else {
          const fromList = bookingsListRef.current.find((b) => b.bookingRef === bookingRef);
          if (fromList) {
            setDetailBooking(fromList);
            setNextStatus(overrideNextStatus || fromList.bookingStatus);
            setDetailPayments([]);
            setDetailNotes([]);
          }
        }
      }

      try {
        const data = await adminFetch<{
          ok: boolean;
          booking: BookingRecord;
          payments: PaymentRecord[];
          notes: InternalNoteRecord[];
        }>(url);
        if (detailSessionIdRef.current !== reqSessionId || activeModalBookingRef.current !== bookingRef) {
          return;
        }
        if (silent && (!detailBookingRef.current || detailBookingRef.current.bookingRef !== bookingRef)) {
          return;
        }
        const prevOpen = detailBookingRef.current;
        const userEditedDropdown =
          silent &&
          prevOpen &&
          prevOpen.bookingRef === bookingRef &&
          nextStatusRef.current !== prevOpen.bookingStatus;
        setDetailBooking(data.booking);
        if (overrideNextStatus) {
          setNextStatus(overrideNextStatus);
        } else if (!userEditedDropdown && !savingDetailRef.current) {
          setNextStatus(data.booking.bookingStatus);
        }
        setDetailPayments(data.payments || []);
        setDetailNotes(data.notes || []);
      } catch (err: any) {
        if (!silent && detailSessionIdRef.current === reqSessionId && activeModalBookingRef.current === bookingRef) {
          setDetailError(err?.message || 'Failed to load booking details.');
        }
      }
    },
    []
  );

  useEffect(() => {
    if (refreshTrigger) {
      void loadBookings(true);
      if (detailBookingRef.current?.bookingRef && !savingDetailRef.current) {
        void openBookingDetail(detailBookingRef.current.bookingRef, true);
      }
    }
  }, [refreshTrigger, loadBookings, openBookingDetail]);

  const onClearInitialBookingRefLatest = useRef(onClearInitialBookingRef);
  onClearInitialBookingRefLatest.current = onClearInitialBookingRef;

  useEffect(() => {
    if (initialBookingRef) {
      setOpenedViaExternalRef(true);
      openBookingDetail(initialBookingRef);
      if (onClearInitialBookingRefLatest.current) onClearInitialBookingRefLatest.current();
    }
  }, [initialBookingRef, openBookingDetail]);

  const handleUpdateBooking = async (payload: Record<string, any>, successMsg: string) => {
    if (!detailBooking) return;
    setSavingDetail(true);
    setDetailError('');
    setDetailFeedback('');
    try {
      const res = await adminFetch<{
        ok: boolean;
        booking?: BookingRecord;
        cancellationEmail?: { sent?: boolean; recipient?: string; error?: string };
      }>(`/api/admin/bookings/${encodeURIComponent(detailBooking.bookingRef)}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      const emailSuffix =
        payload.bookingStatus === 'Cancelled'
          ? res.cancellationEmail?.sent
            ? ` Cancellation & refund instructions email sent to ${res.cancellationEmail.recipient}.`
            : res.cancellationEmail?.error
            ? ` (Customer email not sent: ${res.cancellationEmail.error})`
            : ''
          : '';
      setDetailFeedback(`${successMsg}${emailSuffix}`);
      if (res.booking) {
        setDetailBooking(res.booking);
        setNextStatus(res.booking.bookingStatus);
        setBookings((prev) =>
          prev.map((row) => (row.bookingRef === res.booking!.bookingRef ? res.booking! : row))
        );
      }
      void openBookingDetail(detailBooking.bookingRef, true);
      void loadBookings(true);
      if (onDataChanged) void onDataChanged();
    } catch (err: any) {
      setDetailError(err?.message || 'Failed to update booking.');
    } finally {
      setSavingDetail(false);
    }
  };

  const handleQuickRowStatus = async (booking: BookingRecord, targetStatus: BookingStatus) => {
    if (targetStatus === booking.bookingStatus) return;
    if (targetStatus === 'Cancelled') {
      setOpenedViaExternalRef(false);
      await openBookingDetail(booking.bookingRef, false, booking, 'Cancelled');
      return;
    }

    setUpdatingRowRef(booking.bookingRef);
    setError('');
    setRowFeedback('');
    // Optimistically update status in table immediately
    setBookings((prev) =>
      prev.map((row) =>
        row.bookingRef === booking.bookingRef ? { ...row, bookingStatus: targetStatus } : row
      )
    );
    try {
      const res = await adminFetch<{ ok: boolean; booking?: BookingRecord }>(
        `/api/admin/bookings/${encodeURIComponent(booking.bookingRef)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ bookingStatus: targetStatus }),
        }
      );
      if (res.booking) {
        setBookings((prev) =>
          prev.map((row) => (row.bookingRef === booking.bookingRef ? res.booking! : row))
        );
      }
      setRowFeedback(`Booking ${booking.bookingRef} status updated to ${targetStatus}.`);
      void loadBookings(true);
      if (onDataChanged) void onDataChanged();
    } catch (err: any) {
      // Roll back optimistic status change on failure
      setBookings((prev) =>
        prev.map((row) =>
          row.bookingRef === booking.bookingRef
            ? { ...row, bookingStatus: booking.bookingStatus }
            : row
        )
      );
      setError(err?.message || 'Failed to update booking status.');
    } finally {
      setUpdatingRowRef('');
    }
  };

  const handleCreateManualBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setManualError('');
    if (!manualForm.date) {
      setManualError('Please select a check-in date.');
      return;
    }
    if (manualForm.date < todayIST) {
      setManualError('Check-in date cannot be in the past.');
      return;
    }
    if (manualForm.amountPaid > manualForm.totalAmount) {
      setManualError('Amount Paid cannot exceed Total Amount.');
      return;
    }
    setCreatingManual(true);
    try {
      const res = await adminFetch<{ ok: boolean; booking?: BookingRecord }>('/api/admin/bookings', {
        method: 'POST',
        body: JSON.stringify(manualForm),
      });
      setShowManualModal(false);
      if (res.booking) {
        setBookings((prev) => [res.booking!, ...prev]);
        setRowFeedback(`Manual booking ${res.booking.bookingRef} created.`);
      }
      setManualForm({
        guestName: '',
        phone: '',
        email: '',
        experienceId: 'day-outing',
        date: '',
        daysCount: 1,
        guestCount: 10,
        totalAmount: 15000,
        amountPaid: 7000,
        bookingStatus: 'Confirmed',
        paymentMethod: 'cash',
        note: '',
      });
      void loadBookings(true);
      if (onDataChanged) void onDataChanged();
    } catch (err: any) {
      setManualError(err?.message || 'Could not create manual booking.');
    } finally {
      setCreatingManual(false);
    }
  };

  const expBasePrice: Record<string, number> = {
    'day-outing': 15000,
    celebrations: 50000,
    'overnight-stay': 22000,
  };

  return (
    <div className="space-y-4 text-[14px]">
      {/* Filter & Actions Card */}
      <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:flex-1 min-w-0 sm:min-w-[230px]">
            <Search className="size-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search by customer name, booking ID, or phone..."
              className="w-full h-11 sm:h-10 pl-10 pr-3 border border-[#E5E5E5] focus:border-[#253775] focus:ring-4 focus:ring-[#253775]/10 rounded-lg bg-[#FFFFFF] text-[13.5px] text-[#20242B] outline-none transition-all"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 shrink-0 w-full sm:w-auto">
            <button
              type="button"
              disabled={exportingCsv}
              onClick={async () => {
                setError('');
                setExportingCsv(true);
                try {
                  await downloadAdminCsv(
                    `/api/admin/bookings/export?${buildQueryString()}`,
                    `gvk-bookings-${todayIST}.csv`
                  );
                } catch (err: any) {
                  setError(err?.message || 'Failed to export bookings CSV.');
                } finally {
                  setExportingCsv(false);
                }
              }}
              className="w-full sm:w-auto h-11 sm:h-10 px-4 border border-[#E5E5E5] hover:border-[#253775] text-[#20242B] text-[14px] sm:text-[13.5px] font-medium rounded-lg inline-flex items-center justify-center gap-1.5 bg-[#FFFFFF] hover:bg-[#F5F5F5] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <Download className="size-4 text-[#253775]" />
              <span>{exportingCsv ? 'Exporting...' : 'Export CSV'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setManualError('');
                setShowManualModal(true);
              }}
              className="w-full sm:w-auto h-11 sm:h-10 px-4 bg-[#253775] hover:bg-[#1D2B5C] text-[#FFFFFF] text-[14px] sm:text-[13.5px] font-medium rounded-lg cursor-pointer inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors"
            >
              <Plus className="size-4" />
              <span>Add Manual Booking</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 items-center">
          <AdminDateRangePicker
            fromDate={fromDateFilter}
            toDate={toDateFilter}
            onChange={({ fromDate, toDate }) => {
              setFromDateFilter(fromDate);
              setToDateFilter(toDate);
            }}
            placeholder="Filter by period"
            ariaLabel="Filter by booking date period"
          />

          <AdminSelect
            value={expFilter}
            onChange={(e) => setExpFilter(e.target.value)}
            aria-label="Filter by experience type"
          >
            <option value="ALL">All Experiences</option>
            <option value="day-outing">Day Outing</option>
            <option value="celebrations">Birthdays &amp; Celebrations</option>
            <option value="overnight-stay">Overnight Stay</option>
          </AdminSelect>

          <AdminSelect
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by booking status"
          >
            <option value="ALL">All Booking Statuses</option>
            {BOOKING_STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </AdminSelect>

          <AdminSelect
            value={payFilter}
            onChange={(e) => setPayFilter(e.target.value)}
            aria-label="Filter by payment status"
          >
            <option value="ALL">All Payment Statuses</option>
            {PAYMENT_STATUS_OPTIONS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </AdminSelect>

          <AdminSelect
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort bookings"
          >
            <option value="created_desc">Newest Created First</option>
            <option value="date_asc">Stay Date: Earliest First</option>
            <option value="date_desc">Stay Date: Latest First</option>
            <option value="created_asc">Oldest Created First</option>
          </AdminSelect>
        </div>

        {(upcomingOnly ||
          statusFilter !== 'ALL' ||
          payFilter !== 'ALL' ||
          expFilter !== 'ALL' ||
          fromDateFilter ||
          toDateFilter ||
          sortBy !== 'created_desc' ||
          searchQ.trim()) && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#E5E5E5]">
            <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
              <span className="font-medium text-[#737373]">Active Filter:</span>
              {upcomingOnly && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#253775]/35 bg-[#FFFFFF] text-[#253775] font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#253775]" />
                  Upcoming Bookings (Active Stays ≥ Today IST)
                </span>
              )}
              {(fromDateFilter || toDateFilter) && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#253775]/35 bg-[#FFFFFF] text-[#253775] font-medium">
                  Period:{' '}
                  {fromDateFilter && toDateFilter
                    ? fromDateFilter === toDateFilter
                      ? formatShortDate(fromDateFilter)
                      : `${formatShortDate(fromDateFilter)} – ${formatShortDate(toDateFilter)}`
                    : fromDateFilter
                    ? `From ${formatShortDate(fromDateFilter)}`
                    : `Until ${formatShortDate(toDateFilter)}`}
                </span>
              )}
              {expFilter !== 'ALL' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#253775]/35 bg-[#FFFFFF] text-[#253775] font-medium">
                  Experience: {expFilter}
                </span>
              )}
              {searchQ.trim() && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#E5E5E5] bg-[#F5F5F5] text-[#20242B] font-medium">
                  Search: &ldquo;{searchQ.trim()}&rdquo;
                </span>
              )}
              {statusFilter !== 'ALL' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#253775]/35 bg-[#FFFFFF] text-[#253775] font-medium">
                  Status: {statusFilter}
                </span>
              )}
              {payFilter !== 'ALL' && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border border-[#E5E5E5] bg-[#F5F5F5] text-[#20242B] font-medium">
                  Payment: {payFilter}
                </span>
              )}
              <span className="text-[#737373] tabular-nums">({bookings.length} matching)</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearchQ('');
                setFromDateFilter('');
                setToDateFilter('');
                setExpFilter('ALL');
                setStatusFilter('ALL');
                setUpcomingOnly(false);
                setPayFilter('ALL');
                setSortBy('created_desc');
              }}
              className="text-[12.5px] font-medium text-[#253775] hover:underline cursor-pointer"
            >
              Show All Bookings
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="p-3.5 bg-[#FFF5F5] border border-[#FF0008]/30 rounded-lg text-[#FF0008] text-[13px] font-medium">
          {error}
        </div>
      )}
      {rowFeedback && (
        <div className="p-3.5 bg-[#F0FDF4] border border-[#16A34A]/30 rounded-lg text-[#16A34A] text-[13px] font-medium flex items-center gap-2">
          <CheckCircle2 className="size-4 shrink-0" />
          <span>{rowFeedback}</span>
        </div>
      )}

      {/* Responsive Mobile Cards (clear 3-zone hierarchy, fits inside mobile viewport) */}
      <div className="md:hidden space-y-4">
        {bookings.length === 0 ? (
          <div className="bg-[#FFFFFF] border-[1.5px] border-[#CBD5E1] rounded-xl py-10 px-4 text-center text-[13px] text-[#737373]">
            No bookings match the selected filters.
          </div>
        ) : (
          bookings.map((b) => {
            const cardAccentStroke =
              b.bookingStatus === 'Confirmed'
                ? 'border-l-[#16A34A]'
                : b.bookingStatus === 'Pending'
                ? 'border-l-[#D97706]'
                : b.bookingStatus === 'Cancelled'
                ? 'border-l-[#EF4444]'
                : 'border-l-[#253775]';
            return (
            <div
              key={b.bookingRef || b._id}
              className={`bg-[#FFFFFF] border-[1.5px] border-[#CBD5E1] border-l-4 ${cardAccentStroke} rounded-xl p-4 shadow-[0_2px_8px_rgba(15,23,42,0.06)] space-y-3`}
            >
              {/* Zone 1: Booking ID + Status Pill */}
              <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#F0F0F0]">
                <div className="min-w-0">
                  <div className="font-mono text-[13px] font-bold text-[#253775] truncate">
                    {b.bookingRef}
                  </div>
                  <div className="text-[11px] text-[#737373] mt-0.5">
                    Booked on {formatShortDate(b.createdAt)}
                  </div>
                </div>
                <div className="shrink-0">
                  <AdminSelect
                    aria-label={`Change status for ${b.bookingRef}`}
                    value={b.bookingStatus}
                    disabled={updatingRowRef === b.bookingRef}
                    onChange={(e) => handleQuickRowStatus(b, e.target.value as BookingStatus)}
                    triggerVariant="pill"
                    optionStyles={BOOKING_STATUS_SELECT_STYLES}
                  >
                    {BOOKING_STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </AdminSelect>
                </div>
              </div>

              {/* Zone 2: Guest Identity */}
              <div className="min-w-0 space-y-0.5">
                <div className="font-semibold text-[15px] text-[#20242B] truncate">
                  {b.guestName}
                </div>
                <div className="text-[12.5px] text-[#525252] flex flex-col gap-0.5 break-all">
                  <span className="tabular-nums">{b.phone}</span>
                  {b.email && <span className="text-[#737373]">{b.email}</span>}
                </div>
              </div>

              {/* Zone 3: Labeled Stay & Payment Summary */}
              <div className="grid grid-cols-2 gap-3 bg-[#F9FAFB] border border-[#EBEBEB] rounded-lg p-3 text-[12px]">
                <div className="min-w-0 space-y-1">
                  <div className="text-[10.5px] uppercase tracking-[0.04em] font-semibold text-[#737373]">
                    Stay Details
                  </div>
                  <div className="font-semibold text-[#20242B] truncate">
                    {b.experienceTitle}
                  </div>
                  <div className="text-[#525252]">
                    {formatShortDate(b.date)}
                    {b.daysCount > 1 ? ` – ${formatShortDate(b.endDate)}` : ''}
                  </div>
                  <div className="text-[11px] text-[#737373]">
                    {b.guestCount} Guests · {b.duration}
                  </div>
                </div>

                <div className="text-right space-y-1">
                  <div className="text-[10.5px] uppercase tracking-[0.04em] font-semibold text-[#737373]">
                    Payment
                  </div>
                  <div className="font-bold text-[#20242B] tabular-nums text-[13.5px]">
                    {formatINR(b.totalAmount)}
                  </div>
                  <div className="text-[11.5px] font-semibold text-[#16A34A] tabular-nums">
                    Paid: {formatINR(b.amountPaid)}
                  </div>
                  <div className="text-[11px] text-[#737373] tabular-nums">
                    Bal: {formatINR(b.remainingAmount)}
                  </div>
                  <div className="pt-0.5">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10.5px] font-medium border whitespace-nowrap ${
                        statusBadge[b.paymentStatus] || ''
                      }`}
                    >
                      {b.paymentStatus}
                    </span>
                  </div>
                </div>
              </div>

              {/* Zone 4: Contact & Primary Tap Target */}
              <div className="space-y-2">
                <ContactActionButtons
                  phone={b.phone}
                  email={b.email}
                  name={b.guestName}
                  variant="mobile"
                />
                <button
                  type="button"
                  onClick={() => {
                    setOpenedViaExternalRef(false);
                    openBookingDetail(b.bookingRef, false, b);
                  }}
                  className="w-full py-2 px-3 border border-[#E5E5E5] hover:border-[#253775] text-[#253775] rounded-lg text-[12.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer bg-[#FFFFFF] hover:bg-[#F5F7FF] transition-colors"
                >
                  <Eye className="size-3.5" />
                  <span>View &amp; Manage Booking</span>
                </button>
              </div>
            </div>
            );
          })
        )}
      </div>

      {/* Modern Data Table (Desktop / Tablet) */}
      <div className="hidden md:block bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead className="bg-[#F5F5F5]/80 border-b border-[#E5E5E5] text-[11.5px] uppercase tracking-[0.04em] font-semibold text-[#737373]">
              <tr>
                <th className="py-3 px-2">Booking ID</th>
                <th className="py-3 px-2">Customer</th>
                <th className="py-3 px-2">Experience</th>
                <th className="py-3 px-2">Date</th>
                <th className="py-3 px-2">Guests</th>
                <th className="py-3 px-2">Total</th>
                <th className="py-3 px-2">Paid / Bal</th>
                <th className="py-3 px-2">Payment</th>
                <th className="py-3 px-2">Status</th>
                <th className="py-3 px-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="align-middle">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-[#737373]">
                    No bookings match the selected filters.
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.bookingRef || b._id} className="border-b border-[#E5E5E5] last:border-b-0 hover:bg-[#F5F5F5]/70 transition-colors">
                    <td className="py-3 px-2 font-mono text-[12px] font-semibold text-[#253775]">
                      {b.bookingRef}
                      <div className="text-[11px] font-sans font-normal text-[#737373]">
                        {formatShortDate(b.createdAt)}
                      </div>
                    </td>
                    <td className="py-3 px-2 max-w-[155px]">
                      <div className="font-medium text-[#20242B] truncate">{b.guestName}</div>
                      <div className="text-[11.5px] text-[#737373]">{b.phone}</div>
                      <div className="text-[11px] text-[#737373] truncate">{b.email}</div>
                      <ContactActionButtons
                        phone={b.phone}
                        email={b.email}
                        name={b.guestName}
                        variant="table"
                        className="mt-1.5"
                      />
                    </td>
                    <td className="py-3 px-2 max-w-[120px] text-[#20242B]">
                      <div className="truncate font-medium">{b.experienceTitle}</div>
                      <div className="text-[11.5px] text-[#737373] truncate">{b.duration}</div>
                    </td>
                    <td className="py-3 px-2 text-[#20242B] text-[12.5px]">
                      <div>{formatShortDate(b.date)}</div>
                      {b.daysCount > 1 && (
                        <div className="text-[11px] text-[#737373]">to {formatShortDate(b.endDate)}</div>
                      )}
                    </td>
                    <td className="py-3 px-2 tabular-nums text-[#20242B]">{b.guestCount}</td>
                    <td className="py-3 px-2 whitespace-nowrap font-semibold tabular-nums text-[#20242B]">
                      {formatINR(b.totalAmount)}
                    </td>
                    <td className="py-3 px-2 whitespace-nowrap tabular-nums">
                      <div className="font-semibold text-[#16A34A]">{formatINR(b.amountPaid)}</div>
                      <div className="text-[11px] text-[#737373]">Bal: {formatINR(b.remainingAmount)}</div>
                    </td>
                    <td className="py-3 px-2">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap ${
                          statusBadge[b.paymentStatus] || ''
                        }`}
                      >
                        {b.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <AdminSelect
                        aria-label={`Change status for ${b.bookingRef}`}
                        value={b.bookingStatus}
                        disabled={updatingRowRef === b.bookingRef}
                        onChange={(e) => handleQuickRowStatus(b, e.target.value as BookingStatus)}
                        triggerVariant="pill"
                        optionStyles={BOOKING_STATUS_SELECT_STYLES}
                      >
                        {BOOKING_STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </AdminSelect>
                    </td>
                    <td className="py-3 px-2 whitespace-nowrap text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenedViaExternalRef(false);
                          openBookingDetail(b.bookingRef, false, b);
                        }}
                        className="px-2.5 py-1.5 border border-[#E5E5E5] hover:border-[#253775] text-[#20242B] rounded-lg text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer bg-[#FFFFFF] hover:bg-[#F5F5F5] transition-colors"
                      >
                        <Eye className="size-3.5 text-[#253775]" />
                        <span>Manage</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Detail Modal */}
      {detailBooking && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl max-w-[780px] w-full max-h-[90vh] flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
              <div>
                <p className="text-[12px] font-medium text-[#253775]">Booking Record</p>
                <h3 className="text-[18px] font-semibold text-[#20242B]">
                  {detailBooking.bookingRef} · {detailBooking.guestName}
                </h3>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  closeDetailModal();
                }}
                className="p-1.5 text-[#737373] hover:text-[#20242B] rounded-lg hover:bg-[#F5F5F5] cursor-pointer"
                aria-label="Close booking details"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-[14px]">
                {detailError && (
                  <div className="p-3 bg-[#FFF5F5] border border-[#FF0008]/30 rounded-lg text-[#FF0008] flex items-start gap-2 text-[13px]">
                    <AlertCircle className="size-4 shrink-0 mt-0.5" />
                    <span>{detailError}</span>
                  </div>
                )}
                {detailFeedback && (
                  <div className="p-3 bg-[#F0FDF4] border border-[#16A34A]/30 rounded-lg text-[#16A34A] flex items-center gap-2 text-[13px]">
                    <CheckCircle2 className="size-4 shrink-0" />
                    <span>{detailFeedback}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-[#F5F5F5] border border-[#E5E5E5]">
                  <div>
                    <div className="text-[12px] font-medium text-[#737373]">Customer</div>
                    <div className="font-semibold text-[#20242B] mt-0.5">{detailBooking.guestName}</div>
                    <div className="text-[#20242B] text-[13px]">{detailBooking.phone}</div>
                    <div className="text-[#737373] text-[12.5px]">{detailBooking.email}</div>
                    <ContactActionButtons
                      phone={detailBooking.phone}
                      email={detailBooking.email}
                      name={detailBooking.guestName}
                      variant="table"
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <div className="text-[12px] font-medium text-[#737373]">Reservation</div>
                    <div className="font-semibold text-[#20242B] mt-0.5">{detailBooking.experienceTitle}</div>
                    <div className="text-[#20242B] text-[13px]">
                      {formatShortDate(detailBooking.date)}{' '}
                      {detailBooking.daysCount > 1 ? `→ ${formatShortDate(detailBooking.endDate)}` : ''}
                    </div>
                    <div className="text-[#737373] text-[12.5px]">
                      {detailBooking.duration} · {detailBooking.guestCount} Guests · Source: {detailBooking.source}
                    </div>
                  </div>
                  <div>
                    <div className="text-[12px] font-medium text-[#737373]">Financial Summary</div>
                    <div className="font-semibold text-[#20242B] mt-0.5">
                      Total: {formatINR(detailBooking.totalAmount)}
                    </div>
                    <div className="text-[#16A34A] font-medium text-[13px]">
                      Paid: {formatINR(detailBooking.amountPaid)} ({detailBooking.paymentStatus})
                    </div>
                    <div className="text-[#737373] text-[13px]">
                      Remaining: {formatINR(detailBooking.remainingAmount)}
                    </div>
                  </div>
                </div>

                {detailBooking.cancellationReason && (
                  <div className="p-3.5 rounded-lg bg-[#FFF5F5] border border-[#FF0008]/30 text-[#FF0008] text-[13px]">
                    <strong>Cancellation Reason:</strong> {detailBooking.cancellationReason}{' '}
                    {detailBooking.cancelledBy ? `(by ${detailBooking.cancelledBy})` : ''}
                  </div>
                )}

                <div className="border border-[#E5E5E5] rounded-xl p-4 space-y-3">
                  <h4 className="text-[15px] font-semibold text-[#20242B]">
                    Update Booking Status
                  </h4>
                  <div className="flex flex-wrap items-center gap-2">
                    <AdminSelect
                      aria-label="Update booking status"
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value as BookingStatus)}
                      wrapperClassName="w-44"
                      optionStyles={BOOKING_STATUS_SELECT_STYLES}
                    >
                      {BOOKING_STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </AdminSelect>

                    {nextStatus !== 'Cancelled' ? (
                      <button
                        type="button"
                        disabled={savingDetail || nextStatus === detailBooking.bookingStatus}
                        onClick={() =>
                          handleUpdateBooking(
                            { bookingStatus: nextStatus },
                            `Booking status updated to ${nextStatus}.`
                          )
                        }
                        className="px-4 py-2 bg-[#253775] hover:bg-[#1D2B5C] disabled:opacity-50 text-[#FFFFFF] text-[14px] font-medium rounded-lg cursor-pointer"
                      >
                        Save Status
                      </button>
                    ) : detailBooking.bookingStatus === 'Cancelled' ? (
                      <p className="w-full text-[13px] text-[#737373] pt-1">
                        This booking is already cancelled. Select another status above to update it.
                      </p>
                    ) : (
                      <div className="w-full space-y-2.5 pt-2 border-t border-[#E5E5E5]">
                        <input
                          type="text"
                          value={cancelReason}
                          onChange={(e) => setCancelReason(e.target.value)}
                          placeholder="Required cancellation reason (e.g. Customer requested reschedule)"
                          className="w-full border border-[#E5E5E5] focus:border-[#FF0008] rounded-lg px-3 py-2 text-[14px] bg-[#F5F5F5] outline-none"
                        />
                        <button
                          type="button"
                          disabled={savingDetail || cancelReason.trim().length < 3}
                          onClick={() =>
                            handleUpdateBooking(
                              {
                                bookingStatus: 'Cancelled',
                                cancellationReason: cancelReason.trim(),
                              },
                              'Booking cancelled cleanly and future dates released.'
                            )
                          }
                          className="px-4 py-2 bg-[#FF0008] hover:bg-[#D90007] disabled:opacity-50 text-[#FFFFFF] text-[14px] font-medium rounded-lg cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <Ban className="size-4" />
                          <span>Confirm Cancellation</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {detailBooking.remainingAmount > 0 && detailBooking.bookingStatus !== 'Cancelled' && (
                  <div className="border border-[#E5E5E5] rounded-xl p-4 space-y-3">
                    <h4 className="text-[15px] font-semibold text-[#20242B] flex items-center gap-2">
                      <CreditCard className="size-4 text-[#253775]" />
                      <span>Record Balance Payment</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input
                        type="number"
                        min={1}
                        max={detailBooking.remainingAmount}
                        value={addPaymentAmt}
                        onChange={(e) => setAddPaymentAmt(e.target.value)}
                        placeholder={`Max ₹${detailBooking.remainingAmount}`}
                        className="h-10 border border-[#E5E5E5] rounded-lg px-3 text-[13.5px] bg-[#FFFFFF]"
                      />
                      <AdminSelect
                        value={addPaymentMethod}
                        onChange={(e) => setAddPaymentMethod(e.target.value)}
                      >
                        <option value="upi">UPI</option>
                        <option value="cash">Cash at Resort</option>
                        <option value="card">Card</option>
                        <option value="netbanking">Bank Transfer</option>
                      </AdminSelect>
                      <input
                        type="text"
                        value={addPaymentNote}
                        onChange={(e) => setAddPaymentNote(e.target.value)}
                        placeholder="Receipt / note"
                        className="h-10 border border-[#E5E5E5] rounded-lg px-3 text-[13.5px] bg-[#FFFFFF]"
                      />
                      <button
                        type="button"
                        disabled={
                          savingDetail ||
                          !Number.isFinite(Number(addPaymentAmt)) ||
                          Number(addPaymentAmt) <= 0 ||
                          Number(addPaymentAmt) > detailBooking.remainingAmount
                        }
                        onClick={() => {
                          const amt = Number(addPaymentAmt);
                          if (!Number.isFinite(amt) || amt <= 0) {
                            setDetailError('Payment amount must be greater than 0.');
                            return;
                          }
                          if (amt > detailBooking.remainingAmount) {
                            setDetailError(`Payment amount cannot exceed ₹${detailBooking.remainingAmount.toLocaleString('en-IN')}.`);
                            return;
                          }
                          void handleUpdateBooking(
                            {
                              recordPayment: {
                                amount: amt,
                                method: addPaymentMethod,
                                note: addPaymentNote || 'Balance collected',
                              },
                            },
                            `Recorded payment of ${formatINR(amt)}.`
                          );
                        }}
                        className="h-10 px-3 bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 disabled:cursor-not-allowed text-[#FFFFFF] text-[13.5px] font-medium rounded-lg cursor-pointer inline-flex items-center justify-center"
                      >
                        Record Payment
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="border border-[#E5E5E5] rounded-xl p-4">
                    <h4 className="font-semibold text-[#20242B] text-[14px] mb-2">
                      Payment Transactions ({detailPayments.length})
                    </h4>
                    {detailPayments.length === 0 ? (
                      <p className="text-[13px] text-[#737373]">No payment transactions recorded.</p>
                    ) : (
                      <div className="space-y-2 max-h-[160px] overflow-y-auto">
                        {detailPayments.map((p) => (
                          <div key={p.paymentId} className="p-2.5 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] text-[13px]">
                            <div className="flex justify-between font-medium">
                              <span className={p.type === 'refund' ? 'text-[#FF0008]' : 'text-[#16A34A]'}>
                                {p.type === 'refund' ? '-' : '+'}
                                {formatINR(p.amount)} ({p.method})
                              </span>
                              <span className="font-mono text-[11.5px] text-[#737373]">{p.transactionId}</span>
                            </div>
                            <div className="text-[12px] text-[#737373] mt-0.5">
                              {p.note} · {formatDateTimeIST(p.createdAt)}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="border border-[#E5E5E5] rounded-xl p-4 space-y-2">
                    <h4 className="font-semibold text-[#20242B] text-[14px]">Internal Notes</h4>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newInternalNote}
                        onChange={(e) => setNewInternalNote(e.target.value)}
                        placeholder="Add staff note..."
                        className="flex-1 border border-[#E5E5E5] rounded-lg px-2.5 py-1.5 text-[13px] bg-[#F5F5F5]"
                      />
                      <button
                        type="button"
                        disabled={savingDetail || !newInternalNote.trim()}
                        onClick={() =>
                          handleUpdateBooking({ internalNote: newInternalNote.trim() }, 'Internal note saved.')
                        }
                        className="px-3 py-1.5 bg-[#253775] text-[#FFFFFF] text-[13px] font-medium rounded-lg cursor-pointer disabled:opacity-50"
                      >
                        Add
                      </button>
                    </div>
                    <div className="space-y-1.5 max-h-[120px] overflow-y-auto">
                      {detailNotes.map((n) => (
                        <div key={n.noteId} className="p-2 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] text-[13px]">
                          <p className="text-[#20242B]">{n.content}</p>
                          <p className="text-[11.5px] text-[#737373]">
                            {n.authorUsername} · {formatDateTimeIST(n.createdAt)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
          </div>
        </div>
      )}

      {/* Manual Booking Modal */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl max-w-[580px] w-full max-h-[90vh] flex flex-col shadow-2xl">
            <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
              <h3 className="text-[18px] font-semibold text-[#20242B]">
                Add Manual Booking
              </h3>
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                className="p-1.5 text-[#737373] hover:text-[#20242B] rounded-lg hover:bg-[#F5F5F5] cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>
            <form onSubmit={handleCreateManualBooking} className="p-6 overflow-y-auto space-y-3.5 text-[14px]">
              {manualError && (
                <div className="p-3 bg-[#FFF5F5] border border-[#FF0008]/30 text-[#FF0008] rounded-lg text-[13px]">
                  {manualError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13px] font-medium mb-1">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={manualForm.guestName}
                    onChange={(e) => setManualForm({ ...manualForm, guestName: e.target.value })}
                    className="w-full h-10 border border-[#E5E5E5] focus:border-[#253775] rounded-lg px-3 bg-[#FFFFFF] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={manualForm.phone}
                    onChange={(e) => setManualForm({ ...manualForm, phone: e.target.value })}
                    placeholder="10-digit mobile"
                    className="w-full h-10 border border-[#E5E5E5] focus:border-[#253775] rounded-lg px-3 bg-[#FFFFFF] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13px] font-medium mb-1">Email Address</label>
                  <input
                    type="email"
                    value={manualForm.email}
                    onChange={(e) => setManualForm({ ...manualForm, email: e.target.value })}
                    className="w-full h-10 border border-[#E5E5E5] focus:border-[#253775] rounded-lg px-3 bg-[#FFFFFF] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium mb-1">Experience Type</label>
                  <AdminSelect
                    value={manualForm.experienceId}
                    onChange={(e) => {
                      const id = e.target.value;
                      const unit = expBasePrice[id] || 15000;
                      setManualForm({
                        ...manualForm,
                        experienceId: id,
                        totalAmount: unit * manualForm.daysCount,
                      });
                    }}
                  >
                    <option value="day-outing">Day Outing (₹15,000)</option>
                    <option value="celebrations">Birthdays &amp; Celebrations (₹50,000)</option>
                    <option value="overnight-stay">Overnight Stay (₹22,000)</option>
                  </AdminSelect>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div>
                  <label className="block text-[13px] font-medium mb-1">Check-in Date *</label>
                  <AdminDatePicker
                    required
                    value={manualForm.date}
                    onChange={(dateVal) => setManualForm({ ...manualForm, date: dateVal })}
                    minDate={todayIST}
                    placeholder="Select check-in date"
                    ariaLabel="Check-in Date"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium mb-1">Days</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={manualForm.daysCount || ''}
                    onChange={(e) => {
                      const raw = e.target.value;
                      const days = raw === '' ? 0 : Math.min(30, Math.max(1, Number(raw) || 1));
                      const unit = expBasePrice[manualForm.experienceId] || 15000;
                      setManualForm({
                        ...manualForm,
                        daysCount: days,
                        totalAmount: unit * Math.max(1, days),
                      });
                    }}
                    onBlur={() => {
                      if (!manualForm.daysCount || manualForm.daysCount < 1) {
                        const unit = expBasePrice[manualForm.experienceId] || 15000;
                        setManualForm((f) => ({ ...f, daysCount: 1, totalAmount: unit }));
                      }
                    }}
                    className="w-full h-10 border border-[#E5E5E5] focus:border-[#253775] rounded-lg px-3 bg-[#FFFFFF] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium mb-1">Guests</label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={manualForm.guestCount || ''}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setManualForm({
                        ...manualForm,
                        guestCount: raw === '' ? 0 : Math.min(500, Math.max(1, Number(raw) || 1)),
                      });
                    }}
                    onBlur={() => {
                      if (!manualForm.guestCount || manualForm.guestCount < 1) {
                        setManualForm((f) => ({ ...f, guestCount: 1 }));
                      }
                    }}
                    className="w-full h-10 border border-[#E5E5E5] focus:border-[#253775] rounded-lg px-3 bg-[#FFFFFF] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[13px] font-medium mb-1">Total Amount (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={manualForm.totalAmount === 0 ? '' : manualForm.totalAmount}
                    onChange={(e) =>
                      setManualForm({
                        ...manualForm,
                        totalAmount: e.target.value === '' ? 0 : Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    placeholder="0"
                    className="w-full h-10 border border-[#E5E5E5] rounded-lg px-3 bg-[#FFFFFF] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium mb-1">Amount Paid (₹)</label>
                  <input
                    type="number"
                    min={0}
                    max={manualForm.totalAmount}
                    value={manualForm.amountPaid === 0 ? '' : manualForm.amountPaid}
                    onChange={(e) =>
                      setManualForm({
                        ...manualForm,
                        amountPaid: e.target.value === '' ? 0 : Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    placeholder="0"
                    className="w-full h-10 border border-[#E5E5E5] rounded-lg px-3 bg-[#FFFFFF] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-medium mb-1">Payment Method</label>
                  <AdminSelect
                    value={manualForm.paymentMethod}
                    onChange={(e) =>
                      setManualForm({ ...manualForm, paymentMethod: e.target.value })
                    }
                  >
                    <option value="cash">Cash at Resort</option>
                    <option value="upi">UPI</option>
                    <option value="card">Card</option>
                    <option value="netbanking">Bank Transfer</option>
                  </AdminSelect>
                </div>
                <div>
                  <label className="block text-[13px] font-medium mb-1">Booking Status</label>
                  <AdminSelect
                    value={manualForm.bookingStatus}
                    onChange={(e) =>
                      setManualForm({ ...manualForm, bookingStatus: e.target.value as BookingStatus })
                    }
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Pending">Pending</option>
                  </AdminSelect>
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium mb-1">Internal Note (optional)</label>
                <input
                  type="text"
                  value={manualForm.note}
                  onChange={(e) => setManualForm({ ...manualForm, note: e.target.value })}
                  placeholder="Walk-in / direct phone reservation"
                  className="w-full border border-[#E5E5E5] rounded-lg px-3 py-2 bg-[#F5F5F5]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  className="px-4 py-2 border border-[#E5E5E5] rounded-lg text-[14px] font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingManual}
                  className="px-5 py-2 bg-[#253775] hover:bg-[#1D2B5C] text-[#FFFFFF] text-[14px] font-medium rounded-lg cursor-pointer disabled:opacity-60"
                >
                  {creatingManual ? 'Saving...' : 'Create Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
