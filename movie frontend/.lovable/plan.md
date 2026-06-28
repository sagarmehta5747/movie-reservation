Your Java backend already owns the data model, seat-locking (no overbooking), JWT auth, and role-based authorization. The frontend's job is to consume those endpoints cleanly. Below is what I'll build.

## Scope

A complete dark-neon anime UI on top of your existing OpenAPI:

### Public
- **Home / Browse** (done) — list movies, filter by genre, search by title, filter by date (passes `?date=` to `/movies`).
- **Movie details** (done) — poster, description, genres, showtimes list. Showtimes filterable by date via `?date=`.

### Authenticated user
- **Auth** — `/auth` page with Login + Register tabs hitting `POST /auth/login` and `POST /auth/register`. JWT stored in `localStorage`, attached as `Authorization: Bearer …` on protected calls. Auth context + `useAuth()` hook.
- **Seat selection** — `/showtime/$id` page calls `GET /showtimes/{id}/seats`, renders a theatre seat-map grid (rows × seat numbers, color-coded STANDARD / PREMIUM / RESERVED), lets the user multi-select free seats, shows running total (count × ticketPrice from showtime), and submits `POST /reservations` with `{ showtimeId, seatIds }`. Handles 409/seat-taken errors by re-fetching seats.
- **My reservations** — `/my-tickets` (protected) calls `GET /reservations/my`, shows CONFIRMED / CANCELLED, and exposes "Cancel" only when `startTime` is in the future and status is CONFIRMED → `DELETE /reservations/{id}`.

### Admin (role === "ADMIN")
- **Admin shell** at `/admin` with sub-tabs:
  - **Movies** — table with add / edit / delete. Create uses `multipart/form-data` with poster file + query params (title, durationMins, genres[], description) per your spec. Update uses `PUT /movies/{id}` with `MovieDTO`. Delete uses `DELETE /movies/{id}`.
  - **Showtimes** — create form (`POST /showtimes`) with movieId, theatreId, startTime (datetime-local), ticketPrice. Delete via `DELETE /showtimes/{id}`.
  - **Reservations** — pick a showtime, list `GET /admin/reservations?showtimeId=…`.
  - **Revenue** — `GET /admin/reports/revenue` rendered as a table with capacity % bars and totals.
- **Promote user** action posting `PUT /users/{id}/promote` (small utility on Reservations rows where userId is visible).

### Routing & guards
- `/_authenticated/*` layout — redirects to `/auth` if no token.
- `/_authenticated/_admin/*` layout — redirects to `/` if role ≠ ADMIN.
- `/auth`, `/`, `/movie/$id`, `/showtime/$id` (lets unauth users see the seat map; redirects to `/auth` only on reserve click).

## Backend integration

- Base URL: `VITE_API_BASE_URL` (defaults to `http://localhost:8080`).
- One typed `apiFetch()` client that:
  - attaches Bearer token,
  - throws on non-2xx with parsed error body,
  - falls back to mock data **only on the public browse/details endpoints** (so the UI is still demoable in Lovable preview where `localhost:8080` is unreachable). Auth and write endpoints surface clear errors instead of pretending to succeed.
- All data fetching via TanStack Query (already wired). Mutations invalidate the right keys (e.g. reserving invalidates `["seats", showtimeId]` and `["my-reservations"]`).

## Files I'll add/change

```
src/lib/auth/
  context.tsx              # AuthProvider, useAuth(), token + user persistence
  api-client.ts            # apiFetch wrapper with bearer + error parsing
src/lib/api/
  client.ts                # extend: auth, reservations, showtimes, seats, admin
src/components/
  seat-map.tsx             # grid renderer
  protected-route.tsx      # used in _authenticated layout
  admin/*                  # MoviesTable, ShowtimesForm, RevenueTable, etc.
src/routes/
  auth.tsx
  _authenticated.tsx
  _authenticated/my-tickets.tsx
  _authenticated/_admin.tsx
  _authenticated/_admin/index.tsx          # redirect to movies
  _authenticated/_admin/movies.tsx
  _authenticated/_admin/showtimes.tsx
  _authenticated/_admin/reservations.tsx
  _authenticated/_admin/revenue.tsx
  showtime.$id.tsx
```

Header gets dynamic links: Browse · My Tickets (auth) · Admin (admin) · Login/Logout.

## What I'm explicitly NOT doing (out of scope)

- Changing your Java backend or adding Lovable Cloud — your Spring API stays the source of truth.
- Implementing seat-hold timers / WebSocket live updates. The frontend re-fetches seats after each reservation attempt and surfaces overbooking errors returned by your backend.
- Payment processing. "totalAmount" comes from your backend; checkout is just "Reserve".

## Notes on your data model concerns (handled by your backend, surfaced by UI)

- **Overbooking** — frontend never assumes a seat is free; it always re-reads `/showtimes/{id}/seats` after a failed reservation and shows the error toast from the API.
- **Scheduling** — admin form posts ISO `startTime`; backend computes `endTime` from `durationMins`.
- **Reporting** — `/admin/reports/revenue` rendered with capacity progress bars.
- **AuthZ** — UI hides admin links if `role !== "ADMIN"`, but the route guard plus your backend's `@PreAuthorize` are the real gate.

Once you approve I'll build it in one pass.