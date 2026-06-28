import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, User as UserIcon } from "lucide-react";

import { useAuth } from "@/lib/auth/context";

export function SiteHeader() {
  const { user, isAuthenticated, isAdmin, hydrated, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-[#1F2533] text-white shadow-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="font-display text-xl font-extrabold tracking-tight">
            <span className="text-[#F84464]">Cine</span>
            <span className="text-white">Reserve</span>
          </span>
          <span className="hidden text-xs text-slate-400 sm:inline">| Ticket Booking</span>
        </Link>

        <nav className="flex items-center gap-5 text-sm">
          <Link
            to="/"
            className="text-slate-300 transition hover:text-white"
            activeProps={{ className: "text-[#F84464] font-semibold" }}
          >
            Browse
          </Link>
          {hydrated && isAuthenticated && (
            <Link
              to="/my-tickets"
              className="text-slate-300 transition hover:text-white"
              activeProps={{ className: "text-[#F84464] font-semibold" }}
            >
              My Tickets
            </Link>
          )}
          {hydrated && isAdmin && (
            <Link
              to="/admin/movies"
              className="text-slate-300 transition hover:text-white"
              activeProps={{ className: "text-[#F84464] font-semibold" }}
            >
              Admin
            </Link>
          )}

          {hydrated && isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-1.5 text-xs text-slate-300 sm:flex">
                <UserIcon className="size-3 text-slate-400" />
                {user?.name}
                {isAdmin && (
                  <span className="rounded border border-[#F84464] bg-[#F84464]/10 px-1.5 py-0.5 text-[10px] uppercase text-[#F84464] font-bold">
                    admin
                  </span>
                )}
              </span>
              <button
                onClick={() => {
                  logout();
                  navigate({ to: "/" });
                }}
                className="flex items-center gap-1.5 text-xs text-slate-400 transition hover:text-red-400"
              >
                <LogOut className="size-3" /> Logout
              </button>
            </div>
          ) : hydrated ? (
            <Link
              to="/auth"
              className="rounded bg-[#F84464] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#F84464]/90"
            >
              Sign In
            </Link>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
