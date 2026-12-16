import { Check, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { QUICK_EVENT_TITLES } from '../data/presets';

interface EventModalProps {
  isOpen: boolean;
  mode: 'create' | 'rename';
  initialTitle: string;
  onClose: () => void;
  onSubmit: (title: string) => void;
}

export function EventModal({
  isOpen,
  mode,
  initialTitle,
  onClose,
  onSubmit,
}: EventModalProps) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setTitle(mode === 'rename' ? initialTitle : '');
    setError('');
  }, [isOpen, mode, initialTitle]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('لطفاً ابتدا نام سفر یا دورهمی را وارد کنید.');
      return;
    }
    onSubmit(trimmed);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h2 id="event-modal-title" className="text-base font-bold text-slate-900 dark:text-white">
            {mode === 'create' ? 'ایجاد رویداد جدید' : 'تغییر نام رویداد'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="event-title-input" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              نام سفر یا دورهمی
            </label>
            <input
              id="event-title-input"
              type="text"
              autoFocus
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="مثلاً نام سفر یا دورهمی را بنویسید"
              className="accent-input mt-1.5 w-full min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            {error && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                {error}
              </p>
            )}
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">پیشنهادهای سریع:</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {QUICK_EVENT_TITLES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setTitle(preset);
                    setError('');
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="accent-bg inline-flex w-full min-h-[46px] items-center justify-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold cursor-pointer"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>{mode === 'create' ? 'ساخت رویداد' : 'ذخیره نام'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
