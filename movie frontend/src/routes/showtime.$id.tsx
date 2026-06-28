import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { ArrowLeft, Ticket } from "lucide-react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/site-header";
import {
  getSeats,
  getShowtimes,
  createReservation,
  type SeatResponse,
  ApiError,
} from "@/lib/api/client";
import { useAuth } from "@/lib/auth/context";

export const Route = createFileRoute("/showtime/$id")({
  head: () => ({ meta: [{ title: "Select seats — CineReserve" }] }),
  component: ShowtimePage,
});

function ShowtimePage() {
  const { id } = Route.useParams();
  const showtimeId = Number(id);
  const qc = useQueryClient();
  const auth = useAuth();
  const navigate = useNavigate();

  const [selected, setSelected] = useState<Set<number>>(new Set());

  const { data: seatsData, isLoading, refetch } = useQuery({
    queryKey: ["seats", showtimeId],
    queryFn: () => getSeats(showtimeId),
  });
  const seats = seatsData?.seats ?? [];

  // Pull showtime metadata by scanning known movies' showtimes
  const { data: stData } = useQuery({
    queryKey: ["all-showtimes-lookup"],
    queryFn: async () => null,
  });

  const showtime = useMemo(() => {
    const all = qc
      .getQueriesData<Awaited<ReturnType<typeof getShowtimes>>>({ queryKey: ["showtimes"] })
      .flatMap(([, v]) => v?.showtimes ?? []);
    return all.find((st) => st.id === showtimeId) ?? null;
  }, [qc, showtimeId, stData]);

  const grouped = useMemo(() => {
    const map = new Map<string, SeatResponse[]>();
    for (const s of seats) {
      if (!map.has(s.rowLabel)) map.set(s.rowLabel, []);
      map.get(s.rowLabel)!.push(s);
    }
    for (const row of map.values()) row.sort((a, b) => a.seatNumber - b.seatNumber);
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [seats]);

  const totalPrice = showtime ? selected.size * showtime.ticketPrice : 0;

  const reserve = useMutation({
    mutationFn: () =>
      createReservation({ showtimeId, seatIds: Array.from(selected) }),
    onSuccess: (r) => {
      toast.success(`Reservation confirmed! Seats: ${r.seatLabels.join(", ")}`);
      setSelected(new Set());
      qc.invalidateQueries({ queryKey: ["seats", showtimeId] });
      qc.invalidateQueries({ queryKey: ["my-reservations"] });
      navigate({ to: "/my-tickets" });
    },
    onError: (e) => {
      toast.error(e instanceof ApiError ? e.message : "Reservation failed");
      refetch();
    },
  });

  function toggleSeat(seat: SeatResponse) {
    if (seat.status !== "AVAILABLE") return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(seat.id)) next.delete(seat.id);
      else next.add(seat.id);
      return next;
    });
  }

  function onReserve() {
    if (!auth.isAuthenticated) {
      navigate({ to: "/auth", search: { redirect: `/showtime/${id}` } });
      return;
    }
    if (selected.size === 0) {
      toast.error("Select at least one seat");
      return;
    }
    reserve.mutate();
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <SiteHeader />
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <Link to="/" className="mb-4 inline-flex items-center gap-2 text-sm text-slate-500 hover:text-[#F84464]">
          <ArrowLeft className="size-4" /> Back to movies
        </Link>

        {showtime ? (
          <div className="mb-8">
            <h1 className="font-display text-2xl font-extrabold text-slate-900">{showtime.movieTitle}</h1>
            <p className="text-sm text-slate-500 mt-1">
              {showtime.theatreName} &bull; {new Date(showtime.startTime).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
            </p>
          </div>
        ) : (
          <h1 className="mb-8 font-display text-2xl font-extrabold text-slate-900">Select Seats</h1>
        )}

        {/* Screen */}
        <div className="mx-auto mb-10 max-w-xl">
          <div className="h-1 bg-slate-300 rounded-full shadow-sm" />
          <p className="mt-2 text-center text-[10px] uppercase tracking-[0.4em] text-slate-400 font-bold">
            All eyes this way (Screen)
          </p>
        </div>

        {isLoading ? (
          <p className="text-center text-slate-500 py-10">Loading seat layout...</p>
        ) : (
          <div className="mx-auto max-w-3xl space-y-2 overflow-x-auto pb-4">
            {grouped.map(([row, rowSeats]) => (
              <div key={row} className="flex items-center justify-center gap-1.5 min-w-[500px]">
                <span className="w-6 text-center font-display text-xs font-bold text-slate-400">{row}</span>
                <div className="flex flex-1 justify-center gap-1.5">
                  {rowSeats.map((s) => {
                    const isSel = selected.has(s.id);
                    const isReserved = s.status !== "AVAILABLE";
                    const isPremium = s.category === "PREMIUM";
                    return (
                      <button
                        key={s.id}
                        onClick={() => toggleSeat(s)}
                        disabled={isReserved}
                        title={`${row}${s.seatNumber} • ${s.category}`}
                        className={`size-7 rounded-t border text-[10px] font-semibold transition sm:size-8 ${
                          isReserved
                            ? "cursor-not-allowed border-slate-200 bg-slate-200 text-slate-400"
                            : isSel
                              ? "border-[#F84464] bg-[#F84464] text-white shadow-sm"
                              : isPremium
                                ? "border-amber-300 bg-amber-50 hover:border-amber-400 text-amber-800"
                                : "border-slate-200 bg-white hover:border-slate-400 text-slate-700"
                        }`}
                      >
                        {s.seatNumber}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Legend */}
        <div className="mt-8 flex flex-wrap justify-center gap-6 text-xs font-medium text-slate-500">
          <LegendDot className="border-slate-200 bg-white" label="Standard" />
          <LegendDot className="border-amber-300 bg-amber-50" label="Premium" />
          <LegendDot className="border-[#F84464] bg-[#F84464]" label="Selected" />
          <LegendDot className="border-slate-200 bg-slate-200" label="Sold" />
        </div>

        {/* Booking summary */}
        <div className="sticky bottom-4 mt-10 rounded-lg border border-slate-150 bg-white p-5 shadow-lg">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs uppercase tracking-wider text-slate-500 font-bold">Selected Seats</div>
              <div className="font-display text-lg font-extrabold text-slate-800">
                {selected.size} {selected.size === 1 ? "seat" : "seats"}
                {showtime && (
                  <span className="ml-3 text-[#F84464]">
                    ${totalPrice.toFixed(2)}
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={onReserve}
              disabled={reserve.isPending || selected.size === 0}
              className="flex items-center justify-center gap-2 rounded bg-[#F84464] px-6 py-3 font-display text-sm font-bold uppercase tracking-wider text-white shadow transition hover:bg-[#F84464]/90 disabled:opacity-50 hover:scale-[1.01]"
            >
              <Ticket className="size-4" />
              {reserve.isPending ? "Reserving..." : auth.isAuthenticated ? "Book Tickets" : "Sign in to Book"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function LegendDot({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={`size-4 rounded-t border ${className}`} />
      {label}
    </span>
  );
}
