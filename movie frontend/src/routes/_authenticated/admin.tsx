import { createFileRoute, Link, Navigate, Outlet } from "@tanstack/react-router";

import { useAuth } from "@/lib/auth/context";
import { SiteHeader } from "@/components/site-header";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const { isAdmin, hydrated } = useAuth();
  if (!hydrated) return null;
  if (!isAdmin) return <Navigate to="/" />;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <SiteHeader />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h1 className="mb-2 font-display text-2xl font-extrabold text-slate-900">Admin Console</h1>
        <p className="mb-6 text-sm text-slate-500">
          Manage movies, showtimes, reservations, and revenue reports.
        </p>
        <nav className="mb-8 flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { to: "/admin/movies", label: "Movies" },
            { to: "/admin/showtimes", label: "Showtimes" },
            { to: "/admin/reservations", label: "Reservations" },
            { to: "/admin/revenue", label: "Revenue" },
          ].map((t) => (
            <Link
              key={t.to}
              to={t.to}
              className="rounded px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-[#F84464]"
              activeProps={{
                className: "rounded px-4 py-2 text-sm font-bold bg-[#F84464] text-white shadow-sm",
              }}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <Outlet />
      </div>
    </div>
  );
}

