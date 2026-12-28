/**
 * Rithika's Birthday Surprise — Navigation & Smooth Page Transition Controller
 * Preserves persistent audio across HTML pages via fetch + history.pushState
 * when served over HTTP/HTTPS, with seamless fallback on file://.
 */
(function (global) {
  'use strict';

  function canPjax() {
    return (
      global.location.protocol === 'http:' ||
      global.location.protocol === 'https:'
    );
  }

  function getCurrentFileName() {
    const parts = global.location.pathname.split('/');
    const last = parts[parts.length - 1];
    return last || 'index.html';
  }

  function updateActiveNav() {
    const current = getCurrentFileName();
    document.querySelectorAll('.nav-link').forEach((link) => {
      const href = link.getAttribute('href') || '';
      const isActive = href === current;
      link.classList.toggle('active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function bindHeaderControls() {
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    const logoutBtn = document.getElementById('logoutBtn');

    if (navToggle && navLinks && !navToggle.dataset.bound) {
      navToggle.dataset.bound = 'true';
      navToggle.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', String(isOpen));
      });
    }

    if (logoutBtn && !logoutBtn.dataset.bound) {
      logoutBtn.dataset.bound = 'true';
      logoutBtn.addEventListener('click', () => {
        if (global.RithikaAuth) {
          global.RithikaAuth.signOut();
        }
      });
    }

    updateActiveNav();
  }

  function initCurrentPageModules() {
    const page = document.body.dataset.page || '';

    if (global.RithikaAnimations) {
      global.RithikaAnimations.initForPage(page);
    }
    if (global.RithikaMusic) {
      global.RithikaMusic.init();
    }
    if (page === 'login' && global.RithikaAuth) {
      global.RithikaAuth.initLoginPage();
    }
    if (page === 'memories' && global.RithikaGallery) {
      global.RithikaGallery.init();
    }
    if (page === 'birthday' && global.RithikaBirthday) {
      global.RithikaBirthday.init();
    } else if (global.RithikaBirthday) {
      global.RithikaBirthday.destroy();
    }
  }

  async function navigateTo(url, pushHistory = true) {
    if (!canPjax()) {
      global.location.href = url;
      return;
    }

    const navLinks = document.getElementById('navLinks');
    if (navLinks) navLinks.classList.remove('open');

    const currentMain = document.querySelector('main.page-main');
    if (currentMain) {
      currentMain.classList.add('page-transition-out');
    }

    try {
      const response = await fetch(url, { credentials: 'same-origin' });
      if (!response.ok) {
        global.location.href = url;
        return;
      }

      const html = await response.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const nextMain = doc.querySelector('main.page-main');
      const nextHeader = doc.querySelector('header.topbar');
      const nextShell = document.querySelector('.site-shell');

      if (!nextMain || !nextShell) {
        global.location.href = url;
        return;
      }

      const nextProtected = doc.body.dataset.protected === 'true';
      if (nextProtected && global.RithikaAuth) {
        const ok = await global.RithikaAuth.verifySession();
        if (!ok) {
          global.location.replace('index.html');
          return;
        }
      }

      document.title = doc.title;
      document.body.dataset.page = doc.body.dataset.page || '';
      document.body.dataset.protected = doc.body.dataset.protected || 'false';

      const currentHeader = nextShell.querySelector('header.topbar');
      if (currentHeader && nextHeader) {
        currentHeader.replaceWith(nextHeader);
      }

      if (currentMain) {
        nextMain.classList.add('page-transition-in');
        currentMain.replaceWith(nextMain);
      }

      if (pushHistory) {
        global.history.pushState({ url }, '', url);
      }

      global.scrollTo({ top: 0, behavior: 'smooth' });
      bindHeaderControls();
      initCurrentPageModules();
    } catch (_) {
      global.location.href = url;
    }
  }

  function bindLinkInterception() {
    if (document.body.dataset.navDelegated) return;
    document.body.dataset.navDelegated = 'true';

    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[data-nav]');
      if (!link) return;
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      ) {
        return;
      }

      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http')) return;

      if (canPjax()) {
        event.preventDefault();
        navigateTo(href, true);
      }
    });

    global.addEventListener('popstate', () => {
      if (document.body.dataset.protected === 'true' && global.RithikaAuth) {
        global.RithikaAuth.signOut();
        return;
      }
      if (canPjax()) {
        navigateTo(getCurrentFileName(), false);
      }
    });
  }

  async function boot() {
    if (global.RithikaAuth) {
      const allowed = await global.RithikaAuth.guardProtectedPage();
      if (!allowed) return;
    }

    bindHeaderControls();
    bindLinkInterception();
    initCurrentPageModules();
  }

  document.addEventListener('DOMContentLoaded', boot);

  global.RithikaNavigation = {
    canPjax,
    navigateTo,
    updateActiveNav
  };
})(window);
