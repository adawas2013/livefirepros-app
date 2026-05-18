/* ================================================
   auth.js — Login / Signup / Demo auth
   ================================================ */

const Auth = (() => {

  // ── Render login page ──────────────────────────
  function renderLogin() {
    const page = document.getElementById('pageContent');
    page.innerHTML = `
      <div class="auth-page">
        <div class="auth-left">
          <div class="auth-brand">
            <span class="brand-icon-lg">🔥</span>
            <h1>LiveFire<span class="brand-accent">Pros</span></h1>
            <p>The premium marketplace connecting homeowners with top-rated fire &amp; outdoor living professionals in Southern California.</p>
          </div>
          <div class="auth-features">
            <div class="auth-feature">
              <div class="feat-icon">🏠</div>
              <span>Submit your project and get matched with verified pros</span>
            </div>
            <div class="auth-feature">
              <div class="feat-icon">⭐</div>
              <span>Browse rated contractors with real reviews</span>
            </div>
            <div class="auth-feature">
              <div class="feat-icon">🔥</div>
              <span>Fireplaces, outdoor kitchens, fire pits &amp; more</span>
            </div>
          </div>
        </div>
        <div class="auth-right">
          <div class="auth-form-wrapper">
            <h2>Welcome back</h2>
            <p class="auth-subtitle">Sign in to your LiveFirePros account</p>
            <div id="authForm">
              ${_loginForm()}
            </div>
            <div class="auth-divider">or</div>
            <div style="display:flex;flex-direction:column;gap:0.5rem">
              <button class="btn btn-secondary btn-block" onclick="Auth.demoLogin('homeowner')">🏠 Demo as Homeowner</button>
              <button class="btn btn-secondary btn-block" onclick="Auth.demoLogin('contractor')">🔧 Demo as Contractor</button>
              <button class="btn btn-secondary btn-block" onclick="Auth.demoLogin('admin')">⚙️ Demo as Admin</button>
            </div>
            <div class="auth-switch">
              Don't have an account? <a href="#" onclick="Auth.showSignup();return false">Sign up</a>
            </div>
          </div>
        </div>
      </div>`;
  }

  function _loginForm() {
    return `
      <form id="loginForm" onsubmit="Auth.handleLogin(event)">
        ${UI.formGroup('Email', '<input type="email" id="loginEmail" placeholder="you@example.com" required>')}
        ${UI.formGroup('Password', '<input type="password" id="loginPassword" placeholder="••••••••" required>')}
        <button type="submit" class="btn btn-primary btn-block btn-lg" style="margin-top:0.5rem">Sign In</button>
      </form>`;
  }

  function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    const user = Store.getUserByEmail(email);
    if (!user || user.password !== password) {
      UI.toast('Invalid email or password', 'error');
      return;
    }

    Store.login(user.id);
    UI.toast(`Welcome back, ${user.name.split(' ')[0]}!`, 'success');
    App.boot();
  }

  // ── Demo login shortcuts ───────────────────────
  function demoLogin(role) {
    const emails = {
      homeowner: 'homeowner@demo.com',
      contractor: 'contractor@demo.com',
      admin: 'admin@demo.com'
    };
    const user = Store.getUserByEmail(emails[role]);
    if (!user) { UI.toast('Demo account not found', 'error'); return; }
    Store.login(user.id);
    UI.toast(`Signed in as ${user.name} (${role})`, 'success');
    App.boot();
  }

  // ── Signup ─────────────────────────────────────
  function showSignup() {
    const form = document.getElementById('authForm');
    const wrapper = form.closest('.auth-form-wrapper');
    wrapper.querySelector('h2').textContent = 'Create account';
    wrapper.querySelector('.auth-subtitle').textContent = 'Join LiveFirePros today';
    form.innerHTML = `
      <form id="signupForm" onsubmit="Auth.handleSignup(event)">
        <div class="form-group">
          <label class="form-label">I am a…</label>
          <div class="role-selector" id="roleSelector">
            <div class="role-option selected" data-role="homeowner" onclick="Auth.selectRole(this)">
              <span class="role-icon">🏠</span>
              <span class="role-name">Homeowner</span>
            </div>
            <div class="role-option" data-role="contractor" onclick="Auth.selectRole(this)">
              <span class="role-icon">🔧</span>
              <span class="role-name">Contractor</span>
            </div>
            <div class="role-option" data-role="admin" onclick="Auth.selectRole(this)">
              <span class="role-icon">⚙️</span>
              <span class="role-name">Admin</span>
            </div>
          </div>
        </div>
        <div class="form-row">
          ${UI.formGroup('First Name', '<input type="text" id="signupFirst" placeholder="John" required>')}
          ${UI.formGroup('Last Name', '<input type="text" id="signupLast" placeholder="Doe" required>')}
        </div>
        ${UI.formGroup('Email', '<input type="email" id="signupEmail" placeholder="you@example.com" required>')}
        ${UI.formGroup('Password', '<input type="password" id="signupPassword" placeholder="Min 6 characters" minlength="6" required>')}
        <button type="submit" class="btn btn-primary btn-block btn-lg" style="margin-top:0.5rem">Create Account</button>
      </form>`;
    wrapper.querySelector('.auth-switch').innerHTML = `Already have an account? <a href="#" onclick="Auth.showLogin();return false">Sign in</a>`;
  }

  function showLogin() {
    renderLogin();
  }

  function selectRole(el) {
    el.parentElement.querySelectorAll('.role-option').forEach(o => o.classList.remove('selected'));
    el.classList.add('selected');
  }

  function handleSignup(e) {
    e.preventDefault();
    const role = document.querySelector('.role-option.selected')?.dataset.role || 'homeowner';
    const first = document.getElementById('signupFirst').value.trim();
    const last = document.getElementById('signupLast').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;

    if (Store.getUserByEmail(email)) {
      UI.toast('An account with this email already exists', 'error');
      return;
    }

    const name = `${first} ${last}`;
    const initials = (first[0] + last[0]).toUpperCase();
    const id = Store.genId(role === 'homeowner' ? 'ho' : role === 'contractor' ? 'co' : 'admin');

    const user = {
      id, email, password, role, name, phone: '',
      avatar: initials,
      joinedDate: Store.today()
    };

    // Add contractor-specific fields
    if (role === 'contractor') {
      user.company = '';
      user.license = '';
      user.specialties = [];
      user.serviceAreas = [];
      user.bio = '';
      user.rating = 0;
      user.reviewCount = 0;
      user.completedJobs = 0;
      user.responseTime = '—';
      user.yearEstablished = new Date().getFullYear();
      user.insuranceVerified = false;
      user.portfolio = [];
    }

    Store.addUser(user);
    Store.login(user.id);
    UI.toast(`Account created! Welcome, ${first}!`, 'success');
    App.boot();
  }

  return {
    renderLogin, handleLogin, demoLogin,
    showSignup, showLogin, selectRole, handleSignup
  };
})();
