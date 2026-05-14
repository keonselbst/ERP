import { useEffect, useState } from "react";

type Budget = {
  id: number;
  department: number;
  period_start: string;
  period_end: string;
  planned_amount: string;
  currency: string;
};

type Expense = {
  id: number;
  department: number;
  category: string;
  amount: string;
  currency: string;
  occurred_at: string;
  status: string;
};

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export function FinancePage() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [bRes, eRes] = await Promise.all([
        fetch(`${API_BASE}/api/v1/finance/budgets/`, { credentials: "include" }),
        fetch(`${API_BASE}/api/v1/costs/expenses/`, { credentials: "include" }),
      ]);
      if (bRes.ok) {
        const b = await bRes.json();
        setBudgets(b.results ?? []);
      }
      if (eRes.ok) {
        const e = await eRes.json();
        setExpenses(e.results ?? []);
      }
      setLoading(false);
    }
    void load();
  }, []);

  return (
    <div className="space-y-4">
      <div className="text-lg font-semibold">Финансы</div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="rounded-xl border border-discord-border bg-discord-panel">
          <div className="border-b border-discord-border px-4 py-3 text-sm text-neutral-300">
            Бюджеты {loading ? "" : `(${budgets.length})`}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-neutral-400">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Отдел</th>
                  <th className="px-4 py-3">Период</th>
                  <th className="px-4 py-3">План</th>
                </tr>
              </thead>
              <tbody className="text-neutral-200">
                {budgets.map((b) => (
                  <tr key={b.id} className="border-t border-discord-border">
                    <td className="px-4 py-3">{b.id}</td>
                    <td className="px-4 py-3">{b.department}</td>
                    <td className="px-4 py-3">
                      {b.period_start} — {b.period_end}
                    </td>
                    <td className="px-4 py-3">
                      {b.planned_amount} {b.currency}
                    </td>
                  </tr>
                ))}
                {!loading && budgets.length === 0 && (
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
            Затраты {loading ? "" : `(${expenses.length})`}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-neutral-400">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Категория</th>
                  <th className="px-4 py-3">Сумма</th>
                  <th className="px-4 py-3">Статус</th>
                </tr>
              </thead>
              <tbody className="text-neutral-200">
                {expenses.map((e) => (
                  <tr key={e.id} className="border-t border-discord-border">
                    <td className="px-4 py-3">{e.id}</td>
                    <td className="px-4 py-3">{e.category}</td>
                    <td className="px-4 py-3">
                      {e.amount} {e.currency}
                    </td>
                    <td className="px-4 py-3">{e.status}</td>
                  </tr>
                ))}
                {!loading && expenses.length === 0 && (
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

