import { BookOpen, Calculator, Receipt, Users } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EventBar } from './components/EventBar';
import { EventModal } from './components/EventModal';
import { ExpenseModal } from './components/ExpenseModal';
import { ExpensesTab } from './components/ExpensesTab';
import { GuideView } from './components/GuideView';
import { Header, type ActiveTab } from './components/Header';
import { MembersPoolTab } from './components/MembersPoolTab';
import { ReceiptModal } from './components/ReceiptModal';
import { ResetModal } from './components/ResetModal';
import { SettlementTab } from './components/SettlementTab';
import { StartView } from './components/StartView';
import { SummarySidebar } from './components/SummarySidebar';
import { UndoToast } from './components/UndoToast';
import { createEmptyEvent } from './data/presets';
import type {
  AccentPalette,
  DongEvent,
  Expense,
  PoolDeposit,
  ThemeMode,
} from './types/dong';
import { calculateSettlement } from './utils/dongEngine';
import { copyToClipboard } from './utils/clipboard';
import { decodeEventFromShareParam, encodeEventToShareParam } from './utils/shareCodec';

const STORAGE_EVENTS_KEY = 'dongplus_events_v2';
const STORAGE_ACTIVE_KEY = 'dongplus_active_event_v2';
const STORAGE_THEME_KEY = 'dongplus_theme_v1';
const STORAGE_ACCENT_KEY = 'dongplus_accent_v1';

interface UndoSnapshot {
  message: string;
  events: DongEvent[];
  activeEventId: string;
}

function makeUniqueTitle(
  desiredTitle: string,
  existingEvents: DongEvent[],
  excludeId?: string,
): string {
  const base = desiredTitle.trim();
  const existingTitles = new Set(
    existingEvents
      .filter((e) => e.id !== excludeId)
      .map((e) => e.title.trim()),
  );
  if (!existingTitles.has(base)) return base;

  let suffix = 2;
  while (existingTitles.has(`${base} (${suffix})`)) {
    suffix += 1;
  }
  return `${base} (${suffix})`;
}

