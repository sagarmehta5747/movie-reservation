import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { listMovies, getShowtimes, getReservationsByShowtime, ApiError } from "@/lib/api/client";

export const Route = createFileRoute("/_authenticated/admin/reservations")({
  component: AdminReservations,
});

function AdminReservations() {
  const { data: moviesData } = useQuery({ queryKey: ["movies"], queryFn: () => listMovies() });
  const [movieId, setMovieId] = useState<number | null>(null);
  const [showtimeId, setShowtimeId] = useState<number | null>(null);

  const { data: stData } = useQuery({
    queryKey: ["showtimes", movieId],
    queryFn: () => getShowtimes(movieId!),
    enabled: !!movieId,
  });

  const { data: reservations, isLoading, error } = useQuery({
    queryKey: ["admin-reservations", showtimeId],
    queryFn: () => getReservationsByShowtime(showtimeId!),
    enabled: !!showtimeId,
  });

  const movies = moviesData?.movies ?? [];
  const showtimes = stData?.showtimes ?? [];

  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl font-bold">Reservations</h2>
      <div className="flex flex-wrap gap-3">
        <select
          value={movieId ?? ""}
          onChange={(e) => {
            setMovieId(e.target.value ? Number(e.target.value) : null);
            setShowtimeId(null);
          }}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
        >
          <option value="">Pick movie...</option>
          {movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
        </select>
        <select
          value={showtimeId ?? ""}
          onChange={(e) => setShowtimeId(e.target.value ? Number(e.target.value) : null)}
          disabled={!movieId}
          className="h-9 rounded-md border border-input bg-transparent px-3 text-sm disabled:opacity-50"
        >
          <option value="">Pick showtime...</option>
          {showtimes.map((st) => (
            <option key={st.id} value={st.id}>
              {new Date(st.startTime).toLocaleString()} — {st.theatreName}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="text-destructive text-sm">{error instanceof ApiError ? error.message : "Failed to load"}</p>}
      {isLoading && <p className="text-muted-foreground text-sm">Loading...</p>}

      {reservations && (
        <div className="overflow-x-auto rounded-xl border border-border/60">
          <table className="w-full text-sm">
            <thead className="border-b border-border/60 bg-card/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="p-3 text-left">ID</th>
                <th className="p-3 text-left">Movie</th>
                <th className="p-3 text-left">Theatre</th>
                <th className="p-3 text-left">Seats</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {reservations.length === 0 && (
                <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">No reservations.</td></tr>
              )}
              {reservations.map((r) => (
                <tr key={r.id} className="border-b border-border/40">
                  <td className="p-3 text-muted-foreground">#{r.id}</td>
                  <td className="p-3 font-medium">{r.movieTitle}</td>
                  <td className="p-3 text-muted-foreground">{r.theatreName}</td>
                  <td className="p-3 text-[#F84464] font-medium">{r.seatLabels.join(", ")}</td>
                  <td className="p-3 text-xs">
                    <span
                      className={r.status === "CONFIRMED" ? "text-emerald-600 font-semibold" : "text-destructive"}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="p-3 text-right font-medium">${Number(r.totalAmount).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

