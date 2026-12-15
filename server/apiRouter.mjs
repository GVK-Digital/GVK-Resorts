import url from 'url';
import crypto from 'crypto';
import {
  connectDB,
  getBookingsCollection,
  getEnquiriesCollection,
  getOrdersCollection,
  getPackagesCollection,
  getPaymentsCollection,
} from './db.mjs';
import { sendEnquiryEmailAlert, sendBookingEmailAlert } from './emailService.mjs';
import { validatePhoneNumber, validateEmail } from './validation.mjs';
import { handleAdminApi } from './adminRouter.mjs';
import { authenticateAdminRequest } from './adminAuth.mjs';
import { expandDateRange, formatDateKeyReadable, isValidDateKey } from './dateUtils.mjs';
import {
  ENQUIRY_TYPES,
  acquireAtomicDateLocks,
  checkDateRangeAvailability,
  getClientIp,
  getMonthCalendarData,
  releaseAtomicDateLocks,
  sanitizeText,
  upsertCustomer,
  writeActivityLog,
} from './domainService.mjs';

// Helper to parse JSON body from incoming HTTP request
function parseBody(req) {
  return new Promise((resolve, reject) => {
    if (req.body && typeof req.body === 'object') {
      return resolve(req.body);
    }
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1e6) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, data) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.end(JSON.stringify(data));
}

// Helper: Send automated WhatsApp alert from backend directly to resort number (+91 6302848001)
async function sendWhatsAppAlert(message) {
  const recipient = process.env.MERCHANT_WHATSAPP || '6302848001';
  const cleanPhone = '91' + recipient.replace(/\D/g, '').slice(-10);

  // 1. Free CallMeBot Gateway (sends WhatsApp directly to personal phone without any client app)
  const callmebotKey = process.env.CALLMEBOT_API_KEY;
  if (callmebotKey) {
    try {
      const url = `https://api.callmebot.com/whatsapp.php?phone=${cleanPhone}&text=${encodeURIComponent(message)}&apikey=${callmebotKey}`;
      await fetch(url);
      console.log(`[WhatsApp Backend] Direct WhatsApp alert sent to ${cleanPhone} via CallMeBot`);
      return true;
    } catch (e) {
      console.warn('[WhatsApp Backend] CallMeBot dispatch error:', e);
    }
  }

  // 2. Custom WhatsApp Webhook / Gateway (UltraMsg, WATI, Gupshup, Aisensy, Zapier, Make)
  const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleanPhone, message }),
      });
      console.log(`[WhatsApp Backend] Dispatched WhatsApp alert to webhook: ${webhookUrl}`);
      return true;
    } catch (e) {
      console.warn('[WhatsApp Backend] Webhook dispatch error:', e);
    }
  }

  console.log(`[WhatsApp Backend] Alert ready for ${cleanPhone}:\n${message}`);
  return false;
}

