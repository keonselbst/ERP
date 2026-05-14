import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { getCsrfToken } from "../shared/csrf";

type Department = { id: number; name: string };
type Model3DFolder = { id: number; name: string; parent: number | null; department: number | null; created_at: string };

type Model3D = {
  id: number;
  name: string;
  department: number | null;
  folder: number | null;
  folder_name?: string | null;
  owner_user: number | null;
  status: string;
  versions_count: number;
  file_updated_at?: string | null;
  created_at: string;
  updated_at: string;
};

type Model3DVersion = {
  id: number;
  model3d: number;
  version: number;
  file_name: string;
  mime_type: string;
  size: number;
  checksum: string;
  created_by: number | null;
  created_at: string;
};

type ModelCard = Model3D & {
  department_name?: string | null;
  latest_version?: Model3DVersion | null;
};

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let v = bytes;
  let i = 0;
  while (v >= 1024 && i < units.length - 1) {
    v /= 1024;
    i += 1;
  }
  const digits = i <= 1 ? 0 : 1;
  return `${v.toFixed(digits)} ${units[i]}`;
}

function formatDate(iso: string | undefined | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("ru-RU", { year: "numeric", month: "short", day: "2-digit" });
}

function getExt(fileName: string | undefined | null): string {
  if (!fileName) return "";
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  const idx = base.lastIndexOf(".");
  if (idx <= 0) return "";
  return base.slice(idx + 1).toUpperCase();
}

function statusMeta(status: string): { label: string; tone: "green" | "yellow" | "blue" | "neutral" } {
  if (status === "approved") return { label: "Утвержден", tone: "green" };
  if (status === "in_review") return { label: "На проверке", tone: "yellow" };
  if (status === "draft") return { label: "Черновик", tone: "neutral" };
  if (status === "needs_work") return { label: "Доработка", tone: "blue" };
  return { label: status || "—", tone: "neutral" };
}

function statusChipClass(tone: "green" | "yellow" | "blue" | "neutral"): string {
  if (tone === "green") return "glass-chip bg-emerald-400/10 border-emerald-300/25 text-emerald-100";
  if (tone === "yellow") return "glass-chip bg-amber-400/10 border-amber-300/25 text-amber-100";
  if (tone === "blue") return "glass-chip bg-sky-400/10 border-sky-300/25 text-sky-100";
  return "glass-chip";
}

function previewGradient(seed: number): string {
  const gradients = [
    "from-indigo-500/35 via-purple-500/20 to-fuchsia-500/25",
    "from-emerald-500/35 via-teal-500/20 to-cyan-500/25",
    "from-amber-500/35 via-orange-500/20 to-yellow-500/25",
    "from-sky-500/35 via-blue-500/20 to-indigo-500/25",
    "from-rose-500/35 via-red-500/20 to-orange-500/25",
    "from-lime-500/35 via-green-500/20 to-emerald-500/25",
  ];
  return gradients[Math.abs(seed) % gradients.length];
}

