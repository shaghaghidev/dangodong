import type { DongEvent, SettlementResult } from '../types/dong';
import { formatMoney } from './persian';

export function buildTextReport(event: DongEvent, settlement: SettlementResult): string {
  const lines: string[] = [];
  lines.push(`گزارش دنگ «${event.title}» — دَنـگُ دُنگ (Dangodong)`);
  lines.push(`جمع کل هزینه‌ها: ${formatMoney(settlement.totalExpenses)} تومان`);
  lines.push(`تعداد اعضا: ${event.members.length} نفر · تعداد هزینه‌ها: ${event.expenses.length}`);

  if (event.treasurerId) {
    const treasurer = event.members.find((m) => m.id === event.treasurerId);
    lines.push(
      `صندوق مشترک (مادرخرج: ${treasurer?.name ?? 'نامشخص'}): واریزی ${formatMoney(
        settlement.poolTotalDeposits,
      )} · خرج صندوق ${formatMoney(settlement.poolTotalSpent)} · مانده ${formatMoney(
        settlement.poolBalance,
      )} تومان`,
    );
  }

  lines.push('');
  lines.push('--- تراز حساب اعضا ---');
  for (const b of settlement.balances) {
    const status =
      b.net > 0
        ? `طلبکار (${formatMoney(b.net)} تومان)`
        : b.net < 0
          ? `بدهکار (${formatMoney(Math.abs(b.net))} تومان)`
          : 'تسویه';
    lines.push(
      `• ${b.name}: پرداختی ${formatMoney(b.totalPaid)} | سهم ${formatMoney(b.totalShare)} | ${status}`,
    );
  }

  lines.push('');
  lines.push('--- فهرست واریزهای تسویه ---');
  if (settlement.transfers.length === 0) {
    lines.push('همه حساب‌ها تسویه هستند.');
  } else {
    const settledSet = new Set(event.settledKeys);
    settlement.transfers.forEach((t, index) => {
      const done = settledSet.has(t.key) ? ' [پرداخت شد]' : '';
      lines.push(
        `${index + 1}. ${t.fromName} ← ${t.toName}: ${formatMoney(t.amount)} تومان${done}`,
      );
      if (t.toCardNumber) {
        lines.push(`   شماره کارت ${t.toName}: ${t.toCardNumber}`);
      }
    });
  }

  lines.push('');
  lines.push('محاسبه‌شده با دَنـگُ دُنگ (Dangodong) | shaghaghidev.ir');

  return lines.join('\n');
}
