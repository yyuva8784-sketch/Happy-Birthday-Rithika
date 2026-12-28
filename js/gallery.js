/**
 * Rithika's Birthday Surprise — Photo Memories Gallery & Lightbox
 * Replace the items in GALLERY_PHOTOS below with your real photos
 * placed inside `assets/images/gallery/`.
 */
(function (global) {
  'use strict';

  const GALLERY_PHOTOS = [
    {
      src: 'assets/images/gallery/photo-1.png',
      alt: 'Placeholder memory card 1 — replace with your own photograph',
      caption: 'A special smile to keep forever ✨'
    },
    {
      src: 'assets/images/gallery/photo-2.png',
      alt: 'Placeholder memory card 2 — replace with your own photograph',
      caption: 'Always my favourite person ❤️'
    },
    {
      src: 'assets/images/gallery/photo-3.png',
      alt: 'Placeholder memory card 3 — replace with your own photograph',
      caption: 'Our sweet little moment 🌸'
    },
    {
      src: 'assets/images/gallery/photo-4.png',
      alt: 'Placeholder memory card 4 — replace with your own photograph',
      caption: 'A memory close to my heart 💖'
    },
    {
      src: 'assets/images/gallery/photo-5.png',
      alt: 'Placeholder memory card 5 — replace with your own photograph',
      caption: 'Unforgettable day together 🌙'
    },
    {
      src: 'assets/images/gallery/photo-6.png',
      alt: 'Placeholder memory card 6 — replace with your own photograph',
      caption: 'Our sweet little moment 🌸 '
    }
  ];

  const FALLBACK_SVG =
    'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#33204D"/><stop offset="100%" stop-color="#1B102D"/>' +
        '</linearGradient></defs>' +
        '<rect width="600" height="450" fill="url(#g)"/>' +
        '<text x="300" y="210" text-anchor="middle" fill="#E4D8F4" font-family="Georgia,serif" font-size="26">Photo Placeholder 💜</text>' +
        '<text x="300" y="250" text-anchor="middle" fill="#C9A8FF" font-family="Arial,sans-serif" font-size="16">Upload image to assets/images/gallery/</text>' +
      '</svg>'
    );

  let currentIndex = 0;
  let lastFocusedTrigger = null;
  let keydownBound = false;

  function renderGallery() {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return;

    grid.innerHTML = '';
    GALLERY_PHOTOS.forEach((photo, index) => {
      const figure = document.createElement('figure');
      figure.className = 'memory-card';

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'memory-trigger';
      button.setAttribute(
        'aria-label',
        `Open ${photo.caption || `memory photo ${index + 1}`}`
      );
      button.addEventListener('click', () => openLightbox(index, button));

      const wrap = document.createElement('div');
      wrap.className = 'memory-thumb-wrap';

      const img = document.createElement('img');
      img.className = 'memory-thumb';
      img.src = photo.src;
      img.alt = photo.alt || `Memory ${index + 1}`;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', () => {
        if (img.src !== FALLBACK_SVG) {
          img.src = FALLBACK_SVG;
        }
      });

      wrap.appendChild(img);
      button.appendChild(wrap);
      figure.appendChild(button);

      if (photo.caption) {
        const caption = document.createElement('figcaption');
        caption.className = 'memory-caption';
        caption.textContent = photo.caption;
        figure.appendChild(caption);
      }

      grid.appendChild(figure);
    });
  }

  function updateLightboxView() {
    const imgEl = document.getElementById('lightboxImg');
    const captionEl = document.getElementById('lightboxCaption');
    const counterEl = document.getElementById('lightboxCounter');
    const photo = GALLERY_PHOTOS[currentIndex];
    if (!imgEl || !photo) return;

    imgEl.classList.add('switching');
    global.setTimeout(() => {
      imgEl.src = photo.src;
      imgEl.alt = photo.alt || `Memory ${currentIndex + 1}`;
      imgEl.onerror = () => {
        if (imgEl.src !== FALLBACK_SVG) imgEl.src = FALLBACK_SVG;
      };
      if (captionEl) captionEl.textContent = photo.caption || '';
      if (counterEl) {
        counterEl.textContent = `${currentIndex + 1} / ${GALLERY_PHOTOS.length}`;
      }
      imgEl.classList.remove('switching');
    }, 120);
  }

  function openLightbox(index, triggerEl) {
    const lightbox = document.getElementById('lightbox');
    const closeBtn = document.getElementById('lightboxClose');
    if (!lightbox) return;

    lastFocusedTrigger = triggerEl || document.activeElement;
    currentIndex = index;
    updateLightboxView();
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    if (!lightbox || !lightbox.classList.contains('open')) return;

    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  }

  function stepPhoto(delta) {
    currentIndex =
      (currentIndex + delta + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
    updateLightboxView();
  }

  function bindLightbox() {
    const lightbox = document.getElementById('lightbox');
    const closeBtn = document.getElementById('lightboxClose');
    const prevBtn = document.getElementById('lightboxPrev');
    const nextBtn = document.getElementById('lightboxNext');
    if (!lightbox) return;

    if (closeBtn && !closeBtn.dataset.bound) {
      closeBtn.dataset.bound = 'true';
      closeBtn.addEventListener('click', closeLightbox);
    }

    if (prevBtn && !prevBtn.dataset.bound) {
      prevBtn.dataset.bound = 'true';
      prevBtn.addEventListener('click', () => stepPhoto(-1));
    }

    if (nextBtn && !nextBtn.dataset.bound) {
      nextBtn.dataset.bound = 'true';
      nextBtn.addEventListener('click', () => stepPhoto(1));
    }

    if (!lightbox.dataset.bound) {
      lightbox.dataset.bound = 'true';
      lightbox.addEventListener('click', (event) => {
        if (event.target === lightbox) {
          closeLightbox();
        }
      });
    }

    if (!keydownBound) {
      keydownBound = true;
      document.addEventListener('keydown', (event) => {
        const box = document.getElementById('lightbox');
        if (!box || !box.classList.contains('open')) return;
        if (event.key === 'Escape') closeLightbox();
        if (event.key === 'ArrowLeft') stepPhoto(-1);
        if (event.key === 'ArrowRight') stepPhoto(1);
      });
    }
  }

  function init() {
    renderGallery();
    bindLightbox();
  }

  global.RithikaGallery = {
    init,
    openLightbox,
    closeLightbox
  };
})(window);
