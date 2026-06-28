// Typed REST client for the Spring backend defined by the user's OpenAPI spec.
// Base URL is configurable via VITE_API_BASE_URL (default: http://localhost:8082).
// Falls back to mock data on PUBLIC browse endpoints only, so the Lovable
// preview is demoable when localhost:8080 is unreachable. Auth and write
// endpoints surface real errors.

export interface MovieDTO {
  id: number;
  title: string;
  description?: string;
  posterUrl?: string;
  durationMins: number;
  genres?: string[];
  createdAt?: string;
}

export interface ShowtimeResponse {
  id: number;
  movieId: number;
  movieTitle: string;
  theatreId: number;
  theatreName: string;
  startTime: string;
  endTime: string;
  ticketPrice: number;
}

export interface ShowtimeRequest {
  movieId: number;
  theatreId: number;
  startTime: string; // LocalDateTime ISO string WITHOUT timezone (e.g. "2024-01-15T10:30:00")
  ticketPrice: number;
}

export interface SeatResponse {
  id: number;
  rowLabel: string;
  seatNumber: number;
  category: "STANDARD" | "PREMIUM";
  status: string; // "AVAILABLE" | "RESERVED" (backend-defined)
}

export interface ReservationRequest {
  showtimeId: number;
  seatIds: number[];
}

export interface ReservationResponse {
  id: number;
  showtimeId: number;
  movieTitle: string;
  theatreName: string;
  startTime: string;
  status: "CONFIRMED" | "CANCELLED";
  totalAmount: number;
  createdAt: string;
  seatLabels: string[];
}

export interface AuthResponse {
  token: string;
  type: string;
  id: number;
  name: string;
  email: string;
  role: string; // "USER" | "ADMIN"
}

export interface RevenueReportResponse {
  showtimeId: number;
  movieTitle: string;
  theatreName: string;
  startTime: string;
  reservationCount: number;
  totalRevenue: number;
  theatreCapacity: number;
  capacityPercentage: number;
}

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "http://localhost:8082";

const TOKEN_KEY = "cinereserve_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const { auth = false, headers, ...rest } = init;
  const finalHeaders: Record<string, string> = {
    Accept: "application/json",
    ...(headers as Record<string, string> | undefined),
  };
  if (auth) {
    const token = getToken();
    if (token) finalHeaders["Authorization"] = `Bearer ${token}`;
  }
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { ...rest, headers: finalHeaders });
  } catch (e) {
    throw new ApiError(
      `Cannot reach backend at ${API_BASE_URL}. Make sure your Java server is running and CORS allows this origin.`,
      0,
      e,
    );
  }
  const isJson = res.headers.get("content-type")?.includes("application/json");
  const body = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null);
  if (!res.ok) {
    const msg =
      (body && typeof body === "object" && "message" in body && String((body as Record<string, unknown>).message)) ||
      (typeof body === "string" && body) ||
      res.statusText ||
      `Request failed (${res.status})`;
    throw new ApiError(msg, res.status, body);
  }
  return body as T;
}

