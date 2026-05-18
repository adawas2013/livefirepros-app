/* ================================================
   router.js — Hash-based SPA router
   ================================================ */

const Router = (() => {
  let routes = {};
  let currentRoute = null;
  let beforeEach = null;

  function register(path, handler) {
    routes[path] = handler;
  }

  function setBeforeEach(fn) {
    beforeEach = fn;
  }

  function navigate(path) {
    if (window.location.hash === '#' + path) {
      // Force re-render even if same hash
      _resolve(path);
    } else {
      window.location.hash = path;
    }
  }

  function getCurrentPath() {
    return window.location.hash.slice(1) || '/';
  }

  function _resolve(path) {
    // Guard
    if (beforeEach) {
      const allowed = beforeEach(path);
      if (allowed === false) return;
    }

    currentRoute = path;

    // Try exact match first
    if (routes[path]) {
      routes[path]();
      return;
    }

    // Try parameterized routes: /lead/:id  →  match /lead/lead-1
    for (const pattern in routes) {
      const paramMatch = _matchParams(pattern, path);
      if (paramMatch) {
        routes[pattern](paramMatch);
        return;
      }
    }

    // 404 — fallback
    const page = document.getElementById('pageContent');
    if (page) {
      page.innerHTML = `
        <div class="page-wrapper">
          <div class="empty-state">
            <div class="empty-icon">🔍</div>
            <h3>Page Not Found</h3>
            <p>The page you're looking for doesn't exist.</p>
            <button class="btn btn-primary" style="margin-top:1rem" onclick="Router.navigate('/')">Go Home</button>
          </div>
        </div>`;
    }
  }

  function _matchParams(pattern, path) {
    const patternParts = pattern.split('/');
    const pathParts = path.split('/');
    if (patternParts.length !== pathParts.length) return null;
    const params = {};
    for (let i = 0; i < patternParts.length; i++) {
      if (patternParts[i].startsWith(':')) {
        params[patternParts[i].slice(1)] = pathParts[i];
      } else if (patternParts[i] !== pathParts[i]) {
        return null;
      }
    }
    return params;
  }

  function start() {
    window.addEventListener('hashchange', () => {
      _resolve(getCurrentPath());
    });
    // Initial route
    _resolve(getCurrentPath());
  }

  return { register, navigate, start, getCurrentPath, setBeforeEach };
})();
