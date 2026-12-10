"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

type Props = { children: React.ReactNode };

export default function AuthLayout({ children }: Props) {
  const router = useRouter();

  useEffect(() => {
    // Refresh the router cache so the proxy re-checks the auth cookies
    // (prevents stale pages after login/logout, e.g. on Vercel).
    router.refresh();
  }, [router]);

  return children;
}
