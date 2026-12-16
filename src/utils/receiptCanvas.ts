import type { AccentPalette, DongEvent, SettlementResult } from '../types/dong';
import { formatMoney } from './persian';

interface PaletteTheme {
  primary: string;
  soft: string;
  border: string;
  badgeText: string;
}

const ACCENT_THEMES: Record<AccentPalette, PaletteTheme> = {
  emerald: {
    primary: '#059669',
    soft: '#ecfdf5',
    border: '#a7f3d0',
    badgeText: '#047857',
  },
  ocean: {
    primary: '#0284c7',
    soft: '#f0f9ff',
    border: '#bae6fd',
    badgeText: '#0369a1',
  },
  violet: {
    primary: '#7c3aed',
    soft: '#f5f3ff',
    border: '#ddd6fe',
    badgeText: '#6d28d9',
  },
  amber: {
    primary: '#ea580c',
    soft: '#fff7ed',
    border: '#fed7aa',
    badgeText: '#c2410c',
  },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawBrandEmblem(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  accentHex: string,
) {
  ctx.save();
  ctx.fillStyle = accentHex;
  drawRoundedRect(ctx, x, y, size, size, 13);
  ctx.fill();

  // Clean geometric split/coins glyph inside emblem
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const cx = x + size / 2;
  const cy = y + size / 2;

  ctx.beginPath();
  ctx.arc(cx - 5, cy - 3, 6.5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx + 6, cy + 4, 6.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function loadBrandLogo(src: string): Promise<HTMLImageElement | null> {
  if (typeof Image === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function renderReceiptPngDataUrl(
  event: DongEvent,
  settlement: SettlementResult,
  accent: AccentPalette,
): Promise<string> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }
  const logoImg = await loadBrandLogo('./logo.png');

  const theme = ACCENT_THEMES[accent] || ACCENT_THEMES.emerald;
  const width = 820;
  const outerMargin = 28;
  const cardX = outerMargin;
  const cardY = outerMargin;
  const cardWidth = width - outerMargin * 2;
  const innerPad = 36;
  const contentRight = cardX + cardWidth - innerPad;
  const contentLeft = cardX + innerPad;
  const contentWidth = cardWidth - innerPad * 2;

  const hasPool = Boolean(event.treasurerId);
  const transferRowHeights =
    settlement.transfers.length === 0
      ? [64]
      : settlement.transfers.map((t) => (t.toCardNumber ? 92 : 66));
  const transfersTotalHeight = transferRowHeights.reduce((sum, h) => sum + h + 12, 0);

  const balanceRowH = 44;
  const balancesTotalHeight = settlement.balances.length * balanceRowH;

  // Compute exact height dynamically so padding is symmetrical and never clipped
  const headerBlockH = 128;
  const heroSummaryH = 104;
  const poolBlockH = hasPool ? 86 : 0;
  const transfersSectionH = 44 + transfersTotalHeight + 14;
  const dividerGapH = 34;
  const balancesSectionH = 42 + balancesTotalHeight + 18;
  const footerH = 74;

  const cardHeight =
    headerBlockH +
    heroSummaryH +
    24 +
    poolBlockH +
    transfersSectionH +
    dividerGapH +
    balancesSectionH +
    footerH;
  const totalHeight = outerMargin * 2 + cardHeight;

  // High-resolution scale (3x) for crisp social/messaging sharing
  const dpr = 3;
  const canvas = document.createElement('canvas');
  canvas.width = width * dpr;
  canvas.height = totalHeight * dpr;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  ctx.scale(dpr, dpr);
  ctx.direction = 'rtl';

  // Soft outer backdrop
  ctx.fillStyle = '#eef2f7';
  ctx.fillRect(0, 0, width, totalHeight);

  // Main Fintech Card with soft drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, 24);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, 24);
  ctx.stroke();

  // Top Accent Bar clipped inside card corners
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, 24);
  ctx.clip();
  ctx.fillStyle = theme.primary;
  ctx.fillRect(cardX, cardY, cardWidth, 10);
  ctx.restore();

  // 1. Header Section: Brand + Event Title + Jalali Date
  const headerTop = cardY + 34;
  if (logoImg) {
    ctx.drawImage(logoImg, contentRight - 46, headerTop, 46, 46);
  } else {
    drawBrandEmblem(ctx, contentRight - 46, headerTop, 46, theme.primary);
  }

  ctx.fillStyle = '#0f172a';
  ctx.font = '800 22px Vazirmatn, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('دَنـگُ دُنگ', contentRight - 60, headerTop + 22);

  ctx.fillStyle = theme.badgeText;
  ctx.font = '600 12px Vazirmatn, sans-serif';
  ctx.fillText('\u2066Dangodong\u2069  ·  فیش تسویه حساب', contentRight - 60, headerTop + 42);

  const todayStr = new Date().toLocaleDateString('fa-IR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  ctx.fillStyle = '#64748b';
  ctx.font = '500 13px Vazirmatn, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(todayStr, contentLeft, headerTop + 22);

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 21px Vazirmatn, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(event.title, contentRight, headerTop + 82);

  // 2. Hero Summary Card (Total Expenses, Members Count, Transfers Count)
  let y = cardY + headerBlockH + 8;
  ctx.fillStyle = theme.soft;
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1.25;
  drawRoundedRect(ctx, contentLeft, y, contentWidth, heroSummaryH, 18);
  ctx.fill();
  ctx.stroke();

  const colW = contentWidth / 3;

  // Vertical hairline dividers inside Hero Summary
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(contentLeft + colW, y + 20);
  ctx.lineTo(contentLeft + colW, y + heroSummaryH - 20);
  ctx.moveTo(contentLeft + colW * 2, y + 20);
  ctx.lineTo(contentLeft + colW * 2, y + heroSummaryH - 20);
  ctx.stroke();

  // Column 1 (Rightmost): Total Expenses
  const col1Center = contentRight - colW / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#475569';
  ctx.font = '600 13px Vazirmatn, sans-serif';
  ctx.fillText('مجموع کل هزینه‌ها', col1Center, y + 36);
  ctx.fillStyle = theme.badgeText;
  ctx.font = '800 20px Vazirmatn, sans-serif';
  ctx.fillText(`\u2066${formatMoney(settlement.totalExpenses)}\u2069 تومان`, col1Center, y + 72);

  // Column 2 (Center): Member Count
  const col2Center = contentRight - colW * 1.5;
  ctx.fillStyle = '#475569';
  ctx.font = '600 13px Vazirmatn, sans-serif';
  ctx.fillText('تعداد اعضا', col2Center, y + 36);
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 20px Vazirmatn, sans-serif';
  ctx.fillText(`${event.members.length} نفر`, col2Center, y + 72);

  // Column 3 (Leftmost): Transfer Count
  const col3Center = contentLeft + colW / 2;
  ctx.fillStyle = '#475569';
  ctx.font = '600 13px Vazirmatn, sans-serif';
  ctx.fillText('تعداد انتقال‌ها', col3Center, y + 36);
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 20px Vazirmatn, sans-serif';
  ctx.fillText(`${settlement.transfers.length} انتقال`, col3Center, y + 72);

  y += heroSummaryH + 24;

  // Optional Shared Pool Strip
  if (hasPool) {
    const treasurer = event.members.find((m) => m.id === event.treasurerId);
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, contentLeft, y, contentWidth, 66, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 14px Vazirmatn, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(
      `صندوق مشترک (مادرخرج: ${treasurer?.name ?? '—'})`,
      contentRight - 18,
      y + 27,
    );

    ctx.fillStyle = '#475569';
    ctx.font = '500 13px Vazirmatn, sans-serif';
    ctx.fillText(
      `واریزی: \u2066${formatMoney(settlement.poolTotalDeposits)}\u2069  ·  خرج صندوق: \u2066${formatMoney(
        settlement.poolTotalSpent,
      )}\u2069  ·  مانده: \u2066${formatMoney(settlement.poolBalance)}\u2069 تومان`,
      contentRight - 18,
      y + 50,
    );
    y += 86;
  }

  // 3. Transfers Section
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 17px Vazirmatn, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('لیست تسویه‌حساب‌ها (کارت‌به‌کارت)', contentRight, y + 20);
  y += 40;

  const settledSet = new Set(event.settledKeys);
  if (settlement.transfers.length === 0) {
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, contentLeft, y, contentWidth, 60, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.font = '500 14px Vazirmatn, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('همه حساب‌ها تسویه هستند و انتقالی لازم نیست.', width / 2, y + 36);
    y += 72;
  } else {
    settlement.transfers.forEach((t, idx) => {
      const rowH = transferRowHeights[idx];
      const isDone = settledSet.has(t.key);

      ctx.fillStyle = isDone ? '#f0fdf4' : '#f8fafc';
      ctx.strokeStyle = isDone ? '#bbf7d0' : '#e2e8f0';
      ctx.lineWidth = 1.25;
      drawRoundedRect(ctx, contentLeft, y, contentWidth, rowH, 16);
      ctx.fill();
      ctx.stroke();

      // Transfer Direction (Debtor -> Creditor)
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 16px Vazirmatn, sans-serif';
      ctx.textAlign = 'right';
      const statusSuffix = isDone ? '   ✓ پرداخت شد' : '';
      ctx.fillText(`${t.fromName}  ←  ${t.toName}${statusSuffix}`, contentRight - 20, y + 33);

      // Transfer Exact Amount on the Left
      ctx.fillStyle = isDone ? '#059669' : theme.primary;
      ctx.font = '800 18px Vazirmatn, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`\u2066${formatMoney(t.amount)}\u2069 تومان`, contentLeft + 20, y + 34);

      // Creditor 16-digit card number cleanly grouped in 4s
      if (t.toCardNumber) {
        const groupedCard = t.toCardNumber.replace(/-/g, '  ');
        ctx.fillStyle = '#f1f5f9';
        drawRoundedRect(ctx, contentLeft + 20, y + 48, contentWidth - 40, 30, 8);
        ctx.fill();

        ctx.fillStyle = '#475569';
        ctx.font = '500 13px Vazirmatn, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(`شماره کارت ${t.toName}:`, contentRight - 32, y + 68);

        ctx.fillStyle = '#0f172a';
        ctx.font = '700 14px Vazirmatn, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`\u2066${groupedCard}\u2069`, contentLeft + 32, y + 68);
      }

      y += rowH + 12;
    });
  }

  y += 14;
  // Section Divider
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(contentLeft, y);
  ctx.lineTo(contentRight, y);
  ctx.stroke();
  y += 28;

  // Per-Member Summary Table
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 16px Vazirmatn, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('خلاصه تراز هر نفر', contentRight, y + 12);
  y += 30;

  for (const b of settlement.balances) {
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 14px Vazirmatn, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(b.name, contentRight, y + 26);

    ctx.fillStyle = '#64748b';
    ctx.font = '400 12px Vazirmatn, sans-serif';
    ctx.fillText(
      `پرداخت: \u2066${formatMoney(b.totalPaid)}\u2069  ·  سهم: \u2066${formatMoney(b.totalShare)}\u2069`,
      contentRight - 130,
      y + 26,
    );

    ctx.textAlign = 'left';
    ctx.font = '700 14px Vazirmatn, sans-serif';
    if (b.net > 0) {
      ctx.fillStyle = '#059669';
      ctx.fillText(`\u2066+${formatMoney(b.net)}\u2069 طلبکار`, contentLeft, y + 26);
    } else if (b.net < 0) {
      ctx.fillStyle = '#dc2626';
      ctx.fillText(`\u2066-${formatMoney(Math.abs(b.net))}\u2069 بدهکار`, contentLeft, y + 26);
    } else {
      ctx.fillStyle = '#64748b';
      ctx.fillText('تسویه', contentLeft, y + 26);
    }

    y += balanceRowH;
  }

  // 4. Receipt Footer Signature
  const footerDividerY = cardY + cardHeight - 58;
  ctx.strokeStyle = '#e2e8f0';
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(contentLeft, footerDividerY);
  ctx.lineTo(contentRight, footerDividerY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#64748b';
  ctx.font = '600 13px Vazirmatn, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    'محاسبه‌شده با دَنـگُ دُنگ  |  \u2066shaghaghidev.ir\u2069',
    width / 2,
    cardY + cardHeight - 24,
  );

  return canvas.toDataURL('image/png');
}
