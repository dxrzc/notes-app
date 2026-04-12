import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
  type FormEvent,
} from "react";
import { useNavigate, Navigate } from "react-router-dom";
import {
  login as apiLogin,
  register as apiRegister,
  extractErrorMessage,
} from "./api";
import type { User } from "./types";

const TOKEN_KEY = "token";
const USER_KEY = "user";

const VALIDATION = {
  USERNAME_MIN: 5,
  USERNAME_MAX: 16,
  USERNAME_REGEX: /^[a-z0-9_]+$/,
  PASSWORD_MIN: 8,
  PASSWORD_MAX: 128,
} as const;

const MESSAGES = {
  USERNAME_INVALID: `Username must be ${VALIDATION.USERNAME_MIN}-${VALIDATION.USERNAME_MAX} characters (lowercase letters, numbers, underscores)`,
  PASSWORD_INVALID: `Password must be ${VALIDATION.PASSWORD_MIN}-${VALIDATION.PASSWORD_MAX} characters`,
  LOGIN_TITLE: "Sign in to your account",
  REGISTER_TITLE: "Create a new account",
  LOGIN_BUTTON: "Sign in",
  REGISTER_BUTTON: "Create account",
  SWITCH_TO_REGISTER: "Don't have an account? Register",
  SWITCH_TO_LOGIN: "Already have an account? Sign in",
} as const;

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

function loadStoredUser(): User | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(loadStoredUser);

  const isAuthenticated = !!user && !!localStorage.getItem(TOKEN_KEY);

  const handleAuthResponse = useCallback(
    (data: { user: User; token: string }) => {
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      setUser(data.user);
    },
    [],
  );

  const login = useCallback(
    async (username: string, password: string) => {
      const data = await apiLogin(username, password);
      handleAuthResponse(data);
    },
    [handleAuthResponse],
  );

  const register = useCallback(
    async (username: string, password: string) => {
      const data = await apiRegister(username, password);
      handleAuthResponse(data);
    },
    [handleAuthResponse],
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function AuthPage() {
  const { isAuthenticated, login, register } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  function validateRegisterFields(): string | null {
    if (
      username.length < VALIDATION.USERNAME_MIN ||
      username.length > VALIDATION.USERNAME_MAX ||
      !VALIDATION.USERNAME_REGEX.test(username)
    ) {
      return MESSAGES.USERNAME_INVALID;
    }
    if (
      password.length < VALIDATION.PASSWORD_MIN ||
      password.length > VALIDATION.PASSWORD_MAX
    ) {
      return MESSAGES.PASSWORD_INVALID;
    }
    return null;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!isLogin) {
      const validationError = validateRegisterFields();
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    setLoading(true);
    try {
      if (isLogin) {
        await login(username, password);
      } else {
        await register(username, password);
      }
      navigate("/", { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setIsLogin((prev) => !prev);
    setError("");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-gray-900 text-center mb-6">
          {isLogin ? MESSAGES.LOGIN_TITLE : MESSAGES.REGISTER_TITLE}
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-lg shadow">
          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded" role="alert">
              {error}
            </p>
          )}

          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
              className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete={isLogin ? "current-password" : "new-password"}
              className="w-full border border-gray-300 rounded px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading
              ? "Loading..."
              : isLogin
                ? MESSAGES.LOGIN_BUTTON
                : MESSAGES.REGISTER_BUTTON}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          <button
            type="button"
            onClick={switchMode}
            className="text-blue-600 hover:underline"
          >
            {isLogin ? MESSAGES.SWITCH_TO_REGISTER : MESSAGES.SWITCH_TO_LOGIN}
          </button>
        </p>
      </div>
    </div>
  );
}
