(() => {
  const loader = document.getElementById('loader');
  if (!loader) return;
  const MIN_TIME = 1800;
  const start = Date.now();

  function hideLoader() {
    const elapsed = Date.now() - start;
    const remaining = Math.max(0, MIN_TIME - elapsed);
    setTimeout(() => {
      loader.classList.add('loader--hidden');
      loader.addEventListener('transitionend', () => loader.remove(), { once: true });
    }, remaining);
  }

  if (document.readyState === 'complete') hideLoader();
  else window.addEventListener('load', hideLoader);
})();

document.addEventListener('DOMContentLoaded', () => {
  const burgerBtn = document.getElementById('burger-btn');
  const mainMenu = document.getElementById('main-menu');
  const nav = document.querySelector('.header__nav');

  if (burgerBtn && nav) {
    burgerBtn.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('active');
      burgerBtn.classList.toggle('active');
      burgerBtn.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    mainMenu?.querySelectorAll('.header__link').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('active');
        burgerBtn.classList.remove('active');
        burgerBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  const header = document.querySelector('.header');
  if (header) {
    const onScroll = () => header.classList.toggle('header--scrolled', window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  document.querySelectorAll('.faq__button').forEach((button) => {
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      const target = document.getElementById(button.getAttribute('aria-controls'));

      document.querySelectorAll('.faq__button[aria-expanded="true"]').forEach((other) => {
        if (other !== button) {
          other.setAttribute('aria-expanded', 'false');
          const otherTarget = document.getElementById(other.getAttribute('aria-controls'));
          if (otherTarget) otherTarget.hidden = true;
        }
      });

      button.setAttribute('aria-expanded', String(!expanded));
      if (target) target.hidden = expanded;
    });

    button.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        button.click();
      }
    });
  });

  /* ---- Intersection Observer for fade-in animations ---- */
  let fadeInObserver = null;
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    fadeInObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          fadeInObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    document.querySelectorAll('.specialization__item, .service-card, .achievement, .review-card, .case-card, .process__step, .pricing-card, .faq__item').forEach((element) => {
      element.classList.add('fade-in');
      fadeInObserver.observe(element);
    });
  }

  /* ---- Load Cases (Мои дела) ---- */
  const casesGrid = document.getElementById('cases-grid');
  if (casesGrid) {
    fetch('/api/cases')
      .then((r) => r.json())
      .then((res) => {
        if (!res.success || !res.data.length) {
          casesGrid.innerHTML = '<p class="cases__empty">Дела скоро будут добавлены.</p>';
          return;
        }
        casesGrid.innerHTML = res.data.map((c) => `
          <article class="case-card">
            ${c.image ? `<div class="case-card__image"><img src="${c.image}" alt="${c.title}" loading="lazy"></div>` : `<div class="case-card__icon"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>`}
            <h3 class="case-card__title">${c.title}</h3>
            <p class="case-card__text">${c.description}</p>
            ${c.result ? `<span class="case-card__result">Результат: ${c.result}</span>` : ''}
          </article>
        `).join('');
        if (fadeInObserver) {
          casesGrid.querySelectorAll('.case-card').forEach((el) => {
            el.classList.add('fade-in');
            fadeInObserver.observe(el);
          });
        }
      })
      .catch(() => {
        casesGrid.innerHTML = '<p class="cases__empty">Не удалось загрузить дела.</p>';
      });
  }

  /* ---- Load Reviews (Отзывы) ---- */
  const reviewsGrid = document.getElementById('reviews-grid');
  const reviewsMoreWrap = document.getElementById('reviews-more-wrap');
  const reviewsMoreBtn = document.getElementById('reviews-more-btn');
  let reviewsOffset = 0;
  const REVIEWS_BATCH = 20;

  function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  function renderReview(r) {
    const blockquote = document.createElement('blockquote');
    blockquote.className = 'review-card fade-in';
    blockquote.innerHTML = `
      <p class="review-card__text">&laquo;${escapeHtml(r.text)}&raquo;</p>
      <footer>
        <cite class="review-card__author">${escapeHtml(r.author_name)}${r.city ? ', ' + escapeHtml(r.city) : ''}</cite>
      </footer>
    `;
    if (fadeInObserver) fadeInObserver.observe(blockquote);
    return blockquote;
  }

  function loadReviews(reset) {
    if (reset) {
      reviewsOffset = 0;
      reviewsGrid.innerHTML = '';
    }
    fetch(`/api/reviews?limit=${REVIEWS_BATCH}&offset=${reviewsOffset}`)
      .then((r) => r.json())
      .then((res) => {
        if (!res.success) return;
        if (reviewsOffset === 0 && !res.data.length) {
          reviewsGrid.innerHTML = '<p class="reviews__empty">Отзывов пока нет. Будьте первым!</p>';
          reviewsMoreWrap.style.display = 'none';
          return;
        }
        res.data.forEach((r) => reviewsGrid.appendChild(renderReview(r)));
        reviewsOffset += res.data.length;
        reviewsMoreWrap.style.display = reviewsOffset < res.total ? 'block' : 'none';
      })
      .catch(() => {
        if (reviewsOffset === 0) reviewsGrid.innerHTML = '<p class="reviews__empty">Не удалось загрузить отзывы.</p>';
      });
  }

  if (reviewsGrid) {
    loadReviews(true);
    if (reviewsMoreBtn) reviewsMoreBtn.addEventListener('click', () => loadReviews(false));
  }

  /* ---- Review Form ---- */
  const reviewForm = document.getElementById('review-form');
  if (reviewForm) {
    const reviewStatus = document.getElementById('review-status');
    const reviewSubmitBtn = document.getElementById('review-submit-btn');
    const reviewBtnText = reviewSubmitBtn?.textContent || 'Отправить отзыв';

    function showReviewStatus(type, msg) {
      if (!reviewStatus) return;
      reviewStatus.style.display = 'block';
      reviewStatus.className = `form-status form-status--${type}`;
      reviewStatus.textContent = msg;
    }

    reviewForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameField = reviewForm.querySelector('#review-name');
      const cityField = reviewForm.querySelector('#review-city');
      const textField = reviewForm.querySelector('#review-text');

      if (!nameField.value.trim() || !textField.value.trim()) return;

      reviewSubmitBtn.disabled = true;
      reviewSubmitBtn.classList.add('btn--disabled');
      reviewSubmitBtn.textContent = 'Отправка...';

      try {
        const resp = await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            author_name: nameField.value.trim(),
            city: cityField.value.trim(),
            text: textField.value.trim(),
          }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.success) throw new Error(data.error || 'Ошибка');
        showReviewStatus('success', data.message || 'Спасибо! Отзыв появится после проверки.');
        reviewForm.reset();
      } catch {
        showReviewStatus('error', 'Не удалось отправить отзыв. Попробуйте ещё раз.');
      } finally {
        reviewSubmitBtn.disabled = false;
        reviewSubmitBtn.classList.remove('btn--disabled');
        reviewSubmitBtn.textContent = reviewBtnText;
      }
    });
  }

  const form = document.getElementById('contact-form');
  if (!form) return;

  const statusEl = document.getElementById('form-status');
  const submitBtn = document.getElementById('form-submit-btn');
  const initialButtonText = submitBtn?.textContent || 'Отправить заявку';

  function showStatus(type, message, html = false) {
    if (!statusEl) return;
    statusEl.style.display = 'block';
    statusEl.className = `form-status form-status--${type}`;
    if (html) statusEl.innerHTML = message;
    else statusEl.textContent = message;
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const nameField = form.querySelector('#name');
    const phoneField = form.querySelector('#phone');
    const messageField = form.querySelector('#message');
    const consentField = form.querySelector('#consent');
    const honeypotField = form.querySelector('#website');
    const phoneDigits = phoneField.value.replace(/\D/g, '');

    if (honeypotField?.value.trim()) return;

    let valid = true;
    nameField.style.borderColor = '';
    phoneField.style.borderColor = '';
    if (consentField?.parentElement) consentField.parentElement.style.color = '';

    if (!nameField.value.trim() || nameField.value.trim().length > 100) {
      nameField.style.borderColor = 'red';
      valid = false;
    }
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      phoneField.style.borderColor = 'red';
      valid = false;
    }
    if (consentField && !consentField.checked) {
      consentField.parentElement.style.color = 'red';
      valid = false;
    }
    if (!valid) return;

    const params = new URLSearchParams(window.location.search);
    const utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']
      .filter((key) => params.get(key))
      .map((key) => `${key}=${params.get(key)}`)
      .join('&');

    submitBtn.disabled = true;
    submitBtn.classList.add('btn--disabled');
    submitBtn.textContent = 'Отправка...';
    showStatus('loading', '<span class="spinner"></span> Отправка...', true);

    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameField.value.trim(),
          phone: phoneField.value.trim(),
          message: messageField?.value.trim() || '',
          page: window.location.href,
          referrer: document.referrer,
          utm,
          website: honeypotField?.value.trim() || '',
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) throw new Error('Lead submission failed');

      showStatus('success', 'Заявка отправлена. Мы свяжемся с вами в ближайшее время.');
      form.reset();
    } catch (_error) {
      showStatus('error', 'Не удалось отправить заявку. Попробуйте ещё раз или позвоните по телефону.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.classList.remove('btn--disabled');
      submitBtn.textContent = initialButtonText;
    }
  });
});
