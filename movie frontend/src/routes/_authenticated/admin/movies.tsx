import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Trash2, Pencil, X } from "lucide-react";
import { toast } from "sonner";

import {
  listMovies,
  createMovie,
  updateMovie,
  deleteMovie,
  type MovieDTO,
  ApiError,
} from "@/lib/api/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/admin/movies")({
  component: AdminMovies,
});

interface Draft {
  id?: number;
  title: string;
  description: string;
  durationMins: number;
  genres: string;
  poster?: File | null;
  posterUrl?: string;
}

function emptyDraft(): Draft {
  return { title: "", description: "", durationMins: 120, genres: "", poster: null };
}

function AdminMovies() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["movies"],
    queryFn: () => listMovies(),
  });
  const [draft, setDraft] = useState<Draft | null>(null);

  const create = useMutation({
    mutationFn: (d: Draft) =>
      createMovie({
        title: d.title,
        description: d.description || undefined,
        durationMins: d.durationMins,
        genres: d.genres ? d.genres.split(",").map((g) => g.trim()).filter(Boolean) : [],
        poster: d.poster,
      }),
    onSuccess: () => {
      toast.success("Movie created");
      setDraft(null);
      qc.invalidateQueries({ queryKey: ["movies"] });
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "Create failed"),
  });

  const update = useMutation({
    mutationFn: (d: Draft) =>
      updateMovie(d.id!, {
        title: d.title,
        description: d.description,
        durationMins: d.durationMins,
        genres: d.genres ? d.genres.split(",").map((g) => g.trim()).filter(Boolean) : [],
        posterUrl: d.posterUrl,
      }),
    onSuccess: () => {
      toast.success("Movie updated");
      setDraft(null);
      qc.invalidateQueries({ queryKey: ["movies"] });
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "Update failed"),
  });

  const del = useMutation({
    mutationFn: (id: number) => deleteMovie(id),
    onSuccess: () => {
      toast.success("Movie deleted");
      qc.invalidateQueries({ queryKey: ["movies"] });
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "Delete failed"),
  });

  const movies = data?.movies ?? [];
  const isEdit = !!draft?.id;

  function startEdit(m: MovieDTO) {
    setDraft({
      id: m.id,
      title: m.title,
      description: m.description ?? "",
      durationMins: m.durationMins,
      genres: (m.genres ?? []).join(", "),
      posterUrl: m.posterUrl,
    });
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold">Movies</h2>
        <button
          onClick={() => setDraft(emptyDraft())}
          className="flex items-center gap-1.5 rounded bg-[#F84464] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-[#F84464]/90 transition"
        >
          <Plus className="size-3" /> Add Movie
        </button>
      </div>

      {draft && (
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">{isEdit ? "Edit Movie" : "New Movie"}</h3>
            <button onClick={() => setDraft(null)}>
              <X className="size-4 text-muted-foreground hover:text-foreground" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Title</Label>
              <Input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </div>
            <div>
              <Label>Duration (mins)</Label>
              <Input
                type="number"
                value={draft.durationMins}
                onChange={(e) => setDraft({ ...draft, durationMins: Number(e.target.value) })}
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Genres (comma-separated)</Label>
              <Input value={draft.genres} onChange={(e) => setDraft({ ...draft, genres: e.target.value })} placeholder="Action, Drama" />
            </div>
            <div className="sm:col-span-2">
              <Label>Description</Label>
              <Input value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            </div>
            {!isEdit ? (
              <div className="sm:col-span-2">
                <Label>Poster (file)</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setDraft({ ...draft, poster: e.target.files?.[0] ?? null })}
                />
              </div>
            ) : (
              <div className="sm:col-span-2">
                <Label>Poster URL</Label>
                <Input
                  value={draft.posterUrl ?? ""}
                  onChange={(e) => setDraft({ ...draft, posterUrl: e.target.value })}
                />
              </div>
            )}
          </div>
          <button
            onClick={() => (isEdit ? update.mutate(draft) : create.mutate(draft))}
            disabled={create.isPending || update.isPending || !draft.title}
            className="mt-4 rounded bg-[#F84464] px-6 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-sm hover:bg-[#F84464]/90 transition disabled:opacity-50"
          >
            {create.isPending || update.isPending ? "..." : isEdit ? "Save Changes" : "Create"}
          </button>
        </div>
      )}

      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/60">
          <table className="w-full text-sm">
            <thead className="border-b border-border/60 bg-card/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="p-3 text-left">Poster</th>
                <th className="p-3 text-left">Title</th>
                <th className="p-3 text-left">Genres</th>
                <th className="p-3 text-left">Duration</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {movies.map((m) => (
                <tr key={m.id} className="border-b border-border/40 hover:bg-card/30">
                  <td className="p-3">
                    {m.posterUrl ? (
                      <img src={m.posterUrl} alt={m.title} className="h-16 w-12 rounded object-cover" />
                    ) : (
                      <div className="h-16 w-12 rounded bg-muted" />
                    )}
                  </td>
                  <td className="p-3 font-medium">{m.title}</td>
                  <td className="p-3 text-xs text-muted-foreground">{m.genres?.join(", ")}</td>
                  <td className="p-3 text-muted-foreground">{m.durationMins}m</td>
                  <td className="p-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => startEdit(m)} className="rounded border border-border p-1.5 text-blue-600 hover:border-blue-500 transition">
                        <Pencil className="size-3" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete "${m.title}"?`)) del.mutate(m.id);
                        }}
                        className="rounded border border-border p-1.5 text-destructive hover:border-destructive"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

