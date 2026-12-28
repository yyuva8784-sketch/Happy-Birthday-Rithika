/**
 * Rithika's Birthday Surprise — Persistent Background Music Controller
 * Keeps music playing smoothly across pages, remembers preferences,
 * respects browser autoplay policies, and handles missing audio gracefully.
 */
(function (global) {
  'use strict';

  const STATE_KEY = 'rithika_music_state_v1';
  const AUTOPLAY_FLAG = 'rithika_autoplay_music';

  let audioEl = null;
  let audioMissing = false;
  let initialized = false;

  function getMusicConfig() {
    const cfg = global.SURPRISE_CONFIG && global.SURPRISE_CONFIG.music;
    return {
      src: (cfg && cfg.src) || 'assets/music/romantic-song.mp3',
      title: (cfg && cfg.title) || 'Our Song',
      autoplayOnLogin: cfg ? cfg.autoplayOnLogin !== false : true
    };
  }

  function loadState() {
    try {
      const raw = sessionStorage.getItem(STATE_KEY);
      return raw
        ? JSON.parse(raw)
        : { playing: false, muted: false, currentTime: 0 };
    } catch (_) {
      return { playing: false, muted: false, currentTime: 0 };
    }
  }

  function saveState(patch) {
    const current = loadState();
    const next = { ...current, ...patch };
    try {
      sessionStorage.setItem(STATE_KEY, JSON.stringify(next));
    } catch (_) {
      // Ignore storage errors
    }
    return next;
  }

  function ensureAudioElement() {
    if (audioEl) return audioEl;

    const existing = document.getElementById('bg-music');
    if (existing) {
      audioEl = existing;
    } else {
      audioEl = document.createElement('audio');
      audioEl.id = 'bg-music';
      audioEl.loop = true;
      audioEl.preload = 'auto';
      document.body.appendChild(audioEl);
    }

    const cfg = getMusicConfig();
    if (!audioEl.getAttribute('src')) {
      audioEl.src = cfg.src;
    }

    const state = loadState();
    audioEl.muted = Boolean(state.muted);
    audioEl.volume = 0.72;

    if (!audioEl.dataset.listenersBound) {
      audioEl.dataset.listenersBound = 'true';

      audioEl.addEventListener('loadedmetadata', () => {
        const saved = loadState();
        if (
          saved.currentTime > 0 &&
          Number.isFinite(audioEl.duration) &&
          saved.currentTime < audioEl.duration
        ) {
          audioEl.currentTime = saved.currentTime;
        }
      });

      audioEl.addEventListener('timeupdate', () => {
        if (!audioEl.paused) {
          saveState({ currentTime: audioEl.currentTime });
        }
      });

      audioEl.addEventListener('play', () => {
        saveState({ playing: true });
        hideFallbackBanner();
        syncUI();
      });

      audioEl.addEventListener('pause', () => {
        saveState({ playing: false, currentTime: audioEl.currentTime });
        syncUI();
      });

      audioEl.addEventListener('volumechange', () => {
        saveState({ muted: audioEl.muted });
        syncUI();
      });

      audioEl.addEventListener('error', () => {
        audioMissing = true;
        saveState({ playing: false });
        hideFallbackBanner();
        syncUI();
      });
    }

    return audioEl;
  }

  function showFallbackBanner() {
    const banner = document.getElementById('musicFallbackBanner');
    if (banner && !audioMissing) {
      banner.classList.add('visible');
    }
  }

  function hideFallbackBanner() {
    const banner = document.getElementById('musicFallbackBanner');
    if (banner) {
      banner.classList.remove('visible');
    }
  }

  function syncUI() {
    const disc = document.getElementById('musicDisc');
    const playBtn = document.getElementById('musicPlayBtn');
    const muteBtn = document.getElementById('musicMuteBtn');
    const label = document.getElementById('musicLabel');
    const cfg = getMusicConfig();

    const isPlaying = Boolean(audioEl && !audioEl.paused && !audioMissing);
    const isMuted = Boolean(audioEl && audioEl.muted);

    if (disc) {
      disc.classList.toggle('playing', isPlaying);
    }

    if (label) {
      label.textContent = audioMissing ? 'Add romantic-song.mp3' : cfg.title;
    }

    if (playBtn) {
      playBtn.textContent = isPlaying ? '❚❚' : '▶';
      playBtn.setAttribute(
        'aria-label',
        isPlaying ? 'Pause background music' : 'Play background music'
      );
      playBtn.setAttribute('aria-pressed', String(isPlaying));
      playBtn.disabled = audioMissing;
    }

    if (muteBtn) {
      muteBtn.textContent = isMuted ? '🔇' : '🔊';
      muteBtn.setAttribute(
        'aria-label',
        isMuted ? 'Unmute background music' : 'Mute background music'
      );
      muteBtn.setAttribute('aria-pressed', String(isMuted));
      muteBtn.disabled = audioMissing;
    }
  }

  function bindControls() {
    const playBtn = document.getElementById('musicPlayBtn');
    const muteBtn = document.getElementById('musicMuteBtn');
    const banner = document.getElementById('musicFallbackBanner');

    if (playBtn && !playBtn.dataset.bound) {
      playBtn.dataset.bound = 'true';
      playBtn.addEventListener('click', togglePlay);
    }

    if (muteBtn && !muteBtn.dataset.bound) {
      muteBtn.dataset.bound = 'true';
      muteBtn.addEventListener('click', toggleMute);
    }

    if (banner && !banner.dataset.bound) {
      banner.dataset.bound = 'true';
      banner.addEventListener('click', () => {
        attemptAutoplay(true);
      });
    }

    syncUI();
  }

  async function attemptAutoplay(fromUserGesture) {
    const audio = ensureAudioElement();
    if (audioMissing) return false;

    if (!audio.paused) {
      hideFallbackBanner();
      syncUI();
      return true;
    }

    try {
      await audio.play();
      hideFallbackBanner();
      syncUI();
      return true;
    } catch (_) {
      if (!fromUserGesture) {
        showFallbackBanner();
      }
      syncUI();
      return false;
    }
  }

  async function togglePlay() {
    const audio = ensureAudioElement();
    if (audioMissing) return;

    if (audio.paused) {
      await attemptAutoplay(true);
    } else {
      audio.pause();
    }
  }

  function toggleMute() {
    const audio = ensureAudioElement();
    audio.muted = !audio.muted;
    saveState({ muted: audio.muted });
    syncUI();
  }

  function stopAndReset() {
    if (audioEl) {
      audioEl.pause();
      audioEl.currentTime = 0;
    }
    try {
      sessionStorage.removeItem(STATE_KEY);
      sessionStorage.removeItem(AUTOPLAY_FLAG);
    } catch (_) {
      // Ignore storage errors
    }
    hideFallbackBanner();
    syncUI();
  }

  function init() {
    ensureAudioElement();
    bindControls();

    const isProtected = document.body.dataset.protected === 'true';
    if (!isProtected) return;

    const state = loadState();
    let shouldAutoplay = false;
    try {
      shouldAutoplay = sessionStorage.getItem(AUTOPLAY_FLAG) === '1';
      if (shouldAutoplay) sessionStorage.removeItem(AUTOPLAY_FLAG);
    } catch (_) {
      shouldAutoplay = false;
    }

    const cfg = getMusicConfig();
    if (!initialized) {
      initialized = true;
      if ((shouldAutoplay && cfg.autoplayOnLogin) || state.playing) {
        attemptAutoplay(false);
      }
    }
  }

  global.addEventListener('pagehide', () => {
    if (audioEl) {
      saveState({
        playing: !audioEl.paused,
        muted: audioEl.muted,
        currentTime: audioEl.currentTime
      });
    }
  });

  global.RithikaMusic = {
    init,
    bindControls,
    attemptAutoplay,
    togglePlay,
    toggleMute,
    stopAndReset
  };
})(window);
