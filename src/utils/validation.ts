export interface ValidationResult {
  isValid: boolean;
  error: string;
}

export interface PhoneValidationResult extends ValidationResult {
  mobileDigits: string;
}

/**
 * Validates Indian phone numbers with support for optional +91 country code prefix.
 * Requirements:
 * - If starting with +91: exactly 10 digits after +91, starting with 6, 7, 8, or 9.
 * - If plain number (or prefixed with 91 / 0): exactly 10 digits, starting with 6, 7, 8, or 9.
 */
export function validatePhoneNumber(rawPhone: string): PhoneValidationResult {
  const trimmed = (rawPhone || '').trim();
  if (!trimmed) {
    return { isValid: false, error: 'Phone number is required.', mobileDigits: '' };
  }

  let mobileDigits = '';
  if (trimmed.startsWith('+91')) {
    mobileDigits = trimmed.slice(3).replace(/\D/g, '');
  } else {
    const digitsOnly = trimmed.replace(/\D/g, '');
    if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
      mobileDigits = digitsOnly.slice(2);
    } else if (digitsOnly.length === 11 && digitsOnly.startsWith('0')) {
      mobileDigits = digitsOnly.slice(1);
    } else {
      mobileDigits = digitsOnly;
    }
  }

  if (mobileDigits.length !== 10) {
    if (trimmed.startsWith('+91')) {
      return {
        isValid: false,
        error: 'Please enter exactly 10 digits after +91.',
        mobileDigits,
      };
    }
    return {
      isValid: false,
      error: 'Please enter a valid 10-digit mobile number.',
      mobileDigits,
    };
  }

  if (!/^[6-9]/.test(mobileDigits)) {
    return {
      isValid: false,
      error: 'Indian mobile numbers must start with 6, 7, 8, or 9.',
      mobileDigits,
    };
  }

  return { isValid: true, error: '', mobileDigits };
}

/**
 * Validates email format strictly, detecting domain typos like @gmail.co,
 * @yahoo.co, @gamil.com, and ensuring valid TLDs.
 */
export function validateEmail(rawEmail: string): ValidationResult {
  const email = (rawEmail || '').trim().toLowerCase();
  if (!email) {
    return { isValid: false, error: 'Email address is required.' };
  }

  if (/\s/.test(email)) {
    return { isValid: false, error: 'Email address cannot contain spaces.' };
  }

  const parts = email.split('@');
  if (parts.length !== 2) {
    return { isValid: false, error: 'Email must contain exactly one @ symbol.' };
  }

  const [localPart, domain] = parts;
  if (!localPart || localPart.length < 2) {
    return { isValid: false, error: 'Email username before @ is too short.' };
  }

  if (
    email.includes('..') ||
    email.includes('@.') ||
    email.includes('.@') ||
    localPart.startsWith('.') ||
    localPart.endsWith('.')
  ) {
    return { isValid: false, error: 'Email format is invalid.' };
  }

  const generalRegex = /^[a-zA-Z0-9]+([._%+-][a-zA-Z0-9]+)*@[a-zA-Z0-9]+([.-][a-zA-Z0-9]+)*\.[a-zA-Z]{2,10}$/;
  if (!generalRegex.test(email)) {
    return { isValid: false, error: 'Please enter a valid email address (e.g. name@domain.com).' };
  }

  // Strict domain checks
  if (domain.startsWith('gmail.') && domain !== 'gmail.com') {
    return { isValid: false, error: 'Gmail addresses must end with @gmail.com.' };
  }
  if (/^(gamil|gmai|gmaill|gmial)\./i.test(domain)) {
    return { isValid: false, error: 'Did you mean @gmail.com? Please check your email.' };
  }
  if (domain.startsWith('yahoo.') && !['yahoo.com', 'yahoo.in', 'yahoo.co.in', 'yahoo.co.uk'].includes(domain)) {
    return { isValid: false, error: 'Yahoo addresses must end with @yahoo.com or @yahoo.co.in.' };
  }
  if (
    (domain.startsWith('hotmail.') || domain.startsWith('outlook.')) &&
    !['hotmail.com', 'outlook.com', 'hotmail.co.in', 'outlook.in', 'live.com'].includes(domain)
  ) {
    return { isValid: false, error: 'Please enter a valid domain extension like .com or .in.' };
  }

  const domainParts = domain.split('.');
  const mainTld = domainParts[domainParts.length - 1];
  const secondTld = domainParts.length > 2 ? domainParts[domainParts.length - 2] : '';

  if (secondTld === 'co' && (mainTld === 'in' || mainTld === 'uk')) {
    return { isValid: true, error: '' };
  }

  // Reject typos like .co for non-UK/IN domains, or .con, .cm, .c
  if (['con', 'comm', 'cpm', 'c', 'cm', 'ocm', 'col', 'co'].includes(mainTld)) {
    return { isValid: false, error: `Invalid domain extension ".${mainTld}". Did you mean .com or .in?` };
  }

  const validTlds = [
    'com', 'in', 'org', 'net', 'edu', 'gov', 'io', 'info', 'biz', 'me', 'tech',
    'ai', 'agency', 'online', 'store', 'app', 'dev', 'uk', 'us', 'ca', 'au'
  ];
  if (!validTlds.includes(mainTld)) {
    return { isValid: false, error: `Invalid domain extension ".${mainTld}". Please use a standard extension like .com or .in.` };
  }

  return { isValid: true, error: '' };
}
