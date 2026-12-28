/**
 * Rithika's Birthday Surprise — Birthday Celebration Interactions
 * Powers the interactive candle blowing, fireworks, confetti canvas,
 * and "Make a Birthday Wish" magical reveal on birthday.html.
 */
(function (global) {
  'use strict';

  const COLORS = ['#C9A8FF', '#F2B9E8', '#FFFAFF', '#FFE39F', '#B68EFF'];
  let canvas = null;
  let ctx = null;
  let rafId = null;
  let particles = [];
  let confetti = [];
  let autoFireworkTimer = null;
  let resizeBound = false;

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = global.innerWidth;
    canvas.height = global.innerHeight;
  }

  function launchFirework(x, y) {
    if (!canvas) return;
    const cx = x ?? Math.random() * canvas.width * 0.7 + canvas.width * 0.15;
    const cy = y ?? Math.random() * canvas.height * 0.35 + canvas.height * 0.1;
    const count = 42;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
      const speed = Math.random() * 4.2 + 1.8;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: Math.random() * 0.015 + 0.012,
        size: Math.random() * 2.5 + 1.5,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      });
    }
  }

  function launchConfetti(amount = 65) {
    if (!canvas) return;
    for (let i = 0; i < amount; i += 1) {
      confetti.push({
        x: Math.random() * canvas.width,
        y: -16 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 2.6,
        vy: Math.random() * 2.8 + 1.8,
        size: Math.random() * 7 + 5,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.16,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        alpha: 1
      });
    }
  }

  function tick() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles = particles.filter((p) => p.alpha > 0.02);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.045;
      p.alpha -= p.decay;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    confetti = confetti.filter(
      (c) => c.y < canvas.height + 30 && c.alpha > 0.02
    );
    confetti.forEach((c) => {
      c.x += c.vx;
      c.y += c.vy;
      c.rotation += c.vr;
      if (c.y > canvas.height * 0.85) {
        c.alpha -= 0.02;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, c.alpha);
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rotation);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size * 0.55);
      ctx.restore();
    });

    rafId = global.requestAnimationFrame(tick);
  }

  function bindCakeAndWish() {
    const cake = document.getElementById('birthdayCake');
    const blowBtn = document.getElementById('blowCandlesBtn');
    const cakeStatus = document.getElementById('cakeStatus');
    const wishBtn = document.getElementById('makeWishBtn');
    const wishReveal = document.getElementById('wishReveal');

    let candlesBlown = false;

    function toggleCandles() {
      const candles = document.querySelectorAll('.candle');
      candlesBlown = !candlesBlown;

      candles.forEach((candle) => {
        candle.classList.toggle('blown', candlesBlown);
      });

      if (candlesBlown) {
        if (cakeStatus) {
          cakeStatus.textContent =
            'Yay! Happy Birthday, Rithika! Your candles are blown out — make a wish! 🎉💜';
        }
        if (blowBtn) blowBtn.textContent = 'Relight Candles 🕯️';
        launchFirework();
        global.setTimeout(() => launchFirework(), 260);
        launchConfetti(80);
      } else {
        if (cakeStatus) {
          cakeStatus.textContent =
            'Tap the cake or click below to blow out the candles!';
        }
        if (blowBtn) blowBtn.textContent = 'Blow Out Candles 🌬️';
      }
    }

    if (cake && !cake.dataset.bound) {
      cake.dataset.bound = 'true';
      cake.addEventListener('click', toggleCandles);
      cake.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          toggleCandles();
        }
      });
    }

    if (blowBtn && !blowBtn.dataset.bound) {
      blowBtn.dataset.bound = 'true';
      blowBtn.addEventListener('click', toggleCandles);
    }

    if (wishBtn && !wishBtn.dataset.bound) {
      wishBtn.dataset.bound = 'true';
      wishBtn.addEventListener('click', () => {
        if (wishReveal) {
          wishReveal.classList.add('visible');
        }
        launchFirework(canvas.width * 0.3, canvas.height * 0.25);
        global.setTimeout(
          () => launchFirework(canvas.width * 0.7, canvas.height * 0.22),
          220
        );
        global.setTimeout(
          () => launchFirework(canvas.width * 0.5, canvas.height * 0.16),
          450
        );
        launchConfetti(95);
      });
    }
  }

  function init() {
    destroy();
    canvas = document.getElementById('celebrationCanvas');
    if (!canvas) return;

    ctx = canvas.getContext('2d');
    resizeCanvas();
    if (!resizeBound) {
      resizeBound = true;
      global.addEventListener('resize', resizeCanvas);
    }

    bindCakeAndWish();
    launchConfetti(45);
    launchFirework();

    autoFireworkTimer = global.setInterval(() => {
      launchFirework();
    }, 2800);

    rafId = global.requestAnimationFrame(tick);
  }

  function destroy() {
    if (rafId) {
      global.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (autoFireworkTimer) {
      global.clearInterval(autoFireworkTimer);
      autoFireworkTimer = null;
    }
    particles = [];
    confetti = [];
  }

  global.RithikaBirthday = {
    init,
    destroy
  };
})(window);
