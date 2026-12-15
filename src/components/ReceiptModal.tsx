import { Download, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AccentPalette, DongEvent, SettlementResult } from '../types/dong';
import { renderReceiptPngDataUrl } from '../utils/receiptCanvas';

interface ReceiptModalProps {
  isOpen: boolean;
  event: DongEvent;
  settlement: SettlementResult;
  accent: AccentPalette;
  onClose: () => void;
}

export function ReceiptModal({
  isOpen,
  event,
  settlement,
  accent,
  onClose,
}: ReceiptModalProps) {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setLoading(true);
    renderReceiptPngDataUrl(event, settlement, accent)
      .then((url) => {
        if (active) {
          setDataUrl(url);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isOpen, event, settlement, accent]);

  if (!isOpen) return null;

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `dangodong-${event.title.replace(/\s+/g, '-')}.png`;
    link.click();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h2 id="receipt-modal-title" className="text-base font-bold text-slate-900 dark:text-white">
            پیش‌نمایش فیش تسویه
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پیش‌نمایش فیش"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-slate-100 p-4 dark:bg-slate-950">
          {loading || !dataUrl ? (
            <div className="py-16 text-center text-sm text-slate-500">
              در حال آماده‌سازی تصویر فیش...
            </div>
          ) : (
            <img
              src={dataUrl}
              alt={`فیش تسویه ${event.title}`}
              className="mx-auto w-full rounded-xl shadow-md"
            />
          )}
        </div>

        <div className="border-t border-slate-100 px-5 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={handleDownload}
            disabled={!dataUrl}
            className="accent-bg inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold disabled:opacity-50 cursor-pointer"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>دانلود تصویر فیش (PNG)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
