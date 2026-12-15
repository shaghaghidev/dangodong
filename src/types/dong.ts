export type ExpenseCategory =
  | 'food'
  | 'stay'
  | 'transport'
  | 'shopping'
  | 'fun'
  | 'other';

export type SplitMode = 'equal' | 'shares' | 'exact';

export type AccentPalette = 'emerald' | 'ocean' | 'violet' | 'amber';
export type ThemeMode = 'light' | 'dark';

export interface Member {
  id: string;
  name: string;
  cardNumber?: string;
}

export interface PoolDeposit {
  id: string;
  memberId: string;
  amount: number;
  note?: string;
  createdAt: number;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  /** Member ID or 'POOL' when paid from the shared pool */
  payerId: string;
  splitMode: SplitMode;
  /** Map of memberId -> value (1 for equal, weight for shares, exact toman for exact) */
  participants: Record<string, number>;
  createdAt: number;
}

export interface DongEvent {
  id: string;
  title: string;
  createdAt: number;
  treasurerId: string | null;
  members: Member[];
  poolDeposits: PoolDeposit[];
  expenses: Expense[];
  settledKeys: string[];
}

export interface MemberBalance {
  memberId: string;
  name: string;
  cardNumber?: string;
  directPaid: number;
  poolDeposited: number;
  totalPaid: number;
  totalShare: number;
  heldPoolCash: number;
  /** Positive = creditor (receives), Negative = debtor (owes) */
  net: number;
}

export interface SettlementTransfer {
  key: string;
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  toCardNumber?: string;
  amount: number;
}

export interface SettlementResult {
  totalExpenses: number;
  poolTotalDeposits: number;
  poolTotalSpent: number;
  poolBalance: number;
  balances: MemberBalance[];
  transfers: SettlementTransfer[];
}
