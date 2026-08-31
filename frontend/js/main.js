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

    document.querySelectorAll('.specialization__item, .service-card, .stat, .review-card, .case-card, .process__step, .pricing-card, .faq__item').forEach((element) => {
      element.classList.add('fade-in');
      fadeInObserver.observe(element);
    });
  }

  /* ---- Load Cases (Мои дела) ---- */
  const casesGrid = document.getElementById('cases-grid');
  const casesMoreWrap = document.getElementById('cases-more-wrap');
  if (casesGrid) {
    fetch('/api/cases')
      .then((r) => r.json())
      .then((res) => {
        if (!res.success || !res.data.length) {
          casesGrid.innerHTML = '<p class="cases__empty">Дела скоро будут добавлены.</p>';
          if (casesMoreWrap) casesMoreWrap.style.display = 'none';
          return;
        }

        function getCaseImages(c) {
          try { return JSON.parse(c.images || '[]'); } catch { return c.image ? [c.image] : []; }
        }

        function renderCase(c) {
          const imgs = getCaseImages(c);
          const hasMany = imgs.length > 1;
          const e = escapeHtml;
          const dataImgs = e(JSON.stringify(imgs));
          return `
          <article class="case-card">
            ${imgs.length ? `<div class="case-card__image" onclick="openLightbox(${dataImgs})" style="cursor:pointer">
              <img src="${e(imgs[0])}" alt="${e(c.title)}" loading="lazy">
              ${hasMany ? `<span class="case-card__photo-count">${imgs.length} фото</span>` : ''}
            </div>` : `<div class="case-card__icon"><svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div>`}
            <h3 class="case-card__title">${e(c.title)}</h3>
            <p class="case-card__text">${e(c.description)}</p>
            ${c.result ? `<span class="case-card__result">Результат: ${e(c.result)}</span>` : ''}
          </article>`;
        }

        const SHOW_FIRST = casesMoreWrap ? 4 : Infinity;
        const allCases = res.data;

        casesGrid.innerHTML = allCases.slice(0, SHOW_FIRST).map(renderCase).join('');

        if (fadeInObserver) {
          casesGrid.querySelectorAll('.case-card').forEach((el) => {
            el.classList.add('fade-in');
            fadeInObserver.observe(el);
          });
        }

        if (allCases.length > SHOW_FIRST && casesMoreWrap) {
          casesMoreWrap.style.display = 'block';
        } else if (casesMoreWrap) {
          casesMoreWrap.style.display = 'none';
        }
      })
      .catch(() => {
        casesGrid.innerHTML = '<p class="cases__empty">Не удалось загрузить дела.</p>';
      });
  }

  /* ---- Load Review Stats ---- */
  const trustRating = document.getElementById('trust-rating');
  if (trustRating) {
    fetch('/api/reviews/stats')
      .then((r) => r.json())
      .then((res) => {
        if (!res.success || res.count === 0) return;
        const fullStars = Math.floor(res.avg);
        const halfStar = res.avg - fullStars >= 0.3;
        let stars = '';
        for (let i = 0; i < 5; i++) {
          if (i < fullStars) stars += '&#9733;';
          else if (i === fullStars && halfStar) stars += '&#9733;';
          else stars += '&#9734;';
        }
        document.getElementById('trust-rating-stars').innerHTML = stars;
        document.getElementById('trust-rating-value').textContent = `${res.avg} из 5`;
        document.getElementById('trust-rating-count').textContent = `на основе ${res.count} ${res.count === 1 ? 'отзыва' : res.count < 5 ? 'отзывов' : 'отзывов'}`;
        trustRating.style.display = 'flex';
      })
      .catch(() => {});
  }

  function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  /* ---- Load Reviews (Отзывы) ---- */
  const reviewsGrid = document.getElementById('reviews-grid');
  const reviewsMoreWrap = document.getElementById('reviews-more-wrap');
  if (reviewsGrid) {
    fetch('/api/reviews?limit=100')
      .then((r) => r.json())
      .then((res) => {
        if (!res.success || !res.data.length) {
          reviewsGrid.innerHTML = '<p class="reviews__empty">Отзывов пока нет. Будьте первым!</p>';
          if (reviewsMoreWrap) reviewsMoreWrap.style.display = 'none';
          return;
        }

        const SHOW_FIRST = reviewsMoreWrap ? 3 : Infinity;
        const allReviews = res.data;

        reviewsGrid.innerHTML = '';

        function renderReview(r) {
          const stars = r.rating ? '&#9733;'.repeat(r.rating) + '&#9734;'.repeat(5 - r.rating) : '';
          const blockquote = document.createElement('blockquote');
          blockquote.className = 'review-card fade-in';
          blockquote.innerHTML = `
            <p class="review-card__text">&laquo;${escapeHtml(r.text)}&raquo;</p>
            ${stars ? `<span class="review-card__stars">${stars}</span>` : ''}
            <footer>
              <cite class="review-card__author">${escapeHtml(r.author_name)}</cite>
            </footer>
          `;
          if (fadeInObserver) fadeInObserver.observe(blockquote);
          return blockquote;
        }

        allReviews.slice(0, SHOW_FIRST).forEach((r) => reviewsGrid.appendChild(renderReview(r)));

        if (allReviews.length > SHOW_FIRST && reviewsMoreWrap) {
          reviewsMoreWrap.style.display = 'block';
        } else if (reviewsMoreWrap) {
          reviewsMoreWrap.style.display = 'none';
        }
      })
      .catch(() => {
        reviewsGrid.innerHTML = '<p class="reviews__empty">Не удалось загрузить отзывы.</p>';
      });
  }

  /* ---- Review Form ---- */
  const reviewForm = document.getElementById('review-form');
  if (reviewForm) {
    const reviewStatus = document.getElementById('review-status');
    const reviewSubmitBtn = document.getElementById('review-submit-btn');
    const reviewBtnText = reviewSubmitBtn?.textContent || 'Отправить отзыв';
    const ratingInput = document.getElementById('review-rating');
    const stars = document.querySelectorAll('.star-rating__star');

    stars.forEach((star) => {
      star.addEventListener('click', () => {
        const val = star.dataset.value;
        ratingInput.value = val;
        stars.forEach((s) => s.classList.toggle('active', s.dataset.value <= val));
      });
      star.addEventListener('mouseenter', () => {
        stars.forEach((s) => s.classList.toggle('active', s.dataset.value <= star.dataset.value));
      });
      star.addEventListener('mouseleave', () => {
        const cur = ratingInput.value || 0;
        stars.forEach((s) => s.classList.toggle('active', s.dataset.value <= cur));
      });
    });

    function showReviewStatus(type, msg) {
      if (!reviewStatus) return;
      reviewStatus.style.display = 'block';
      reviewStatus.className = `form-status form-status--${type}`;
      reviewStatus.textContent = msg;
    }

    reviewForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameField = reviewForm.querySelector('#review-name');
      const textField = reviewForm.querySelector('#review-text');

      if (!nameField.value.trim() || !textField.value.trim()) {
        showReviewStatus('error', 'Заполните имя и текст отзыва');
        return;
      }
      if (!ratingInput.value) {
        showReviewStatus('error', 'Поставьте оценку');
        return;
      }

      reviewSubmitBtn.disabled = true;
      reviewSubmitBtn.classList.add('btn--disabled');
      reviewSubmitBtn.textContent = 'Отправка...';

      try {
        const resp = await fetch('/api/reviews', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            author_name: nameField.value.trim(),
            text: textField.value.trim(),
            rating: Number(ratingInput.value),
          }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.success) throw new Error(data.error || 'Ошибка');
        reviewSubmitBtn.textContent = 'Спасибо! Отзыв появится после проверки.';
        reviewSubmitBtn.classList.add('btn--disabled');
        reviewForm.reset();
        ratingInput.value = '';
        stars.forEach((s) => s.classList.remove('active'));
        setTimeout(() => {
          reviewSubmitBtn.textContent = reviewBtnText;
          reviewSubmitBtn.disabled = false;
          reviewSubmitBtn.classList.remove('btn--disabled');
        }, 3000);
      } catch (err) {
        reviewSubmitBtn.textContent = err.message || 'Ошибка отправки';
        reviewSubmitBtn.classList.remove('btn--disabled');
        setTimeout(() => {
          reviewSubmitBtn.textContent = reviewBtnText;
        }, 3000);
      }
    });
  }

  const form = document.getElementById('contact-form');
  if (!form) return;

  const phoneInput = form.querySelector('#phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      phoneInput.value = phoneInput.value.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
    });
  }

  const messageField = form.querySelector('#message');
  const messageCounter = document.getElementById('message-counter');
  if (messageField && messageCounter) {
    messageField.addEventListener('input', () => {
      messageCounter.textContent = `${messageField.value.length} / 500`;
    });
  }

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
    let errorMsg = '';
    nameField.style.borderColor = '';
    phoneField.style.borderColor = '';
    if (consentField?.parentElement) consentField.parentElement.style.color = '';

    if (!nameField.value.trim() || nameField.value.trim().length > 100) {
      nameField.style.borderColor = 'var(--color-error)';
      errorMsg = 'Укажите корректное имя';
      valid = false;
    }
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      phoneField.style.borderColor = 'var(--color-error)';
      errorMsg = 'Укажите корректный номер телефона';
      valid = false;
    }
    if (consentField && !consentField.checked) {
      consentField.parentElement.style.color = 'var(--color-error)';
      errorMsg = 'Необходимо принять условия обработки данных';
      valid = false;
    }
    if (!valid) {
      showStatus('error', errorMsg);
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const utm = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']
      .filter((key) => params.get(key))
      .map((key) => `${key}=${params.get(key)}`)
      .join('&');

    submitBtn.disabled = true;
    submitBtn.classList.add('btn--disabled');
    submitBtn.textContent = 'Отправка...';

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

      submitBtn.textContent = 'Заявка отправлена. Мы свяжемся с вами в ближайшее время.';
      form.reset();
      setTimeout(() => {
        submitBtn.textContent = initialButtonText;
        submitBtn.disabled = false;
        submitBtn.classList.remove('btn--disabled');
      }, 3000);
      return;
    } catch (_error) {
      submitBtn.textContent = 'Не удалось отправить. Попробуйте ещё раз.';
      setTimeout(() => {
        submitBtn.textContent = initialButtonText;
        submitBtn.disabled = false;
        submitBtn.classList.remove('btn--disabled');
      }, 3000);
    }
  });
});

