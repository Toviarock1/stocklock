# StockLock — Frontend

A high-concurrency limited-stock product drop system frontend. Users browse live product listings, reserve items before they sell out, and complete checkout within a countdown window.

**Live:** [https://stocklock.pxxl.click](https://stocklock.pxxl.click)

## Requirements

- Node.js 18+
- The StockLock backend running at `http://localhost:5050`

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Tech Stack

| Concern      | Library                              |
| ------------ | ------------------------------------ |
| Framework    | React 18 + TypeScript (strict)       |
| Build tool   | Vite                                 |
| Server state | @tanstack/react-query                |
| Routing      | React Router v6                      |
| HTTP         | Axios (JWT interceptor)              |
| Styling      | Tailwind CSS v4                      |
| Toasts       | react-hot-toast                      |
| Testing      | Vitest + React Testing Library + MSW |

## Scripts

| Command                 | Description                         |
| ----------------------- | ----------------------------------- |
| `npm run dev`           | Start development server            |
| `npm run build`         | Type-check and build for production |
| `npm test`              | Run test suite (single pass)        |
| `npm run test:watch`    | Run tests in watch mode             |
| `npm run test:coverage` | Run tests with coverage report      |

## Project Structure

```
src/
├── api/
│   ├── axios.ts          # Base Axios instance with JWT request interceptor
│   ├── auth.ts           # register(), login()
│   ├── products.ts       # getProducts(), getProductById()
│   └── reservations.ts   # reserveProduct(), checkout()
├── components/
│   ├── CountdownTimer.tsx # MM:SS timer, turns red under 60s, fires onExpire at 0
│   ├── FilterBar.tsx      # Search input + in-stock toggle
│   ├── Navbar.tsx         # Auth-aware navigation
│   ├── ProductCard.tsx    # Product card with StockBadge and ReserveButton
│   ├── ReserveButton.tsx  # Full reserve interaction: loading, sold-out, active-reservation
│   └── StockBadge.tsx     # Coloured pill: green (>10), yellow (1–10), red (0)
├── context/
│   ├── AuthContext.tsx        # JWT decode, login/logout, localStorage persistence
│   └── ReservationContext.tsx # Active reservation state, localStorage sync
├── hooks/
│   ├── useAuth.ts             # Auth context accessor
│   ├── useActiveReservation.ts# Reservation context accessor
│   ├── useCountdown.ts        # { minutes, seconds, isExpired } with setInterval
│   ├── useProducts.ts         # React Query wrapper, 5s refetch interval
│   └── useReserve.ts          # useMutation with 409/429 toast handling
├── pages/
│   ├── AuthPage.tsx           # Login / Register toggle
│   ├── DropPage.tsx           # Main product grid with filter bar
│   ├── MyReservationPage.tsx  # Active reservation + checkout flow
│   └── ProductDetailPage.tsx  # Full product detail + post-reserve countdown
├── test/
│   ├── factories.ts           # makeProduct, makeReservation, makeOrder, makeToken
│   ├── handlers.ts            # MSW request handlers for all API endpoints
│   ├── renderWithProviders.tsx# Test wrapper: QueryClient + Auth + Reservation + Router
│   ├── server.ts              # MSW Node server
│   └── setup.ts               # Global test setup (jest-dom, MSW lifecycle)
└── types/
    └── index.ts               # All TypeScript interfaces (Product, Reservation, Order, etc.)
```

## Pages

### `/` — Drop Page

Live product grid that refreshes every 5 seconds. Includes a search bar and an in-stock filter. Clicking Reserve without being logged in redirects to `/auth`.

### `/product/:id` — Product Detail

Full product information with stock count. After a successful reserve, the countdown timer replaces the Reserve button. When the timer hits zero the reservation is cleared and the Reserve button reappears.

### `/auth` — Authentication

Toggles between Login and Register. On success the JWT is stored in `localStorage` and the user is redirected to their previous page. Field-level validation errors from the API are shown inline.

### `/my-reservation` — Active Reservation

Shows the current PENDING reservation (if any) with a live countdown to `expiresAt`. Clicking **Complete Checkout** calls the checkout endpoint and displays the confirmed order. If the timer reaches zero the page shows "Your reservation expired".

## State Management

| State                          | Mechanism                             |
| ------------------------------ | ------------------------------------- |
| Products / reservation results | React Query (server state)            |
| Auth (token + user)            | `AuthContext` + `localStorage`        |
| Active reservation             | `ReservationContext` + `localStorage` |

No Redux or Zustand. Context is only used for auth and the single active reservation — everything else is React Query.

## API

Base URL: `http://localhost:5050/api/v1`

All responses follow the envelope:

```ts
interface ApiResponse<T> {
  success: boolean;
  status: number;
  message: string;
  data: T;
}
```

The Axios interceptor in `src/api/axios.ts` reads `localStorage.getItem('token')` and attaches it as `Authorization: Bearer <token>` on every request.

## Error Handling

| Scenario                       | Behaviour                                              |
| ------------------------------ | ------------------------------------------------------ |
| 409 race condition on reserve  | Toast: "Conflict — please try again"                   |
| 429 rate limit                 | Toast: "Too many attempts — slow down"                 |
| Network error                  | Toast: "Network error — check your connection"         |
| Unauthenticated reserve click  | Redirect to `/auth` with return path in state          |
| Sold out product               | Reserve button disabled, labelled "Sold Out"           |
| Already has active reservation | Reserve button disabled, labelled "Active Reservation" |
| Reservation timer hits 0       | "Your reservation expired" message, state cleared      |
| Stock drops to 0 while viewing | Next 5-second poll updates the UI                      |

## Authentication

The JWT is decoded client-side (base64 payload) to extract `id`, `email`, and `name`. No server round-trip is needed to restore the session — the token in `localStorage` is read on mount and used to re-hydrate `AuthContext`.

Logging out removes both `token` and `activeReservation` from `localStorage`.

## Testing

The test suite uses:

- **Vitest** as the runner
- **React Testing Library** for component and hook tests
- **MSW (Mock Service Worker)** to intercept HTTP requests at the network layer — no mocked modules
- **jsdom** as the browser environment

```bash
npm test
# 89 tests across 13 files
```

### Coverage map

| Area                             | Test file                                       |
| -------------------------------- | ----------------------------------------------- |
| `useCountdown` hook              | `hooks/__tests__/useCountdown.test.ts`          |
| `useProducts` hook (5s refetch)  | `hooks/__tests__/useProducts.test.tsx`          |
| `useReserve` hook (toast errors) | `hooks/__tests__/useReserve.test.tsx`           |
| `AuthContext` (persist / logout) | `context/__tests__/AuthContext.test.tsx`        |
| `ReservationContext`             | `context/__tests__/ReservationContext.test.tsx` |
| `StockBadge` component           | `components/__tests__/StockBadge.test.tsx`      |
| `CountdownTimer` component       | `components/__tests__/CountdownTimer.test.tsx`  |
| `ReserveButton` component        | `components/__tests__/ReserveButton.test.tsx`   |
| `ProductCard` component          | `components/__tests__/ProductCard.test.tsx`     |
| Drop page                        | `pages/__tests__/DropPage.test.tsx`             |
| Auth page                        | `pages/__tests__/AuthPage.test.tsx`             |
| Product detail page              | `pages/__tests__/ProductDetailPage.test.tsx`    |
| My Reservation page              | `pages/__tests__/MyReservationPage.test.tsx`    |
