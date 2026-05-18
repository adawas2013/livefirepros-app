/* ================================================
   components.js — Shared UI components
   ================================================ */

const UI = (() => {

  // ── Toast notifications ────────────────────────
  function toast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    el.innerHTML = `<span>${icons[type] || 'ℹ'}</span><span>${message}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(100%)';
      el.style.transition = 'all 0.3s ease';
      setTimeout(() => el.remove(), 300);
    }, 3500);
  }

  // ── Modal ──────────────────────────────────────
  function modal(title, bodyHtml, footerHtml = '') {
    const overlay = document.getElementById('modalOverlay');
    const content = document.getElementById('modalContent');
    content.innerHTML = `
      <div class="modal-header">
        <h3>${title}</h3>
        <button class="modal-close" onclick="UI.closeModal()">✕</button>
      </div>
      <div class="modal-body">${bodyHtml}</div>
      ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
    `;
    overlay.classList.remove('hidden');
  }

  function closeModal() {
    document.getElementById('modalOverlay').classList.add('hidden');
  }

  // ── Status badges ──────────────────────────────
  const statusConfig = {
    submitted:   { label: 'Submitted',   cls: 'badge-amber' },
    matched:     { label: 'Matched',     cls: 'badge-blue' },
    quoted:      { label: 'Quoted',      cls: 'badge-purple' },
    in_progress: { label: 'In Progress', cls: 'badge-fire' },
    completed:   { label: 'Completed',   cls: 'badge-green' },
    cancelled:   { label: 'Cancelled',   cls: 'badge-gray' },
    active:      { label: 'Active',      cls: 'badge-green' },
    suspended:   { label: 'Suspended',   cls: 'badge-red' },
    pending:     { label: 'Pending',     cls: 'badge-amber' },
    paid:        { label: 'Paid',        cls: 'badge-green' }
  };

  function badge(status) {
    const cfg = statusConfig[status] || { label: status, cls: 'badge-gray' };
    return `<span class="badge ${cfg.cls}">${cfg.label}</span>`;
  }

  // ── Rating stars ───────────────────────────────
  function stars(rating, max = 5) {
    let html = '<span class="stars">';
    for (let i = 1; i <= max; i++) {
      html += `<span class="star ${i <= rating ? 'filled' : ''}">★</span>`;
    }
    html += '</span>';
    return html;
  }

  // ── Interactive rating stars for forms ─────────
  function ratingInput(name = 'rating', initial = 0) {
    let html = `<div class="stars" id="rating-input" data-value="${initial}">`;
    for (let i = 1; i <= 5; i++) {
      html += `<span class="star ${i <= initial ? 'filled' : ''}" data-val="${i}" style="cursor:pointer;font-size:1.5rem">★</span>`;
    }
    html += '</div>';
    return html;
  }

  function initRatingInput(container) {
    if (!container) container = document.getElementById('rating-input');
    if (!container) return;
    const starsEls = container.querySelectorAll('.star');
    starsEls.forEach(s => {
      s.addEventListener('click', () => {
        const val = parseInt(s.dataset.val);
        container.dataset.value = val;
        starsEls.forEach((st, idx) => {
          st.classList.toggle('filled', idx < val);
        });
      });
    });
  }

  // ── Stat card ──────────────────────────────────
  function statCard(label, value, icon, colorClass = '', change = '') {
    return `
      <div class="stat-card ${colorClass}">
        <div class="stat-icon">${icon}</div>
        <div class="stat-label">${label}</div>
        <div class="stat-value">${value}</div>
        ${change ? `<div class="stat-change">${change}</div>` : ''}
      </div>`;
  }

  // ── Pipeline / progress tracker ────────────────
  function pipeline(steps, currentStatus) {
    const order = ['submitted', 'matched', 'quoted', 'in_progress', 'completed'];
    const currentIdx = order.indexOf(currentStatus);
    let html = '<div class="pipeline">';
    steps.forEach((step, i) => {
      const statusKey = order[i];
      let cls = '';
      if (i < currentIdx) cls = 'done';
      else if (i === currentIdx) cls = 'active';
      html += `
        <div class="pipeline-step ${cls}">
          <div class="pipeline-dot">${i < currentIdx ? '✓' : (i + 1)}</div>
          <div class="pipeline-label">${step}</div>
        </div>`;
      if (i < steps.length - 1) {
        html += `<div class="pipeline-line ${i < currentIdx ? 'done' : ''}"></div>`;
      }
    });
    html += '</div>';
    return html;
  }

  // ── Form helpers ───────────────────────────────
  function formGroup(label, inputHtml, hint = '') {
    return `
      <div class="form-group">
        <label class="form-label">${label}</label>
        ${inputHtml}
        ${hint ? `<div class="form-hint">${hint}</div>` : ''}
      </div>`;
  }

  function selectHtml(name, options, selected = '', placeholder = 'Select...') {
    let html = `<select name="${name}" id="${name}">`;
    html += `<option value="">${placeholder}</option>`;
    options.forEach(opt => {
      const val = typeof opt === 'string' ? opt : opt.value;
      const text = typeof opt === 'string' ? opt : opt.label;
      html += `<option value="${val}" ${val === selected ? 'selected' : ''}>${text}</option>`;
    });
    html += '</select>';
    return html;
  }

  // ── Urgency badge ──────────────────────────────
  function urgencyBadge(urgency) {
    const cls = { hot: 'hot', warm: 'warm', cool: 'cool' };
    return `<div class="lead-urgency ${cls[urgency] || 'cool'}">${urgency}</div>`;
  }

  // ── Empty state ────────────────────────────────
  function emptyState(icon, title, text) {
    return `
      <div class="empty-state">
        <div class="empty-icon">${icon}</div>
        <h3>${title}</h3>
        <p>${text}</p>
      </div>`;
  }

  // ── Confirm modal ──────────────────────────────
  function confirm(title, message, onConfirm) {
    modal(title, `<p style="font-size:0.9rem;color:var(--text-secondary)">${message}</p>`,
      `<button class="btn btn-secondary" onclick="UI.closeModal()">Cancel</button>
       <button class="btn btn-primary" id="confirmAction">Confirm</button>`
    );
    setTimeout(() => {
      const btn = document.getElementById('confirmAction');
      if (btn) btn.addEventListener('click', () => { UI.closeModal(); onConfirm(); });
    }, 50);
  }

  // ── Tab bar ────────────────────────────────────
  function tabs(tabList, activeId, onSwitch) {
    let html = '<div class="tabs">';
    tabList.forEach(t => {
      html += `<button class="tab-btn ${t.id === activeId ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`;
    });
    html += '</div>';
    return { html, bind: (container) => {
      container.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => onSwitch(btn.dataset.tab));
      });
    }};
  }

  // ── Search bar ─────────────────────────────────
  function searchBar(placeholder = 'Search...', onInput) {
    const id = 'search-' + Math.random().toString(36).slice(2, 7);
    return {
      html: `<div class="search-bar"><span class="search-icon">🔍</span><input type="text" id="${id}" placeholder="${placeholder}"></div>`,
      bind: (container) => {
        const input = container.querySelector(`#${id}`);
        if (input && onInput) {
          input.addEventListener('input', (e) => onInput(e.target.value));
        }
      }
    };
  }

  // ── Date formatter ─────────────────────────────
  function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function formatMoney(amount) {
    if (amount == null) return '—';
    return '$' + Number(amount).toLocaleString();
  }

  // ── Chart bars (CSS only) ──────────────────────
  function barChart(data, maxHeight = 160) {
    const maxVal = Math.max(...data.map(d => d.value));
    let html = '<div class="chart-bars">';
    data.forEach(d => {
      const pct = maxVal > 0 ? (d.value / maxVal) * 100 : 0;
      html += `
        <div class="chart-bar" style="height:${pct}%">
          <span class="chart-bar-value">${d.value}</span>
          <span class="chart-bar-label">${d.label}</span>
        </div>`;
    });
    html += '</div>';
    return html;
  }

  // ── Avatar ─────────────────────────────────────
  function avatar(initials, size = 'sm', colorClass = 'avatar-orange') {
    if (size === 'sm') {
      return `<div class="avatar-sm ${colorClass}">${initials}</div>`;
    }
    return `<div class="user-info"><div class="avatar ${colorClass}">${initials}</div></div>`;
  }

  return {
    toast, modal, closeModal, confirm,
    badge, stars, ratingInput, initRatingInput,
    statCard, pipeline,
    formGroup, selectHtml,
    urgencyBadge, emptyState,
    tabs, searchBar,
    formatDate, formatMoney, barChart, avatar
  };
})();
