import React, { useState, useEffect, useCallback } from 'react';
import { Download, IndianRupee, BarChart3, Clock, MessageSquare, CalendarRange, AlertCircle } from 'lucide-react';
import { adminFetch, downloadAdminCsv, formatINR, getCachedAdminData } from '../api';
import AdminDatePicker from './AdminDatePicker';
import type { ReportsPayload } from '../types';

export default function ReportsSection({ refreshTrigger }: { refreshTrigger?: number }) {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [report, setReport] = useState<ReportsPayload | null>(() =>
    getCachedAdminData<ReportsPayload & { ok: boolean }>('/api/admin/reports?')
  );
  const [reportError, setReportError] = useState('');
  const [exporting, setExporting] = useState(false);

  const loadReports = useCallback(async (silent = false) => {
    if (fromDate && toDate && fromDate > toDate) {
      if (!silent) setReportError('End date must be on or after From Date.');
      return;
    }
    const params = new URLSearchParams();
    if (fromDate) params.set('from', fromDate);
    if (toDate) params.set('to', toDate);
    const url = `/api/admin/reports?${params.toString()}`;
    if (!silent) {
      setReportError('');
      const cached = getCachedAdminData<ReportsPayload & { ok: boolean }>(url);
      if (cached) setReport(cached);
    }
    try {
      const data = await adminFetch<ReportsPayload & { ok: boolean }>(url);
      setReport(data);
    } catch (err: any) {
      if (!silent) setReportError(err?.message || 'Failed to load reports.');
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    void loadReports(false);
  }, [loadReports]);

  useEffect(() => {
    if (refreshTrigger) {
      void loadReports(true);
    }
  }, [refreshTrigger, loadReports]);

  const exportUrl = `/api/admin/reports/export?${new URLSearchParams({
    ...(fromDate ? { from: fromDate } : {}),
    ...(toDate ? { to: toDate } : {}),
  }).toString()}`;

  const handleExportCsv = async () => {
    setReportError('');
    setExporting(true);
    try {
      await downloadAdminCsv(exportUrl, `gvk-report-${fromDate || 'all'}.csv`);
    } catch (err: any) {
      setReportError(err?.message || 'Could not export reports CSV.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-5 text-[14px]">
      {/* Date Range & Export Bar */}
      <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[185px]">
            <label className="block text-[12px] font-semibold uppercase tracking-[0.04em] text-[#737373] mb-1.5">
              From Date
            </label>
            <AdminDatePicker
              value={fromDate}
              onChange={(val) => {
                setFromDate(val);
                if (val && toDate && val > toDate) {
                  setToDate(val);
                }
              }}
              placeholder="dd-mm-yyyy"
              ariaLabel="From Date"
              maxDate={toDate || undefined}
              buttonClassName="h-10 bg-[#FFFFFF] text-[13.5px]"
            />
          </div>
          <div className="min-w-[185px]">
            <label className="block text-[12px] font-semibold uppercase tracking-[0.04em] text-[#737373] mb-1.5">
              To Date
            </label>
            <AdminDatePicker
              value={toDate}
              onChange={setToDate}
              placeholder="dd-mm-yyyy"
              ariaLabel="To Date"
              minDate={fromDate || undefined}
              buttonClassName="h-10 bg-[#FFFFFF] text-[13.5px]"
            />
          </div>
          {(fromDate || toDate) && (
            <button
              type="button"
              onClick={() => {
                setFromDate('');
                setToDate('');
              }}
              className="h-10 px-3 text-[13px] text-[#253775] hover:underline font-medium cursor-pointer"
            >
              Reset Dates
            </button>
          )}
        </div>

        <button
          type="button"
          disabled={exporting}
          onClick={handleExportCsv}
          className="w-full sm:w-auto h-11 sm:h-10 px-4 bg-[#253775] hover:bg-[#1E2E63] disabled:opacity-60 text-[#FFFFFF] text-[14px] sm:text-[13.5px] font-medium rounded-lg inline-flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
        >
          <Download className="size-4" />
          <span>{exporting ? 'Exporting...' : 'Export Reports CSV'}</span>
        </button>
      </div>

      {reportError && (
        <div className="p-3 rounded-lg bg-[#FFF5F5] border border-[#FF0008]/30 text-[#FF0008] flex items-center gap-2 text-[13px] font-medium">
          <AlertCircle className="size-4 shrink-0" />
          <span>{reportError}</span>
        </div>
      )}

      {report ? (
        <>
          {/* Summary KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#737373]">Net Recorded Revenue</span>
                <span className="w-8 h-8 rounded-lg bg-[#F5F5F5] flex items-center justify-center">
                  <IndianRupee className="size-4 text-[#16A34A]" />
                </span>
              </div>
              <p className="text-[24px] font-semibold text-[#16A34A] mt-2 tabular-nums">
                {formatINR(report.financials.netRevenue)}
              </p>
              <p className="text-[12px] text-[#737373] mt-1">
                Gross {formatINR(report.financials.grossCollected)} · Refunded{' '}
                {formatINR(report.financials.totalRefunded)} · {report.financials.transactionCount} txn(s)
              </p>
            </div>

            <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#737373]">
                  Pending Payment Balances
                </span>
                <span className="w-8 h-8 rounded-lg bg-[#F5F5F5] flex items-center justify-center">
                  <Clock className="size-4 text-[#D97706]" />
                </span>
              </div>
              <p className="text-[24px] font-semibold text-[#D97706] mt-2 tabular-nums">
                {formatINR(report.financials.pendingPaymentAmounts)}
              </p>
              <p className="text-[12px] text-[#737373] mt-1">Remaining due on active bookings</p>
            </div>

            <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#737373]">
                  Confirmed vs Cancelled
                </span>
                <span className="w-8 h-8 rounded-lg bg-[#F5F5F5] flex items-center justify-center">
                  <BarChart3 className="size-4 text-[#253775]" />
                </span>
              </div>
              <p className="text-[24px] font-semibold text-[#20242B] mt-2 tabular-nums">
                {report.bookingStatusSummary.confirmed} / {report.bookingStatusSummary.cancelled}
              </p>
              <p className="text-[12px] text-[#737373] mt-1">
                Total: {report.bookingStatusSummary.total} · Completed: {report.bookingStatusSummary.completed} · Pending:{' '}
                {report.bookingStatusSummary.pending}
              </p>
            </div>

            <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-[#737373]">Enquiry Volume</span>
                <span className="w-8 h-8 rounded-lg bg-[#F5F5F5] flex items-center justify-center">
                  <MessageSquare className="size-4 text-[#253775]" />
                </span>
              </div>
              <p className="text-[24px] font-semibold text-[#253775] mt-2 tabular-nums">
                {report.enquirySummary.total}
              </p>
              <p className="text-[12px] text-[#737373] mt-1">
                {(report.enquirySummary.byStatus || [])
                  .filter((s) => s.count > 0)
                  .slice(0, 3)
                  .map((s) => `${s.status}: ${s.count}`)
                  .join(' · ') || 'No enquiries in selected period'}
              </p>
            </div>
          </div>

          {/* Monthly & Experience Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-center gap-2 mb-3">
                <CalendarRange className="size-4 text-[#253775]" />
                <h3 className="text-[18px] font-semibold text-[#20242B]">
                  Total Bookings by Month
                </h3>
              </div>
              {/* Mobile Cards for Total Bookings by Month */}
              <div className="sm:hidden space-y-2.5">
                {report.bookingsByMonth.length === 0 ? (
                  <p className="py-6 text-center text-[13px] text-[#737373]">
                    No data in selected date range.
                  </p>
                ) : (
                  report.bookingsByMonth.map((m) => (
                    <div
                      key={m.month}
                      className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-3 space-y-2 text-[12.5px]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#20242B]">{m.month}</span>
                        <span className="font-semibold text-[#20242B] tabular-nums">
                          {m.total} Total
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 text-[12px]">
                        <div className="flex items-center justify-between bg-white px-2.5 py-1 rounded border border-[#EBEBEB]">
                          <span className="text-[#737373]">Confirmed</span>
                          <span className="font-semibold text-[#16A34A] tabular-nums">{m.confirmed}</span>
                        </div>
                        <div className="flex items-center justify-between bg-white px-2.5 py-1 rounded border border-[#EBEBEB]">
                          <span className="text-[#737373]">Completed</span>
                          <span className="font-semibold text-[#253775] tabular-nums">{m.completed || 0}</span>
                        </div>
                        <div className="flex items-center justify-between bg-white px-2.5 py-1 rounded border border-[#EBEBEB]">
                          <span className="text-[#737373]">Pending</span>
                          <span className="font-semibold text-[#D97706] tabular-nums">{m.pending || 0}</span>
                        </div>
                        <div className="flex items-center justify-between bg-white px-2.5 py-1 rounded border border-[#EBEBEB]">
                          <span className="text-[#737373]">Cancelled</span>
                          <span className="font-semibold text-[#FF0008] tabular-nums">{m.cancelled}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-[13.5px]">
                  <thead className="border-b border-[#E5E5E5] text-[11.5px] uppercase tracking-[0.04em] font-semibold text-[#737373]">
                    <tr>
                      <th className="py-2.5">Month</th>
                      <th className="py-2.5">Total</th>
                      <th className="py-2.5">Confirmed</th>
                      <th className="py-2.5">Completed</th>
                      <th className="py-2.5">Pending</th>
                      <th className="py-2.5">Cancelled</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.bookingsByMonth.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-[#737373]">
                          No data in selected date range.
                        </td>
                      </tr>
                    ) : (
                      report.bookingsByMonth.map((m) => (
                        <tr
                          key={m.month}
                          className="border-b border-[#E5E5E5] last:border-b-0 hover:bg-[#F5F5F5]/60 transition-colors"
                        >
                          <td className="py-3 font-medium text-[#20242B]">{m.month}</td>
                          <td className="py-3 tabular-nums">{m.total}</td>
                          <td className="py-3 text-[#16A34A] font-semibold tabular-nums">
                            {m.confirmed}
                          </td>
                          <td className="py-3 text-[#253775] font-semibold tabular-nums">
                            {m.completed || 0}
                          </td>
                          <td className="py-3 text-[#D97706] font-semibold tabular-nums">
                            {m.pending || 0}
                          </td>
                          <td className="py-3 text-[#FF0008] font-semibold tabular-nums">
                            {m.cancelled}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-center gap-2 mb-3">
                <IndianRupee className="size-4 text-[#16A34A]" />
                <h3 className="text-[18px] font-semibold text-[#20242B]">
                  Bookings & Recorded Revenue by Experience
                </h3>
              </div>
              {/* Mobile Cards for Revenue by Experience */}
              <div className="sm:hidden space-y-2.5">
                {report.bookingsByExperience.length === 0 ? (
                  <p className="py-6 text-center text-[13px] text-[#737373]">
                    No experience bookings in selected date range.
                  </p>
                ) : (
                  report.bookingsByExperience.map((e) => (
                    <div
                      key={e.experience}
                      className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] p-3 flex items-center justify-between gap-3 text-[13px]"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-[#20242B] truncate">{e.experience}</div>
                        <div className="text-[11.5px] text-[#737373] tabular-nums">
                          {e.count} Bookings
                        </div>
                      </div>
                      <div className="font-semibold text-[#16A34A] tabular-nums shrink-0">
                        {formatINR(e.revenue)}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-[13.5px]">
                  <thead className="border-b border-[#E5E5E5] text-[11.5px] uppercase tracking-[0.04em] font-semibold text-[#737373]">
                    <tr>
                      <th className="py-2.5">Experience</th>
                      <th className="py-2.5">Bookings</th>
                      <th className="py-2.5 text-right">Recorded Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.bookingsByExperience.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-8 text-center text-[#737373]">
                          No experience bookings in selected date range.
                        </td>
                      </tr>
                    ) : (
                      report.bookingsByExperience.map((e) => (
                        <tr
                          key={e.experience}
                          className="border-b border-[#E5E5E5] last:border-b-0 hover:bg-[#F5F5F5]/60 transition-colors"
                        >
                          <td className="py-3 font-medium text-[#20242B]">{e.experience}</td>
                          <td className="py-3 tabular-nums">{e.count}</td>
                          <td className="py-3 text-right font-semibold text-[#16A34A] tabular-nums">
                            {formatINR(e.revenue)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Enquiry Status Breakdown */}
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
            <h3 className="text-[18px] font-semibold text-[#20242B] mb-3.5">
              Enquiry Status Distribution
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {report.enquirySummary.byStatus.map((item) => (
                <div
                  key={item.status}
                  className="p-4 rounded-xl border border-[#E5E5E5] bg-[#FFFFFF] hover:border-[#253775]/40 transition-colors text-center"
                >
                  <div className="text-[12.5px] font-medium text-[#737373]">{item.status}</div>
                  <div className="text-[22px] font-semibold text-[#20242B] mt-1 tabular-nums">
                    {item.count}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
