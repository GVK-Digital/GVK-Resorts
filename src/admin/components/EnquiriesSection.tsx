import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search,
  Eye,
  Trash2,
  PhoneCall,
  X,
  CheckCircle2,
  MessageSquare,
  SlidersHorizontal,
  Mail,
} from 'lucide-react';
import { adminFetch, formatDateTimeIST, formatShortDate, getCachedAdminData } from '../api';
import AdminDatePicker from './AdminDatePicker';
import AdminSelect from './AdminSelect';
import ContactActionButtons from './ContactActionButtons';
import type { EnquiriesFilterPreset, EnquiryRecord, EnquiryStatus, EnquiryType } from '../types';

function filterEnquiriesFromCache(
  statusFilter: string,
  typeFilter: string,
  searchQ: string
): EnquiryRecord[] {
  const params = new URLSearchParams();
  if (searchQ.trim()) params.set('q', searchQ.trim());
  if (typeFilter !== 'ALL') params.set('enquiryType', typeFilter);
  if (statusFilter !== 'ALL') params.set('status', statusFilter);
  const exact = getCachedAdminData<{ ok: boolean; enquiries: EnquiryRecord[] }>(
    `/api/admin/enquiries?${params.toString()}`
  );
  if (exact?.enquiries) return exact.enquiries;

  const base = getCachedAdminData<{ ok: boolean; enquiries: EnquiryRecord[] }>(
    '/api/admin/enquiries?'
  );
  if (!base?.enquiries) return [];
  const q = searchQ.trim().toLowerCase();
  return base.enquiries.filter((e) => {
    if (statusFilter !== 'ALL' && e.status !== statusFilter) return false;
    if (typeFilter !== 'ALL' && (e.enquiryType || 'General Enquiry') !== typeFilter) return false;
    if (q) {
      const hay = `${e.fullName || ''} ${e.phone || ''} ${e.email || ''} ${e.enquiryRef || ''} ${e.message || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

interface EnquiriesSectionProps {
  initialEnquiryRef?: string;
  onClearInitialEnquiryRef?: () => void;
  onNewCountChange?: (count: number) => void;
  onDataChanged?: () => void;
  refreshTrigger?: number;
  filterPreset?: EnquiriesFilterPreset;
}

const ENQUIRY_TYPES: EnquiryType[] = [
  'General Enquiry',
  'Resort Information',
  'Booking Assistance',
  'Availability Question',
  'Group Enquiry',
  'Other',
];

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Contacted',
  'In Progress',
  'Resolved',
  'Closed',
];

const statusMeta: Record<string, { badge: string; dot: string }> = {
  New: { badge: 'bg-[#FFFFFF] text-[#D97706] border-[#D97706]/40', dot: 'bg-[#D97706]' },
  Contacted: { badge: 'bg-[#FFFFFF] text-[#253775] border-[#253775]/40', dot: 'bg-[#253775]' },
  'In Progress': { badge: 'bg-[#FFFFFF] text-[#253775] border-[#253775]/40', dot: 'bg-[#253775]' },
  Resolved: { badge: 'bg-[#FFFFFF] text-[#16A34A] border-[#16A34A]/40', dot: 'bg-[#16A34A]' },
  Closed: { badge: 'bg-[#F5F5F5] text-[#737373] border-[#E5E5E5]', dot: 'bg-[#737373]' },
};

export default function EnquiriesSection({
  initialEnquiryRef,
  onClearInitialEnquiryRef,
  onNewCountChange,
  onDataChanged,
  refreshTrigger = 0,
  filterPreset,
}: EnquiriesSectionProps) {
  const [searchQ, setSearchQ] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<string>(filterPreset?.status || 'ALL');
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>(() =>
    filterEnquiriesFromCache(filterPreset?.status || 'ALL', 'ALL', '')
  );
  const [error, setError] = useState('');
  const pinnedUpdatedRef = useRef<Map<string, EnquiryRecord>>(new Map());

  const [selectedEnq, setSelectedEnq] = useState<EnquiryRecord | null>(null);
  const [editStatus, setEditStatus] = useState<EnquiryStatus>('New');
  const [editType, setEditType] = useState<EnquiryType>('General Enquiry');
  const [followUpDate, setFollowUpDate] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [modalError, setModalError] = useState('');
  const [rowFeedback, setRowFeedback] = useState('');
  const [confirmDeleteRef, setConfirmDeleteRef] = useState<string | null>(null);

  const selectedEnqRef = useRef<EnquiryRecord | null>(null);
  selectedEnqRef.current = selectedEnq;

  const loadEnquiries = useCallback(async (silent = false) => {
    if (!silent) {
      setError('');
      const cachedList = filterEnquiriesFromCache(statusFilter, typeFilter, searchQ);
      if (cachedList.length > 0 || getCachedAdminData('/api/admin/enquiries?')) {
        setEnquiries(cachedList);
      }
    }
    try {
      const params = new URLSearchParams();
      if (searchQ.trim()) params.set('q', searchQ.trim());
      if (typeFilter !== 'ALL') params.set('enquiryType', typeFilter);
      if (statusFilter !== 'ALL') params.set('status', statusFilter);

      const data = await adminFetch<{
        ok: boolean;
        newCount: number;
        enquiries: EnquiryRecord[];
      }>(`/api/admin/enquiries?${params.toString()}`);

      const fetched = data.enquiries || [];
      const fetchedRefs = new Set(fetched.map((e) => e.enquiryRef));
      // Preserve recently updated rows in view even if status filter excluded them after status change
      const pinnedExtras = Array.from(pinnedUpdatedRef.current.values()).filter(
        (p) => !fetchedRefs.has(p.enquiryRef)
      );
      const merged = [...pinnedExtras, ...fetched]
        .map((item) => pinnedUpdatedRef.current.get(item.enquiryRef) || item)
        .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

      setEnquiries(merged);
      if (selectedEnqRef.current) {
        const refreshedOpen = merged.find((e) => e.enquiryRef === selectedEnqRef.current?.enquiryRef);
        if (refreshedOpen) {
          setSelectedEnq(refreshedOpen);
        }
      }
      if (onNewCountChange) onNewCountChange(data.newCount || 0);
    } catch (err: any) {
      if (!silent) setError(err?.message || 'Failed to load enquiries.');
    }
  }, [searchQ, typeFilter, statusFilter, onNewCountChange]);

  useEffect(() => {
    if (filterPreset?.requestKey === undefined) return;
    pinnedUpdatedRef.current.clear();
    setRowFeedback('');
    setSearchQ('');
    setTypeFilter('ALL');
    setStatusFilter(filterPreset.status || 'ALL');
  }, [filterPreset?.requestKey, filterPreset?.status]);

  useEffect(() => {
    void loadEnquiries(false);
  }, [loadEnquiries]);

  useEffect(() => {
    if (refreshTrigger > 0) {
      pinnedUpdatedRef.current.clear();
      void loadEnquiries(true);
    }
  }, [refreshTrigger, loadEnquiries]);

  const openModal = (enq: EnquiryRecord) => {
    setSelectedEnq(enq);
    setEditStatus(enq.status);
    setEditType(enq.enquiryType || 'General Enquiry');
    setFollowUpDate(enq.followUpDate || '');
    setInternalNote('');
    setFeedback('');
    setModalError('');
  };

  useEffect(() => {
    if (initialEnquiryRef && enquiries.length > 0) {
      const match = enquiries.find((e) => e.enquiryRef === initialEnquiryRef);
      if (match) {
        openModal(match);
        if (onClearInitialEnquiryRef) onClearInitialEnquiryRef();
      }
    }
  }, [initialEnquiryRef, enquiries, onClearInitialEnquiryRef]);

  const handlePatchEnquiry = async (ref: string, payload: Record<string, any>, msg: string) => {
    setSaving(true);
    setFeedback('');
    setModalError('');
    setError('');
    try {
      const res = await adminFetch<{ ok: boolean; enquiry: EnquiryRecord }>(
        `/api/admin/enquiries/${encodeURIComponent(ref)}`,
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }
      );
      if (res.enquiry) {
        pinnedUpdatedRef.current.set(ref, res.enquiry);
        setEnquiries((prev) => prev.map((e) => (e.enquiryRef === ref ? res.enquiry : e)));
      }
      if (selectedEnq && selectedEnq.enquiryRef === ref) {
        setSelectedEnq(res.enquiry);
        setEditStatus(res.enquiry.status);
        setEditType(res.enquiry.enquiryType);
        setFollowUpDate(res.enquiry.followUpDate || '');
        setInternalNote('');
      }
      setFeedback(msg);
      setRowFeedback(`${ref}: ${msg}`);
      void loadEnquiries();
      if (onDataChanged) void onDataChanged();
    } catch (err: any) {
      const errMsg = err?.message || 'Failed to update enquiry.';
      setModalError(errMsg);
      setError(errMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEnquiry = async (ref: string) => {
    setSaving(true);
    setModalError('');
    setError('');
    try {
      await adminFetch(`/api/admin/enquiries/${encodeURIComponent(ref)}`, { method: 'DELETE' });
      pinnedUpdatedRef.current.delete(ref);
      setEnquiries((prev) => prev.filter((e) => e.enquiryRef !== ref));
      setConfirmDeleteRef(null);
      if (selectedEnq?.enquiryRef === ref) setSelectedEnq(null);
      setRowFeedback(`${ref}: Enquiry permanently deleted.`);
      void loadEnquiries();
      if (onDataChanged) void onDataChanged();
    } catch (err: any) {
      const errMsg = err?.message || 'Could not delete enquiry.';
      setModalError(errMsg);
      setError(errMsg);
    } finally {
      setSaving(false);
    }
  };

  const hasFilters = Boolean(searchQ.trim() || typeFilter !== 'ALL' || statusFilter !== 'ALL');

  return (
    <div className="space-y-4 text-[14px]">
      {/* Filter Toolbar */}
      <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.05em] text-[#737373]">
            <SlidersHorizontal className="size-3.5 text-[#253775]" />
            <span>Filter Enquiries</span>
          </div>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                pinnedUpdatedRef.current.clear();
                setRowFeedback('');
                setSearchQ('');
                setTypeFilter('ALL');
                setStatusFilter('ALL');
              }}
              className="text-[12.5px] font-medium text-[#253775] hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-6 relative">
            <Search className="size-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQ}
              onChange={(e) => {
                pinnedUpdatedRef.current.clear();
                setSearchQ(e.target.value);
              }}
              placeholder="Search by customer name, phone, or enquiry ID..."
              className="w-full h-10 pl-10 pr-3 border border-[#E5E5E5] bg-[#FFFFFF] rounded-lg text-[13.5px] text-[#20242B] focus:border-[#253775] focus:ring-4 focus:ring-[#253775]/10 outline-none transition"
            />
          </div>
          <div className="md:col-span-3">
            <AdminSelect
              value={typeFilter}
              onChange={(e) => {
                pinnedUpdatedRef.current.clear();
                setTypeFilter(e.target.value);
              }}
              aria-label="Filter by enquiry type"
            >
              <option value="ALL">All Enquiry Types</option>
              {ENQUIRY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </AdminSelect>
          </div>
          <div className="md:col-span-3">
            <AdminSelect
              value={statusFilter}
              onChange={(e) => {
                pinnedUpdatedRef.current.clear();
                setStatusFilter(e.target.value);
              }}
              aria-label="Filter by enquiry status"
            >
              <option value="ALL">All Statuses</option>
              {ENQUIRY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </AdminSelect>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-[#FFF5F5] border border-[#FF0008]/30 rounded-xl text-[#FF0008] text-[13px] font-medium">
          {error}
        </div>
      )}

      {rowFeedback && (
        <div className="p-3 bg-[#F0FDF4] border border-[#16A34A]/30 rounded-xl text-[#16A34A] text-[13px] font-medium flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>{rowFeedback}</span>
          </span>
          <button
            type="button"
            onClick={() => setRowFeedback('')}
            className="text-[#16A34A] hover:opacity-75 cursor-pointer"
            aria-label="Dismiss status message"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Responsive Mobile Cards (clear separated cards inside mobile viewport) */}
      <div className="md:hidden space-y-4">
        {enquiries.length === 0 ? (
          <div className="bg-[#FFFFFF] border-[1.5px] border-[#CBD5E1] rounded-xl py-10 px-4 text-center text-[13px] text-[#737373]">
            No enquiries match the selected filters.
          </div>
        ) : (
          enquiries.map((enq) => {
            const pill = statusMeta[enq.status] || statusMeta.Closed;
            const cardAccentStroke =
              enq.status === 'New'
                ? 'border-l-[#D97706]'
                : enq.status === 'Resolved'
                ? 'border-l-[#16A34A]'
                : enq.status === 'Closed'
                ? 'border-l-[#94A3B8]'
                : 'border-l-[#253775]';
            return (
              <div
                key={enq.enquiryRef}
                className={`bg-[#FFFFFF] border-[1.5px] border-[#CBD5E1] border-l-4 ${cardAccentStroke} rounded-xl p-4 shadow-[0_2px_8px_rgba(15,23,42,0.06)] space-y-3`}
              >
                <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#F0F0F0]">
                  <div className="min-w-0">
                    <div className="font-mono text-[13px] font-bold text-[#253775] truncate">
                      {enq.enquiryRef}
                    </div>
                    <div className="text-[11px] text-[#737373] mt-0.5">
                      {formatDateTimeIST(enq.createdAt)}
                    </div>
                  </div>
                  <select
                    aria-label={`Change status for ${enq.enquiryRef}`}
                    value={enq.status}
                    disabled={saving}
                    onChange={(e) =>
                      handlePatchEnquiry(
                        enq.enquiryRef,
                        { status: e.target.value as EnquiryStatus },
                        `Enquiry status updated to ${e.target.value}.`
                      )
                    }
                    className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium border cursor-pointer outline-none shrink-0 ${pill.badge}`}
                  >
                    {ENQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="font-semibold text-[15px] text-[#20242B] truncate">
                      {enq.fullName}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-[#F5F5F5] border border-[#E5E5E5] text-[#525252] font-medium">
                      {enq.enquiryType || 'General Enquiry'}
                    </span>
                  </div>
                  <div className="text-[12.5px] text-[#525252] flex flex-col gap-0.5 break-all">
                    <span className="tabular-nums">{enq.phone}</span>
                    {enq.email && <span className="text-[#737373]">{enq.email}</span>}
                  </div>
                  <ContactActionButtons
                    phone={enq.phone}
                    email={enq.email}
                    name={enq.fullName}
                    variant="mobile"
                    className="pt-1.5"
                  />
                  {enq.followUpDate && (
                    <div className="text-[11.5px] text-[#253775] font-medium pt-0.5">
                      Follow-up: {formatShortDate(enq.followUpDate)}
                    </div>
                  )}
                </div>

                <p className="line-clamp-3 text-[#20242B] m-0 text-[12.5px] leading-relaxed bg-[#F9FAFB] border border-[#EBEBEB] rounded-lg p-3">
                  {enq.message}
                </p>

                <div className="flex items-center gap-2 pt-0.5">
                  {enq.status === 'New' ? (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        handlePatchEnquiry(
                          enq.enquiryRef,
                          { status: 'Contacted' },
                          'Enquiry marked as Contacted.'
                        )
                      }
                      className="flex-1 py-2 px-3 bg-[#253775] hover:bg-[#1E2E63] text-[#FFFFFF] rounded-lg text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                    >
                      <PhoneCall className="size-3.5" />
                      <span>Mark Contacted</span>
                    </button>
                  ) : enq.status === 'Contacted' || enq.status === 'In Progress' ? (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        handlePatchEnquiry(
                          enq.enquiryRef,
                          { status: 'Resolved' },
                          'Enquiry marked as Resolved.'
                        )
                      }
                      className="flex-1 py-2 px-3 bg-[#16A34A] hover:bg-[#15803D] text-[#FFFFFF] rounded-lg text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                    >
                      <CheckCircle2 className="size-3.5" />
                      <span>Mark Resolved</span>
                    </button>
                  ) : (
                    <span className="flex-1 py-2 px-3 rounded-lg border border-[#16A34A]/30 bg-[#F0FDF4] text-[#16A34A] text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="size-3.5" />
                      <span>{enq.status}</span>
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => openModal(enq)}
                    className="py-2 px-3 border border-[#E5E5E5] hover:border-[#253775] bg-[#FFFFFF] text-[#20242B] rounded-lg text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                  >
                    <Eye className="size-3.5 text-[#253775]" />
                    <span>Open</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteRef(enq.enquiryRef)}
                    className="p-2 border border-[#FF0008]/30 text-[#FF0008] hover:bg-[#FFF5F5] rounded-lg cursor-pointer transition-colors shrink-0"
                    aria-label={`Delete enquiry ${enq.enquiryRef}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Enquiries Data Table (Desktop / Tablet) */}
      <div className="hidden md:block bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead className="bg-[#F5F5F5]/80 border-b border-[#E5E5E5] text-[11.5px] uppercase tracking-[0.04em] font-semibold text-[#737373]">
              <tr>
                <th className="py-3 px-2.5">Enquiry ID</th>
                <th className="py-3 px-2.5">Customer</th>
                <th className="py-3 px-2.5">Type</th>
                <th className="py-3 px-2.5">Message</th>
                <th className="py-3 px-2.5">Submitted</th>
                <th className="py-3 px-2.5">Status</th>
                <th className="py-3 px-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#737373]">
                    No enquiries match the selected filters.
                  </td>
                </tr>
              ) : (
                enquiries.map((enq) => {
                  const pill = statusMeta[enq.status] || statusMeta.Closed;
                  return (
                    <tr
                      key={enq.enquiryRef}
                      className="border-b border-[#E5E5E5] last:border-b-0 hover:bg-[#F5F5F5]/65 transition-colors"
                    >
                      <td className="py-3 px-2.5 font-mono text-[12px] font-semibold text-[#253775]">
                        {enq.enquiryRef}
                        {enq.followUpDate && (
                          <div className="text-[11px] font-sans font-normal text-[#737373] mt-0.5">
                            Follow-up: {formatShortDate(enq.followUpDate)}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-2.5 max-w-[180px]">
                        <div className="font-semibold text-[#20242B] truncate">{enq.fullName}</div>
                        <div className="text-[12px] text-[#737373] tabular-nums">{enq.phone}</div>
                        <div className="text-[11.5px] text-[#737373] truncate">{enq.email}</div>
                        <ContactActionButtons
                          phone={enq.phone}
                          email={enq.email}
                          name={enq.fullName}
                          variant="table"
                          className="mt-1.5"
                        />
                      </td>
                      <td className="py-3 px-2.5 max-w-[115px] text-[#737373] text-[12.5px]">
                        {enq.enquiryType || 'General Enquiry'}
                      </td>
                      <td className="py-3 px-2.5 max-w-[140px]">
                        <p className="line-clamp-2 text-[#20242B] m-0 text-[12.5px] leading-relaxed">
                          {enq.message}
                        </p>
                      </td>
                      <td className="py-3 px-2.5 text-[#737373] text-[12px] max-w-[105px]">
                        {formatDateTimeIST(enq.createdAt)}
                      </td>
                      <td className="py-3 px-2.5 whitespace-nowrap">
                        <select
                          aria-label={`Change status for ${enq.enquiryRef}`}
                          value={enq.status}
                          disabled={saving}
                          onChange={(e) =>
                            handlePatchEnquiry(
                              enq.enquiryRef,
                              { status: e.target.value as EnquiryStatus },
                              `Enquiry status updated to ${e.target.value}.`
                            )
                          }
                          className={`px-2 py-1 rounded-full text-[11.5px] font-medium border cursor-pointer outline-none ${pill.badge}`}
                        >
                          {ENQUIRY_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-2.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {enq.status === 'New' ? (
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() =>
                                handlePatchEnquiry(
                                  enq.enquiryRef,
                                  { status: 'Contacted' },
                                  'Enquiry marked as Contacted.'
                                )
                              }
                              className="px-2.5 py-1.5 bg-[#253775] hover:bg-[#1E2E63] text-[#FFFFFF] rounded-lg text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
                            >
                              <PhoneCall className="size-3" />
                              <span>Mark Contacted</span>
                            </button>
                          ) : enq.status === 'Contacted' || enq.status === 'In Progress' ? (
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() =>
                                handlePatchEnquiry(
                                  enq.enquiryRef,
                                  { status: 'Resolved' },
                                  'Enquiry marked as Resolved.'
                                )
                              }
                              className="px-2.5 py-1.5 bg-[#16A34A] hover:bg-[#15803D] text-[#FFFFFF] rounded-lg text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
                            >
                              <CheckCircle2 className="size-3" />
                              <span>Mark Resolved</span>
                            </button>
                          ) : (
                            <span className="px-2.5 py-1.5 rounded-lg border border-[#16A34A]/30 bg-[#F0FDF4] text-[#16A34A] text-[12px] font-medium inline-flex items-center gap-1">
                              <CheckCircle2 className="size-3" />
                              <span>{enq.status}</span>
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => openModal(enq)}
                            className="px-2.5 py-1.5 border border-[#E5E5E5] hover:border-[#253775] bg-[#FFFFFF] text-[#20242B] rounded-lg text-[12px] font-medium inline-flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <Eye className="size-3.5 text-[#253775]" />
                            <span>Open</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteRef(enq.enquiryRef)}
                            className="p-1.5 border border-[#FF0008]/30 text-[#FF0008] hover:bg-[#FFF5F5] rounded-lg cursor-pointer transition-colors"
                            aria-label={`Delete enquiry ${enq.enquiryRef}`}
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enquiry Detail Modal */}
      {selectedEnq && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl max-w-[640px] w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between bg-[#FFFFFF]">
              <div>
                <p className="text-[12px] font-mono font-semibold text-[#253775]">
                  {selectedEnq.enquiryRef}
                </p>
                <h3 className="text-[18px] font-semibold text-[#20242B]">
                  {selectedEnq.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnq(null)}
                className="p-1.5 rounded-lg text-[#737373] hover:text-[#20242B] hover:bg-[#F5F5F5] cursor-pointer transition-colors"
                aria-label="Close enquiry modal"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 text-[14px]">
              {feedback && (
                <div className="p-3 rounded-lg bg-[#F0FDF4] border border-[#16A34A]/30 text-[#16A34A] flex items-center gap-2 text-[13px] font-medium">
                  <CheckCircle2 className="size-4 shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}
              {modalError && (
                <div className="p-3 rounded-lg bg-[#FFF5F5] border border-[#FF0008]/30 text-[#FF0008] flex items-center gap-2 text-[13px] font-medium">
                  <span>{modalError}</span>
                </div>
              )}

              <div className="p-4 rounded-xl bg-[#F5F5F5] border border-[#E5E5E5] space-y-2.5">
                <div className="flex flex-wrap justify-between gap-2 text-[13px] text-[#20242B]">
                  <span className="inline-flex items-center gap-1.5">
                    <PhoneCall className="size-3.5 text-[#253775]" />
                    <strong>Phone:</strong> {selectedEnq.phone}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="size-3.5 text-[#253775]" />
                    <strong>Email:</strong> {selectedEnq.email}
                  </span>
                </div>
                <ContactActionButtons
                  phone={selectedEnq.phone}
                  email={selectedEnq.email}
                  name={selectedEnq.fullName}
                  variant="modal"
                />
                <div className="text-[12px] text-[#737373]">
                  Submitted {formatDateTimeIST(selectedEnq.createdAt)}
                </div>
                <div className="pt-2.5 border-t border-[#E5E5E5] text-[#20242B] leading-relaxed">
                  <MessageSquare className="size-3.5 inline mr-1.5 text-[#253775]" />
                  {selectedEnq.message}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[13px] font-medium text-[#20242B] mb-1.5">
                    Enquiry Status
                  </label>
                  <AdminSelect
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as EnquiryStatus)}
                    className="text-[13.5px]"
                  >
                    {ENQUIRY_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </AdminSelect>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#20242B] mb-1.5">
                    Enquiry Type
                  </label>
                  <AdminSelect
                    value={editType}
                    onChange={(e) => setEditType(e.target.value as EnquiryType)}
                    className="text-[13.5px]"
                  >
                    {ENQUIRY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </AdminSelect>
                </div>
                <div>
                  <label className="block text-[13px] font-medium text-[#20242B] mb-1.5">
                    Follow-Up Date
                  </label>
                  <AdminDatePicker
                    value={followUpDate}
                    onChange={setFollowUpDate}
                    placeholder="dd-mm-yyyy"
                    ariaLabel="Follow-Up Date"
                    buttonClassName="h-10 bg-[#FFFFFF] text-[13.5px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#20242B] mb-1.5">
                  Add Internal Note
                </label>
                <textarea
                  rows={2}
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                  placeholder="Call outcome, requested package details, follow-up plan..."
                  className="w-full border border-[#E5E5E5] rounded-lg px-3 py-2 bg-[#FFFFFF] text-[14px] focus:border-[#253775] focus:ring-4 focus:ring-[#253775]/10 outline-none transition"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  disabled={
                    saving ||
                    (editStatus === selectedEnq.status &&
                      editType === (selectedEnq.enquiryType || 'General Enquiry') &&
                      followUpDate === (selectedEnq.followUpDate || '') &&
                      !internalNote.trim())
                  }
                  onClick={() =>
                    handlePatchEnquiry(
                      selectedEnq.enquiryRef,
                      {
                        status: editStatus,
                        enquiryType: editType,
                        followUpDate,
                        note: internalNote.trim() || undefined,
                      },
                      'Enquiry updated cleanly.'
                    )
                  }
                  className="px-5 py-2.5 bg-[#253775] hover:bg-[#1E2E63] text-[#FFFFFF] text-[14px] font-medium rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-xs"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>

              <div className="pt-4 border-t border-[#E5E5E5]">
                <h4 className="font-semibold text-[#20242B] text-[14px] mb-2.5">
                  Internal Notes ({selectedEnq.notes?.length || 0})
                </h4>
                {!selectedEnq.notes?.length ? (
                  <p className="text-[13px] text-[#737373]">No notes recorded yet.</p>
                ) : (
                  <div className="space-y-2 max-h-[160px] overflow-y-auto">
                    {selectedEnq.notes.map((n) => (
                      <div
                        key={n.noteId}
                        className="p-3 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] text-[13px]"
                      >
                        <p className="text-[#20242B]">{n.content}</p>
                        <p className="text-[11.5px] text-[#737373] mt-1">
                          {n.authorUsername} · {formatDateTimeIST(n.createdAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteRef && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl max-w-[420px] w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-[18px] font-semibold text-[#20242B]">
              Confirm Enquiry Deletion
            </h3>
            {modalError && (
              <div className="p-3 rounded-lg bg-[#FFF5F5] border border-[#FF0008]/30 text-[#FF0008] text-[13px] font-medium">
                {modalError}
              </div>
            )}
            <p className="text-[14px] text-[#737373] leading-relaxed">
              Are you sure you want to permanently delete enquiry{' '}
              <strong className="font-mono text-[#20242B]">{confirmDeleteRef}</strong>? This deletion
              will be recorded in the Activity Log.
            </p>
            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setModalError('');
                  setConfirmDeleteRef(null);
                }}
                className="px-4 py-2 border border-[#E5E5E5] hover:bg-[#F5F5F5] rounded-lg text-[14px] font-medium text-[#20242B] cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleDeleteEnquiry(confirmDeleteRef)}
                className="px-4 py-2 bg-[#FF0008] hover:bg-[#D90007] text-[#FFFFFF] rounded-lg text-[14px] font-medium cursor-pointer transition-colors shadow-xs"
              >
                Delete Enquiry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
