import { Check, Link2, Users, Wallet } from 'lucide-react';
import { useState } from 'react';
import type { DongEvent, SettlementResult } from '../types/dong';
import { formatMoney } from '../utils/persian';
import type { ActiveTab } from './Header';

interface SummarySidebarProps {
  event: DongEvent;
  settlement: SettlementResult;
  onNavigate: (tab: ActiveTab) => void;
  onCopyShareLink: () => Promise<boolean>;
}

export function SummarySidebar({
  event,
  settlement,
  onNavigate,
  onCopyShareLink,
}: SummarySidebarProps) {
  const [linkCopied, setLinkCopied] = useState(false);
  const treasurer = event.members.find((m) => m.id === event.treasurerId);

  const handleCopy = async () => {
    const ok = await onCopyShareLink();
    if (ok) {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    }
  };

  return (
    <aside className="space-y-4">
      {/* Main Event KPI Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              مجموع هزینه‌های «{event.title}»
            </p>
            <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums dark:text-white">
              {formatMoney(settlement.totalExpenses)}{' '}
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                تومان
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            title="کپی لینک مشاهده و اشتراک‌گذاری این حساب برای ارسال در گروه"
            aria-label="کپی لینک مشاهده و اشتراک‌گذاری این حساب برای ارسال در گروه"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
          >
            {linkCopied ? (
              <>
                <Check className="h-3.5 w-3.5 accent-text" aria-hidden="true" />
                <span>لینک حساب کپی شد</span>
              </>
            ) : (
              <>
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>اشتراک‌گذاری حساب</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{event.members.length} نفر</span>
          <span aria-hidden="true">·</span>
          <span>{event.expenses.length} هزینه</span>
          <span aria-hidden="true">·</span>
          <span>{settlement.transfers.length} انتقال برای تسویه</span>
        </div>

        {treasurer && (
          <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
                <Wallet className="h-3.5 w-3.5 accent-text" aria-hidden="true" />
                <span>صندوق مشترک ({treasurer.name})</span>
              </span>
              <span
                className={`font-bold tabular-nums ${
                  settlement.poolBalance >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {formatMoney(settlement.poolBalance)} تومان
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 tabular-nums dark:text-slate-400">
              واریزی: {formatMoney(settlement.poolTotalDeposits)} · خرج از صندوق:{' '}
              {formatMoney(settlement.poolTotalSpent)}
            </p>
          </div>
        )}
      </div>

      {/* Quick Member Balance Preview (Desktop) */}
      <div className="hidden lg:block rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            وضعیت لحظه‌ای اعضا
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('members')}
            className="inline-flex items-center gap-1 text-xs font-medium accent-text hover:underline cursor-pointer"
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <span>مدیریت اعضا</span>
          </button>
        </div>

        {event.members.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            هنوز عضوی اضافه نشده است.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {settlement.balances.map((b) => (
              <li
                key={b.memberId}
                className="flex items-center justify-between py-2.5 text-xs"
              >
                <span className="font-medium text-slate-800 dark:text-slate-200">
                  {b.name}
                </span>
                <span
                  className={`font-semibold tabular-nums ${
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
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
