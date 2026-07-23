import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  type ReactNode,
} from "react";

export type AuthUser = {
  email: string;
  fullName: string;
  phone_number: string;
};

type AuthState = {
  status: "loading" | "authenticated" | "unauthenticated";
  user: AuthUser | null;
};

type AuthAction =
  | { type: "CHECK_STARTED" }
  | { type: "AUTHENTICATED"; user: AuthUser }
  | { type: "UNAUTHENTICATED" };

type AuthContextValue = AuthState & {
  refreshAuth: () => Promise<boolean>;
};

const initialState: AuthState = {
  status: "loading",
  user: null,
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "CHECK_STARTED":
      return { ...state, status: "loading" };
    case "AUTHENTICATED":
      return { status: "authenticated", user: action.user };
    case "UNAUTHENTICATED":
      return { status: "unauthenticated", user: null };
    default:
      return state;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  const refreshAuth = useCallback(async () => {
    if (typeof window === "undefined") return false;

    const token = localStorage.getItem("token");
    if (!token) {
      dispatch({ type: "UNAUTHENTICATED" });
      return false;
    }

    dispatch({ type: "CHECK_STARTED" });
    try {
      const response = await fetch("/api/auth/check", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        localStorage.removeItem("token");
        dispatch({ type: "UNAUTHENTICATED" });
        return false;
      }

      dispatch({ type: "AUTHENTICATED", user: data.user });
      return true;
    } catch {
      dispatch({ type: "UNAUTHENTICATED" });
      return false;
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  return (
    <AuthContext.Provider value={{ ...state, refreshAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