export function Models3DPage() {
  const [items, setItems] = useState<ModelCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [folders, setFolders] = useState<Model3DFolder[]>([]);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadName, setUploadName] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [formatFilter, setFormatFilter] = useState<string>("");
  const [folderFilter, setFolderFilter] = useState<string>("__all__");
  const [search, setSearch] = useState<string>("");

  const [form, setForm] = useState<{
    name: string;
    department: number | "";
    folder: number | "";
    status: "draft" | "in_review" | "approved" | "needs_work";
    initialFile?: File | null;
  }>({
    name: "",
    department: "",
    folder: "",
    status: "draft",
    initialFile: null,
  });

  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [folderModalSaving, setFolderModalSaving] = useState(false);
  const [folderModalError, setFolderModalError] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState("");

  const [selected, setSelected] = useState<ModelCard | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsVersions, setDetailsVersions] = useState<Model3DVersion[]>([]);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [detailsSaving, setDetailsSaving] = useState(false);
  const [detailsStatus, setDetailsStatus] = useState<string>("draft");
  const [detailsFolder, setDetailsFolder] = useState<number | "">("");
  const detailsFileInputRef = useRef<HTMLInputElement | null>(null);
  const [detailsUploading, setDetailsUploading] = useState(false);
  const [detailsUploadName, setDetailsUploadName] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [res, depRes, folderRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/models3d/models3d/`, { credentials: "include" }),
        fetch(`${API_BASE}/api/v1/org/departments/`, { credentials: "include" }),
        fetch(`${API_BASE}/api/v1/models3d/folders/`, { credentials: "include" }),
      ]);
      if (res.ok) setItems(((await res.json()).results ?? []) as ModelCard[]);
      if (depRes.ok) setDepartments((await depRes.json()).results ?? []);
      if (folderRes.ok) setFolders((await folderRes.json()).results ?? []);
      setLoading(false);
    }
    void load();
  }, []);

  const departmentById = useMemo(() => {
    const map = new Map<number, string>();
    for (const d of departments) map.set(d.id, d.name);
    return map;
  }, [departments]);

  const folderById = useMemo(() => {
    const map = new Map<number, Model3DFolder>();
    for (const f of folders) map.set(f.id, f);
    return map;
  }, [folders]);

  useEffect(() => {
    let cancelled = false;

    async function loadVersions() {
      if (!items.length) return;

      const needs = items.filter((m) => m.versions_count > 0 && !m.latest_version);
      if (!needs.length) return;

      // Concurrency limit to avoid spamming the API.
      const queue = [...needs];
      const concurrency = 6;
      const workers: Promise<void>[] = [];

      async function worker() {
        while (queue.length) {
          const m = queue.shift();
          if (!m) return;
          try {
            const vRes = await fetch(`${API_BASE}/api/v1/models3d/models3d/${m.id}/versions/`, {
              credentials: "include",
            });
            if (!vRes.ok) continue;
            const versions = (await vRes.json()) as Model3DVersion[];
            const latest = versions?.[0] ?? null;
            if (cancelled) return;
            setItems((prev) =>
              prev.map((p) =>
                p.id === m.id
                  ? {
                      ...p,
                      department_name: p.department ? departmentById.get(p.department) ?? null : null,
                      latest_version: latest,
                    }
                  : p
              )
            );
          } catch {
            // ignore
          }
        }
      }

      for (let i = 0; i < concurrency; i += 1) workers.push(worker());
      await Promise.all(workers);
    }

    void loadVersions();
    return () => {
      cancelled = true;
    };
  }, [API_BASE, departmentById, items]);

  useEffect(() => {
    function onSearch(ev: Event) {
      const detail = (ev as CustomEvent).detail as { query?: string } | undefined;
      setSearch(String(detail?.query ?? ""));
    }
    window.addEventListener("erp:search", onSearch);
    return () => window.removeEventListener("erp:search", onSearch);
  }, []);

  useEffect(() => {
    function onAdd() {
      setError(null);
      setUploading(false);
      setUploadName("");
      setForm({ name: "", department: "", folder: "", status: "draft", initialFile: null });
      setOpen(true);
    }
    window.addEventListener("erp:add:model3d", onAdd);
    return () => window.removeEventListener("erp:add:model3d", onAdd);
  }, []);

  async function refresh() {
    setLoading(true);
    const res = await fetch(`${API_BASE}/api/v1/models3d/models3d/`, { credentials: "include" });
    if (res.ok) {
      const data = await res.json();
      setItems((data.results ?? []) as ModelCard[]);
    }
    const folderRes = await fetch(`${API_BASE}/api/v1/models3d/folders/`, { credentials: "include" });
    if (folderRes.ok) {
      const folderData = await folderRes.json();
      setFolders(folderData.results ?? []);
    }
    setLoading(false);
  }

  async function createFolder() {
    setFolderModalError(null);
    setFolderModalSaving(true);
    try {
      const csrf = getCsrfToken();
      const res = await fetch(`${API_BASE}/api/v1/models3d/folders/`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "X-CSRFToken": csrf } : {}),
        },
        body: JSON.stringify({ name: newFolderName.trim(), parent: null, department: null }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFolderModalError(data?.error || data?.detail || `Ошибка создания папки (${res.status})`);
        return;
      }
      const created = (await res.json().catch(() => null)) as Model3DFolder | null;
      setNewFolderName("");
      setFolderModalOpen(false);
      await refresh();
      if (created?.id) setFolderFilter(String(created.id));
    } finally {
      setFolderModalSaving(false);
    }
  }

  async function onSave() {
    setError(null);
    setSaving(true);
    try {
      const csrf = getCsrfToken();
      const res = await fetch(`${API_BASE}/api/v1/models3d/models3d/`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "X-CSRFToken": csrf } : {}),
        },
        body: JSON.stringify({
          name: form.name,
          department: form.department === "" ? null : form.department,
          folder: form.folder === "" ? null : form.folder,
          status: form.status,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error || `Ошибка сохранения (${res.status})`);
        return;
      }

      const created = (await res.json().catch(() => null)) as Model3D | null;

      if (form.initialFile && created?.id) {
        setUploading(true);
        try {
          const fd = new FormData();
          fd.append("file", form.initialFile);
          fd.append("file_name", form.initialFile.name);
          const ext = getExt(form.initialFile.name);
          const mime = form.initialFile.type || (ext ? `model/${ext.toLowerCase()}` : "");
          if (mime) fd.append("mime_type", mime);

          const upRes = await fetch(`${API_BASE}/api/v1/models3d/models3d/${created.id}/upload_version/`, {
            method: "POST",
            credentials: "include",
            headers: {
              ...(csrf ? { "X-CSRFToken": csrf } : {}),
            },
            body: fd,
          });
          if (!upRes.ok) {
            const data = await upRes.json().catch(() => ({}));
            setError(data?.error || data?.detail || `Ошибка загрузки файла (${upRes.status})`);
            return;
          }
        } finally {
          setUploading(false);
        }
      }

      setOpen(false);
      setForm({ name: "", department: "", folder: "", status: "draft", initialFile: null });
      setUploadName("");
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  async function openDetails(m: ModelCard) {
    setSelected(m);
    setDetailsOpen(true);
    setDetailsError(null);
    setDetailsVersions([]);
    setDetailsStatus(m.status);
    setDetailsFolder((m.folder as any) ?? "");
    setDetailsUploadName("");
    setDetailsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/v1/models3d/models3d/${m.id}/versions/`, { credentials: "include" });
      if (res.ok) {
        const versions = (await res.json()) as Model3DVersion[];
        setDetailsVersions(versions ?? []);
      }
    } catch {
      // ignore
    } finally {
      setDetailsLoading(false);
    }
  }

  async function uploadNewVersion(file: File) {
    if (!selected) return;
    setDetailsError(null);
    setDetailsUploading(true);
    try {
      const csrf = getCsrfToken();
      const fd = new FormData();
      fd.append("file", file);
      fd.append("file_name", file.name);
      const ext = getExt(file.name);
      const mime = file.type || (ext ? `model/${ext.toLowerCase()}` : "");
      if (mime) fd.append("mime_type", mime);

      const res = await fetch(`${API_BASE}/api/v1/models3d/models3d/${selected.id}/upload_version/`, {
        method: "POST",
        credentials: "include",
        headers: {
          ...(csrf ? { "X-CSRFToken": csrf } : {}),
        },
        body: fd,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setDetailsError(data?.detail || data?.error || `Ошибка загрузки (${res.status})`);
        return;
      }
      // reload versions list
      const vRes = await fetch(`${API_BASE}/api/v1/models3d/models3d/${selected.id}/versions/`, { credentials: "include" });
      if (vRes.ok) setDetailsVersions(((await vRes.json()) as Model3DVersion[]) ?? []);
      await refresh();
    } finally {
      setDetailsUploading(false);
    }
  }

  async function saveDetails() {
    if (!selected) return;
    setDetailsError(null);
    setDetailsSaving(true);
    try {
      const csrf = getCsrfToken();
      // 1) update folder (PATCH model)
      const patchRes = await fetch(`${API_BASE}/api/v1/models3d/models3d/${selected.id}/`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(csrf ? { "X-CSRFToken": csrf } : {}),
        },
        body: JSON.stringify({ folder: detailsFolder === "" ? null : detailsFolder }),
      });
      if (!patchRes.ok) {
        const data = await patchRes.json().catch(() => ({}));
        setDetailsError(data?.detail || data?.error || "Недостаточно прав для изменения папки");
        return;
      }

      // 2) update status (separate action)
      if (detailsStatus !== selected.status) {
        const stRes = await fetch(`${API_BASE}/api/v1/models3d/models3d/${selected.id}/set_status/`, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            ...(csrf ? { "X-CSRFToken": csrf } : {}),
          },
          body: JSON.stringify({ status: detailsStatus }),
        });
        if (!stRes.ok) {
          const data = await stRes.json().catch(() => ({}));
          setDetailsError(data?.detail || data?.error || "Недостаточно прав для смены статуса");
          return;
        }
      }

      setDetailsOpen(false);
      setSelected(null);
      await refresh();
    } finally {
      setDetailsSaving(false);
    }
  }

  async function deleteSelected() {
    if (!selected) return;
    setDetailsError(null);
    setDetailsSaving(true);
    try {
      const csrf = getCsrfToken();
      const res = await fetch(`${API_BASE}/api/v1/models3d/models3d/${selected.id}/`, {
        method: "DELETE",
        credentials: "include",
        headers: {
          ...(csrf ? { "X-CSRFToken": csrf } : {}),
        },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setDetailsError(data?.detail || data?.error || "Недостаточно прав для удаления");
        return;
      }
      setDetailsOpen(false);
      setSelected(null);
      await refresh();
    } finally {
      setDetailsSaving(false);
    }
  }

  const derived = useMemo(() => {
    const withMeta = items.map((m) => ({
      ...m,
      department_name: m.department ? departmentById.get(m.department) ?? null : null,
      ext: getExt(m.latest_version?.file_name ?? ""),
    }));

    const totalBytes = withMeta.reduce((acc, m) => acc + (m.latest_version?.size ?? 0), 0);
    const inReview = withMeta.filter((m) => m.status === "in_review").length;

    const formats = Array.from(
      new Set(withMeta.map((m) => m.ext).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b));

    const folderLabelOf = (m: (typeof withMeta)[number]): string => {
      if (m.folder && folderById.get(m.folder)?.name) return folderById.get(m.folder)!.name;
      return "Без папки";
    };

    const folderCounts = new Map<string, number>(); // key is id-string or special values
    for (const m of withMeta) {
      const key = m.folder ? String(m.folder) : "__none__";
      folderCounts.set(key, (folderCounts.get(key) ?? 0) + 1);
    }
    const foldersList = Array.from(folderCounts.entries())
      .map(([key, count]) => ({
        key,
        count,
        label: key === "__none__" ? "Без папки" : folderById.get(Number(key))?.name ?? `Папка #${key}`,
      }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

    const q = search.trim().toLowerCase();
    const filtered = withMeta.filter((m) => {
      if (formatFilter && m.ext !== formatFilter) return false;
      if (folderFilter !== "__all__") {
        if (folderFilter === "__none__" && m.folder) return false;
        if (folderFilter !== "__none__" && String(m.folder ?? "__none__") !== folderFilter) return false;
      }
      if (q) {
        const hay = `${m.name} ${m.latest_version?.file_name ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const updates = withMeta
      .flatMap((m) => {
        const out: Array<{
          kind: "model" | "version";
          when: string;
          model: (typeof withMeta)[number];
          version?: Model3DVersion | null;
        }> = [];
        out.push({ kind: "model", when: m.created_at, model: m });
        if (m.latest_version) out.push({ kind: "version", when: m.latest_version.created_at, model: m, version: m.latest_version });
        return out;
      })
      .sort((a, b) => (b.when || "").localeCompare(a.when || ""))
      .slice(0, 8);

    return {
      withMeta,
      filtered,
      totalBytes,
      inReview,
      formats,
      foldersList,
      folderLabelOf,
      updates,
    };
  }, [departmentById, folderById, folderFilter, formatFilter, items, search]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="glass-surface rounded-2xl px-5 py-4">
          <div className="text-xs text-neutral-400">3D‑моделей</div>
          <div className="mt-1 text-2xl font-semibold text-neutral-100">{loading ? "—" : items.length}</div>
        </div>
        <div className="glass-surface rounded-2xl px-5 py-4">
          <div className="text-xs text-neutral-400">На проверке</div>
          <div className="mt-1 text-2xl font-semibold text-neutral-100">{loading ? "—" : derived.inReview}</div>
        </div>
        <div className="glass-surface rounded-2xl px-5 py-4">
          <div className="text-xs text-neutral-400">Объём файлов</div>
          <div className="mt-1 text-2xl font-semibold text-neutral-100">{loading ? "—" : formatBytes(derived.totalBytes)}</div>
        </div>
        <div className="glass-surface rounded-2xl px-5 py-4">
          <div className="text-xs text-neutral-400">Форматов</div>
          <div className="mt-1 text-2xl font-semibold text-neutral-100">{loading ? "—" : derived.formats.length}</div>
          <div className="mt-2 text-[11px] text-neutral-400">
            {loading ? "—" : (derived.formats.length ? derived.formats.join(", ") : "Пока нет загруженных файлов")}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="text-sm font-semibold text-neutral-100">Библиотека моделей</div>
        <div className="flex items-center gap-2">
          <div className="text-xs text-neutral-400">Формат</div>
          <select
            value={formatFilter}
            onChange={(ev) => setFormatFilter(ev.target.value)}
            className="rounded-lg border border-discord-border bg-discord-panel2 px-3 py-2 text-sm text-neutral-100 focus:outline-none focus:ring-2 focus:ring-discord-accent/60"
          >
            <option value="">Все форматы</option>
            {derived.formats.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[260px_1fr]">
        <div className="rounded-2xl border border-discord-border bg-discord-panel p-3">
          <div className="flex items-center justify-between gap-2 px-2 pb-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Папки</div>
            <button
              type="button"
              onClick={() => {
                setFolderModalError(null);
                setNewFolderName("");
                setFolderModalOpen(true);
              }}
              className="rounded-md border border-discord-border bg-discord-panel2 px-2 py-1 text-[11px] text-neutral-200 hover:bg-neutral-800/40"
            >
              + Папка
            </button>
          </div>
          <button
            type="button"
            onClick={() => setFolderFilter("__all__")}
            className={clsx(
              "flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm text-neutral-200 hover:bg-discord-panel2/60",
              folderFilter === "__all__" && "bg-discord-panel2"
            )}
          >
            <span>Все</span>
            <span className="glass-pill">{derived.withMeta.length}</span>
          </button>
          <div className="mt-1 space-y-1">
            {derived.foldersList.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFolderFilter(f.key)}
                className={clsx(
                  "flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm text-neutral-200 hover:bg-discord-panel2/60",
                  folderFilter === f.key && "bg-discord-panel2"
                )}
              >
                <span className="min-w-0 truncate">{f.label}</span>
                <span className="glass-pill">{f.count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {loading &&
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-discord-border bg-discord-panel">
                <div className="h-24 rounded-t-2xl bg-discord-panel2 animate-pulse" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-2/3 rounded bg-discord-panel2 animate-pulse" />
                  <div className="h-3 w-1/2 rounded bg-discord-panel2 animate-pulse" />
                </div>
              </div>
            ))}

          {!loading &&
            derived.filtered.map((m) => {
              const st = statusMeta(m.status);
              const ext = m.ext || "—";
              const size = m.latest_version?.size ? formatBytes(m.latest_version.size) : "—";
              const created = formatDate(m.created_at);
              const fileEdited = !!m.file_updated_at;
              const fileUpdated = formatDate(m.file_updated_at ?? null);

              return (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => void openDetails(m)}
                  className="rounded-2xl border border-discord-border bg-discord-panel overflow-hidden text-left hover:border-white/15 hover:bg-discord-panel2/30 transition"
                >
                  <div className={clsx("relative h-24 bg-gradient-to-r", previewGradient(m.id))}>
                    <div className="absolute inset-0 bg-white/5" />
                    <div className="absolute left-4 top-4 flex items-center gap-2">
                      <span className={statusChipClass(st.tone)}>{st.label}</span>
                      {ext !== "—" && <span className="glass-chip">{ext}</span>}
                    </div>
                    <div className="absolute right-4 top-4 text-xs text-neutral-200/90">{size}</div>
                  </div>

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-neutral-100">{m.name}</div>
                        <div className="mt-1 text-xs text-neutral-400">
                          {m.folder ? (folderById.get(m.folder)?.name ?? "Папка") : "Без папки"}
                        </div>
                      </div>
                      <div className="text-right text-[11px] text-neutral-400">
                        <div>{created}</div>
                        {fileEdited && <div className="text-neutral-500">ред. {fileUpdated}</div>}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-xs text-neutral-400">
                      <span>Версий: <span className="text-neutral-200">{m.versions_count}</span></span>
                      {m.latest_version?.file_name ? (
                        <span className="truncate max-w-[55%]">{m.latest_version.file_name}</span>
                      ) : (
                        <span>файл не загружен</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}

          {!loading && derived.filtered.length === 0 && (
            <div className="rounded-2xl border border-discord-border bg-discord-panel p-6 text-sm text-neutral-300 md:col-span-2 xl:col-span-3">
              Ничего не найдено по текущим фильтрам.
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-discord-border bg-discord-panel">
        <div className="border-b border-discord-border px-4 py-3 text-sm font-semibold text-neutral-100">
          Последние обновления
        </div>
        <div className="divide-y divide-discord-border">
          {derived.updates.map((u, idx) => (
            <div key={`${u.kind}-${u.model.id}-${idx}`} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <div className="min-w-0">
                <div className="truncate text-neutral-100">
                  {u.kind === "version" ? "Загружена версия" : "Добавлена модель"}:{" "}
                  <span className="font-semibold">{u.model.name}</span>
                  {u.kind === "version" && u.version ? (
                    <span className="text-neutral-400"> • v{u.version.version} • {getExt(u.version.file_name) || "—"}</span>
                  ) : null}
                </div>
                <div className="mt-0.5 text-xs text-neutral-400">
                  {u.model.department ? departmentById.get(u.model.department) ?? "" : ""}
                </div>
              </div>
              <div className="shrink-0 text-xs text-neutral-400">{formatDate(u.when)}</div>
            </div>
          ))}
          {!loading && derived.updates.length === 0 && (
            <div className="px-4 py-6 text-sm text-neutral-400">Пока нет обновлений.</div>
          )}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-80 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-2xl rounded-xl border border-discord-border bg-discord-panel">
            <div className="flex items-center justify-between border-b border-discord-border px-4 py-3">
              <div className="text-sm font-semibold">Новая 3D‑модель</div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-md px-2 py-1 text-sm text-neutral-300 hover:bg-discord-panel2"
              >
                Закрыть
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 p-4 md:grid-cols-2">
              <label className="space-y-1">
                <div className="text-xs text-neutral-400">Название</div>
                <input
                  value={form.name}
                  onChange={(ev) => setForm((f) => ({ ...f, name: ev.target.value }))}
                  className="w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm"
                />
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
              </label>

              <label className="space-y-1">
                <div className="text-xs text-neutral-400">Папка</div>
                <select
                  value={form.folder}
                  onChange={(ev) =>
                    setForm((f) => ({
                      ...f,
                      folder: ev.target.value ? Number(ev.target.value) : "",
                    }))
                  }
                  className="w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm"
                >
                  <option value="">Без папки</option>
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 md:col-span-2">
                <div className="text-xs text-neutral-400">Статус</div>
                <select
                  value={form.status}
                  onChange={(ev) => setForm((f) => ({ ...f, status: ev.target.value as any }))}
                  className="mt-1 w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm"
                >
                  <option value="draft">Черновик</option>
                  <option value="in_review">На проверке</option>
                  <option value="needs_work">Доработка</option>
                  <option value="approved">Утвержден</option>
                </select>
              </label>

              <div className="md:col-span-2 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs text-neutral-400">Файл модели (опционально)</div>
                    <div className="mt-0.5 text-[11px] text-neutral-500">После создания сразу загрузим как версию v1.</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-xs text-neutral-200 hover:bg-neutral-800/40"
                  >
                    Выбрать файл
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={(ev) => {
                      const file = ev.target.files?.[0] ?? null;
                      setForm((f) => ({ ...f, initialFile: file }));
                      setUploadName(file?.name ?? "");
                    }}
                  />
                </div>

                {uploadName && (
                  <div className="rounded-lg border border-discord-border bg-discord-panel2 px-3 py-2 text-xs text-neutral-200">
                    {uploadName}
                  </div>
                )}
              </div>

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
                disabled={saving || uploading || !form.name.trim()}
                onClick={() => void onSave()}
                className="rounded-md bg-discord-accent px-3 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
              >
                {uploading ? "Загрузка файла..." : saving ? "Сохранение..." : "Создать"}
              </button>
            </div>
          </div>
        </div>
      )}

      {folderModalOpen && (
        <div className="fixed inset-0 z-90 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-xl border border-discord-border bg-discord-panel">
            <div className="flex items-center justify-between border-b border-discord-border px-4 py-3">
              <div className="text-sm font-semibold">Новая папка</div>
              <button
                onClick={() => setFolderModalOpen(false)}
                className="rounded-md px-2 py-1 text-sm text-neutral-300 hover:bg-discord-panel2"
              >
                Закрыть
              </button>
            </div>
            <div className="p-4 space-y-3 text-sm">
              <label className="space-y-1 block">
                <div className="text-xs text-neutral-400">Название</div>
                <input
                  value={newFolderName}
                  onChange={(ev) => setNewFolderName(ev.target.value)}
                  className="w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm"
                />
              </label>
              {folderModalError && (
                <div className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                  {folderModalError}
                </div>
              )}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-discord-border">
                <button
                  onClick={() => setFolderModalOpen(false)}
                  className="rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm text-neutral-200 hover:bg-neutral-800/40"
                  type="button"
                >
                  Отмена
                </button>
                <button
                  disabled={folderModalSaving || !newFolderName.trim()}
                  onClick={() => void createFolder()}
                  className="rounded-md bg-discord-accent px-3 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
                  type="button"
                >
                  {folderModalSaving ? "Сохранение..." : "Создать"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {detailsOpen && selected && (
        <div className="fixed inset-0 z-90 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-3xl rounded-xl border border-discord-border bg-discord-panel">
            <div className="flex items-center justify-between border-b border-discord-border px-4 py-3">
              <div className="text-sm font-semibold">3D‑модель</div>
              <button
                onClick={() => {
                  setDetailsOpen(false);
                  setSelected(null);
                }}
                className="rounded-md px-2 py-1 text-sm text-neutral-300 hover:bg-discord-panel2"
              >
                Закрыть
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2">
              <div className="space-y-3">
                <div className="rounded-lg border border-discord-border bg-discord-panel2 p-3">
                  <div className="text-xs text-neutral-400">Название</div>
                  <div className="mt-1 text-neutral-100 font-semibold">{selected.name}</div>
                  <div className="mt-1 text-xs text-neutral-400">
                    {selected.folder ? (folderById.get(selected.folder)?.name ?? "Папка") : "Без папки"}
                    {selected.department_name ? ` • ${selected.department_name}` : ""}
                  </div>
                </div>

                <label className="space-y-1 block">
                  <div className="text-xs text-neutral-400">Статус</div>
                  <select
                    value={detailsStatus}
                    onChange={(ev) => setDetailsStatus(ev.target.value)}
                    className="w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm text-neutral-100"
                  >
                    <option value="draft">Черновик</option>
                    <option value="in_review">На проверке</option>
                    <option value="needs_work">Доработка</option>
                    <option value="approved">Утвержден</option>
                  </select>
                </label>

                <label className="space-y-1 block">
                  <div className="text-xs text-neutral-400">Папка</div>
                  <select
                    value={detailsFolder}
                    onChange={(ev) => setDetailsFolder(ev.target.value ? Number(ev.target.value) : "")}
                    className="w-full rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm text-neutral-100"
                  >
                    <option value="">Без папки</option>
                    {folders.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-neutral-100">Файлы / версии</div>
                  {selected.latest_version && (
                    <a
                      href={`${API_BASE}/api/v1/models3d/models3d/${selected.id}/download/${selected.latest_version.version}/`}
                      className="rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-xs text-neutral-200 hover:bg-neutral-800/40"
                    >
                      Скачать последнюю
                    </a>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 rounded-lg border border-discord-border bg-discord-panel2 px-3 py-2">
                  <div className="min-w-0">
                    <div className="text-xs text-neutral-300">Загрузить новую версию</div>
                    <div className="truncate text-[11px] text-neutral-500">{detailsUploadName || "Файл не выбран"}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={detailsUploading}
                      onClick={() => detailsFileInputRef.current?.click()}
                      className="rounded-md border border-discord-border bg-discord-panel px-2 py-1 text-xs text-neutral-200 hover:bg-neutral-800/40 disabled:opacity-50"
                    >
                      Выбрать
                    </button>
                    <button
                      type="button"
                      disabled={detailsUploading || !detailsUploadName}
                      onClick={() => {
                        const el = detailsFileInputRef.current;
                        const file = el?.files?.[0];
                        if (file) void uploadNewVersion(file);
                      }}
                      className="rounded-md bg-discord-accent px-2 py-1 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
                    >
                      {detailsUploading ? "Загрузка..." : "Загрузить"}
                    </button>
                    <input
                      ref={detailsFileInputRef}
                      type="file"
                      className="hidden"
                      onChange={(ev) => {
                        const f = ev.target.files?.[0];
                        setDetailsUploadName(f?.name ?? "");
                      }}
                    />
                  </div>
                </div>
                <div className="max-h-[45vh] overflow-auto rounded-lg border border-discord-border bg-discord-panel2">
                  {detailsLoading && <div className="px-3 py-3 text-sm text-neutral-400">Загрузка...</div>}
                  {!detailsLoading && detailsVersions.length === 0 && (
                    <div className="px-3 py-3 text-sm text-neutral-400">Файлы ещё не загружены.</div>
                  )}
                  {!detailsLoading &&
                    detailsVersions.map((v) => (
                      <div key={v.id} className="flex items-center justify-between gap-2 border-t border-discord-border px-3 py-2 text-sm">
                        <div className="min-w-0">
                          <div className="truncate text-neutral-100">
                            v{v.version} • {v.file_name}
                          </div>
                          <div className="mt-0.5 text-xs text-neutral-400">
                            {getExt(v.file_name) || "—"} • {formatBytes(v.size)} • {formatDate(v.created_at)}
                          </div>
                        </div>
                        <a
                          href={`${API_BASE}/api/v1/models3d/models3d/${selected.id}/download/${v.version}/`}
                          className="shrink-0 rounded-md border border-discord-border bg-discord-panel px-2 py-1 text-xs text-neutral-200 hover:bg-neutral-800/40"
                        >
                          Скачать
                        </a>
                      </div>
                    ))}
                </div>
              </div>

              {detailsError && (
                <div className="md:col-span-2 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                  {detailsError}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-discord-border px-4 py-3">
              <button
                type="button"
                onClick={() => void deleteSelected()}
                disabled={detailsSaving}
                className="rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200 hover:bg-red-500/15 disabled:opacity-50"
              >
                Удалить из базы
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDetailsOpen(false);
                    setSelected(null);
                  }}
                  className="rounded-md border border-discord-border bg-discord-panel2 px-3 py-2 text-sm text-neutral-200 hover:bg-neutral-800/40"
                >
                  Закрыть
                </button>
                <button
                  type="button"
                  onClick={() => void saveDetails()}
                  disabled={detailsSaving}
                  className="rounded-md bg-discord-accent px-3 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
                >
                  {detailsSaving ? "Сохранение..." : "Сохранить"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

