/* ================================================
   store.js — State management with localStorage
   ================================================ */

const Store = (() => {
  const STORAGE_KEY = 'lfp_state';

  // Default state shape
  const defaultState = {
    auth: { loggedIn: false, userId: null },
    leads: [],
    reviews: [],
    notifications: [],
    messages: [],
    invoices: [],
    users: []
  };

  // ── Init: seed from DATA on first run ──────────
  function init() {
    const existing = localStorage.getItem(STORAGE_KEY);
    if (!existing) {
      seed();
    }
  }

  function seed() {
    const state = {
      auth: { loggedIn: false, userId: null },
      leads: JSON.parse(JSON.stringify(DATA.leads)),
      reviews: JSON.parse(JSON.stringify(DATA.reviews)),
      notifications: JSON.parse(JSON.stringify(DATA.notifications)),
      messages: JSON.parse(JSON.stringify(DATA.messages)),
      invoices: JSON.parse(JSON.stringify(DATA.invoices)),
      users: JSON.parse(JSON.stringify(DATA.users))
    };
    _save(state);
  }

  function reset() {
    localStorage.removeItem(STORAGE_KEY);
    seed();
  }

  // ── Internal persistence ───────────────────────
  function _load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultState;
    } catch {
      return defaultState;
    }
  }

  function _save(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  // ── Auth ───────────────────────────────────────
  function login(userId) {
    const s = _load();
    s.auth = { loggedIn: true, userId };
    _save(s);
  }

  function logout() {
    const s = _load();
    s.auth = { loggedIn: false, userId: null };
    _save(s);
  }

  function getAuth() {
    return _load().auth;
  }

  function getCurrentUser() {
    const { auth, users } = _load();
    if (!auth.loggedIn) return null;
    return users.find(u => u.id === auth.userId) || null;
  }

  // ── Users ──────────────────────────────────────
  function getUsers() {
    return _load().users;
  }

  function getUser(id) {
    return _load().users.find(u => u.id === id);
  }

  function getUserByEmail(email) {
    return _load().users.find(u => u.email === email);
  }

  function getContractors() {
    return _load().users.filter(u => u.role === 'contractor');
  }

  function getHomeowners() {
    return _load().users.filter(u => u.role === 'homeowner');
  }

  function updateUser(id, updates) {
    const s = _load();
    const idx = s.users.findIndex(u => u.id === id);
    if (idx >= 0) {
      s.users[idx] = { ...s.users[idx], ...updates };
      _save(s);
      return s.users[idx];
    }
    return null;
  }

  function addUser(user) {
    const s = _load();
    s.users.push(user);
    _save(s);
    return user;
  }

  // ── Leads / Projects ──────────────────────────
  function getLeads() {
    return _load().leads;
  }

  function getLead(id) {
    return _load().leads.find(l => l.id === id);
  }

  function getLeadsForHomeowner(homeownerId) {
    return _load().leads.filter(l => l.homeownerId === homeownerId);
  }

  function getLeadsForContractor(contractorId) {
    return _load().leads.filter(l => l.contractorId === contractorId);
  }

  function getUnmatchedLeads() {
    return _load().leads.filter(l => !l.contractorId && l.status === 'submitted');
  }

  function addLead(lead) {
    const s = _load();
    s.leads.push(lead);
    _save(s);
    return lead;
  }

  function updateLead(id, updates) {
    const s = _load();
    const idx = s.leads.findIndex(l => l.id === id);
    if (idx >= 0) {
      s.leads[idx] = { ...s.leads[idx], ...updates };
      _save(s);
      return s.leads[idx];
    }
    return null;
  }

  function deleteLead(id) {
    const s = _load();
    s.leads = s.leads.filter(l => l.id !== id);
    _save(s);
  }

  // ── Reviews ───────────────────────────────────
  function getReviews() {
    return _load().reviews;
  }

  function getReviewsForContractor(contractorId) {
    return _load().reviews.filter(r => r.contractorId === contractorId);
  }

  function addReview(review) {
    const s = _load();
    s.reviews.push(review);
    _save(s);
    return review;
  }

  // ── Notifications ─────────────────────────────
  function getNotifications(userId) {
    return _load().notifications.filter(n => n.userId === userId);
  }

  function getUnreadCount(userId) {
    return _load().notifications.filter(n => n.userId === userId && !n.read).length;
  }

  function markNotificationRead(notifId) {
    const s = _load();
    const n = s.notifications.find(x => x.id === notifId);
    if (n) { n.read = true; _save(s); }
  }

  function markAllRead(userId) {
    const s = _load();
    s.notifications.forEach(n => {
      if (n.userId === userId) n.read = true;
    });
    _save(s);
  }

  function addNotification(notif) {
    const s = _load();
    s.notifications.push(notif);
    _save(s);
  }

  // ── Messages ──────────────────────────────────
  function getMessages(leadId) {
    const msgs = _load().messages;
    const found = msgs.find(m => m.leadId === leadId);
    return found ? found.thread : [];
  }

  function addMessage(leadId, msg) {
    const s = _load();
    let convo = s.messages.find(m => m.leadId === leadId);
    if (!convo) {
      convo = { leadId, thread: [] };
      s.messages.push(convo);
    }
    convo.thread.push(msg);
    _save(s);
  }

  // ── Invoices ──────────────────────────────────
  function getInvoices(contractorId) {
    return _load().invoices.filter(i => i.contractorId === contractorId);
  }

  function getAllInvoices() {
    return _load().invoices;
  }

  function addInvoice(invoice) {
    const s = _load();
    s.invoices.push(invoice);
    _save(s);
  }

  // ── ID generator ──────────────────────────────
  function genId(prefix = 'id') {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }

  // ── Today's date string ───────────────────────
  function today() {
    return new Date().toISOString().split('T')[0];
  }

  return {
    init, reset, seed,
    login, logout, getAuth, getCurrentUser,
    getUsers, getUser, getUserByEmail, getContractors, getHomeowners, updateUser, addUser,
    getLeads, getLead, getLeadsForHomeowner, getLeadsForContractor, getUnmatchedLeads,
    addLead, updateLead, deleteLead,
    getReviews, getReviewsForContractor, addReview,
    getNotifications, getUnreadCount, markNotificationRead, markAllRead, addNotification,
    getMessages, addMessage,
    getInvoices, getAllInvoices, addInvoice,
    genId, today
  };
})();
