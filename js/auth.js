/**
 * Rithika's Birthday Surprise — Authentication Module
 * Supports Supabase Auth, Firebase Authentication, and explicit Demo Preview Mode.
 * Never stores passwords or service-role keys in client code.
 */
(function (global) {
  'use strict';

  const SESSION_KEY = 'rithika_surprise_session_v1';
  // Strict in-memory session only: cleared on reload, tab close, navigation away,
  // phone lock, or backgrounding so the site always re-prompts for login.
  let memorySession = null;
  let autoLockBound = false;

  function getConfig() {
    return global.SURPRISE_CONFIG || { authProvider: 'demo' };
  }

  function isPlaceholder(value) {
    if (!value || typeof value !== 'string') return true;
    const trimmed = value.trim();
    return (
      !trimmed ||
      trimmed.includes('YOUR_') ||
      trimmed.includes('example.com/placeholder')
    );
  }

  function getActiveProvider() {
    const cfg = getConfig();
    if (
      cfg.authProvider === 'supabase' &&
      cfg.supabase &&
      !isPlaceholder(cfg.supabase.url) &&
      !isPlaceholder(cfg.supabase.anonKey)
    ) {
      return 'supabase';
    }
    if (
      cfg.authProvider === 'firebase' &&
      cfg.firebase &&
      !isPlaceholder(cfg.firebase.apiKey)
    ) {
      return 'firebase';
    }
    return 'demo';
  }

  function resolveIdentifier(usernameOrEmail, provider) {
    const raw = (usernameOrEmail || '').trim();
    if (!raw) return '';
    if (raw.includes('@')) return raw;

    const cfg = getConfig();
    const map = cfg[provider] && cfg[provider].usernameMap;
    if (map && typeof map === 'object') {
      const mapped = map[raw.toLowerCase()];
      if (mapped) return mapped;
    }
    return raw;
  }

  function saveSession(session) {
    memorySession = session;
  }

  function loadSession() {
    return memorySession;
  }

  function clearSession() {
    memorySession = null;
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (_) {
      // Ignore storage errors
    }
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch (_) {
      // Ignore storage errors
    }
  }

  function lockImmediately() {
    clearSession();
    if (global.RithikaMusic) {
      global.RithikaMusic.stopAndReset();
    }
    if (document.body && document.body.dataset.protected === 'true') {
      document.body.classList.remove('auth-ready');
      document.body.classList.add('auth-pending');
      global.location.replace('index.html');
    }
  }

  function bindAutoLockListeners() {
    if (autoLockBound) return;
    autoLockBound = true;

    document.addEventListener('visibilitychange', () => {
      if (document.body && document.body.dataset.protected !== 'true') return;
      if (document.visibilityState === 'hidden') {
        lockImmediately();
      } else if (document.visibilityState === 'visible' && !memorySession) {
        global.location.replace('index.html');
      }
    });

    global.addEventListener('pagehide', () => {
      if (document.body && document.body.dataset.protected === 'true') {
        clearSession();
        if (global.RithikaMusic) {
          global.RithikaMusic.stopAndReset();
        }
      }
    });

    global.addEventListener('pageshow', (event) => {
      if (
        event.persisted &&
        document.body &&
        document.body.dataset.protected === 'true' &&
        !memorySession
      ) {
        global.location.replace('index.html');
      }
    });
  }

  async function loginWithSupabase(username, password) {
    const cfg = getConfig().supabase;
    const baseUrl = cfg.url.replace(/\/+$/, '');
    const email = resolveIdentifier(username, 'supabase');

    const response = await fetch(
      `${baseUrl}/auth/v1/token?grant_type=password`,
      {
        method: 'POST',
        headers: {
          apikey: cfg.anonKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.access_token) {
      throw new Error(
        data.error_description ||
          data.msg ||
          'Invalid username or password. Please try again, love.'
      );
    }

    const session = {
      provider: 'supabase',
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000,
      user: {
        id: data.user && data.user.id,
        email: (data.user && data.user.email) || email
      }
    };
    saveSession(session);
    return session;
  }

  async function verifySupabaseSession(session) {
    const cfg = getConfig().supabase;
    const baseUrl = cfg.url.replace(/\/+$/, '');

    let activeSession = session;
    if (
      activeSession.refreshToken &&
      activeSession.expiresAt &&
      Date.now() > activeSession.expiresAt - 60000
    ) {
      const refreshRes = await fetch(
        `${baseUrl}/auth/v1/token?grant_type=refresh_token`,
        {
          method: 'POST',
          headers: {
            apikey: cfg.anonKey,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ refresh_token: activeSession.refreshToken })
        }
      );
      if (refreshRes.ok) {
        const refreshed = await refreshRes.json().catch(() => null);
        if (refreshed && refreshed.access_token) {
          activeSession = {
            ...activeSession,
            accessToken: refreshed.access_token,
            refreshToken: refreshed.refresh_token || activeSession.refreshToken,
            expiresAt:
              Date.now() + (Number(refreshed.expires_in) || 3600) * 1000
          };
          saveSession(activeSession);
        }
      }
    }

    const userRes = await fetch(`${baseUrl}/auth/v1/user`, {
      method: 'GET',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${activeSession.accessToken}`
      }
    });

    if (!userRes.ok) {
      clearSession();
      return false;
    }
    return true;
  }

  async function loginWithFirebase(username, password) {
    const cfg = getConfig().firebase;
    const email = resolveIdentifier(username, 'firebase');

    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(cfg.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          returnSecureToken: true
        })
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.idToken) {
      throw new Error('Invalid username or password. Please try again, love.');
    }

    const session = {
      provider: 'firebase',
      idToken: data.idToken,
      refreshToken: data.refreshToken,
      expiresAt: Date.now() + (Number(data.expiresIn) || 3600) * 1000,
      user: {
        id: data.localId,
        email: data.email || email
      }
    };
    saveSession(session);
    return session;
  }

  async function verifyFirebaseSession(session) {
    const cfg = getConfig().firebase;
    let activeSession = session;

    if (
      activeSession.refreshToken &&
      activeSession.expiresAt &&
      Date.now() > activeSession.expiresAt - 60000
    ) {
      const refreshRes = await fetch(
        `https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(cfg.apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(activeSession.refreshToken)}`
        }
      );
      if (refreshRes.ok) {
        const refreshed = await refreshRes.json().catch(() => null);
        if (refreshed && refreshed.id_token) {
          activeSession = {
            ...activeSession,
            idToken: refreshed.id_token,
            refreshToken: refreshed.refresh_token || activeSession.refreshToken,
            expiresAt:
              Date.now() + (Number(refreshed.expires_in) || 3600) * 1000
          };
          saveSession(activeSession);
        }
      }
    }

    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(cfg.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: activeSession.idToken })
      }
    );

    if (!lookupRes.ok) {
      clearSession();
      return false;
    }
    return true;
  }

  async function sha256Hex(text) {
    if (global.crypto && global.crypto.subtle) {
      const bytes = new TextEncoder().encode(text);
      const digest = await global.crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    return sha256Fallback(text);
  }

  function sha256Fallback(ascii) {
    const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = '';
    const words = [];
    const asciiBitLength = ascii.length * 8;
    const hash = [];
    const k = [];
    let primeCounter = 0;
    const isComposite = {};

    for (let candidate = 2; primeCounter < 64; candidate += 1) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
        primeCounter += 1;
      }
    }

    let str = ascii + '\x80';
    while ((str.length % 64) - 56) str += '\x00';
    for (let i = 0; i < str.length; i += 1) {
      const j = str.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hash.slice(0);
      for (let i = 0; i < 64; i += 1) {
        const w15 = w[i - 15];
        const w2 = w[i - 2];
        const a = hash[0];
        const e = hash[4];
        const temp1 =
          hash[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hash[5]) ^ (~e & hash[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
        hash.unshift((temp1 + temp2) | 0);
        hash[4] = (hash[4] + temp1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i += 1) hash[i] = (hash[i] + oldHash[i]) | 0;
    }

    for (let i = 0; i < 8; i += 1) {
      for (let j = 3; j + 1; j -= 1) {
        const b = (hash[i] >> (j * 8)) & 255;
        result += (b < 16 ? '0' : '') + b.toString(16);
      }
    }
    return result;
  }

  async function loginDemo(username, password) {
    const cleanUser = (username || '').trim();
    const cleanPass = password || '';
    if (!cleanUser || !cleanPass) {
      throw new Error('Please enter both your username and password.');
    }

    const demoCfg = getConfig().demo || {};
    const expectedUser = (demoCfg.username || '').trim();
    const expectedHash = (demoCfg.passwordHash || '').trim().toLowerCase();

    if (expectedUser && expectedHash) {
      const actualHash = await sha256Hex(cleanPass);
      if (
        cleanUser.toLowerCase() !== expectedUser.toLowerCase() ||
        actualHash !== expectedHash
      ) {
        throw new Error('Invalid username or password. Please try again, love.');
      }
    } else if (expectedUser && demoCfg.password) {
      if (
        cleanUser.toLowerCase() !== expectedUser.toLowerCase() ||
        cleanPass !== demoCfg.password
      ) {
        throw new Error('Invalid username or password. Please try again, love.');
      }
    }

    const session = {
      provider: 'demo',
      expiresAt: Date.now() + 24 * 60 * 60 * 1000,
      user: { username: cleanUser }
    };
    saveSession(session);
    return session;
  }

  async function verifySession() {
    const session = loadSession();
    const activeProvider = getActiveProvider();
    if (!session || session.provider !== activeProvider) {
      if (session) clearSession();
      return false;
    }

    if (activeProvider === 'demo') {
      if (session.expiresAt && Date.now() > session.expiresAt) {
        clearSession();
        return false;
      }
      return Boolean(session.user && session.user.username);
    }

    try {
      if (activeProvider === 'supabase') {
        return await verifySupabaseSession(session);
      }
      if (activeProvider === 'firebase') {
        return await verifyFirebaseSession(session);
      }
    } catch (_) {
      return false;
    }
    return false;
  }

  async function signIn(username, password) {
    const provider = getActiveProvider();
    if (provider === 'supabase') {
      return loginWithSupabase(username, password);
    }
    if (provider === 'firebase') {
      return loginWithFirebase(username, password);
    }
    return loginDemo(username, password);
  }

  async function signOut() {
    const session = loadSession();
    const provider = getActiveProvider();

    if (provider === 'supabase' && session && session.accessToken) {
      const cfg = getConfig().supabase;
      const baseUrl = cfg.url.replace(/\/+$/, '');
      await fetch(`${baseUrl}/auth/v1/logout`, {
        method: 'POST',
        headers: {
          apikey: cfg.anonKey,
          Authorization: `Bearer ${session.accessToken}`
        }
      }).catch(() => {});
    }

    clearSession();
    if (global.RithikaMusic) {
      global.RithikaMusic.stopAndReset();
    }
    global.location.replace('index.html');
  }

  async function guardProtectedPage() {
    bindAutoLockListeners();
    const isProtected = document.body.dataset.protected === 'true';
    if (!isProtected) {
      document.body.classList.remove('auth-pending');
      document.body.classList.add('auth-ready');
      return true;
    }

    const valid = await verifySession();
    if (!valid) {
      global.location.replace('index.html');
      return false;
    }

    document.body.classList.remove('auth-pending');
    document.body.classList.add('auth-ready');
    return true;
  }

  function initLoginPage() {
    bindAutoLockListeners();
    const form = document.getElementById('loginForm');
    if (!form) return;

    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const toggleBtn = document.getElementById('togglePassword');
    const submitBtn = document.getElementById('loginSubmit');
    const errorBox = document.getElementById('loginError');
    const modeNotice = document.getElementById('authModeNotice');

    const provider = getActiveProvider();
    if (modeNotice) {
      if (provider === 'demo') {
        const hasDemoCreds = Boolean(
          getConfig().demo &&
            getConfig().demo.username &&
            (getConfig().demo.passwordHash || getConfig().demo.password)
        );
        modeNotice.innerHTML = hasDemoCreds
          ? '<strong>Preview Mode (Not Production-Secure):</strong> Using local client-side demo authentication from <code>config.js</code>. Configure Supabase or Firebase for real backend security before publishing publicly.'
          : '<strong>Preview Mode (Not Production-Secure):</strong> Backend authentication (Supabase or Firebase) is not configured in <code>config.js</code> yet. You can enter any username and passcode to preview locally, and configure real auth before publishing to GitHub Pages.';
      } else {
        const label = provider === 'supabase' ? 'Supabase Auth' : 'Firebase Authentication';
        modeNotice.innerHTML = `<strong>Protected Access:</strong> Secured with ${label}.`;
      }
    }

    if (toggleBtn && passwordInput && !toggleBtn.dataset.bound) {
      toggleBtn.dataset.bound = 'true';
      toggleBtn.addEventListener('click', () => {
        const showing = passwordInput.type === 'text';
        passwordInput.type = showing ? 'password' : 'text';
        toggleBtn.textContent = showing ? 'Show' : 'Hide';
        toggleBtn.setAttribute('aria-pressed', String(!showing));
        toggleBtn.setAttribute(
          'aria-label',
          showing ? 'Show password' : 'Hide password'
        );
      });
    }

    if (!form.dataset.bound) {
      form.dataset.bound = 'true';
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (errorBox) {
          errorBox.textContent = '';
          errorBox.classList.remove('visible');
        }

        const username = usernameInput ? usernameInput.value.trim() : '';
        const password = passwordInput ? passwordInput.value : '';

        if (!username || !password) {
          if (errorBox) {
            errorBox.textContent = 'Please enter both your username and password.';
            errorBox.classList.add('visible');
          }
          return;
        }

        submitBtn.disabled = true;
        submitBtn.classList.add('is-loading');

        try {
          await signIn(username, password);
          try {
            sessionStorage.setItem('rithika_autoplay_music', '1');
          } catch (_) {
            // Ignore storage errors
          }

          if (global.RithikaMusic) {
            global.RithikaMusic.attemptAutoplay();
          }

          if (global.RithikaNavigation && global.RithikaNavigation.canPjax()) {
            await global.RithikaNavigation.navigateTo('welcome.html');
          } else {
            global.location.href = 'welcome.html';
          }
        } catch (err) {
          if (errorBox) {
            errorBox.textContent =
              err.message || 'Unable to unlock right now. Please try again.';
            errorBox.classList.add('visible');
          }
        } finally {
          submitBtn.disabled = false;
          submitBtn.classList.remove('is-loading');
        }
      });
    }
  }

  global.RithikaAuth = {
    getActiveProvider,
    verifySession,
    signIn,
    signOut,
    guardProtectedPage,
    initLoginPage
  };
})(window);
