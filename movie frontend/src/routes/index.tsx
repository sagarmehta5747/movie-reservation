import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { Clock, Search, Sparkles } from "lucide-react";

import { listMovies, type MovieDTO } from "@/lib/api/client";
import { SiteHeader } from "@/components/site-header";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CineReserve — Movie Ticket Booking" },
      {
        name: "description",
        content:
          "Browse and book seats for the latest Hollywood blockbusters. Premium cinema ticket booking.",
      },
      { property: "og:title", content: "CineReserve — Movie Ticket Booking" },
      {
        property: "og:description",
        content: "Browse and book seats for the latest Hollywood blockbusters.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["movies"],
    queryFn: () => listMovies(),
  });

  const movies = data?.movies ?? [];
  const usingMock = data?.usingMock ?? false;

  const genres = useMemo(() => {
    const s = new Set<string>();
    movies.forEach((m) => m.genres?.forEach((g) => s.add(g)));
    return Array.from(s).sort();
  }, [movies]);

  const filtered = movies.filter((m) => {
    const matchQ = !query || m.title.toLowerCase().includes(query.toLowerCase());
    const matchG = !genre || m.genres?.includes(genre);
    return matchQ && matchG;
  });

  const featured = movies[0];

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />

      {/* Hero */}
      {featured && (
        <section className="relative overflow-hidden bg-slate-900 text-white">
          <div
            className="absolute inset-0 opacity-40 blur-sm"
            style={{
              backgroundImage: `url(${featured.posterUrl})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/90 to-transparent" />
          <div className="relative mx-auto flex max-w-7xl flex-col gap-6 px-4 py-20 sm:px-6 lg:py-28">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F84464]">
              <Sparkles className="size-3" /> Featured Blockbuster
            </div>
            <h1 className="max-w-3xl font-display text-5xl font-extrabold leading-tight text-white sm:text-6xl lg:text-7xl">
              {featured.title}
            </h1>
            <p className="max-w-2xl text-base text-slate-300 sm:text-lg">
              {featured.description}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/movie/$id"
                params={{ id: String(featured.id) }}
                className="rounded bg-[#F84464] px-6 py-3 font-display text-sm font-semibold uppercase tracking-wider text-white shadow-md transition hover:bg-[#F84464]/90 hover:scale-[1.01]"
              >
                Book Tickets
              </Link>
              <Link
                to="/movie/$id"
                params={{ id: String(featured.id) }}
                className="rounded border border-slate-400 bg-white/10 px-6 py-3 font-display text-sm font-semibold uppercase tracking-wider text-white transition hover:bg-white/20"
              >
                View Details
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Banner — using mock */}
      {usingMock && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs text-amber-800">
          <span className="font-semibold text-slate-700">[ DEV MODE ]</span> Backend at{" "}
          <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">{import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8082"}</code>{" "}
          unreachable — showing mock Hollywood data.
        </div>
      )}

      {/* Filters */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900">
            Recommended Movies
          </h2>
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search movies by title..."
              className="border-slate-200 bg-white pl-9 text-slate-900 focus-visible:ring-[#F84464]"
            />
          </div>
        </div>

        {genres.length > 0 && (
          <div className="mb-8 flex flex-wrap gap-2">
            <button
              onClick={() => setGenre(null)}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
                !genre
                  ? "border-[#F84464] bg-[#F84464] text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950"
              }`}
            >
              All Genres
            </button>
            {genres.map((g) => (
              <button
                key={g}
                onClick={() => setGenre(g)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
                  genre === g
                    ? "border-[#F84464] bg-[#F84464] text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-950"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        )}

        {isLoading ? (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] animate-pulse rounded-lg bg-slate-200" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}

        {filtered.length === 0 && !isLoading && (
          <p className="py-16 text-center text-slate-500">
            No movies match your criteria. Try adjusting the search filters.
          </p>
        )}
      </section>

      <footer className="bg-[#1F2533] border-t border-slate-800 py-10 text-center text-xs text-slate-400">
        <div className="mb-2 font-display text-sm font-bold text-white">CineReserve</div>
        <div>&copy; {new Date().getFullYear()} CineReserve. All rights reserved.</div>
      </footer>
    </div>
  );
}

function MovieCard({ movie }: { movie: MovieDTO }) {
  return (
    <Link
      to="/movie/$id"
      params={{ id: String(movie.id) }}
      className="group relative flex flex-col overflow-hidden rounded-lg bg-white shadow-sm border border-slate-100 transition duration-300 hover:shadow-md hover:-translate-y-0.5"
    >
      <div className="aspect-[2/3] overflow-hidden bg-slate-100">
        {movie.posterUrl ? (
          <img
            src={movie.posterUrl}
            alt={movie.title}
            loading="lazy"
            className="size-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="size-full bg-slate-200 flex items-center justify-center text-slate-400 text-xs">
            No Poster
          </div>
        )}
      </div>
      <div className="flex flex-col flex-1 p-3.5">
        <h3 className="font-display text-sm font-bold text-slate-800 leading-snug line-clamp-1 group-hover:text-[#F84464] transition">
          {movie.title}
        </h3>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <Clock className="size-3" /> {movie.durationMins}m
          </span>
          {movie.genres?.[0] && (
            <Badge variant="outline" className="border-slate-200 bg-slate-50 text-[10px] uppercase font-semibold text-slate-600">
              {movie.genres[0]}
            </Badge>
          )}
        </div>
      </div>
    </Link>
  );
}
