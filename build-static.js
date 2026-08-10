const fs = require('fs');
const path = require('path');

const ROOT = __dirname;

// Hardcoded data (same as seed.js)
const cases = [
  { title: 'Наследственный спор между родственниками', description: 'Клиент обратился с ситуацией, когда несколько родственников претендовали на одну и ту же квартиру по разным основаниям. Провели анализ документов, подготовили доказательную базу и добились мирного соглашения без длительного судебного разбирательства.', result: 'Мирное соглашение', image: null },
  { title: 'Возврат средств, списанных банком', description: 'Клиенту неправомерно списали крупную сумму со счёта. Подготовили досудебную претензию, а затем исковое заявление. Суд полностью удовлетворил требования клиента — средства возвращены в полном объёме.', result: 'Средства возвращены в полном объёме', image: null },
  { title: 'Раздел имущества при разводе', description: 'Сложный раздел совместно нажитого имущества: квартира, автомобиль, бизнес. Собрали доказательства вклада клиента, провели оценку имущества. Суд принял решение в пользу клиента — квартира и основная часть имущества сохранены.', result: 'Положительное решение суда', image: null },
  { title: 'Трудовой спор с работодателем', description: 'Клиента незаконно уволили без выходного пособия. Подготовили жалобу в трудовую инспекцию и исковое заявление. Суд восстановил клиента на работе и взыскал компенсацию за вынужденный прогул.', result: 'Восстановление на работе + компенсация', image: null },
  { title: 'Спор с застройщиком по ДДУ', description: 'Застройщик задержал передачу квартиры на 8 месяцев и отказывался выплачивать неустойку. Подготовили претензию, затем иск. Взыскали неустойку, компенсацию морального вреда и штраф в пользу клиента.', result: 'Взыскана неустойка и компенсация', image: null },
];

const reviews = [
  { author_name: 'Елена М.', city: 'Донецк', text: 'Спасибо Виктории Александровне! Помогла быстро решить вопрос с наследством. Всё объяснила понятным языком и вела дело профессионально. Очень благодарна за помощь!' },
  { author_name: 'Андрей К.', city: 'Донецк', text: 'Обратился по семейному спору. Виктория Александровна нашла оптимальное решение, сэкономила время и нервы. Рекомендую!' },
  { author_name: 'Марина С.', city: 'Макеевка', text: 'Профессиональный подход к делу. Всегда на связи, отвечает на все вопросы. Очень довольна результатом — дело решили в мою пользу.' },
  { author_name: 'Игорь П.', city: 'Донецк', text: 'Помогли разобраться с договором купли-продажи квартиры. Нашли несколько рисков, которые я сам не заметил. Сэкономил благодаря этому значительную сумму.' },
  { author_name: 'Ольга В.', city: 'Донецк', text: 'Вела моё дело о разделе имущества при разводе. Отстояла мои интересы на 100%. Профессионал высокого уровня.' },
  { author_name: 'Сергей Н.', city: 'Енакиево', text: 'Обратился по спору с банком — неправомерно списали деньги. Виктория Александровна подготовила претензию и иск. Деньги вернули полностью. Спасибо!' },
  { author_name: 'Татьяна Д.', city: 'Донецк', text: 'Консультация по наследственному делу была очень подробной и понятной. Все мои вопросы были разобраны, получил чёткий план действий. Рекомендую!' },
];

function esc(s) { return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

// Read index.html
let html = fs.readFileSync(path.join(ROOT, 'frontend', 'index.html'), 'utf8');

// Cases
const casesGridHtml = cases.map(c => `
          <article class="case-card">
            <div class="case-card__icon"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
            <h3 class="case-card__title">${c.title}</h3>
            <p class="case-card__text">${c.description}</p>
            ${c.result ? `<span class="case-card__result">Результат: ${c.result}</span>` : ''}
          </article>`).join('\n');

html = html.replace(
  `<div class="cases__grid" id="cases-grid">\n          <p class="cases__loading">Загрузка дел...</p>\n        </div>`,
  `<div class="cases__grid" id="cases-grid">${casesGridHtml}\n        </div>`
);

// Reviews
const reviewsGridHtml = reviews.map(r => `
            <blockquote class="review-card">
              <p class="review-card__text">&laquo;${esc(r.text)}&raquo;</p>
              <footer>
                <cite class="review-card__author">${esc(r.author_name)}${r.city ? ', ' + esc(r.city) : ''}</cite>
              </footer>
            </blockquote>`).join('\n');

html = html.replace(
  /<div class="reviews__grid" id="reviews-grid">[\s\S]*?<\/div>\s*\n\s*<div id="reviews-more-wrap"[\s\S]*?<\/div>/,
  `<div class="reviews__grid" id="reviews-grid">${reviewsGridHtml}\n          </div>`
);

// Remove review form (no backend on static deploy)
html = html.replace(/<div class="review-form-wrap">[\s\S]*?<\/div>\s*\n\s*<\/div>\s*\n\s*<\/div>/, '');

// Remove dynamic JS loaders for cases/reviews
html = html.replace(/\/\* ---- Load Cases[\s\S]*?\/\* ---- Load Reviews/, '/* ---- Load Reviews');
html = html.replace(/\/\* ---- Load Reviews[\s\S]*?\/\* ---- Review Form/, '');
html = html.replace(/\/\* ---- Review Form[\s\S]*?const form = document\.getElementById/, 'const form = document.getElementById');

// Write output
const outDir = path.join(ROOT, 'dist');
if (fs.existsSync(outDir)) fs.rmSync(outDir, { recursive: true });

function copyDir(src, dest) {
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(srcPath, destPath);
    else fs.copyFileSync(srcPath, destPath);
  }
}

copyDir(path.join(ROOT, 'frontend'), outDir);
fs.writeFileSync(path.join(outDir, 'index.html'), html);

// Remove admin files (no backend)
fs.unlinkSync(path.join(outDir, 'admin.html'));
fs.unlinkSync(path.join(outDir, 'admin.js'));
fs.unlinkSync(path.join(outDir, 'admin.css'));

console.log(`Build complete: ${cases.length} cases, ${reviews.length} reviews`);
