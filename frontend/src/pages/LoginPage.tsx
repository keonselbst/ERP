import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCsrfToken } from "../shared/csrf";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export function LoginPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onLogin() {
    setError(null);
    setLoading(true);
    try {
      // Force CSRF cookie to exist.
      await fetch(`${API_BASE}/api/v1/auth/csrf/`, { credentials: "include" });
      const csrf = getCsrfToken();

      const res = await fetch(`${API_BASE}/api/v1/auth/login/`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "X-CSRFToken": csrf } : {}),
        },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || "Ошибка входа");
        return;
      }

      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-0px)] items-center justify-center p-6">
      <div className="w-full max-w-md rounded-xl border border-discord-border bg-discord-panel p-6">
        <div className="text-lg font-semibold text-neutral-100">Вход</div>
        <div className="mt-1 text-sm text-neutral-400">Авторизация сотрудника (login/password)</div>

        <div className="mt-5 space-y-3">
          <label className="space-y-1 block">
            <div className="text-xs text-neutral-400">Логин</div>
            <input
              value={username}
              onChange={(ev) => setUsername(ev.target.value)}
              className="w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm text-neutral-100"
            />
          </label>

          <label className="space-y-1 block">
            <div className="text-xs text-neutral-400">Пароль</div>
            <input
              type="password"
              value={password}
              onChange={(ev) => setPassword(ev.target.value)}
              className="w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm text-neutral-100"
            />
          </label>

          {error && (
            <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
              {error}
            </div>
          )}

          <button
            onClick={() => void onLogin()}
            disabled={loading || !username || !password}
            className="w-full rounded-md bg-discord-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Вход..." : "Войти"}
          </button>
        </div>
      </div>
    </div>
  );
}

