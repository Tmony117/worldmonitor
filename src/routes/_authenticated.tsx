import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { getAuthSync } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: ({ location }) => {
    if (typeof window === "undefined") return;
    const user = getAuthSync();
    if (!user) {
      throw redirect({ to: "/login", search: { redirect: location.href } as never });
    }
  },
  component: () => <Outlet />,
});
