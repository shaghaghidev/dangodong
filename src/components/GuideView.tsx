import {
  ArrowLeft,
  Calculator,
  CreditCard,
  ImageDown,
  Receipt,
  Scale,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';

interface GuideViewProps {
  onStartNow: () => void;
}

export function GuideView({ onStartNow }: GuideViewProps) {
  const steps = [
    {
      num: '۰۱',
      icon: Users,
      title: 'اسم رفقا رو اضافه کن',
      desc: 'اسم همسفرها رو یکی‌یکی یا با «،» کنار هم اضافه کن تا سریع ثبت بشن. اگه شماره کارتشونم بذاری، موقع تسویه فقط یه کلیک تا کپی فاصله داری!',
    },
    {
      num: '۰۲',
      icon: Receipt,
      title: 'هر کی هر چی خرج کرد بزن تو سیستم',
      desc: 'از اجاره ویلا و بنزین گرفته تا یه چای کنار جاده! با دکمه «+۰۰۰» سریع صفر بذار و زیرش معادل حروفی مبلغ رو ببین که یه وقت صفر اضافه نزنی.',
    },
    {
      num: '۰۳',
      icon: Scale,
      title: 'مساوی، ضریب‌دار یا مبلغ دقیق',
      desc: 'اگه زوجی هست که باید دو سهم بده ضریب ۲ بذار؛ اگه تو رستوران هر کی غذای جدا خورده «مبلغ دقیق» رو بزن و اگه یکی نبوده تیکش رو بردار.',
    },
    {
      num: '۰۴',
      icon: Calculator,
      title: 'دکمه تسویه رو بزن و تموم!',
      desc: 'الگوریتم هوشمند کمترین تعداد کارت‌به‌کارت رو پیدا می‌کنه. تیک «پرداخت شد» بزن و کل گزارش یا عکس فیش رو بفرست تو گروه!',
    },
  ];

  const tricks = [
    {
      icon: Wallet,
      title: 'صندوق مشترک / مادرخرج',
      desc: 'اول سفر همه یه پول می‌ریزن پیش یه نفر (مادرخرج)؟ صندوق رو فعال کن، واریزی‌ها رو بزن و از محل «صندوق مشترک» خرج کن؛ آخر سفر همه‌چیز خودکار صاف می‌شه!',
    },
    {
      icon: CreditCard,
      title: 'ذخیره شماره کارت طلبکارها',
      desc: 'توی صفحه اعضا شماره کارت ۱۶ رقمی هر نفر رو وارد کن تا توی کارت‌های تسویه دقیقاً کنار اسمش با دکمه «کپی کارت» نمایش داده بشه.',
    },
    {
      icon: ImageDown,
      title: 'ارسال عکس فیش و اشتراک‌گذاری حساب',
      desc: 'هم می‌تونی یه فیش تصویری شکیل PNG دانلود کنی و هم با دکمه «اشتراک‌گذاری حساب»، لینک مشاهده حساب رو بدون نیاز به سرور و ثبت‌نام بفرستی برای بقیه.',
    },
    {
      icon: Sparkles,
      title: 'تسویه با کمترین کارت‌به‌کارت',
      desc: 'به جای اینکه ده نفر هی به هم پول بریزن، دَنـگُ دُنگ بدهکارها و طلبکارهای هم‌اندازه رو پیدا می‌کنه و کل بدهی‌ها رو به حداقل تراکنش ممکن می‌رسونه.',
    },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Friendly Hero Banner */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-10 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-xs font-bold accent-text">
          راهنمای خودمونی دَنـگُ دُنگ <span dir="ltr">(Dangodong)</span>
        </p>
        <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold leading-snug text-slate-900 dark:text-white">
          دیگه آخر سفر سر اینکه کی چقدر داده و کی باید به کی بزنه، مغزتون سوت نمی‌کشه!
        </h1>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
          ماجرا خیلی ساده‌ست؛ ما همه حساب‌وکتاب‌های پیچیده و تنخواه و سهم زوج‌ها رو برات جمع‌وجور می‌کنیم تا ته سفر فقط با چند تا کارت‌به‌کارت سریع پرونده بسته بشه.
        </p>
      </section>

      {/* 4 Visual Step Cards */}
      <section aria-labelledby="guide-steps-heading">
        <h2 id="guide-steps-heading" className="text-lg font-bold text-slate-900 dark:text-white">
          همه چیز توی ۴ قدم ساده
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-transform duration-200 hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <div className="accent-soft flex h-11 w-11 items-center justify-center rounded-2xl">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="text-lg font-extrabold text-slate-300 tabular-nums dark:text-slate-700">
                    {step.num}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Cool Tricks Section */}
      <section
        aria-labelledby="guide-tricks-heading"
        className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 id="guide-tricks-heading" className="text-lg font-bold text-slate-900 dark:text-white">
          ترفندهای باحال دَنـگُ دُنگ
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          این قابلیت‌ها رو بلد باشی، می‌شی حسابدار حرفه‌ای هر جمعی:
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {tricks.map((trick) => {
            const Icon = trick.icon;
            return (
              <div key={trick.title} className="flex items-start gap-3.5">
                <div className="accent-soft mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {trick.title}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {trick.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Inviting Bottom CTA */}
      <div className="flex justify-center pb-2">
        <button
          type="button"
          onClick={onStartNow}
          className="accent-bg inline-flex min-h-[54px] items-center gap-2.5 rounded-2xl px-8 py-3.5 text-sm sm:text-base font-bold shadow-md transition-transform active:scale-[0.98] cursor-pointer"
        >
          <span>گرفتم! بریم اولین دنگ رو حساب کنیم</span>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
