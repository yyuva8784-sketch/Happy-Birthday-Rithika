/**
 * Rithika's Birthday Surprise — Ambient Animations & Tanglish Letter Controller
 * Generates glowing stars, floating lavender/heart particles,
 * and powers the interactive envelope + typing love letter on letter.html.
 */
(function (global) {
  'use strict';

  const TANGLISH_LETTER = [
    'Ennoda chellamaana Rithika-ku,',
    '',
    'First of all, unakku iniya pirandha naal vaazhthukkal di! ❤️',
    '',
    'Unna en life-la meet pannadhu enakku kidaicha romba azhagana vishayam. Un smile paakumbodhu enakku theriyama oru happiness vandhudum.',
    '',
    'Unkooda pesura ovvoru moment-um, sirikkura ovvoru nimishamum enakku romba special.',
    '',
    'Sila neram naan en feelings-ah correct-ah express panna mudiyama irukkalam. Aana onnu mattum unakku eppavum theriyanum. Nee enakku romba special di.',
    '',
    'Un kural kekkumbodhu manasuku oru nimmathi varum. Ethana tension irundhaalum, un kooda konja neram pesinaale ellam marandhudum.',
    '',
    'Nee en life-la vandhadhukku apparam dhaan chinna chinna vishayangal kooda ivlo azhaga irukkum-nu enakku purinjidhu. Un anbu, un caring, ellame enakku romba periya gift-ah theriyudhu.',
    '',
    'Eppavume naan un pakkathula irukkanum-nu aasai paduren — un sandhoshathula sirikkavum, un kashtathula un kai pudichu nikkavum.',
    '',
    'Un dreams ellam nijamaaganum. Nee eppavum happy-ah irukkanum. Un face-la irukkura andha azhagana smile eppavum maraiya koodadhu.',
    '',
    'Unakku evlo happiness venumo, adha vida adhigamaana happiness un life-la kidaikkanum.',
    '',
    'Indha birthday unakku marakka mudiyadha oru azhagana memory-ah irukkanum.',
    '',
    'I love you di Rithika! ❤️',
    '',
    'Eppavum unnudan,',
    'From Un Yuva!!!'
  ].join('\n');

  let particleTimer = null;
  let typingTimer = null;
  let starsRendered = false;

  function renderTwinkleStars() {
    if (starsRendered) return;
    const layer = document.getElementById('starsLayer');
    if (!layer) return;

    starsRendered = true;
    const count = 34;
    for (let i = 0; i < count; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'twinkle-dot';
      const size = (Math.random() * 2.4 + 1.2).toFixed(1);
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      dot.style.top = `${(Math.random() * 100).toFixed(2)}%`;
      dot.style.animationDuration = `${(Math.random() * 3 + 2.2).toFixed(2)}s`;
      dot.style.animationDelay = `${(Math.random() * 3).toFixed(2)}s`;
      layer.appendChild(dot);
    }
  }

  function spawnParticle(symbols) {
    const layer = document.getElementById('particleLayer');
    if (!layer) return;
    if (layer.childElementCount > 24) return;

    const item = document.createElement('span');
    item.className = 'floating-particle';
    item.setAttribute('aria-hidden', 'true');
    item.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    item.style.left = `${(Math.random() * 94 + 3).toFixed(1)}%`;
    item.style.fontSize = `${(Math.random() * 0.9 + 0.85).toFixed(2)}rem`;
    item.style.setProperty('--drift', `${Math.round(Math.random() * 64 - 32)}px`);
    const duration = Math.random() * 6 + 8;
    item.style.animationDuration = `${duration.toFixed(2)}s`;

    layer.appendChild(item);
    global.setTimeout(() => {
      item.remove();
    }, duration * 1000 + 200);
  }

  function startParticles(page) {
    if (particleTimer) {
      global.clearInterval(particleTimer);
      particleTimer = null;
    }

    const paletteByPage = {
      login: ['💜', '✦', '♡'],
      welcome: ['💜', '🌸', '✨', '♡'],
      memories: ['💜', '✨', '♡'],
      letter: ['❤️', '💜', '💌', '♡'],
      birthday: ['💜', '✨', '🎂', '💖'],
      final: ['💜', '✨', '❤️', '🌟']
    };
    const symbols = paletteByPage[page] || ['💜', '✨', '♡'];
    const intervalMs = page === 'letter' || page === 'welcome' ? 780 : 1050;

    spawnParticle(symbols);
    particleTimer = global.setInterval(() => spawnParticle(symbols), intervalMs);
  }

  function stopTyping() {
    if (typingTimer) {
      global.clearTimeout(typingTimer);
      typingTimer = null;
    }
  }

  function initLetterPage() {
    stopTyping();

    const envelopeBtn = document.getElementById('envelopeBtn');
    const envelopeHint = document.getElementById('envelopeHint');
    const paperWrap = document.getElementById('letterPaperWrap');
    const letterEl = document.getElementById('letterContent');
    const skipBtn = document.getElementById('skipTypingBtn');
    const replayBtn = document.getElementById('replayLetterBtn');
    const nextActions = document.getElementById('letterNextActions');

    if (!envelopeBtn || !paperWrap || !letterEl) return;

    let index = 0;

    function finishTyping() {
      stopTyping();
      letterEl.textContent = TANGLISH_LETTER;
      if (skipBtn) skipBtn.style.display = 'none';
      if (nextActions) nextActions.style.opacity = '1';
    }

    function typeNextChar() {
      if (index >= TANGLISH_LETTER.length) {
        finishTyping();
        return;
      }

      letterEl.textContent = TANGLISH_LETTER.slice(0, index + 1);
      const cursor = document.createElement('span');
      cursor.className = 'typing-cursor';
      cursor.setAttribute('aria-hidden', 'true');
      letterEl.appendChild(cursor);

      const currentChar = TANGLISH_LETTER[index];
      index += 1;

      let delay = 24;
      if (currentChar === '\n') delay = 140;
      else if (currentChar === '.' || currentChar === '!') delay = 180;
      else if (currentChar === ',') delay = 90;

      typingTimer = global.setTimeout(typeNextChar, delay);
    }

    function startTyping() {
      stopTyping();
      index = 0;
      letterEl.textContent = '';
      if (skipBtn) skipBtn.style.display = 'inline-flex';
      typeNextChar();
    }

    if (!envelopeBtn.dataset.bound) {
      envelopeBtn.dataset.bound = 'true';
      envelopeBtn.addEventListener('click', () => {
        if (envelopeBtn.classList.contains('opened')) return;
        envelopeBtn.classList.add('opened');
        envelopeBtn.setAttribute('aria-expanded', 'true');
        if (envelopeHint) {
          envelopeHint.textContent = 'En manasula irundhu unakkaga... 💜';
        }
        global.setTimeout(() => {
          paperWrap.classList.add('revealed');
          startTyping();
        }, 420);
      });
    }

    if (skipBtn && !skipBtn.dataset.bound) {
      skipBtn.dataset.bound = 'true';
      skipBtn.addEventListener('click', finishTyping);
    }

    if (replayBtn && !replayBtn.dataset.bound) {
      replayBtn.dataset.bound = 'true';
      replayBtn.addEventListener('click', startTyping);
    }
  }

  function initForPage(page) {
    renderTwinkleStars();
    startParticles(page);
    if (page === 'letter') {
      initLetterPage();
    } else {
      stopTyping();
    }
  }

  global.RithikaAnimations = {
    initForPage
  };
})(window);
