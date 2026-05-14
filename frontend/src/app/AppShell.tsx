import { PropsWithChildren, useEffect, useMemo, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import clsx from "clsx";
import { getCsrfToken } from "../shared/csrf";

type NavGroup = {
  title: string;
  items: Array<{
    to: string;
    label: string;
    badgeKey?: "employees" | "materials";
  }>;
};

const navGroups: NavGroup[] = [
  {
    title: "Обзор",
    items: [{ to: "/dashboard", label: "Дашборд" }],
  },
  {
    title: "Персонал",
    items: [
      { to: "/employees", label: "Сотрудники", badgeKey: "employees" },
      { to: "/departments", label: "Отделы" },
    ],
  },
  {
    title: "Финансы",
    items: [
      { to: "/finance", label: "Бюджет и затраты" },
      { to: "/warehouse", label: "Материалы", badgeKey: "materials" },
    ],
  },
  {
    title: "Активы",
    items: [
      { to: "/docs", label: "Документация" },
      { to: "/models3d", label: "3D‑модели" },
    ],
  },
];

export function AppShell({ children }: PropsWithChildren) {
  const [me, setMe] = useState<{
    user: { username: string; email: string };
    employee: {
      id: number;
      full_name: string;
      position: string;
      department?: number | null;
      department_name?: string | null;
      personal_uid?: string | null;
      phone?: string;
    };
  } | null>(null);

  const location = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const [addInfo, setAddInfo] = useState<{ open: boolean; message: string }>({ open: false, message: "" });
  const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";
  const [navCounts, setNavCounts] = useState<{ employees?: number; materials?: number }>({});
  const [searchQuery, setSearchQuery] = useState("");
  const searchDebounceRef = useRef<number | null>(null);

  useEffect(() => {
    async function loadMe() {
      try {
        // Ensure CSRF cookie exists for any subsequent POST from SPA.
        await fetch(`${API_BASE}/api/v1/auth/csrf/`, { credentials: "include" });

        const res = await fetch(`${API_BASE}/api/v1/employees/me/`, { credentials: "include" });
        if (!res.ok) return;
        const data = await res.json();
        setMe(data);
      } catch {
        // ignore in MVP
      }
    }
    void loadMe();
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function loadCounts() {
      try {
        const [empRes, matRes] = await Promise.all([
          fetch(`${API_BASE}/api/v1/employees/manage/`, { credentials: "include" }),
          fetch(`${API_BASE}/api/v1/materials/materials/`, { credentials: "include" }),
        ]);

        const next: { employees?: number; materials?: number } = {};

        if (empRes.ok) {
          const data = await empRes.json().catch(() => null);
          if (typeof data?.count === "number") next.employees = data.count;
          else if (Array.isArray(data?.results)) next.employees = data.results.length;
        }

        if (matRes.ok) {
          const data = await matRes.json().catch(() => null);
          if (typeof data?.count === "number") next.materials = data.count;
          else if (Array.isArray(data?.results)) next.materials = data.results.length;
        }

        if (!cancelled) setNavCounts(next);
      } catch {
        // ignore in MVP
      }
    }
    void loadCounts();
    return () => {
      cancelled = true;
    };
  }, [API_BASE]);

  const initials = useMemo(() => {
    const name = me?.employee?.full_name || me?.user?.username || "";
    const parts = name.split(" ").filter(Boolean);
    const a = parts[0]?.[0] ?? "";
    const b = parts[1]?.[0] ?? "";
    return (a + b).toUpperCase() || "U";
  }, [me]);

  return (
    <div className="h-full bg-discord-bg">
      <div className="flex h-full">
        <aside className="flex w-64 flex-col border-r border-discord-border bg-discord-panel p-3">
          <div className="flex items-center gap-2 px-2 py-2">
            <div className="h-8 w-8 rounded-lg bg-discord-accent" />
            <div className="leading-tight">
              <div className="text-sm font-semibold">CorpBase</div>
              <div className="text-xs text-neutral-400">ERP v0.1</div>
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {navGroups.map((group) => (
              <div key={group.title}>
                <div className="px-3 text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                  {group.title}
                </div>
                <div className="mt-2 space-y-1">
                  {group.items.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        clsx(
                          "flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm text-neutral-300 hover:bg-discord-panel2 hover:text-neutral-100",
                          isActive && "bg-neutral-800/40 text-neutral-100"
                        )
                      }
                    >
                      <span className="min-w-0 truncate">{item.label}</span>
                      {item.badgeKey && typeof (navCounts as any)[item.badgeKey] === "number" && (
                        <span className="glass-pill">
                          {(navCounts as any)[item.badgeKey]}
                        </span>
                      )}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-auto border-t border-discord-border pt-3">
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="flex w-full items-center gap-3 rounded-lg bg-discord-panel2 px-3 py-2 text-left hover:bg-discord-panel2/70"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-800 text-xs font-semibold text-neutral-100">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-neutral-100">
                  {me?.employee?.full_name ?? "Не авторизован"}
                </div>
                <div className="truncate text-xs text-neutral-400">
                  {me?.employee?.position
                    ? me.employee.position
                    : "Должность не указана"}
                </div>
                {me?.employee?.personal_uid && (
                  <div className="truncate text-[11px] text-neutral-500">
                    UID: {String(me.employee.personal_uid).slice(0, 8)}…
                  </div>
                )}
              </div>
            </button>
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-discord-border bg-discord-panel px-4 py-3">
            <div className="text-sm font-semibold">CorpBase ERP</div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  placeholder="Поиск..."
                  value={searchQuery}
                  onChange={(ev) => {
                    const next = ev.target.value;
                    setSearchQuery(next);
                    if (searchDebounceRef.current) window.clearTimeout(searchDebounceRef.current);
                    searchDebounceRef.current = window.setTimeout(() => {
                      window.dispatchEvent(new CustomEvent("erp:search", { detail: { query: next } }));
                    }, 150);
                  }}
                  className="w-72 rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-discord-accent/60"
                />
              </div>
              <button
                onClick={() => {
                  if (location.pathname.startsWith("/employees")) {
                    window.dispatchEvent(new CustomEvent("erp:add:employee"));
                    return;
                  }
                  if (location.pathname.startsWith("/departments")) {
                    window.dispatchEvent(new CustomEvent("erp:add:department"));
                    return;
                  }
                  if (location.pathname.startsWith("/models3d")) {
                    window.dispatchEvent(new CustomEvent("erp:add:model3d"));
                    return;
                  }
                  setAddInfo({
                    open: true,
                    message: "В этом разделе добавление пока в разработке. Позже добавим форму создания объектов.",
                  });
                }}
                className="rounded-md bg-discord-accent px-3 py-2 text-sm font-medium text-white hover:opacity-90"
              >
                + Добавить
              </button>
            </div>
          </header>

          <div className="min-w-0 flex-1 overflow-auto p-4">{children}</div>
        </main>
      </div>

      {profileOpen && me && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xl rounded-xl border border-discord-border bg-discord-panel">
            <div className="flex items-center justify-between border-b border-discord-border px-4 py-3">
              <div className="text-sm font-semibold">Профиль сотрудника</div>
              <button
                onClick={() => setProfileOpen(false)}
                className="rounded-md px-2 py-1 text-sm text-neutral-300 hover:bg-discord-panel2"
              >
                Закрыть
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
              <div className="rounded-lg border border-discord-border bg-discord-panel2 p-3 text-sm">
                <div className="text-xs text-neutral-400">Employee ID</div>
                <div className="mt-1 font-mono text-neutral-100">
                  {me.employee.id ?? "—"}
                </div>
              </div>

              <div className="rounded-lg border border-discord-border bg-discord-panel2 p-3 text-sm">
                <div className="text-xs text-neutral-400">Department ID</div>
                <div className="mt-1 font-mono text-neutral-100">
                  {me.employee.department ?? "—"}
                </div>
              </div>

              <div className="rounded-lg border border-discord-border bg-discord-panel2 p-3 text-sm">
                <div className="text-xs text-neutral-400">UID</div>
                <div className="mt-1 font-mono text-neutral-100">
                  {me.employee.personal_uid ?? "—"}
                </div>
              </div>

              <div className="rounded-lg border border-discord-border bg-discord-panel2 p-3 text-sm md:col-span-2">
                <div className="text-xs text-neutral-400">ФИО</div>
                <div className="mt-1 text-neutral-100">{me.employee.full_name}</div>
                <div className="mt-1 text-xs text-neutral-400">
                  Должность: {me.employee.position ?? "—"}
                  {me.employee.department_name ? ` • Отдел: ${me.employee.department_name}` : ""}
                </div>
              </div>

              <div className="rounded-lg border border-discord-border bg-discord-panel2 p-3 text-sm">
                <div className="text-xs text-neutral-400">Email</div>
                <div className="mt-1 font-semibold text-neutral-100">
                  {me.user.email ?? "—"}
                </div>
              </div>

              <div className="rounded-lg border border-discord-border bg-discord-panel2 p-3 text-sm">
                <div className="text-xs text-neutral-400">Телефон</div>
                <div className="mt-1 font-semibold text-neutral-100">
                  {me.employee.phone ?? "—"}
                </div>
              </div>

              <div className="md:col-span-2 flex justify-end">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const csrf = getCsrfToken();
                      await fetch(`${API_BASE}/api/v1/auth/logout/`, {
                        method: "POST",
                        credentials: "include",
                        headers: {
                          ...(csrf ? { "X-CSRFToken": csrf } : {}),
                        },
                      });
                    } finally {
                      window.location.href = "/login";
                    }
                  }}
                  className="rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm text-neutral-100 hover:bg-neutral-800/40"
                >
                  Выйти из профиля
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {addInfo.open && (
        <div className="fixed inset-0 z-80 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xl rounded-xl border border-discord-border bg-discord-panel">
            <div className="flex items-center justify-between border-b border-discord-border px-4 py-3">
              <div className="text-sm font-semibold">Добавление</div>
              <button
                onClick={() => setAddInfo({ open: false, message: "" })}
                className="rounded-md px-2 py-1 text-sm text-neutral-300 hover:bg-discord-panel2"
              >
                Закрыть
              </button>
            </div>
            <div className="p-4 text-sm text-neutral-200">{addInfo.message}</div>
          </div>
        </div>
      )}
    </div>
  );
}