/* ---- Lightbox ---- */
(function initLightbox() {
  const overlay = document.createElement('div');
  overlay.className = 'lightbox';
  overlay.innerHTML = `
    <button class="lightbox__close" aria-label="Закрыть">&times;</button>
    <button class="lightbox__prev" aria-label="Назад">&#8249;</button>
    <button class="lightbox__next" aria-label="Вперёд">&#8250;</button>
    <img class="lightbox__img" src="" alt="">
    <div class="lightbox__counter"></div>
  `;
  document.body.appendChild(overlay);

  const img = overlay.querySelector('.lightbox__img');
  const counter = overlay.querySelector('.lightbox__counter');
  let sources = [];
  let index = 0;

  function show() {
    img.src = sources[index];
    counter.textContent = `${index + 1} / ${sources.length}`;
    overlay.querySelector('.lightbox__prev').style.display = sources.length > 1 ? '' : 'none';
    overlay.querySelector('.lightbox__next').style.display = sources.length > 1 ? '' : 'none';
  }

  function close() { overlay.classList.remove('active'); document.body.style.overflow = ''; }

  overlay.querySelector('.lightbox__close').addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  overlay.querySelector('.lightbox__prev').addEventListener('click', (e) => { e.stopPropagation(); index = (index - 1 + sources.length) % sources.length; show(); });
  overlay.querySelector('.lightbox__next').addEventListener('click', (e) => { e.stopPropagation(); index = (index + 1) % sources.length; show(); });

  document.addEventListener('keydown', (e) => {
    if (!overlay.classList.contains('active')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') { index = (index - 1 + sources.length) % sources.length; show(); }
    if (e.key === 'ArrowRight') { index = (index + 1) % sources.length; show(); }
  });

  window.openLightbox = function (imgs, startIdx) {
    sources = imgs;
    index = startIdx || 0;
    show();
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };
})();
