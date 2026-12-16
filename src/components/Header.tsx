import { Moon, Palette, Plus, Sun } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { AccentPalette, ThemeMode } from '../types/dong';

export type ActiveTab = 'expenses' | 'members' | 'settlement' | 'guide';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onAddExpense: () => void;
  canAddExpense: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  accent: AccentPalette;
  onChangeAccent: (accent: AccentPalette) => void;
}

const ACCENT_OPTIONS: Array<{ id: AccentPalette; label: string; colorClass: string }> = [
  { id: 'emerald', label: 'سبز زمردی', colorClass: 'bg-emerald-600' },
  { id: 'ocean', label: 'آبی اقیانوسی', colorClass: 'bg-sky-600' },
  { id: 'violet', label: 'بنفش مدرن', colorClass: 'bg-violet-600' },
  { id: 'amber', label: 'نارنجی گرم', colorClass: 'bg-orange-600' },
];

export function Header({
  activeTab,
  onTabChange,
  onAddExpense,
  canAddExpense,
  theme,
  onToggleTheme,
  accent,
  onChangeAccent,
}: HeaderProps) {
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!themeMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [themeMenuOpen]);

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: 'members', label: 'اعضا و صندوق' },
    { id: 'expenses', label: 'هزینه‌ها' },
    { id: 'settlement', label: 'تسویه حساب' },
    { id: 'guide', label: 'چطوری کار می‌کنه؟' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6">
        {/* Zone 1: Brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onTabChange(canAddExpense ? 'expenses' : 'members');
          }}
          className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white"
        >
          <img
            src="./logo.png"
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 rounded-lg object-contain shrink-0"
          />
          <span>دَنـگُ دُنگ</span>
        </a>

        {/* Zone 2: Single-line navigation links */}
        <nav aria-label="بخش‌های برنامه" className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'accent-text font-semibold'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="accent-bg absolute inset-x-0 -bottom-[13px] h-0.5 rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Compact Theme Popover + Single Primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setThemeMenuOpen((prev) => !prev)}
              aria-label="تنظیمات ظاهر و تم"
              aria-expanded={themeMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-slate-50 text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Palette className="h-4 w-4 accent-text" aria-hidden="true" />
            </button>

            {themeMenuOpen && (
              <div
                role="dialog"
                aria-label="انتخاب تم و رنگ"
                className="absolute left-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900 z-50"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    حالت نمایش
                  </span>
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    {theme === 'dark' ? (
                      <>
                        <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                        <span>حالت روشن</span>
                      </>
                    ) : (
                      <>
                        <Moon className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
                        <span>حالت تاریک</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    رنگ اصلی برنامه
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {ACCENT_OPTIONS.map((opt) => {
                      const selected = accent === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChangeAccent(opt.id)}
                          aria-pressed={selected}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                            selected
                              ? 'accent-border accent-soft font-bold'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                          }`}
                        >
                          <span className={`h-3.5 w-3.5 rounded-full shrink-0 ${opt.colorClass}`} />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {canAddExpense && (
            <button
              type="button"
              onClick={onAddExpense}
              className="accent-bg inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 shadow-sm transition-transform active:scale-[0.98] cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>ثبت هزینه</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
