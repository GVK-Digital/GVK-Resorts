import crypto from 'crypto';
import { ObjectId } from 'mongodb';
import {
  getActivityLogsCollection,
  getAvailabilityCollection,
  getBookingsCollection,
  getCustomersCollection,
  getEnquiriesCollection,
  getInternalNotesCollection,
  getPackagesCollection,
  getPaymentsCollection,
  getSettingsCollection,
} from './db.mjs';
import {
  authenticateAdminRequest,
  changeAdminPassword,
  confirmPasswordReset,
  loginAdmin,
  logoutAdmin,
  requestPasswordReset,
} from './adminAuth.mjs';
import {
  addDaysToDateKey,
  expandDateRange,
  expandInclusiveDates,
  formatDateKeyReadable,
  getTodayIST,
  isValidDateKey,
} from './dateUtils.mjs';
import {
  ALLOWED_EXPERIENCES,
  BLOCK_REASONS,
  BOOKING_STATUSES,
  ENQUIRY_STATUSES,
  ENQUIRY_TYPES,
  PAYMENT_STATUSES,
  acquireAtomicDateLocks,
  csvEscapeCell,
  findOverlappingActiveBookings,
  getClientIp,
  getMonthCalendarData,
  invalidateAvailabilityCache,
  releaseBookingDates,
  sanitizeText,
  upsertCustomer,
  writeActivityLog,
} from './domainService.mjs';
import { validateEmail, validatePhoneNumber } from './validation.mjs';
import {
  invalidateEmailConfigCache,
  resolveEmailConfig,
  resolvePublicBookingUrl,
  sendBookingEmailAlert,
  sendCustomerBookingCancellationEmail,
  sendTestEmailAlert,
} from './emailService.mjs';

function sendJson(res, statusCode, data) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.end(JSON.stringify(data));
}

function sendCsv(res, filename, rows) {
  const csvBody = rows.map((row) => row.map(csvEscapeCell).join(',')).join('\r\n');
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Cache-Control', 'no-store');
  res.end('\uFEFF' + csvBody);
}

function normalizeBookingRecord(b) {
  const bookingStatus = b.bookingStatus || (
    String(b.status || '').toLowerCase() === 'cancelled'
      ? 'Cancelled'
      : String(b.status || '').toLowerCase() === 'pending'
      ? 'Pending'
      : String(b.status || '').toLowerCase() === 'completed'
      ? 'Completed'
      : 'Confirmed'
  );
  const totalAmount = Number(b.totalAmount) || 0;
  const amountPaid = Number(b.amountPaid) || 0;
  const remainingAmount =
    b.remainingAmount !== undefined ? Number(b.remainingAmount) : Math.max(0, totalAmount - amountPaid);
  const paymentStatus =
    b.paymentStatus ||
    (amountPaid <= 0 ? 'Unpaid' : totalAmount > 0 && amountPaid >= totalAmount ? 'Fully Paid' : 'Advance Paid');

  return {
    _id: String(b._id || ''),
    bookingRef: b.bookingRef || '',
    customerId: b.customerId || '',
    guestName: b.guestName || 'Guest',
    phone: b.phone || '',
    email: b.email || '',
    experienceId: b.experienceId || '',
    experienceTitle: b.experienceTitle || '',
    date: b.date || '',
    endDate: b.endDate || b.date || '',
    formattedDate: b.formattedDate || (b.date ? formatDateKeyReadable(b.date) : ''),
    daysCount: Number(b.daysCount) || 1,
    duration: b.duration || '',
    guestCount: Number(b.guestCount) || 1,
    totalAmount,
    amountPaid,
    remainingAmount,
    paymentStatus,
    bookingStatus,
    paymentMethod: b.paymentMethod || '',
    paymentOption: b.paymentOption || '',
    transactionId: b.transactionId || '',
    orderId: b.orderId || '',
    cancellationReason: b.cancellationReason || '',
    cancelledAt: b.cancelledAt || '',
    cancelledBy: b.cancelledBy || '',
    source: b.source || 'website',
    createdAt: b.createdAt || '',
    updatedAt: b.updatedAt || b.createdAt || '',
  };
}

function buildObjectIdOrRefQuery(idParam, refField) {
  const clean = decodeURIComponent(String(idParam || '')).trim();
  const clauses = [{ [refField]: clean }];
  if (/^[0-9a-fA-F]{24}$/.test(clean)) {
    clauses.push({ _id: new ObjectId(clean) });
  }
  return { $or: clauses };
}

async function buildOverviewPayload() {
  const todayIST = getTodayIST();
  const bookingsCol = getBookingsCollection();
  const enquiriesCol = getEnquiriesCollection();
  const customersCol = getCustomersCollection();
  const availCol = getAvailabilityCollection();
  const logsCol = getActivityLogsCollection();

  const next14Keys = expandDateRange(todayIST, 14);

  const [allBookingsRaw, allEnquiries, totalCustomers, futureAvailDocs, recentLogs] =
    await Promise.all([
      bookingsCol.find({}).sort({ createdAt: -1 }).toArray(),
      enquiriesCol.find({}).sort({ createdAt: -1 }).toArray(),
      customersCol.countDocuments(),
      availCol
        .find(
          { date: { $gte: todayIST } },
          { projection: { _id: 0, date: 1, status: 1, reason: 1, note: 1, updatedBy: 1, updatedAt: 1 } }
        )
        .toArray(),
      logsCol.find({}).sort({ timestamp: -1 }).limit(12).toArray(),
    ]);

  const bookings = allBookingsRaw.map(normalizeBookingRecord);
  let confirmedBookings = 0;
  let pendingBookings = 0;
  let cancelledBookings = 0;
  const upcomingList = [];
  const monthBuckets = new Map();
  const next14Set = new Set(next14Keys);
  const bookingByNext14Date = new Map();

  for (const b of bookings) {
    if (b.bookingStatus === 'Confirmed') confirmedBookings += 1;
    else if (b.bookingStatus === 'Pending') pendingBookings += 1;
    else if (b.bookingStatus === 'Cancelled') cancelledBookings += 1;

    const isActive = b.bookingStatus === 'Confirmed' || b.bookingStatus === 'Pending';
    if (isActive && (b.endDate || b.date) >= todayIST) {
      upcomingList.push(b);
      if (isValidDateKey(b.date)) {
        const bDates = expandDateRange(b.date, Math.max(1, Number(b.daysCount) || 1));
        for (const dk of bDates) {
          if (next14Set.has(dk) && !bookingByNext14Date.has(dk)) {
            bookingByNext14Date.set(dk, b);
          }
        }
      }
    }

    const mKey = isValidDateKey(b.date)
      ? b.date.slice(0, 7)
      : String(b.createdAt || '').slice(0, 7);
    if (mKey) {
      if (!monthBuckets.has(mKey)) {
        monthBuckets.set(mKey, { month: mKey, confirmed: 0, pending: 0, cancelled: 0, completed: 0, total: 0 });
      }
      const bucket = monthBuckets.get(mKey);
      bucket.total += 1;
      if (b.bookingStatus === 'Confirmed') bucket.confirmed += 1;
      else if (b.bookingStatus === 'Pending') bucket.pending += 1;
      else if (b.bookingStatus === 'Cancelled') bucket.cancelled += 1;
      else if (b.bookingStatus === 'Completed') bucket.completed += 1;
    }
  }

  upcomingList.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const newEnquiries = allEnquiries.filter((e) => (e.status || 'New') === 'New').length;
  const bookingChart = Array.from(monthBuckets.values()).sort((a, b) =>
    a.month.localeCompare(b.month)
  );

  let blockedFutureCount = 0;
  const availByDate = new Map();
  for (const doc of futureAvailDocs) {
    if (doc.status === 'booked' || doc.status === 'blocked' || doc.status === 'pending') {
      blockedFutureCount += 1;
    }
    if (next14Set.has(doc.date)) {
      availByDate.set(doc.date, doc);
    }
  }

  const availabilitySummary = next14Keys.map((dk) => {
    const availDoc = availByDate.get(dk);
    const linkedBooking = bookingByNext14Date.get(dk);

    let state = 'available';
    let reason = '';
    let note = '';

    if (linkedBooking) {
      const bStatus = String(linkedBooking.bookingStatus || '').toLowerCase();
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
      isPast: false,
      isToday: dk === todayIST,
      available: state === 'available',
      reason,
      note,
      updatedBy: availDoc?.updatedBy || '',
      updatedAt: availDoc?.updatedAt || '',
    };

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
        bookingStatus: linkedBooking.bookingStatus,
        paymentStatus: linkedBooking.paymentStatus,
        totalAmount: linkedBooking.totalAmount,
        amountPaid: linkedBooking.amountPaid,
      };
    }

    return base;
  });

  return {
    ok: true,
    todayIST,
    stats: {
      totalBookings: bookings.length,
      upcomingBookings: upcomingList.length,
      confirmedBookings,
      pendingBookings,
      cancelledBookings,
      unavailableDates: blockedFutureCount,
      newEnquiries,
      totalCustomers,
    },
    bookingChart,
    recentBookings: bookings.slice(0, 8),
    latestEnquiries: allEnquiries.slice(0, 8),
    upcomingReservations: upcomingList.slice(0, 8),
    availabilitySummary,
    recentActivity: recentLogs,
  };
}