// ---------- Mock fallback (PUBLIC endpoints only) ----------
const MOCK_MOVIES: MovieDTO[] = [
  {
    id: 1,
    title: "Dune: Part Two",
    description:
      "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.",
    posterUrl: "https://image.tmdb.org/t/p/w342/1pdfLvkbY9ohJlCjQH2JGqqUT1e.jpg",
    durationMins: 166,
    genres: ["Sci-Fi", "Adventure", "Drama"],
  },
  {
    id: 2,
    title: "Deadpool & Wolverine",
    description:
      "A listless Wade Wilson toils away in civilian life with his days as the morally flexible mercenary, Deadpool, behind him.",
    posterUrl: "https://image.tmdb.org/t/p/w342/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg",
    durationMins: 127,
    genres: ["Action", "Comedy", "Sci-Fi"],
  },
  {
    id: 3,
    title: "Inside Out 2",
    description:
      "Teenager Riley's mind headquarters is undergoing a sudden demolition to make room for something entirely unexpected: new Emotions!",
    posterUrl: "https://image.tmdb.org/t/p/w342/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg",
    durationMins: 96,
    genres: ["Animation", "Family", "Comedy"],
  },
  {
    id: 4,
    title: "Furiosa: A Mad Max Saga",
    description:
      "The origin story of renegade warrior Furiosa before her encounter and teamup with Mad Max.",
    posterUrl: "https://image.tmdb.org/t/p/w342/iADOJ8Zymht2JPMoy3R7xceZprc.jpg",
    durationMins: 148,
    genres: ["Action", "Adventure", "Sci-Fi"],
  },
  {
    id: 5,
    title: "Kingdom of the Planet of the Apes",
    description:
      "Many years after the reign of Caesar, a young ape goes on a journey that will lead him to question everything he's been taught.",
    posterUrl: "https://image.tmdb.org/t/p/w342/gKkl37BQuKTanygYQG1pyYgLVgf.jpg",
    durationMins: 145,
    genres: ["Sci-Fi", "Action", "Adventure"],
  },
  {
    id: 6,
    title: "Challengers",
    description:
      "Tashi, a tennis player turned coach, has transformed her husband from a mediocre player into a world-famous grand slam champion.",
    posterUrl: "https://image.tmdb.org/t/p/w342/H6vke7zGiuLsz4v4RPeReb9rsv.jpg",
    durationMins: 131,
    genres: ["Romance", "Drama"],
  },
  {
    id: 7,
    title: "Civil War",
    description:
      "A journey across a dystopian future America, following a team of military-embedded journalists as they race against time.",
    posterUrl: "https://image.tmdb.org/t/p/w342/sh7Rg8Er3tFcN9BpKIPOMvALgZd.jpg",
    durationMins: 109,
    genres: ["Action", "Thriller", "Sci-Fi"],
  },
  {
    id: 8,
    title: "The Fall Guy",
    description:
      "A down-and-out stuntman must find the missing star of his ex-girlfriend's blockbuster movie.",
    posterUrl: "https://image.tmdb.org/t/p/w342/tSz1qsmSJon0rqjHBxXZmrotuse.jpg",
    durationMins: 126,
    genres: ["Action", "Comedy", "Romance"],
  },
];

function mockShowtimesFor(movieId: number): ShowtimeResponse[] {
  const movie = MOCK_MOVIES.find((m) => m.id === movieId);
  if (!movie) return [];
  const now = Date.now();
  return [0, 1, 2, 3].map((i) => {
    const start = new Date(now + (i + 1) * 86_400_000 + i * 3_600_000);
    const end = new Date(start.getTime() + movie.durationMins * 60_000);
    return {
      id: movieId * 100 + i,
      movieId,
      movieTitle: movie.title,
      theatreId: (i % 2) + 1,
      theatreName: i % 2 ? "Grand Cinema B" : "Crystal Theatre A",
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      ticketPrice: 12.5 + i,
    };
  });
}

async function tryPublic<T>(path: string, fallback: T): Promise<{ data: T; usingMock: boolean }> {
  try {
    const data = await apiFetch<T>(path);
    return { data, usingMock: false };
  } catch {
    return { data: fallback, usingMock: true };
  }
}

// ---------- Public ----------
export async function listMovies(params?: { genre?: string; date?: string }) {
  const qs = new URLSearchParams();
  if (params?.genre) qs.set("genre", params.genre);
  if (params?.date) qs.set("date", params.date);
  const path = `/movies${qs.toString() ? `?${qs.toString()}` : ""}`;
  const { data, usingMock } = await tryPublic<MovieDTO[]>(path, MOCK_MOVIES);
  return { movies: data, usingMock };
}

export async function getMovie(id: number) {
  const { data, usingMock } = await tryPublic<MovieDTO | null>(
    `/movies/${id}`,
    MOCK_MOVIES.find((m) => m.id === id) ?? null,
  );
  return { movie: data, usingMock };
}

