import { useEffect, useState } from "react";

type Doc = {
  id: number;
  title: string;
  doc_type: string;
  status: string;
  versions_count: number;
};

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export function DocsPage() {
  const [items, setItems] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/v1/docs/documents/`, {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setItems(data.results ?? []);
      }
      setLoading(false);
    }
    void load();
  }, []);

  return (
    <div className="space-y-4">
      <div className="text-lg font-semibold">Документация</div>
      <div className="rounded-xl border border-discord-border bg-discord-panel">
        <div className="border-b border-discord-border px-4 py-3 text-sm text-neutral-300">
          {loading ? "Загрузка..." : `Всего: ${items.length}`}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-neutral-400">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Название</th>
                <th className="px-4 py-3">Тип</th>
                <th className="px-4 py-3">Статус</th>
                <th className="px-4 py-3">Версий</th>
              </tr>
            </thead>
            <tbody className="text-neutral-200">
              {items.map((d) => (
                <tr key={d.id} className="border-t border-discord-border">
                  <td className="px-4 py-3">{d.id}</td>
                  <td className="px-4 py-3">{d.title}</td>
                  <td className="px-4 py-3">{d.doc_type || "—"}</td>
                  <td className="px-4 py-3">{d.status}</td>
                  <td className="px-4 py-3">{d.versions_count}</td>
                </tr>
              ))}
              {!loading && items.length === 0 && (
                <tr>
                  <td className="px-4 py-6 text-neutral-400" colSpan={5}>
                    Пока пусто — создайте документ через API/админку, затем загрузите версии.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

