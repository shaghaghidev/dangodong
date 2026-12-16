import { ArrowLeft, BookOpen, Info, Plus, Users, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { QUICK_EVENT_TITLES } from '../data/presets';

interface StartViewProps {
  initialTitle?: string;
  onStartEvent: (title: string, memberNames: string[]) => void;
  onOpenGuide: () => void;
}

export function StartView({
  initialTitle = '',
  onStartEvent,
  onOpenGuide,
}: StartViewProps) {
  const [title, setTitle] = useState(initialTitle);
  const [titleError, setTitleError] = useState('');
  const [draftName, setDraftName] = useState('');
  const [members, setMembers] = useState<string[]>([]);
  const [helperNotice, setHelperNotice] = useState('');
  const [memberSubmitError, setMemberSubmitError] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const addMembersFromInput = () => {
    const parsed = draftName
      .split(/[،,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (parsed.length === 0) return;

    const existingSet = new Set(members.map((m) => m.toLocaleLowerCase('fa-IR')));
    const uniqueToAdd: string[] = [];

    for (const candidate of parsed) {
      const key = candidate.toLocaleLowerCase('fa-IR');
      if (!existingSet.has(key)) {
        existingSet.add(key);
        uniqueToAdd.push(candidate);
      }
    }

    if (uniqueToAdd.length > 0) {
      const nextCount = members.length + uniqueToAdd.length;
      setMembers((prev) => [...prev, ...uniqueToAdd]);
      setHelperNotice('');
      if (nextCount >= 2) {
        setMemberSubmitError(false);
      }
    } else {
      setHelperNotice('این نام قبلاً اضافه شده است.');
    }
    setDraftName('');
  };

  const handleRemoveMember = (indexToRemove: number) => {
    setMembers((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    setHelperNotice('');
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addMembersFromInput();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setTitleError('لطفاً ابتدا نام سفر یا دورهمی را وارد کنید.');
      titleInputRef.current?.focus();
      if (members.length < 2) {
        setMemberSubmitError(true);
      }
      return;
    }
    if (members.length < 2) {
      setMemberSubmitError(true);
      return;
    }
    onStartEvent(cleanTitle, members);
  };

  const canStart = Boolean(title.trim()) && members.length >= 2;

  return (
    <section className="mx-auto max-w-2xl">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-10 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="accent-soft inline-flex h-12 w-12 items-center justify-center rounded-2xl">
          <Users className="h-6 w-6" aria-hidden="true" />
        </div>

        <h1 className="mt-5 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          حساب‌وکتاب سفر و دورهمی، بی‌دردسر و دقیق
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          اسم سفر و اسم رفقا رو اضافه کن تا همین الان با دَنـگُ دُنگ حساب‌ها رو صاف کنیم؛ بدون ثبت‌نام و کاملاً روی مرورگر خودت.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-6">
          {/* Event Title Field */}
          <div>
            <label
              htmlFor="start-event-title"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              اسم سفر یا دورهمی
            </label>
            <input
              ref={titleInputRef}
              id="start-event-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (titleError) setTitleError('');
              }}
              placeholder="مثلاً نام سفر یا دورهمی را بنویسید"
              aria-invalid={Boolean(titleError)}
              className={`accent-input mt-1.5 w-full min-h-[48px] rounded-2xl border bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 dark:bg-slate-800 dark:text-white ${
                titleError
                  ? 'border-rose-400 dark:border-rose-500'
                  : 'border-slate-200 dark:border-slate-700'
              }`}
            />
            {titleError && (
              <p role="alert" className="mt-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                {titleError}
              </p>
            )}
            <div className="mt-2.5 flex flex-wrap gap-2">
              {QUICK_EVENT_TITLES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setTitle(preset);
                    setTitleError('');
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Tag/Chip Member Builder Card */}
          <div className="rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="start-members-input"
                className="text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                همسفرها و اعضای جمع
              </label>
              <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400">
                {members.length} نفر اضافه شده
              </span>
            </div>

            {/* Input + Square/Rounded Add Button */}
            <div className="mt-2.5 flex items-center gap-2">
              <input
                id="start-members-input"
                type="text"
                value={draftName}
                onChange={(e) => {
                  setDraftName(e.target.value);
                  if (helperNotice) setHelperNotice('');
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="نام را بنویسید"
                className="accent-input flex-1 min-h-[48px] rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <button
                type="button"
                onClick={addMembersFromInput}
                disabled={!draftName.trim()}
                aria-label="افزودن عضو"
                className="accent-bg inline-flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-xl shadow-xs transition-transform active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <Plus className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Subtle Info Helper */}
            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Info className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                <span>چند نام را با «،» جدا کنید.</span>
              </p>
              {helperNotice && (
                <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                  {helperNotice}
                </span>
              )}
            </div>

            {/* Members Display Box (Empty State vs Chips) */}
            <div
              data-testid="start-members-box"
              className="mt-4 min-h-[96px] rounded-xl border border-dashed border-slate-200 bg-white/80 p-3.5 dark:border-slate-700 dark:bg-slate-900/60"
            >
              {members.length === 0 ? (
                <div className="flex min-h-[68px] flex-col items-center justify-center gap-1.5 text-center text-slate-400 dark:text-slate-500">
                  <Users className="h-5 w-5" aria-hidden="true" />
                  <p className="text-xs font-medium">
                    نام خودتان و همراهانتان را بنویسید.
                  </p>
                </div>
              ) : (
                <ul className="flex flex-wrap gap-2" aria-label="فهرست اعضای اضافه‌شده">
                  {members.map((memberName, idx) => (
                    <li
                      key={`${memberName}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-1.5 text-xs sm:text-sm font-semibold text-slate-800 shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      <span>{memberName}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(idx)}
                        aria-label={`حذف ${memberName}`}
                        className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/60 dark:hover:text-rose-400 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Smart Validation + Action Buttons */}
          <div className="space-y-2.5 pt-1">
            {members.length < 2 && (
              <p
                role={memberSubmitError ? 'alert' : undefined}
                className={`text-center text-xs font-medium ${
                  memberSubmitError
                    ? 'text-rose-600 dark:text-rose-400 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                برای محاسبه دست‌کم دو نفر لازم است
              </p>
            )}

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="submit"
                className={`accent-bg inline-flex flex-1 min-h-[50px] items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold shadow-sm transition-all active:scale-[0.98] cursor-pointer ${
                  !canStart ? 'opacity-80' : ''
                }`}
              >
                <span>شروع محاسبه دنگ</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="h-4 w-4 accent-text" aria-hidden="true" />
                <span>چطوری کار می‌کنه؟</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
