import React, { useEffect } from "react";
import { useRouter } from "next/router";
import LoadingScreen from "@/components/LoadingScreen";
import { useAuth } from "@/context/AuthContext";

export default function withAuth<P extends Record<string, unknown> = {}>(
  WrappedComponent: React.ComponentType<P>,
): React.ComponentType<P> {
  const Protected: React.FC<P> = (props: P) => {
    const router = useRouter();
    const { status } = useAuth();

    useEffect(() => {
      if (status === "unauthenticated") router.replace("/login");
    }, [router, status]);

    if (status !== "authenticated") return <LoadingScreen />;
    return <WrappedComponent {...props} />;
  };

  // preserve display name
  const name =
    WrappedComponent.displayName || WrappedComponent.name || "Component";
  Protected.displayName = `withAuth(${name})`;

  return Protected;
}
