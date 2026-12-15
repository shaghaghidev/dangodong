import type {
  DongEvent,
  Expense,
  MemberBalance,
  SettlementResult,
  SettlementTransfer,
} from '../types/dong';

const SCALE = 100; // 0.01 Toman precision to eliminate rounding drift while preserving exact amounts

function toUnits(amount: number): number {
  return Math.round(amount * SCALE);
}

function fromUnits(units: number): number {
  return Math.round(units) / SCALE;
}

/**
 * Computes exact per-member shares for an expense in integer sub-units (1/100 Toman)
 * using Largest Remainder apportionment so sum(shares) === expense.amount * 100 strictly.
 */
function computeExpenseSharesUnits(
  expense: Expense,
  validMemberIds: Set<string>,
): Record<string, number> {
  const totalUnits = toUnits(expense.amount);
  const shares: Record<string, number> = {};
  if (totalUnits <= 0) return shares;

  const entries = Object.entries(expense.participants).filter(
    ([memberId, weight]) => validMemberIds.has(memberId) && weight > 0,
  );
  if (entries.length === 0) return shares;

  if (expense.splitMode === 'exact') {
    for (const [memberId, exactAmount] of entries) {
      shares[memberId] = toUnits(exactAmount);
    }
    return shares;
  }

  const totalWeight = entries.reduce((sum, [, weight]) => sum + weight, 0);
  if (totalWeight <= 0) return shares;

  const allocations = entries.map(([memberId, weight], index) => {
    const raw = (totalUnits * weight) / totalWeight;
    const floored = Math.floor(raw);
    return {
      memberId,
      index,
      floored,
      remainder: raw - floored,
    };
  });

  let allocatedSum = allocations.reduce((sum, item) => sum + item.floored, 0);
  let diff = totalUnits - allocatedSum;

  const byRemainder = [...allocations].sort((a, b) => {
    if (Math.abs(b.remainder - a.remainder) > 1e-9) {
      return b.remainder - a.remainder;
    }
    return a.index - b.index;
  });

  for (let i = 0; i < diff; i++) {
    byRemainder[i % byRemainder.length].floored += 1;
  }

  for (const item of allocations) {
    shares[item.memberId] = item.floored;
  }
  return shares;
}

export function computeExpenseShares(
  expense: Expense,
  memberIds: string[],
): Record<string, number> {
  const units = computeExpenseSharesUnits(expense, new Set(memberIds));
  const out: Record<string, number> = {};
  for (const [id, u] of Object.entries(units)) {
    out[id] = fromUnits(u);
  }
  return out;
}

/**
 * Simplifies debts to achieve the minimum number of bank transfers (Debt Simplification).
 * Stage 1: Pair exact 1-to-1 equal debtor/creditor balances.
 * Stage 2: For small/medium remaining groups (<= 14), extract smallest zero-sum subsets
 *          (e.g. 3-member groups whose balances cancel out independently).
 * Stage 3: Min-Cash-Flow Greedy matching (largest debtor -> largest creditor) for the rest.
 */
function simplifyDebtsUnits(
  balances: Array<{
    memberId: string;
    name: string;
    cardNumber?: string;
    netUnits: number;
  }>,
): SettlementTransfer[] {
  type Node = {
    memberId: string;
    name: string;
    cardNumber?: string;
    netUnits: number;
  };

  const nonZero: Node[] = balances
    .filter((b) => b.netUnits !== 0)
    .map((b) => ({ ...b }));

  const transfers: SettlementTransfer[] = [];

  const runGreedyOnSubset = (subset: Node[]) => {
    const creditors = subset
      .filter((b) => b.netUnits > 0)
      .map((b) => ({ ...b, rem: b.netUnits }))
      .sort((a, b) => b.rem - a.rem);

    const debtors = subset
      .filter((b) => b.netUnits < 0)
      .map((b) => ({ ...b, rem: -b.netUnits }))
      .sort((a, b) => b.rem - a.rem);

    let cIdx = 0;
    let dIdx = 0;

    while (cIdx < creditors.length && dIdx < debtors.length) {
      const creditor = creditors[cIdx];
      const debtor = debtors[dIdx];

      if (creditor.rem <= 0) {
        cIdx++;
        continue;
      }
      if (debtor.rem <= 0) {
        dIdx++;
        continue;
      }

      const transferUnits = Math.min(creditor.rem, debtor.rem);
      if (transferUnits > 0) {
        transfers.push({
          key: `${debtor.memberId}->${creditor.memberId}`,
          fromId: debtor.memberId,
          fromName: debtor.name,
          toId: creditor.memberId,
          toName: creditor.name,
          toCardNumber: creditor.cardNumber,
          amount: fromUnits(transferUnits),
        });
        creditor.rem -= transferUnits;
        debtor.rem -= transferUnits;
      }

      if (creditor.rem === 0) cIdx++;
      if (debtor.rem === 0) dIdx++;
    }
  };

  // Stage 1: Exact 1-to-1 matches (zero-sum subsets of size 2)
  const used = new Set<number>();
  for (let i = 0; i < nonZero.length; i++) {
    if (used.has(i) || nonZero[i].netUnits >= 0) continue;
    for (let j = 0; j < nonZero.length; j++) {
      if (used.has(j) || nonZero[j].netUnits <= 0) continue;
      if (-nonZero[i].netUnits === nonZero[j].netUnits) {
        used.add(i);
        used.add(j);
        transfers.push({
          key: `${nonZero[i].memberId}->${nonZero[j].memberId}`,
          fromId: nonZero[i].memberId,
          fromName: nonZero[i].name,
          toId: nonZero[j].memberId,
          toName: nonZero[j].name,
          toCardNumber: nonZero[j].cardNumber,
          amount: fromUnits(nonZero[j].netUnits),
        });
        break;
      }
    }
  }

  let remaining = nonZero.filter((_, idx) => !used.has(idx));

  // Stage 2: Extract smallest exact zero-sum subsets (size 3..remaining.length-1) when tractable
  if (remaining.length >= 4 && remaining.length <= 14) {
    let foundSubset = true;
    while (foundSubset && remaining.length >= 4) {
      foundSubset = false;
      const n = remaining.length;
      const maxSize = Math.floor(n / 2);

      for (let targetSize = 3; targetSize <= maxSize && !foundSubset; targetSize++) {
        const chosenIndices: number[] = [];
        const search = (start: number, currentSum: number): boolean => {
          if (chosenIndices.length === targetSize) {
            return currentSum === 0;
          }
          const needed = targetSize - chosenIndices.length;
          for (let idx = start; idx <= n - needed; idx++) {
            chosenIndices.push(idx);
            if (search(idx + 1, currentSum + remaining[idx].netUnits)) {
              return true;
            }
            chosenIndices.pop();
          }
          return false;
        };

        if (search(0, 0)) {
          const chosenSet = new Set(chosenIndices);
          const subset = remaining.filter((_, idx) => chosenSet.has(idx));
          remaining = remaining.filter((_, idx) => !chosenSet.has(idx));
          runGreedyOnSubset(subset);
          foundSubset = true;
        }
      }
    }
  }

  // Stage 3: Min-Cash-Flow Greedy on whatever remains
  if (remaining.length > 0) {
    runGreedyOnSubset(remaining);
  }

  return transfers;
}

