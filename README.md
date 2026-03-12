# SQLPilot — React Frontend

A production-ready React dashboard for the AI SQL Query Generator backend.

## Tech Stack
- **React 18** with functional components & hooks
- **Tailwind CSS** — dark theme utility styling
- **Framer Motion** — smooth page/component animations
- **React Router v6** — client-side routing with guards
- **Recharts** — activity & analytics charts
- **React Syntax Highlighter** — SQL code display
- **React Hot Toast** — notification system
- **Axios** — API integration with JWT interceptors
- **Open Sans** font (Google Fonts)

## Pages

### User
| Route | Page |
|---|---|
| `/login` | Sign in form |
| `/register` | Account creation with password strength |
| `/dashboard` | Activity chart, stats, recent queries, projects |
| `/projects` | Project CRUD with search |
| `/schemas` | JSON schema editor + visual table preview |
| `/query` | AI prompt → SQL generator + query executor |
| `/history` | Paginated query history with expandable SQL |
| `/settings` | Profile, password, notifications |

### Admin
| Route | Page |
|---|---|
| `/admin` | Platform stats, charts, system health |
| `/admin/users` | Full user management table |

## Setup

```bash
# Install
npm install

# Start dev server (backend must be running on :8081)
npm start

# Build for production
npm run build
```

## Design System

**Colors:**
- Background: `#080B12` (void), `#0D1117` (abyss), `#111827` (surface)
- Cards: `#161D2E` with `#1E2A3A` borders
- Accent: `#06B6D4` (cyan/teal) + `#6366F1` (indigo)
- Status: emerald (success), amber (warning), rose (error)

**Animations:**
- Staggered list reveals on mount
- Card hover lift (`y: -3, scale: 1.02`)  
- Sidebar collapse spring animation
- Modal scale-in with backdrop blur
- SQL result table row-by-row reveal

## Folder Structure

```
src/
├── App.jsx               # Routes + providers
├── context/
│   └── AuthContext.jsx   # JWT auth state
├── utils/
│   └── api.js            # Axios instance + all API calls
├── components/
│   ├── layout/
│   │   ├── Layout.jsx    # Page wrapper
│   │   ├── Sidebar.jsx   # Collapsible nav
│   │   └── Header.jsx    # Top bar + search
│   └── ui/
│       └── index.jsx     # Button, Card, Badge, Modal, etc.
└── pages/
    ├── auth/             # Login, Register
    ├── user/             # Dashboard, Projects, Schemas, Query, History, Settings
    └── admin/            # AdminDashboard, AdminUsers
```