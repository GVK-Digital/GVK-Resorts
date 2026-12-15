/**
 * Date & Timezone utilities strictly anchored to Asia/Kolkata (IST, UTC+05:30).
 */

const IST_OFFSET_MINUTES = 330;

/**
 * Returns today's date string in YYYY-MM-DD format in Asia/Kolkata timezone.
 */
export function getTodayIST() {
  const now = new Date();
  const istMs = now.getTime() + (IST_OFFSET_MINUTES + now.getTimezoneOffset()) * 60000;
  const d = new Date(istMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Validates whether a string is a valid YYYY-MM-DD calendar date.
 */
export function isValidDateKey(dateKey) {
  if (typeof dateKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    return false;
  }
  const [y, m, d] = dateKey.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const probe = new Date(Date.UTC(y, m - 1, d));
  return (
    probe.getUTCFullYear() === y &&
    probe.getUTCMonth() === m - 1 &&
    probe.getUTCDate() === d
  );
}

/**
 * Shifts a YYYY-MM-DD date key by `offsetDays` days safely in UTC calendar arithmetic.
 */
export function addDaysToDateKey(dateKey, offsetDays) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + offsetDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/**
 * Expands a start date and daysCount (1..30) into ordered YYYY-MM-DD keys.
 */
export function expandDateRange(startDateKey, daysCount = 1) {
  if (!isValidDateKey(startDateKey)) return [];
  const count = Math.max(1, Math.min(31, Number(daysCount) || 1));
  const keys = [];
  for (let i = 0; i < count; i++) {
    keys.push(addDaysToDateKey(startDateKey, i));
  }
  return keys;
}

/**
 * Expands an inclusive [startDateKey .. endDateKey] range (capped at 90 days).
 */
export function expandInclusiveDates(startDateKey, endDateKey) {
  if (!isValidDateKey(startDateKey) || !isValidDateKey(endDateKey)) return [];
  if (endDateKey < startDateKey) return [];
  const keys = [];
  let cursor = startDateKey;
  for (let i = 0; i < 90; i++) {
    keys.push(cursor);
    if (cursor === endDateKey) break;
    cursor = addDaysToDateKey(cursor, 1);
  }
  return keys;
}

/**
 * Checks whether a YYYY-MM-DD date is strictly in the past relative to Asia/Kolkata today.
 */
export function isPastDateIST(dateKey) {
  if (!isValidDateKey(dateKey)) return true;
  return dateKey < getTodayIST();
}

/**
 * Returns all YYYY-MM-DD keys in a given YYYY-MM month.
 */
export function getMonthDateKeys(monthStr) {
  if (typeof monthStr !== 'string' || !/^\d{4}-\d{2}$/.test(monthStr)) {
    return [];
  }
  const [year, month] = monthStr.split('-').map(Number);
  if (month < 1 || month > 12) return [];
  const totalDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const keys = [];
  for (let day = 1; day <= totalDays; day++) {
    keys.push(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
  }
  return keys;
}

/**
 * Formats a YYYY-MM-DD key into readable "DD MMM YYYY" text.
 */
export function formatDateKeyReadable(dateKey) {
  if (!isValidDateKey(dateKey)) return dateKey || '';
  const [y, m, d] = dateKey.split('-').map(Number);
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  return `${months[m - 1]} ${d}, ${y}`;
}
