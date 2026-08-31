(() => {
  const API = '';
  let token = localStorage.getItem('admin_token') || '';

  /* ---- Helpers ---- */
  function headers(json) {
    const h = { Authorization: `Bearer ${token}` };
    if (json) h['Content-Type'] = 'application/json';
    return h;
  }

  async function api(path, opts = {}) {
    const res = await fetch(API + path, opts);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Ошибка ${res.status}`);
    return data;
  }

  function esc(str) {
    const d = document.createElement('div');
    d.textContent = str || '';
    return d.innerHTML;
  }

  function fmtDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso + 'Z');
    return d.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  /* ---- Login ---- */
  const loginScreen = document.getElementById('login-screen');
  const adminPanel = document.getElementById('admin-panel');
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');

  async function checkAuth() {
    if (!token) return false;
    try {
      await api('/api/admin/me', { headers: headers(false) });
      return true;
    } catch {
      token = '';
      localStorage.removeItem('admin_token');
      return false;
    }
  }

  function showAdmin() {
    loginScreen.style.display = 'none';
    adminPanel.style.display = 'block';
    loadOrders();
    startOrdersPoll();
  }

  function showLogin() {
    loginScreen.style.display = 'flex';
    adminPanel.style.display = 'none';
    stopOrdersPoll();
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.style.display = 'none';
    const user = document.getElementById('login-user').value.trim();
    const pass = document.getElementById('login-pass').value;
    try {
      const data = await api('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: user, password: pass }),
      });
      token = data.token;
      localStorage.setItem('admin_token', token);
      showAdmin();
    } catch (err) {
      loginError.textContent = err.message;
      loginError.style.display = 'block';
    }
  });

  document.getElementById('logout-btn').addEventListener('click', () => {
    token = '';
    localStorage.removeItem('admin_token');
    showLogin();
  });

  /* ---- Tabs ---- */
  const tabs = document.querySelectorAll('.admin-tab');
  const panels = document.querySelectorAll('.tab-panel');
  let ordersPoll = null;

  function startOrdersPoll() {
    stopOrdersPoll();
    ordersPoll = setInterval(() => {
      if (!document.hidden) loadOrders();
    }, 5000);
  }

  function stopOrdersPoll() {
    if (ordersPoll) { clearInterval(ordersPoll); ordersPoll = null; }
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      panels.forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
      if (tab.dataset.tab === 'orders') { ordersView = 'active'; ordersActive.style.display = 'block'; ordersArchived.style.display = 'none'; loadOrders(); startOrdersPoll(); }
      else { stopOrdersPoll(); }
      if (tab.dataset.tab === 'cases') loadCases();
      if (tab.dataset.tab === 'reviews') { loadPending(); loadPublished(); }
    });
  });

  /* ---- Orders ---- */
  const ordersActive = document.getElementById('orders-active');
  const ordersArchived = document.getElementById('orders-archived');
  let ordersView = 'active';

  document.querySelectorAll('#tab-orders .sub-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('#tab-orders .sub-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      ordersView = tab.dataset.subtab;
      ordersActive.style.display = ordersView === 'active' ? 'block' : 'none';
      ordersArchived.style.display = ordersView === 'archived' ? 'block' : 'none';
      loadOrders();
    });
  });

  function renderOrdersTable(data, archived) {
    if (!data.length) {
      return `<div class="empty-msg">${archived ? 'Архив пуст.' : 'Заявок пока нет.'}</div>`;
    }
    return `<table class="admin-table">
      <thead><tr>
        <th>Дата</th><th>Имя</th><th>Телефон</th><th>Сообщение</th><th></th>
      </tr></thead>
      <tbody>${data.map((o) => `<tr data-id="${o.id}">
        <td>${fmtDate(o.created_at)}</td>
        <td>${esc(o.name)}</td>
        <td>${esc(o.phone)}</td>
        <td>${esc(o.message).substring(0, 100)}</td>
        <td class="col-actions">
          ${archived
            ? `<button class="btn btn--danger btn--sm" onclick="deleteOrder(${o.id})">Удалить</button>`
            : `${!o.is_read ? `<button class="btn btn--success btn--sm" onclick="markReadOrder(${o.id})">Прочитано</button>` : ''}
               <button class="btn btn--outline btn--sm" onclick="archiveOrder(${o.id})">В архив</button>`
          }
        </td>
      </tr>`).join('')}</tbody>
    </table>`;
  }

  async function loadOrders() {
    const target = ordersView === 'archived' ? ordersArchived : ordersActive;
    try {
      const res = await api(`/api/orders?limit=100&archived=${ordersView === 'archived' ? '1' : '0'}`, { headers: headers(false) });
      target.innerHTML = renderOrdersTable(res.data, ordersView === 'archived');
    } catch (err) {
      target.innerHTML = `<div class="empty-msg">Ошибка: ${esc(err.message)}</div>`;
    }
  }

  window.archiveOrder = async function (id) {
    try {
      await api(`/api/orders/${id}/archive`, { method: 'PATCH', headers: headers(false) });
      loadOrders();
    } catch (err) { alert('Ошибка: ' + err.message); }
  };

  window.markReadOrder = async function (id) {
    try {
      await api(`/api/orders/${id}/read`, { method: 'PATCH', headers: headers(false) });
      loadOrders();
    } catch (err) { alert('Ошибка: ' + err.message); }
  };

  window.deleteOrder = async function (id) {
    if (!confirm('Удалить заявку?')) return;
    try {
      await api(`/api/orders/${id}`, { method: 'DELETE', headers: headers(false) });
      loadOrders();
    } catch (err) { alert('Ошибка: ' + err.message); }
  };

  /* ---- Cases ---- */
  const casesList = document.getElementById('cases-list');
  const caseFormWrap = document.getElementById('case-form-wrap');
  const caseForm = document.getElementById('case-form');
  const caseFormTitle = document.getElementById('case-form-title');
  const caseFormStatus = document.getElementById('case-form-status');

  let keptImages = []; // images to keep when editing

  document.getElementById('add-case-btn').addEventListener('click', () => {
    resetCaseForm();
    caseFormWrap.style.display = 'block';
    caseFormTitle.textContent = 'Новое дело';
    caseFormWrap.scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('case-cancel-btn').addEventListener('click', () => {
    caseFormWrap.style.display = 'none';
  });

  document.getElementById('case-images').addEventListener('change', (e) => {
    updateImagePreview();
  });

  function updateImagePreview() {
    const preview = document.getElementById('case-image-preview');
    const fileInput = document.getElementById('case-images');
    const files = Array.from(fileInput.files);
    const total = keptImages.length + files.length;

    if (total > 10) {
      fileInput.value = '';
      caseFormStatus.style.display = 'block';
      caseFormStatus.className = 'form-msg form-msg--error';
      caseFormStatus.textContent = 'Максимум 10 фото';
      return;
    }

    let html = '';
    keptImages.forEach((src, i) => {
      html += `<div class="image-preview__item">
        <img src="${src}" alt="">
        <button type="button" class="image-preview__remove" onclick="removeKeptImage(${i})">&times;</button>
      </div>`;
    });
    files.forEach((file, i) => {
      const url = URL.createObjectURL(file);
      html += `<div class="image-preview__item">
        <img src="${url}" alt="">
        <span class="image-preview__label">${keptImages.length + i + 1}</span>
      </div>`;
    });
    preview.innerHTML = html;
  }

  window.removeKeptImage = function (index) {
    keptImages.splice(index, 1);
    updateImagePreview();
  };

  function resetCaseForm() {
    caseForm.reset();
    document.getElementById('case-id').value = '';
    document.getElementById('case-image-preview').innerHTML = '';
    caseFormStatus.style.display = 'none';
    keptImages = [];
  }

  async function loadCases() {
    try {
      const res = await api('/api/cases', { headers: headers(false) });
      if (!res.data.length) {
        casesList.innerHTML = '<div class="empty-msg">Дел пока нет. Добавьте первое!</div>';
        return;
      }
      casesList.innerHTML = `<table class="admin-table">
        <thead><tr>
          <th>Фото</th><th>Название</th><th>Результат</th><th>Дата</th><th></th>
        </tr></thead>
        <tbody>${res.data.map((c) => {
          const imgs = (() => { try { return JSON.parse(c.images || '[]'); } catch { return c.image ? [c.image] : []; } })();
          return `<tr>
          <td>${imgs.length ? `<img class="table-thumb" src="${imgs[0]}" alt="">${imgs.length > 1 ? ` +${imgs.length - 1}` : ''}` : ''}</td>
          <td>${esc(c.title)}</td>
          <td>${esc(c.result) || '—'}</td>
          <td>${fmtDate(c.created_at)}</td>
          <td class="col-actions">
            <button class="btn btn--outline btn--sm" onclick="editCase(${c.id})">Изменить</button>
            <button class="btn btn--danger btn--sm" onclick="deleteCase(${c.id})">Удалить</button>
          </td>
        </tr>`;
        }).join('')}</tbody>
      </table>`;
    } catch (err) {
      casesList.innerHTML = `<div class="empty-msg">Ошибка: ${esc(err.message)}</div>`;
    }
  }

  window.editCase = async function (id) {
    try {
      const res = await api(`/api/cases/${id}`, { headers: headers(false) });
      const c = res.data;
      document.getElementById('case-id').value = c.id;
      document.getElementById('case-title').value = c.title;
      document.getElementById('case-desc').value = c.description;
      document.getElementById('case-result').value = c.result || '';
      keptImages = (() => { try { return JSON.parse(c.images || '[]'); } catch { return c.image ? [c.image] : []; } })();
      updateImagePreview();
      caseFormTitle.textContent = `Редактировать дело #${c.id}`;
      caseFormWrap.style.display = 'block';
      caseFormWrap.scrollIntoView({ behavior: 'smooth' });
    } catch (err) { alert('Ошибка: ' + err.message); }
  };

  window.deleteCase = async function (id) {
    if (!confirm('Удалить дело?')) return;
    try {
      await api(`/api/cases/${id}`, { method: 'DELETE', headers: headers(false) });
      loadCases();
    } catch (err) { alert('Ошибка: ' + err.message); }
  };

  caseForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('case-id').value;
    const formData = new FormData();
    formData.append('title', document.getElementById('case-title').value.trim());
    formData.append('description', document.getElementById('case-desc').value.trim());
    formData.append('result', document.getElementById('case-result').value.trim());

    if (id) {
      formData.append('keep_images', JSON.stringify(keptImages));
    }

    const imagesInput = document.getElementById('case-images');
    for (const file of imagesInput.files) {
      formData.append('images', file);
    }

    try {
      if (id) {
        await api(`/api/cases/${id}`, { method: 'PUT', headers: { Authorization: `Bearer ${token}` }, body: formData });
      } else {
        await api('/api/cases', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: formData });
      }
      caseFormWrap.style.display = 'none';
      resetCaseForm();
      loadCases();
    } catch (err) {
      caseFormStatus.style.display = 'block';
      caseFormStatus.className = 'form-msg form-msg--error';
      caseFormStatus.textContent = err.message;
    }
  });

  /* ---- Reviews ---- */
  const reviewsPending = document.getElementById('reviews-pending');
  const reviewsPublished = document.getElementById('reviews-published');

  document.querySelectorAll('.sub-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.sub-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      reviewsPending.style.display = tab.dataset.subtab === 'pending' ? 'block' : 'none';
      reviewsPublished.style.display = tab.dataset.subtab === 'published' ? 'block' : 'none';
    });
  });

  async function loadPending() {
    try {
      const res = await api('/api/reviews/pending', { headers: headers(false) });
      if (!res.data.length) {
        reviewsPending.innerHTML = '<div class="empty-msg">Нет отзывов на модерации.</div>';
        return;
      }
      reviewsPending.innerHTML = renderReviewsTable(res.data, true);
    } catch (err) {
      reviewsPending.innerHTML = `<div class="empty-msg">Ошибка: ${esc(err.message)}</div>`;
    }
  }

  async function loadPublished() {
    try {
      const res = await api('/api/reviews?limit=100', { headers: headers(false) });
      if (!res.data.length) {
        reviewsPublished.innerHTML = '<div class="empty-msg">Нет опубликованных отзывов.</div>';
        return;
      }
      reviewsPublished.innerHTML = renderReviewsTable(res.data, false);
    } catch (err) {
      reviewsPublished.innerHTML = `<div class="empty-msg">Ошибка: ${esc(err.message)}</div>`;
    }
  }

  function renderReviewsTable(data, pending) {
    function stars(n) { return '&#9733;'.repeat(n || 0) + '&#9734;'.repeat(5 - (n || 0)); }
    return `<table class="admin-table">
      <thead><tr>
        <th>Дата</th><th>Имя</th><th>Оценка</th><th>Отзыв</th><th></th>
      </tr></thead>
      <tbody>${data.map((r) => `<tr>
        <td>${fmtDate(r.created_at)}</td>
        <td>${esc(r.author_name)}</td>
        <td style="color:var(--color-primary)">${stars(r.rating)}</td>
        <td>${esc(r.text).substring(0, 150)}</td>
        <td class="col-actions">
          ${pending ? `<button class="btn btn--success btn--sm" onclick="approveReview(${r.id})">Одобрить</button>` : ''}
          <button class="btn btn--danger btn--sm" onclick="deleteReview(${r.id})">Удалить</button>
        </td>
      </tr>`).join('')}</tbody>
    </table>`;
  }

  window.approveReview = async function (id) {
    try {
      await api(`/api/reviews/${id}/approve`, { method: 'PATCH', headers: headers(false) });
      loadPending();
      loadPublished();
    } catch (err) { alert('Ошибка: ' + err.message); }
  };

  window.deleteReview = async function (id) {
    if (!confirm('Удалить отзыв?')) return;
    try {
      await api(`/api/reviews/${id}`, { method: 'DELETE', headers: headers(false) });
      loadPending();
      loadPublished();
    } catch (err) { alert('Ошибка: ' + err.message); }
  };

  /* ---- Init ---- */
  checkAuth().then((ok) => { if (ok) showAdmin(); else showLogin(); });
})();
