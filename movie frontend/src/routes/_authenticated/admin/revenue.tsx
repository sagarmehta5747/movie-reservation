import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";

import { getRevenueReport, ApiError } from "@/lib/api/client";

export const Route = createFileRoute("/_authenticated/admin/revenue")({
  component: AdminRevenue,
});

function AdminRevenue() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["revenue"],
    queryFn: getRevenueReport,
  });

  const totalRevenue = data?.reduce((acc, r) => acc + Number(r.totalRevenue), 0) ?? 0;
  const totalReservations = data?.reduce((acc, r) => acc + Number(r.reservationCount), 0) ?? 0;

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">Revenue Report</h2>

      {error && <p className="text-destructive text-sm">{error instanceof ApiError ? error.message : "Failed to load"}</p>}
      {isLoading && <p className="text-muted-foreground">Loading...</p>}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Total Revenue</div>
              <div className="mt-1 font-display text-3xl font-black text-[#F84464]">
                ${totalRevenue.toFixed(2)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Reservations</div>
              <div className="mt-1 font-display text-3xl font-black text-emerald-600">
                {totalReservations}
              </div>
            </div>
            <div className="rounded-xl border border-border/60 bg-gradient-card p-5">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">Showtimes</div>
              <div className="mt-1 font-display text-3xl font-black">{data.length}</div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border/60">
            <table className="w-full text-sm">
              <thead className="border-b border-border/60 bg-card/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="p-3 text-left">Movie</th>
                  <th className="p-3 text-left">Theatre</th>
                  <th className="p-3 text-left">When</th>
                  <th className="p-3 text-left">Capacity</th>
                  <th className="p-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {data.map((r) => (
                  <tr key={r.showtimeId} className="border-b border-border/40">
                    <td className="p-3 font-medium">{r.movieTitle}</td>
                    <td className="p-3 text-muted-foreground">{r.theatreName}</td>
                    <td className="p-3 text-xs text-muted-foreground">
                      {new Date(r.startTime).toLocaleString()}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded bg-muted">
                          <div
                            className="h-full bg-[#F84464] rounded-full"
                            style={{ width: `${Math.min(100, r.capacityPercentage)}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {r.reservationCount}/{r.theatreCapacity}
                        </span>
                      </div>
                    </td>
                    <td className="p-3 text-right font-display font-bold text-[#F84464]">
                      ${Number(r.totalRevenue).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

