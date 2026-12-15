import { Check, Minus, Plus, Wallet, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { EXPENSE_CATEGORIES } from '../data/presets';
import type {
  Expense,
  ExpenseCategory,
  Member,
  SplitMode,
} from '../types/dong';
import { computeExpenseShares, validateExactExpense } from '../utils/dongEngine';
import {
  formatMoney,
  numberToPersianWords,
  parseDecimalAmount,
  parseIntegerAmount,
} from '../utils/persian';

interface ExpenseModalProps {
  isOpen: boolean;
  members: Member[];
  treasurerId: string | null;
  initialExpense: Expense | null;
  onClose: () => void;
  onSave: (expenseData: Omit<Expense, 'id' | 'createdAt'>, existingId?: string) => void;
}

export function ExpenseModal({
  isOpen,
  members,
  treasurerId,
  initialExpense,
  onClose,
  onSave,
}: ExpenseModalProps) {
  const [amountStr, setAmountStr] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [payerId, setPayerId] = useState<string>('');
  const [splitMode, setSplitMode] = useState<SplitMode>('equal');
  const [participants, setParticipants] = useState<Record<string, number>>({});
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    if (initialExpense) {
      setAmountStr(formatMoney(initialExpense.amount));
      setTitle(initialExpense.title);
      setCategory(initialExpense.category);
      setPayerId(initialExpense.payerId);
      setSplitMode(initialExpense.splitMode);
      setParticipants({ ...initialExpense.participants });
    } else {
      setAmountStr('');
      setTitle('');
      setCategory('food');
      setPayerId(members[0]?.id ?? '');
      setSplitMode('equal');
      const allEqual: Record<string, number> = {};
      for (const m of members) {
        allEqual[m.id] = 1;
      }
      setParticipants(allEqual);
    }
    setError('');
  }, [isOpen, initialExpense, members]);

  const amount = parseIntegerAmount(amountStr);
  const memberIds = useMemo(() => members.map((m) => m.id), [members]);

  const previewShares = useMemo(() => {
    if (amount <= 0) return {};
    return computeExpenseShares(
      {
        id: 'preview',
        title,
        amount,
        category,
        payerId,
        splitMode,
        participants,
        createdAt: 0,
      },
      memberIds,
    );
  }, [amount, title, category, payerId, splitMode, participants, memberIds]);

  const exactValidation = useMemo(() => {
    return validateExactExpense(amount, participants, memberIds);
  }, [amount, participants, memberIds]);

  if (!isOpen) return null;

  const activeCount = memberIds.filter((id) => (participants[id] ?? 0) > 0).length;
  const allSelected = activeCount === members.length && members.length > 0;

  const handleToggleAll = () => {
    const next: Record<string, number> = {};
    if (allSelected) {
      for (const m of members) next[m.id] = 0;
    } else {
      for (const m of members) {
        next[m.id] = splitMode === 'exact' ? participants[m.id] || 0 : 1;
      }
    }
    setParticipants(next);
  };

  const handleModeChange = (nextMode: SplitMode) => {
    setSplitMode(nextMode);
    setError('');
    if (nextMode === 'equal') {
      const next: Record<string, number> = {};
      for (const m of members) {
        next[m.id] = (participants[m.id] ?? 0) > 0 ? 1 : 0;
      }
      setParticipants(next);
    } else if (nextMode === 'shares') {
      const next: Record<string, number> = {};
      for (const m of members) {
        const cur = participants[m.id] ?? 0;
        next[m.id] = cur > 0 ? (splitMode === 'exact' ? 1 : cur) : 0;
      }
      setParticipants(next);
    } else if (nextMode === 'exact') {
      // Pre-fill with current equal preview shares so user can tweak quickly
      const next: Record<string, number> = {};
      for (const m of members) {
        next[m.id] = previewShares[m.id] ?? 0;
      }
      setParticipants(next);
    }
  };

  const handleQuickThousand = () => {
    const next = amount > 0 ? amount * 1000 : 1000;
    if (next <= 999_999_999_999) {
      setAmountStr(formatMoney(next));
      setError('');
    }
  };

  const toggleMember = (memberId: string) => {
    const current = participants[memberId] ?? 0;
    setParticipants((prev) => ({
      ...prev,
      [memberId]: current > 0 ? 0 : splitMode === 'exact' ? 0 : 1,
    }));
  };

  const adjustShareWeight = (memberId: string, delta: number) => {
    const cur = participants[memberId] ?? 0;
    const next = Math.max(0, Math.round((cur + delta) * 10) / 10);
    setParticipants((prev) => ({ ...prev, [memberId]: next }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) {
      setError('لطفاً مبلغ هزینه را بزرگ‌تر از صفر وارد کنید.');
      return;
    }

    const activeParticipants = Object.entries(participants).filter(
      ([id, val]) => memberIds.includes(id) && val > 0,
    );
    if (activeParticipants.length === 0) {
      setError('حداقل یک نفر باید در این هزینه سهیم باشد.');
      return;
    }

    if (splitMode === 'exact' && !exactValidation.isValid) {
      setError(
        exactValidation.remaining > 0
          ? `مجموع مبالغ دقیق ${formatMoney(exactValidation.remaining)} تومان از کل مبلغ کمتر است.`
          : `مجموع مبالغ دقیق ${formatMoney(Math.abs(exactValidation.remaining))} تومان از کل مبلغ بیشتر است.`,
      );
      return;
    }

    const fallbackTitle =
      EXPENSE_CATEGORIES.find((c) => c.id === category)?.label ?? 'هزینه جدید';

    onSave(
      {
        title: title.trim() || fallbackTitle,
        amount,
        category,
        payerId: payerId || members[0].id,
        splitMode,
        participants,
      },
      initialExpense?.id,
    );
  };

  const treasurerName = members.find((m) => m.id === treasurerId)?.name;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/55 p-0 sm:p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col rounded-t-3xl sm:rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h2 id="expense-modal-title" className="text-base font-bold text-slate-900 dark:text-white">
            {initialExpense ? 'ویرایش هزینه' : 'ثبت هزینه جدید'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن فرم هزینه"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form id="expense-form" onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Amount + +000 + Live Persian Words */}
          <div>
            <label htmlFor="expense-amount" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              مبلغ هزینه (تومان)
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  id="expense-amount"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  autoFocus
                  value={amountStr}
                  onChange={(e) => {
                    const val = parseIntegerAmount(e.target.value);
                    setAmountStr(val > 0 ? formatMoney(val) : '');
                    setError('');
                  }}
                  placeholder="0"
                  className="accent-input w-full min-h-[52px] rounded-2xl border border-slate-200 bg-slate-50 px-4 pl-14 text-left text-xl font-extrabold tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                  تومان
                </span>
              </div>
              <button
                type="button"
                dir="ltr"
                onClick={handleQuickThousand}
                aria-label="افزودن سه صفر به مبلغ"
                className="inline-flex min-h-[52px] shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 px-4 text-sm font-extrabold text-slate-800 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 cursor-pointer"
              >
                +۰۰۰
              </button>
            </div>
            <p className="mt-1.5 min-h-[18px] text-xs font-medium accent-text">
              {amount > 0 ? numberToPersianWords(amount) : 'مبلغ را وارد کنید (مثلاً 150 و کلیک روی +۰۰۰)'}
            </p>
          </div>

          {/* Title & Category */}
          <div className="space-y-3">
            <div>
              <label htmlFor="expense-title" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                بابت چه؟
              </label>
              <input
                id="expense-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثلاً شام شب اول، بنزین، ویلا..."
                className="accent-input mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div role="radiogroup" aria-label="دسته‌بندی هزینه" className="flex flex-wrap gap-2">
              {EXPENSE_CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setCategory(cat.id)}
                    className={`min-h-[38px] rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'accent-border accent-soft font-bold'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payer Selector */}
          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              چه کسی پرداخت کرده؟
            </p>
            <div role="radiogroup" aria-label="پرداخت‌کننده" className="mt-2 flex flex-wrap gap-2">
              {treasurerId && (
                <button
                  type="button"
                  role="radio"
                  aria-checked={payerId === 'POOL'}
                  onClick={() => setPayerId('POOL')}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    payerId === 'POOL'
                      ? 'accent-border accent-soft font-bold'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>صندوق مشترک ({treasurerName})</span>
                </button>
              )}

              {members.map((m) => {
                const selected = payerId === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPayerId(m.id)}
                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? 'accent-border accent-soft font-bold'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    <span>{m.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Split Mode & Participants */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                بین چه کسانی و چطور تقسیم شود؟
              </p>
              <button
                type="button"
                onClick={handleToggleAll}
                className="text-xs font-semibold accent-text hover:underline cursor-pointer"
              >
                {allSelected ? 'انتخاب هیچ‌کس' : 'انتخاب همه'}
              </button>
            </div>

            {/* Segmented Mode Tabs */}
            <div
              role="radiogroup"
              aria-label="روش تقسیم هزینه"
              className="mt-2 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
            >
              {(
                [
                  { id: 'equal', label: 'مساوی' },
                  { id: 'shares', label: 'ضریب / سهم' },
                  { id: 'exact', label: 'مبلغ دقیق' },
                ] as const
              ).map((tab) => {
                const active = splitMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => handleModeChange(tab.id)}
                    className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {splitMode === 'exact' && amount > 0 && (
              <div className="mt-2 flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/70">
                <span className="text-slate-600 dark:text-slate-300">
                  جمع وارد شده: <strong className="tabular-nums">{formatMoney(exactValidation.enteredSum)}</strong>
                </span>
                <span
                  className={`font-bold tabular-nums ${
                    exactValidation.isValid
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {exactValidation.remaining === 0
                    ? 'دقیق و تراز'
                    : exactValidation.remaining > 0
                      ? `مانده: ${formatMoney(exactValidation.remaining)} تومان`
                      : `اضافه: ${formatMoney(Math.abs(exactValidation.remaining))} تومان`}
                </span>
              </div>
            )}

            {/* Participants List */}
            <ul className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200 px-3 dark:divide-slate-800 dark:border-slate-700">
              {members.map((m) => {
                const val = participants[m.id] ?? 0;
                const isChecked = val > 0;
                const shareAmount = previewShares[m.id] ?? 0;

                return (
                  <li key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                    <label className="flex flex-1 items-center gap-2.5 cursor-pointer min-h-[36px]">
                      <input
                        type="checkbox"
                        checked={splitMode === 'exact' ? val > 0 : isChecked}
                        onChange={() => toggleMember(m.id)}
                        style={{ accentColor: 'var(--accent-600)' }}
                        className="h-4 w-4 rounded"
                      />
                      <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                        {m.name}
                      </span>
                    </label>

                    {splitMode === 'equal' && (
                      <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                        {isChecked && amount > 0 ? `${formatMoney(shareAmount)} تومان` : '—'}
                      </span>
                    )}

                    {splitMode === 'shares' && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                          {val > 0 && amount > 0 ? `${formatMoney(shareAmount)} ت` : ''}
                        </span>
                        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                          <button
                            type="button"
                            aria-label={`کاهش سهم ${m.name}`}
                            onClick={() => adjustShareWeight(m.id, -1)}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <input
                            type="text"
                            inputMode="decimal"
                            aria-label={`ضریب سهم ${m.name}`}
                            value={val || ''}
                            placeholder="0"
                            onChange={(e) => {
                              const parsed = parseDecimalAmount(e.target.value);
                              setParticipants((prev) => ({ ...prev, [m.id]: parsed }));
                            }}
                            className="w-10 bg-transparent text-center text-xs font-bold tabular-nums text-slate-900 outline-none dark:text-white"
                          />
                          <button
                            type="button"
                            aria-label={`افزایش سهم ${m.name}`}
                            onClick={() => adjustShareWeight(m.id, 1)}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    )}

                    {splitMode === 'exact' && (
                      <div className="w-36">
                        <input
                          type="text"
                          inputMode="numeric"
                          dir="ltr"
                          aria-label={`مبلغ دقیق برای ${m.name}`}
                          value={val > 0 ? formatMoney(val) : ''}
                          placeholder="0"
                          onChange={(e) => {
                            const parsed = parseIntegerAmount(e.target.value);
                            setParticipants((prev) => ({ ...prev, [m.id]: parsed }));
                            setError('');
                          }}
                          className="accent-input w-full min-h-[36px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-left text-xs font-bold tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                        />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {error && (
            <p role="alert" className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}
        </form>

        {/* Modal Footer */}
        <div className="border-t border-slate-100 px-5 py-4 dark:border-slate-800">
          <button
            type="submit"
            form="expense-form"
            className="accent-bg inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold shadow-sm cursor-pointer"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>{initialExpense ? 'ذخیره تغییرات هزینه' : 'ثبت هزینه'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
