import dns from 'dns';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';
import { expandDateRange, addDaysToDateKey, isValidDateKey } from './dateUtils.mjs';
import { validatePhoneNumber } from './validation.mjs';

// Ensure Windows resolves MongoDB SRV records reliably without slowing Linux/Vercel DNS
if (process.platform === 'win32') {
  try {
    dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
  } catch {
    // Ignore fallback error
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Load environment variables from .env.local, .env, or config.env
function loadEnv() {
  const envFiles = [
    path.join(rootDir, '.env.local'),
    path.join(rootDir, '.env'),
    path.join(rootDir, 'config.env'),
  ];
  for (const envPath of envFiles) {
    if (fs.existsSync(envPath)) {
      const lines = fs.readFileSync(envPath, 'utf8').split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx !== -1) {
          const key = trimmed.slice(0, eqIdx).trim();
          const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
          if (!process.env[key]) {
            process.env[key] = val;
          }
        }
      }
    }
  }
}
loadEnv();

const DB_NAME = (process.env.MONGODB_DB_NAME || 'GVK_Resorts_DB').trim();

// Fast native OpenSSL scrypt hashing (~15ms) with transparent legacy bcrypt verification
export function hashAdminPassword(plainPassword) {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(String(plainPassword), salt, 64, { N: 16384, r: 8, p: 1 }, (err, derived) => {
      if (err) return reject(err);
      resolve(`scrypt$${salt}$${derived.toString('hex')}`);
    });
  });
}

export async function verifyAdminPassword(plainPassword, storedHash) {
  const hashStr = String(storedHash || '');
  if (!hashStr) return false;
  if (hashStr.startsWith('scrypt$')) {
    const parts = hashStr.split('$');
    if (parts.length !== 3) return false;
    const [, salt, expectedHex] = parts;
    return new Promise((resolve) => {
      crypto.scrypt(String(plainPassword), salt, 64, { N: 16384, r: 8, p: 1 }, (err, derived) => {
        if (err) return resolve(false);
        try {
          const expectedBuf = Buffer.from(expectedHex, 'hex');
          if (derived.length !== expectedBuf.length) return resolve(false);
          resolve(crypto.timingSafeEqual(derived, expectedBuf));
        } catch {
          resolve(false);
        }
      });
    });
  }
  return bcrypt.compare(String(plainPassword), hashStr);
}

const mongoState = globalThis.__gvkMongoState || (globalThis.__gvkMongoState = {
  client: null,
  db: null,
  isConnected: false,
  connectPromise: null,
  initPromise: null,
});

function ensureInitializedInBackground(database) {
  if (!mongoState.initPromise) {
    mongoState.initPromise = new Promise((resolve) => {
      // Defer background index/seed work so initial API requests get uncontended pool access
      const timer = setTimeout(() => {
        initDatabase(database)
          .catch((err) => {
            mongoState.initPromise = null;
            console.warn('[MongoDB] Background init notice:', err?.message || err);
          })
          .finally(resolve);
      }, 1500);
      if (typeof timer.unref === 'function') {
        timer.unref();
      }
    });
  }
  return mongoState.initPromise;
}

export async function connectDB() {
  if (mongoState.isConnected && mongoState.db) return mongoState.db;
  if (mongoState.connectPromise) return mongoState.connectPromise;

  mongoState.connectPromise = (async () => {
    try {
      const mongoUri = (process.env.MONGODB_URI || '').trim();
      if (!mongoUri) {
        throw new Error('MONGODB_URI environment variable is not configured.');
      }
      if (!mongoState.client) {
        mongoState.client = new MongoClient(mongoUri, {
          maxPoolSize: 10,
          connectTimeoutMS: 8000,
          serverSelectionTimeoutMS: 8000,
          socketTimeoutMS: 12000,
        });
      }
      await mongoState.client.connect();
      mongoState.db = mongoState.client.db(DB_NAME);
      mongoState.isConnected = true;
      console.log(`[MongoDB] Connected successfully to database: ${DB_NAME}`);

      // Run index creation & idempotent seeding without blocking incoming public API requests
      ensureInitializedInBackground(mongoState.db);
      return mongoState.db;
    } catch (err) {
      const failedClient = mongoState.client;
      mongoState.client = null;
      mongoState.db = null;
      mongoState.isConnected = false;
      mongoState.connectPromise = null;
      if (failedClient) {
        failedClient.close().catch(() => {});
      }
      console.error(`[MongoDB] Connection error:`, err.message);
      throw err;
    }
  })();

  return mongoState.connectPromise;
}

