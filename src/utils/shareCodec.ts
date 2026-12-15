import type { DongEvent, ExpenseCategory, SplitMode } from '../types/dong';

interface CompactPayload {
  v: 1;
  t: string;
  tr: string | null;
  m: Array<[string, string, string?]>;
  pd: Array<[string, string, number, string?]>;
  e: Array<[string, string, number, ExpenseCategory, string, SplitMode, Record<string, number>]>;
  sk: string[];
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const base64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(str: string): Uint8Array {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4 !== 0) {
    base64 += '=';
  }
  if (typeof atob === 'function') {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
  return new Uint8Array(Buffer.from(base64, 'base64'));
}

export function encodeEventToShareParam(event: DongEvent): string {
  const payload: CompactPayload = {
    v: 1,
    t: event.title,
    tr: event.treasurerId,
    m: event.members.map((m) =>
      m.cardNumber ? [m.id, m.name, m.cardNumber] : [m.id, m.name],
    ),
    pd: event.poolDeposits.map((d) =>
      d.note ? [d.id, d.memberId, d.amount, d.note] : [d.id, d.memberId, d.amount],
    ),
    e: event.expenses.map((ex) => [
      ex.id,
      ex.title,
      ex.amount,
      ex.category,
      ex.payerId,
      ex.splitMode,
      ex.participants,
    ]),
    sk: event.settledKeys,
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

export function decodeEventFromShareParam(encoded: string): DongEvent | null {
  try {
    const bytes = base64UrlToBytes(encoded.trim());
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as CompactPayload;
    if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.m)) {
      return null;
    }

    const now = Date.now();
    return {
      id: `shared-${now}`,
      title: typeof parsed.t === 'string' && parsed.t.trim() ? parsed.t : 'رویداد اشتراک‌گذاری‌شده',
      createdAt: now,
      treasurerId: typeof parsed.tr === 'string' ? parsed.tr : null,
      members: parsed.m.map(([id, name, cardNumber]) => ({
        id: String(id),
        name: String(name),
        ...(cardNumber ? { cardNumber: String(cardNumber) } : {}),
      })),
      poolDeposits: Array.isArray(parsed.pd)
        ? parsed.pd.map(([id, memberId, amount, note], idx) => ({
            id: String(id),
            memberId: String(memberId),
            amount: Number(amount) || 0,
            ...(note ? { note: String(note) } : {}),
            createdAt: now + idx,
          }))
        : [],
      expenses: Array.isArray(parsed.e)
        ? parsed.e.map(([id, title, amount, category, payerId, splitMode, participants], idx) => ({
            id: String(id),
            title: String(title),
            amount: Number(amount) || 0,
            category: category || 'other',
            payerId: String(payerId),
            splitMode: splitMode || 'equal',
            participants: participants || {},
            createdAt: now + idx,
          }))
        : [],
      settledKeys: Array.isArray(parsed.sk) ? parsed.sk.map(String) : [],
    };
  } catch {
    return null;
  }
}
