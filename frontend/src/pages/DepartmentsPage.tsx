import { useEffect, useState } from "react";
import { getCsrfToken } from "../shared/csrf";
import { useNavigate } from "react-router-dom";

type Department = {
  id: number;
  name: string;
};

type ManagedEmployee = {
  employee: {
    id: number;
    full_name: string;
    position: string;
    department: number | null;
  };
};

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export function DepartmentsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<Department[]>([]);
  const [employees, setEmployees] = useState<ManagedEmployee[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [res, empRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/org/departments/`, { credentials: "include" }),
        fetch(`${API_BASE}/api/v1/employees/manage/`, { credentials: "include" }),
      ]);
      if (res.ok) setItems((await res.json()).results ?? []);
      if (empRes.ok) {
        setEmployees((await empRes.json()).results ?? []);
      }
      setLoading(false);
    }
    void load();
  }, []);

  useEffect(() => {
    function onAdd() {
      setError(null);
      setName("");
      setEditingId(null);
      setOpen(true);
    }
    window.addEventListener("erp:add:department", onAdd);
    return () => window.removeEventListener("erp:add:department", onAdd);
  }, []);

  async function refresh() {
    setLoading(true);
    const [res, empRes] = await Promise.all([
      fetch(`${API_BASE}/api/v1/org/departments/`, { credentials: "include" }),
      fetch(`${API_BASE}/api/v1/employees/manage/`, { credentials: "include" }),
    ]);
    if (res.ok) setItems((await res.json()).results ?? []);
    if (empRes.ok) setEmployees((await empRes.json()).results ?? []);
    setLoading(false);
  }

  async function onSave() {
    setError(null);
    setSaving(true);
    try {
      const csrf = getCsrfToken();
      const method = editingId ? "PATCH" : "POST";
      const url = editingId
        ? `${API_BASE}/api/v1/org/departments/${editingId}/`
        : `${API_BASE}/api/v1/org/departments/`;

      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "X-CSRFToken": csrf } : {}),
        },
        body: JSON.stringify({
          name,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || data?.detail || `Ошибка сохранения (${res.status})`);
        return;
      }

      setOpen(false);
      setEditingId(null);
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  async function onDelete() {
    if (!editingId) return;
    setError(null);
    setDeleteBusy(true);
    try {
      const csrf = getCsrfToken();
      const res = await fetch(`${API_BASE}/api/v1/org/departments/${editingId}/`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          ...(csrf ? { "X-CSRFToken": csrf } : {}),
        },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || data?.detail || `Ошибка удаления (${res.status})`);
        return;
      }
      setOpen(false);
      setEditingId(null);
      await refresh();
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="text-lg font-semibold">Отделы</div>
      <div className="rounded-xl border border-discord-border bg-discord-panel">
        <div className="border-b border-discord-border px-4 py-3 text-sm font-semibold text-neutral-100">
          Отделы
        </div>
        <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
          {items.map((d) => {
            const emps = employees.filter((e) => e.employee.department === d.id);
            const leader =
              emps.find((e) => e.employee.position.toLowerCase().includes("руковод")) ??
              emps.find((e) => e.employee.position.toLowerCase().includes("директор")) ??
              emps[0];
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  setError(null);
                  setEditingId(d.id);
                  setName(d.name);
                  setOpen(true);
                }}
                className="glass-surface rounded-xl p-4 text-left hover:bg-white/10"
              >
                <div className="text-sm font-semibold text-neutral-100">{d.name}</div>
                <div className="mt-2 text-xs text-neutral-400">
                  Руководитель: <span className="text-neutral-200">{leader?.employee.full_name ?? "Не назначен"}</span>
                </div>
                <div className="mt-1 text-xs text-neutral-400">
                  Кол-во сотрудников: <span className="text-neutral-200">{emps.length}</span>
                </div>
              </button>
            );
          })}
          {!loading && items.length === 0 && (
            <div className="rounded-xl border border-discord-border bg-discord-panel2 px-4 py-5 text-sm text-neutral-400 md:col-span-2">
              Пока нет отделов.
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-discord-border bg-discord-panel">
        <div className="border-b border-discord-border px-4 py-3 text-sm font-semibold text-neutral-100">
          Дерево оргструктуры
        </div>
        <div className="space-y-3 p-4">
          <div className="glass-surface rounded-xl px-4 py-3 text-sm font-semibold text-neutral-100">
            Генеральный директор
          </div>
          <div className="ml-4 space-y-2 border-l border-discord-border pl-4">
            {items.map((d) => (
              <div key={`tree-${d.id}`} className="rounded-lg border border-discord-border bg-discord-panel2 px-3 py-2 text-sm text-neutral-200">
                {d.name}
              </div>
            ))}
            {!loading && items.length === 0 && (
              <div className="text-sm text-neutral-400">Нет отделов для отображения.</div>
            )}
          </div>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xl rounded-xl border border-discord-border bg-discord-panel">
            <div className="flex items-center justify-between border-b border-discord-border px-4 py-3">
              <div className="text-sm font-semibold">{editingId ? "Редактирование отдела" : "Новый отдел"}</div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-md px-2 py-1 text-sm text-neutral-300 hover:bg-discord-panel2"
              >
                Закрыть
              </button>
            </div>

            <div className="space-y-3 p-4">
              <label className="block space-y-1">
                <div className="text-xs text-neutral-400">Название</div>
                <input
                  value={name}
                  onChange={(ev) => setName(ev.target.value)}
                  className="w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm"
                />
              </label>

              {editingId && (
                <div className="rounded-lg border border-discord-border bg-discord-panel2">
                  <div className="border-b border-discord-border px-3 py-2 text-xs font-semibold uppercase tracking-wide text-neutral-400">
                    Сотрудники отдела
                  </div>
                  <div className="max-h-48 overflow-auto divide-y divide-discord-border">
                    {employees
                      .filter((e) => e.employee.department === editingId)
                      .map((e) => (
                        <div key={e.employee.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm text-neutral-200">
                          <div className="min-w-0">
                            <div className="truncate font-medium">{e.employee.full_name}</div>
                            <div className="truncate text-xs text-neutral-400">{e.employee.position || "Должность не указана"}</div>
                          </div>
                          <button
                            type="button"
                            onClick={(ev) => {
                              ev.preventDefault();
                              ev.stopPropagation();
                              setOpen(false);
                              navigate(`/employees?employeeId=${e.employee.id}`);
                              window.setTimeout(() => {
                                window.dispatchEvent(
                                  new CustomEvent("erp:open:employee", { detail: { employeeId: e.employee.id } })
                                );
                              }, 120);
                            }}
                            className="shrink-0 rounded-md border border-discord-border bg-discord-panel px-2 py-1 text-xs text-neutral-200 hover:bg-neutral-800/40"
                          >
                            Открыть карточку
                          </button>
                        </div>
                      ))}
                    {employees.filter((e) => e.employee.department === editingId).length === 0 && (
                      <div className="px-3 py-3 text-sm text-neutral-400">В этом отделе пока нет сотрудников.</div>
                    )}
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                  {error}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-discord-border px-4 py-3">
              <button
                onClick={() => setOpen(false)}
                className="rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm text-neutral-200 hover:bg-neutral-800/40"
              >
                Отмена
              </button>
              {editingId && (
                <button
                  disabled={deleteBusy}
                  onClick={() => void onDelete()}
                  className="rounded-md border border-red-500/50 bg-red-500/10 px-3 py-2 text-sm text-red-200 hover:bg-red-500/20 disabled:opacity-50"
                >
                  {deleteBusy ? "Удаление..." : "Удалить"}
                </button>
              )}
              <button
                disabled={saving || !name.trim()}
                onClick={() => void onSave()}
                className="rounded-md bg-discord-accent px-3 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
              >
                {saving ? "Сохранение..." : "Сохранить"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

