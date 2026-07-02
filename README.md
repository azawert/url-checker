# URL Checker

Full stack приложение для асинхронной проверки списка URL через HTTP HEAD.

Стек:

- Backend: Node.js, TypeScript, NestJS, in-memory storage
- Frontend: React, TypeScript, Vite, TanStack Query, Zustand
- Runtime: Docker Compose, nginx для отдачи frontend и proxy `/api`

## Быстрый запуск через Docker

Требования:

- Docker Desktop

Запуск из корня проекта:

```bash
docker compose up -d --build
```

После запуска:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000/api`
- Swagger: `http://localhost:3000/docs`
- Healthcheck: `http://localhost:3000/ready`

Проверка контейнеров:

```bash
docker compose ps
```

Остановка:

```bash
docker compose down
```

## Локальный запуск для разработки

Требования:

- Node.js 22
- pnpm 10

Установка зависимостей:

```bash
pnpm install
```

Запуск backend:

```bash
pnpm api:dev
```

Запуск frontend во втором терминале:

```bash
pnpm web:dev
```

Локальные адреса:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000/api`
- Swagger: `http://localhost:3000/docs`

Frontend в dev-режиме ходит на backend через Vite proxy `/api -> http://localhost:3000`, поэтому отдельный `.env` для обычного локального запуска не нужен.

## Переменные окружения

Backend поддерживает переменные из `apps/api/.env.example`:

| Переменная                | Значение по умолчанию | Описание                                                         |
| ------------------------- | --------------------- | ---------------------------------------------------------------- |
| `NODE_ENV`                | `development`         | Режим запуска                                                    |
| `PORT`                    | `3000`                | Порт backend                                                     |
| `HTTP_HEAD_TIMEOUT_MS`    | `5000`                | Timeout для HEAD-запроса                                         |
| `JOB_URL_CONCURRENCY`     | `5`                   | Максимум одновременных HEAD-запросов на одно задание             |
| `JOB_RESULT_DELAY_MAX_MS` | `10000`               | Максимальная искусственная задержка перед сохранением результата |
| `MAX_URLS_PER_JOB`        | `100`                 | Максимальное количество URL в одном задании                      |

Frontend поддерживает `VITE_API_BASE_URL`, но обычно его лучше не задавать: по умолчанию используется текущий origin, а `/api` проксируется через Vite или nginx.

Пересобрать и поднять Docker:

```bash
docker compose up -d --build
```

Посмотреть логи:

```bash
docker compose logs -f api
docker compose logs -f web
```

Проверить API вручную:

```bash
curl http://localhost:3000/ready
curl http://localhost:3000/api/jobs
```

Создать задание:

```bash
curl -X POST http://localhost:3000/api/jobs \
  -H "Content-Type: application/json" \
  -d "{\"urls\":[\"https://example.com\"]}"
```
