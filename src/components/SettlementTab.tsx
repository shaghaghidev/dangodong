import {
  ArrowLeft,
  Check,
  ClipboardCheck,
  Copy,
  CreditCard,
  ImageDown,
  Link2,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import type { DongEvent, SettlementResult } from '../types/dong';
import { copyToClipboard } from '../utils/clipboard';
import { formatMoney } from '../utils/persian';
import { buildTextReport } from '../utils/textReport';

interface SettlementTabProps {
  event: DongEvent;
  settlement: SettlementResult;
  onToggleSettled: (transferKey: string) => void;
  onOpenReceiptModal: () => void;
  onCopyShareLink: () => Promise<boolean>;
}

export function SettlementTab({
  event,
  settlement,
  onToggleSettled,
  onOpenReceiptModal,
  onCopyShareLink,
}: SettlementTabProps) {
  const [copiedCardKey, setCopiedCardKey] = useState<string | null>(null);
  const [textCopied, setTextCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const settledSet = new Set(event.settledKeys);
  const totalTransfers = settlement.transfers.length;
  const completedTransfers = settlement.transfers.filter((t) =>
    settledSet.has(t.key),
  ).length;
  const progressPct =
    totalTransfers > 0 ? Math.round((completedTransfers / totalTransfers) * 100) : 100;

  const handleCopyCard = async (key: string, cardNumber: string) => {
    const ok = await copyToClipboard(cardNumber.replace(/-/g, ''));
    if (ok) {
      setCopiedCardKey(key);
      setTimeout(() => setCopiedCardKey(null), 1800);
    }
  };

  const handleCopyReport = async () => {
    const report = buildTextReport(event, settlement);
    const ok = await copyToClipboard(report);
    if (ok) {
      setTextCopied(true);
      setTimeout(() => setTextCopied(false), 2000);
    }
  };

  const handleShareLink = async () => {
    const ok = await onCopyShareLink();
    if (ok) {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Action / Export Bar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">
              تسویه حساب «{event.title}»
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              محاسبه دقیق با کمترین تعداد انتقال کارت‌به‌کارت
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyReport}
              className="accent-bg inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              {textCopied ? (
                <>
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                  <span>گزارش کپی شد</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>کپی گزارش متنی</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenReceiptModal}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
            >
              <ImageDown className="h-4 w-4 accent-text" aria-hidden="true" />
              <span>خروجی تصویر فیش</span>
            </button>

            <button
              type="button"
              onClick={handleShareLink}
              title="کپی لینک مشاهده و اشتراک‌گذاری این حساب برای ارسال در گروه"
              aria-label="کپی لینک مشاهده و اشتراک‌گذاری این حساب برای ارسال در گروه"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
            >
              {linkCopied ? (
                <>
                  <Check className="h-4 w-4 accent-text" aria-hidden="true" />
                  <span>لینک حساب کپی شد</span>
                </>
              ) : (
                <>
                  <Link2 className="h-4 w-4" aria-hidden="true" />
                  <span>اشتراک‌گذاری حساب</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Transfers & Progress Tracker */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {totalTransfers > 0 && (
          <div className="accent-soft mb-5 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold">
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              هوشمند و بهینه: کل حساب جمع فقط با{' '}
              <strong className="tabular-nums font-extrabold">{totalTransfers}</strong>{' '}
              کارت‌به‌کارت تسویه می‌شه!
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            چه کسی به چه کسی واریز کند؟
          </h2>
          {totalTransfers > 0 && (
            <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
              {completedTransfers} از {totalTransfers} تسویه انجام شده
            </span>
          )}
        </div>

        {totalTransfers > 0 && (
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="accent-bg h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}

        {settlement.transfers.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-200 py-8 text-center dark:border-slate-700">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {event.members.length < 2
                ? 'برای محاسبه تسویه، ابتدا اعضا و هزینه‌ها را ثبت کنید.'
                : 'همه حساب‌ها در وضعیت تسویه هستند و واریزی لازم نیست.'}
            </p>
          </div>
        ) : (
          <ul className="mt-5 space-y-3">
            {settlement.transfers.map((t) => {
              const isPaid = settledSet.has(t.key);
              return (
                <li
                  key={t.key}
                  className={`rounded-2xl border p-4 transition-colors ${
                    isPaid
                      ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/50 dark:bg-emerald-950/20'
                      : 'border-slate-200 bg-slate-50/60 dark:border-slate-800 dark:bg-slate-800/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        <span className={isPaid ? 'line-through opacity-60' : ''}>
                          {t.fromName}
                        </span>
                        <ArrowLeft className="h-4 w-4 text-slate-400" aria-hidden="true" />
                        <span className={isPaid ? 'line-through opacity-60' : ''}>
                          {t.toName}
                        </span>
                      </div>

                      <p className="mt-1 text-base sm:text-lg font-extrabold tabular-nums accent-text">
                        {formatMoney(t.amount)}{' '}
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          تومان
                        </span>
                      </p>

                      {t.toCardNumber && (
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                          <CreditCard className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          <span>کارت {t.toName}:</span>
                          <span dir="ltr" className="font-semibold tabular-nums">
                            {t.toCardNumber}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyCard(t.key, t.toCardNumber!)}
                            aria-label={`کپی شماره کارت ${t.toName}`}
                            className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
                          >
                            {copiedCardKey === t.key ? (
                              <>
                                <Check className="h-3 w-3 accent-text" aria-hidden="true" />
                                <span>کپی شد</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" aria-hidden="true" />
                                <span>کپی کارت</span>
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>

                    <label className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={isPaid}
                        onChange={() => onToggleSettled(t.key)}
                        aria-label={`پرداخت شد: ${t.fromName} به ${t.toName}`}
                        style={{ accentColor: 'var(--accent-600)' }}
                        className="h-4 w-4 rounded"
                      />
                      <span>پرداخت شد</span>
                    </label>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Per-Member Balance Breakdown */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          جزئیات تراز هر نفر
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          مجموع پرداختی (مستقیم + واریز به صندوق) منهای سهم هزینه{event.treasurerId ? ' و مانده صندوق نزد مادرخرج' : ''}
        </p>

        {settlement.balances.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="pb-3 font-medium">عضو</th>
                  <th className="pb-3 font-medium">پرداختی کل</th>
                  <th className="pb-3 font-medium">سهم کل</th>
                  <th className="pb-3 font-medium text-left">تراز نهایی</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {settlement.balances.map((b) => (
                  <tr key={b.memberId}>
                    <td className="py-3 font-semibold text-slate-900 dark:text-white">
                      {b.name}
                      {event.treasurerId === b.memberId && (
                        <span className="block text-[11px] font-normal text-slate-500 dark:text-slate-400">
                          مادرخرج (مانده صندوق: {formatMoney(b.heldPoolCash)})
                        </span>
                      )}
                    </td>
                    <td className="py-3 tabular-nums text-slate-700 dark:text-slate-300">
                      {formatMoney(b.totalPaid)}
                    </td>
                    <td className="py-3 tabular-nums text-slate-700 dark:text-slate-300">
                      {formatMoney(b.totalShare)}
                    </td>
                    <td
                      className={`py-3 text-left font-bold tabular-nums ${
                        b.net > 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : b.net < 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {b.net > 0
                        ? `+${formatMoney(b.net)} طلبکار`
                        : b.net < 0
                          ? `-${formatMoney(Math.abs(b.net))} بدهکار`
                          : 'تسویه'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
