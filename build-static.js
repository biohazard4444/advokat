const fs = require('fs');
const path = require('path');
const { cases, reviews } = require('./backend/data/seed-data');

const ROOT = __dirname;

function esc(s) { return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

// Read index.html
let html = fs.readFileSync(path.join(ROOT, 'frontend', 'index.html'), 'utf8');

// Cases
const casesGridHtml = cases.map(c => `
          <article class="case-card">
            <div class="case-card__icon"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>
            <h3 class="case-card__title">${esc(c.title)}</h3>
            <p class="case-card__text">${esc(c.description)}</p>
            ${c.result ? `<span class="case-card__result">Результат: ${esc(c.result)}</span>` : ''}
          </article>`).join('\n');

html = html.replace(
  `<div class="cases__grid" id="cases-grid">\n          <p class="cases__loading">Загрузка дел...</p>\n        </div>`,
  `<div class="cases__grid" id="cases-grid">${casesGridHtml}\n        </div>`
);

// Reviews
const reviewsGridHtml = reviews.map(r => {
  const stars = r.rating ? '&#9733;'.repeat(r.rating) + '&#9734;'.repeat(5 - r.rating) : '';
  return `
            <blockquote class="review-card">
              <p class="review-card__text">&laquo;${esc(r.text)}&raquo;</p>
              ${stars ? `<span class="review-card__stars">${stars}</span>` : ''}
              <footer>
                <cite class="review-card__author">${esc(r.author_name)}${r.city ? ', ' + esc(r.city) : ''}</cite>
              </footer>
            </blockquote>`;
}).join('\n');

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

// ===== Build reviews.html =====
let reviewsPage = fs.readFileSync(path.join(ROOT, 'frontend', 'reviews.html'), 'utf8');
reviewsPage = reviewsPage.replace(
  '<div class="reviews__grid" id="reviews-grid">\n          <p class="reviews__loading">Загрузка отзывов...</p>\n        </div>',
  `<div class="reviews__grid" id="reviews-grid">${reviewsGridHtml}\n        </div>`
);
// Remove inline fetch script (data is now pre-rendered)
reviewsPage = reviewsPage.replace(/<script>[\s\S]*?<\/script>/, '');

// ===== Build cases.html =====
let casesPage = fs.readFileSync(path.join(ROOT, 'frontend', 'cases.html'), 'utf8');
casesPage = casesPage.replace(
  '<div class="cases__grid" id="cases-grid">\n          <p class="cases__loading">Загрузка дел...</p>\n        </div>',
  `<div class="cases__grid" id="cases-grid">${casesGridHtml}\n        </div>`
);
// Remove inline fetch script (data is now pre-rendered)
casesPage = casesPage.replace(/<script>[\s\S]*?<\/script>/, '');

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
fs.writeFileSync(path.join(outDir, 'reviews.html'), reviewsPage);
fs.writeFileSync(path.join(outDir, 'cases.html'), casesPage);

// Admin panel (copied as-is, no static pre-rendering needed)
const adminFiles = ['admin.html', 'admin.js', 'admin.css'];
for (const file of adminFiles) {
  const src = path.join(ROOT, 'frontend', file);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(outDir, file));
}

console.log(`Build complete: ${cases.length} cases, ${reviews.length} reviews`);