export async function handleAdminApi(req, res, pathname, parsedUrl, parseBody) {
  // Public-facing admin auth endpoints (rate-limited, never leak data)
  if (pathname === '/api/admin/auth/login' && req.method === 'POST') {
    const body = await parseBody(req);
    const wantsOverview = parsedUrl?.query?.withOverview === '1';
    const result = await loginAdmin(req, res, {
      username: body.username,
      password: body.password,
      onAuthenticated: wantsOverview ? () => buildOverviewPayload() : undefined,
    });
    if (!result.ok) {
      if (result.retryAfter) {
        res.setHeader('Retry-After', String(result.retryAfter));
      }
      return sendJson(res, result.status || 401, { ok: false, error: result.error });
    }
    return sendJson(res, 200, result);
  }

  if (pathname === '/api/admin/auth/logout' && req.method === 'POST') {
    const result = await logoutAdmin(req, res);
    return sendJson(res, 200, result);
  }

  if (pathname === '/api/admin/auth/forgot-password' && req.method === 'POST') {
    const body = await parseBody(req);
    const result = await requestPasswordReset(req, { username: body.username });
    return sendJson(res, 200, result);
  }

  if (pathname === '/api/admin/auth/reset-password' && req.method === 'POST') {
    const body = await parseBody(req);
    const result = await confirmPasswordReset(req, {
      username: body.username,
      code: body.code,
      newPassword: body.newPassword,
    });
    return sendJson(res, result.ok ? 200 : result.status || 400, result);
  }

  // Explicitly forbid public admin registration
  if (pathname === '/api/admin/auth/register') {
    return sendJson(res, 403, {
      ok: false,
      error: 'Public administrator registration is disabled.',
    });
  }

  // Every endpoint below MUST be authenticated (and state-changing calls verify CSRF token)
  const isMutation = !['GET', 'HEAD', 'OPTIONS'].includes(req.method || 'GET');
  const auth = await authenticateAdminRequest(req, res, { requireCsrf: isMutation });
  if (!auth.ok) {
    return sendJson(res, auth.status || 401, { ok: false, error: auth.error });
  }

  const adminName = auth.admin.username;
  const ip = getClientIp(req);
  const query = parsedUrl.query || {};

  // Authenticated session status
  if (pathname === '/api/admin/auth/session' && req.method === 'GET') {
    const payload = {
      ok: true,
      authenticated: true,
      csrfToken: auth.session.csrfToken,
      admin: auth.admin,
    };
    if (query.withOverview === '1') {
      payload.overview = await buildOverviewPayload();
    }
    return sendJson(res, 200, payload);
  }

  // Authenticated password change
  if (pathname === '/api/admin/auth/change-password' && req.method === 'POST') {
    const body = await parseBody(req);
    const result = await changeAdminPassword(req, auth, {
      currentPassword: body.currentPassword,
      newPassword: body.newPassword,
    });
    return sendJson(res, result.ok ? 200 : result.status || 400, result);
  }

  // Lightweight live-sync fingerprint for automatic background refresh
  if (pathname === '/api/admin/sync-stamp' && req.method === 'GET') {
    const bookingsCol = getBookingsCollection();
    const enquiriesCol = getEnquiriesCollection();
    const availCol = getAvailabilityCollection();
    const customersCol = getCustomersCollection();
    const logsCol = getActivityLogsCollection();

    const [
      bookingCount,
      latestBooking,
      enquiryCount,
      newEnquiries,
      latestEnquiry,
      availCount,
      latestAvail,
      customerCount,
      latestCustomer,
      latestLog,
    ] = await Promise.all([
      bookingsCol.countDocuments({}),
      bookingsCol
        .find({}, { projection: { _id: 1, updatedAt: 1, createdAt: 1, bookingStatus: 1, paymentStatus: 1 } })
        .sort({ updatedAt: -1, createdAt: -1, _id: -1 })
        .limit(1)
        .toArray(),
      enquiriesCol.countDocuments({}),
      enquiriesCol.countDocuments({ $or: [{ status: 'New' }, { status: { $exists: false } }] }),
      enquiriesCol
        .find({}, { projection: { _id: 1, updatedAt: 1, createdAt: 1, status: 1 } })
        .sort({ updatedAt: -1, createdAt: -1, _id: -1 })
        .limit(1)
        .toArray(),
      availCol.countDocuments({ status: { $in: ['booked', 'blocked', 'pending'] } }),
      availCol
        .find({}, { projection: { _id: 1, updatedAt: 1, createdAt: 1, status: 1 } })
        .sort({ updatedAt: -1, createdAt: -1, _id: -1 })
        .limit(1)
        .toArray(),
      customersCol.countDocuments({}),
      customersCol
        .find({}, { projection: { _id: 1, updatedAt: 1, createdAt: 1 } })
        .sort({ updatedAt: -1, createdAt: -1, _id: -1 })
        .limit(1)
        .toArray(),
      logsCol
        .find({}, { projection: { _id: 1, timestamp: 1 } })
        .sort({ timestamp: -1, _id: -1 })
        .limit(1)
        .toArray(),
    ]);

    const keyOf = (arr, ...extras) => {
      const doc = arr?.[0];
      if (!doc) return '0';
      const extraVals = extras.map((field) => doc[field] || '').join(':');
      return `${String(doc._id)}:${doc.updatedAt || doc.timestamp || doc.createdAt || ''}${extraVals ? `:${extraVals}` : ''}`;
    };

    const stamp = [
      `${bookingCount}:${keyOf(latestBooking, 'bookingStatus', 'paymentStatus')}`,
      `${enquiryCount}:${newEnquiries}:${keyOf(latestEnquiry, 'status')}`,
      `${availCount}:${keyOf(latestAvail, 'status')}`,
      `${customerCount}:${keyOf(latestCustomer)}`,
      `${keyOf(latestLog)}`,
    ].join('|');

    return sendJson(res, 200, { ok: true, stamp, newEnquiries });
  }

  // =========================================================================
  // 1. OVERVIEW DASHBOARD: GET /api/admin/overview
  // =========================================================================
  if (pathname === '/api/admin/overview' && req.method === 'GET') {
    const overview = await buildOverviewPayload();
    return sendJson(res, 200, overview);
  }

  // =========================================================================
  // 2. BOOKING MANAGEMENT: GET/POST/PATCH/EXPORT
  // =========================================================================
  if (pathname === '/api/admin/bookings/export' && req.method === 'GET') {
    const bookingsCol = getBookingsCollection();
    const raw = await bookingsCol.find({}).sort({ createdAt: -1 }).toArray();
    const filtered = filterBookingsList(raw.map(normalizeBookingRecord), query);

    const header = [
      'Booking ID',
      'Customer Name',
      'Phone Number',
      'Email Address',
      'Experience Type',
      'Booking Date',
      'End Date',
      'Duration',
      'Guests',
      'Total Amount (INR)',
      'Advance / Paid Amount (INR)',
      'Remaining Amount (INR)',
      'Payment Status',
      'Booking Status',
      'Source',
      'Cancellation Reason',
      'Created Date',
    ];
    const rows = [
      header,
      ...filtered.map((b) => [
        b.bookingRef,
        b.guestName,
        b.phone,
        b.email,
        b.experienceTitle,
        b.date,
        b.endDate,
        b.duration,
        b.guestCount,
        b.totalAmount,
        b.amountPaid,
        b.remainingAmount,
        b.paymentStatus,
        b.bookingStatus,
        b.source,
        b.cancellationReason,
        b.createdAt,
      ]),
    ];

    await writeActivityLog({
      action: 'Exported Bookings CSV',
      category: 'reports',
      affectedRecord: `${filtered.length} bookings`,
      adminUsername: adminName,
      ip,
    });

    return sendCsv(res, `gvk-bookings-${getTodayIST()}.csv`, rows);
  }

  if (pathname === '/api/admin/bookings' && req.method === 'GET') {
    const bookingsCol = getBookingsCollection();
    const raw = await bookingsCol.find({}).sort({ createdAt: -1 }).toArray();
    const filtered = filterBookingsList(raw.map(normalizeBookingRecord), query);
    return sendJson(res, 200, {
      ok: true,
      count: filtered.length,
      bookings: filtered,
    });
  }

  if (pathname === '/api/admin/bookings' && req.method === 'POST') {
    const body = await parseBody(req);
    const guestName = sanitizeText(body.guestName, 120);
    const phone = sanitizeText(body.phone, 30);
    const email = sanitizeText(body.email, 120).toLowerCase();
    const experienceId = sanitizeText(body.experienceId || 'day-outing', 40);
    const date = sanitizeText(body.date, 16);
    const daysCount = Math.max(1, Math.min(30, Number(body.daysCount) || 1));
    const guestCount = Math.max(1, Math.min(500, Number(body.guestCount) || 1));
    const bookingStatus = BOOKING_STATUSES.includes(body.bookingStatus)
      ? body.bookingStatus
      : 'Confirmed';
    const paymentMethod = sanitizeText(body.paymentMethod || 'cash', 40);
    const paymentOption = sanitizeText(body.paymentOption || 'advance', 20);
    const note = sanitizeText(body.note, 500);

    if (!guestName || guestName.length < 2) {
      return sendJson(res, 400, { ok: false, error: 'Customer name must be at least 2 characters.' });
    }
    const phoneVal = validatePhoneNumber(phone);
    if (!phoneVal.isValid) {
      return sendJson(res, 400, { ok: false, error: phoneVal.error });
    }
    if (email) {
      const emailVal = validateEmail(email);
      if (!emailVal.isValid) {
        return sendJson(res, 400, { ok: false, error: emailVal.error });
      }
    }
    if (!isValidDateKey(date)) {
      return sendJson(res, 400, { ok: false, error: 'Valid booking date (YYYY-MM-DD) is required.' });
    }

    const pkg = ALLOWED_EXPERIENCES[experienceId] || ALLOWED_EXPERIENCES['day-outing'];
    const totalAmount =
      body.totalAmount !== undefined && Number(body.totalAmount) >= 0
        ? Number(body.totalAmount)
        : pkg.price * daysCount;
    const amountPaid = Math.max(0, Math.min(totalAmount, Number(body.amountPaid) || 0));
    const remainingAmount = Math.max(0, totalAmount - amountPaid);
    const paymentStatus = PAYMENT_STATUSES.includes(body.paymentStatus)
      ? body.paymentStatus
      : amountPaid <= 0
      ? 'Unpaid'
      : amountPaid >= totalAmount && totalAmount > 0
      ? 'Fully Paid'
      : 'Advance Paid';

    const bookingRef = `GVK-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
    const dateKeys = expandDateRange(date, daysCount);
    const endDate = dateKeys[dateKeys.length - 1];
    const nowIso = new Date().toISOString();

    let lockResult = null;
    if (bookingStatus === 'Confirmed' || bookingStatus === 'Pending') {
      lockResult = await acquireAtomicDateLocks({
        dateKeys,
        status: bookingStatus === 'Pending' ? 'pending' : 'booked',
        reason: bookingStatus === 'Pending' ? 'Pending Reservation' : 'Already Booked',
        note: note || `Manual booking by ${adminName}`,
        bookingRef,
        holdExpiresAt: '',
        updatedBy: adminName,
      });

      if (!lockResult.ok) {
        return sendJson(res, 409, {
          ok: false,
          code: 'DATE_UNAVAILABLE',
          error: lockResult.error || `Date ${lockResult.conflictDate} is already unavailable.`,
        });
      }
    }

    const customer = await upsertCustomer({ fullName: guestName, phone, email });
    const formattedDate =
      daysCount > 1
        ? `${formatDateKeyReadable(date)} – ${formatDateKeyReadable(endDate)}`
        : formatDateKeyReadable(date);

    const txnId =
      amountPaid > 0
        ? sanitizeText(body.transactionId, 60) ||
          `TXN-MANUAL-${crypto.randomBytes(3).toString('hex').toUpperCase()}`
        : '';

    const bookingDoc = {
      bookingRef,
      orderId: '',
      transactionId: txnId,
      paymentMethod,
      paymentOption,
      status: bookingStatus,
      bookingStatus,
      paymentStatus,
      amountPaid,
      totalAmount,
      remainingAmount,
      guestName,
      email,
      phone,
      customerId: customer.customerId,
      experienceId,
      experienceTitle: pkg.displayTitle,
      guestCount,
      date,
      endDate,
      formattedDate,
      daysCount,
      duration: daysCount > 1 ? `${daysCount} Days (${pkg.duration})` : pkg.duration,
      source: 'manual',
      createdBy: adminName,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const bookingsCol = getBookingsCollection();
    try {
      await bookingsCol.insertOne(bookingDoc);
    } catch (insertErr) {
      if (lockResult?.lockToken) {
        await releaseBookingDates(bookingRef, adminName);
      }
      throw insertErr;
    }

    const postCreateTasks = [
      writeActivityLog({
        action: 'Manual Booking Created',
        category: 'booking',
        affectedRecord: `${bookingRef} (${guestName} • ${date})`,
        affectedId: bookingRef,
        newValue: { bookingStatus, paymentStatus, amountPaid, totalAmount, date, daysCount },
        adminUsername: adminName,
        ip,
      }),
    ];

    if (amountPaid > 0) {
      const paymentsCol = getPaymentsCollection();
      postCreateTasks.push(
        paymentsCol.insertOne({
          paymentId: `PAY-${crypto.randomBytes(5).toString('hex').toUpperCase()}`,
          transactionId: txnId,
          orderId: '',
          bookingRef,
          customerId: customer.customerId,
          amount: amountPaid,
          type: 'payment',
          method: paymentMethod,
          paymentOption,
          status: 'Completed',
          note: 'Initial payment recorded with manual booking',
          recordedBy: adminName,
          createdAt: nowIso,
        })
      );
    }

    if (note) {
      const notesCol = getInternalNotesCollection();
      postCreateTasks.push(
        notesCol.insertOne({
          noteId: `NOTE-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
          entityType: 'booking',
          entityId: bookingRef,
          content: note,
          authorUsername: adminName,
          createdAt: nowIso,
        })
      );
    }

    const emailTask = sendBookingEmailAlert({ ...bookingDoc, staffNote: note }).catch((e) =>
      console.error('[Email Error]', e)
    );
    if (process.env.VERCEL) {
      postCreateTasks.push(emailTask);
    }

    await Promise.all(postCreateTasks);

    return sendJson(res, 201, {
      ok: true,
      booking: normalizeBookingRecord(bookingDoc),
    });
  }

  const bookingMatch = pathname.match(/^\/api\/admin\/bookings\/([^/]+)$/);
  if (bookingMatch) {
    const idParam = bookingMatch[1];
    const bookingsCol = getBookingsCollection();
    const existingRaw = await bookingsCol.findOne(buildObjectIdOrRefQuery(idParam, 'bookingRef'));
    if (!existingRaw) {
      return sendJson(res, 404, { ok: false, error: 'Booking not found.' });
    }
    const existing = normalizeBookingRecord(existingRaw);

    if (req.method === 'GET') {
      const paymentsCol = getPaymentsCollection();
      const notesCol = getInternalNotesCollection();
      const customersCol = getCustomersCollection();

      const [payments, notes, customer] = await Promise.all([
        paymentsCol.find({ bookingRef: existing.bookingRef }).sort({ createdAt: -1 }).toArray(),
        notesCol
          .find({ entityType: 'booking', entityId: existing.bookingRef })
          .sort({ createdAt: -1 })
          .toArray(),
        existing.customerId ? customersCol.findOne({ customerId: existing.customerId }) : null,
      ]);

      return sendJson(res, 200, {
        ok: true,
        booking: existing,
        payments,
        notes,
        customer,
      });
    }

    if (req.method === 'PATCH') {
      const body = await parseBody(req);
      const nowIso = new Date().toISOString();
      const patch = { updatedAt: nowIso };
      const logsToWrite = [];
      let cancellationEmailContext = null;

      // 1. Permitted booking status update or cancellation
      if (body.bookingStatus !== undefined) {
        const nextStatus = sanitizeText(body.bookingStatus, 30);
        if (!BOOKING_STATUSES.includes(nextStatus)) {
          return sendJson(res, 400, { ok: false, error: 'Invalid booking status.' });
        }

        if (nextStatus !== existing.bookingStatus) {
          if (nextStatus === 'Cancelled') {
            const reason = sanitizeText(body.cancellationReason, 400);
            if (!reason || reason.length < 3) {
              return sendJson(res, 400, {
                ok: false,
                error: 'A cancellation reason is required to cancel a booking.',
              });
            }
            patch.bookingStatus = 'Cancelled';
            patch.status = 'Cancelled';
            patch.cancellationReason = reason;
            patch.cancelledAt = nowIso;
            patch.cancelledBy = adminName;

            // Payment & refund handling when cancelling an order with payments
            if (existing.amountPaid > 0 && body.refundAction) {
              const paymentsCol = getPaymentsCollection();
              if (body.refundAction === 'full_refund') {
                await paymentsCol.insertOne({
                  paymentId: `REF-${crypto.randomBytes(5).toString('hex').toUpperCase()}`,
                  transactionId: `RFND-${existing.bookingRef}-${Date.now()}`,
                  bookingRef: existing.bookingRef,
                  customerId: existing.customerId,
                  amount: existing.amountPaid,
                  type: 'refund',
                  method: 'refund',
                  paymentOption: 'refund',
                  status: 'Completed',
                  note: `Full refund upon cancellation: ${reason}`,
                  recordedBy: adminName,
                  createdAt: nowIso,
                });
                patch.paymentStatus = 'Refunded';
              } else if (body.refundAction === 'partial_refund') {
                const refundAmt = Math.max(
                  0,
                  Math.min(existing.amountPaid, Number(body.refundAmount) || 0)
                );
                if (refundAmt <= 0) {
                  return sendJson(res, 400, {
                    ok: false,
                    error: 'Partial refund amount must be greater than 0.',
                  });
                }
                await paymentsCol.insertOne({
                  paymentId: `REF-${crypto.randomBytes(5).toString('hex').toUpperCase()}`,
                  transactionId: `RFND-${existing.bookingRef}-${Date.now()}`,
                  bookingRef: existing.bookingRef,
                  customerId: existing.customerId,
                  amount: refundAmt,
                  type: 'refund',
                  method: 'refund',
                  paymentOption: 'partial_refund',
                  status: 'Completed',
                  note: `Partial refund upon cancellation: ${reason}`,
                  recordedBy: adminName,
                  createdAt: nowIso,
                });
                patch.paymentStatus = 'Partially Refunded';
              }
            }

            const released = await releaseBookingDates(existing.bookingRef, adminName);
            cancellationEmailContext = { reason };
            logsToWrite.push({
              action: 'Booking Cancelled',
              category: 'booking',
              affectedRecord: `${existing.bookingRef} (${existing.guestName})`,
              affectedId: existing.bookingRef,
              previousValue: { bookingStatus: existing.bookingStatus, date: existing.date },
              newValue: {
                bookingStatus: 'Cancelled',
                reason,
                releasedDates: released,
                paymentStatus: patch.paymentStatus || existing.paymentStatus,
              },
            });
          } else if (nextStatus === 'Confirmed') {
            const dateKeys = expandDateRange(existing.date, existing.daysCount);
            if (existing.bookingStatus === 'Cancelled') {
              const lock = await acquireAtomicDateLocks({
                dateKeys,
                status: 'booked',
                reason: 'Already Booked',
                bookingRef: existing.bookingRef,
                holdOrderId: existing.orderId || '',
                updatedBy: adminName,
              });
              if (!lock.ok) {
                return sendJson(res, 409, {
                  ok: false,
                  error: lock.error || 'Date is no longer available to re-confirm this cancelled booking.',
                });
              }
            } else {
              const lock = await acquireAtomicDateLocks({
                dateKeys,
                status: 'booked',
                reason: 'Already Booked',
                note: `Booking ${existing.bookingRef} confirmed`,
                bookingRef: existing.bookingRef,
                holdOrderId: existing.orderId || '',
                holdExpiresAt: '',
                updatedBy: adminName,
              });
              if (!lock.ok) {
                return sendJson(res, 409, { ok: false, error: lock.error });
              }
            }
            patch.bookingStatus = 'Confirmed';
            patch.status = 'Confirmed';
            patch.cancellationReason = '';
            patch.cancelledAt = '';
            patch.cancelledBy = '';
            logsToWrite.push({
              action: 'Booking Status Updated',
              category: 'booking',
              affectedRecord: existing.bookingRef,
              affectedId: existing.bookingRef,
              previousValue: existing.bookingStatus,
              newValue: 'Confirmed',
            });
          } else if (nextStatus === 'Pending') {
            const dateKeys = expandDateRange(existing.date, existing.daysCount);
            const lock = await acquireAtomicDateLocks({
              dateKeys,
              status: 'pending',
              reason: 'Pending Reservation',
              note: `Booking ${existing.bookingRef} marked Pending`,
              bookingRef: existing.bookingRef,
              holdOrderId: existing.orderId || '',
              holdExpiresAt: '',
              updatedBy: adminName,
            });
            if (!lock.ok) {
              return sendJson(res, 409, { ok: false, error: lock.error });
            }
            patch.bookingStatus = 'Pending';
            patch.status = 'Pending';
            logsToWrite.push({
              action: 'Booking Status Updated',
              category: 'booking',
              affectedRecord: existing.bookingRef,
              affectedId: existing.bookingRef,
              previousValue: existing.bookingStatus,
              newValue: 'Pending',
            });
          } else {
            // Completed (or other valid transition)
            if (nextStatus === 'Completed') {
              const dateKeys = expandDateRange(existing.date, existing.daysCount);
              await getAvailabilityCollection().updateMany(
                { date: { $in: dateKeys }, bookingRef: existing.bookingRef },
                {
                  $set: {
                    status: 'booked',
                    reason: 'Completed Booking',
                    holdExpiresAt: '',
                    updatedBy: adminName,
                    updatedAt: nowIso,
                  },
                }
              );
              invalidateAvailabilityCache();
            }
            patch.bookingStatus = nextStatus;
            patch.status = nextStatus;
            logsToWrite.push({
              action: 'Booking Status Updated',
              category: 'booking',
              affectedRecord: existing.bookingRef,
              affectedId: existing.bookingRef,
              previousValue: existing.bookingStatus,
              newValue: nextStatus,
            });
          }
        }
      }

      // 2. Record an additional payment transaction (never silently overwriting confirmed history!)
      if (body.recordPayment !== undefined) {
        const payAmt = Number(body.recordPayment?.amount);
        if (!Number.isFinite(payAmt) || payAmt <= 0) {
          return sendJson(res, 400, {
            ok: false,
            error: 'Payment amount must be greater than 0.',
          });
        }
        if (existing.remainingAmount <= 0 || payAmt > existing.remainingAmount) {
          return sendJson(res, 400, {
            ok: false,
            error: `Payment amount cannot exceed remaining balance (${existing.remainingAmount}).`,
          });
        }
        const payMethod = sanitizeText(body.recordPayment.method || 'cash', 40);
        const payNote = sanitizeText(body.recordPayment.note || 'Recorded by admin', 240);
        const paymentsCol = getPaymentsCollection();

        await paymentsCol.insertOne({
          paymentId: `PAY-${crypto.randomBytes(5).toString('hex').toUpperCase()}`,
          transactionId:
            sanitizeText(body.recordPayment.transactionId, 60) ||
            `TXN-ADM-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
          bookingRef: existing.bookingRef,
          customerId: existing.customerId,
          amount: payAmt,
          type: 'payment',
          method: payMethod,
          paymentOption: payAmt >= existing.remainingAmount ? 'balance' : 'partial',
          status: 'Completed',
          note: payNote,
          recordedBy: adminName,
          createdAt: nowIso,
        });

        const nextPaid = existing.amountPaid + payAmt;
        const nextRemaining = Math.max(0, existing.totalAmount - nextPaid);
        const nextPayStatus =
          existing.totalAmount > 0 && nextPaid >= existing.totalAmount ? 'Fully Paid' : 'Advance Paid';

        patch.amountPaid = nextPaid;
        patch.remainingAmount = nextRemaining;
        patch.paymentStatus = nextPayStatus;

        logsToWrite.push({
          action: 'Payment Recorded',
          category: 'payment',
          affectedRecord: existing.bookingRef,
          affectedId: existing.bookingRef,
          previousValue: { amountPaid: existing.amountPaid, paymentStatus: existing.paymentStatus },
          newValue: { amountPaid: nextPaid, addedAmount: payAmt, paymentStatus: nextPayStatus, method: payMethod },
        });
      } else if (body.paymentStatus !== undefined && body.paymentStatus !== existing.paymentStatus) {
        const nextPayStatus = sanitizeText(body.paymentStatus, 40);
        if (!PAYMENT_STATUSES.includes(nextPayStatus)) {
          return sendJson(res, 400, { ok: false, error: 'Invalid payment status.' });
        }
        patch.paymentStatus = nextPayStatus;
        logsToWrite.push({
          action: 'Payment Status Updated',
          category: 'payment',
          affectedRecord: existing.bookingRef,
          affectedId: existing.bookingRef,
          previousValue: existing.paymentStatus,
          newValue: nextPayStatus,
        });
      }

      // 3. Optional internal note
      if (body.internalNote && sanitizeText(body.internalNote, 800)) {
        const notesCol = getInternalNotesCollection();
        await notesCol.insertOne({
          noteId: `NOTE-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
          entityType: 'booking',
          entityId: existing.bookingRef,
          content: sanitizeText(body.internalNote, 800),
          authorUsername: adminName,
          createdAt: nowIso,
        });
        logsToWrite.push({
          action: 'Booking Internal Note Added',
          category: 'booking',
          affectedRecord: existing.bookingRef,
          affectedId: existing.bookingRef,
          newValue: sanitizeText(body.internalNote, 120),
        });
      }

      let cancellationEmail = null;
      const emailPromise = cancellationEmailContext
        ? sendCustomerBookingCancellationEmail(
            { ...existing, ...patch },
            {
              reason: cancellationEmailContext.reason,
              cancelledBy: adminName,
              bookingUrl: resolvePublicBookingUrl(req),
            }
          )
            .then((mailRes) => {
              cancellationEmail = {
                sent: Boolean(mailRes?.ok),
                recipient: mailRes?.recipient || existing.email || '',
                error: mailRes?.ok ? undefined : mailRes?.error || 'Could not send email.',
              };
            })
            .catch((err) => {
              cancellationEmail = {
                sent: false,
                recipient: existing.email || '',
                error: err?.message || 'Email dispatch error.',
              };
            })
        : Promise.resolve();

      await Promise.all([
        bookingsCol.updateOne({ _id: existingRaw._id }, { $set: patch }),
        emailPromise,
        ...logsToWrite.map((l) => writeActivityLog({ ...l, adminUsername: adminName, ip })),
      ]);

      return sendJson(res, 200, {
        ok: true,
        booking: normalizeBookingRecord({ ...existingRaw, ...patch }),
        ...(cancellationEmail ? { cancellationEmail } : {}),
      });
    }
  }

  // =========================================================================
  // 3. DATE-WISE AVAILABILITY MANAGEMENT: GET / POST
  // =========================================================================
  if (pathname === '/api/admin/availability' && req.method === 'GET') {
    const todayIST = getTodayIST();
    const monthStr =
      typeof query.month === 'string' && /^\d{4}-\d{2}$/.test(query.month)
        ? query.month
        : todayIST.slice(0, 7);

    const availCol = getAvailabilityCollection();
    const [monthData, upcomingOccupied] = await Promise.all([
      getMonthCalendarData(monthStr, { includeDetails: true }),
      availCol
        .find({ date: { $gte: todayIST }, status: { $in: ['booked', 'blocked', 'pending'] } })
        .sort({ date: 1 })
        .limit(120)
        .toArray(),
    ]);

    return sendJson(res, 200, {
      ok: true,
      ...monthData,
      upcomingOccupied,
    });
  }

  if (pathname === '/api/admin/availability/update' && req.method === 'POST') {
    const body = await parseBody(req);
    const targetStatus = sanitizeText(body.status, 30).toLowerCase(); // 'available' | 'blocked' | 'unavailable'
    const reason = sanitizeText(body.reason || 'Other', 80);
    const note = sanitizeText(body.note, 400);

    let dates = [];
    if (Array.isArray(body.dates) && body.dates.length > 0) {
      dates = body.dates.filter(isValidDateKey);
    } else if (body.startDate && body.endDate) {
      if (!isValidDateKey(body.startDate) || !isValidDateKey(body.endDate)) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Please select a valid start and end date.',
        });
      }
      if (body.endDate < body.startDate) {
        return sendJson(res, 400, {
          ok: false,
          error: 'End date must be on or after start date.',
        });
      }
      const startMs = Date.parse(`${body.startDate}T00:00:00Z`);
      const endMs = Date.parse(`${body.endDate}T00:00:00Z`);
      const diffDays = Math.round((endMs - startMs) / 86400000) + 1;
      if (diffDays > 90) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Date range updates are limited to 90 days at a time.',
        });
      }
      dates = expandInclusiveDates(body.startDate, body.endDate);
    } else if (isValidDateKey(body.date)) {
      dates = [body.date];
    }

    if (dates.length === 0) {
      return sendJson(res, 400, {
        ok: false,
        error: 'Please select a valid date or date range.',
      });
    }

    const todayIST = getTodayIST();
    const pastDates = dates.filter((d) => d < todayIST);
    if (pastDates.length > 0) {
      return sendJson(res, 400, {
        ok: false,
        error: `Past dates cannot be modified (${pastDates[0]}).`,
      });
    }

    const availCol = getAvailabilityCollection();
    const nowIso = new Date().toISOString();

    if (targetStatus === 'available') {
      // Section 8 critical safeguard: NEVER mark a date occupied by an active booking as available!
      const [conflicts, prevRows] = await Promise.all([
        findOverlappingActiveBookings(dates),
        availCol.find({ date: { $in: dates } }).toArray(),
      ]);
      if (conflicts.length > 0) {
        const firstConflict = conflicts[0];
        return sendJson(res, 409, {
          ok: false,
          error: `Date ${firstConflict.dates[0]} is occupied by active booking ${firstConflict.booking.bookingRef} (${firstConflict.booking.guestName}). Cancel the booking properly instead of overriding availability.`,
        });
      }

      await Promise.all([
        availCol.bulkWrite(
          dates.map((d) => ({
            updateOne: {
              filter: { date: d },
              update: {
                $set: {
                  date: d,
                  status: 'available',
                  reason: '',
                  note: '',
                  bookingRef: '',
                  holdOrderId: '',
                  holdExpiresAt: '',
                  lockToken: '',
                  updatedBy: adminName,
                  updatedAt: nowIso,
                },
              },
              upsert: true,
            },
          })),
          { writeConcern: { w: 'majority' } }
        ),
        writeActivityLog({
          action: dates.length > 1 ? 'Multiple Dates Restored to Available' : 'Date Marked Available',
          category: 'availability',
          affectedRecord: dates.length > 1 ? `${dates[0]} → ${dates[dates.length - 1]} (${dates.length} days)` : dates[0],
          affectedId: dates[0],
          previousValue: prevRows.map((r) => ({ date: r.date, status: r.status, reason: r.reason })),
          newValue: { status: 'available', dates },
          adminUsername: adminName,
          ip,
        }),
      ]);
      invalidateAvailabilityCache();

      return sendJson(res, 200, {
        ok: true,
        updatedDates: dates,
        status: 'available',
      });
    }

    if (targetStatus === 'blocked' || targetStatus === 'unavailable') {
      if (!BLOCK_REASONS.includes(reason)) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Please select a valid unavailable/block reason.',
        });
      }

      const [conflicts, prevRows] = await Promise.all([
        findOverlappingActiveBookings(dates),
        availCol.find({ date: { $in: dates } }).toArray(),
      ]);
      if (conflicts.length > 0) {
        return sendJson(res, 409, {
          ok: false,
          error: `Date ${conflicts[0].dates[0]} already has an active booking (${conflicts[0].booking.bookingRef}).`,
        });
      }

      await Promise.all([
        availCol.bulkWrite(
          dates.map((d) => ({
            updateOne: {
              filter: { date: d },
              update: {
                $set: {
                  date: d,
                  status: 'blocked',
                  reason,
                  note,
                  bookingRef: '',
                  holdOrderId: '',
                  holdExpiresAt: '',
                  lockToken: '',
                  updatedBy: adminName,
                  updatedAt: nowIso,
                },
              },
              upsert: true,
            },
          })),
          { writeConcern: { w: 'majority' } }
        ),
        writeActivityLog({
          action: dates.length > 1 ? 'Date Range Blocked' : 'Date Marked Unavailable',
          category: 'availability',
          affectedRecord: dates.length > 1 ? `${dates[0]} → ${dates[dates.length - 1]} (${dates.length} days)` : dates[0],
          affectedId: dates[0],
          previousValue: prevRows.map((r) => ({ date: r.date, status: r.status })),
          newValue: { status: 'blocked', reason, note, dates },
          adminUsername: adminName,
          ip,
        }),
      ]);
      invalidateAvailabilityCache();

      return sendJson(res, 200, {
        ok: true,
        updatedDates: dates,
        status: 'blocked',
        reason,
      });
    }

    return sendJson(res, 400, {
      ok: false,
      error: 'Status must be "available" or "unavailable".',
    });
  }

  // =========================================================================
  // 4. ENQUIRY MANAGEMENT: GET / PATCH / DELETE
  // =========================================================================
  if (pathname === '/api/admin/enquiries' && req.method === 'GET') {
    const enquiriesCol = getEnquiriesCollection();
    const notesCol = getInternalNotesCollection();

    const [allRaw, notesRaw] = await Promise.all([
      enquiriesCol.find({}).sort({ createdAt: -1 }).toArray(),
      notesCol.find({ entityType: 'enquiry' }).sort({ createdAt: -1 }).toArray(),
    ]);

    const notesByEnq = new Map();
    for (const n of notesRaw) {
      if (!notesByEnq.has(n.entityId)) notesByEnq.set(n.entityId, []);
      notesByEnq.get(n.entityId).push(n);
    }

    const normalized = allRaw.map((e) => {
      const ref = e.enquiryRef || String(e._id);
      return {
        _id: String(e._id),
        enquiryRef: ref,
        fullName: e.fullName || 'Visitor',
        phone: e.phone || '',
        email: e.email || '',
        enquiryType: e.enquiryType || 'General Enquiry',
        message: e.message || '',
        status: e.status || 'New',
        followUpDate: e.followUpDate || '',
        customerId: e.customerId || '',
        createdAt: e.createdAt || '',
        updatedAt: e.updatedAt || e.createdAt || '',
        notes: notesByEnq.get(ref) || [],
      };
    });

    const newCount = normalized.filter((e) => e.status === 'New').length;
    const q = String(query.q || '').trim().toLowerCase();
    const typeFilter = String(query.enquiryType || '').trim();
    const statusFilter = String(query.status || '').trim();

    const filtered = normalized.filter((e) => {
      if (typeFilter && typeFilter !== 'ALL' && e.enquiryType !== typeFilter) return false;
      if (statusFilter && statusFilter !== 'ALL' && e.status !== statusFilter) return false;
      if (q) {
        const hay = `${e.enquiryRef} ${e.fullName} ${e.phone} ${e.email} ${e.message}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return sendJson(res, 200, {
      ok: true,
      newCount,
      count: filtered.length,
      enquiries: filtered,
    });
  }

  const enquiryMatch = pathname.match(/^\/api\/admin\/enquiries\/([^/]+)$/);
  if (enquiryMatch) {
    const idParam = enquiryMatch[1];
    const enquiriesCol = getEnquiriesCollection();
    const existing = await enquiriesCol.findOne(buildObjectIdOrRefQuery(idParam, 'enquiryRef'));
    if (!existing) {
      return sendJson(res, 404, { ok: false, error: 'Enquiry not found.' });
    }
    const ref = existing.enquiryRef || String(existing._id);

    if (req.method === 'PATCH') {
      const body = await parseBody(req);
      const nowIso = new Date().toISOString();
      const patch = { updatedAt: nowIso };
      const logs = [];

      if (body.status !== undefined && body.status !== existing.status) {
        const nextStatus = sanitizeText(body.status, 40);
        if (!ENQUIRY_STATUSES.includes(nextStatus)) {
          return sendJson(res, 400, { ok: false, error: 'Invalid enquiry status.' });
        }
        patch.status = nextStatus;
        logs.push({
          action: 'Enquiry Status Updated',
          category: 'enquiry',
          affectedRecord: `${ref} (${existing.fullName})`,
          affectedId: ref,
          previousValue: existing.status || 'New',
          newValue: nextStatus,
        });
      }

      if (body.enquiryType !== undefined && body.enquiryType !== existing.enquiryType) {
        const nextType = sanitizeText(body.enquiryType, 60);
        if (!ENQUIRY_TYPES.includes(nextType)) {
          return sendJson(res, 400, { ok: false, error: 'Invalid enquiry type.' });
        }
        patch.enquiryType = nextType;
        logs.push({
          action: 'Enquiry Type Updated',
          category: 'enquiry',
          affectedRecord: ref,
          affectedId: ref,
          previousValue: existing.enquiryType || 'General Enquiry',
          newValue: nextType,
        });
      }

      if (body.followUpDate !== undefined && body.followUpDate !== existing.followUpDate) {
        const nextFollow = sanitizeText(body.followUpDate, 20);
        patch.followUpDate = nextFollow;
        logs.push({
          action: 'Enquiry Follow-up Date Set',
          category: 'enquiry',
          affectedRecord: ref,
          affectedId: ref,
          previousValue: existing.followUpDate || null,
          newValue: nextFollow || null,
        });
      }

      const notesCol = getInternalNotesCollection();
      const dbOps = [enquiriesCol.updateOne({ _id: existing._id }, { $set: patch })];

      if (body.note && sanitizeText(body.note, 800)) {
        const noteDoc = {
          noteId: `NOTE-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
          entityType: 'enquiry',
          entityId: ref,
          content: sanitizeText(body.note, 800),
          authorUsername: adminName,
          createdAt: nowIso,
        };
        dbOps.push(notesCol.insertOne(noteDoc));
        logs.push({
          action: 'Enquiry Internal Note Added',
          category: 'enquiry',
          affectedRecord: `${ref} (${existing.fullName})`,
          affectedId: ref,
          newValue: noteDoc.content.slice(0, 120),
        });
      }

      await Promise.all([
        ...dbOps,
        ...logs.map((l) => writeActivityLog({ ...l, adminUsername: adminName, ip })),
      ]);

      const [updated, notes] = await Promise.all([
        enquiriesCol.findOne({ _id: existing._id }),
        notesCol.find({ entityType: 'enquiry', entityId: ref }).sort({ createdAt: -1 }).toArray(),
      ]);

      return sendJson(res, 200, {
        ok: true,
        enquiry: {
          ...updated,
          _id: String(updated._id),
          enquiryRef: ref,
          notes,
        },
      });
    }

    if (req.method === 'DELETE') {
      const notesCol = getInternalNotesCollection();
      await Promise.all([
        enquiriesCol.deleteOne({ _id: existing._id }),
        notesCol.deleteMany({ entityType: 'enquiry', entityId: ref }),
        writeActivityLog({
          action: 'Enquiry Deleted',
          category: 'enquiry',
          affectedRecord: `${ref} (${existing.fullName})`,
          affectedId: ref,
          previousValue: {
            fullName: existing.fullName,
            phone: existing.phone,
            email: existing.email,
            status: existing.status,
            message: existing.message,
          },
          adminUsername: adminName,
          ip,
        }),
      ]);

      return sendJson(res, 200, { ok: true, deletedId: ref });
    }
  }

  // =========================================================================
  // 5. CUSTOMERS MANAGEMENT: GET / PATCH
  // =========================================================================
  if (pathname === '/api/admin/customers' && req.method === 'GET') {
    const customersCol = getCustomersCollection();
    const bookingsCol = getBookingsCollection();
    const enquiriesCol = getEnquiriesCollection();

    const [customers, bookingsRaw, enquiriesRaw] = await Promise.all([
      customersCol.find({}).sort({ updatedAt: -1 }).toArray(),
      bookingsCol.find({}, { projection: { _id: 0, customerId: 1, date: 1 } }).toArray(),
      enquiriesCol.find({}, { projection: { _id: 0, customerId: 1 } }).toArray(),
    ]);

    const bookingsByCustomer = new Map();
    for (const b of bookingsRaw) {
      if (!b.customerId) continue;
      if (!bookingsByCustomer.has(b.customerId)) bookingsByCustomer.set(b.customerId, []);
      bookingsByCustomer.get(b.customerId).push(b);
    }
    const enquiryCountByCustomer = new Map();
    for (const e of enquiriesRaw) {
      if (!e.customerId) continue;
      enquiryCountByCustomer.set(e.customerId, (enquiryCountByCustomer.get(e.customerId) || 0) + 1);
    }

    const q = String(query.q || '').trim().toLowerCase();

    const enriched = customers
      .map((c) => {
        const cBookings = bookingsByCustomer.get(c.customerId) || [];
        const totalEnquiries = enquiryCountByCustomer.get(c.customerId) || 0;
        const sortedDates = cBookings
          .map((b) => b.date)
          .filter(Boolean)
          .sort((a, b) => b.localeCompare(a));

        return {
          customerId: c.customerId,
          fullName: c.fullName,
          primaryPhone: c.primaryPhone,
          primaryEmail: c.primaryEmail,
          phones: c.phones || [],
          emails: c.emails || [],
          totalBookings: cBookings.length,
          lastBookingDate: sortedDates[0] || '',
          totalEnquiries,
          notes: c.notes || '',
          createdAt: c.createdAt,
          updatedAt: c.updatedAt,
        };
      })
      .filter((c) => {
        if (!q) return true;
        return `${c.customerId} ${c.fullName} ${c.primaryPhone} ${c.primaryEmail}`
          .toLowerCase()
          .includes(q);
      });

    return sendJson(res, 200, {
      ok: true,
      count: enriched.length,
      customers: enriched,
    });
  }

  const custMatch = pathname.match(/^\/api\/admin\/customers\/([^/]+)$/);
  if (custMatch) {
    const custId = decodeURIComponent(custMatch[1]);
    const customersCol = getCustomersCollection();
    const customer = await customersCol.findOne({ customerId: custId });
    if (!customer) {
      return sendJson(res, 404, { ok: false, error: 'Customer not found.' });
    }

    if (req.method === 'GET') {
      const bookingsCol = getBookingsCollection();
      const enquiriesCol = getEnquiriesCollection();
      const paymentsCol = getPaymentsCollection();

      const [bookingsRaw, enquiries, payments] = await Promise.all([
        bookingsCol.find({ customerId: custId }).sort({ createdAt: -1 }).toArray(),
        enquiriesCol.find({ customerId: custId }).sort({ createdAt: -1 }).toArray(),
        paymentsCol.find({ customerId: custId }).sort({ createdAt: -1 }).toArray(),
      ]);

      return sendJson(res, 200, {
        ok: true,
        customer,
        bookings: bookingsRaw.map(normalizeBookingRecord),
        enquiries,
        payments,
      });
    }

    if (req.method === 'PATCH') {
      const body = await parseBody(req);
      const patch = { updatedAt: new Date().toISOString() };
      let hasChange = false;
      if (body.fullName !== undefined && sanitizeText(body.fullName, 120)) {
        patch.fullName = sanitizeText(body.fullName, 120);
        hasChange = true;
      }
      if (body.notes !== undefined) {
        const cleanNotes = sanitizeText(body.notes, 800);
        const hadExistingNote = Boolean(String(customer.notes || '').trim());
        if (!cleanNotes && !hasChange && !hadExistingNote) {
          return sendJson(res, 400, {
            ok: false,
            error: 'Please enter customer notes before saving.',
          });
        }
        patch.notes = cleanNotes;
        hasChange = true;
      }
      if (!hasChange) {
        return sendJson(res, 400, {
          ok: false,
          error: 'No valid customer updates provided.',
        });
      }

      await Promise.all([
        customersCol.updateOne({ customerId: custId }, { $set: patch }),
        writeActivityLog({
          action: 'Customer Record Updated',
          category: 'customer',
          affectedRecord: `${custId} (${patch.fullName || customer.fullName})`,
          affectedId: custId,
          previousValue: { fullName: customer.fullName, notes: customer.notes || '' },
          newValue: { fullName: patch.fullName || customer.fullName, notes: patch.notes ?? customer.notes ?? '' },
          adminUsername: adminName,
          ip,
        }),
      ]);

      return sendJson(res, 200, { ok: true, customer: { ...customer, ...patch } });
    }
  }

  // =========================================================================
  // 6. REPORTS & CSV EXPORTS (Revenue strictly from recorded `payments`!)
  // =========================================================================
  if ((pathname === '/api/admin/reports' || pathname === '/api/admin/reports/export') && req.method === 'GET') {
    const fromDate = isValidDateKey(query.from) ? query.from : '';
    const toDate = isValidDateKey(query.to) ? query.to : '';
    if (fromDate && toDate && fromDate > toDate) {
      return sendJson(res, 400, {
        ok: false,
        error: 'End date must be on or after start date.',
      });
    }

    const bookingsCol = getBookingsCollection();
    const paymentsCol = getPaymentsCollection();
    const enquiriesCol = getEnquiriesCollection();

    const [bookingsRaw, paymentsRaw, enquiriesRaw] = await Promise.all([
      bookingsCol.find({}).toArray(),
      paymentsCol.find({}).toArray(),
      enquiriesCol.find({}).toArray(),
    ]);

    const inRange = (dateStr) => {
      const key = String(dateStr || '').slice(0, 10);
      if (!key) return !fromDate && !toDate;
      if (fromDate && key < fromDate) return false;
      if (toDate && key > toDate) return false;
      return true;
    };

    const allNormalizedBookings = bookingsRaw.map(normalizeBookingRecord);
    const bookings = allNormalizedBookings.filter((b) => inRange(b.date || b.createdAt));

    const payments = paymentsRaw.filter((p) => inRange(String(p.createdAt || '').slice(0, 10)));
    const enquiries = enquiriesRaw.filter((e) => inRange(String(e.createdAt || '').slice(0, 10)));

    // Bookings by month
    const byMonthMap = new Map();
    const byExpMap = new Map();
    let confirmedCount = 0;
    let cancelledCount = 0;
    let pendingCount = 0;
    let completedCount = 0;
    let pendingBalanceTotal = 0;

    for (const b of bookings) {
      const m = (b.date || b.createdAt || '').slice(0, 7) || 'Unknown';
      if (!byMonthMap.has(m)) {
        byMonthMap.set(m, { month: m, total: 0, confirmed: 0, completed: 0, pending: 0, cancelled: 0 });
      }
      const mb = byMonthMap.get(m);
      mb.total += 1;

      const expName = b.experienceTitle || b.experienceId || 'Other';
      if (!byExpMap.has(expName)) {
        byExpMap.set(expName, { experience: expName, count: 0, revenue: 0 });
      }
      byExpMap.get(expName).count += 1;

      if (b.bookingStatus === 'Confirmed') {
        confirmedCount += 1;
        mb.confirmed += 1;
        pendingBalanceTotal += Number(b.remainingAmount) || 0;
      } else if (b.bookingStatus === 'Cancelled') {
        cancelledCount += 1;
        mb.cancelled += 1;
      } else if (b.bookingStatus === 'Pending') {
        pendingCount += 1;
        mb.pending += 1;
        pendingBalanceTotal += Number(b.remainingAmount) || 0;
      } else if (b.bookingStatus === 'Completed') {
        completedCount += 1;
        mb.completed += 1;
        pendingBalanceTotal += Number(b.remainingAmount) || 0;
      }
    }

    // Revenue calculated strictly from actual recorded payment transactions
    let grossCollected = 0;
    let totalRefunded = 0;
    const bookingRefToExp = new Map(
      allNormalizedBookings.map((b) => [b.bookingRef, b.experienceTitle || b.experienceId || 'Other'])
    );
    for (const p of payments) {
      if (p.status !== 'Completed') continue;
      const amt = Number(p.amount) || 0;
      const expName = bookingRefToExp.get(p.bookingRef) || 'Other';
      if (p.type === 'refund') {
        totalRefunded += amt;
        if (byExpMap.has(expName)) {
          byExpMap.get(expName).revenue = Math.max(0, byExpMap.get(expName).revenue - amt);
        }
      } else {
        grossCollected += amt;
        if (!byExpMap.has(expName)) {
          byExpMap.set(expName, { experience: expName, count: 0, revenue: 0 });
        }
        byExpMap.get(expName).revenue += amt;
      }
    }
    const netRevenue = Math.max(0, grossCollected - totalRefunded);

    // Enquiry breakdown
    const enqStatusMap = new Map();
    for (const s of ENQUIRY_STATUSES) enqStatusMap.set(s, 0);
    for (const e of enquiries) {
      const st = e.status || 'New';
      enqStatusMap.set(st, (enqStatusMap.get(st) || 0) + 1);
    }

    const reportPayload = {
      ok: true,
      filters: { from: fromDate, to: toDate },
      bookingsByMonth: Array.from(byMonthMap.values()).sort((a, b) => a.month.localeCompare(b.month)),
      bookingsByExperience: Array.from(byExpMap.values()),
      bookingStatusSummary: {
        confirmed: confirmedCount,
        cancelled: cancelledCount,
        pending: pendingCount,
        completed: completedCount,
        total: bookings.length,
      },
      financials: {
        grossCollected,
        totalRefunded,
        netRevenue,
        pendingPaymentAmounts: pendingBalanceTotal,
        transactionCount: payments.length,
      },
      enquirySummary: {
        total: enquiries.length,
        byStatus: Array.from(enqStatusMap.entries()).map(([status, count]) => ({ status, count })),
      },
    };

    if (pathname === '/api/admin/reports/export') {
      const rows = [
        ['GVK Resorts Report', `From: ${fromDate || 'All'}`, `To: ${toDate || 'All'}`],
        [],
        ['FINANCIAL SUMMARY (RECORDED TRANSACTIONS ONLY)', 'Amount (INR)'],
        ['Gross Payments Collected', grossCollected],
        ['Total Refunds Processed', totalRefunded],
        ['Net Recorded Revenue', netRevenue],
        ['Pending Remaining Balances', pendingBalanceTotal],
        [],
        ['BOOKINGS BY MONTH', 'Total', 'Confirmed', 'Completed', 'Pending', 'Cancelled'],
        ...reportPayload.bookingsByMonth.map((m) => [
          m.month,
          m.total,
          m.confirmed,
          m.completed || 0,
          m.pending || 0,
          m.cancelled,
        ]),
        [],
        ['BOOKINGS BY EXPERIENCE', 'Count', 'Recorded Revenue (INR)'],
        ...reportPayload.bookingsByExperience.map((e) => [e.experience, e.count, e.revenue]),
        [],
        ['ENQUIRY STATUS DISTRIBUTION', 'Count'],
        ...reportPayload.enquirySummary.byStatus.map((s) => [s.status, s.count]),
      ];

      await writeActivityLog({
        action: 'Exported Reports CSV',
        category: 'reports',
        affectedRecord: `Range ${fromDate || 'All'} to ${toDate || 'All'}`,
        adminUsername: adminName,
        ip,
      });

      return sendCsv(res, `gvk-report-${getTodayIST()}.csv`, rows);
    }

    return sendJson(res, 200, reportPayload);
  }

  // =========================================================================
  // 7. ACTIVITY LOG (Read-Only)
  // =========================================================================
  if (pathname === '/api/admin/activity-logs' && req.method === 'GET') {
    const logsCol = getActivityLogsCollection();
    const limit = Math.min(250, Math.max(10, Number(query.limit) || 100));
    const category = sanitizeText(query.category || '', 40);
    const qRaw = String(query.q || '').trim();

    const clauses = [];
    if (category && category !== 'ALL') {
      clauses.push({ category });
    }
    if (qRaw) {
      const escaped = qRaw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      clauses.push({
        $or: [
          { action: regex },
          { affectedRecord: regex },
          { affectedId: regex },
          { adminUsername: regex },
        ],
      });
    }
    const filter = clauses.length > 1 ? { $and: clauses } : clauses[0] || {};
    const logs = await logsCol.find(filter).sort({ timestamp: -1 }).limit(limit).toArray();
    return sendJson(res, 200, { ok: true, count: logs.length, logs });
  }

  // =========================================================================
  // 8. SETTINGS & EMAIL TEST: GET / PATCH / POST
  // =========================================================================
  if (pathname === '/api/admin/settings/test-email' && req.method === 'POST') {
    const body = await parseBody(req);
    const requestedEmail = sanitizeText(body.alertEmail || '', 120).toLowerCase();
    if (requestedEmail) {
      const ev = validateEmail(requestedEmail);
      if (!ev.isValid) {
        return sendJson(res, 400, { ok: false, error: ev.error });
      }
    }

    const result = await sendTestEmailAlert(requestedEmail || undefined);
    await writeActivityLog({
      action: 'Sent Test Notification Email',
      category: 'settings',
      affectedRecord: result.recipient,
      newValue: { ok: result.ok, channel: result.channel, needsActivation: Boolean(result.needsActivation) },
      adminUsername: adminName,
      ip,
    });

    return sendJson(res, result.ok ? 200 : 502, result);
  }

  if (pathname === '/api/admin/settings') {
    const settingsCol = getSettingsCollection();
    const packagesCol = getPackagesCollection();

    if (req.method === 'GET') {
      const [settings, packages, emailConfig] = await Promise.all([
        settingsCol.findOne({ key: 'default' }),
        packagesCol.find({}).toArray(),
        resolveEmailConfig(),
      ]);
      return sendJson(res, 200, { ok: true, settings, packages, emailConfig });
    }

    if (req.method === 'PATCH') {
      const body = await parseBody(req);
      const prev = await settingsCol.findOne({ key: 'default' });
      const nowIso = new Date().toISOString();
      const patch = { updatedAt: nowIso, updatedBy: adminName };

      if (body.resortName !== undefined) {
        const cleanResortName = sanitizeText(body.resortName, 120);
        if (!cleanResortName) {
          return sendJson(res, 400, { ok: false, error: 'Property Name cannot be empty.' });
        }
        patch.resortName = cleanResortName;
      }
      if (body.emailAlertsEnabled !== undefined) {
        patch.emailAlertsEnabled = Boolean(body.emailAlertsEnabled);
      }
      if (body.alertEmail !== undefined) {
        const cleanEmail = sanitizeText(body.alertEmail, 120).toLowerCase();
        const ev = validateEmail(cleanEmail);
        if (!ev.isValid) {
          return sendJson(res, 400, { ok: false, error: ev.error || 'Please enter a valid alert email address.' });
        }
        patch.alertEmail = cleanEmail;
      }

      await Promise.all([
        settingsCol.updateOne({ key: 'default' }, { $set: patch }, { upsert: true }),
        writeActivityLog({
          action: 'Resort Settings Updated',
          category: 'settings',
          affectedRecord: 'default',
          previousValue: prev
            ? {
                resortName: prev.resortName || 'GVK Resorts',
                emailAlertsEnabled: prev.emailAlertsEnabled,
                alertEmail: prev.alertEmail || '',
              }
            : null,
          newValue: patch,
          adminUsername: adminName,
          ip,
        }),
      ]);
      invalidateEmailConfigCache();

      const updated = { ...(prev || { key: 'default', resortName: 'GVK Resorts', timezone: 'Asia/Kolkata' }), ...patch };
      const emailConfig = await resolveEmailConfig();
      return sendJson(res, 200, { ok: true, settings: updated, emailConfig });
    }
  }

  return sendJson(res, 404, { ok: false, error: `Admin endpoint not found: ${req.method} ${pathname}` });
}

