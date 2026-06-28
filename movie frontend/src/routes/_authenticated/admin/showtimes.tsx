import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  listMovies,
  createShowtime,
  deleteShowtime,
  getShowtimes,
  ApiError,
} from "@/lib/api/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/admin/showtimes")({
  component: AdminShowtimes,
});

function AdminShowtimes() {
  const qc = useQueryClient();
  const { data: moviesData } = useQuery({ queryKey: ["movies"], queryFn: () => listMovies() });
  const movies = moviesData?.movies ?? [];
  const [movieId, setMovieId] = useState<number | null>(null);

  const { data: showtimesData } = useQuery({
    queryKey: ["showtimes", movieId],
    queryFn: () => getShowtimes(movieId!),
    enabled: !!movieId,
  });
  const showtimes = showtimesData?.showtimes ?? [];

  const [form, setForm] = useState({
    movieId: "",
    theatreId: "1",
    startTime: "",
    ticketPrice: "12.50",
  });

  const create = useMutation({
    mutationFn: () =>
      createShowtime({
        movieId: Number(form.movieId),
        theatreId: Number(form.theatreId),
        startTime: form.startTime, // datetime-local already gives "YYYY-MM-DDTHH:mm" — compatible with LocalDateTime
        ticketPrice: Number(form.ticketPrice),
      }),
    onSuccess: () => {
      toast.success("Showtime created");
      setForm({ ...form, startTime: "" });
      qc.invalidateQueries({ queryKey: ["showtimes"] });
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "Create failed"),
  });

  const del = useMutation({
    mutationFn: (id: number) => deleteShowtime(id),
    onSuccess: () => {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["showtimes"] });
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "Delete failed"),
  });

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-display text-xl font-bold">Schedule Showtime</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label>Movie</Label>
            <select
              value={form.movieId}
              onChange={(e) => setForm({ ...form, movieId: e.target.value })}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm"
            >
              <option value="">Select...</option>
              {movies.map((m) => (
                <option key={m.id} value={m.id}>{m.title}</option>
              ))}
            </select>
          </div>
          <div>
            <Label>Theatre ID</Label>
            <Input type="number" value={form.theatreId} onChange={(e) => setForm({ ...form, theatreId: e.target.value })} />
          </div>
          <div>
            <Label>Start Time</Label>
            <Input type="datetime-local" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
          </div>
          <div>
            <Label>Ticket Price</Label>
            <Input type="number" step="0.01" value={form.ticketPrice} onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })} />
          </div>
        </div>
        <button
          onClick={() => create.mutate()}
          disabled={create.isPending || !form.movieId || !form.startTime}
          className="mt-4 flex items-center gap-1.5 rounded bg-[#F84464] px-5 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-[#F84464]/90 transition disabled:opacity-50"
        >
          <Plus className="size-3" /> Create Showtime
        </button>
      </div>

      <div className="rounded-xl border border-border/60 bg-gradient-card p-5">
        <h2 className="mb-4 font-display text-xl font-bold">View Showtimes</h2>
        <select
          value={movieId ?? ""}
          onChange={(e) => setMovieId(e.target.value ? Number(e.target.value) : null)}
          className="mb-4 flex h-9 w-full max-w-sm rounded-md border border-input bg-transparent px-3 text-sm"
        >
          <option value="">Select a movie...</option>
          {movies.map((m) => (
            <option key={m.id} value={m.id}>{m.title}</option>
          ))}
        </select>
        {movieId && (
          <div className="space-y-2">
            {showtimes.length === 0 && (
              <p className="text-sm text-muted-foreground">No showtimes for this movie.</p>
            )}
            {showtimes.map((st) => (
              <div
                key={st.id}
                className="flex items-center justify-between rounded border border-border/60 p-3"
              >
                <div className="text-sm">
                  <div className="font-medium">
                    {new Date(st.startTime).toLocaleString()} • {st.theatreName}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    ${Number(st.ticketPrice).toFixed(2)} per seat
                  </div>
                </div>
                <button
                  onClick={() => {
                    if (confirm("Delete this showtime?")) del.mutate(st.id);
                  }}
                  className="rounded border border-destructive/50 p-1.5 text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="size-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

