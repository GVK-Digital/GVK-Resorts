export type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed';
export type PaymentStatus =
  | 'Unpaid'
  | 'Advance Paid'
  | 'Fully Paid'
  | 'Partially Refunded'
  | 'Refunded';
export type EnquiryType =
  | 'General Enquiry'
  | 'Resort Information'
  | 'Booking Assistance'
  | 'Availability Question'
  | 'Group Enquiry'
  | 'Other';
export type EnquiryStatus = 'New' | 'Contacted' | 'In Progress' | 'Resolved' | 'Closed';

export interface AdminUser {
  adminId: string;
  username: string;
  displayName: string;
  email: string;
  role: string;
  lastLoginAt?: string;
}

export interface BookingRecord {
  _id: string;
  bookingRef: string;
  customerId: string;
  guestName: string;
  phone: string;
  email: string;
  experienceId: string;
  experienceTitle: string;
  date: string;
  endDate: string;
  formattedDate: string;
  daysCount: number;
  duration: string;
  guestCount: number;
  totalAmount: number;
  amountPaid: number;
  remainingAmount: number;
  paymentStatus: PaymentStatus;
  bookingStatus: BookingStatus;
  paymentMethod?: string;
  paymentOption?: string;
  transactionId?: string;
  cancellationReason?: string;
  cancelledAt?: string;
  cancelledBy?: string;
  source?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface PaymentRecord {
  paymentId: string;
  transactionId: string;
  bookingRef: string;
  customerId: string;
  amount: number;
  type: 'payment' | 'refund';
  method: string;
  paymentOption: string;
  status: string;
  note: string;
  recordedBy: string;
  createdAt: string;
}

export interface InternalNoteRecord {
  noteId: string;
  entityType: string;
  entityId: string;
  content: string;
  authorUsername: string;
  createdAt: string;
}

export interface CalendarDayInfo {
  date: string;
  state: 'available' | 'booked' | 'blocked' | 'past' | 'pending';
  isPast: boolean;
  isToday: boolean;
  available: boolean;
  reason?: string;
  note?: string;
  updatedBy?: string;
  updatedAt?: string;
  booking?: {
    bookingRef: string;
    guestName: string;
    phone: string;
    email: string;
    experienceTitle: string;
    guestCount: number;
    daysCount: number;
    date: string;
    endDate: string;
    bookingStatus: string;
    paymentStatus: string;
    totalAmount: number;
    amountPaid: number;
  };
}

export interface EnquiryRecord {
  _id: string;
  enquiryRef: string;
  fullName: string;
  phone: string;
  email: string;
  enquiryType: EnquiryType;
  message: string;
  status: EnquiryStatus;
  followUpDate?: string;
  customerId?: string;
  createdAt: string;
  updatedAt?: string;
  notes?: InternalNoteRecord[];
}

export interface CustomerRecord {
  customerId: string;
  fullName: string;
  primaryPhone: string;
  primaryEmail: string;
  phones: string[];
  emails: string[];
  totalBookings: number;
  lastBookingDate: string;
  totalEnquiries: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLogRecord {
  logId: string;
  action: string;
  category: string;
  affectedRecord: string;
  affectedId: string;
  previousValue?: any;
  newValue?: any;
  timestamp: string;
  adminUsername: string;
  ip?: string;
}

export interface OverviewPayload {
  todayIST: string;
  stats: {
    totalBookings: number;
    upcomingBookings: number;
    confirmedBookings: number;
    pendingBookings: number;
    cancelledBookings: number;
    unavailableDates: number;
    newEnquiries: number;
    totalCustomers: number;
  };
  bookingChart: Array<{
    month: string;
    confirmed: number;
    pending: number;
    cancelled: number;
    completed: number;
    total: number;
  }>;
  recentBookings: BookingRecord[];
  latestEnquiries: EnquiryRecord[];
  upcomingReservations: BookingRecord[];
  availabilitySummary: CalendarDayInfo[];
  recentActivity: ActivityLogRecord[];
}

export interface ReportsPayload {
  filters: { from: string; to: string };
  bookingsByMonth: Array<{
    month: string;
    total: number;
    confirmed: number;
    completed?: number;
    pending?: number;
    cancelled: number;
  }>;
  bookingsByExperience: Array<{ experience: string; count: number; revenue: number }>;
  bookingStatusSummary: {
    confirmed: number;
    cancelled: number;
    pending: number;
    completed: number;
    total: number;
  };
  financials: {
    grossCollected: number;
    totalRefunded: number;
    netRevenue: number;
    pendingPaymentAmounts: number;
    transactionCount: number;
  };
  enquirySummary: {
    total: number;
    byStatus: Array<{ status: string; count: number }>;
  };
}

export type AdminTab =
  | 'overview'
  | 'bookings'
  | 'availability'
  | 'enquiries'
  | 'customers'
  | 'reports'
  | 'activity'
  | 'settings';

export interface BookingsFilterPreset {
  status?: 'ALL' | BookingStatus;
  upcoming?: boolean;
  fromDate?: string;
  toDate?: string;
  sort?: string;
  bookingRef?: string;
  requestKey?: number;
}

export interface EnquiriesFilterPreset {
  status?: 'ALL' | EnquiryStatus;
  enquiryRef?: string;
  requestKey?: number;
}

export interface AvailabilityFilterPreset {
  focusUnavailable?: boolean;
  dateKey?: string;
  requestKey?: number;
}

export interface CustomersFilterPreset {
  customerId?: string;
  requestKey?: number;
}

export interface AdminNavigationTarget {
  tab: AdminTab;
  bookingFilter?: BookingsFilterPreset;
  enquiryFilter?: EnquiriesFilterPreset;
  availabilityFilter?: AvailabilityFilterPreset;
  customerFilter?: CustomersFilterPreset;
}