export function getDB() {
  if (!mongoState.db) {
    throw new Error('Database not initialized. Call connectDB() first.');
  }
  return mongoState.db;
}

// Collections helpers
export function getBookingsCollection() {
  return getDB().collection('bookings');
}

export function getEnquiriesCollection() {
  return getDB().collection('enquiries');
}

export function getOrdersCollection() {
  return getDB().collection('orders');
}

export function getPackagesCollection() {
  return getDB().collection('packages');
}

export function getAdminUsersCollection() {
  return getDB().collection('admin_users');
}

export function getAdminSessionsCollection() {
  return getDB().collection('admin_sessions');
}

export function getLoginAttemptsCollection() {
  return getDB().collection('login_attempts');
}

export function getAvailabilityCollection() {
  return getDB().collection('booking_availability');
}

export function getPaymentsCollection() {
  return getDB().collection('payments');
}

export function getCustomersCollection() {
  return getDB().collection('customers');
}

export function getInternalNotesCollection() {
  return getDB().collection('internal_notes');
}

export function getActivityLogsCollection() {
  return getDB().collection('activity_logs');
}

export function getSettingsCollection() {
  return getDB().collection('resort_settings');
}

function normalizeBookingStatus(rawStatus) {
  const s = String(rawStatus || 'Confirmed').trim().toLowerCase();
  if (s === 'pending') return 'Pending';
  if (s === 'cancelled' || s === 'canceled') return 'Cancelled';
  if (s === 'completed') return 'Completed';
  return 'Confirmed';
}

function derivePaymentStatus(totalAmount, amountPaid, rawPaymentStatus, bookingStatus) {
  if (
    rawPaymentStatus &&
    ['Unpaid', 'Advance Paid', 'Fully Paid', 'Partially Refunded', 'Refunded'].includes(rawPaymentStatus)
  ) {
    return rawPaymentStatus;
  }
  const total = Number(totalAmount) || 0;
  const paid = Number(amountPaid) || 0;
  if (bookingStatus === 'Cancelled' && paid > 0) return 'Advance Paid';
  if (paid <= 0) return 'Unpaid';
  if (total > 0 && paid >= total) return 'Fully Paid';
  return 'Advance Paid';
}

const DB_BOOTSTRAP_VERSION = 2;