export function calculateSettlement(event: DongEvent): SettlementResult {
  const validMemberIds = new Set(event.members.map((m) => m.id));
  const treasurerId =
    event.treasurerId && validMemberIds.has(event.treasurerId)
      ? event.treasurerId
      : null;

  const directPaidUnits: Record<string, number> = {};
  const poolDepositUnits: Record<string, number> = {};
  const totalShareUnits: Record<string, number> = {};

  for (const m of event.members) {
    directPaidUnits[m.id] = 0;
    poolDepositUnits[m.id] = 0;
    totalShareUnits[m.id] = 0;
  }

  let poolDepositsSumUnits = 0;
  for (const dep of event.poolDeposits) {
    if (!validMemberIds.has(dep.memberId) || dep.amount <= 0) continue;
    const u = toUnits(dep.amount);
    poolDepositUnits[dep.memberId] += u;
    poolDepositsSumUnits += u;
  }

  let totalExpensesUnits = 0;
  let poolSpentUnits = 0;

  for (const exp of event.expenses) {
    if (exp.amount <= 0) continue;
    const expUnits = toUnits(exp.amount);
    const shares = computeExpenseSharesUnits(exp, validMemberIds);
    const participantIds = Object.keys(shares);
    if (participantIds.length === 0) continue;

    totalExpensesUnits += expUnits;

    for (const [mId, shareU] of Object.entries(shares)) {
      totalShareUnits[mId] += shareU;
    }

    if (exp.payerId === 'POOL' && treasurerId) {
      poolSpentUnits += expUnits;
    } else if (validMemberIds.has(exp.payerId)) {
      directPaidUnits[exp.payerId] += expUnits;
    } else if (treasurerId) {
      poolSpentUnits += expUnits;
    }
  }

  const poolBalanceUnits = treasurerId ? poolDepositsSumUnits - poolSpentUnits : 0;

  const balancesWithUnits = event.members.map((m) => {
    const directU = directPaidUnits[m.id];
    const depositU = poolDepositUnits[m.id];
    const shareU = totalShareUnits[m.id];
    const heldPoolCashU = m.id === treasurerId ? poolBalanceUnits : 0;
    const netUnits = directU + depositU - shareU - heldPoolCashU;

    return {
      memberId: m.id,
      name: m.name,
      cardNumber: m.cardNumber,
      directPaid: fromUnits(directU),
      poolDeposited: fromUnits(depositU),
      totalPaid: fromUnits(directU + depositU),
      totalShare: fromUnits(shareU),
      heldPoolCash: fromUnits(heldPoolCashU),
      net: fromUnits(netUnits),
      netUnits,
    };
  });

  const transfers = simplifyDebtsUnits(balancesWithUnits);

  const balances: MemberBalance[] = balancesWithUnits
    .map(({ netUnits: _ignored, ...rest }) => rest)
    .sort((a, b) => b.net - a.net);

  return {
    totalExpenses: fromUnits(totalExpensesUnits),
    poolTotalDeposits: fromUnits(poolDepositsSumUnits),
    poolTotalSpent: fromUnits(poolSpentUnits),
    poolBalance: fromUnits(poolBalanceUnits),
    balances,
    transfers,
  };
}

export function validateExactExpense(
  totalAmount: number,
  participants: Record<string, number>,
  memberIds: string[],
): { isValid: boolean; enteredSum: number; remaining: number } {
  const validSet = new Set(memberIds);
  const enteredUnits = Object.entries(participants)
    .filter(([id, val]) => validSet.has(id) && val > 0)
    .reduce((sum, [, val]) => sum + toUnits(val), 0);
  const totalUnits = toUnits(totalAmount);
  const remainingUnits = totalUnits - enteredUnits;
  return {
    isValid: totalUnits > 0 && remainingUnits === 0,
    enteredSum: fromUnits(enteredUnits),
    remaining: fromUnits(remainingUnits),
  };
}
