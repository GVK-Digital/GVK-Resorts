import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Search,
  Eye,
  X,
  CheckCircle2,
  Phone,
  Mail,
  ArrowUpRight,
  Users,
} from 'lucide-react';
import { adminFetch, formatDateTimeIST, formatINR, formatShortDate, getCachedAdminData } from '../api';
import ContactActionButtons from './ContactActionButtons';
import type { BookingRecord, CustomerRecord, EnquiryRecord, PaymentRecord } from '../types';

interface CustomersSectionProps {
  initialCustomerId?: string;
  onClearInitialCustomerId?: () => void;
  onOpenBookingRef?: (ref: string, fromCustomerId?: string) => void;
  refreshTrigger?: number;
}

export default function CustomersSection({
  initialCustomerId,
  onClearInitialCustomerId,
  onOpenBookingRef,
  refreshTrigger,
}: CustomersSectionProps) {
  const [customers, setCustomers] = useState<CustomerRecord[]>(
    () => getCachedAdminData<{ ok: boolean; customers: CustomerRecord[] }>('/api/admin/customers')?.customers || []
  );
  const [searchQ, setSearchQ] = useState('');

  const [profile, setProfile] = useState<{
    customer: CustomerRecord;
    bookings: BookingRecord[];
    enquiries: EnquiryRecord[];
    payments: PaymentRecord[];
  } | null>(null);
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [loadingProfileHistory, setLoadingProfileHistory] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [noteError, setNoteError] = useState('');
  const [listError, setListError] = useState('');

  const profileIdRef = useRef<string>('');
  profileIdRef.current = profile?.customer?.customerId || '';
  const profileSessionIdRef = useRef(0);
  const activeCustomerIdRef = useRef('');
  const editNotesRef = useRef<string>('');
  editNotesRef.current = editNotes;
  const savingRef = useRef(false);
  savingRef.current = saving;

  const loadCustomers = useCallback(async (silent = false) => {
    const qs = searchQ.trim() ? `?q=${encodeURIComponent(searchQ.trim())}` : '';
    const url = `/api/admin/customers${qs}`;
    if (!silent) {
      setListError('');
      const cached = getCachedAdminData<{ ok: boolean; customers: CustomerRecord[] }>(url);
      if (cached?.customers) {
        setCustomers(cached.customers);
      }
    }
    try {
      const data = await adminFetch<{ ok: boolean; customers: CustomerRecord[] }>(url);
      setCustomers(data.customers || []);
    } catch (err: any) {
      if (!silent) setListError(err?.message || 'Failed to load customers.');
    }
  }, [searchQ]);

  const closeProfileModal = useCallback(() => {
    profileSessionIdRef.current += 1;
    activeCustomerIdRef.current = '';
    setProfile(null);
    setLoadingProfileHistory(false);
  }, []);

  const openProfile = useCallback(
    async (customerId: string, previewCustomer?: CustomerRecord, silent = false) => {
      let reqSessionId = profileSessionIdRef.current;
      if (!silent) {
        reqSessionId = ++profileSessionIdRef.current;
        activeCustomerIdRef.current = customerId;
        setFeedback('');
        setNoteError('');
        setListError('');
      } else if (profileIdRef.current !== customerId) {
        return;
      }
      const url = `/api/admin/customers/${encodeURIComponent(customerId)}`;
      if (!silent) {
        const cached = getCachedAdminData<{
          ok: boolean;
          customer: CustomerRecord;
          bookings: BookingRecord[];
          enquiries: EnquiryRecord[];
          payments: PaymentRecord[];
        }>(url);
        if (cached) {
          setProfile(cached);
          setEditNotes(cached.customer.notes || '');
          setLoadingProfileHistory(false);
        } else if (previewCustomer) {
          const cachedBookings = getCachedAdminData<{ ok: boolean; bookings: BookingRecord[] }>(
            '/api/admin/bookings?sort=created_desc'
          )?.bookings;
          const cachedEnquiries = getCachedAdminData<{ ok: boolean; enquiries: EnquiryRecord[] }>(
            '/api/admin/enquiries?'
          )?.enquiries;
          const matchedBookings = (cachedBookings || []).filter((b) => b.customerId === customerId);
          const matchedEnquiries = (cachedEnquiries || []).filter((e) => e.customerId === customerId);
          setProfile({
            customer: previewCustomer,
            bookings: matchedBookings,
            enquiries: matchedEnquiries,
            payments: [],
          });
          setEditNotes(previewCustomer.notes || '');
          setLoadingProfileHistory(
            matchedBookings.length < (previewCustomer.totalBookings || 0) ||
              matchedEnquiries.length < (previewCustomer.totalEnquiries || 0)
          );
        } else {
          setLoadingProfileHistory(true);
        }
      }
      try {
        const data = await adminFetch<{
          ok: boolean;
          customer: CustomerRecord;
          bookings: BookingRecord[];
          enquiries: EnquiryRecord[];
          payments: PaymentRecord[];
        }>(url);
        if (profileSessionIdRef.current !== reqSessionId || activeCustomerIdRef.current !== customerId) {
          return;
        }
        const prevNoteVal = profile?.customer?.notes || '';
        const userEditedNote = silent && editNotesRef.current !== prevNoteVal;
        setProfile(data);
        if (!silent || (!userEditedNote && !savingRef.current)) {
          setEditNotes(data.customer.notes || '');
        }
      } catch (err: any) {
        if (!silent && profileSessionIdRef.current === reqSessionId && activeCustomerIdRef.current === customerId) {
          const msg = err?.message || 'Failed to load customer profile.';
          setNoteError(msg);
          setListError(msg);
        }
      } finally {
        if (!silent && profileSessionIdRef.current === reqSessionId) {
          setLoadingProfileHistory(false);
        }
      }
    },
    [profile?.customer?.notes]
  );

  useEffect(() => {
    void loadCustomers(false);
  }, [loadCustomers]);

  useEffect(() => {
    if (refreshTrigger) {
      void loadCustomers(true);
      if (profileIdRef.current && !savingRef.current) {
        void openProfile(profileIdRef.current, undefined, true);
      }
    }
  }, [refreshTrigger, loadCustomers, openProfile]);

  useEffect(() => {
    if (initialCustomerId) {
      void openProfile(initialCustomerId);
      if (onClearInitialCustomerId) onClearInitialCustomerId();
    }
  }, [initialCustomerId, openProfile, onClearInitialCustomerId]);

  const handleSaveNotes = async (overrideNote?: string) => {
    if (!profile) return;
    const rawValue = overrideNote !== undefined ? overrideNote : editNotes;
    const trimmedNotes = rawValue.trim();
    const existingNotes = (profile.customer.notes || '').trim();
    if (!trimmedNotes && !existingNotes) {
      setNoteError('Please enter customer notes before saving.');
      return;
    }
    if (trimmedNotes === existingNotes) {
      return;
    }
    setNoteError('');
    setSaving(true);
    setFeedback('');
    try {
      const res = await adminFetch<{ ok: boolean; customer?: CustomerRecord }>(
        `/api/admin/customers/${encodeURIComponent(profile.customer.customerId)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ notes: trimmedNotes }),
        }
      );
      setFeedback(trimmedNotes ? 'Customer notes updated.' : 'Customer note cleared.');
      if (res.customer) {
        setProfile((prev) => (prev ? { ...prev, customer: res.customer! } : prev));
        setEditNotes(res.customer.notes ?? trimmedNotes);
        setCustomers((prev) =>
          prev.map((c) => (c.customerId === res.customer!.customerId ? { ...c, notes: res.customer!.notes } : c))
        );
      }
      void loadCustomers();
    } catch (err: any) {
      setNoteError(err?.message || 'Failed to update customer notes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4 text-[14px]">
      {/* Search Bar Card */}
      <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-0 sm:min-w-[240px] max-w-[460px]">
          <Search className="size-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="Search customers by name, phone, or email..."
            className="w-full h-10 pl-10 pr-3 border border-[#E5E5E5] bg-[#FFFFFF] rounded-lg text-[13.5px] text-[#20242B] focus:border-[#253775] focus:ring-4 focus:ring-[#253775]/10 outline-none transition"
          />
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] text-[12.5px] font-medium text-[#737373]">
          <Users className="size-3.5 text-[#253775]" />
          <span className="tabular-nums">{customers.length} Customer Record(s)</span>
        </div>
      </div>

      {listError && (
        <div className="p-3 rounded-lg bg-[#FFF5F5] border border-[#FF0008]/30 text-[#FF0008] text-[13px] font-medium">
          {listError}
        </div>
      )}

      {/* Responsive Mobile Cards (clear separated cards inside mobile viewport) */}
      <div className="md:hidden space-y-4">
        {customers.length === 0 ? (
          <div className="bg-[#FFFFFF] border-[1.5px] border-[#CBD5E1] rounded-xl py-10 px-4 text-center text-[13.5px] text-[#737373]">
            No customer records found.
          </div>
        ) : (
          customers.map((c) => (
            <div
              key={c.customerId}
              className="bg-[#FFFFFF] border-[1.5px] border-[#CBD5E1] border-l-4 border-l-[#253775] rounded-xl p-4 shadow-[0_2px_8px_rgba(15,23,42,0.06)] space-y-3"
            >
              <div className="min-w-0 pb-2.5 border-b border-[#F0F0F0]">
                <div className="font-semibold text-[15px] text-[#20242B] truncate">
                  {c.fullName}
                </div>
                <div className="text-[11.5px] font-mono font-medium text-[#253775] mt-0.5 truncate">
                  {c.customerId}
                </div>
              </div>

              <div className="text-[12.5px] text-[#737373] space-y-0.5 break-all">
                <div className="text-[#20242B] font-medium tabular-nums">{c.primaryPhone || '—'}</div>
                <div>{c.primaryEmail || '—'}</div>
              </div>

              <div className="grid grid-cols-3 gap-2 bg-[#F9FAFB] border border-[#EBEBEB] rounded-lg p-2.5 text-center">
                <div>
                  <div className="text-[10.5px] uppercase text-[#737373] font-semibold">Bookings</div>
                  <div className="text-[13.5px] font-bold text-[#20242B] tabular-nums mt-0.5">
                    {c.totalBookings}
                  </div>
                </div>
                <div>
                  <div className="text-[10.5px] uppercase text-[#737373] font-semibold">Enquiries</div>
                  <div className="text-[13.5px] font-bold text-[#20242B] tabular-nums mt-0.5">
                    {c.totalEnquiries}
                  </div>
                </div>
                <div>
                  <div className="text-[10.5px] uppercase text-[#737373] font-semibold">Last Stay</div>
                  <div className="text-[12px] font-semibold text-[#20242B] mt-0.5 truncate">
                    {c.lastBookingDate ? formatShortDate(c.lastBookingDate) : '—'}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <ContactActionButtons
                  phone={c.primaryPhone || c.phones?.[0]}
                  email={c.primaryEmail || c.emails?.[0]}
                  name={c.fullName}
                  variant="mobile"
                />
                <button
                  type="button"
                  onClick={() => openProfile(c.customerId, c)}
                  className="w-full py-2 px-3 border border-[#E5E5E5] hover:border-[#253775] rounded-lg bg-[#FFFFFF] hover:bg-[#F5F7FF] text-[12.5px] font-semibold text-[#253775] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Eye className="size-3.5" />
                  <span>View Profile &amp; History</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Customers Directory Table (Desktop / Tablet) */}
      <div className="hidden md:block bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead className="bg-[#F5F5F5]/80 border-b border-[#E5E5E5] text-[11.5px] uppercase tracking-[0.04em] font-semibold text-[#737373]">
              <tr>
                <th className="py-3 px-2.5">Customer Name</th>
                <th className="py-3 px-2.5">Phone</th>
                <th className="py-3 px-2.5">Email</th>
                <th className="py-3 px-2.5">Total Bookings</th>
                <th className="py-3 px-2.5">Last Booking Date</th>
                <th className="py-3 px-2.5">Enquiries</th>
                <th className="py-3 px-2.5 text-right">Profile</th>
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#737373]">
                    No customer records found.
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr
                    key={c.customerId}
                    className="border-b border-[#E5E5E5] last:border-b-0 hover:bg-[#F5F5F5]/65 transition-colors"
                  >
                    <td className="py-3.5 px-2.5 font-semibold text-[#20242B]">
                      {c.fullName}
                      <div className="text-[11.5px] font-mono font-medium text-[#253775] mt-0.5">
                        {c.customerId}
                      </div>
                      <ContactActionButtons
                        phone={c.primaryPhone || c.phones?.[0]}
                        email={c.primaryEmail || c.emails?.[0]}
                        name={c.fullName}
                        variant="table"
                        className="mt-1.5"
                      />
                    </td>
                    <td className="py-3.5 px-2.5 whitespace-nowrap text-[#20242B] tabular-nums">
                      {c.primaryPhone || '—'}
                    </td>
                    <td className="py-3.5 px-2.5 max-w-[175px] truncate text-[#737373]" title={c.primaryEmail || ''}>
                      {c.primaryEmail || '—'}
                    </td>
                    <td className="py-3.5 px-2.5 font-semibold text-[#20242B] tabular-nums">
                      {c.totalBookings}
                    </td>
                    <td className="py-3.5 px-2.5 whitespace-nowrap text-[#737373]">
                      {c.lastBookingDate ? formatShortDate(c.lastBookingDate) : '—'}
                    </td>
                    <td className="py-3.5 px-2.5 text-[#737373] tabular-nums">
                      {c.totalEnquiries}
                    </td>
                    <td className="py-3.5 px-2.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openProfile(c.customerId, c)}
                        className="px-2.5 py-1.5 border border-[#E5E5E5] hover:border-[#253775] rounded-lg bg-[#FFFFFF] text-[12px] font-medium text-[#20242B] inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                      >
                        <Eye className="size-3.5 text-[#253775]" />
                        <span>View Profile</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Profile Modal */}
      {profile && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#FFFFFF] border border-[#E5E5E5] rounded-xl max-w-[760px] w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E5E5E5] flex items-center justify-between bg-[#FFFFFF]">
              <div>
                <p className="text-[12px] font-mono font-semibold text-[#253775]">
                  {profile.customer.customerId}
                </p>
                <h3 className="text-[18px] font-semibold text-[#20242B]">
                  {profile.customer.fullName}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeProfileModal}
                className="p-1.5 rounded-lg text-[#737373] hover:text-[#20242B] hover:bg-[#F5F5F5] cursor-pointer transition-colors"
                aria-label="Close customer modal"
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[#F5F5F5] border border-[#E5E5E5] rounded-xl">
                <div>
                  <div className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#737373] inline-flex items-center gap-1.5">
                    <Phone className="size-3.5 text-[#253775]" />
                    <span>Contact Numbers</span>
                  </div>
                  <div className="font-medium text-[#20242B] mt-1 tabular-nums">
                    {(profile.customer.phones?.length
                      ? profile.customer.phones
                      : [profile.customer.primaryPhone]
                    )
                      .filter(Boolean)
                      .join(', ') || '—'}
                  </div>
                </div>
                <div>
                  <div className="text-[11.5px] font-semibold uppercase tracking-[0.04em] text-[#737373] inline-flex items-center gap-1.5">
                    <Mail className="size-3.5 text-[#253775]" />
                    <span>Email Addresses</span>
                  </div>
                  <div className="font-medium text-[#20242B] mt-1">
                    {(profile.customer.emails?.length
                      ? profile.customer.emails
                      : [profile.customer.primaryEmail]
                    )
                      .filter(Boolean)
                      .join(', ') || '—'}
                  </div>
                </div>
                <ContactActionButtons
                  phone={profile.customer.primaryPhone || profile.customer.phones?.[0]}
                  email={profile.customer.primaryEmail || profile.customer.emails?.[0]}
                  name={profile.customer.fullName}
                  variant="modal"
                  className="sm:col-span-2 pt-2 border-t border-[#E5E5E5]/70"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="block text-[13px] font-medium text-[#20242B]">
                    Customer Notes
                  </label>
                  {(profile.customer.notes || '').trim() && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSaveNotes('')}
                      className="text-[12px] font-medium text-[#FF0008] hover:underline cursor-pointer disabled:opacity-50"
                    >
                      Clear Note
                    </button>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={editNotes}
                    onChange={(e) => {
                      setEditNotes(e.target.value);
                      if (noteError) setNoteError('');
                    }}
                    placeholder="Preferences, VIP notes, special requests..."
                    className="w-full sm:flex-1 h-11 sm:h-10 border border-[#E5E5E5] rounded-lg px-3 bg-[#FFFFFF] text-[14px] focus:border-[#253775] focus:ring-4 focus:ring-[#253775]/10 outline-none transition"
                  />
                  <button
                    type="button"
                    disabled={
                      saving ||
                      editNotes.trim() === (profile.customer.notes || '').trim() ||
                      (!editNotes.trim() && !(profile.customer.notes || '').trim())
                    }
                    onClick={() => handleSaveNotes()}
                    className="w-full sm:w-auto h-11 sm:h-10 px-4 bg-[#253775] hover:bg-[#1E2E63] disabled:opacity-50 disabled:cursor-not-allowed text-[#FFFFFF] text-[14px] rounded-lg font-medium cursor-pointer transition-colors shadow-xs shrink-0 inline-flex items-center justify-center"
                  >
                    {saving ? 'Saving...' : 'Save Note'}
                  </button>
                </div>
                {noteError && (
                  <p className="text-[12.5px] text-[#FF0008] mt-1.5">{noteError}</p>
                )}
              </div>

              <div>
                <h4 className="text-[16px] font-semibold text-[#20242B] mb-2.5">
                  Booking History (
                  {loadingProfileHistory && profile.bookings.length === 0
                    ? profile.customer.totalBookings
                    : profile.bookings.length}
                  )
                </h4>
                {profile.bookings.length === 0 ? (
                  loadingProfileHistory && profile.customer.totalBookings > 0 ? (
                    <p className="text-[#737373] text-[13px]">Loading booking history...</p>
                  ) : (
                    <p className="text-[#737373] text-[13px]">No bookings linked to this customer.</p>
                  )
                ) : (
                  <div className="space-y-2">
                    {profile.bookings.map((b) => (
                      <div
                        key={b.bookingRef}
                        className="p-3.5 border border-[#E5E5E5] rounded-xl bg-[#FFFFFF] hover:bg-[#F5F5F5]/60 flex items-center justify-between gap-2 transition-colors"
                      >
                        <div>
                          <span className="font-mono font-semibold text-[#253775]">
                            {b.bookingRef}
                          </span>
                          <span className="ml-2 font-medium text-[#20242B]">
                            {b.experienceTitle}
                          </span>
                          <div className="text-[12.5px] text-[#737373] mt-0.5">
                            {formatShortDate(b.date)} · {b.bookingStatus} · Paid{' '}
                            {formatINR(b.amountPaid)}
                          </div>
                        </div>
                        {onOpenBookingRef && (
                          <button
                            type="button"
                            onClick={() => {
                              const cid = profile.customer.customerId;
                              setProfile(null);
                              onOpenBookingRef(b.bookingRef, cid);
                            }}
                            className="inline-flex items-center gap-1 text-[13px] font-medium text-[#253775] hover:underline cursor-pointer shrink-0"
                          >
                            <span>Open Booking</span>
                            <ArrowUpRight className="size-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="text-[16px] font-semibold text-[#20242B] mb-2.5">
                  Enquiry History (
                  {loadingProfileHistory && profile.enquiries.length === 0
                    ? profile.customer.totalEnquiries
                    : profile.enquiries.length}
                  )
                </h4>
                {profile.enquiries.length === 0 ? (
                  loadingProfileHistory && profile.customer.totalEnquiries > 0 ? (
                    <p className="text-[#737373] text-[13px]">Loading enquiry history...</p>
                  ) : (
                    <p className="text-[#737373] text-[13px]">
                      No enquiries linked to this customer.
                    </p>
                  )
                ) : (
                  <div className="space-y-2">
                    {profile.enquiries.map((e) => (
                      <div
                        key={e.enquiryRef || e._id}
                        className="p-3.5 border border-[#E5E5E5] rounded-xl bg-[#FFFFFF]"
                      >
                        <div className="flex flex-wrap justify-between gap-2 text-[12px] text-[#737373]">
                          <span className="font-medium text-[#253775]">
                            {e.enquiryType || 'General Enquiry'} · Status: {e.status}
                          </span>
                          <span>{formatDateTimeIST(e.createdAt)}</span>
                        </div>
                        <p className="text-[#20242B] mt-1.5 leading-relaxed">{e.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
