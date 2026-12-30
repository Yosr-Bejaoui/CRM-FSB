# FSB Portail — Frontend

React + Vite + Tailwind CSS frontend for the **Faculté des Sciences de Bizerte (FSB)** academic portal.

## Stack

- **React 19** + **React Router**
- **Vite** build system
- **Tailwind CSS v4** with custom Swiss Academic theme tokens (`src/index.css`)
- **Recharts** for executive & departmental analytics
- **Lucide React** icons
- **Typography:** `Manrope`, `Public Sans`, `IBM Plex Mono`, `IBM Plex Sans Arabic`

## Development

From the repository root:

```bash
npm install
npm run dev       # Unified server + frontend on http://localhost:3000
npm run build     # Production build → frontend/dist
npm run lint      # ESLint check
```

To run only the Vite dev server inside `frontend/`:

```bash
cd frontend
npm run dev
```

## Directory Layout

```text
src/
├── api/          # Fetch wrapper & API base URL config
├── auth/         # Session/token helpers
├── components/   # Layout, Sidebar, RoleSwitcher, CommandPalette, modals & ui/
├── config/       # Role definitions & permission matrix
├── context/      # AuthContext provider
├── contexts/     # ThemeContext (fsb-theme-v3), LanguageContext (FR/AR RTL), UIContext, NotificationsContext
├── data/         # Official FSB links, forms, announcements & mock fallback data
├── hooks/        # useAuth and utility hooks
├── pages/        # LandingPage, Login, 7 role dashboards & domain modules
└── utils/        # CSV and PDF generators
```

## Key Conventions

- **Dual Theme:** Light mode is default (`#f6f7f8` canvas, `#ffffff` panels, `#e2e6eb` hairlines). Dark mode uses calm monochrome charcoal (`#0c0e11` / `#13161b` / `#232830`) toggled via `ThemeContext` and pre-initialized in `index.html` to avoid flash on load.
- **Bilingual / RTL:** Use `useLanguage()` (`lang`, `t`, `pick`) for French/Arabic copy and logical Tailwind classes (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`).
- **Single Accent:** Reserve `#1d4ed8` (light) / `#3b82f6` (dark) for primary actions, active links, and lead chart series. Use semantic emerald/rose sparingly for pass/alert states.

See the [root README](../README.md) for full architecture, microservices ports, and demo accounts.
