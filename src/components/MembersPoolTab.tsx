import {
  ArrowLeft,
  Check,
  Copy,
  CreditCard,
  Pencil,
  Plus,
  Trash2,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { DongEvent, Member, PoolDeposit } from '../types/dong';
import { copyToClipboard } from '../utils/clipboard';
import {
  formatCardNumber,
  formatMoney,
  normalizeDigits,
  numberToPersianWords,
  parseIntegerAmount,
} from '../utils/persian';

interface MembersPoolTabProps {
  event: DongEvent;
  poolTotalDeposits: number;
  poolTotalSpent: number;
  poolBalance: number;
  onAddMembers: (entries: Array<{ name: string; cardNumber?: string }>) => void;
  onUpdateMember: (memberId: string, name: string, cardNumber?: string) => void;
  onDeleteMember: (memberId: string) => void;
  onSetTreasurer: (memberId: string | null) => void;
  onAddDeposit: (deposit: Omit<PoolDeposit, 'id' | 'createdAt'>) => void;
  onDeleteDeposit: (depositId: string) => void;
  onGoToSettlement: () => void;
}

export function MembersPoolTab({
  event,
  poolTotalDeposits,
  poolTotalSpent,
  poolBalance,
  onAddMembers,
  onUpdateMember,
  onDeleteMember,
  onSetTreasurer,
  onAddDeposit,
  onDeleteDeposit,
  onGoToSettlement,
}: MembersPoolTabProps) {
  const [nameInput, setNameInput] = useState('');
  const [cardInput, setCardInput] = useState('');
  const [nameError, setNameError] = useState('');

  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCard, setEditCard] = useState('');
  const [copiedCardId, setCopiedCardId] = useState<string | null>(null);

  // Pool Deposit Form state
  const [depositMemberId, setDepositMemberId] = useState<string>('');
  const [depositAmountStr, setDepositAmountStr] = useState('');
  const [depositNote, setDepositNote] = useState('');
  const [depositError, setDepositError] = useState('');

  const handleAddMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rawNames = nameInput
      .split(/[،,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (rawNames.length === 0) {
      setNameError('لطفاً نام عضو را وارد کنید.');
      return;
    }

    const existingSet = new Set(
      event.members.map((m) => m.name.trim().toLocaleLowerCase('fa-IR')),
    );
    const uniqueNames: string[] = [];
    for (const candidate of rawNames) {
      const key = candidate.toLocaleLowerCase('fa-IR');
      if (!existingSet.has(key)) {
        existingSet.add(key);
        uniqueNames.push(candidate);
      }
    }

    if (uniqueNames.length === 0) {
      setNameError('این نام قبلاً در فهرست اعضا ثبت شده است.');
      return;
    }

    const formattedCard = formatCardNumber(cardInput);
    const entries = uniqueNames.map((n, idx) => ({
      name: n,
      cardNumber: idx === 0 && uniqueNames.length === 1 && formattedCard ? formattedCard : undefined,
    }));

    onAddMembers(entries);
    setNameInput('');
    setCardInput('');
    setNameError('');
  };

  const startEditing = (member: Member) => {
    setEditingMemberId(member.id);
    setEditName(member.name);
    setEditCard(member.cardNumber ?? '');
  };

  const saveEdit = (memberId: string) => {
    const trimmed = editName.trim();
    if (!trimmed) return;
    const formatted = formatCardNumber(editCard);
    onUpdateMember(memberId, trimmed, formatted || undefined);
    setEditingMemberId(null);
  };

  const copyCard = async (member: Member) => {
    if (!member.cardNumber) return;
    const ok = await copyToClipboard(member.cardNumber.replace(/-/g, ''));
    if (ok) {
      setCopiedCardId(member.id);
      setTimeout(() => setCopiedCardId(null), 1800);
    }
  };

  const depositAmount = parseIntegerAmount(depositAmountStr);

  const handleQuickThousand = () => {
    const next = depositAmount > 0 ? depositAmount * 1000 : 1000;
    if (next <= 999_999_999_999) {
      setDepositAmountStr(formatMoney(next));
      setDepositError('');
    }
  };

  const handleAddDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetMemberId = depositMemberId || event.members[0]?.id;
    if (!targetMemberId) {
      setDepositError('ابتدا باید عضوی در گروه وجود داشته باشد.');
      return;
    }
    if (depositAmount <= 0) {
      setDepositError('مبلغ واریزی باید بیشتر از صفر باشد.');
      return;
    }
    onAddDeposit({
      memberId: targetMemberId,
      amount: depositAmount,
      note: depositNote.trim() || undefined,
    });
    setDepositAmountStr('');
    setDepositNote('');
    setDepositError('');
  };

  const effectiveDepositMemberId =
    depositMemberId && event.members.some((m) => m.id === depositMemberId)
      ? depositMemberId
      : event.members[0]?.id ?? '';

  return (
    <div className="space-y-6">
      {/* Members Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">
              اعضای گروه
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              چند نام را می‌توانید با «،» هم‌زمان اضافه کنید. شماره کارت اختیاری است.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400">
            {event.members.length} عضو
          </span>
        </div>

        <form onSubmit={handleAddMemberSubmit} className="mt-4 grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label htmlFor="member-name-input" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              نام عضو
            </label>
            <input
              id="member-name-input"
              type="text"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                setNameError('');
              }}
              placeholder="مثلاً سارا یا علی، رضا"
              className="accent-input mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="sm:col-span-5">
            <label htmlFor="member-card-input" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              شماره کارت (اختیاری)
            </label>
            <input
              id="member-card-input"
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={cardInput}
              onChange={(e) => setCardInput(formatCardNumber(e.target.value))}
              placeholder="6037-9918-••••-••••"
              className="accent-input mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-left text-sm tabular-nums text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="sm:col-span-2 flex items-end">
            <button
              type="submit"
              className="accent-bg inline-flex w-full min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold cursor-pointer"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>افزودن</span>
            </button>
          </div>
        </form>
        {nameError && (
          <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">
            {nameError}
          </p>
        )}

        {event.members.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-200 py-8 text-center dark:border-slate-700">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              نام خودتان و همسفران را وارد کنید تا محاسبه دنگ شروع شود.
            </p>
          </div>
        ) : (
          <ul className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
            {event.members.map((member) => {
              const isEditing = editingMemberId === member.id;
              const isTreasurer = event.treasurerId === member.id;

              return (
                <li key={member.id} className="py-3">
                  {isEditing ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        aria-label={`ویرایش نام ${member.name}`}
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="accent-input min-h-[40px] flex-1 min-w-[140px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                      />
                      <input
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        aria-label={`ویرایش شماره کارت ${member.name}`}
                        value={editCard}
                        onChange={(e) => setEditCard(formatCardNumber(e.target.value))}
                        placeholder="شماره کارت ۱۶ رقمی"
                        className="accent-input min-h-[40px] flex-1 min-w-[180px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-left text-sm tabular-nums dark:border-slate-600 dark:bg-slate-800 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => saveEdit(member.id)}
                        aria-label={`ذخیره تغییرات ${member.name}`}
                        className="accent-bg inline-flex min-h-[40px] items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>ذخیره</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingMemberId(null)}
                        aria-label="انصراف از ویرایش"
                        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="accent-soft flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold">
                          {member.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900 dark:text-white">
                              {member.name}
                            </span>
                            {isTreasurer && (
                              <span className="text-xs font-medium accent-text">
                                · صندوق‌دار
                              </span>
                            )}
                          </div>
                          {member.cardNumber ? (
                            <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                              <span dir="ltr" className="tabular-nums">
                                {member.cardNumber}
                              </span>
                              <button
                                type="button"
                                onClick={() => copyCard(member)}
                                aria-label={`کپی شماره کارت ${member.name}`}
                                className="inline-flex items-center gap-1 text-xs font-medium accent-text hover:underline cursor-pointer"
                              >
                                {copiedCardId === member.id ? (
                                  <>
                                    <Check className="h-3 w-3" aria-hidden="true" />
                                    <span>کپی شد</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" aria-hidden="true" />
                                    <span>کپی</span>
                                  </>
                                )}
                              </button>
                            </div>
                          ) : (
                            <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
                              شماره کارت ثبت نشده
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEditing(member)}
                          aria-label={`ویرایش ${member.name}`}
                          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteMember(member.id)}
                          aria-label={`حذف ${member.name}`}
                          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Shared Pool / Treasurer Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <Wallet className="h-5 w-5 accent-text" aria-hidden="true" />
              <span>صندوق مشترک (مادرخرج)</span>
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              اگر پول اولیه (تنخواه) پیش یک نفر جمع شده و خرج‌ها از آن پرداخت می‌شود، صندوق‌دار را انتخاب و واریزی‌ها را ثبت کنید.
            </p>
          </div>

          <div className="min-w-[200px]">
            <label htmlFor="treasurer-select" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              مسئول صندوق (مادرخرج)
            </label>
            <select
              id="treasurer-select"
              value={event.treasurerId ?? ''}
              onChange={(e) => onSetTreasurer(e.target.value || null)}
              disabled={event.members.length === 0}
              className="accent-input mt-1 w-full min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="">غیرفعال (بدون صندوق)</option>
              {event.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {event.treasurerId && (
          <div className="mt-5 space-y-5 border-t border-slate-100 pt-5 dark:border-slate-800">
            {/* Pool Summary Strip */}
            <div className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/70">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">کل واریزی</p>
                <p className="mt-0.5 text-sm sm:text-base font-bold text-slate-900 tabular-nums dark:text-white">
                  {formatMoney(poolTotalDeposits)}{' '}
                  <span className="text-xs font-normal text-slate-500">تومان</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">خرج از صندوق</p>
                <p className="mt-0.5 text-sm sm:text-base font-bold text-slate-900 tabular-nums dark:text-white">
                  {formatMoney(poolTotalSpent)}{' '}
                  <span className="text-xs font-normal text-slate-500">تومان</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">مانده صندوق</p>
                <p
                  className={`mt-0.5 text-sm sm:text-base font-bold tabular-nums ${
                    poolBalance >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {formatMoney(poolBalance)}{' '}
                  <span className="text-xs font-normal text-slate-500">تومان</span>
                </p>
              </div>
            </div>

            {/* Deposit Form */}
            <form onSubmit={handleAddDepositSubmit} className="grid gap-3 sm:grid-cols-12">
              <div className="sm:col-span-3">
                <label htmlFor="deposit-member" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  واریزکننده
                </label>
                <select
                  id="deposit-member"
                  value={effectiveDepositMemberId}
                  onChange={(e) => setDepositMemberId(e.target.value)}
                  className="accent-input mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {event.members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-5">
                <label htmlFor="deposit-amount" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  مبلغ واریز (تومان)
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    id="deposit-amount"
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    value={depositAmountStr}
                    onChange={(e) => {
                      const val = parseIntegerAmount(e.target.value);
                      setDepositAmountStr(val > 0 ? formatMoney(val) : normalizeDigits(e.target.value) ? '' : '');
                      setDepositError('');
                    }}
                    placeholder="1,000,000"
                    className="accent-input w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-left text-sm font-semibold tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <button
                    type="button"
                    dir="ltr"
                    onClick={handleQuickThousand}
                    aria-label="افزودن سه صفر به مبلغ واریز"
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-3 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    +۰۰۰
                  </button>
                </div>
                {depositAmount > 0 && (
                  <p className="mt-1 text-xs font-medium accent-text">
                    {numberToPersianWords(depositAmount)}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="deposit-note" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  توضیح (اختیاری)
                </label>
                <input
                  id="deposit-note"
                  type="text"
                  value={depositNote}
                  onChange={(e) => setDepositNote(e.target.value)}
                  placeholder="تنخواه"
                  className="accent-input mt-1 w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="sm:col-span-2 flex items-end">
                <button
                  type="submit"
                  className="accent-bg inline-flex w-full min-h-[44px] items-center justify-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>ثبت</span>
                </button>
              </div>
            </form>
            {depositError && (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {depositError}
              </p>
            )}

            {/* Deposit History */}
            {event.poolDeposits.length > 0 && (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {event.poolDeposits.map((dep) => {
                  const member = event.members.find((m) => m.id === dep.memberId);
                  return (
                    <li
                      key={dep.id}
                      className="flex items-center justify-between py-2.5 text-sm"
                    >
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {member?.name ?? 'عضو حذف‌شده'}
                        </span>
                        {dep.note && (
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {' '}
                            · {dep.note}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                          {formatMoney(dep.amount)}{' '}
                          <span className="text-xs font-normal text-slate-500">تومان</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteDeposit(dep.id)}
                          aria-label={`حذف واریزی ${member?.name ?? ''}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </section>

      {event.members.length >= 2 && event.expenses.length >= 1 && (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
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
    </div>
  );
}
