import { useEffect, useState } from "react";

type Material = {
  id: number;
  sku: string;
  name: string;
  unit: string;
  min_stock: string;
};

type StockItem = {
  id: number;
  material: number;
  warehouse: string;
  on_hand: string;
  reserved: string;
};

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export function WarehousePage() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [stock, setStock] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [mRes, sRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/materials/materials/`, { credentials: "include" }),
        fetch(`${API_BASE}/api/v1/materials/stock/`, { credentials: "include" }),
      ]);
      if (mRes.ok) {
        const m = await mRes.json();
        setMaterials(m.results ?? []);
      }
      if (sRes.ok) {
        const s = await sRes.json();
        setStock(s.results ?? []);
      }
      setLoading(false);
    }
    void load();
  }, []);

  return (
    <div className="space-y-4">
      <div className="text-lg font-semibold">Материалы и склад</div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-xl border border-discord-border bg-discord-panel">
          <div className="border-b border-discord-border px-4 py-3 text-sm text-neutral-300">
            Номенклатура {loading ? "" : `(${materials.length})`}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-neutral-400">
                <tr>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Название</th>
                  <th className="px-4 py-3">Ед.</th>
                  <th className="px-4 py-3">Мин.</th>
                </tr>
              </thead>
              <tbody className="text-neutral-200">
                {materials.map((m) => (
                  <tr key={m.id} className="border-t border-discord-border">
                    <td className="px-4 py-3">{m.sku}</td>
                    <td className="px-4 py-3">{m.name}</td>
                    <td className="px-4 py-3">{m.unit}</td>
                    <td className="px-4 py-3">{m.min_stock}</td>
                  </tr>
                ))}
                {!loading && materials.length === 0 && (
                  <tr>
                    <td className="px-4 py-6 text-neutral-400" colSpan={4}>
                      Нет данных.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-discord-border bg-discord-panel">
          <div className="border-b border-discord-border px-4 py-3 text-sm text-neutral-300">
            Остатки {loading ? "" : `(${stock.length})`}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-neutral-400">
                <tr>
                  <th className="px-4 py-3">Материал</th>
                  <th className="px-4 py-3">Склад</th>
                  <th className="px-4 py-3">В наличии</th>
                  <th className="px-4 py-3">Резерв</th>
                </tr>
              </thead>
              <tbody className="text-neutral-200">
                {stock.map((s) => (
                  <tr key={s.id} className="border-t border-discord-border">
                    <td className="px-4 py-3">{s.material}</td>
                    <td className="px-4 py-3">{s.warehouse}</td>
                    <td className="px-4 py-3">{s.on_hand}</td>
                    <td className="px-4 py-3">{s.reserved}</td>
                  </tr>
                ))}
                {!loading && stock.length === 0 && (
                  <tr>
                    <td className="px-4 py-6 text-neutral-400" colSpan={4}>
                      Нет данных.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

