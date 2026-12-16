import { AlertTriangle, Eraser, RotateCcw, X } from 'lucide-react';

interface ResetModalProps {
  isOpen: boolean;
  eventTitle: string;
  onClose: () => void;
  onResetCurrentExpenses: () => void;
  onFullReset: () => void;
}

export function ResetModal({
  isOpen,
  eventTitle,
  onClose,
  onResetCurrentExpenses,
  onFullReset,
}: ResetModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400">
              <RotateCcw className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="reset-modal-title"
                className="text-base font-bold text-slate-900 dark:text-white"
              >
                شروع دوباره / ریست
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                نحوه پاک‌سازی اطلاعات را انتخاب کنید
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن مودال ریست"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          <button
            type="button"
            onClick={onResetCurrentExpenses}
            className="flex w-full items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-right transition-colors hover:border-amber-300 hover:bg-amber-50/60 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-amber-800 dark:hover:bg-amber-950/25 cursor-pointer"
          >
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-amber-600 shadow-2xs dark:bg-slate-800 dark:text-amber-400">
              <Eraser className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                پاک کردن هزینه‌ها و تسویه‌های همین رویداد
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                نام «{eventTitle}» و فهرست اعضا حفظ می‌شوند؛ فقط هزینه‌ها، واریزی‌های صندوق و تیک‌های «پرداخت شد» صفر می‌شوند.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onFullReset}
            className="flex w-full items-start gap-3 rounded-2xl border border-rose-200/80 bg-rose-50/50 p-4 text-right transition-colors hover:border-rose-300 hover:bg-rose-50 dark:border-rose-900/50 dark:bg-rose-950/20 dark:hover:border-rose-800 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-rose-600 shadow-2xs dark:bg-slate-900 dark:text-rose-400">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold text-rose-700 dark:text-rose-300">
                ریست کامل و شروع از صفر
              </p>
              <p className="mt-1 text-xs leading-relaxed text-rose-700/80 dark:text-rose-300/80">
                تمام رویدادها، اعضا و داده‌های ذخیره‌شده پاک می‌شوند و به صفحه شروع برمی‌گردید (تنظیمات تم و رنگ حفظ می‌شود).
              </p>
            </div>
          </button>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[42px] w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            انصراف
          </button>
        </div>
      </div>
    </div>
  );
}
