# Сайт адвоката Павлюк В.А.

Лендинг адвоката в Донецке (ДНР) с серверной обработкой заявок, управлением через админ-панель и деплоем на Vercel.

**Цветовая палитра**: глубокий бордовый `#7A1F2B` + стальной `#52616D` + холодный белый `#F4F6F8`. Единая палитра для сайта и админки.

## Структура проекта

```text
advokat/
  frontend/                       Статический сайт (лендинг + админка)
    index.html                    Главная страница
    cases.html                    Страница дел
    reviews.html                  Страница отзывов
    privacy.html                  Политика конфиденциальности
    admin.html                    Админ-панель
    admin.js                      Логика админ-панели
    admin.css                     Стили админ-панели
    css/style.css                 Основные стили
    js/main.js                    Логика лендинга (формы, FAQ, лоадер, лайтбокс)
    images/
      lawyer.jpg                  Фото адвоката
      иконки/                     SVG-иконки услуг (14 шт.)
      услуги/                     Фото услуг
    robots.txt
    sitemap.xml
  backend/                        Node.js / Express API
    server.js                     Точка входа
    app.js                        Express-приложение (CORS, Helmet, роуты)
    db/
      database.js                 Подключение SQLite (better-sqlite3)
      init.js                     Инициализация таблиц + миграции
    routes/
      lead.routes.js              Заявки с сайта
      case.routes.js              Дела (CRUD + загрузка фото)
      review.routes.js            Отзывы (модерация)
      order.routes.js             Заявки (архив/удаление)
      admin.routes.js             Авторизация админа
    controllers/
      lead.controller.js          Обработка заявок + honeypot
      case.controller.js          CRUD дел с управлением изображениями
      review.controller.js        CRUD отзывов + модерация
      order.controller.js         Управление заявками
      admin.controller.js         Логин + JWT
    services/
      email.service.js            Отправка email через nodemailer
    middleware/
      auth.js                     JWT-авторизация
      rate-limit.js               Ограничение частоты запросов
      error-handler.js            Обработка ошибок
    data/                         База данных и seed-данные
    uploads/                      Загруженные файлы (фото дел)
    seed.js                       Заполнение БД тестовыми данными
    __tests__/                    Jest-тесты
  api/
    index.js                      Vercel serverless entry point
  build-static.js                 Сборка статики для Vercel
  vercel.json                     Конфигурация Vercel
  package.json                    Root package (playwright-core)
```

## Функционал

### Лендинг
- **Hero-секция** с фото адвоката и CTA-кнопкой
- **Услуги** (14 категорий) с SVG-иконками и фото
- **Статистика**: опыт, расположение
- **Отзывы** с рейтингом (загрузка с API)
- **Дела** с фото и результатами
- **Цены** (3 тарифных плана)
- **FAQ** (аккордеон)
- **Контакты** с формой заявки
- **Адаптивный дизайн** (mobile, tablet, desktop)
- **Лоадер** с анимированными весами
- **Лайтбокс** для просмотра фото дел

### Админ-панель (`/admin.html`)
- JWT-авторизация
- **Заявки**: просмотр, архивирование, удаление (после архивации)
- **Дела**: CRUD с загрузкой до 10 фото, превью, lightbox
- **Отзывы**: модерация (одобрение/удаление), просмотр опубликованных
- Авто-обновление заявок каждые 5 секунд

### API

| Endpoint | Метод | Описание | Авторизация |
|---|---|---|---|
| `/api/health` | GET | Проверка здоровья сервера | Нет |
| `/api/lead` | POST | Отправка заявки (rate-limit: 5/15мин) | Нет |
| `/api/cases` | GET | Список дел | Нет |
| `/api/cases/:id` | GET | Одно дело | Нет |
| `/api/cases` | POST | Создать дело | JWT |
| `/api/cases/:id` | PUT | Обновить дело | JWT |
| `/api/cases/:id` | DELETE | Удалить дело | JWT |
| `/api/reviews` | GET | Одобренные отзывы | Нет |
| `/api/reviews/stats` | GET | Статистика отзывов | Нет |
| `/api/reviews` | POST | Создать отзыв (модерация) | Нет |
| `/api/reviews/pending` | GET | Отзывы на модерации | JWT |
| `/api/reviews/:id/approve` | PATCH | Одобрить отзыв | JWT |
| `/api/reviews/:id` | DELETE | Удалить отзыв | JWT |
| `/api/orders` | GET | Список заявок | JWT |
| `/api/orders/:id/read` | PATCH | Отметить как прочитанную | JWT |
| `/api/orders/:id/archive` | PATCH | Архивировать | JWT |
| `/api/orders/:id` | DELETE | Удалить заявку | JWT |
| `/api/admin/login` | POST | Авторизация (login + password) | Нет |
| `/api/admin/me` | GET | Текущий админ | JWT |

## Локальный запуск

```powershell
# Один команда — ставит зависимости и запускает сервер
npm run dev
```

Откройте `http://localhost:3001/`. Express раздаёт frontend и API с одного домена. Пароль админа: `admin`/`admin123` (из `.env`).

Если нужно перезапустить после изменений — просто остановите (Ctrl+C) и запустите `npm run dev` снова.

## Переменные окружения

Скопируйте `backend/.env.example` в `backend/.env` и укажите:

| Переменная | Назначение |
|---|---|
| `PORT` | Порт сервера, по умолчанию `3001` |
| `FRONTEND_ORIGIN` | Origin фронтенда для CORS |
| `TRUST_PROXY` | `true` за reverse proxy |
| `JWT_SECRET` | Секрет для JWT-токенов (обязательно для админки) |
| `ADMIN_LOGIN` | Логин администратора (создаётся автоматически) |
| `ADMIN_PASSWORD` | Пароль администратора (создаётся автоматически) |
| `SMTP_HOST` | SMTP-сервер |
| `SMTP_PORT` | SMTP-порт (`465` или `587`) |
| `SMTP_SECURE` | `true` для SSL на 465 |
| `SMTP_USER` | SMTP-логин |
| `SMTP_PASSWORD` | Пароль приложения |
| `MAIL_FROM` | Адрес отправителя |
| `MAIL_TO` | Адрес адвоката для получения заявок |

Не коммитьте `.env`. Используйте пароль приложения, а не основной пароль ящика.

## Тесты

```powershell
cd backend
npm test
```

Тесты покрывают: admin controller, case controller, lead controller, review controller, email service, rate-limit.

## Деплой

### Vercel (рекомендуется)

1. Подключите репозиторий к Vercel
2. `vercel.json` настроен: `buildCommand: node build-static.js`, `outputDirectory: dist`
3. API работает через `api/index.js` (serverless function)
4. Заполните переменные окружения в настройках Vercel

### VPS / Railway / Render

1. Укажите команду запуска `npm start` из папки `backend`
2. Заполните SMTP-переменные в панели провайдера
3. Установите `TRUST_PROXY=true` за reverse proxy
4. Замените домен в `robots.txt` и `sitemap.xml`

## Технологии

- **Frontend**: HTML, CSS (Custom Properties), vanilla JavaScript
- **Backend**: Node.js, Express, better-sqlite3, JWT, bcryptjs, nodemailer, multer
- **Тесты**: Jest, Supertest
- **Деплой**: Vercel (static + serverless)
