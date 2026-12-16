import { Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { DongEvent } from '../types/dong';

interface EventBarProps {
  events: DongEvent[];
  activeEvent: DongEvent;
  onSelectEvent: (id: string) => void;
  onCreateEvent: () => void;
  onRenameEvent: () => void;
  onDeleteEvent: () => void;
  onOpenResetModal: () => void;
}

export function EventBar({
  events,
  activeEvent,
  onSelectEvent,
  onCreateEvent,
  onRenameEvent,
  onDeleteEvent,
  onOpenResetModal,
}: EventBarProps) {
  return (
    <div className="mb-5 flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-1 min-w-0 items-center gap-2">
        <label htmlFor="event-switcher" className="sr-only">
          انتخاب سفر یا رویداد
        </label>
        <select
          id="event-switcher"
          value={activeEvent.id}
          onChange={(e) => onSelectEvent(e.target.value)}
          className="accent-input min-h-[38px] min-w-0 flex-1 sm:flex-none sm:min-w-[210px] max-w-[280px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs sm:text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        >
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.title} ({ev.members.length} نفر)
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onCreateEvent}
          className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>رویداد جدید</span>
        </button>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onOpenResetModal}
          aria-label="شروع دوباره یا ریست"
          title="شروع دوباره / ریست"
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-amber-800 dark:hover:bg-amber-950/40 dark:hover:text-amber-300 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>ریست</span>
        </button>

        <button
          type="button"
          onClick={onRenameEvent}
          aria-label="ویرایش نام رویداد فعلی"
          title="ویرایش نام رویداد"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>

        {events.length > 1 && (
          <button
            type="button"
            onClick={onDeleteEvent}
            aria-label="حذف رویداد فعلی"
            title="حذف رویداد"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
