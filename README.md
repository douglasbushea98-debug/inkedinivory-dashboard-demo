# InkedInIvory — Shop Analytics Dashboard

A polished portfolio-demo analytics dashboard for **InkedInIvory**, a fictional Etsy shop selling editable Canva wedding invitation and stationery templates.

Built as a showcase piece for a freelancer who builds dashboards for small businesses.

## Features

- KPI cards (revenue, orders, visits, conversion rate, favorites, AOV) with 7/30/90-day range filter
- Revenue & visits over time (gold revenue bars + sage visits line)
- Traffic sources breakdown (donut chart)
- Top listings table with tags (bestseller, trending, etc.)
- Recent orders feed with fictional names
- Customer reviews panel with star ratings
- Goals tracker with progress bars
- Fully responsive — desktop, tablet, and mobile layouts
- Elegant wedding-stationery color palette (ivory, blush, sage, gold)

**All data is entirely fictional.** A "Demo data" badge is displayed in the header.

## Tech Stack

- [Vite](https://vitejs.dev/) + [React](https://react.dev/)
- [Recharts](https://recharts.org/) for charts
- [Lucide React](https://lucide.dev/) for icons
- CSS with custom properties (no UI framework)

## Getting Started

```bash
npm install
npm run dev
```

Then open the URL shown in the terminal (usually `http://localhost:5173`).

## Production Build

```bash
npm run build
npm run preview
```

The built files are output to `dist/`.
