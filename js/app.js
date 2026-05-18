/* ================================================
   app.js — Main app initialization
   ================================================ */

const App = (() => {

  function boot() {
    const user = Store.getCurrentUser();
    if (!user) { Auth.renderLogin(); return; }

    // Show app shell
    document.getElementById('sidebar').classList.remove('hidden');
    document.getElementById('topBar').classList.remove('hidden');

    // Set sidebar nav based on role
    const navEl = document.getElementById('sidebarNav');
    if (user.role === 'homeowner') navEl.innerHTML = Homeowner.nav();
    else if (user.role === 'contractor') navEl.innerHTML = Contractor.nav();
    else if (user.role === 'admin') navEl.innerHTML = Admin.nav();

    // User info in sidebar
    const userEl = document.getElementById('sidebarUser');
    userEl.innerHTML = `
      <div style="display:flex;align-items:center;gap:0.75rem">
        <div class="avatar-sm avatar-orange">${user.avatar || '?'}</div>
        <div>
          <div style="font-weight:600;font-size:0.85rem">${user.name}</div>
          <div style="font-size:0.7rem;color:var(--text-muted);text-transform:capitalize">${user.role}</div>
        </div>
      </div>`;

    // Top bar avatar
    const topAvatar = document.getElementById('topBarAvatar');
    topAvatar.textContent = user.avatar || '?';
    topAvatar.className = 'avatar-sm avatar-orange';

    // Update notification badge
    _updateNotifBadge(user.id);

    // Bind sidebar nav clicks
    navEl.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => {
        Router.navigate(btn.dataset.route);
        // Mobile: close sidebar
        document.getElementById('sidebar').classList.add('hidden');
      });
    });

    // Bind hamburger
    document.getElementById('hamburgerBtn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('hidden');
    });
    document.getElementById('sidebarClose').addEventListener('click', () => {
      document.getElementById('sidebar').classList.add('hidden');
    });

    // Bind logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
      Store.logout();
      document.getElementById('sidebar').classList.add('hidden');
      document.getElementById('topBar').classList.add('hidden');
      Auth.renderLogin();
      window.location.hash = '/';
    });

    // Bind notifications
    document.getElementById('notifBtn').addEventListener('click', () => {
      _showNotifications(user);
    });

    // Register routes
    _registerRoutes();

    // Navigate to default dashboard
    const defaults = { homeowner: '/homeowner/dashboard', contractor: '/contractor/dashboard', admin: '/admin/dashboard' };
    const current = Router.getCurrentPath();
    if (current === '/' || current === '') {
      Router.navigate(defaults[user.role] || '/');
    } else {
      Router.navigate(current);
    }
  }

  function _registerRoutes() {
    // Homeowner routes
    Router.register('/homeowner/dashboard', () => { _setActiveNav('/homeowner/dashboard'); Homeowner.dashboard(); });
    Router.register('/homeowner/new-project', () => { _setActiveNav('/homeowner/new-project'); Homeowner.newProject(); });
    Router.register('/homeowner/project/:id', (p) => { Homeowner.projectDetail(p); });
    Router.register('/homeowner/contractors', () => { _setActiveNav('/homeowner/contractors'); Homeowner.browseContractors(); });
    Router.register('/homeowner/contractor/:id', (p) => { Homeowner.contractorProfile(p); });
    Router.register('/homeowner/messages', () => { _setActiveNav('/homeowner/messages'); Homeowner.messagesView(); });
    Router.register('/homeowner/reviews', () => { _setActiveNav('/homeowner/reviews'); Homeowner.reviewsView(); });

    // Contractor routes
    Router.register('/contractor/dashboard', () => { _setActiveNav('/contractor/dashboard'); Contractor.dashboard(); });
    Router.register('/contractor/leads', () => { _setActiveNav('/contractor/leads'); Contractor.newLeads(); });
    Router.register('/contractor/jobs', () => { _setActiveNav('/contractor/jobs'); Contractor.activeJobs(); });
    Router.register('/contractor/job/:id', (p) => { Contractor.jobDetail(p); });
    Router.register('/contractor/profile', () => { _setActiveNav('/contractor/profile'); Contractor.profile(); });
    Router.register('/contractor/billing', () => { _setActiveNav('/contractor/billing'); Contractor.billing(); });
    Router.register('/contractor/performance', () => { _setActiveNav('/contractor/performance'); Contractor.performance(); });

    // Admin routes
    Router.register('/admin/dashboard', () => { _setActiveNav('/admin/dashboard'); Admin.dashboard(); });
    Router.register('/admin/leads', () => { _setActiveNav('/admin/leads'); Admin.allLeads(); });
    Router.register('/admin/lead/:id', (p) => { Admin.leadDetail(p); });
    Router.register('/admin/contractors', () => { _setActiveNav('/admin/contractors'); Admin.contractors(); });
    Router.register('/admin/contractor/:id', (p) => { Admin.contractorDetail(p); });
    Router.register('/admin/homeowners', () => { _setActiveNav('/admin/homeowners'); Admin.homeowners(); });
    Router.register('/admin/revenue', () => { _setActiveNav('/admin/revenue'); Admin.revenue(); });

    // Root redirect
    Router.register('/', () => {
      const user = Store.getCurrentUser();
      if (!user) { Auth.renderLogin(); return; }
      const defaults = { homeowner: '/homeowner/dashboard', contractor: '/contractor/dashboard', admin: '/admin/dashboard' };
      Router.navigate(defaults[user.role]);
    });

    // Auth guard
    Router.setBeforeEach((path) => {
      if (path === '/' || path === '/login') return true;
      const auth = Store.getAuth();
      if (!auth.loggedIn) { Auth.renderLogin(); return false; }
      return true;
    });
  }

  function _setActiveNav(route) {
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.route === route);
    });
  }

  function _updateNotifBadge(userId) {
    const count = Store.getUnreadCount(userId);
    const badge = document.getElementById('notifBadge');
    if (count > 0) {
      badge.textContent = count > 9 ? '9+' : count;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  function _showNotifications(user) {
    const notifs = Store.getNotifications(user.id).sort((a, b) => b.date.localeCompare(a.date));
    const body = notifs.length === 0
      ? UI.emptyState('🔔', 'No notifications', 'You\'re all caught up!')
      : `<div class="notif-list">${notifs.map(n => `
          <div class="notif-item ${n.read ? '' : 'unread'}" onclick="App.readNotif('${n.id}')">
            <div class="notif-time">${UI.formatDate(n.date)}</div>
            <div class="notif-text">${n.text}</div>
          </div>`).join('')}</div>`;

    UI.modal('Notifications', body,
      `<button class="btn btn-secondary btn-sm" onclick="App.markAllRead()">Mark all read</button>
       <button class="btn btn-primary btn-sm" onclick="UI.closeModal()">Close</button>`);
  }

  function readNotif(id) {
    Store.markNotificationRead(id);
    const user = Store.getCurrentUser();
    _updateNotifBadge(user.id);
    _showNotifications(user);
  }

  function markAllRead() {
    const user = Store.getCurrentUser();
    Store.markAllRead(user.id);
    _updateNotifBadge(user.id);
    UI.closeModal();
    UI.toast('All notifications marked as read', 'success');
  }

  function init() {
    Store.init();

    // Register routes before starting router
    _registerRoutes();

    const auth = Store.getAuth();
    if (auth.loggedIn) {
      boot();
    } else {
      Auth.renderLogin();
    }
    Router.start();
  }

  return { boot, init, readNotif, markAllRead };
})();

window.addEventListener('DOMContentLoaded', App.init);
