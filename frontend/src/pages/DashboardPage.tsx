function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-discord-border bg-discord-panel p-4">
      <div className="text-sm font-semibold text-neutral-100">{title}</div>
      <div className="mt-3 text-sm text-neutral-300">{children}</div>
    </div>
  );
}

export function DashboardPage() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Card title="Отделы (пример)">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span>Маркетинг</span>
            <span className="text-neutral-400">2.2 млн ₽</span>
          </div>
          <div className="h-2 rounded bg-neutral-800">
            <div className="h-2 w-[70%] rounded bg-discord-accent" />
          </div>
          <div className="flex items-center justify-between">
            <span>Логистика</span>
            <span className="text-neutral-400">1.1 млн ₽</span>
          </div>
          <div className="h-2 rounded bg-neutral-800">
            <div className="h-2 w-[40%] rounded bg-sky-500" />
          </div>
        </div>
      </Card>

      <Card title="Последние события (пример)">
        <ul className="space-y-2">
          <li>
            <span className="text-neutral-100">Счёт №1847</span> —{" "}
            <span className="text-neutral-400">оплата подтверждена</span>
          </li>
          <li>
            <span className="text-neutral-100">Документ</span> —{" "}
            <span className="text-neutral-400">согласован</span>
          </li>
          <li>
            <span className="text-neutral-100">Склад</span> —{" "}
            <span className="text-neutral-400">требует пополнения</span>
          </li>
        </ul>
      </Card>

      <Card title="Активные задачи (пример)">
        <div className="text-neutral-400">
          Здесь позже будет таблица задач/согласований.
        </div>
      </Card>
    </div>
  );
}

