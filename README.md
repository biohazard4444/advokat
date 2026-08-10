# Сайт адвоката Павлюк В.А.

Лендинг с серверной обработкой заявок и отправкой уведомлений на email.

## Структура

```text
frontend/                    Статический сайт
  index.html
  privacy.html
  css/style.css
  js/main.js
  assets/
backend/                     Node.js / Express API
  server.js
  routes/lead.routes.js
  controllers/lead.controller.js
  services/email.service.js
  middleware/
  .env.example
```

## Локальный запуск

```powershell
cd backend
npm install
Copy-Item .env.example .env
# Заполните SMTP-параметры в .env
npm start
```

Откройте `http://localhost:3001/`. Express раздаёт frontend и API с одного домена.

## Переменные окружения

Скопируйте `backend/.env.example` в `backend/.env` и укажите:

| Переменная | Назначение |
|---|---|
| `PORT` | Порт сервера, по умолчанию `3001` |
| `FRONTEND_ORIGIN` | Origin фронтенда, если frontend раздаётся с другого домена |
| `TRUST_PROXY` | `true` только за доверенным reverse proxy |
| `SMTP_HOST` | SMTP-сервер почтового провайдера |
| `SMTP_PORT` | SMTP-порт, обычно `465` или `587` |
| `SMTP_SECURE` | `true` для SSL/TLS на 465, иначе `false` |
| `SMTP_USER` | SMTP-логин |
| `SMTP_PASSWORD` | Пароль приложения / SMTP-пароль |
| `MAIL_FROM` | Адрес отправителя |
| `MAIL_TO` | Адрес адвоката для получения заявок |

Не коммитьте `.env`. Для Gmail, Яндекс Почты и многих других провайдеров используйте пароль приложения, а не основной пароль ящика.

## API

- `GET /api/health` → `{ "status": "ok" }`
- `POST /api/lead` — заявка из формы. Сервер валидирует имя и телефон, ограничивает запросы до 5 за 15 минут с IP, обрабатывает honeypot и отправляет email.

## Проверка формы

1. Заполните `.env` настоящими SMTP-данными.
2. Откройте `http://localhost:3001/`.
3. Заполните имя и телефон, при необходимости добавьте сообщение и примите условия обработки данных.
4. Нажмите «Отправить заявку».
5. Проверьте письмо на `MAIL_TO` с темой «Новая заявка с сайта — консультация».

При временной ошибке SMTP пользователю показывается нейтральное сообщение, а техническая причина остаётся только в server log.

## Деплой

Для простого деплоя разместите backend и frontend вместе: Express уже раздаёт папку `frontend/`.

1. На VPS, Render или Railway укажите команду запуска `npm start` из папки `backend`.
2. Заполните все SMTP-переменные окружения в панели провайдера.
3. Установите `TRUST_PROXY=true`, если приложение находится за reverse proxy.
4. После подключения домена замените `https://example.com` в `frontend/robots.txt` и `frontend/sitemap.xml` на реальный домен.
5. После определения домена при необходимости добавьте canonical URL в HTML.
