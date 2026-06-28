import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Clock, Calendar, Ticket } from "lucide-react";

import { getMovie, getShowtimes } from "@/lib/api/client";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/movie/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Movie Details — CineReserve` },
      { name: "description", content: "Book tickets, view showtimes and see movie details on CineReserve." },
    ],
  }),
  component: MoviePage,
  notFoundComponent: () => (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-900">
      <p className="text-slate-500">Movie not found.</p>
    </div>
  ),
  errorComponent: ({ reset }) => {
    const router = useRouter();
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="rounded bg-[#F84464] px-4 py-2 text-white font-semibold shadow"
        >
          Retry
        </button>
      </div>
    );
  },
});

function MoviePage() {
  const { id } = Route.useParams();
  const movieId = Number(id);

  const { data: movieData, isLoading } = useQuery({
    queryKey: ["movie", movieId],
    queryFn: () => getMovie(movieId),
  });

  const { data: showtimesData } = useQuery({
    queryKey: ["showtimes", movieId],
    queryFn: () => getShowtimes(movieId),
  });

  const movie = movieData?.movie;
  const showtimes = showtimesData?.showtimes ?? [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <SiteHeader />
        <div className="mx-auto max-w-7xl animate-pulse px-4 py-16">
          <div className="h-96 rounded-lg bg-slate-200" />
        </div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-slate-50">
        <SiteHeader />
        <div className="mx-auto max-w-7xl px-4 py-16 text-center">
          <p className="text-slate-500">Movie not found.</p>
          <Link to="/" className="mt-4 inline-block text-[#F84464] font-semibold hover:underline">
            &larr; Back to browse
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <SiteHeader />

      {/* Hero backdrop */}
      <section className="relative overflow-hidden bg-slate-900 text-white">
        <div
          className="absolute inset-0 opacity-20 blur-2xl"
          style={{
            backgroundImage: movie.posterUrl ? `url(${movie.posterUrl})` : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/90 to-transparent" />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-16">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            <ArrowLeft className="size-4" /> Back to browse
          </Link>

          <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
            <div className="overflow-hidden rounded-lg shadow-lg border border-slate-700 bg-slate-800">
              {movie.posterUrl ? (
                <img
                  src={movie.posterUrl}
                  alt={movie.title}
                  className="aspect-[2/3] w-full object-cover"
                />
              ) : (
                <div className="aspect-[2/3] w-full bg-slate-800 flex items-center justify-center text-slate-400">
                  No Poster
                </div>
              )}
            </div>

            <div className="flex flex-col justify-center gap-4">
              <div className="flex flex-wrap gap-2">
                {movie.genres?.map((g) => (
                  <Badge
                    key={g}
                    variant="outline"
                    className="border-slate-700 bg-white/5 text-slate-300 uppercase text-[10px] font-bold tracking-wider"
                  >
                    {g}
                  </Badge>
                ))}
              </div>

              <h1 className="font-display text-4xl font-extrabold leading-tight text-white sm:text-5xl">
                {movie.title}
              </h1>

              <div className="flex flex-wrap items-center gap-6 text-sm text-slate-300">
                <span className="flex items-center gap-2">
                  <Clock className="size-4 text-[#F84464]" />
                  {movie.durationMins} min
                </span>
                {movie.createdAt && (
                  <span className="flex items-center gap-2">
                    <Calendar className="size-4 text-[#F84464]" />
                    Released: {new Date(movie.createdAt).toLocaleDateString()}
                  </span>
                )}
              </div>

              {movie.description && (
                <p className="max-w-3xl text-sm text-slate-300 leading-relaxed">
                  {movie.description}
                </p>
              )}

              <div className="mt-4">
                <button
                  className="rounded bg-[#F84464] px-6 py-3 font-display text-sm font-semibold uppercase tracking-wider text-white shadow transition hover:bg-[#F84464]/95 hover:scale-[1.01]"
                  onClick={() => {
                    document.getElementById("showtimes")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  See Showtimes
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Showtimes */}
      <section id="showtimes" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h2 className="mb-6 font-display text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
          <span className="h-6 w-1 rounded bg-[#F84464]" /> Showtimes
        </h2>

        {showtimes.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 bg-white p-12 text-center shadow-sm">
            <Ticket className="mx-auto mb-3 size-8 text-slate-400" />
            <p className="text-slate-500">
              No showtimes available yet. Check back soon.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {showtimes.map((st) => (
              <Link
                key={st.id}
                to="/showtime/$id"
                params={{ id: String(st.id) }}
                className="block rounded-lg border border-slate-100 bg-white p-5 shadow-sm transition hover:border-[#F84464] hover:shadow"
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-[#F84464]">
                  {st.theatreName}
                </div>
                <div className="mt-1 font-display text-lg font-bold text-slate-800">
                  {new Date(st.startTime).toLocaleString([], {
                    weekday: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                    month: "short",
                    day: "numeric",
                  })}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-50 pt-3">
                  <span className="text-sm text-slate-500">
                    Ticket: ${Number(st.ticketPrice).toFixed(2)}
                  </span>
                  <span className="font-display text-xs font-bold uppercase tracking-wider text-[#F84464] hover:underline">
                    Book &rarr;
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