function loadInitialState(): {
  events: DongEvent[];
  activeEventId: string;
  importedSharedTitle: string | null;
} {
  let events: DongEvent[] = [];
  let activeEventId = '';
  let importedSharedTitle: string | null = null;

  try {
    const rawEvents = localStorage.getItem(STORAGE_EVENTS_KEY);
    if (rawEvents) {
      const parsed = JSON.parse(rawEvents) as DongEvent[];
      if (Array.isArray(parsed)) {
        events = parsed;
      }
    }

    const savedActive = localStorage.getItem(STORAGE_ACTIVE_KEY);
    if (savedActive && events.some((e) => e.id === savedActive)) {
      activeEventId = savedActive;
    }
  } catch {
    // Ignore corrupt localStorage
  }

  const seenIds = new Set<string>();
  events = events.filter((e) => {
    if (!e || typeof e.id !== 'string' || typeof e.title !== 'string' || !e.title.trim()) {
      return false;
    }
    if (seenIds.has(e.id)) return false;
    seenIds.add(e.id);
    return true;
  });

  if (events.length > 0 && !activeEventId) {
    activeEventId = events[0].id;
  }

  // Check serverless share link (?data=...)
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const sharedParam = params.get('data');
    if (sharedParam) {
      const decoded = decodeEventFromShareParam(sharedParam);
      if (decoded) {
        decoded.title = makeUniqueTitle(decoded.title, events);
        events = [decoded, ...events];
        activeEventId = decoded.id;
        importedSharedTitle = decoded.title;
        params.delete('data');
        const nextUrl =
          window.location.pathname +
          (params.toString() ? `?${params.toString()}` : '') +
          window.location.hash;
        window.history.replaceState({}, '', nextUrl);
      }
    }
  }

  return { events, activeEventId, importedSharedTitle };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [events, setEvents] = useState<DongEvent[]>(initial.events);
  const [activeEventId, setActiveEventId] = useState<string>(initial.activeEventId);
  const [sharedNotice, setSharedNotice] = useState<string | null>(
    initial.importedSharedTitle,
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('members');

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // Ignore
    }
    return 'light';
  });

  const [accent, setAccent] = useState<AccentPalette>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ACCENT_KEY);
      if (
        saved === 'emerald' ||
        saved === 'ocean' ||
        saved === 'violet' ||
        saved === 'amber'
      ) {
        return saved;
      }
    } catch {
      // Ignore
    }
    return 'emerald';
  });

  // Modals
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [eventModalState, setEventModalState] = useState<{
    open: boolean;
    mode: 'create' | 'rename';
  }>({ open: false, mode: 'create' });
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  // Undo Toast
  const [undoSnapshot, setUndoSnapshot] = useState<UndoSnapshot | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  // Persist theme & accent on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-accent', accent);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
      localStorage.setItem(STORAGE_ACCENT_KEY, accent);
    } catch {
      // Ignore
    }
  }, [theme, accent]);

  // Persist events & activeEventId (remove keys cleanly when reset to empty)
  useEffect(() => {
    try {
      if (events.length === 0) {
        localStorage.removeItem(STORAGE_EVENTS_KEY);
        localStorage.removeItem(STORAGE_ACTIVE_KEY);
      } else {
        localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(events));
        localStorage.setItem(STORAGE_ACTIVE_KEY, activeEventId);
      }
    } catch {
      // Ignore quota errors
    }
  }, [events, activeEventId]);

  const activeEvent = useMemo(
    () => events.find((e) => e.id === activeEventId) ?? events[0] ?? null,
    [events, activeEventId],
  );

  const settlement = useMemo(
    () => (activeEvent ? calculateSettlement(activeEvent) : null),
    [activeEvent],
  );

  const pushUndo = useCallback(
    (message: string, prevEvents: DongEvent[], prevActiveId: string) => {
      if (undoTimerRef.current) {
        window.clearTimeout(undoTimerRef.current);
      }
      setUndoSnapshot({
        message,
        events: prevEvents,
        activeEventId: prevActiveId,
      });
      undoTimerRef.current = window.setTimeout(() => {
        setUndoSnapshot(null);
      }, 5000);
    },
    [],
  );

  const handleUndo = () => {
    if (!undoSnapshot) return;
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    setEvents(undoSnapshot.events);
    setActiveEventId(undoSnapshot.activeEventId);
    setUndoSnapshot(null);
  };

  const updateActiveEvent = (updater: (ev: DongEvent) => DongEvent) => {
    if (!activeEvent) return;
    setEvents((prev) =>
      prev.map((ev) => (ev.id === activeEvent.id ? updater(ev) : ev)),
    );
  };

  // Direct start from Clean Empty State
  const handleDirectStart = (title: string, memberNames: string[]) => {
    const now = Date.now();
    const uniqueTitle = makeUniqueTitle(title, events);
    const created = createEmptyEvent(uniqueTitle);
    created.members = memberNames.map((name, idx) => ({
      id: `m-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      name,
    }));
    setEvents((prev) => [created, ...prev]);
    setActiveEventId(created.id);
    setActiveTab('expenses');
  };

  // Event actions
  const handleCreateOrRenameEvent = (rawTitle: string) => {
    if (eventModalState.mode === 'create') {
      const uniqueTitle = makeUniqueTitle(rawTitle, events);
      const created = createEmptyEvent(uniqueTitle);
      setEvents((prev) => [created, ...prev]);
      setActiveEventId(created.id);
      setActiveTab('members');
    } else if (activeEvent) {
      const uniqueTitle = makeUniqueTitle(rawTitle, events, activeEvent.id);
      updateActiveEvent((ev) => ({ ...ev, title: uniqueTitle }));
    }
    setEventModalState({ open: false, mode: 'create' });
  };

  const handleDeleteCurrentEvent = () => {
    if (!activeEvent || events.length <= 1) return;
    const prevEvents = events;
    const prevActive = activeEvent.id;
    const remaining = events.filter((e) => e.id !== activeEvent.id);
    setEvents(remaining);
    setActiveEventId(remaining[0].id);
    pushUndo(`رویداد «${activeEvent.title}» حذف شد.`, prevEvents, prevActive);
  };

  const handleResetCurrentEventExpenses = () => {
    if (!activeEvent) return;
    const prevEvents = events;
    const prevActive = activeEvent.id;
    updateActiveEvent((ev) => ({
      ...ev,
      expenses: [],
      poolDeposits: [],
      settledKeys: [],
    }));
    setResetModalOpen(false);
    pushUndo(`هزینه‌ها و تسویه‌های «${activeEvent.title}» پاک شد.`, prevEvents, prevActive);
  };

  const handleFullReset = () => {
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    setUndoSnapshot(null);
    setResetModalOpen(false);
    setExpenseModalOpen(false);
    setEditingExpense(null);
    setEventModalState({ open: false, mode: 'create' });
    setReceiptModalOpen(false);
    setSharedNotice(null);
    try {
      localStorage.removeItem(STORAGE_EVENTS_KEY);
      localStorage.removeItem(STORAGE_ACTIVE_KEY);
    } catch {
      // Ignore storage errors
    }
    setEvents([]);
    setActiveEventId('');
    setActiveTab('members');
  };

  // Member & Pool actions
  const handleAddMembers = (entries: Array<{ name: string; cardNumber?: string }>) => {
    const now = Date.now();
    const newMembers = entries.map((entry, idx) => ({
      id: `m-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      name: entry.name,
      ...(entry.cardNumber ? { cardNumber: entry.cardNumber } : {}),
    }));
    updateActiveEvent((ev) => ({
      ...ev,
      members: [...ev.members, ...newMembers],
    }));
  };

  const handleUpdateMember = (memberId: string, name: string, cardNumber?: string) => {
    updateActiveEvent((ev) => ({
      ...ev,
      members: ev.members.map((m) =>
        m.id === memberId
          ? { ...m, name, ...(cardNumber ? { cardNumber } : { cardNumber: undefined }) }
          : m,
      ),
    }));
  };

  const handleDeleteMember = (memberId: string) => {
    if (!activeEvent) return;
    const target = activeEvent.members.find((m) => m.id === memberId);
    if (!target) return;
    const prevEvents = events;
    const prevActive = activeEvent.id;

    updateActiveEvent((ev) => ({
      ...ev,
      treasurerId: ev.treasurerId === memberId ? null : ev.treasurerId,
      members: ev.members.filter((m) => m.id !== memberId),
      poolDeposits: ev.poolDeposits.filter((d) => d.memberId !== memberId),
      expenses: ev.expenses.map((exp) => {
        const nextParticipants = { ...exp.participants };
        delete nextParticipants[memberId];
        return {
          ...exp,
          payerId:
            exp.payerId === memberId
              ? ev.members.find((m) => m.id !== memberId)?.id ?? ''
              : exp.payerId,
          participants: nextParticipants,
        };
      }),
    }));

    pushUndo(`عضو «${target.name}» حذف شد.`, prevEvents, prevActive);
  };

  const handleSetTreasurer = (memberId: string | null) => {
    updateActiveEvent((ev) => ({
      ...ev,
      treasurerId: memberId,
    }));
  };

  const handleAddDeposit = (deposit: Omit<PoolDeposit, 'id' | 'createdAt'>) => {
    const newDeposit: PoolDeposit = {
      ...deposit,
      id: `dep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: Date.now(),
    };
    updateActiveEvent((ev) => ({
      ...ev,
      poolDeposits: [newDeposit, ...ev.poolDeposits],
    }));
  };

  const handleDeleteDeposit = (depositId: string) => {
    if (!activeEvent) return;
    const prevEvents = events;
    const prevActive = activeEvent.id;
    updateActiveEvent((ev) => ({
      ...ev,
      poolDeposits: ev.poolDeposits.filter((d) => d.id !== depositId),
    }));
    pushUndo('واریزی صندوق حذف شد.', prevEvents, prevActive);
  };

  // Expense actions
  const handleSaveExpense = (
    data: Omit<Expense, 'id' | 'createdAt'>,
    existingId?: string,
  ) => {
    if (existingId) {
      updateActiveEvent((ev) => ({
        ...ev,
        expenses: ev.expenses.map((exp) =>
          exp.id === existingId ? { ...exp, ...data } : exp,
        ),
      }));
    } else {
      const created: Expense = {
        ...data,
        id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: Date.now(),
      };
      updateActiveEvent((ev) => ({
        ...ev,
        expenses: [created, ...ev.expenses],
      }));
    }
    setExpenseModalOpen(false);
    setEditingExpense(null);
  };

  const handleDeleteExpense = (expenseId: string) => {
    if (!activeEvent) return;
    const target = activeEvent.expenses.find((e) => e.id === expenseId);
    if (!target) return;
    const prevEvents = events;
    const prevActive = activeEvent.id;
    updateActiveEvent((ev) => ({
      ...ev,
      expenses: ev.expenses.filter((e) => e.id !== expenseId),
    }));
    pushUndo(`هزینه «${target.title}» حذف شد.`, prevEvents, prevActive);
  };

  // Settlement actions
  const handleToggleSettled = (transferKey: string) => {
    updateActiveEvent((ev) => {
      const exists = ev.settledKeys.includes(transferKey);
      return {
        ...ev,
        settledKeys: exists
          ? ev.settledKeys.filter((k) => k !== transferKey)
          : [...ev.settledKeys, transferKey],
      };
    });
  };

  const handleCopyShareLink = async (): Promise<boolean> => {
    if (!activeEvent) return false;
    const param = encodeEventToShareParam(activeEvent);
    const shareUrl = `${window.location.origin}${window.location.pathname}?data=${param}`;
    return copyToClipboard(shareUrl);
  };

  const showCleanStart = !activeEvent;
  const canAddExpense = Boolean(activeEvent && activeEvent.members.length >= 2);

  return (
    <div
      id="top"
      className="min-h-screen bg-[#f6f8fb] pb-20 md:pb-12 text-slate-900 dark:bg-slate-950 dark:text-slate-100"
    >
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onAddExpense={() => {
          setEditingExpense(null);
          setExpenseModalOpen(true);
        }}
        canAddExpense={canAddExpense}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        accent={accent}
        onChangeAccent={setAccent}
      />

      {sharedNotice && (
        <div className="mx-auto mt-4 max-w-6xl px-4 sm:px-6">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
            <span>
              رویداد «{sharedNotice}» از لینک مشاهده حساب بارگذاری و در مرورگر شما ذخیره شد.
            </span>
            <button
              type="button"
              onClick={() => setSharedNotice(null)}
              className="font-semibold underline cursor-pointer shrink-0"
            >
              بستن
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto mt-6 max-w-6xl px-4 sm:px-6 transition-opacity duration-200">
        {activeTab === 'guide' ? (
          <GuideView onStartNow={() => setActiveTab(canAddExpense ? 'expenses' : 'members')} />
        ) : showCleanStart ? (
          <StartView
            onStartEvent={handleDirectStart}
            onOpenGuide={() => setActiveTab('guide')}
          />
        ) : (
          activeEvent &&
          settlement && (
            <>
              <EventBar
                events={events}
                activeEvent={activeEvent}
                onSelectEvent={(id) => setActiveEventId(id)}
                onCreateEvent={() => setEventModalState({ open: true, mode: 'create' })}
                onRenameEvent={() => setEventModalState({ open: true, mode: 'rename' })}
                onDeleteEvent={handleDeleteCurrentEvent}
                onOpenResetModal={() => setResetModalOpen(true)}
              />

              <div className="grid gap-6 lg:grid-cols-12 items-start">
                {/* Summary Sidebar */}
                <div className="lg:col-span-4 lg:sticky lg:top-20">
                  <SummarySidebar
                    event={activeEvent}
                    settlement={settlement}
                    onNavigate={setActiveTab}
                    onCopyShareLink={handleCopyShareLink}
                  />
                </div>

                {/* Primary Workspace Column */}
                <div className="lg:col-span-8">
                  {activeTab === 'expenses' && (
                    <ExpensesTab
                      event={activeEvent}
                      onAddExpense={() => {
                        setEditingExpense(null);
                        setExpenseModalOpen(true);
                      }}
                      onEditExpense={(exp) => {
                        setEditingExpense(exp);
                        setExpenseModalOpen(true);
                      }}
                      onDeleteExpense={handleDeleteExpense}
                      onGoToMembers={() => setActiveTab('members')}
                      onGoToSettlement={() => setActiveTab('settlement')}
                    />
                  )}

                  {activeTab === 'members' && (
                    <MembersPoolTab
                      event={activeEvent}
                      poolTotalDeposits={settlement.poolTotalDeposits}
                      poolTotalSpent={settlement.poolTotalSpent}
                      poolBalance={settlement.poolBalance}
                      onAddMembers={handleAddMembers}
                      onUpdateMember={handleUpdateMember}
                      onDeleteMember={handleDeleteMember}
                      onSetTreasurer={handleSetTreasurer}
                      onAddDeposit={handleAddDeposit}
                      onDeleteDeposit={handleDeleteDeposit}
                      onGoToSettlement={() => setActiveTab('settlement')}
                    />
                  )}

                  {activeTab === 'settlement' && (
                    <SettlementTab
                      event={activeEvent}
                      settlement={settlement}
                      onToggleSettled={handleToggleSettled}
                      onOpenReceiptModal={() => setReceiptModalOpen(true)}
                      onCopyShareLink={handleCopyShareLink}
                    />
                  )}
                </div>
              </div>
            </>
          )
        )}
      </main>

      <footer className="mx-auto mt-10 max-w-6xl px-4 sm:px-6 pb-4">
        <div className="border-t border-slate-200/60 pt-5 text-center text-[11px] sm:text-xs text-slate-400 dark:border-slate-800/70 dark:text-slate-500">
          ساخته‌شده با{' '}
          <span aria-hidden="true" className="text-rose-500/90">
            ❤️
          </span>{' '}
          توسط{' '}
          <a
            href="https://shaghaghidev.ir"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-slate-500 underline decoration-slate-300/80 underline-offset-4 transition-colors hover:text-slate-800 dark:text-slate-400 dark:decoration-slate-700 dark:hover:text-slate-200"
          >
            ابوالفضل شقاقی
          </a>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (56px height <= 15% mobile cap) */}
      <nav
        aria-label="ناوبری پایین موبایل"
        className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-200/80 bg-white/95 backdrop-blur-md md:hidden dark:border-slate-800 dark:bg-slate-900/95"
      >
        <div className="grid h-14 grid-cols-4 items-center">
          <button
            type="button"
            onClick={() => setActiveTab('members')}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
              activeTab === 'members'
                ? 'accent-text font-bold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Users className="h-5 w-5" aria-hidden="true" />
            <span>اعضا</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('expenses')}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
              activeTab === 'expenses'
                ? 'accent-text font-bold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Receipt className="h-5 w-5" aria-hidden="true" />
            <span>هزینه‌ها</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settlement')}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
              activeTab === 'settlement'
                ? 'accent-text font-bold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Calculator className="h-5 w-5" aria-hidden="true" />
            <span>تسویه</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('guide')}
            className={`flex h-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
              activeTab === 'guide'
                ? 'accent-text font-bold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <BookOpen className="h-5 w-5" aria-hidden="true" />
            <span>راهنما</span>
          </button>
        </div>
      </nav>

      {/* Modals & Undo Toast */}
      {activeEvent && (
        <>
          <ExpenseModal
            isOpen={expenseModalOpen}
            members={activeEvent.members}
            treasurerId={activeEvent.treasurerId}
            initialExpense={editingExpense}
            onClose={() => {
              setExpenseModalOpen(false);
              setEditingExpense(null);
            }}
            onSave={handleSaveExpense}
          />

          <EventModal
            isOpen={eventModalState.open}
            mode={eventModalState.mode}
            initialTitle={activeEvent.title}
            onClose={() => setEventModalState({ open: false, mode: 'create' })}
            onSubmit={handleCreateOrRenameEvent}
          />

          {settlement && (
            <ReceiptModal
              isOpen={receiptModalOpen}
              event={activeEvent}
              settlement={settlement}
              accent={accent}
              onClose={() => setReceiptModalOpen(false)}
            />
          )}

          <ResetModal
            isOpen={resetModalOpen}
            eventTitle={activeEvent.title}
            onClose={() => setResetModalOpen(false)}
            onResetCurrentExpenses={handleResetCurrentEventExpenses}
            onFullReset={handleFullReset}
          />
        </>
      )}

      <UndoToast
        message={undoSnapshot?.message ?? null}
        onUndo={handleUndo}
        onDismiss={() => setUndoSnapshot(null)}
      />
    </div>
  );
}
