const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function normalizeDigits(input: string): string {
  let result = input;
  for (let i = 0; i < 10; i++) {
    result = result.replaceAll(PERSIAN_DIGITS[i], String(i));
    result = result.replaceAll(ARABIC_DIGITS[i], String(i));
  }
  return result;
}

export function parseIntegerAmount(input: string): number {
  const normalized = normalizeDigits(input).replace(/[^\d]/g, '');
  if (!normalized) return 0;
  const parsed = Number.parseInt(normalized, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function parseDecimalAmount(input: string): number {
  const normalized = normalizeDigits(input)
    .replace(/٬/g, '')
    .replace(/,/g, '')
    .replace(/٫/g, '.')
    .replace(/[^0-9.]/g, '');
  if (!normalized) return 0;
  const firstDot = normalized.indexOf('.');
  const clean =
    firstDot === -1
      ? normalized
      : normalized.slice(0, firstDot + 1) + normalized.slice(firstDot + 1).replace(/\./g, '');
  const parsed = Number.parseFloat(clean);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function formatMoney(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  const abs = Math.abs(rounded);
  const isWhole = Math.abs(abs - Math.round(abs)) < 0.001;
  const formatted = isWhole
    ? Math.round(abs).toLocaleString('en-US')
    : abs.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  return rounded < 0 ? `-${formatted}` : formatted;
}

function cleanCardNumber(input: string): string {
  return normalizeDigits(input).replace(/\D/g, '').slice(0, 16);
}

export function formatCardNumber(input: string): string {
  const digits = cleanCardNumber(input);
  if (!digits) return '';
  return digits.replace(/(\d{4})(?=\d)/g, '$1-');
}

const ONES = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه'];
const TEENS = [
  'ده',
  'یازده',
  'دوازده',
  'سیزده',
  'چهارده',
  'پانزده',
  'شانزده',
  'هفده',
  'هجده',
  'نوزده',
];
const TENS = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود'];
const HUNDREDS = [
  '',
  'یکصد',
  'دویست',
  'سیصد',
  'چهارصد',
  'پانصد',
  'ششصد',
  'هفتصد',
  'هشتصد',
  'نهصد',
];
const SCALES = ['', 'هزار', 'میلیون', 'میلیارد', 'بیلیون'];

function threeDigitsToWords(num: number): string {
  if (num === 0) return '';
  const h = Math.floor(num / 100);
  const rem = num % 100;
  const parts: string[] = [];
  if (h > 0) parts.push(HUNDREDS[h]);
  if (rem >= 10 && rem < 20) {
    parts.push(TEENS[rem - 10]);
  } else {
    const t = Math.floor(rem / 10);
    const o = rem % 10;
    if (t > 0) parts.push(TENS[t]);
    if (o > 0) parts.push(ONES[o]);
  }
  return parts.join(' و ');
}

export function numberToPersianWords(amount: number): string {
  if (!Number.isFinite(amount) || amount < 0) return '';
  const intPart = Math.floor(amount);
  if (intPart === 0) return 'صفر تومان';

  const groups: number[] = [];
  let remaining = intPart;
  while (remaining > 0) {
    groups.push(remaining % 1000);
    remaining = Math.floor(remaining / 1000);
  }

  if (groups.length > SCALES.length) {
    return `${formatMoney(intPart)} تومان`;
  }

  const parts: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const chunk = groups[i];
    if (chunk === 0) continue;
    const words = threeDigitsToWords(chunk);
    const scale = SCALES[i];
    parts.push(scale ? `${words} ${scale}` : words);
  }

  return `${parts.join(' و ')} تومان`;
}
