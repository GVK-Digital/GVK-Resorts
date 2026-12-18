import React from 'react';
import {
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  XCircle,
  Ban,
  MessageSquareDot,
  Users,
  ArrowUpRight,
  Activity,
} from 'lucide-react';
import type { AdminNavigationTarget, OverviewPayload } from '../types';
import { formatDateTimeIST, formatINR, formatShortDate } from '../api';

interface OverviewSectionProps {
  data: OverviewPayload | null;
  loading: boolean;
  onNavigate: (target: AdminNavigationTarget) => void;
}

const statusMeta: Record<string, { badge: string; dot: string }> = {
  Confirmed: { badge: 'bg-[#FFFFFF] text-[#16A34A] border-[#16A34A]/35', dot: 'bg-[#16A34A]' },
  Pending: { badge: 'bg-[#FFFFFF] text-[#D97706] border-[#D97706]/35', dot: 'bg-[#D97706]' },
  Cancelled: { badge: 'bg-[#FFFFFF] text-[#FF0008] border-[#FF0008]/35', dot: 'bg-[#FF0008]' },
  Completed: { badge: 'bg-[#FFFFFF] text-[#253775] border-[#253775]/35', dot: 'bg-[#253775]' },
  New: { badge: 'bg-[#FFFFFF] text-[#D97706] border-[#D97706]/35', dot: 'bg-[#D97706]' },
  Contacted: { badge: 'bg-[#FFFFFF] text-[#253775] border-[#253775]/35', dot: 'bg-[#253775]' },
  'In Progress': { badge: 'bg-[#FFFFFF] text-[#253775] border-[#253775]/35', dot: 'bg-[#253775]' },
  Resolved: { badge: 'bg-[#FFFFFF] text-[#16A34A] border-[#16A34A]/35', dot: 'bg-[#16A34A]' },
  Closed: { badge: 'bg-[#F5F5F5] text-[#737373] border-[#E5E5E5]', dot: 'bg-[#737373]' },
};

