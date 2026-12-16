# Topex School CRM

Premium React + Vite + Tailwind CSS v4 dashboard for Topex School management.

## Stack

- React 19 + JavaScript (JSX)
- Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- React Router DOM 7
- Lucide React
- Recharts

## Design

Neutral white/gray/black base: white surfaces, gray borders/text, and black as the primary action color. Dashboard statistics and brand marks use restrained blue/teal/amber accents; the rest of the UI stays neutral. The theme lives in `src/index.css`; base styles and scrollbar/focus behavior are in `src/styles/global.css`.

## Run

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

Production build:

```bash
npm run build
npm run preview
```

Lint:

```bash
npm run lint
```

## Routes

| Path | Page |
| --- | --- |
| `/` | Redirects to `/dashboard` |
| `/dashboard` | Dashboard |
| `/education` | O'quv bo'limi |
| `/leads` | Leads |
| `/students` | Students |
| `/directions` | Directions |
| `/groups` | Groups |
| `/teachers` | Teachers |
| `/finance` | Finance |
| `/settings` | Settings |
| `/settings/education` | O‘quv sozlamalari (Texnik) |
| `/settings/forms` | Formalar va chat (Texnik) |
| `/settings/integrations` | Integratsiya va botlar (Texnik) |
| `/market` | Market (Texnik) |
| `/reports` | Reports |
| `/attendance` | Staff attendance |
| `/archive` | Archive |
| `/login` | Auth layout |
| `*` | 404 |

The application is data-driven from `src/data/mockData.js` with optional API services in `src/services/`. No database is required for the demo.

> Stage note: Dashboard is implemented. Education page acts as a hub for Talabalar, Yo‘nalishlar, Guruhlar and O‘qituvchilar. The Texnik section contains Arxiv, O‘quv sozlamalari, Formalar va chat, Integratsiya va botlar and Market; those pages are currently placeholders. Other sidebar pages remain placeholders too.