function filterBookingsList(list, query) {
  const q = String(query.q || '').trim().toLowerCase();
  const dateFilter = String(query.date || '').trim();
  const fromDate = String(query.fromDate || '').trim();
  const toDate = String(query.toDate || '').trim();
  const expFilter = String(query.experienceId || '').trim();
  const statusFilter = String(query.bookingStatus || '').trim();
  const payFilter = String(query.paymentStatus || '').trim();
  const upcomingVal = String(query.upcoming || '').trim().toLowerCase();
  const upcomingOnly = upcomingVal === 'true' || upcomingVal === '1';
  const todayIST = upcomingOnly ? getTodayIST() : '';
  const sort = String(query.sort || 'created_desc').trim();

  const filtered = list.filter((b) => {
    const startDk = b.date || '';
    const endDk = b.endDate || b.date || '';
    if (dateFilter && startDk !== dateFilter && !(dateFilter >= startDk && dateFilter <= endDk)) {
      return false;
    }
    if (fromDate && endDk < fromDate) return false;
    if (toDate && startDk > toDate) return false;
    if (expFilter && expFilter !== 'ALL' && b.experienceId !== expFilter) return false;
    if (statusFilter && statusFilter !== 'ALL' && b.bookingStatus !== statusFilter) return false;
    if (payFilter && payFilter !== 'ALL' && b.paymentStatus !== payFilter) return false;
    if (upcomingOnly) {
      if (b.bookingStatus !== 'Confirmed' && b.bookingStatus !== 'Pending') return false;
      if ((b.endDate || b.date || '') < todayIST) return false;
    }
    if (q) {
      const hay = `${b.bookingRef} ${b.guestName} ${b.phone} ${b.email}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (sort === 'date_asc') {
    filtered.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  } else if (sort === 'date_desc') {
    filtered.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  } else if (sort === 'created_asc') {
    filtered.sort((a, b) => (a.createdAt || '').localeCompare(b.createdAt || ''));
  } else {
    filtered.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }

  return filtered;
}
