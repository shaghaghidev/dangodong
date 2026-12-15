<div align="center">

# دَنـگُ دُنگ | Dangodong

**Smart, Serverless Persian RTL Group Expense Splitter & Minimum-Transfer Settlement Engine**

*محاسبه‌گر هوشمند، دقیق و بدون نیاز به سرور برای تقسیم هزینه‌ها و تسویه حساب سفر و دورهمی‌ها*

<br />

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_App-10B981?style=for-the-badge)](https://shaghaghidev.ir/showcase/dangodong)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Persian RTL](https://img.shields.io/badge/Persian_RTL-Supported-059669?style=for-the-badge)](#-key-features)
[![Serverless](https://img.shields.io/badge/Serverless-LocalStorage-0284C7?style=for-the-badge)](#-algorithm--architecture)
[![License: MIT](https://img.shields.io/badge/License-MIT-7C3AED?style=for-the-badge)](#-author--license)
[![Status](https://img.shields.io/badge/Status-Production_Ready-EA580C?style=for-the-badge)](#-getting-started--deployment)

<br />

[Live Demo](https://shaghaghidev.ir/showcase/dangodong) · [Features](#-key-features) · [How It Works](#-algorithm--architecture) · [Installation](#-getting-started--deployment)

</div>

---

<details>
<summary><strong>معرفی به زبان فارسی (توضیحات برای کاربران ایرانی)</strong></summary>

<div dir="rtl">

**دَنـگُ دُنگ (Dangodong)** یک وب‌اپلیکیشن مدرن، سبک و کاملاً راست‌به‌چپ (RTL) برای مدیریت هزینه‌های گروهی در سفرها، دورهمی‌ها و خانه‌های مشترک است که بدون نیاز به ثبت‌نام یا سرور، تمام محاسبات را روی مرورگر کاربر انجام می‌دهد.

- **شروع سریع و بدون پیچیدگی:** ورود مستقیم بدون داده‌های نمونه؛ تعریف سفر و افزودن اعضا با سیستم تگ‌ساز تعاملی.
- **تسویه با کمترین تراکنش:** استفاده از الگوریتم سه‌مرحله‌ای برای به حداقل رساندن تعداد کارت‌به‌کارت‌ها.
- **پشتیبانی از صندوق مشترک (مادرخرج):** محاسبه دقیق واریزی‌ها، خرج‌های مستقیم از صندوق و مانده نزد مسئول صندوق.
- **طراحی‌شده برای خطای صفر:** نمایش حروفی زنده مبالغ به فارسی، دکمه `+۰۰۰`، امکان بازگردانی (`Undo`) و شماره‌کارت ۱۶ رقمی با کپی تک‌کلیک.
- **اشتراک‌گذاری حرفه‌ای:** خروجی فیش تصویری با کیفیت ۳ برابر (`PNG`)، گزارش متنی آماده تلگرام/واتساپ و لینک اشتراک‌گذاری بدون سرور در آدرس مرورگر.

</div>

</details>

---

## Screenshots & Showcase

<div align="center">

<table width="100%">
  <thead>
    <tr>
      <th width="50%" align="center">Desktop — Light Mode</th>
      <th width="50%" align="center">Desktop — Dark Mode</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td width="50%" align="center">
        <img src="./screenshots/desktop-light.svg" alt="Dangodong Desktop Light Mode" width="100%" />
      </td>
      <td width="50%" align="center">
        <img src="./screenshots/desktop-dark.svg" alt="Dangodong Desktop Dark Mode" width="100%" />
      </td>
    </tr>
  </tbody>
</table>

<table width="100%">
  <thead>
    <tr>
      <th width="50%" align="center">Mobile Responsive View</th>
      <th width="50%" align="center">3x High-DPI Receipt PNG Export</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td width="50%" align="center">
        <img src="./screenshots/mobile-view.svg" alt="Dangodong Mobile Responsive View" width="100%" />
      </td>
      <td width="50%" align="center">
        <img src="./screenshots/receipt-export.svg" alt="Dangodong High-DPI Receipt Export" width="100%" />
      </td>
    </tr>
  </tbody>
</table>

</div>

---

## Key Features

### 1. Minimum-Transfer Debt Simplification
- **Exact Sub-Unit Arithmetic:** Computes all shares in `1/100` Toman integer units (`SCALE = 100`) paired with **Largest Remainder apportionment**, eliminating floating-point rounding drift (`sum(shares) === amount` strictly).
- **3-Stage Settlement Solver:** Combines exact 1-to-1 pair matching, exact zero-sum subset extraction, and Min-Cash-Flow greedy matching to minimize bank transfers.
- **Settlement Progress Tracking:** Interactive `"پرداخت شد"` checkboxes with live completion progress bar and instant transition CTA (`مشاهده نتایج و تسویه حساب`) once expenses are recorded.

### 2. Error-Proof Persian UX
- **Interactive Member Tag Builder:** Add friends one by one (`+` or `Enter`) or in batch using comma separators (`،` / `,`), guarded by smart minimum-2 validation.
- **Live Persian Word Readout:** Displays real-time Persian words under numeric inputs (e.g., `ششصد هزار تومان`) alongside a quick `+۰۰۰` multiplier button to prevent accidental extra zeros.
- **Digit Normalization & 5s Undo:** Seamlessly normalizes Persian (`۰–۹`), Arabic (`٠–٩`), and Latin (`0–9`) digits, and provides a 5-second non-blocking `Undo` toast on deletions.
- **Friendly Interactive Guide:** Built-in `"چطوری کار می‌کنه؟"` view walking users through core workflows and power tips.

### 3. Real-World Group Scenarios
- **Shared Pool / Treasurer (`صندوق مشترک / مادرخرج`):** Designate a treasurer, record upfront pool deposits, log expenses paid directly from `"POOL"`, and automatically factor remaining held cash (`heldPoolCash`) into final settlements.
- **Flexible Split Modes:** Switch effortlessly between **Equal** (`تقسیم مساوی`), **Weighted Shares** (`سهم‌بندی / ضریبی` for couples/families), and **Exact Amounts** (`مبلغ دقیق`) with real-time sum validation.
- **16-Digit Card Numbers:** Store optional bank card numbers per member (`XXXX-XXXX-XXXX-XXXX`) with 1-click copy directly inside settlement cards.

### 4. Modern Serverless Sharing
- **3x High-DPI Receipt PNG Export:** Client-side HTML5 Canvas 2D renderer generates sharp `2460px`-wide fintech receipt cards featuring event metadata, Jalali date, 3-column summary metrics, formatted 4-digit card numbers, and Unicode LRI/PDI (`\u2066...\u2069`) RTL bidi protection.
- **Messaging-Ready Text Summary:** Copies a structured Persian settlement breakdown with creditor card numbers and clipboard confirmation (`Copy` / `ClipboardCheck`).
- **Stateless URL Sharing (`?data=`):** Encodes an entire event into a compact UTF-8 Base64Url tuple payload in the query string—no database or backend required.

### 5. Personalization & Multi-Event Workspace
- **Theme & Palette Studio:** Instant Light/Dark mode toggle and 4 curated accent themes (**Emerald**, **Ocean**, **Violet**, **Amber**) tucked inside a single-row header popover.
- **Multi-Event Persistence:** Create, switch, rename, and delete independent events with collision-safe titles persisted automatically to `localStorage`.

---

## Algorithm & Architecture

### Debt Simplification & Shared Pool Model

To guarantee exact zero-sum balances and the fewest possible bank transfers, `src/utils/dongEngine.ts` isolates all financial calculations into integer sub-units (`1 Toman = 100 units`):

1. **Pool Accounting (`heldPoolCash`):** Each member's net position is evaluated as:
   `net = directPaid + poolDeposited - totalShare - heldPoolCash`
   where `heldPoolCash = poolTotalDeposits - poolTotalSpent` for the designated treasurer (and `0` for everyone else). Any surplus cash remaining in the shared pool stays zero-sum balanced.
2. **3-Stage Settlement Solver (`simplifyDebtsUnits`):**
   - **Stage 1 — Exact 1-to-1 Pairs:** Immediately settles any debtor and creditor with identical opposite balances (`size = 2` zero-sum subsets).
   - **Stage 2 — Exact Zero-Sum Subsets:** For remaining groups (`<= 14` active nodes), recursively searches for the smallest independent zero-sum subgroups (`size = 3..floor(n/2)`) so isolated circles settle internally without fragmenting transfers.
   - **Stage 3 — Min-Cash-Flow Greedy:** Matches the largest remaining creditor against the largest remaining debtor until all balances reach `0`.

```mermaid
flowchart LR
  A["Expenses & Pool Deposits"] --> B["Sub-Unit Apportionment (1/100 Toman)"]
  B --> C["Net Balance per Member"]
  C --> D["Stage 1: Exact 1-to-1 Match"]
  D --> E["Stage 2: Zero-Sum Subsets (n <= 14)"]
  E --> F["Stage 3: Min-Cash-Flow Greedy"]
  F --> G["Minimal Transfers"]
  G --> H["3x Canvas PNG Receipt"]
  G --> I["Base64Url ?data= Link"]
  G --> J["localStorage Persistence"]
```

### Project Structure

```text
├── index.html                  # RTL Persian entry, Vazirmatn font & relative assets
├── public/
│   └── favicon.svg             # Vector brand favicon
├── src/
│   ├── App.tsx                 # Workspace state, multi-event storage & global layout
│   ├── index.css               # Tailwind CSS v4 config, dark variant & 4 accent themes
│   ├── types/dong.ts           # Core domain interfaces
│   ├── data/presets.ts         # Quick event titles & expense category definitions
│   ├── components/             # Modular UI views, tabs, modals & toast components
│   └── utils/
│       ├── dongEngine.ts       # Exact apportionment, pool accounting & 3-stage solver
│       ├── persian.ts          # Digit normalization, card masking & Persian word converter
│       ├── receiptCanvas.ts    # Dependency-free 3x DPI HTML5 Canvas PNG receipt renderer
│       ├── shareCodec.ts       # Compact tuple JSON + UTF-8 Base64Url URL codec
│       └── textReport.ts       # Formatted Persian summary generator
└── vite.config.ts              # Vite build config with base: './' for static hosting
```

---

## Tech Stack

Built cleanly with minimal runtime dependencies directly from `package.json`:

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **UI Framework** | React `19.0.1` & React DOM | Component architecture & client state |
| **Language** | TypeScript `7.0.2` | Strict static typing across domain logic & UI |
| **Styling** | Tailwind CSS `4.3.3` (`@tailwindcss/vite`) | RTL-ready utility styling & Light/Dark custom tokens |
| **Icons** | `lucide-react` `0.546.0` | Consistent vector iconography |
| **Build Tool** | Vite `8.3.0` (`@vitejs/plugin-react`) | Fast bundling with relative `./` asset resolution |
| **Graphics & Sharing** | HTML5 Canvas 2D, `TextEncoder`, `localStorage` | 3x PNG receipt export, URL state compression & offline persistence |
| **Typography** | `Vazirmatn` (Google Fonts) | Crisp Persian numerals and RTL legibility |

---

## Getting Started & Deployment

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/shaghaghidev/dangodong.git
cd dangodong

# 2. Install dependencies
npm install

# 3. Start the development server (http://localhost:3000)
npm run dev
```

### Type-Checking & Production Build

```bash
# Run TypeScript type check
npm run lint

# Build production static bundle into dist/
npm run build

# Preview production build locally
npm run preview
```

### Static Hosting & GitHub Pages

`vite.config.ts` is configured with `base: './'`, making all generated asset paths relative. After running `npm run build`, the `dist/` directory is completely self-contained (`index.html`, `favicon.svg`, and `assets/`):

- **Shared Hosting (cPanel / DirectAdmin):** Upload the contents of `dist/` to `public_html/` or any subdirectory (e.g., `domain.com/dong/`)—no `.htaccess` or server rewrite rules required.
- **GitHub Pages:** Publish the `dist/` folder to your `gh-pages` branch or deploy directly via GitHub Actions using `actions/upload-pages-artifact` pointing to `./dist`.

---

## Author & License

Designed & developed by **Abolfazl Shaghaghi (ابوالفضل شقاقی)**

- **Website / Portfolio:** [shaghaghidev.ir](https://shaghaghidev.ir)
- **GitHub:** [@shaghaghidev](https://github.com/shaghaghidev)

Distributed under the **MIT License**.

If you find **Dangodong** useful for your trips or codebase, consider giving this repository a **Star** on GitHub!
