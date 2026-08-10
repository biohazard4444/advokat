# Сайт-визитка адвоката Павлюк В.А. — план реализации

**Goal:** Создать одностраничный сайт-визитку по ТЗ из задания.pdf

**Architecture:** Статический HTML + CSS (Tailwind CDN + custom) + Vanilla JS

**Tech Stack:** HTML5, Tailwind CSS (CDN), Google Fonts (Playfair Display + Inter), Vanilla JS

## Global Constraints
- Primary color: #7E22CE (фиолетовый)
- Background: #F5F5F5, Surface: #FFFFFF, Text: #333333, Accent: #A855F7
- Fonts: Playfair Display (headings) + Inter (body)
- 8px spacing system, 12-column grid (max-width 1200px)
- Mobile-first, breakpoints: 640/768/1024/1280px
- WCAG AA: contrast ≥4.5:1, focus outlines ≥2px, tap targets ≥44×44px
- prefers-reduced-motion support
- Semantic HTML with ARIA roles

## Tasks

### T1: Базовая структура (index.html + head + SEO)
- Семантический HTML5 каркас
- Meta tags, Open Graph, Schema.org JSON-LD
- Подключение Google Fonts, Tailwind CDN, custom CSS

### T2: Шапка (Header)
- Sticky header, логотип + навигация
- Гамбургер-меню на мобилке
- Плавная прокрутка к секциям

### T3: Hero section
- Крупный заголовок + подзаголовок + CTA кнопка
- Placeholder для фото

### T4: Специализация (Who I Help)
- Список сфер деятельности с иконками
- 2 колонки на десктопе

### T5: Услуги (Services)
- Карточки услуг (6 шт.) в сетке
- Hover эффекты, тени

### T6: Доверие (Trust)
- Блок достижений (цифры + иконки)
- Отзывы (3 карточки)

### T7: Кейсы (Results)
- 3 карточки кейсов

### T8: Процесс работы (Timeline)
- 5 шагов, горизонтальный на десктопе, вертикальный на мобилке

### T9: Стоимость (Pricing)
- Таблица/карточки с ценами

### T10: FAQ (Accordion)
- Аккордеон с aria-expanded, keyboard support
- WAI-ARIA accordion pattern

### T11: Контакты + Footer
- Контактная форма (name, phone, email, comment)
- Адрес, телефон, карта (placeholder)

### T12: JavaScript
- Mobile menu toggle
- FAQ accordion
- Smooth scroll
- Scroll animations (IntersectionObserver)
- Sticky header shadow

### T13: CSS (design tokens + component styles)
- CSS custom properties
- Typography responsive sizes
- Component styles
- Animations + prefers-reduced-motion