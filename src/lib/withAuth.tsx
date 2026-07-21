import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function withAuth<P extends Record<string, unknown> = {}>(
  WrappedComponent: React.ComponentType<P>,
): React.ComponentType<P> {
  const Protected: React.FC<P> = (props: P) => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      let mounted = true;
      const check = async () => {
        if (typeof window === "undefined") return;
        const token = localStorage.getItem("token");
        if (!token) {
          router.replace("/login");
          return;
        }

        try {
          const res = await fetch("/api/auth/check", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!mounted) return;
          if (res.ok) {
            setLoading(false);
          } else if (res.status === 401) {
            // invalid or expired token — remove and redirect to login
            localStorage.removeItem("token");
            router.replace("/login");
          } else {
            // non-auth error (server hiccup) — keep token and allow optimistic access
            console.warn("Auth check returned non-OK status:", res.status);
            setLoading(false);
          }
        } catch (e) {
          // network or transient error — do not remove the token; allow page to render
          console.error("Auth check failed (network?):", e);
          setLoading(false);
        }
      };

      check();
      return () => {
        mounted = false;
      };
    }, [router]);

    if (loading) return null;
    return <WrappedComponent {...props} />;
  };

  // preserve display name
  const name =
    WrappedComponent.displayName || WrappedComponent.name || "Component";
  Protected.displayName = `withAuth(${name})`;

  return Protected;
}