export async function getShowtimes(movieId: number, date?: string) {
  const qs = date ? `?date=${date}` : "";
  const { data, usingMock } = await tryPublic<ShowtimeResponse[]>(
    `/movies/${movieId}/showtimes${qs}`,
    mockShowtimesFor(movieId),
  );
  return { showtimes: data, usingMock };
}

export async function getSeats(showtimeId: number) {
  // Try real API; on failure, generate a mock 8x10 grid so the seat selector is demoable.
  try {
    const data = await apiFetch<SeatResponse[]>(`/showtimes/${showtimeId}/seats`);
    return { seats: data, usingMock: false };
  } catch {
    const rows = ["A", "B", "C", "D", "E", "F", "G", "H"];
    const seats: SeatResponse[] = [];
    let id = 1;
    for (const r of rows) {
      for (let n = 1; n <= 10; n++) {
        const reserved = Math.random() < 0.18;
        seats.push({
          id: id++,
          rowLabel: r,
          seatNumber: n,
          category: r >= "F" ? "PREMIUM" : "STANDARD",
          status: reserved ? "RESERVED" : "AVAILABLE",
        });
      }
    }
    return { seats, usingMock: true };
  }
}

// ---------- Auth ----------
export function login(body: { email: string; password: string }) {
  return apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function register(body: { name: string; email: string; password: string }) {
  return apiFetch<AuthResponse>("/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

// ---------- Reservations (auth) ----------
export function createReservation(body: ReservationRequest) {
  return apiFetch<ReservationResponse>("/reservations", {
    method: "POST",
    auth: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function getMyReservations() {
  return apiFetch<ReservationResponse[]>("/reservations/my", { auth: true });
}

export function cancelReservation(id: number) {
  return apiFetch<void>(`/reservations/${id}`, { method: "DELETE", auth: true });
}

// ---------- Admin: Showtimes ----------
export function createShowtime(body: ShowtimeRequest) {
  // Strip trailing 'Z' and milliseconds — backend expects LocalDateTime (no timezone)
  const cleanStartTime = body.startTime.replace(/\.\d{3}Z$/, "").replace(/Z$/, "");
  return apiFetch<ShowtimeResponse>("/showtimes", {
    method: "POST",
    auth: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, startTime: cleanStartTime }),
  });
}

export function deleteShowtime(id: number) {
  return apiFetch<void>(`/showtimes/${id}`, { method: "DELETE", auth: true });
}

// ---------- Admin: Movies ----------
export function createMovie(args: {
  title: string;
  description?: string;
  durationMins: number;
  genres?: string[];
  poster?: File | null;
}) {
  const qs = new URLSearchParams();
  qs.set("title", args.title);
  qs.set("durationMins", String(args.durationMins));
  if (args.description) qs.set("description", args.description);
  args.genres?.forEach((g) => qs.append("genres", g));
  const form = new FormData();
  if (args.poster) form.append("poster", args.poster);
  return apiFetch<MovieDTO>(`/movies?${qs.toString()}`, {
    method: "POST",
    auth: true,
    body: form,
  });
}

export function updateMovie(id: number, body: Partial<MovieDTO>) {
  return apiFetch<MovieDTO>(`/movies/${id}`, {
    method: "PUT",
    auth: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function deleteMovie(id: number) {
  return apiFetch<void>(`/movies/${id}`, { method: "DELETE", auth: true });
}

// ---------- Admin: Reports ----------
export function getReservationsByShowtime(showtimeId: number) {
  return apiFetch<ReservationResponse[]>(
    `/admin/reservations?showtimeId=${showtimeId}`,
    { auth: true },
  );
}

export function getRevenueReport() {
  return apiFetch<RevenueReportResponse[]>("/admin/reports/revenue", { auth: true });
}

export function promoteUser(id: number) {
  return apiFetch<void>(`/users/${id}/promote`, { method: "PUT", auth: true });
}
