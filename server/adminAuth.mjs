import crypto from 'crypto';
import nodemailer from 'nodemailer';
import {
  getAdminSessionsCollection,
  getAdminUsersCollection,
  getLoginAttemptsCollection,
  hashAdminPassword,
  verifyAdminPassword,
} from './db.mjs';
import { getClientIp, sanitizeText, writeActivityLog } from './domainService.mjs';
import { getAdminEmail } from './emailService.mjs';

export const SESSION_COOKIE_NAME = 'gvk_admin_sid';
const SESSION_MAX_AGE_SECONDS = 12 * 60 * 60; // 12 hours
const SESSION_INACTIVITY_MS = 30 * 60 * 1000; // 30 minutes
const MAX_LOGIN_ATTEMPTS = 5;
const ATTEMPT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

export function parseCookies(req) {
  const header = req.headers.cookie || '';
  const cookies = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    if (key) cookies[key] = val;
  }
  return cookies;
}

function isSecureRequest(req) {
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  return proto === 'https' || Boolean(req.socket?.encrypted);
}

export function setSessionCookie(req, res, rawToken) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_MAX_AGE_SECONDS}`,
  ];
  if (isSecureRequest(req)) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export function clearSessionCookie(req, res) {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
  ];
  if (isSecureRequest(req)) {
    parts.push('Secure');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

export async function checkLoginRateLimit(ip, usernameLower) {
  const col = getLoginAttemptsCollection();
  const keys = [`ip:${ip}`, ...(usernameLower ? [`user:${usernameLower}`] : [])];
  const now = Date.now();

  const records = await col.find({ key: { $in: keys } }).toArray();
  for (const rec of records) {
    if (rec && rec.lockedUntil && new Date(rec.lockedUntil).getTime() > now) {
      const waitSeconds = Math.max(1, Math.ceil((new Date(rec.lockedUntil).getTime() - now) / 1000));
      return {
        blocked: true,
        hasRecords: true,
        waitSeconds,
        error: `Too many failed login attempts. Please try again in ${Math.ceil(waitSeconds / 60)} minute(s).`,
      };
    }
  }
  return { blocked: false, hasRecords: records.length > 0 };
}

export async function recordFailedLogin(ip, usernameLower) {
  const col = getLoginAttemptsCollection();
  const now = Date.now();
  const keys = [`ip:${ip}`, ...(usernameLower ? [`user:${usernameLower}`] : [])];

  for (const key of keys) {
    const rec = await col.findOne({ key });
    if (!rec || !rec.windowStart || now - new Date(rec.windowStart).getTime() > ATTEMPT_WINDOW_MS) {
      await col.updateOne(
        { key },
        {
          $set: {
            key,
            count: 1,
            windowStart: new Date(now).toISOString(),
            lockedUntil: null,
          },
        },
        { upsert: true }
      );
    } else {
      const nextCount = (rec.count || 0) + 1;
      const lockedUntil =
        nextCount >= MAX_LOGIN_ATTEMPTS
          ? new Date(now + LOCKOUT_DURATION_MS).toISOString()
          : null;
      await col.updateOne(
        { key },
        {
          $set: {
            count: nextCount,
            lockedUntil,
          },
        }
      );
    }
  }
}

export async function clearLoginAttempts(ip, usernameLower) {
  const col = getLoginAttemptsCollection();
  const keys = [`ip:${ip}`, ...(usernameLower ? [`user:${usernameLower}`] : [])];
  await col.deleteMany({ key: { $in: keys } });
}

export async function loginAdmin(req, res, { username, password, onAuthenticated } = {}) {
  const cleanUser = sanitizeText(username, 80);
  const usernameLower = cleanUser.toLowerCase();
  const ip = getClientIp(req);

  if (!cleanUser || !password) {
    return { ok: false, status: 400, error: 'Username and password are required.' };
  }

  const adminUsersCol = getAdminUsersCollection();
  const [rateStatus, admin] = await Promise.all([
    checkLoginRateLimit(ip, usernameLower),
    adminUsersCol.findOne({ usernameLower }, { readPreference: 'primary' }),
  ]);

  if (rateStatus.blocked) {
    const blockLog = writeActivityLog({
      action: 'Blocked Login Attempt (Rate Limited)',
      category: 'auth',
      affectedRecord: cleanUser,
      adminUsername: cleanUser,
      ip,
    }).catch(() => {});
    if (process.env.VERCEL) await blockLog;
    return { ok: false, status: 429, error: rateStatus.error, retryAfter: rateStatus.waitSeconds };
  }

  if (!admin) {
    const failTasks = Promise.all([
      recordFailedLogin(ip, usernameLower),
      writeActivityLog({
        action: 'Failed Login Attempt',
        category: 'auth',
        affectedRecord: cleanUser,
        adminUsername: cleanUser,
        ip,
      }),
    ]).catch(() => {});
    if (process.env.VERCEL) await failTasks;
    return { ok: false, status: 401, error: 'Invalid administrator credentials.' };
  }

  const passwordValid = await verifyAdminPassword(String(password), admin.passwordHash);
  if (!passwordValid) {
    const failTasks = Promise.all([
      recordFailedLogin(ip, usernameLower),
      writeActivityLog({
        action: 'Failed Login Attempt',
        category: 'auth',
        affectedRecord: admin.username,
        affectedId: admin.adminId,
        adminUsername: admin.username,
        ip,
      }),
    ]).catch(() => {});
    if (process.env.VERCEL) await failTasks;
    return { ok: false, status: 401, error: 'Invalid administrator credentials.' };
  }

  const needsFastHashUpgrade = !String(admin.passwordHash || '').startsWith('scrypt$');
  const upgradedHash = needsFastHashUpgrade
    ? await hashAdminPassword(String(password)).catch(() => '')
    : '';

  const rawToken = crypto.randomBytes(32).toString('hex');
  const csrfToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = hashToken(rawToken);
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const expiresAt = new Date(now + SESSION_MAX_AGE_SECONDS * 1000).toISOString();

  const sessionDoc = {
    tokenHash,
    csrfToken,
    adminId: admin.adminId,
    username: admin.username,
    role: admin.role || 'admin',
    userAgent: sanitizeText(req.headers['user-agent'] || '', 240),
    ip,
    lastActiveAt: nowIso,
    expiresAt,
    createdAt: nowIso,
  };

  const userUpdateSet = {
    lastLoginAt: nowIso,
    failedLoginAttempts: 0,
    lockedUntil: null,
    updatedAt: nowIso,
    ...(upgradedHash ? { passwordHash: upgradedHash } : {}),
  };

  const sessionsCol = getAdminSessionsCollection();
  const overviewPromise =
    typeof onAuthenticated === 'function'
      ? Promise.resolve().then(() => onAuthenticated()).catch(() => null)
      : Promise.resolve(null);
  const sessionWrite = sessionsCol.insertOne(sessionDoc);
  const sideWrites = Promise.allSettled([
    ...(rateStatus.hasRecords ? [clearLoginAttempts(ip, usernameLower)] : []),
    adminUsersCol.updateOne({ adminId: admin.adminId }, { $set: userUpdateSet }),
    writeActivityLog({
      action: 'Administrator Login',
      category: 'auth',
      affectedRecord: admin.username,
      affectedId: admin.adminId,
      adminUsername: admin.username,
      ip,
    }),
  ]);

  let overview = null;
  if (process.env.VERCEL) {
    const [, , resolvedOverview] = await Promise.all([sessionWrite, sideWrites, overviewPromise]);
    overview = resolvedOverview;
  } else {
    const [, resolvedOverview] = await Promise.all([sessionWrite, overviewPromise]);
    overview = resolvedOverview;
    void sideWrites;
  }

  // Warm in-memory session cache immediately so post-login dashboard API calls have 0ms auth overhead
  if (authSessionCache.size > 30) authSessionCache.clear();
  authSessionCache.set(tokenHash, {
    session: sessionDoc,
    admin: { ...admin, ...userUpdateSet },
    lastActiveMs: now,
    cachedAt: now,
  });

  setSessionCookie(req, res, rawToken);

  return {
    ok: true,
    csrfToken,
    admin: {
      adminId: admin.adminId,
      username: admin.username,
      displayName: admin.displayName || 'GVK Resorts Administrator',
      email: admin.email || '',
      role: admin.role || 'admin',
      lastLoginAt: nowIso,
    },
    ...(overview ? { overview } : {}),
  };
}

const AUTH_CACHE_TTL_MS = 10000;
const LAST_ACTIVE_TOUCH_INTERVAL_MS = 60000;
const authSessionCache = new Map();

function invalidateAuthCache(tokenHash) {
  if (tokenHash) {
    authSessionCache.delete(tokenHash);
  } else {
    authSessionCache.clear();
  }
}

export async function authenticateAdminRequest(req, res, { requireCsrf = false } = {}) {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) {
    return { ok: false, status: 401, error: 'Authentication required.' };
  }

  const tokenHash = hashToken(rawToken);
  const now = Date.now();
  const cached = authSessionCache.get(tokenHash);

  let session = null;
  let admin = null;
  let fromCache = false;

  if (cached && now - cached.cachedAt < AUTH_CACHE_TTL_MS) {
    session = cached.session;
    admin = cached.admin;
    fromCache = true;
  } else {
    const sessionsCol = getAdminSessionsCollection();
    session = await sessionsCol.findOne({ tokenHash });
    if (!session) {
      authSessionCache.delete(tokenHash);
      clearSessionCookie(req, res);
      return { ok: false, status: 401, error: 'Session invalid or expired.' };
    }
  }

  const expiresMs = new Date(session.expiresAt).getTime();
  const lastActiveMs = fromCache ? cached.lastActiveMs : new Date(session.lastActiveAt).getTime();

  if (now > expiresMs || now - lastActiveMs > SESSION_INACTIVITY_MS) {
    authSessionCache.delete(tokenHash);
    void getAdminSessionsCollection().deleteOne({ tokenHash }).catch(() => {});
    clearSessionCookie(req, res);
    return { ok: false, status: 401, error: 'Session expired due to inactivity. Please log in again.' };
  }

  if (requireCsrf) {
    const sentCsrf = String(req.headers['x-csrf-token'] || '');
    const expectedCsrf = String(session.csrfToken || '');
    const bufA = Buffer.from(sentCsrf);
    const bufB = Buffer.from(expectedCsrf);
    if (!sentCsrf || bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
      return { ok: false, status: 403, error: 'Invalid security token. Please refresh the page.' };
    }
  }

  if (!admin) {
    const adminUsersCol = getAdminUsersCollection();
    admin = await adminUsersCol.findOne({ adminId: session.adminId });
    if (!admin) {
      authSessionCache.delete(tokenHash);
      void getAdminSessionsCollection().deleteOne({ tokenHash }).catch(() => {});
      clearSessionCookie(req, res);
      return { ok: false, status: 401, error: 'Administrator account not found.' };
    }
  }

  const nowIso = new Date(now).toISOString();
  if (now - lastActiveMs >= LAST_ACTIVE_TOUCH_INTERVAL_MS) {
    void getAdminSessionsCollection()
      .updateOne({ tokenHash }, { $set: { lastActiveAt: nowIso } })
      .catch(() => {});
  }

  if (authSessionCache.size > 30) authSessionCache.clear();
  authSessionCache.set(tokenHash, {
    session,
    admin,
    lastActiveMs: now,
    cachedAt: now,
  });

  return {
    ok: true,
    session,
    tokenHash,
    admin: {
      adminId: admin.adminId,
      username: admin.username,
      displayName: admin.displayName || 'GVK Resorts Administrator',
      email: admin.email || '',
      role: admin.role || 'admin',
      lastLoginAt: admin.lastLoginAt || '',
      passwordChangedAt: admin.passwordChangedAt || '',
    },
  };
}

export async function logoutAdmin(req, res) {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  const ip = getClientIp(req);
  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    invalidateAuthCache(tokenHash);
    const sessionsCol = getAdminSessionsCollection();
    const session = await sessionsCol.findOne({ tokenHash });
    await sessionsCol.deleteOne({ tokenHash });
    if (session) {
      await writeActivityLog({
        action: 'Administrator Logout',
        category: 'auth',
        affectedRecord: session.username,
        affectedId: session.adminId,
        adminUsername: session.username,
        ip,
      });
    }
  }
  clearSessionCookie(req, res);
  return { ok: true };
}

export async function changeAdminPassword(req, auth, { currentPassword, newPassword }) {
  if (!String(currentPassword || '').trim() || !String(newPassword || '').trim()) {
    return { ok: false, status: 400, error: 'Current password and new password are required.' };
  }
  if (String(newPassword).length < 8) {
    return { ok: false, status: 400, error: 'New password must be at least 8 characters long.' };
  }
  if (String(newPassword) === String(currentPassword)) {
    return { ok: false, status: 400, error: 'New password must be different from your current password.' };
  }

  const adminUsersCol = getAdminUsersCollection();
  const admin = await adminUsersCol.findOne({ adminId: auth.admin.adminId });
  if (!admin) {
    return { ok: false, status: 404, error: 'Administrator account not found.' };
  }

  const valid = await verifyAdminPassword(String(currentPassword), admin.passwordHash);
  if (!valid) {
    return { ok: false, status: 400, error: 'Current password is incorrect.' };
  }

  const newHash = await hashAdminPassword(String(newPassword));
  const nowIso = new Date().toISOString();
  await adminUsersCol.updateOne(
    { adminId: admin.adminId },
    { $set: { passwordHash: newHash, passwordChangedAt: nowIso, updatedAt: nowIso } }
  );

  // Invalidate all other active sessions for this admin
  invalidateAuthCache();
  const sessionsCol = getAdminSessionsCollection();
  await sessionsCol.deleteMany({ adminId: admin.adminId, tokenHash: { $ne: auth.tokenHash } });

  await writeActivityLog({
    action: 'Administrator Password Changed',
    category: 'security',
    affectedRecord: admin.username,
    affectedId: admin.adminId,
    adminUsername: admin.username,
    ip: getClientIp(req),
  });

  return { ok: true, message: 'Password updated successfully.' };
}

let cachedResetTransporter = null;
let cachedResetTransporterKey = '';

function getResetTransporter() {
  const user = (process.env.EMAIL_USER || '').trim();
  const rawPass = (process.env.EMAIL_PASS || '').trim();
  const host = (process.env.SMTP_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT) || 465;
  const secure = process.env.SMTP_SECURE !== 'false';
  const pass = !host ? rawPass.replace(/\s+/g, '') : rawPass;
  if (!user || !pass) return null;

  const key = `${host}|${port}|${secure}|${user}|${pass}`;
  if (cachedResetTransporter && cachedResetTransporterKey === key) {
    return cachedResetTransporter;
  }

  const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
  const baseCfg = host
    ? {
        host,
        port,
        secure,
        connectionTimeout: 8000,
        greetingTimeout: 6000,
        socketTimeout: 10000,
        auth: { user, pass },
      }
    : {
        service: 'gmail',
        connectionTimeout: 8000,
        greetingTimeout: 6000,
        socketTimeout: 10000,
        auth: { user, pass },
      };

  cachedResetTransporter = nodemailer.createTransport(
    isServerless
      ? baseCfg
      : { pool: true, maxConnections: 2, maxMessages: 30, ...baseCfg }
  );
  cachedResetTransporterKey = key;
  return cachedResetTransporter;
}

async function dispatchPasswordResetEmail(toEmail, username, resetCode) {
  const user = (process.env.EMAIL_USER || '').trim();
  const targetEmail = toEmail || getAdminEmail();
  if (!targetEmail) return false;

  const transporter = getResetTransporter();
  if (transporter && user) {
    try {
      await transporter.sendMail({
        from: `"GVK Resorts Security" <${user}>`,
        to: targetEmail,
        subject: 'GVK Resorts Admin Password Reset Code',
        text: `Administrator password reset requested for ${username}.\n\nVerification Code: ${resetCode}\n\nThis code expires in 15 minutes. If you did not request this, ignore this email.`,
      });
      return true;
    } catch (e) {
      console.warn('[Password Reset Email] SMTP error:', e.message);
    }
  }
  return false;
}

export async function requestPasswordReset(req, { username }) {
  const cleanUser = sanitizeText(username, 80);
  const ip = getClientIp(req);
  const adminUsersCol = getAdminUsersCollection();
  const admin = cleanUser
    ? await adminUsersCol.findOne({ usernameLower: cleanUser.toLowerCase() }, { readPreference: 'primary' })
    : null;

  if (admin) {
    const resetCode = String(crypto.randomInt(100000, 1000000));
    const resetTokenHash = hashToken(resetCode);
    const resetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    const recipient = admin.email || getAdminEmail();

    await Promise.all([
      adminUsersCol.updateOne(
        { adminId: admin.adminId },
        { $set: { resetTokenHash, resetTokenExpiresAt, updatedAt: new Date().toISOString() } },
        { writeConcern: { w: 'majority' } }
      ),
      dispatchPasswordResetEmail(recipient, admin.username, resetCode),
      writeActivityLog({
        action: 'Password Reset Requested',
        category: 'security',
        affectedRecord: admin.username,
        affectedId: admin.adminId,
        adminUsername: admin.username,
        ip,
      }),
    ]);
  }

  return {
    ok: true,
    message:
      'If an administrator account matches that username, a 6-digit verification code has been dispatched to the configured resort admin email.',
  };
}

export async function confirmPasswordReset(req, { username, code, newPassword }) {
  const cleanUser = sanitizeText(username, 80);
  const cleanCode = sanitizeText(code, 20).replace(/\s+/g, '');
  const rawNewPassword = String(newPassword || '');
  const ip = getClientIp(req);

  if (!cleanUser || !cleanCode || !rawNewPassword) {
    return { ok: false, status: 400, error: 'Username, reset code, and new password are required.' };
  }
  if (rawNewPassword.length < 8) {
    return { ok: false, status: 400, error: 'New password must be at least 8 characters long.' };
  }

  const usernameLower = cleanUser.toLowerCase();
  const adminUsersCol = getAdminUsersCollection();
  const [rateStatus, admin] = await Promise.all([
    checkLoginRateLimit(ip, usernameLower),
    adminUsersCol.findOne({ usernameLower }, { readPreference: 'primary' }),
  ]);
  if (rateStatus.blocked) {
    return { ok: false, status: 429, error: rateStatus.error };
  }

  const nowIso = new Date().toISOString();
  const expectedTokenHash = hashToken(cleanCode);

  if (
    !admin ||
    !admin.resetTokenHash ||
    !admin.resetTokenExpiresAt ||
    admin.resetTokenExpiresAt <= nowIso ||
    admin.resetTokenHash !== expectedTokenHash
  ) {
    const failLog = recordFailedLogin(ip, usernameLower).catch(() => {});
    if (process.env.VERCEL) await failLog;
    return { ok: false, status: 400, error: 'Invalid or expired password reset code.' };
  }

  const newHash = await hashAdminPassword(rawNewPassword);
  invalidateAuthCache();
  const sessionsCol = getAdminSessionsCollection();

  const [updateResult] = await Promise.all([
    adminUsersCol.findOneAndUpdate(
      { adminId: admin.adminId, resetTokenHash: expectedTokenHash },
      {
        $set: {
          passwordHash: newHash,
          passwordChangedAt: nowIso,
          failedLoginAttempts: 0,
          lockedUntil: null,
          updatedAt: nowIso,
        },
        $unset: { resetTokenHash: '', resetTokenExpiresAt: '' },
      },
      {
        returnDocument: 'after',
        readPreference: 'primary',
        writeConcern: { w: 'majority' },
        projection: { passwordHash: 1 },
      }
    ),
    sessionsCol.deleteMany({ adminId: admin.adminId }),
    clearLoginAttempts(ip, usernameLower),
    writeActivityLog({
      action: 'Administrator Password Reset Completed',
      category: 'security',
      affectedRecord: admin.username,
      affectedId: admin.adminId,
      adminUsername: admin.username,
      ip,
    }),
  ]);

  const updatedDoc = updateResult?.value ?? updateResult;
  const verifiedSaved = updatedDoc?.passwordHash
    ? await verifyAdminPassword(rawNewPassword, updatedDoc.passwordHash)
    : false;
  if (!verifiedSaved) {
    return { ok: false, status: 500, error: 'Password update verification failed. Please try again.' };
  }

  return { ok: true, message: 'Password updated successfully. Please sign in with your new password.' };
}