// Database Initialization (Indexes & Controlled Migration / Seeding)
async function initDatabase(database) {
  try {
    const bookingsCol = database.collection('bookings');
    const enquiriesCol = database.collection('enquiries');
    const ordersCol = database.collection('orders');
    const adminUsersCol = database.collection('admin_users');
    const adminSessionsCol = database.collection('admin_sessions');
    const loginAttemptsCol = database.collection('login_attempts');
    const availabilityCol = database.collection('booking_availability');
    const paymentsCol = database.collection('payments');
    const customersCol = database.collection('customers');
    const notesCol = database.collection('internal_notes');
    const logsCol = database.collection('activity_logs');
    const settingsCol = database.collection('resort_settings');

    const existingSettings = await settingsCol.findOne(
      { key: 'default' },
      { projection: { _id: 0, bootstrapVersion: 1 } }
    );
    if ((existingSettings?.bootstrapVersion || 0) >= DB_BOOTSTRAP_VERSION) {
      return;
    }

    // Create helpful indexes & uniqueness constraints
    await Promise.all([
      bookingsCol.createIndex({ bookingRef: 1 }, { unique: true, sparse: true }),
      bookingsCol.createIndex({ email: 1 }),
      bookingsCol.createIndex({ date: 1 }),
      bookingsCol.createIndex({ status: 1 }),
      bookingsCol.createIndex({ customerId: 1 }),
      bookingsCol.createIndex({ createdAt: -1 }),
      bookingsCol.createIndex({ updatedAt: -1, createdAt: -1, _id: -1 }),

      enquiriesCol.createIndex({ enquiryRef: 1 }, { unique: true, sparse: true }),
      enquiriesCol.createIndex({ status: 1 }),
      enquiriesCol.createIndex({ customerId: 1 }),
      enquiriesCol.createIndex({ createdAt: -1 }),
      enquiriesCol.createIndex({ updatedAt: -1, createdAt: -1, _id: -1 }),

      ordersCol.createIndex({ orderId: 1 }, { unique: true, sparse: true }),

      adminUsersCol.createIndex({ usernameLower: 1 }, { unique: true }),
      adminSessionsCol.createIndex({ tokenHash: 1 }, { unique: true }),
      adminSessionsCol.createIndex({ expiresAt: 1 }),
      loginAttemptsCol.createIndex({ key: 1 }, { unique: true }),

      // Single full-resort booking/status constraint per calendar date
      availabilityCol.createIndex({ date: 1 }, { unique: true }),
      availabilityCol.createIndex({ status: 1 }),
      availabilityCol.createIndex({ updatedAt: -1, createdAt: -1, _id: -1 }),

      paymentsCol.createIndex({ paymentId: 1 }, { unique: true, sparse: true }),
      paymentsCol.createIndex({ bookingRef: 1 }),
      paymentsCol.createIndex({ createdAt: -1 }),

      customersCol.createIndex({ customerId: 1 }, { unique: true }),
      customersCol.createIndex({ mobileDigits: 1 }),
      customersCol.createIndex({ primaryEmail: 1 }),
      customersCol.createIndex({ updatedAt: -1, createdAt: -1, _id: -1 }),

      notesCol.createIndex({ entityType: 1, entityId: 1, createdAt: -1 }),
      logsCol.createIndex({ timestamp: -1 }),
      logsCol.createIndex({ category: 1 }),
      settingsCol.createIndex({ key: 1 }, { unique: true }),
    ]);

    // Seed initial admin account cleanly from environment configuration
    const configuredUsername = (process.env.ADMIN_USERNAME || 'GVK_Resorts').trim();
    const configuredPassword = process.env.ADMIN_PASSWORD || '';
    const existingAdmin = await adminUsersCol.findOne({
      usernameLower: configuredUsername.toLowerCase(),
    });

    if (!existingAdmin && configuredPassword) {
      const passwordHash = await hashAdminPassword(configuredPassword);
      const now = new Date().toISOString();
      await adminUsersCol.insertOne({
        adminId: `adm_${crypto.randomBytes(8).toString('hex')}`,
        username: configuredUsername,
        usernameLower: configuredUsername.toLowerCase(),
        passwordHash,
        role: 'admin',
        displayName: 'GVK Resorts Administrator',
        email: (process.env.RESORT_ADMIN_EMAIL || process.env.EMAIL_USER || '').trim(),
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: null,
        passwordChangedAt: now,
        createdAt: now,
        updatedAt: now,
      });
      console.log(`[Auth] Seeded initial administrator account: ${configuredUsername}`);
    }

    // Seed default resort settings
    const defaultAlertEmail = (process.env.RESORT_ADMIN_EMAIL || 'myworkspacegvkdigital@gmail.com').trim();
    await settingsCol.updateOne(
      { key: 'default' },
      {
        $setOnInsert: {
          key: 'default',
          resortName: 'GVK Resorts',
          timezone: 'Asia/Kolkata',
          allowManualBookingOverride: false,
          emailAlertsEnabled: true,
          alertEmail: defaultAlertEmail,
          updatedAt: new Date().toISOString(),
        },
      },
      { upsert: true }
    );
    await settingsCol.updateOne(
      { key: 'default', $or: [{ alertEmail: { $exists: false } }, { alertEmail: '' }] },
      { $set: { alertEmail: defaultAlertEmail } }
    );

    // Seed existing bookings from data/bookings.json if collection is empty
    const count = await bookingsCol.countDocuments();
    if (count === 0) {
      const bookingsJsonPath = path.join(rootDir, 'data', 'bookings.json');
      if (fs.existsSync(bookingsJsonPath)) {
        try {
          const raw = fs.readFileSync(bookingsJsonPath, 'utf8');
          const seedBookings = JSON.parse(raw);
          if (Array.isArray(seedBookings) && seedBookings.length > 0) {
            await bookingsCol.insertMany(seedBookings);
            console.log(`[MongoDB] Seeded ${seedBookings.length} initial bookings into collection 'bookings'`);
          }
        } catch (seedErr) {
          console.warn('[MongoDB] Notice: Could not seed bookings.json:', seedErr.message);
        }
      }
    }

    // Seed packages if collection is empty
    const packagesCol = database.collection('packages');
    const pkgCount = await packagesCol.countDocuments();
    if (pkgCount === 0) {
      const initialPackages = [
        {
          key: 'day-outing',
          title: '01 — DAY OUTING',
          displayTitle: 'Day Outing',
          price: 15000,
          unit: 'Day',
          capacity: 'Up to 15 Guests',
          maxGuests: 15,
          duration: 'Day Time',
          idealFor: 'Families • Friends • Reunions',
          active: true,
          updatedAt: new Date().toISOString(),
        },
        {
          key: 'celebrations',
          title: '02 — BIRTHDAYS & CELEBRATIONS',
          displayTitle: 'Birthdays & Celebrations',
          price: 50000,
          unit: 'Event',
          capacity: 'Up to 100 Guests',
          maxGuests: 100,
          duration: 'Full Day',
          idealFor: 'Birthdays • Anniversaries • Private Gatherings',
          active: true,
          updatedAt: new Date().toISOString(),
        },
        {
          key: 'overnight-stay',
          title: '03 — OVERNIGHT STAY',
          displayTitle: 'Overnight Stay',
          price: 22000,
          unit: '24 Hrs',
          capacity: 'Up to 25 Guests',
          maxGuests: 25,
          duration: '24 Hours',
          idealFor: 'Families • Friends • Reunions',
          active: true,
          updatedAt: new Date().toISOString(),
        },
      ];
      await packagesCol.insertMany(initialPackages);
      console.log(`[MongoDB] Seeded ${initialPackages.length} packages into collection 'packages'`);
    }

    // Backfill & normalize existing bookings, availability dates, customers & payment transactions once
    await migrateExistingData(database);
    await settingsCol.updateOne(
      { key: 'default' },
      { $set: { bootstrapVersion: DB_BOOTSTRAP_VERSION } }
    );
  } catch (initErr) {
    console.warn('[MongoDB] Index/Seed notice:', initErr.message);
  }
}

