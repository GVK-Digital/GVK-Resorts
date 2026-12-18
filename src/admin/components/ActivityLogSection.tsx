import React, { useState, useEffect, useCallback } from 'react';
import { Search, Shield, X, AlertCircle } from 'lucide-react';
import { adminFetch, formatDateTimeIST, getCachedAdminData } from '../api';
import AdminSelect from './AdminSelect';
import type { ActivityLogRecord } from '../types';

const CATEGORIES = [
  'ALL',
  'auth',
  'booking',
  'availability',
  'enquiry',
  'payment',
  'customer',
  'security',
  'settings',
  'reports',
];

function summarizeValue(val: any): string {
  if (val === null || val === undefined || val === '') return '—';
  if (typeof val === 'string' || typeof val === 'number') return String(val);
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

export default function ActivityLogSection({ refreshTrigger }: { refreshTrigger?: number }) {
  const cachedInit = getCachedAdminData<{ ok: boolean; logs: ActivityLogRecord[] }>(
    '/api/admin/activity-logs?limit=150'
  );
  const [logs, setLogs] = useState<ActivityLogRecord[]>(() => cachedInit?.logs || []);
  const [category, setCategory] = useState('ALL');
  const [searchQ, setSearchQ] = useState('');
  const [error, setError] = useState('');
  const [selectedLog, setSelectedLog] = useState<ActivityLogRecord | null>(null);

  const loadLogs = useCallback(async (silent = false) => {
    const params = new URLSearchParams({ limit: '150' });
    if (category !== 'ALL') params.set('category', category);
    if (searchQ.trim()) params.set('q', searchQ.trim());
    const url = `/api/admin/activity-logs?${params.toString()}`;
    if (!silent) {
      setError('');
      const cached = getCachedAdminData<{ ok: boolean; logs: ActivityLogRecord[] }>(url);
      if (cached?.logs) {
        setLogs(cached.logs);
      }
    }
    try {
      const data = await adminFetch<{ ok: boolean; logs: ActivityLogRecord[] }>(url);
      setLogs(data.logs || []);
    } catch (err: any) {
      if (!silent) setError(err?.message || 'Failed to load activity logs.');
    }
  }, [category, searchQ]);

  useEffect(() => {
    void loadLogs(false);
  }, [loadLogs]);

  useEffect(() => {
    if (refreshTrigger) {
      void loadLogs(true);
    }
  }, [refreshTrigger, loadLogs]);

  return (
    <div className="space-y-4 text-[14px]">
      {/* Filter & Audit Status Bar */}
      <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-0 sm:min-w-[220px] max-w-[380px]">
            <Search className="size-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search action, affected record, or admin..."
              className="w-full h-10 pl-10 pr-3 border border-[#E5E5E5] bg-[#FFFFFF] rounded-lg text-[13.5px] text-[#20242B] focus:border-[#253775] focus:ring-4 focus:ring-[#253775]/10 outline-none transition"
            />
          </div>
          <AdminSelect
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter activity category"
            wrapperClassName="sm:w-[190px]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'ALL' ? 'All Categories' : c.toUpperCase()}
              </option>
            ))}
          </AdminSelect>
          {(searchQ.trim() || category !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setSearchQ('');
                setCategory('ALL');
              }}
              className="text-[13px] text-[#253775] hover:underline font-medium cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] text-[12.5px] font-medium text-[#737373]">
          <Shield className="size-3.5 text-[#253775]" />
          <span>Immutable Read-Only Audit Trail</span>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-[#FFF5F5] border border-[#FF0008]/30 text-[#FF0008] flex items-center gap-2 text-[13px] font-medium">
          <AlertCircle className="size-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Responsive Mobile Cards (clear separated audit cards inside mobile viewport) */}
      <div className="md:hidden space-y-2.5">
        {logs.length === 0 ? (
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl py-10 px-4 text-center text-[13px] text-[#737373]">
            No audit records found.
          </div>
        ) : (
          logs.map((log) => (
            <button
              key={log.logId}
              type="button"
              onClick={() => setSelectedLog(log)}
              className="w-full text-left bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-2 hover:border-[#253775]/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#F0F0F0]">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F5F5] border border-[#E5E5E5] text-[#253775] text-[10.5px] uppercase tracking-[0.03em] font-semibold shrink-0">
                    {log.category}
                  </span>
                  <span className="font-semibold text-[12.5px] text-[#20242B] truncate">
                    {log.adminUsername}
                  </span>
                </div>
                <span className="text-[11px] text-[#737373] shrink-0">
                  {formatDateTimeIST(log.timestamp)}
                </span>
              </div>

              <div className="font-semibold text-[13.5px] text-[#20242B] leading-snug">
                {log.action}
              </div>
              {log.affectedRecord && (
                <div className="text-[12px] text-[#525252] break-words">
                  {log.affectedRecord}
                </div>
              )}

              {(summarizeValue(log.previousValue) !== '—' || summarizeValue(log.newValue) !== '—') && (
                <div className="grid grid-cols-1 gap-1 bg-[#F9FAFB] border border-[#EBEBEB] rounded-lg p-2.5 font-mono text-[11px] break-all">
                  <div className="text-[#737373]">
                    <span className="font-semibold">Prev:</span> {summarizeValue(log.previousValue)}
                  </div>
                  <div className="text-[#20242B]">
                    <span className="font-semibold">New:</span> {summarizeValue(log.newValue)}
                  </div>
                </div>
              )}
            </button>
          ))
        )}
      </div>

      {/* Audit Table (Desktop / Tablet) */}
      <div className="hidden md:block bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead className="bg-[#F5F5F5]/80 border-b border-[#E5E5E5] text-[11.5px] uppercase tracking-[0.04em] font-semibold text-[#737373]">
              <tr>
                <th className="py-3 px-2.5">Timestamp (IST)</th>
                <th className="py-3 px-2.5">Admin</th>
                <th className="py-3 px-2.5">Category</th>
                <th className="py-3 px-2.5">Action</th>
                <th className="py-3 px-2.5">Affected Record</th>
                <th className="py-3 px-2.5">Previous</th>
                <th className="py-3 px-2.5">New</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#737373]">
                    No audit records found.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr
                    key={log.logId}
                    onClick={() => setSelectedLog(log)}
                    title="Click to inspect full audit entry"
                    className="border-b border-[#E5E5E5] last:border-b-0 hover:bg-[#F5F5F5]/65 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-2.5 text-[#737373] text-[12px] max-w-[110px]">
                      {formatDateTimeIST(log.timestamp)}
                    </td>
                    <td className="py-3 px-2.5 font-semibold text-[#20242B]">
                      {log.adminUsername}
                    </td>
                    <td className="py-3 px-2.5 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F5F5] border border-[#E5E5E5] text-[#253775] text-[11px] uppercase tracking-[0.03em] font-semibold">
                        {log.category}
                      </span>
                    </td>
                    <td className="py-3 px-2.5 font-medium text-[#20242B] max-w-[155px]">
                      {log.action}
                    </td>
                    <td className="py-3 px-2.5 text-[#737373] max-w-[160px] truncate">
                      {log.affectedRecord || '—'}
                    </td>
                    <td
                      className="py-3 px-2.5 max-w-[125px] truncate text-[#737373] font-mono text-[12px]"
                      title={summarizeValue(log.previousValue)}
                    >
                      {summarizeValue(log.previousValue)}
                    </td>
                    <td
                      className="py-3 px-2.5 max-w-[135px] truncate text-[#20242B] font-mono text-[12px]"
                      title={summarizeValue(log.newValue)}
                    >
                      {summarizeValue(log.newValue)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl max-w-[600px] w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#253775]">
                  {selectedLog.category} · {selectedLog.adminUsername}
                </p>
                <h3 className="text-[17px] font-semibold text-[#20242B]">{selectedLog.action}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="p-1.5 rounded-lg text-[#737373] hover:text-[#20242B] hover:bg-[#F5F5F5] cursor-pointer"
                aria-label="Close audit detail"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4 text-[13.5px]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-[#F5F5F5] border border-[#E5E5E5] rounded-xl">
                <div>
                  <div className="text-[11px] font-semibold uppercase text-[#737373]">Timestamp (IST)</div>
                  <div className="font-medium text-[#20242B] mt-0.5">{formatDateTimeIST(selectedLog.timestamp)}</div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase text-[#737373]">Affected Record</div>
                  <div className="font-medium text-[#20242B] mt-0.5 break-all">
                    {selectedLog.affectedRecord || '—'}
                  </div>
                </div>
              </div>
              <div>
                <div className="text-[12px] font-semibold uppercase text-[#737373] mb-1">Previous Value</div>
                <pre className="p-3 rounded-lg bg-[#FAFAFA] border border-[#E5E5E5] text-[12px] font-mono text-[#525252] whitespace-pre-wrap break-words">
                  {summarizeValue(selectedLog.previousValue)}
                </pre>
              </div>
              <div>
                <div className="text-[12px] font-semibold uppercase text-[#737373] mb-1">New Value</div>
                <pre className="p-3 rounded-lg bg-[#FAFAFA] border border-[#E5E5E5] text-[12px] font-mono text-[#20242B] whitespace-pre-wrap break-words">
                  {summarizeValue(selectedLog.newValue)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