function StatusChip({ status }: { status: string }) {
  const m = statusMeta[status] || { badge: 'bg-[#F5F5F5] text-[#737373] border-[#E5E5E5]', dot: 'bg-[#737373]' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[12px] font-medium rounded-full border ${m.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot}`} />
      <span>{status}</span>
    </span>
  );
}

export default function OverviewSection({ data, onNavigate }: OverviewSectionProps) {
  const stats = data?.stats || {
    totalBookings: 0,
    upcomingBookings: 0,
    confirmedBookings: 0,
    pendingBookings: 0,
    cancelledBookings: 0,
    unavailableDates: 0,
    newEnquiries: 0,
    totalCustomers: 0,
  };
  const bookingChart = data?.bookingChart || [];
  const availabilitySummary = data?.availabilitySummary || [];
  const recentBookings = data?.recentBookings || [];
  const latestEnquiries = data?.latestEnquiries || [];
  const recentActivity = data?.recentActivity || [];
  const upcomingReservations = data?.upcomingReservations || [];

  const kpis: Array<{
    label: string;
    value: number | string;
    icon: React.ComponentType<{ className?: string }>;
    target: AdminNavigationTarget;
    tone: string;
    iconColor: string;
  }> = [
    {
      label: 'Total Bookings',
      value: data ? stats.totalBookings : '—',
      icon: CalendarCheck,
      target: { tab: 'bookings', bookingFilter: { status: 'ALL', upcoming: false, sort: 'created_desc' } },
      tone: 'text-[#20242B]',
      iconColor: 'text-[#253775]',
    },
    {
      label: 'Upcoming Bookings',
      value: data ? stats.upcomingBookings : '—',
      icon: CalendarClock,
      target: { tab: 'bookings', bookingFilter: { status: 'ALL', upcoming: true, sort: 'date_asc' } },
      tone: 'text-[#253775]',
      iconColor: 'text-[#253775]',
    },
    {
      label: 'Confirmed Bookings',
      value: data ? stats.confirmedBookings : '—',
      icon: CheckCircle2,
      target: { tab: 'bookings', bookingFilter: { status: 'Confirmed', upcoming: false, sort: 'created_desc' } },
      tone: 'text-[#16A34A]',
      iconColor: 'text-[#16A34A]',
    },
    {
      label: 'Pending Bookings',
      value: data ? stats.pendingBookings : '—',
      icon: Clock,
      target: { tab: 'bookings', bookingFilter: { status: 'Pending', upcoming: false, sort: 'created_desc' } },
      tone: 'text-[#D97706]',
      iconColor: 'text-[#D97706]',
    },
    {
      label: 'Cancelled Bookings',
      value: data ? stats.cancelledBookings : '—',
      icon: XCircle,
      target: { tab: 'bookings', bookingFilter: { status: 'Cancelled', upcoming: false, sort: 'created_desc' } },
      tone: 'text-[#FF0008]',
      iconColor: 'text-[#FF0008]',
    },
    {
      label: 'Unavailable Dates',
      value: data ? stats.unavailableDates : '—',
      icon: Ban,
      target: { tab: 'availability', availabilityFilter: { focusUnavailable: true } },
      tone: 'text-[#FF0008]',
      iconColor: 'text-[#FF0008]',
    },
    {
      label: 'New Enquiries',
      value: data ? stats.newEnquiries : '—',
      icon: MessageSquareDot,
      target: { tab: 'enquiries', enquiryFilter: { status: 'New' } },
      tone: 'text-[#D97706]',
      iconColor: 'text-[#D97706]',
    },
    {
      label: 'Total Customers',
      value: data ? stats.totalCustomers : '—',
      icon: Users,
      target: { tab: 'customers' },
      tone: 'text-[#20242B]',
      iconColor: 'text-[#253775]',
    },
  ];

  const maxChartTotal = Math.max(1, ...bookingChart.map((c) => c.total));

  return (
    <div className="space-y-6 text-[14px]">
      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigate(item.target)}
              className="group bg-[#FFFFFF] border border-[#E5E5E5] hover:border-[#253775]/60 rounded-xl p-4 sm:p-5 text-left transition-all shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:shadow-[0_4px_12px_rgba(37,55,117,0.06)] cursor-pointer flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2 w-full">
                <div className="w-9 h-9 rounded-lg bg-[#F5F5F5] flex items-center justify-center shrink-0">
                  <Icon className={`size-4 ${item.iconColor}`} />
                </div>
                <ArrowUpRight className="size-4 text-[#737373] opacity-0 group-hover:opacity-100 group-hover:text-[#253775] transition-all" />
              </div>
              <div>
                <p className={`text-[28px] leading-none font-semibold tabular-nums tracking-[-0.02em] ${item.tone}`}>
                  {item.value}
                </p>
                <p className="text-[13px] font-medium text-[#737373] mt-1.5">{item.label}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Booking Overview Chart + 14-Day Availability Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-[18px] font-semibold text-[#20242B]">
                Booking Overview by Month
              </h2>
              <p className="text-[13px] text-[#737373]">
                Database reservations grouped by stay month
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#737373] bg-[#F5F5F5] px-3 py-1.5 rounded-full">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#16A34A]" /> Confirmed ({stats.confirmedBookings})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#253775]" /> Completed
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#D97706]" /> Pending
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#FF0008]" /> Cancelled ({stats.cancelledBookings})
              </span>
            </div>
          </div>

          {bookingChart.length === 0 ? (
            <p className="text-[14px] text-[#737373] py-12 text-center">
              No booking records available yet.
            </p>
          ) : (
            <div className="relative grid grid-cols-2 sm:flex sm:items-start gap-4 sm:gap-6 pt-5 pb-2 border-t border-dashed border-[#E5E5E5] sm:overflow-x-auto">
              {bookingChart.map((bar) => {
                const [yrStr, moStr] = bar.month.split('-');
                const yrNum = Number(yrStr);
                const moNum = Number(moStr);
                const hasValidMonth = Number.isFinite(yrNum) && Number.isFinite(moNum) && moNum >= 1 && moNum <= 12;
                const lastDay = hasValidMonth ? new Date(Date.UTC(yrNum, moNum, 0)).getUTCDate() : 31;
                const monthFromDate = hasValidMonth ? `${bar.month}-01` : undefined;
                const monthToDate = hasValidMonth ? `${bar.month}-${String(lastDay).padStart(2, '0')}` : undefined;

                const segments = [
                  {
                    status: 'Confirmed' as const,
                    count: bar.confirmed,
                    dot: 'bg-[#16A34A]',
                    text: 'text-[#15803D]',
                    hover: 'hover:bg-[#F0FDF4]',
                    alwaysShow: true,
                  },
                  {
                    status: 'Completed' as const,
                    count: bar.completed,
                    dot: 'bg-[#253775]',
                    text: 'text-[#253775]',
                    hover: 'hover:bg-[#EEF2FF]',
                    alwaysShow: false,
                  },
                  {
                    status: 'Pending' as const,
                    count: bar.pending,
                    dot: 'bg-[#D97706]',
                    text: 'text-[#B45309]',
                    hover: 'hover:bg-[#FFFBEB]',
                    alwaysShow: false,
                  },
                  {
                    status: 'Cancelled' as const,
                    count: bar.cancelled,
                    dot: 'bg-[#FF0008]',
                    text: 'text-[#B91C1C]',
                    hover: 'hover:bg-[#FEF2F2]',
                    alwaysShow: true,
                  },
                ];
                return (
                  <div key={bar.month} className="sm:flex-1 sm:min-w-[116px] flex flex-col items-center gap-2 min-w-0">
                    <div className="h-[152px] flex flex-col items-center justify-end gap-1.5">
                      <span className="text-[12px] font-semibold text-[#20242B] tabular-nums">
                        {bar.total} Total
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate({
                            tab: 'bookings',
                            bookingFilter: {
                              status: 'ALL',
                              upcoming: false,
                              fromDate: monthFromDate,
                              toDate: monthToDate,
                              sort: 'date_asc',
                            },
                          })
                        }
                        title={`${bar.month}: ${bar.confirmed} Confirmed, ${bar.completed} Completed, ${bar.pending} Pending, ${bar.cancelled} Cancelled — Click to view month bookings`}
                        className="w-10 sm:w-12 flex flex-col-reverse items-stretch justify-start bg-[#F5F5F5] rounded-t-md overflow-hidden min-h-[10px] border border-[#E5E5E5] hover:ring-2 hover:ring-[#253775]/30 transition cursor-pointer"
                      >
                        {segments
                          .filter((seg) => seg.count > 0)
                          .map((seg) => {
                            const heightPx = Math.max(8, Math.round((seg.count / maxChartTotal) * 124));
                            return (
                              <div
                                key={seg.status}
                                style={{ height: `${heightPx}px` }}
                                className={`${seg.dot} flex items-center justify-center text-[10px] font-semibold text-white tabular-nums leading-none`}
                              >
                                {heightPx >= 18 ? seg.count : ''}
                              </div>
                            );
                          })}
                      </button>
                    </div>

                    <span className="text-[12px] font-semibold text-[#20242B] whitespace-nowrap">
                      {bar.month}
                    </span>

                    <div className="w-full max-w-[146px] flex flex-col gap-1 text-[11px] bg-[#FAFAFA] border border-[#EBEBEB] rounded-lg px-2 py-1.5">
                      {segments
                        .filter((seg) => seg.alwaysShow || seg.count > 0)
                        .map((seg) => (
                          <button
                            key={seg.status}
                            type="button"
                            onClick={() =>
                              onNavigate({
                                tab: 'bookings',
                                bookingFilter: {
                                  status: seg.status,
                                  upcoming: false,
                                  fromDate: monthFromDate,
                                  toDate: monthToDate,
                                  sort: 'created_desc',
                                },
                              })
                            }
                            className={`flex items-center justify-between gap-2 text-left ${seg.hover} rounded px-1 py-0.5 transition-colors cursor-pointer`}
                          >
                            <span className="flex items-center gap-1.5 text-[#525252]">
                              <span className={`w-1.5 h-1.5 rounded-full ${seg.dot} shrink-0`} />
                              {seg.status}
                            </span>
                            <span className={`font-semibold ${seg.text} tabular-nums`}>{seg.count}</span>
                          </button>
                        ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Next 14 Days Availability */}
        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-[18px] font-semibold text-[#20242B]">
                  Next 14 Days Availability
                </h2>
                <p className="text-[13px] text-[#737373]">
                  Live full-resort calendar status (IST)
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ tab: 'availability' })}
                className="px-3 py-1.5 rounded-lg border border-[#E5E5E5] hover:border-[#253775] text-[12.5px] text-[#253775] font-medium cursor-pointer shrink-0 transition-colors"
              >
                Open Calendar
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {availabilitySummary.map((day) => {
                const dayNum = day.date.slice(8, 10);
                const stateStyle =
                  day.state === 'booked'
                    ? 'border-[#253775]/35 text-[#253775]'
                    : day.state === 'blocked'
                    ? 'border-[#FF0008]/35 text-[#FF0008]'
                    : day.state === 'pending'
                    ? 'border-[#D97706]/35 text-[#D97706]'
                    : 'border-[#16A34A]/35 text-[#16A34A]';

                const dotColor =
                  day.state === 'booked'
                    ? 'bg-[#253775]'
                    : day.state === 'blocked'
                    ? 'bg-[#FF0008]'
                    : day.state === 'pending'
                    ? 'bg-[#D97706]'
                    : 'bg-[#16A34A]';

                const shortLabel =
                  day.state === 'available'
                    ? 'Open'
                    : day.state === 'blocked'
                    ? 'Blocked'
                    : day.state === 'pending'
                    ? 'Pending'
                    : 'Booked';

                return (
                  <button
                    key={day.date}
                    type="button"
                    onClick={() =>
                      onNavigate({ tab: 'availability', availabilityFilter: { dateKey: day.date } })
                    }
                    title={`${day.date}: ${day.state.toUpperCase()}${day.reason ? ` (${day.reason})` : ''}`}
                    className={`px-0.5 sm:px-1 py-2 rounded-lg border bg-[#FFFFFF] hover:bg-[#F5F5F5] text-center cursor-pointer transition-colors overflow-hidden ${stateStyle}`}
                  >
                    <div className="flex items-center justify-center gap-1 text-[11px] text-[#737373] font-medium">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                      <span>{dayNum}</span>
                    </div>
                    <div className="text-[9.5px] sm:text-[10px] font-semibold mt-1 tracking-[-0.03em] sm:tracking-tight leading-none">
                      {shortLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4 mt-4 border-t border-[#E5E5E5] text-[12px] text-[#737373]">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#16A34A]" /> Available
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#253775]" /> Booked
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#FF0008]" /> Blocked
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#D97706]" /> Pending
            </span>
          </div>
        </div>
      </div>

      {/* Recent Bookings & Latest Enquiries */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[18px] font-semibold text-[#20242B]">Recent Bookings</h2>
            <button
              type="button"
              onClick={() =>
                onNavigate({
                  tab: 'bookings',
                  bookingFilter: { status: 'ALL', upcoming: false, sort: 'created_desc' },
                })
              }
              className="text-[13px] text-[#253775] hover:underline font-medium cursor-pointer"
            >
              View All →
            </button>
          </div>
          {/* Mobile Recent Bookings Cards */}
          <div className="md:hidden space-y-2.5">
            {recentBookings.length === 0 ? (
              <p className="py-6 text-center text-[13px] text-[#737373]">No bookings found.</p>
            ) : (
              recentBookings.map((b) => (
                <button
                  key={b.bookingRef}
                  type="button"
                  onClick={() =>
                    onNavigate({
                      tab: 'bookings',
                      bookingFilter: { status: 'ALL', upcoming: false, bookingRef: b.bookingRef },
                    })
                  }
                  className="w-full text-left rounded-lg border border-[#E5E5E5] bg-[#FAFAFA]/70 p-3 space-y-2 hover:border-[#253775]/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#EFEFEF]">
                    <span className="font-mono text-[12.5px] font-bold text-[#253775] truncate">
                      {b.bookingRef}
                    </span>
                    <StatusChip status={b.bookingStatus} />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-[13.5px] text-[#20242B] truncate">
                        {b.guestName}
                      </div>
                      <div className="text-[12px] text-[#737373] truncate">
                        {b.experienceTitle} · {formatShortDate(b.date)}
                      </div>
                    </div>
                    <div className="font-bold tabular-nums text-[13.5px] text-[#20242B] shrink-0">
                      {formatINR(b.amountPaid)}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-[#E5E5E5] text-[11.5px] uppercase tracking-[0.04em] text-[#737373]">
                  <th className="py-2.5 pr-3 font-semibold">Booking ID</th>
                  <th className="py-2.5 pr-3 font-semibold">Guest</th>
                  <th className="py-2.5 pr-3 font-semibold">Date</th>
                  <th className="py-2.5 pr-3 font-semibold">Paid</th>
                  <th className="py-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[#737373]">
                      No bookings found.
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((b) => (
                    <tr
                      key={b.bookingRef}
                      onClick={() =>
                        onNavigate({
                          tab: 'bookings',
                          bookingFilter: { status: 'ALL', upcoming: false, bookingRef: b.bookingRef },
                        })
                      }
                      className="border-b border-[#E5E5E5] last:border-b-0 hover:bg-[#F5F5F5]/70 transition-colors cursor-pointer"
                    >
                      <td className="py-3 pr-3 font-mono text-[12.5px] font-semibold text-[#253775]">
                        {b.bookingRef}
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-medium text-[#20242B]">{b.guestName}</div>
                        <div className="text-[12px] text-[#737373]">{b.experienceTitle}</div>
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap text-[#20242B]">
                        {formatShortDate(b.date)}
                      </td>
                      <td className="py-3 pr-3 whitespace-nowrap font-semibold tabular-nums text-[#20242B]">
                        {formatINR(b.amountPaid)}
                      </td>
                      <td className="py-3">
                        <StatusChip status={b.bookingStatus} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[18px] font-semibold text-[#20242B]">Latest Enquiries</h2>
            <button
              type="button"
              onClick={() => onNavigate({ tab: 'enquiries', enquiryFilter: { status: 'ALL' } })}
              className="text-[13px] text-[#253775] hover:underline font-medium cursor-pointer"
            >
              Manage →
            </button>
          </div>
          <div className="space-y-2.5">
            {latestEnquiries.length === 0 ? (
              <p className="text-[14px] text-[#737373] py-6 text-center">No enquiries yet.</p>
            ) : (
              latestEnquiries.slice(0, 5).map((enq) => (
                <button
                  key={enq._id || enq.enquiryRef}
                  type="button"
                  onClick={() =>
                    onNavigate({
                      tab: 'enquiries',
                      enquiryFilter: { status: enq.status, enquiryRef: enq.enquiryRef },
                    })
                  }
                  className="w-full text-left p-3 rounded-lg border border-[#E5E5E5] bg-[#FFFFFF] hover:border-[#253775]/45 hover:bg-[#F5F5F5]/70 transition-colors flex items-start justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[13.5px] text-[#20242B] truncate">
                        {enq.fullName}
                      </span>
                      <span className="text-[12px] text-[#737373]">{enq.phone}</span>
                    </div>
                    <p className="text-[13px] text-[#737373] line-clamp-1 mt-0.5">{enq.message}</p>
                    <p className="text-[11.5px] text-[#737373] mt-1">{formatDateTimeIST(enq.createdAt)}</p>
                  </div>
                  <div className="shrink-0">
                    <StatusChip status={enq.status} />
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Reservations & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <h2 className="text-[18px] font-semibold text-[#20242B] mb-4">
            Upcoming Reservations
          </h2>
          {upcomingReservations.length === 0 ? (
            <p className="text-[14px] text-[#737373] py-6 text-center">
              No upcoming reservations scheduled.
            </p>
          ) : (
            <div className="space-y-2.5">
              {upcomingReservations.map((b) => (
                <button
                  key={b.bookingRef}
                  type="button"
                  onClick={() =>
                    onNavigate({
                      tab: 'bookings',
                      bookingFilter: { status: 'ALL', upcoming: true, bookingRef: b.bookingRef },
                    })
                  }
                  className="w-full text-left p-3.5 rounded-lg border border-[#E5E5E5] hover:border-[#253775]/45 hover:bg-[#F5F5F5]/60 transition-colors flex items-center justify-between gap-3 text-[13.5px] cursor-pointer"
                >
                  <div>
                    <div className="font-semibold text-[#20242B]">
                      {b.guestName} · <span className="text-[#253775] font-mono text-[12.5px]">{b.bookingRef}</span>
                    </div>
                    <div className="text-[12.5px] text-[#737373] mt-0.5">
                      {formatShortDate(b.date)} {b.daysCount > 1 ? `(${b.daysCount} Days)` : ''} · {b.experienceTitle} · {b.guestCount} Guests
                    </div>
                  </div>
                  <div className="shrink-0">
                    <StatusChip status={b.bookingStatus} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[18px] font-semibold text-[#20242B] flex items-center gap-2">
              <Activity className="size-4 text-[#253775]" />
              <span>Recent Administrative Activity</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate({ tab: 'activity' })}
              className="text-[13px] text-[#253775] hover:underline font-medium cursor-pointer"
            >
              Full Log →
            </button>
          </div>
          <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
            {recentActivity.length === 0 ? (
              <p className="text-[14px] text-[#737373] py-6 text-center">No recent activity.</p>
            ) : (
              recentActivity.map((log) => (
                <div
                  key={log.logId}
                  className="py-2.5 border-b border-[#E5E5E5] last:border-b-0 flex items-start justify-between gap-3 text-[13px]"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-[#20242B]">{log.action}</span>
                    {log.affectedRecord && (
                      <span className="text-[#737373]"> — {log.affectedRecord}</span>
                    )}
                    <div className="text-[12px] text-[#737373] mt-0.5">
                      by <span className="font-medium text-[#20242B]">{log.adminUsername}</span>
                    </div>
                  </div>
                  <span className="text-[12px] text-[#737373] whitespace-nowrap shrink-0">
                    {formatDateTimeIST(log.timestamp)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
