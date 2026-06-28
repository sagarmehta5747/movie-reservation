import { createFileRoute, Navigate, Outlet } from "@tanstack/react-router";

import { useAuth } from "@/lib/auth/context";

export const Route = createFileRoute("/_authenticated")({
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { hydrated, isAuthenticated } = useAuth();

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-[#F84464] border-t-transparent" />
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/auth" search={{ redirect: window.location.pathname }} />;
  }
  return <Outlet />;
}