async function migrateExistingData(database) {
  const bookingsCol = database.collection('bookings');
  const availabilityCol = database.collection('booking_availability');
  const paymentsCol = database.collection('payments');
  const enquiriesCol = database.collection('enquiries');
  const customersCol = database.collection('customers');

  const upsertCustomerSimple = async ({ fullName, phone, email }) => {
    const phoneCheck = validatePhoneNumber(phone || '');
    const mobileDigits = phoneCheck.mobileDigits || '';
    const normEmail = (email || '').trim().toLowerCase();
    const orClauses = [];
    if (mobileDigits) orClauses.push({ mobileDigits });
    if (normEmail) orClauses.push({ primaryEmail: normEmail });

    let existing = orClauses.length > 0 ? await customersCol.findOne({ $or: orClauses }) : null;
    const now = new Date().toISOString();
    if (!existing) {
      const customerId = `CUST-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      const doc = {
        customerId,
        fullName: (fullName || 'Guest').trim() || 'Guest',
        primaryPhone: (phone || '').trim(),
        mobileDigits,
        primaryEmail: normEmail,
        phones: (phone || '').trim() ? [(phone || '').trim()] : [],
        emails: normEmail ? [normEmail] : [],
        createdAt: now,
        updatedAt: now,
      };
      await customersCol.insertOne(doc);
      return customerId;
    }

    const updates = { updatedAt: now };
    const addToSet = {};
    if ((phone || '').trim()) addToSet.phones = (phone || '').trim();
    if (normEmail) addToSet.emails = normEmail;
    await customersCol.updateOne(
      { customerId: existing.customerId },
      {
        $set: updates,
        ...(Object.keys(addToSet).length ? { $addToSet: addToSet } : {}),
      }
    );
    return existing.customerId;
  };

  // Migrate bookings
  const bookings = await bookingsCol.find({}).toArray();
  for (const bkg of bookings) {
    const normStatus = normalizeBookingStatus(bkg.bookingStatus || bkg.status);
    const totalAmount = Number(bkg.totalAmount) || 0;
    const amountPaid = Number(bkg.amountPaid) || 0;
    const remainingAmount =
      bkg.remainingAmount !== undefined ? Number(bkg.remainingAmount) : Math.max(0, totalAmount - amountPaid);
    const paymentStatus = derivePaymentStatus(totalAmount, amountPaid, bkg.paymentStatus, normStatus);

    let daysCount = Number(bkg.daysCount) || 0;
    if (!daysCount) {
      const m = String(bkg.duration || '').match(/^(\d+)\s+Day/i);
      daysCount = m ? Math.max(1, Number(m[1])) : 1;
    }

    const dateKey = isValidDateKey(bkg.date) ? bkg.date : '';
    const endDate = dateKey ? addDaysToDateKey(dateKey, Math.max(0, daysCount - 1)) : '';
    const customerId =
      bkg.customerId ||
      (await upsertCustomerSimple({
        fullName: bkg.guestName || 'Guest',
        phone: bkg.phone || '',
        email: bkg.email || '',
      }));

    if (
      bkg.status !== normStatus ||
      bkg.bookingStatus !== normStatus ||
      bkg.paymentStatus !== paymentStatus ||
      !bkg.customerId ||
      !bkg.daysCount ||
      !bkg.endDate
    ) {
      await bookingsCol.updateOne(
        { _id: bkg._id },
        {
          $set: {
            status: normStatus,
            bookingStatus: normStatus,
            paymentStatus,
            remainingAmount,
            daysCount,
            endDate,
            customerId,
            source: bkg.source || 'website',
            updatedAt: bkg.updatedAt || bkg.createdAt || new Date().toISOString(),
          },
        }
      );
    }

    // Backfill payment transaction if paid > 0
    if (amountPaid > 0 && bkg.bookingRef) {
      const existingPay = await paymentsCol.findOne({ bookingRef: bkg.bookingRef });
      if (!existingPay) {
        await paymentsCol.insertOne({
          paymentId: `PAY-${crypto.randomBytes(5).toString('hex').toUpperCase()}`,
          transactionId: bkg.transactionId || `TXN-${bkg.bookingRef}`,
          orderId: bkg.orderId || '',
          bookingRef: bkg.bookingRef,
          customerId,
          amount: amountPaid,
          type: 'payment',
          method: bkg.paymentMethod || 'online',
          paymentOption: bkg.paymentOption || (amountPaid >= totalAmount ? 'full' : 'advance'),
          status: 'Completed',
          note: 'Migrated booking payment',
          recordedBy: 'system:migration',
          createdAt: bkg.createdAt || new Date().toISOString(),
        });
      }
    }

    // Sync Confirmed / Pending bookings into booking_availability cleanly
    if ((normStatus === 'Confirmed' || normStatus === 'Pending') && dateKey) {
      const dateKeys = expandDateRange(dateKey, daysCount);
      const expectedAvailStatus = normStatus === 'Pending' ? 'pending' : 'booked';
      const expectedReason = normStatus === 'Pending' ? 'Pending Reservation' : 'Already Booked';
      for (const dk of dateKeys) {
        await availabilityCol.updateOne(
          { date: dk, bookingRef: bkg.bookingRef },
          {
            $set: {
              status: expectedAvailStatus,
              reason: expectedReason,
              updatedAt: bkg.updatedAt || bkg.createdAt || new Date().toISOString(),
            },
          }
        );
        await availabilityCol.updateOne(
          { date: dk },
          {
            $setOnInsert: {
              date: dk,
              status: expectedAvailStatus,
              reason: expectedReason,
              note: `${normStatus} booking ${bkg.bookingRef || ''}`.trim(),
              bookingRef: bkg.bookingRef || '',
              updatedBy: 'system:migration',
              updatedAt: bkg.createdAt || new Date().toISOString(),
            },
          },
          { upsert: true }
        );
      }
    }
  }

  // Migrate enquiries
  const enquiries = await enquiriesCol.find({}).toArray();
  for (const enq of enquiries) {
    const enquiryRef = enq.enquiryRef || `ENQ-${new Date(enq.createdAt || Date.now()).getFullYear()}-${String(enq._id).slice(-6).toUpperCase()}`;
    const customerId =
      enq.customerId ||
      (await upsertCustomerSimple({
        fullName: enq.fullName || 'Visitor',
        phone: enq.phone || '',
        email: enq.email || '',
      }));

    if (!enq.enquiryRef || !enq.customerId || !enq.enquiryType) {
      await enquiriesCol.updateOne(
        { _id: enq._id },
        {
          $set: {
            enquiryRef,
            customerId,
            enquiryType: enq.enquiryType || 'General Enquiry',
            status: enq.status || 'New',
            updatedAt: enq.updatedAt || enq.createdAt || new Date().toISOString(),
          },
        }
      );
    }
  }
}
