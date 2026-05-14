# ERP (Django/DRF + React) — CorpBase

## Быстрый старт (dev)

1) Скопируйте переменные окружения:

```bash
cp .env.example .env
```

2) Запустите сервисы:

```bash
docker compose up --build
```

Откроется:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8000/api/v1/`
- Swagger: `http://localhost:8000/api/schema/swagger-ui/`
- Через reverse-proxy (похоже на prod): `http://localhost:8080`

## Структура
- `backend/` — Django/DRF
- `frontend/` — React + TypeScript (Vite)
- `infra/` — инфраструктурные файлы (для прод/он‑прем деплоя, позже)

## Важно (Windows окружение)
- В вашей системе сейчас не обнаружены команды `docker` и `git` в PATH. Чтобы запустить проект как задумано, поставьте **Docker Desktop** (Windows) и включите `docker compose`.\n

