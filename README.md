# Finance Tracker

A modern, mobile-friendly personal finance and WiFi usage tracker with cloud synchronization.

## Features

- Transaction Tracking - Track income and expenses with categories
- WiFi Usage Monitor - Manually log WiFi data usage and costs
- Visual Analytics - Charts for spending patterns, monthly trends, and WiFi usage
- Real-time Sync - Data syncs instantly across all your devices via Supabase
- PWA Support - Install as a native app on mobile and desktop
- Dark Mode - Automatic dark/light theme with manual toggle
- Secure Auth - Email/password authentication with Supabase Auth

## Tech Stack

- Frontend: React 18 + TypeScript + Vite
- Styling: Tailwind CSS v4
- Backend: Supabase (PostgreSQL + Auth + Realtime)
- Charts: Chart.js + react-chartjs-2
- Forms: React Hook Form + Zod validation
- State: React Context + Hooks
- Routing: React Router v6
- PWA: Vite PWA Plugin + Workbox

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (free tier works)

### Supabase Setup

1. Create a new project at supabase.com
2. Go to SQL Editor and run the schema from supabase-schema.sql
3. Go to Settings > API to get your Project URL and Anon Key
4. Enable Email authentication in Authentication > Providers

### Installation

```bash
# Clone and install dependencies
cd finance-tracker
npm install

# Copy environment template and add your Supabase credentials
cp .env.example .env
# Edit .env with your Supabase URL and Anon Key

# Start development server
npm run dev
```

### Environment Variables

Create a .env file with:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## Project Structure

```
src/
├── components/
│   ├── ui/           # Reusable UI components (Button, Input, Card, Modal, etc.)
│   ├── charts/       # Chart components (Category, Monthly, Balance, WiFi)
│   ├── transactions/ # Transaction form and list
│   ├── wifi/         # WiFi form and list
│   └── common/       # Shared components (SummaryCards, MonthSelector)
├── context/
│   ├── AuthContext.tsx    # Authentication state
│   └── DataContext.tsx    # Data fetching and mutations
├── hooks/
│   └── useToast.ts        # Toast notifications
├── lib/
│   ├── supabase.ts        # Supabase client
│   └── database.ts        # Database operations
├── pages/
│   ├── Dashboard.tsx      # Main dashboard
│   ├── AuthPage.tsx       # Login/Signup
│   └── SettingsPage.tsx   # User settings
├── types/
│   └── index.ts           # TypeScript types
├── utils/
│   ├── formatters.ts      # Formatting utilities
│   └── validation.ts      # Zod schemas
├── App.tsx                # Main app with routing
└── main.tsx               # Entry point
```

## PWA Installation

### Mobile (iOS Safari)
1. Open the app in Safari
2. Tap Share > "Add to Home Screen"

### Mobile (Chrome Android)
1. Open the app in Chrome
2. Tap menu > "Install app" or "Add to Home Screen"

### Desktop (Chrome/Edge)
1. Open the app
2. Click the install icon in the address bar

## Deployment

### Vercel (Recommended)
```bash
npm run build
# Deploy the dist/ folder to Vercel
# Add environment variables in Vercel dashboard
```

### Netlify
```bash
npm run build
# Deploy the dist/ folder to Netlify
# Add environment variables in Netlify dashboard
```

### Docker
```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## Database Schema

The schema includes:
- profiles - Extended user profiles
- transactions - Income/expense records with categories
- wifi_usage - WiFi data usage logs
- Row Level Security - Users only access their own data
- Realtime subscriptions - Live updates across devices
- Automatic timestamps - Created/updated at triggers

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

MIT License - feel free to use for personal or commercial projects.

## Support

For issues and feature requests, please use the GitHub issue tracker.