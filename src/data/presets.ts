import type { DongEvent, ExpenseCategory } from '../types/dong';

export const QUICK_EVENT_TITLES = [
  'سفر شمال',
  'دورهمی آخر هفته',
  'رستوران و کافه',
  'کوه‌نوردی و کمپ',
  'خانه مشترک',
];

export const EXPENSE_CATEGORIES: Array<{
  id: ExpenseCategory;
  label: string;
}> = [
  { id: 'food', label: 'غذا و کافه' },
  { id: 'stay', label: 'اقامت و ویلا' },
  { id: 'transport', label: 'رفت‌وآمد' },
  { id: 'shopping', label: 'خرید' },
  { id: 'fun', label: 'تفریح' },
  { id: 'other', label: 'متفرقه' },
];

export function createEmptyEvent(title: string): DongEvent {
  return {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: title.trim(),
    createdAt: Date.now(),
    treasurerId: null,
    members: [],
    poolDeposits: [],
    expenses: [],
    settledKeys: [],
  };
}
