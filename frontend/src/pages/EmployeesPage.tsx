import { useEffect, useMemo, useState } from "react";
import { getCsrfToken } from "../shared/csrf";
import { useLocation } from "react-router-dom";
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

type ManagedEmployee = {
  user: { id: number; username: string; email: string; is_superuser?: boolean };
  employee: {
    id: number;
    username: string;
    full_name: string;
    email: string;
    phone: string;
    department: number | null;
    department_name?: string | null;
    position: string;
    status: string;
  };
};

type Department = { id: number; name: string };
type EmployeeStatus = "active" | "on_vacation" | "on_sick_leave" | "terminated";

const EMPLOYEE_STATUS_OPTIONS: Array<{ value: EmployeeStatus; label: string }> = [
  { value: "active", label: "Активный" },
  { value: "on_vacation", label: "В отпуске" },
  { value: "on_sick_leave", label: "Больничный" },
  { value: "terminated", label: "Уволен" },
];

function statusLabel(status: string): string {
  return EMPLOYEE_STATUS_OPTIONS.find((x) => x.value === status)?.label ?? status;
}

export function EmployeesPage() {
  const location = useLocation();
  const [items, setItems] = useState<ManagedEmployee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);

  const [deptOpen, setDeptOpen] = useState(false);
  const [deptName, setDeptName] = useState("");
  const [deptSaving, setDeptSaving] = useState(false);
  const [deptError, setDeptError] = useState<string | null>(null);

  const [form, setForm] = useState<{
    username: string;
    full_name: string;
    position: string;
    email: string;
    phone: string;
    department: number | "";
    status: EmployeeStatus;
    password: string;
  }>({
    username: "",
    full_name: "",
    position: "",
    email: "",
    phone: "",
    department: "",
    status: "active",
    password: "",
  });

  const [permOpen, setPermOpen] = useState(false);
  const [permSaving, setPermSaving] = useState(false);
  const [permError, setPermError] = useState<string | null>(null);
  const [positionPerms, setPositionPerms] = useState<{
    can_edit_employee_info: boolean;
    can_add_employees: boolean;
    can_delete_entities: boolean;
    can_view_departments: boolean;
    can_manage_departments: boolean;
    can_view_documents: boolean;
    can_manage_documents: boolean;
    can_set_document_status: boolean;
    can_upload_document_versions: boolean;
    can_download_document_versions: boolean;
    can_view_models3d: boolean;
    can_manage_models3d: boolean;
    can_set_model3d_status: boolean;
    can_upload_model3d_versions: boolean;
    can_download_model3d_versions: boolean;
    can_view_finance: boolean;
    can_manage_finance: boolean;
    can_view_costs: boolean;
    can_manage_costs: boolean;
    can_view_materials: boolean;
    can_manage_materials: boolean;
  }>({
    can_edit_employee_info: false,
    can_add_employees: false,
    can_delete_entities: false,
    can_view_departments: true,
    can_manage_departments: false,
    can_view_documents: true,
    can_manage_documents: false,
    can_set_document_status: false,
    can_upload_document_versions: false,
    can_download_document_versions: true,
    can_view_models3d: true,
    can_manage_models3d: false,
    can_set_model3d_status: false,
    can_upload_model3d_versions: false,
    can_download_model3d_versions: true,
    can_view_finance: false,
    can_manage_finance: false,
    can_view_costs: false,
    can_manage_costs: false,
    can_view_materials: false,
    can_manage_materials: false,
  });

  const permissionSections = useMemo(
    () => [
      {
        title: "Сотрудники",
        items: [
          { key: "can_edit_employee_info", label: "Редактирование информации сотрудников" },
          { key: "can_add_employees", label: "Добавление сотрудников" },
          { key: "can_delete_entities", label: "Удаление сущностей" },
        ],
      },
      {
        title: "Отделы",
        items: [
          { key: "can_view_departments", label: "Просмотр отделов" },
          { key: "can_manage_departments", label: "Управление отделами (создание/редактирование)" },
        ],
      },
      {
        title: "Документы",
        items: [
          { key: "can_view_documents", label: "Просмотр документов" },
          { key: "can_manage_documents", label: "Управление документами (создание/редактирование)" },
          { key: "can_set_document_status", label: "Смена статуса документов" },
          { key: "can_upload_document_versions", label: "Загрузка версий документов" },
          { key: "can_download_document_versions", label: "Скачивание версий документов" },
        ],
      },
      {
        title: "3D-модели",
        items: [
          { key: "can_view_models3d", label: "Просмотр 3D-моделей" },
          { key: "can_manage_models3d", label: "Управление 3D-моделями (создание/редактирование)" },
          { key: "can_set_model3d_status", label: "Смена статуса 3D-моделей" },
          { key: "can_upload_model3d_versions", label: "Загрузка версий 3D-моделей" },
          { key: "can_download_model3d_versions", label: "Скачивание версий 3D-моделей" },
        ],
      },
      {
        title: "Финансы",
        items: [
          { key: "can_view_finance", label: "Просмотр финансов" },
          { key: "can_manage_finance", label: "Управление финансами" },
        ],
      },
      {
        title: "Затраты",
        items: [
          { key: "can_view_costs", label: "Просмотр затрат" },
          { key: "can_manage_costs", label: "Управление затратами" },
        ],
      },
      {
        title: "Материалы / склад",
        items: [
          { key: "can_view_materials", label: "Просмотр материалов/склада" },
          { key: "can_manage_materials", label: "Управление материалами/складом" },
        ],
      },
    ],
    []
  );

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [res, depRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/employees/manage/`, { credentials: "include" }),
        fetch(`${API_BASE}/api/v1/org/departments/`, { credentials: "include" }),
      ]);
      if (res.ok) setItems((await res.json()).results ?? []);
      if (depRes.ok) setDepartments((await depRes.json()).results ?? []);
      setLoading(false);
    }
    void load();
  }, []);

  useEffect(() => {
    function onOpenEmployee(ev: Event) {
      const detail = (ev as CustomEvent).detail as { employeeId?: number } | undefined;
      const employeeId = Number(detail?.employeeId);
      if (!employeeId) return;
      const found = items.find((x) => x.employee.id === employeeId);
      if (found) {
        openEdit(found);
      }
    }
    window.addEventListener("erp:open:employee", onOpenEmployee);
    return () => window.removeEventListener("erp:open:employee", onOpenEmployee);
  }, [items]);

  useEffect(() => {
    const employeeIdRaw = new URLSearchParams(location.search).get("employeeId");
    const employeeId = Number(employeeIdRaw);
    if (!employeeId) return;
    const found = items.find((x) => x.employee.id === employeeId);
    if (found) openEdit(found);
  }, [items, location.search]);

  useEffect(() => {
    function onAdd() {
      setError(null);
      setGeneratedPassword(null);
      setMode("create");
      setDeptOpen(false);
      setDeptError(null);
      setDeptName("");
      setForm({
        username: "",
        full_name: "",
        position: "",
        email: "",
        phone: "",
        department: "",
        status: "active",
        password: "",
      });
      setOpen(true);
    }
    window.addEventListener("erp:add:employee", onAdd);
    return () => window.removeEventListener("erp:add:employee", onAdd);
  }, []);

  async function refresh() {
    setLoading(true);
    const res = await fetch(`${API_BASE}/api/v1/employees/manage/`, { credentials: "include" });
    if (res.ok) setItems((await res.json()).results ?? []);
    setLoading(false);
  }

  function openEdit(emp: ManagedEmployee) {
    setError(null);
    setGeneratedPassword(null);
    setMode("edit");
    setDeptOpen(false);
    setDeptError(null);
    setDeptName("");
    setForm({
      username: emp.user.username,
      full_name: emp.employee.full_name,
      position: emp.employee.position,
      email: emp.user.email,
      phone: emp.employee.phone,
      department: emp.employee.department ?? "",
      status: (emp.employee.status as EmployeeStatus) || "active",
      password: "",
    });
    setOpen(true);
  }

  async function reloadDepartments() {
    const depRes = await fetch(`${API_BASE}/api/v1/org/departments/`, { credentials: "include" });
    if (depRes.ok) setDepartments((await depRes.json()).results ?? []);
  }

  async function onCreateDepartment() {
    setDeptError(null);
    setDeptSaving(true);
    try {
      const csrf = getCsrfToken();
      const res = await fetch(`${API_BASE}/api/v1/org/departments/`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "X-CSRFToken": csrf } : {}),
        },
        body: JSON.stringify({
          name: deptName,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setDeptError(data?.error || data?.detail || `Ошибка создания отдела (${res.status})`);
        return;
      }

      const data = await res.json();
      // Reload list and set selection.
      await reloadDepartments();
      setForm((f) => ({ ...f, department: data?.id ?? f.department }));
      setDeptOpen(false);
    } finally {
      setDeptSaving(false);
    }
  }

  async function onSave() {
    setError(null);
    setGeneratedPassword(null);
    setSaving(true);
    try {
      const csrf = getCsrfToken();
      const res = await fetch(`${API_BASE}/api/v1/employees/manage/`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "X-CSRFToken": csrf } : {}),
        },
        body: JSON.stringify({
          username: form.username,
          full_name: form.full_name,
          position: form.position,
          email: form.email,
          phone: form.phone,
          department: form.department === "" ? null : form.department,
          status: form.status,
          password: form.password || undefined,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || data?.detail || `Ошибка сохранения (${res.status})`);
        return;
      }
      const data = await res.json();
      if (data?.generated_password) setGeneratedPassword(data.generated_password);
      setOpen(false);
      setForm({
        username: "",
        full_name: "",
        position: "",
        email: "",
        phone: "",
        department: "",
        status: "active",
        password: "",
      });
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  async function openPositionPermissions() {
    if (!form.position.trim()) {
      setPermError("Сначала введите название должности");
      setPermOpen(true);
      return;
    }
    setPermError(null);
    const res = await fetch(
      `${API_BASE}/api/v1/employees/position-permissions/?position=${encodeURIComponent(form.position)}`,
      { credentials: "include" }
    );
    if (res.ok) {
      const data = await res.json();
      setPositionPerms({
        can_edit_employee_info: !!data.can_edit_employee_info,
        can_add_employees: !!data.can_add_employees,
        can_delete_entities: !!data.can_delete_entities,
        can_view_departments: !!data.can_view_departments,
        can_manage_departments: !!data.can_manage_departments,
        can_view_documents: !!data.can_view_documents,
        can_manage_documents: !!data.can_manage_documents,
        can_set_document_status: !!data.can_set_document_status,
        can_upload_document_versions: !!data.can_upload_document_versions,
        can_download_document_versions: !!data.can_download_document_versions,
        can_view_models3d: !!data.can_view_models3d,
        can_manage_models3d: !!data.can_manage_models3d,
        can_set_model3d_status: !!data.can_set_model3d_status,
        can_upload_model3d_versions: !!data.can_upload_model3d_versions,
        can_download_model3d_versions: !!data.can_download_model3d_versions,
        can_view_finance: !!data.can_view_finance,
        can_manage_finance: !!data.can_manage_finance,
        can_view_costs: !!data.can_view_costs,
        can_manage_costs: !!data.can_manage_costs,
        can_view_materials: !!data.can_view_materials,
        can_manage_materials: !!data.can_manage_materials,
      });
    }
    setPermOpen(true);
  }

  async function savePositionPermissions() {
    setPermError(null);
    if (!form.position.trim()) {
      setPermError("Название должности обязательно");
      return;
    }
    setPermSaving(true);
    try {
      const csrf = getCsrfToken();
      const res = await fetch(`${API_BASE}/api/v1/employees/position-permissions/set/`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "X-CSRFToken": csrf } : {}),
        },
        body: JSON.stringify({
          position_name: form.position.trim(),
          ...positionPerms,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setPermError(data?.error || data?.detail || "Недостаточно прав доступа");
        return;
      }
      setPermOpen(false);
    } finally {
      setPermSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="text-lg font-semibold">Сотрудники</div>
      <div className="rounded-xl border border-discord-border bg-discord-panel">
        <div className="border-b border-discord-border px-4 py-3 text-sm text-neutral-300">
          {loading ? "Загрузка..." : `Всего: ${items.length}`}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-neutral-400">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">ФИО</th>
                <th className="px-4 py-3">Логин</th>
                <th className="px-4 py-3">Должность</th>
                <th className="px-4 py-3">Отдел</th>
                <th className="px-4 py-3">Статус</th>
              </tr>
            </thead>
            <tbody className="text-neutral-200">
              {items.map((e) => (
                <tr
                  key={e.employee.id}
                  className="border-t border-discord-border cursor-pointer hover:bg-discord-panel2/40"
                  onClick={() => openEdit(e)}
                >
                  <td className="px-4 py-3">{e.employee.id}</td>
                  <td className="px-4 py-3">{e.employee.full_name}</td>
                  <td className="px-4 py-3">{e.user.username}</td>
                  <td className="px-4 py-3">{e.employee.position || "—"}</td>
                  <td className="px-4 py-3">{e.employee.department_name || "—"}</td>
                  <td className="px-4 py-3">{statusLabel(e.employee.status)}</td>
                </tr>
              ))}
              {!loading && items.length === 0 && (
                <tr>
                  <td className="px-4 py-6 text-neutral-400" colSpan={6}>
                    Пока пусто — добавьте сотрудника через кнопку сверху.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {generatedPassword && (
        <div className="rounded-xl border border-discord-border bg-discord-panel p-4 text-sm">
          <div className="font-semibold text-neutral-100">Пароль создан автоматически</div>
          <div className="mt-1 text-neutral-300">
            Новый пароль (сохраните и передайте сотруднику):{" "}
            <span className="font-mono text-neutral-100">{generatedPassword}</span>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl rounded-xl border border-discord-border bg-discord-panel">
            <div className="flex items-center justify-between border-b border-discord-border px-4 py-3">
              <div className="text-sm font-semibold">{mode === "create" ? "Новый сотрудник" : "Редактирование сотрудника"}</div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-md px-2 py-1 text-sm text-neutral-300 hover:bg-discord-panel2"
              >
                Закрыть
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
              <label className="space-y-1">
                <div className="text-xs text-neutral-400">Логин (username)</div>
                <input
                  value={form.username}
                  disabled={mode === "edit"}
                  onChange={(ev) => setForm((f) => ({ ...f, username: ev.target.value }))}
                  className="w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm"
                />
              </label>
              <label className="space-y-1">
                <div className="text-xs text-neutral-400">ФИО</div>
                <input
                  value={form.full_name}
                  onChange={(ev) => setForm((f) => ({ ...f, full_name: ev.target.value }))}
                  className="w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm"
                />
              </label>
              <label className="space-y-1">
                <div className="text-xs text-neutral-400">Должность</div>
                <input
                  value={form.position}
                  onChange={(ev) => setForm((f) => ({ ...f, position: ev.target.value }))}
                  className="w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => void openPositionPermissions()}
                  className="rounded-md border border-discord-border bg-discord-panel2 px-3 py-1 text-xs text-neutral-200 hover:bg-neutral-800/40"
                >
                  Настроить права должности
                </button>
              </label>
              <label className="space-y-1">
                <div className="text-xs text-neutral-400">Отдел</div>
                <select
                  value={form.department}
                  onChange={(ev) =>
                    setForm((f) => ({
                      ...f,
                      department: ev.target.value ? Number(ev.target.value) : "",
                    }))
                  }
                  className="w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm"
                >
                  <option value="">—</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={(ev) => {
                    ev.preventDefault();
                    ev.stopPropagation();
                    setDeptError(null);
                    setDeptName("");
                    setDeptOpen(true);
                  }}
                  className="rounded-md border border-discord-border bg-discord-panel2 px-3 py-1 text-xs text-neutral-200 hover:bg-neutral-800/40"
                >
                  + Новый отдел
                </button>
              </label>
              <label className="space-y-1">
                <div className="text-xs text-neutral-400">Email</div>
                <input
                  value={form.email}
                  onChange={(ev) => setForm((f) => ({ ...f, email: ev.target.value }))}
                  className="w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm"
                />
              </label>
              <label className="space-y-1">
                <div className="text-xs text-neutral-400">Телефон</div>
                <input
                  value={form.phone}
                  onChange={(ev) => setForm((f) => ({ ...f, phone: ev.target.value }))}
                  className="w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm"
                />
              </label>
              <label className="space-y-1">
                <div className="text-xs text-neutral-400">Статус</div>
                <select
                  value={form.status}
                  onChange={(ev) => setForm((f) => ({ ...f, status: ev.target.value as EmployeeStatus }))}
                  className="w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm"
                >
                  {EMPLOYEE_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              {mode === "create" && (
                <div className="md:col-span-2">
                  <div className="text-xs text-neutral-400">Пароль (опционально)</div>
                  <input
                    value={form.password}
                    onChange={(ev) => setForm((f) => ({ ...f, password: ev.target.value }))}
                    placeholder="Если пусто — будет сгенерирован автоматически"
                    className="mt-1 w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm"
                  />
                </div>
              )}

              {error && (
                <div className="md:col-span-2 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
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
              <button
                disabled={saving}
                onClick={() => void onSave()}
                className="rounded-md bg-discord-accent px-3 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
              >
                {saving ? "Сохранение..." : "Сохранить"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deptOpen && (
        <div className="fixed inset-0 z-80 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-discord-border bg-discord-panel">
            <div className="flex items-center justify-between border-b border-discord-border px-4 py-3">
              <div className="text-sm font-semibold">Новый отдел</div>
              <button
                onClick={() => {
                  setDeptOpen(false);
                  setDeptError(null);
                }}
                className="rounded-md px-2 py-1 text-sm text-neutral-300 hover:bg-discord-panel2"
              >
                Закрыть
              </button>
            </div>

            <div className="p-4 space-y-3 text-sm">
              <label className="space-y-1 block">
                <div className="text-xs text-neutral-400">Название отдела</div>
                <input
                  value={deptName}
                  onChange={(ev) => setDeptName(ev.target.value)}
                  className="w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm"
                />
              </label>

              {deptError && (
                <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                  {deptError}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-discord-border">
                <button
                  onClick={() => {
                    setDeptOpen(false);
                    setDeptError(null);
                  }}
                  className="rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm text-neutral-200 hover:bg-neutral-800/40"
                  type="button"
                >
                  Отмена
                </button>
                <button
                  disabled={deptSaving || !deptName.trim()}
                  onClick={() => void onCreateDepartment()}
                  className="rounded-md bg-discord-accent px-3 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
                  type="button"
                >
                  {deptSaving ? "Сохранение..." : "Создать"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {permOpen && (
        <div className="fixed inset-0 z-90 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xl rounded-xl border border-discord-border bg-discord-panel">
            <div className="flex items-center justify-between border-b border-discord-border px-4 py-3">
              <div className="text-sm font-semibold">Права должности</div>
              <button
                onClick={() => setPermOpen(false)}
                className="rounded-md px-2 py-1 text-sm text-neutral-300 hover:bg-discord-panel2"
              >
                Закрыть
              </button>
            </div>

            <div className="space-y-3 p-4 text-sm">
              <div className="text-neutral-300">
                Должность: <span className="font-semibold text-neutral-100">{form.position || "—"}</span>
              </div>
              <div className="max-h-[55vh] overflow-auto rounded-lg border border-discord-border bg-discord-panel2 p-3">
                <div className="space-y-4">
                  {permissionSections.map((section) => (
                    <div key={section.title}>
                      <div className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
                        {section.title}
                      </div>
                      <div className="mt-2 space-y-2">
                        {section.items.map((it) => (
                          <label key={it.key} className="flex items-center gap-2 text-sm text-neutral-200">
                            <input
                              type="checkbox"
                              checked={(positionPerms as any)[it.key] as boolean}
                              onChange={(ev) =>
                                setPositionPerms((p) => ({ ...(p as any), [it.key]: ev.target.checked }))
                              }
                            />
                            <span>{it.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {permError && (
                <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                  {permError}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-discord-border px-4 py-3">
              <button
                onClick={() => setPermOpen(false)}
                className="rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm text-neutral-200 hover:bg-neutral-800/40"
              >
                Отмена
              </button>
              <button
                disabled={permSaving}
                onClick={() => void savePositionPermissions()}
                className="rounded-md bg-discord-accent px-3 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
              >
                {permSaving ? "Сохранение..." : "Сохранить"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

