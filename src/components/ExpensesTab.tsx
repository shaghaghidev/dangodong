import {
  ArrowLeft,
  Car,
  Home,
  Pencil,
  Plus,
  Receipt,
  ShoppingBag,
  Sparkles,
  Trash2,
  Users,
  Utensils,
  Wallet,
} from 'lucide-react';
import type { DongEvent, Expense, ExpenseCategory } from '../types/dong';
import { formatMoney } from '../utils/persian';

interface ExpensesTabProps {
  event: DongEvent;
  onAddExpense: () => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (expenseId: string) => void;
  onGoToMembers: () => void;
  onGoToSettlement: () => void;
}

function CategoryIcon({ category }: { category: ExpenseCategory }) {
  switch (category) {
    case 'food':
      return <Utensils className="h-4 w-4" aria-hidden="true" />;
    case 'stay':
      return <Home className="h-4 w-4" aria-hidden="true" />;
    case 'transport':
      return <Car className="h-4 w-4" aria-hidden="true" />;
    case 'shopping':
      return <ShoppingBag className="h-4 w-4" aria-hidden="true" />;
    case 'fun':
      return <Sparkles className="h-4 w-4" aria-hidden="true" />;
    default:
      return <Receipt className="h-4 w-4" aria-hidden="true" />;
  }
}

export function ExpensesTab({
  event,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
  onGoToMembers,
  onGoToSettlement,
}: ExpensesTabProps) {
  const memberMap = Object.fromEntries(event.members.map((m) => [m.id, m.name]));

  const describeSplit = (exp: Expense): string => {
    const activeIds = Object.entries(exp.participants)
      .filter(([id, val]) => memberMap[id] && val > 0)
      .map(([id]) => id);

    if (exp.splitMode === 'exact') {
      return `مبلغ دقیق بین ${activeIds.length} نفر`;
    }
    if (exp.splitMode === 'shares') {
      return `سهم‌بندی بین ${activeIds.length} نفر`;
    }
    if (activeIds.length === event.members.length && event.members.length > 0) {
      return 'مساوی بین همه';
    }
    return `مساوی بین ${activeIds.length} نفر`;
  };

  if (event.members.length < 2) {
    return (
      <section className="rounded-3xl border border-slate-200/80 bg-white p-8 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="accent-soft mx-auto flex h-12 w-12 items-center justify-center rounded-2xl">
          <Users className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
          اول اعضای گروه را اضافه کنید
        </h1>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">
          برای ثبت هزینه‌ها و محاسبه دنگ، دست‌کم ۲ عضو لازم است.
        </p>
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={onGoToMembers}
            className="accent-bg inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold cursor-pointer"
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            <span>افزودن اعضا</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">
            فهرست هزینه‌ها
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            برای ویرایش هر هزینه روی آن بزنید یا از دکمه «ثبت هزینه» در بالا استفاده کنید.
          </p>
        </div>
        <span className="text-xs font-semibold text-slate-400 tabular-nums dark:text-slate-500">
          {event.expenses.length} مورد
        </span>
      </div>

      {event.expenses.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-200 py-10 text-center dark:border-slate-700">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            هنوز هزینه‌ای برای «{event.title}» ثبت نشده است.
          </p>
          <button
            type="button"
            onClick={onAddExpense}
            className="accent-bg mt-4 inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-semibold shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>ثبت اولین هزینه</span>
          </button>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
          {event.expenses.map((exp) => {
            const payerLabel =
              exp.payerId === 'POOL'
                ? 'صندوق مشترک'
                : memberMap[exp.payerId] ?? 'نامشخص';

            return (
              <li key={exp.id} className="py-3.5 first:pt-1 last:pb-1">
                <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onEditExpense(exp)}
                    aria-label={`ویرایش هزینه ${exp.title}`}
                    className="flex flex-1 min-w-0 items-center gap-3 text-right transition-opacity hover:opacity-80 cursor-pointer"
                  >
                    <div className="accent-soft flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                      {exp.payerId === 'POOL' ? (
                        <Wallet className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <CategoryIcon category={exp.category} />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {exp.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                        پرداخت: {payerLabel} · {describeSplit(exp)}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-left">
                      <p className="text-sm sm:text-base font-bold tabular-nums text-slate-900 dark:text-white">
                        {formatMoney(exp.amount)}
                      </p>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500">
                        تومان
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEditExpense(exp)}
                      aria-label={`ویرایش ${exp.title}`}
                      className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteExpense(exp.id)}
                      aria-label={`حذف هزینه ${exp.title}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {event.members.length >= 2 && event.expenses.length >= 1 && (
        <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
          <button
            type="button"
            onClick={onGoToSettlement}
            className="accent-bg inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold shadow-sm transition-transform active:scale-[0.99] cursor-pointer"
          >
            <span>مشاهده نتایج و تسویه حساب</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </section>
  );
}