export async function handleApiRequest(req, res, next) {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;

  // Only handle /api routes
  if (!pathname || !pathname.startsWith('/api')) {
    if (next) return next();
    res.statusCode = 404;
    res.end('Not Found');
    return;
  }

  // Handle CORS preflight cleanly for same-origin requests
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-CSRF-Token');
    res.end();
    return;
  }

  try {
    // Ensure MongoDB connection is initialized
    await connectDB();

    // Admin API routes (cookie-auth + CSRF + rate limit protected)
    if (pathname === '/api/admin' || pathname.startsWith('/api/admin/')) {
      return await handleAdminApi(req, res, pathname, parsedUrl, parseBody);
    }

    // 1. Health check: GET /api/health
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, {
        ok: true,
        status: 'healthy',
        database: (process.env.MONGODB_DB_NAME || 'GVK_Resorts_DB').trim(),
        timezone: 'Asia/Kolkata',
        timestamp: new Date().toISOString(),
      });
    }

    // 1b. Live Resort Availability Check: GET /api/availability
    if (pathname === '/api/availability' && req.method === 'GET') {
      const { date, daysCount, month } = parsedUrl.query || {};
      if (month && /^\d{4}-\d{2}$/.test(String(month))) {
        const calendar = await getMonthCalendarData(String(month), { includeDetails: false });
        return sendJson(res, 200, {
          ok: true,
          ...calendar,
        });
      }
      if (date) {
        const result = await checkDateRangeAvailability(String(date), Number(daysCount) || 1);
        return sendJson(res, 200, {
          ok: true,
          ...result,
        });
      }
      return sendJson(res, 400, {
        ok: false,
        error: 'Provide either ?date=YYYY-MM-DD&daysCount=1 or ?month=YYYY-MM',
      });
    }

    // 2. Payment Gateway Config: GET /api/payment/config
    if (pathname === '/api/payment/config' && req.method === 'GET') {
      return sendJson(res, 200, {
        ok: true,
        keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_GVKResorts2026',
        merchantName: process.env.MERCHANT_NAME || 'GVK Resorts Private Limited',
        upiVpa: process.env.MERCHANT_UPI_VPA || '6302848001@ybl',
        phone: process.env.MERCHANT_PHONE || '6302848001',
        whatsapp: process.env.MERCHANT_WHATSAPP || '6302848001',
      });
    }

    // 3. Create Payment Order: POST /api/payment/create-order
    if (pathname === '/api/payment/create-order' && req.method === 'POST') {
      const body = await parseBody(req);
      const amount = Number(body.amount) || 0;
      const currency = body.currency || 'INR';
      const paymentOption = body.paymentOption || 'full';
      const bookingDetails = body.bookingDetails || {};

      if (bookingDetails.date) {
        const availCheck = await checkDateRangeAvailability(
          String(bookingDetails.date),
          Number(bookingDetails.daysCount) || 1,
          { bypassCache: true }
        );
        if (!availCheck.available) {
          return sendJson(res, 409, {
            ok: false,
            code: 'DATE_UNAVAILABLE',
            error: 'The resort is not available on your selected date. Please choose another date.',
            unavailableDates: availCheck.unavailableDates,
          });
        }
      }

      const orderId = `order_gvk_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      const orderDoc = {
        orderId,
        amount,
        currency,
        paymentOption,
        bookingDetails,
        status: 'created',
        createdAt: new Date().toISOString(),
      };

      const ordersCol = getOrdersCollection();
      await ordersCol.insertOne(orderDoc);

      return sendJson(res, 200, {
        ok: true,
        orderId,
        amount,
        currency,
        key: process.env.RAZORPAY_KEY_ID || 'rzp_test_GVKResorts2026',
      });
    }

    // 4. Verify Payment & Confirm Booking (Atomic Double-Booking Safe): POST /api/payment/verify
    if (pathname === '/api/payment/verify' && req.method === 'POST') {
      const body = await parseBody(req);
      const orderId = sanitizeText(body.orderId || '', 120);
      const paymentId = sanitizeText(body.paymentId || `TXN-${Date.now()}`, 120);
      const signature = sanitizeText(body.signature || '', 240);
      const paymentMethod = sanitizeText(body.paymentMethod || 'standard', 40);
      const paymentOption = body.paymentOption === 'advance' ? 'advance' : 'full';
      const deferEmail = Boolean(body.deferEmail);
      const bookingDetails = body.bookingDetails || {};

      const selectedDate = sanitizeText(bookingDetails.date || '', 16);
      const daysCount = Math.max(1, Math.min(30, Number(bookingDetails.daysCount) || 1));

      if (!isValidDateKey(selectedDate)) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Valid booking date (YYYY-MM-DD) is required.',
        });
      }

      // Distinctive booking reference GVK-YYYY-XXXXX
      const bookingRef = `GVK-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
      const dateKeys = expandDateRange(selectedDate, daysCount);
      const endDate = dateKeys[dateKeys.length - 1];

      // Concurrency-safe atomic date lock via unique date index
      const lock = await acquireAtomicDateLocks({
        dateKeys,
        status: 'booked',
        reason: 'Already Booked',
        note: `Website booking ${bookingRef}`,
        bookingRef,
        updatedBy: 'website',
      });

      if (!lock.ok) {
        return sendJson(res, 409, {
          ok: false,
          code: 'DATE_UNAVAILABLE',
          error: 'The resort is not available on your selected date. Please choose another date.',
          conflictDate: lock.conflictDate || selectedDate,
        });
      }

      const nowIso = new Date().toISOString();
      const guestName = sanitizeText(bookingDetails.guestName || 'Guest', 120);
      const email = sanitizeText(bookingDetails.email || '', 120).toLowerCase();
      const phone = sanitizeText(bookingDetails.phone || '', 30);
      const totalAmount = Number(bookingDetails.totalAmount) || 0;
      const amountPaid = Number(bookingDetails.payableAmount ?? bookingDetails.totalAmount) || 0;
      const remainingAmount =
        bookingDetails.remainingAmount !== undefined
          ? Number(bookingDetails.remainingAmount)
          : Math.max(0, totalAmount - amountPaid);
      const paymentStatus =
        amountPaid <= 0
          ? 'Unpaid'
          : totalAmount > 0 && amountPaid >= totalAmount
          ? 'Fully Paid'
          : 'Advance Paid';

      let customerId = '';
      try {
        const customer = await upsertCustomer({ fullName: guestName, phone, email });
        customerId = customer?.customerId || '';

        const bookingDoc = {
          bookingRef,
          orderId,
          transactionId: paymentId,
          signature,
          paymentMethod,
          paymentOption,
          status: 'Confirmed',
          bookingStatus: 'Confirmed',
          paymentStatus,
          amountPaid,
          totalAmount,
          remainingAmount,
          guestName,
          email,
          phone,
          customerId,
          experienceId: sanitizeText(bookingDetails.experienceId || '', 60),
          experienceTitle: sanitizeText(bookingDetails.experienceTitle || '', 120),
          guestCount: Math.max(1, Number(bookingDetails.guestCount) || 1),
          date: selectedDate,
          endDate,
          formattedDate:
            sanitizeText(bookingDetails.formattedDate || '', 120) ||
            (daysCount > 1
              ? `${formatDateKeyReadable(selectedDate)} – ${formatDateKeyReadable(endDate)}`
              : formatDateKeyReadable(selectedDate)),
          daysCount,
          duration: sanitizeText(bookingDetails.duration || '', 80),
          source: 'website',
          bookingDetails,
          createdAt: nowIso,
          updatedAt: nowIso,
        };

        const bookingsCol = getBookingsCollection();
        const ordersCol = getOrdersCollection();
        const paymentsCol = getPaymentsCollection();

        await Promise.all([
          bookingsCol.insertOne(bookingDoc),
          amountPaid > 0
            ? paymentsCol.insertOne({
                paymentId: `PAY-${crypto.randomBytes(5).toString('hex').toUpperCase()}`,
                transactionId: paymentId,
                orderId,
                bookingRef,
                customerId,
                amount: amountPaid,
                type: 'payment',
                method: paymentMethod,
                paymentOption,
                status: 'Completed',
                note: 'Online booking payment',
                recordedBy: 'website',
                createdAt: nowIso,
              })
            : Promise.resolve(),
          writeActivityLog({
            action: 'Website Booking Confirmed',
            category: 'booking',
            affectedRecord: `${bookingRef} (${guestName} • ${selectedDate})`,
            affectedId: bookingRef,
            newValue: { date: selectedDate, daysCount, amountPaid, paymentStatus },
            adminUsername: 'website',
            ip: getClientIp(req),
          }),
          orderId
            ? ordersCol
                .updateOne(
                  { orderId },
                  { $set: { status: 'paid', bookingRef, paymentId, updatedAt: nowIso } }
                )
                .catch(() => {})
            : Promise.resolve(),
        ]);

        const dispatchBookingAlerts = async () => {
          const bookingAlertMsg = `*🌴 GVK RESORTS - NEW CONFIRMED BOOKING 🌴*\n━━━━━━━━━━━━━━━━━━━━━━\n📋 *Reference:* ${bookingRef}\n🔢 *Txn ID:* ${paymentId}\n👤 *Guest:* ${bookingDoc.guestName} (${bookingDoc.phone})\n✉️ *Email:* ${bookingDoc.email || 'N/A'}\n🏡 *Experience:* ${bookingDoc.experienceTitle}\n📅 *Dates:* ${bookingDoc.formattedDate}\n👥 *Guests:* ${bookingDetails.guestCount || 1}\n💰 *Amount Paid:* ₹${Number(bookingDoc.amountPaid).toLocaleString('en-IN')} (${bookingDoc.paymentOption})\n━━━━━━━━━━━━━━━━━━━━━━`;
          sendWhatsAppAlert(bookingAlertMsg).catch(() => {});
          const mailRes = await sendBookingEmailAlert(bookingDoc).catch((e) => {
            console.error('[Email Error]', e);
            return { ok: false };
          });
          await bookingsCol
            .updateOne({ bookingRef }, { $set: { emailAlertSent: Boolean(mailRes?.ok) } })
            .catch(() => {});
        };

        // When deferEmail is true, return immediately after DB saves; client triggers
        // POST /api/payment/notify with keepalive:true so UI never waits on SMTP.
        if (!deferEmail) {
          if (process.env.VERCEL) {
            await dispatchBookingAlerts();
          } else {
            void dispatchBookingAlerts();
          }
        }

        console.log(
          `[MongoDB] Booking confirmed & saved: ${bookingRef} - ${bookingDoc.guestName} (${bookingDoc.experienceTitle})`
        );

        return sendJson(res, 200, {
          ok: true,
          bookingRef,
          transactionId: paymentId,
          booking: bookingDoc,
        });
      } catch (saveErr) {
        await releaseAtomicDateLocks(lock.lockToken);
        throw saveErr;
      }
    }

    // 4b. Deferred Booking Confirmation Notification: POST /api/payment/notify
    if (pathname === '/api/payment/notify' && req.method === 'POST') {
      const body = await parseBody(req);
      const bookingRef = sanitizeText(body.bookingRef || '', 40);
      if (!/^GVK-\d{4}-\d+$/.test(bookingRef)) {
        return sendJson(res, 400, { ok: false, error: 'Valid booking reference is required.' });
      }

      const bookingsCol = getBookingsCollection();
      const claimResult = await bookingsCol.findOneAndUpdate(
        {
          bookingRef,
          emailAlertSent: { $ne: true },
          emailAlertClaimed: { $ne: true },
        },
        {
          $set: {
            emailAlertClaimed: true,
            emailAlertAttemptedAt: new Date().toISOString(),
          },
        },
        { returnDocument: 'after' }
      );
      const bookingDoc = claimResult?.value ?? claimResult;
      if (!bookingDoc) {
        return sendJson(res, 200, { ok: true, alreadyDispatched: true });
      }

      const bookingAlertMsg = `*🌴 GVK RESORTS - NEW CONFIRMED BOOKING 🌴*\n━━━━━━━━━━━━━━━━━━━━━━\n📋 *Reference:* ${bookingDoc.bookingRef}\n🔢 *Txn ID:* ${bookingDoc.transactionId || 'N/A'}\n👤 *Guest:* ${bookingDoc.guestName} (${bookingDoc.phone})\n✉️ *Email:* ${bookingDoc.email || 'N/A'}\n🏡 *Experience:* ${bookingDoc.experienceTitle}\n📅 *Dates:* ${bookingDoc.formattedDate}\n👥 *Guests:* ${bookingDoc.guestCount || 1}\n💰 *Amount Paid:* ₹${Number(bookingDoc.amountPaid || 0).toLocaleString('en-IN')} (${bookingDoc.paymentOption || 'full'})\n━━━━━━━━━━━━━━━━━━━━━━`;
      sendWhatsAppAlert(bookingAlertMsg).catch(() => {});

      const mailRes = await sendBookingEmailAlert(bookingDoc).catch((e) => {
        console.error('[Email Error]', e);
        return { ok: false };
      });

      await bookingsCol
        .updateOne(
          { bookingRef },
          {
            $set: {
              emailAlertSent: Boolean(mailRes?.ok),
              emailAlertClaimed: Boolean(mailRes?.ok),
            },
          }
        )
        .catch(() => {});

      return sendJson(res, 200, { ok: true, emailSent: Boolean(mailRes?.ok) });
    }

    // 5. Protected Bookings List: GET /api/bookings (Requires Admin Authentication!)
    if (pathname === '/api/bookings' && req.method === 'GET') {
      const auth = await authenticateAdminRequest(req, res, { requireCsrf: false });
      if (!auth.ok) {
        return sendJson(res, 401, { ok: false, error: 'Administrator authentication required.' });
      }
      const bookingsCol = getBookingsCollection();
      const bookings = await bookingsCol.find({}).sort({ createdAt: -1 }).limit(100).toArray();
      return sendJson(res, 200, {
        ok: true,
        count: bookings.length,
        bookings,
      });
    }

    // 6. Contact Form Enquiry: POST /api/contact
    if (pathname === '/api/contact' && req.method === 'POST') {
      const body = await parseBody(req);
      const fullName = sanitizeText(body.fullName || '', 120);
      const phone = sanitizeText(body.phone || '', 30);
      const email = sanitizeText(body.email || '', 120).toLowerCase();
      const message = sanitizeText(body.message || '', 1000);
      const rawType = sanitizeText(body.enquiryType || 'General Enquiry', 60);
      const enquiryType = ENQUIRY_TYPES.includes(rawType) ? rawType : 'General Enquiry';

      const phoneVal = validatePhoneNumber(phone);
      const emailVal = validateEmail(email);

      if (!fullName || fullName.length < 2) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Please enter a valid full name (at least 2 characters).',
        });
      }

      if (!phoneVal.isValid) {
        return sendJson(res, 400, {
          ok: false,
          error: phoneVal.error || 'Please enter a valid 10-digit mobile number.',
        });
      }

      if (!emailVal.isValid) {
        return sendJson(res, 400, {
          ok: false,
          error: emailVal.error || 'Please enter a valid email address.',
        });
      }

      if (!message || message.length < 5) {
        return sendJson(res, 400, {
          ok: false,
          error: 'Please enter your message (at least 5 characters).',
        });
      }

      const nowIso = new Date().toISOString();
      const customer = await upsertCustomer({ fullName, phone, email });
      const enquiryRef = `ENQ-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

      const deferEmail = Boolean(body.deferEmail);

      const enquiryDoc = {
        enquiryRef,
        fullName,
        phone,
        mobileDigits: phoneVal.mobileDigits,
        email,
        enquiryType,
        message,
        status: 'New',
        followUpDate: '',
        customerId: customer?.customerId || '',
        emailAlertClaimed: !deferEmail,
        emailAlertSent: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      const enquiriesCol = getEnquiriesCollection();
      await Promise.all([
        enquiriesCol.insertOne(enquiryDoc),
        writeActivityLog({
          action: 'Website Enquiry Submitted',
          category: 'enquiry',
          affectedRecord: `${enquiryRef} (${fullName})`,
          affectedId: enquiryRef,
          newValue: { enquiryType, status: 'New' },
          adminUsername: 'website',
          ip: getClientIp(req),
        }),
      ]);

      const dispatchAlerts = async () => {
        const alertMsg = `*NEW ENQUIRY - GVK RESORTS* 🌴\n━━━━━━━━━━━━━━━━━━━━\n📋 *Enquiry ID:* ${enquiryRef}\n👤 *Guest Name:* ${fullName}\n📞 *Phone Number:* ${phone}\n✉️ *Email Address:* ${email}\n🏷️ *Type:* ${enquiryType}\n━━━━━━━━━━━━━━━━━━━━\n💬 *Enquiry Message:*\n"${message}"\n━━━━━━━━━━━━━━━━━━━━\n📅 *Date:* ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`;
        sendWhatsAppAlert(alertMsg).catch(() => {});
        const mailRes = await sendEnquiryEmailAlert(enquiryDoc).catch((e) => {
          console.error('[Email Error]', e);
          return { ok: false };
        });
        await enquiriesCol
          .updateOne({ enquiryRef }, { $set: { emailAlertSent: Boolean(mailRes?.ok) } })
          .catch(() => {});
      };

      // When deferEmail is true, return immediately after DB save; the client fires
      // POST /api/contact/notify with keepalive:true so serverless doesn't block UI.
      if (!deferEmail) {
        if (process.env.VERCEL) {
          await dispatchAlerts();
        } else {
          void dispatchAlerts();
        }
      }

      console.log(`[MongoDB] Enquiry saved: ${enquiryRef} - ${fullName} (${email}, ${phone})`);

      return sendJson(res, 200, {
        ok: true,
        message: "We've successfully received your enquiry. We'll get back to you shortly.",
        enquiry: enquiryDoc,
      });
    }

    // 6b. Deferred Contact Enquiry Notification: POST /api/contact/notify
    if (pathname === '/api/contact/notify' && req.method === 'POST') {
      const body = await parseBody(req);
      const enquiryRef = sanitizeText(body.enquiryRef || '', 40);
      if (!/^ENQ-\d{4}-\d{6}$/.test(enquiryRef)) {
        return sendJson(res, 400, { ok: false, error: 'Valid enquiry reference is required.' });
      }

      const enquiriesCol = getEnquiriesCollection();
      const claimResult = await enquiriesCol.findOneAndUpdate(
        {
          enquiryRef,
          emailAlertSent: { $ne: true },
          emailAlertClaimed: { $ne: true },
        },
        {
          $set: {
            emailAlertClaimed: true,
            emailAlertAttemptedAt: new Date().toISOString(),
          },
        },
        { returnDocument: 'after' }
      );
      const enquiryDoc = claimResult?.value ?? claimResult;
      if (!enquiryDoc) {
        return sendJson(res, 200, { ok: true, alreadyDispatched: true });
      }

      const alertMsg = `*NEW ENQUIRY - GVK RESORTS* 🌴\n━━━━━━━━━━━━━━━━━━━━\n📋 *Enquiry ID:* ${enquiryDoc.enquiryRef}\n👤 *Guest Name:* ${enquiryDoc.fullName}\n📞 *Phone Number:* ${enquiryDoc.phone}\n✉️ *Email Address:* ${enquiryDoc.email}\n🏷️ *Type:* ${enquiryDoc.enquiryType}\n━━━━━━━━━━━━━━━━━━━━\n💬 *Enquiry Message:*\n"${enquiryDoc.message}"\n━━━━━━━━━━━━━━━━━━━━\n📅 *Date:* ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`;
      sendWhatsAppAlert(alertMsg).catch(() => {});

      const mailRes = await sendEnquiryEmailAlert(enquiryDoc).catch((e) => {
        console.error('[Email Error]', e);
        return { ok: false };
      });

      await enquiriesCol
        .updateOne(
          { enquiryRef },
          {
            $set: {
              emailAlertSent: Boolean(mailRes?.ok),
              emailAlertClaimed: Boolean(mailRes?.ok),
            },
          }
        )
        .catch(() => {});

      return sendJson(res, 200, { ok: true, emailSent: Boolean(mailRes?.ok) });
    }

    // 7. Get Packages: GET /api/packages
    if (pathname === '/api/packages' && req.method === 'GET') {
      const packagesCol = getPackagesCollection();
      const packages = await packagesCol.find({}).toArray();
      return sendJson(res, 200, {
        ok: true,
        packages,
      });
    }

    // 404 for unknown /api route
    return sendJson(res, 404, {
      ok: false,
      error: `API endpoint not found: ${req.method} ${pathname}`,
    });
  } catch (err) {
    console.error(`[API Error] ${req.method} ${pathname}:`, err);
    return sendJson(res, 500, {
      ok: false,
      error: err.message || 'Internal Server Error',
    });
  }
}
