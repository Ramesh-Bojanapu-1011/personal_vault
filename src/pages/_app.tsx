import LoadingScreen from "@/components/LoadingScreen";
import { AuthProvider } from "@/context/AuthContext";
import withAuth from "@/lib/withAuth";
import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { useRouter } from "next/router";
import { Suspense } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const PUBLIC_PATHS = [
  "/",
  "/about",
  "/login",
  "/register",
  "/api/hello",
  "/sitemap.xml",
  "/robots.txt",
];

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const path = router.pathname;
  const isPublic =
    PUBLIC_PATHS.includes(path) ||
    path.startsWith("/_next") ||
    path.startsWith("/api/");

  const Protected = isPublic ? Component : withAuth(Component as any);
  return (
    <AuthProvider>
      <Suspense fallback={<LoadingScreen />}>
        <Protected {...pageProps} />
      </Suspense>
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        className="custom-toast-container"
        toastClassName="custom-toast"
      />
    </AuthProvider>
  );
}
