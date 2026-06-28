import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Calendar, Clock, MapPin, Ticket, X } from "lucide-react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/site-header";
import { getMyReservations, cancelReservation, ApiError } from "@/lib/api/client";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/my-tickets")({
  head: () => ({
    meta: [{ title: "My Tickets — CineReserve" }],
  }),
  component: MyTickets,
});

function MyTickets() {
  const qc = useQueryClient();
  const router = useRouter();
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["my-reservations"],
    queryFn: getMyReservations,
  });

  const cancel = useMutation({
    mutationFn: (id: number) => cancelReservation(id),
    onSuccess: () => {
      toast.success("Reservation cancelled");
      qc.invalidateQueries({ queryKey: ["my-reservations"] });
    },
    onError: (e) => toast.error(e instanceof ApiError ? e.message : "Cancel failed"),
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <SiteHeader />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <h1 className="mb-8 font-display text-2xl font-extrabold text-slate-900">My Tickets</h1>

        {isLoading && <p className="text-slate-500 py-10 text-center">Loading your tickets...</p>}
        {isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-6">
            <p className="text-red-800 text-sm font-semibold">
              {error instanceof ApiError ? error.message : "Failed to load reservations"}
            </p>
            <button onClick={() => router.invalidate()} className="mt-3 text-xs text-[#F84464] underline font-bold">
              Retry
            </button>
          </div>
        )}

        {data && data.length === 0 && (
          <div className="rounded-lg border border-dashed border-slate-200 bg-white p-12 text-center shadow-sm">
            <Ticket className="mx-auto mb-3 size-8 text-slate-400" />
            <p className="text-slate-500">No reservations yet.</p>
            <Link to="/" className="mt-3 inline-block text-sm text-[#F84464] font-semibold hover:underline">
              Browse movies &rarr;
            </Link>
          </div>
        )}

        <div className="space-y-4">
          {data?.map((r) => {
            const upcoming = new Date(r.startTime).getTime() > Date.now();
            const cancellable = upcoming && r.status === "CONFIRMED";
            return (
              <div
                key={r.id}
                className="flex flex-col gap-4 rounded-lg border border-slate-100 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-3">
                    <h3 className="font-display text-lg font-bold text-slate-800">{r.movieTitle}</h3>
                    <Badge
                      variant="outline"
                      className={
                        r.status === "CONFIRMED"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800 uppercase font-semibold text-[10px]"
                          : "border-red-200 bg-red-50 text-red-800 uppercase font-semibold text-[10px]"
                      }
                    >
                      {r.status}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="size-3 text-slate-400" /> {r.theatreName}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="size-3 text-slate-400" />
                      {new Date(r.startTime).toLocaleString([], {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="size-3 text-slate-400" />
                      Seats: <span className="text-slate-800 font-bold">{r.seatLabels.join(", ")}</span>
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-4 sm:flex-col sm:items-end">
                  <div className="font-display text-lg font-extrabold text-slate-800">
                    ${Number(r.totalAmount).toFixed(2)}
                  </div>
                  {cancellable && (
                    <button
                      onClick={() => cancel.mutate(r.id)}
                      disabled={cancel.isPending}
                      className="flex items-center gap-1 rounded border border-red-200 px-3 py-1.5 text-xs text-red-600 transition hover:bg-red-50 disabled:opacity-50 font-semibold"
                    >
                      <X className="size-3" /> Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
