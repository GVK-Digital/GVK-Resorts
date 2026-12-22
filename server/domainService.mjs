import crypto from 'crypto';
import {
  getActivityLogsCollection,
  getAvailabilityCollection,
  getBookingsCollection,
  getCustomersCollection,
} from './db.mjs';
import {
  addDaysToDateKey,
  expandDateRange,
  getMonthDateKeys,
  getTodayIST,
  isPastDateIST,
  isValidDateKey,
} from './dateUtils.mjs';
import { validatePhoneNumber } from './validation.mjs';

const AVAILABILITY_CACHE_TTL_MS = 5000;
const availabilityCache = new Map();
const availabilityInFlight = new Map();

export function invalidateAvailabilityCache() {
  availabilityCache.clear();
}

function getCachedOrCompute(cacheKey, loader) {
  const now = Date.now();
  const cached = availabilityCache.get(cacheKey);
  if (cached && now - cached.at < AVAILABILITY_CACHE_TTL_MS) {
    return Promise.resolve(cached.value);
  }
  const existingPromise = availabilityInFlight.get(cacheKey);
  if (existingPromise) {
    return existingPromise;
  }
  const promise = Promise.resolve()
    .then(loader)
    .then((value) => {
      availabilityCache.set(cacheKey, { value, at: Date.now() });
      return value;
    })
    .finally(() => {
      availabilityInFlight.delete(cacheKey);
    });
  availabilityInFlight.set(cacheKey, promise);
  return promise;
}

export const ALLOWED_EXPERIENCES = {
  'day-outing': { displayTitle: 'Day Outing', price: 15000, maxGuests: 15, duration: 'Day Time' },
  celebrations: { displayTitle: 'Birthdays & Celebrations', price: 50000, maxGuests: 100, duration: 'Full Day' },
  'overnight-stay': { displayTitle: 'Overnight Stay', price: 22000, maxGuests: 25, duration: '24 Hours' },
};

export const BLOCK_REASONS = [
  'Already Booked',
  'Maintenance',
  'Private Reservation',
  'Resort Closed',
  'Other',
];

export const BOOKING_STATUSES = ['Pending', 'Confirmed', 'Cancelled', 'Completed'];

export const PAYMENT_STATUSES = [
  'Unpaid',
  'Advance Paid',
  'Fully Paid',
  'Partially Refunded',
  'Refunded',
];

export const ENQUIRY_TYPES = [
  'General Enquiry',
  'Resort Information',
  'Booking Assistance',
  'Availability Question',
  'Group Enquiry',
  'Other',
];

export const ENQUIRY_STATUSES = ['New', 'Contacted', 'In Progress', 'Resolved', 'Closed'];

/**
 * Strips angle brackets/control chars to mitigate stored XSS payloads cleanly.
 */
export function sanitizeText(value, maxLen = 1000) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

/**
 * Prevents CSV formula injection and properly quotes RFC 4180 CSV cells.
 */
export function csvEscapeCell(value) {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Extracts client IP safely behind proxies (Vercel / local Vite).
 */
export function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || '127.0.0.1';
}

/**
 * Appends an immutable entry to `activity_logs`.
 */
export async function writeActivityLog({
  action,
  category = 'system',
  affectedRecord = '',
  affectedId = '',
  previousValue = null,
  newValue = null,
  adminUsername = 'system',
  ip = '',
}) {
  try {
    const logsCol = getActivityLogsCollection();
    const doc = {
      logId: `LOG-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      action: sanitizeText(action, 160),
      category: sanitizeText(category, 60),
      affectedRecord: sanitizeText(affectedRecord, 160),
      affectedId: sanitizeText(affectedId, 120),
      previousValue: previousValue ?? null,
      newValue: newValue ?? null,
      timestamp: new Date().toISOString(),
      adminUsername: sanitizeText(adminUsername || 'system', 80),
      ip: sanitizeText(ip, 64),
    };
    await logsCol.insertOne(doc);
    return doc;
  } catch (err) {
    console.warn('[AuditLog] Failed to record entry:', err.message);
    return null;
  }
}

/**
 * Checks whether any active Confirmed or Pending booking overlaps dateKeys.
 */
export async function findOverlappingActiveBookings(
  dateKeys,
  excludeBookingRef = '',
  { includeBookingDetails = true } = {}
) {
  if (!Array.isArray(dateKeys) || dateKeys.length === 0) return [];
  const requestedSet = new Set(dateKeys);
  const sortedKeys = [...dateKeys].sort();
  const minLookupDate = addDaysToDateKey(sortedKeys[0], -45);
  const maxLookupDate = sortedKeys[sortedKeys.length - 1];

  const bookingsCol = getBookingsCollection();
  const projection = includeBookingDetails
    ? {
        _id: 0,
        bookingRef: 1,
        date: 1,
        endDate: 1,
        daysCount: 1,
        bookingStatus: 1,
        status: 1,
        paymentStatus: 1,
        guestName: 1,
        phone: 1,
        email: 1,
        experienceTitle: 1,
        guestCount: 1,
        amountPaid: 1,
        remainingAmount: 1,
        totalAmount: 1,
      }
    : {
        _id: 0,
        date: 1,
        daysCount: 1,
        bookingStatus: 1,
        status: 1,
      };

  const activeBookings = await bookingsCol
    .find(
      {
        $and: [
          {
            $or: [
              { bookingStatus: { $in: ['Confirmed', 'Pending'] } },
              { status: { $in: ['Confirmed', 'confirmed', 'Pending', 'pending'] } },
            ],
          },
          { date: { $gte: minLookupDate, $lte: maxLookupDate } },
          ...(excludeBookingRef ? [{ bookingRef: { $ne: excludeBookingRef } }] : []),
        ],
      },
      { projection }
    )
    .toArray();

  const conflicts = [];
  for (const bkg of activeBookings) {
    if (!isValidDateKey(bkg.date)) continue;
    const bDays = Math.max(1, Number(bkg.daysCount) || 1);
    const bDates = expandDateRange(bkg.date, bDays);
    const overlap = bDates.filter((d) => requestedSet.has(d));
    if (overlap.length > 0) {
      conflicts.push({ booking: bkg, dates: overlap });
    }
  }
  return conflicts;
}

/**
 * Checks full-resort availability for a start date + daysCount in Asia/Kolkata timezone.
 */
export async function checkDateRangeAvailability(startDateKey, daysCount = 1, { bypassCache = false } = {}) {
  if (!isValidDateKey(startDateKey)) {
    return {
      available: false,
      error: 'Please select a valid booking date (YYYY-MM-DD).',
      dateKeys: [],
      unavailableDates: [],
    };
  }

  const count = Math.max(1, Math.min(30, Number(daysCount) || 1));
  const loader = async () => {
    const dateKeys = expandDateRange(startDateKey, count);
    const todayIST = getTodayIST();
    const unavailableMap = new Map();

    for (const d of dateKeys) {
      if (d < todayIST) {
        unavailableMap.set(d, { date: d, status: 'past', reason: 'Past Date' });
      }
    }

    const availCol = getAvailabilityCollection();
    const [docs, overlaps] = await Promise.all([
      availCol
        .find(
          { date: { $in: dateKeys } },
          { projection: { _id: 0, date: 1, status: 1, reason: 1 } }
        )
        .toArray(),
      findOverlappingActiveBookings(dateKeys, '', { includeBookingDetails: false }),
    ]);

    for (const doc of docs) {
      if (doc.status && doc.status !== 'available' && !unavailableMap.has(doc.date)) {
        unavailableMap.set(doc.date, {
          date: doc.date,
          status: doc.status === 'blocked' ? 'blocked' : 'booked',
          reason: doc.reason || (doc.status === 'blocked' ? 'Temporarily Blocked' : 'Already Booked'),
        });
      }
    }

    for (const ov of overlaps) {
      const bStatus = String(ov.booking.bookingStatus || ov.booking.status || '').toLowerCase();
      for (const d of ov.dates) {
        if (!unavailableMap.has(d)) {
          unavailableMap.set(d, {
            date: d,
            status: bStatus === 'pending' ? 'pending' : 'booked',
            reason: bStatus === 'pending' ? 'Pending Reservation' : 'Already Booked',
          });
        }
      }
    }

    const unavailableDates = Array.from(unavailableMap.values()).sort((a, b) =>
      a.date.localeCompare(b.date)
    );

    return {
      available: unavailableDates.length === 0,
      todayIST,
      dateKeys,
      unavailableDates,
    };
  };

  if (bypassCache) return loader();
  return getCachedOrCompute(`range:${startDateKey}:${count}`, loader);
}

/**
 * Concurrency-safe atomic date lock using MongoDB unique index on `booking_availability.date`.
 * Guarantees strictly one full-resort booking can succeed when simultaneous requests race.
 */
export async function acquireAtomicDateLocks({
  dateKeys,
  status = 'booked',
  reason = 'Already Booked',
  note = '',
  bookingRef = '',
  holdOrderId = '',
  holdExpiresAt = '',
  updatedBy = 'website',
}) {
  if (!Array.isArray(dateKeys) || dateKeys.length === 0) {
    return { ok: false, error: 'No booking dates specified.' };
  }

  const todayIST = getTodayIST();
  for (const d of dateKeys) {
    if (!isValidDateKey(d) || d < todayIST) {
      return { ok: false, conflictDate: d, error: `Date ${d} is invalid or in the past.` };
    }
  }

  const overlaps = await findOverlappingActiveBookings(dateKeys, bookingRef);
  if (overlaps.length > 0) {
    return {
      ok: false,
      conflictDate: overlaps[0].dates[0],
      error: `Resort is not available on ${overlaps[0].dates[0]}.`,
    };
  }

  const availCol = getAvailabilityCollection();
  const lockToken = crypto.randomUUID();
  const nowIso = new Date().toISOString();
  const acquiredDates = [];

  try {
    for (const d of dateKeys) {
      // Allow claiming an existing 'available' row or a lock already owned by this bookingRef/holdOrderId
      const updateResult = await availCol.findOneAndUpdate(
        {
          date: d,
          $or: [
            { status: 'available' },
            ...(bookingRef ? [{ bookingRef }] : []),
            ...(holdOrderId ? [{ status: 'pending', holdOrderId }] : []),
          ],
        },
        {
          $set: {
            status,
            reason,
            note: sanitizeText(note, 300),
            bookingRef,
            holdOrderId,
            holdExpiresAt,
            lockToken,
            updatedBy,
            updatedAt: nowIso,
          },
        },
        { returnDocument: 'after' }
      );

      const updatedDoc = updateResult?.value ?? updateResult;
      if (updatedDoc && updatedDoc.lockToken === lockToken) {
        acquiredDates.push(d);
        continue;
      }

      // Otherwise try inserting a fresh availability document (unique index `{ date: 1 }` blocks racers!)
      try {
        await availCol.insertOne({
          date: d,
          status,
          reason,
          note: sanitizeText(note, 300),
          bookingRef,
          holdOrderId,
          holdExpiresAt,
          lockToken,
          updatedBy,
          updatedAt: nowIso,
        });
        acquiredDates.push(d);
      } catch (insertErr) {
        // Duplicate key (11000) or non-available status means another booking/block owns this date!
        await releaseAtomicDateLocks(lockToken);
        return {
          ok: false,
          conflictDate: d,
          error: `The resort is not available on ${d}. Please choose another date.`,
        };
      }
    }

    invalidateAvailabilityCache();
    return { ok: true, lockToken, dateKeys: acquiredDates };
  } catch (err) {
    await releaseAtomicDateLocks(lockToken);
    throw err;
  }
}

export async function releaseAtomicDateLocks(lockToken) {
  if (!lockToken) return;
  const availCol = getAvailabilityCollection();
  await availCol.updateMany(
    { lockToken },
    {
      $set: {
        status: 'available',
        reason: '',
        note: '',
        bookingRef: '',
        holdOrderId: '',
        holdExpiresAt: '',
        lockToken: '',
        updatedBy: 'system:lock-rollback',
        updatedAt: new Date().toISOString(),
      },
    }
  );
  invalidateAvailabilityCache();
}

/**
 * Releases booked dates for a cancelled booking cleanly if no other active booking occupies them.
 */
export async function releaseBookingDates(bookingRef, adminUsername = 'admin') {
  if (!bookingRef) return [];
  const bookingsCol = getBookingsCollection();
  const bkg = await bookingsCol.findOne({ bookingRef });
  const availCol = getAvailabilityCollection();
  const nowIso = new Date().toISOString();

  const dateKeys =
    bkg && isValidDateKey(bkg.date)
      ? expandDateRange(bkg.date, Math.max(1, Number(bkg.daysCount) || 1))
      : [];

  const filter =
    dateKeys.length > 0
      ? { $or: [{ bookingRef }, { date: { $in: dateKeys }, status: { $in: ['booked', 'pending'] } }] }
      : { bookingRef };

  const matched = await availCol.find(filter).toArray();
  const candidates = matched.filter((row) => !(row.status === 'blocked' && row.bookingRef !== bookingRef));
  if (candidates.length === 0) return [];

  const conflicts = await findOverlappingActiveBookings(
    candidates.map((row) => row.date),
    bookingRef,
    { includeBookingDetails: false }
  );
  const conflictedDates = new Set();
  for (const c of conflicts) {
    for (const d of c.dates) conflictedDates.add(d);
  }

  const releasable = candidates.filter((row) => !conflictedDates.has(row.date));
  if (releasable.length === 0) return [];

  await availCol.updateMany(
    { _id: { $in: releasable.map((r) => r._id) } },
    {
      $set: {
        status: 'available',
        reason: '',
        note: '',
        bookingRef: '',
        holdOrderId: '',
        holdExpiresAt: '',
        lockToken: '',
        updatedBy: adminUsername,
        updatedAt: nowIso,
      },
    }
  );
  invalidateAvailabilityCache();
  return releasable.map((r) => r.date);
}

/**
 * Deduplicates and links customers cleanly by phone digits & normalized email.
 */
export async function upsertCustomer({ fullName, phone, email }) {
  const customersCol = getCustomersCollection();
  const cleanName = sanitizeText(fullName, 120) || 'Guest';
  const cleanPhone = sanitizeText(phone, 30);
  const phoneCheck = validatePhoneNumber(cleanPhone);
  const mobileDigits = phoneCheck.mobileDigits || cleanPhone.replace(/\D/g, '').slice(-10);
  const cleanEmail = sanitizeText(email, 120).toLowerCase();

  const orClauses = [];
  if (mobileDigits && mobileDigits.length >= 10) orClauses.push({ mobileDigits });
  if (cleanEmail) orClauses.push({ primaryEmail: cleanEmail });

  let existing = orClauses.length > 0 ? await customersCol.findOne({ $or: orClauses }) : null;
  const nowIso = new Date().toISOString();

  if (!existing) {
    const customerId = `CUST-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const doc = {
      customerId,
      fullName: cleanName,
      primaryPhone: cleanPhone,
      mobileDigits,
      primaryEmail: cleanEmail,
      phones: cleanPhone ? [cleanPhone] : [],
      emails: cleanEmail ? [cleanEmail] : [],
      notes: '',
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    await customersCol.insertOne(doc);
    return doc;
  }

  const addToSet = {};
  if (cleanPhone) addToSet.phones = cleanPhone;
  if (cleanEmail) addToSet.emails = cleanEmail;

  const setPatch = { updatedAt: nowIso };
  if (!existing.fullName || existing.fullName === 'Guest') setPatch.fullName = cleanName;
  if (!existing.primaryPhone && cleanPhone) setPatch.primaryPhone = cleanPhone;
  if (!existing.mobileDigits && mobileDigits) setPatch.mobileDigits = mobileDigits;
  if (!existing.primaryEmail && cleanEmail) setPatch.primaryEmail = cleanEmail;

  await customersCol.updateOne(
    { customerId: existing.customerId },
    {
      $set: setPatch,
      ...(Object.keys(addToSet).length > 0 ? { $addToSet: addToSet } : {}),
    }
  );

  return { ...existing, ...setPatch };
}

/**
 * Returns full-month calendar availability merged from DB & active bookings.
 * When `includeDetails = false` (public), strictly omits all customer PII.
 */
export async function getMonthCalendarData(monthStr, { includeDetails = false, bypassCache = false } = {}) {
  const dateKeys = getMonthDateKeys(monthStr);
  if (dateKeys.length === 0) {
    return { month: monthStr, todayIST: getTodayIST(), days: [] };
  }

  const loader = async () => {
    const todayIST = getTodayIST();
    const availCol = getAvailabilityCollection();
    const availProjection = includeDetails
      ? { _id: 0, date: 1, status: 1, reason: 1, note: 1, updatedBy: 1, updatedAt: 1 }
      : { _id: 0, date: 1, status: 1, reason: 1 };

    const [docs, overlaps] = await Promise.all([
      availCol.find({ date: { $in: dateKeys } }, { projection: availProjection }).toArray(),
      findOverlappingActiveBookings(dateKeys, '', { includeBookingDetails: includeDetails }),
    ]);

    const docMap = new Map(docs.map((d) => [d.date, d]));
    const bookingByDate = new Map();
    for (const ov of overlaps) {
      for (const dk of ov.dates) {
        if (!bookingByDate.has(dk)) {
          bookingByDate.set(dk, ov.booking);
        }
      }
    }

    const days = dateKeys.map((dk) => {
      const isPast = dk < todayIST;
      const availDoc = docMap.get(dk);
      const linkedBooking = bookingByDate.get(dk);

      let state = 'available'; // 'available' | 'booked' | 'blocked' | 'past' | 'pending'
      let reason = '';
      let note = '';

      if (isPast) {
        state = 'past';
        if (linkedBooking) {
          reason = 'Completed / Past Booking';
        } else if (availDoc && availDoc.status === 'blocked') {
          reason = availDoc.reason || 'Past Blocked Date';
        }
      } else if (linkedBooking) {
        const bStatus = String(linkedBooking.bookingStatus || linkedBooking.status || '').toLowerCase();
        state = bStatus === 'pending' ? 'pending' : 'booked';
        reason = state === 'pending' ? 'Pending Reservation' : 'Already Booked';
        note = availDoc?.note || '';
      } else if (availDoc && availDoc.status === 'blocked') {
        state = 'blocked';
        reason = availDoc.reason || 'Maintenance';
        note = availDoc.note || '';
      } else if (availDoc && availDoc.status === 'booked') {
        state = 'booked';
        reason = availDoc.reason || 'Already Booked';
        note = availDoc.note || '';
      }

      const base = {
        date: dk,
        state,
        isPast,
        isToday: dk === todayIST,
        available: state === 'available' && !isPast,
        reason: includeDetails ? reason : state === 'available' ? '' : reason || 'Unavailable',
      };

      if (includeDetails) {
        base.note = note;
        base.updatedBy = availDoc?.updatedBy || '';
        base.updatedAt = availDoc?.updatedAt || '';
        if (linkedBooking) {
          base.booking = {
            bookingRef: linkedBooking.bookingRef,
            guestName: linkedBooking.guestName,
            phone: linkedBooking.phone,
            email: linkedBooking.email,
            experienceTitle: linkedBooking.experienceTitle,
            guestCount: linkedBooking.guestCount,
            daysCount: linkedBooking.daysCount || 1,
            date: linkedBooking.date,
            endDate: linkedBooking.endDate || linkedBooking.date,
            bookingStatus: linkedBooking.bookingStatus || linkedBooking.status,
            paymentStatus: linkedBooking.paymentStatus,
            totalAmount: linkedBooking.totalAmount,
            amountPaid: linkedBooking.amountPaid,
          };
        }
      }

      return base;
    });

    return { month: monthStr, todayIST, days };
  };

  if (includeDetails || bypassCache) return loader();
  return getCachedOrCompute(`month:${monthStr}`, loader);
}

/**
 * Lightweight availability fingerprint so public booking calendars can detect
 * admin blocks, releases, new bookings, or cancellations without full payload polling.
 */
export async function getAvailabilityStamp(monthStr = '') {
  const availCol = getAvailabilityCollection();
  const bookingsCol = getBookingsCollection();
  const monthFilter =
    monthStr && /^\d{4}-\d{2}$/.test(String(monthStr))
      ? { date: { $regex: `^${String(monthStr)}-` } }
      : null;

  const [monthAvailDocs, totalAvailCount, latestAvail, activeBookingCount, latestBooking] =
    await Promise.all([
      monthFilter
        ? availCol
            .find(monthFilter, {
              projection: { _id: 0, date: 1, status: 1, updatedAt: 1 },
            })
            .sort({ date: 1 })
            .toArray()
        : Promise.resolve([]),
      availCol.countDocuments({}),
      availCol.findOne({}, { sort: { updatedAt: -1 }, projection: { _id: 0, updatedAt: 1, date: 1, status: 1 } }),
      bookingsCol.countDocuments({
        isDeleted: { $ne: true },
        $or: [
          { bookingStatus: { $in: ['pending', 'confirmed'] } },
          { status: { $in: ['pending', 'confirmed'] } },
        ],
      }),
      bookingsCol.findOne(
        { isDeleted: { $ne: true } },
        { sort: { updatedAt: -1 }, projection: { _id: 0, updatedAt: 1, bookingStatus: 1, status: 1 } }
      ),
    ]);

  const raw = JSON.stringify({
    month: monthFilter ? String(monthStr) : '',
    monthAvailDocs,
    totalAvailCount,
    latestAvail,
    activeBookingCount,
    latestBooking,
  });

  return crypto.createHash('sha1').update(raw).digest('hex').slice(0, 16);
}
