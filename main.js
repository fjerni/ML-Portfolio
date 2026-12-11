// Keep anchor destinations immediately below the fixed navigation.
const mainNavigation = document.querySelector('.horizontal-menu');

if (mainNavigation) {
  const updateNavigationHeight = () => {
    document.documentElement.style.setProperty(
      '--navigation-height',
      `${mainNavigation.getBoundingClientRect().height}px`
    );
  };

  updateNavigationHeight();
  new ResizeObserver(updateNavigationHeight).observe(mainNavigation);
}


// ========================================
// CUSTOM CURSOR
// ========================================

const cursor = document.querySelector('.cursor');
const cursorGlow = document.querySelector('.cursor-glow');

const hasCursor = Boolean(cursor && cursorGlow);

const finePointer = window.matchMedia(
  '(hover: hover) and (pointer: fine)'
);

const reducedMotionQuery = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
);

function canUseCustomCursor() {
  return (
    hasCursor &&
    finePointer.matches &&
    !reducedMotionQuery.matches
  );
}

if (hasCursor) {
  document.addEventListener('mousemove', (e) => {
    if (!canUseCustomCursor()) return;

    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';

    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top = e.clientY + 'px';
  });

  document.addEventListener('mousedown', () => {
    if (!canUseCustomCursor()) return;

    cursor.style.transform =
      'translate(-50%, -50%) scale(0.85)';
  });

  document.addEventListener('mouseup', () => {
    if (!canUseCustomCursor()) return;

    cursor.style.transform =
      'translate(-50%, -50%) scale(1)';
  });
}

// ========================================
// INTERACTIVE HERO LETTERS
// ========================================

function applyHoverEffects(elementId) {
  const element = document.getElementById(elementId);

  if (!element) return;

  const text = element.textContent || '';

  element.innerHTML = text
    .split('')
    .map((ch) =>
      ch === ' '
        ? '<span class="letter">&nbsp;</span>'
        : `<span class="letter">${ch}</span>`
    )
    .join('');

  if (reducedMotionQuery.matches) return;

  const letters = Array.from(
    element.querySelectorAll('.letter')
  );

  // Positions are stored relative to the page (not the viewport), so scrolling
  // never makes them stale. They're re-measured whenever the layout shifts.
  function updateLetterPositions() {
    letters.forEach((letter) => {
      const rect = letter.getBoundingClientRect();

      letter.centerX = rect.left + rect.width / 2 + window.scrollX;
      letter.centerY = rect.top + rect.height / 2 + window.scrollY;
    });
  }

  updateLetterPositions();

  window.addEventListener('resize', updateLetterPositions);
  window.addEventListener('load', updateLetterPositions);

  if (document.fonts) {
    document.fonts.ready.then(updateLetterPositions);
  }

  // Images loading, fonts swapping, or any section changing size moves the hero.
  new ResizeObserver(updateLetterPositions).observe(document.body);
  new ResizeObserver(updateLetterPositions).observe(element);

  let lastPointer = null;

  function clearHighlight() {
    letters.forEach((letter) => {
      letter.classList.remove(
        'hovered',
        'adjacent-1',
        'adjacent-2'
      );
    });
  }

  function updateHighlight(pageX, pageY) {
    if (!finePointer.matches) return;

    let closestIndex = -1;
    let closestDistance = Infinity;

    letters.forEach((letter, index) => {
      const dx = pageX - letter.centerX;
      const dy = pageY - letter.centerY;

      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    clearHighlight();

    if (closestDistance < 80 && closestIndex !== -1) {
      letters[closestIndex].classList.add('hovered');

      if (closestIndex > 0) {
        letters[closestIndex - 1].classList.add(
          'adjacent-1'
        );
      }

      if (closestIndex > 1) {
        letters[closestIndex - 2].classList.add(
          'adjacent-2'
        );
      }

      if (closestIndex < letters.length - 1) {
        letters[closestIndex + 1].classList.add(
          'adjacent-1'
        );
      }

      if (closestIndex < letters.length - 2) {
        letters[closestIndex + 2].classList.add(
          'adjacent-2'
        );
      }

      if (canUseCustomCursor()) {
        cursorGlow.style.opacity = '1';
        cursorGlow.style.transform =
          'translate(-50%, -50%) scale(1.18)';
      }
    } else if (hasCursor) {
      cursorGlow.style.opacity = '0.7';
      cursorGlow.style.transform =
        'translate(-50%, -50%) scale(1)';
    }
  }

  document.addEventListener('mousemove', (e) => {
    lastPointer = { x: e.clientX, y: e.clientY };
    updateHighlight(e.pageX, e.pageY);
  });

  // Scrolling moves the letters under a still mouse; re-check without waiting for mousemove.
  window.addEventListener('scroll', () => {
    if (lastPointer) {
      updateHighlight(
        lastPointer.x + window.scrollX,
        lastPointer.y + window.scrollY
      );
    }
  }, { passive: true });

  // Don't leave letters stuck glowing when the mouse leaves the window.
  document.documentElement.addEventListener('mouseleave', () => {
    lastPointer = null;
    clearHighlight();
  });
}

applyHoverEffects('hi-word');
applyHoverEffects('name-text');

// ========================================
// RESPONSIVE LIVE TIFF WEBSITE PREVIEW
// ========================================

const livePreviews = document.querySelectorAll(
  '.project-live-preview'
);

const desktopPreviewWidth = 1440;

function resizeLivePreview(preview) {
  const iframe = preview.querySelector('iframe');

  if (!iframe) return;

  const width = preview.clientWidth;

  if (width <= 0) return;

  const scale = width / desktopPreviewWidth;

  iframe.style.transform = `scale(${scale})`;
}

if (livePreviews.length > 0) {
  livePreviews.forEach((preview) => {
    resizeLivePreview(preview);
  });

  if ('ResizeObserver' in window) {
    const previewObserver = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        resizeLivePreview(entry.target);
      });
    });

    livePreviews.forEach((preview) => {
      previewObserver.observe(preview);
    });
  } else {
    window.addEventListener('resize', () => {
      livePreviews.forEach(resizeLivePreview);
    });
  }
}

// ========================================
// AI ISSUE: PRESENTATION SLIDESHOW
// ========================================

// Select the presentation specifically, rather than
// whichever slideshow appears first in the HTML.

const presentationSlideshow = document.querySelector(
  '.ai-presentation-section .project-slideshow'
);

if (presentationSlideshow) {
  const slide = presentationSlideshow.querySelector(
    '.project-slide'
  );

  const counter = presentationSlideshow.querySelector(
    '.slide-counter'
  );

  const previous = presentationSlideshow.querySelector(
    '.slide-prev'
  );

  const next = presentationSlideshow.querySelector(
    '.slide-next'
  );

  if (slide && counter && previous && next) {
    const total = 12;
    let current = 0;

    function showSlide(index) {
      current = Math.max(
        0,
        Math.min(total - 1, index)
      );

      // The background image contains 12 stacked slides.
      const position = current * 100 / (total - 1);

      slide.style.backgroundPosition =
        `center ${position}%`;

      slide.setAttribute(
        'aria-label',
        `Presentation slide ${current + 1} of ${total}`
      );

      counter.textContent =
        `${current + 1} / ${total}`;

      previous.disabled = current === 0;
      next.disabled = current === total - 1;
    }

    presentationSlideshow.addEventListener(
      'click',
      (event) => {
        event.stopPropagation();
      }
    );

    previous.addEventListener('click', () => {
      showSlide(current - 1);
    });

    next.addEventListener('click', () => {
      showSlide(current + 1);
    });

    presentationSlideshow.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          event.stopPropagation();
          showSlide(current - 1);
        }

        if (event.key === 'ArrowRight') {
          event.preventDefault();
          event.stopPropagation();
          showSlide(current + 1);
        }
      }
    );

    showSlide(0);
  }
}

// ========================================
// AI ISSUE: ZINE IMAGE SLIDESHOW
// ========================================

const zineSlideshow = document.querySelector(
  '.zine-image-slideshow'
);

if (zineSlideshow) {
  const image = zineSlideshow.querySelector(
    '.zine-slide-image'
  );

  const counter = zineSlideshow.querySelector(
    '.slide-counter'
  );

  const previous = zineSlideshow.querySelector(
    '.slide-prev'
  );

  const next = zineSlideshow.querySelector(
    '.slide-next'
  );

  if (image && counter && previous && next) {
    const images = [
      'AI-Issue-1.jpg',
      'AI-Issue-2+3.jpg',
      'GD missing slide.jpg',
      'AI-Issue-4+5.jpg',
      'AI-Issue-6+7.jpg',
      'AI-Issue-8.jpg'
    ];

    
    let currentImage = 0;

    function showZineImage(index) {
      currentImage = Math.max(
        0,
        Math.min(images.length - 1, index)
      );

      image.src = `assets/${images[currentImage]}`;

      image.alt =
        `The AI Issue Zine, image ${currentImage + 1} of ${images.length}`;

      // First and last images are single pages.
      // The middle three are double-page spreads.
      const isSinglePage =
        currentImage === 0 ||
        currentImage === images.length - 1;

      image.classList.toggle(
        'is-single',
        isSinglePage
      );

      image.classList.toggle(
        'is-spread',
        !isSinglePage
      );

      counter.textContent =
        `${currentImage + 1} / ${images.length}`;

      previous.disabled = currentImage === 0;
      next.disabled = currentImage === images.length - 1;
    }

    zineSlideshow.addEventListener(
      'click',
      (event) => {
        event.stopPropagation();
      }
    );

    previous.addEventListener('click', () => {
      showZineImage(currentImage - 1);
    });

    next.addEventListener('click', () => {
      showZineImage(currentImage + 1);
    });

    zineSlideshow.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          event.stopPropagation();
          showZineImage(currentImage - 1);
        }

        if (event.key === 'ArrowRight') {
          event.preventDefault();
          event.stopPropagation();
          showZineImage(currentImage + 1);
        }
      }
    );

    showZineImage(0);
  }
}

// Align the resume button with the portrait’s lower edge as its size changes.
const aboutHeadshot = document.querySelector('.about-headshot');
if (aboutHeadshot) {
  const updateHeadshotHeight = () => {
    aboutHeadshot.closest('.about-section').style.setProperty(
      '--headshot-height',
      `${aboutHeadshot.getBoundingClientRect().height}px`
    );
  };
  updateHeadshotHeight();
  new ResizeObserver(updateHeadshotHeight).observe(aboutHeadshot);
}


/* GALLERY SECTION */
/* Scrolls one box of 4 tiles at a time; clicking a tile opens it in the lightbox. */
(() => {
  const init = () => document.querySelectorAll('[data-ml-gallery]').forEach(section => {
    if (section.dataset.ready) return;
    section.dataset.ready = 'true';
    const track = section.querySelector('.ml-gallery__track');
    const previous = section.querySelector('[data-gallery-prev]');
    const next = section.querySelector('[data-gallery-next]');
    const dialog = section.querySelector('dialog');
    const largeImage = dialog.querySelector('img');
    const caption = dialog.querySelector('figcaption');
    let opener;
    let savedScrollY = 0;
    // The home page has a sideways scroller with arrows; the full gallery page is a plain grid.
    const hasScroller = Boolean(track && previous && next);
    const update = () => {
      if (!hasScroller) return;
      previous.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    };
    const move = direction => track.scrollBy({ left: direction * (track.clientWidth + (parseFloat(getComputedStyle(track).columnGap) || 0)), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    if (hasScroller) {
      previous.addEventListener('click', () => move(-1));
      next.addEventListener('click', () => move(1));
      track.addEventListener('scroll', update, { passive: true });
      track.addEventListener('keydown', event => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          move(event.key === 'ArrowRight' ? 1 : -1);
        }
      });
    }
    const tiles = [...section.querySelectorAll('.ml-gallery__tile')];
    let current = 0;
    const lightboxPrev = dialog.querySelector('[data-lightbox-prev]');
    const lightboxNext = dialog.querySelector('[data-lightbox-next]');
    // Shows tile i in the lightbox. No wrapping: the first image has no left arrow, the last no right arrow.
    const show = i => {
      if (i < 0 || i >= tiles.length) return;
      current = i;
      lightboxPrev.hidden = current === 0;
      lightboxNext.hidden = current === tiles.length - 1;
      const tile = tiles[current];
      const thumbnail = tile.querySelector('img');
      largeImage.src = tile.dataset.full || thumbnail.src;
      largeImage.alt = thumbnail.alt;
      caption.textContent = tile.dataset.caption || thumbnail.alt;
    };
    lightboxPrev.addEventListener('click', () => show(current - 1));
    lightboxNext.addEventListener('click', () => show(current + 1));
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        show(current + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
    // Swipe left/right on touch screens.
    let touchX = null;
    dialog.addEventListener('touchstart', event => { touchX = event.touches[0].clientX; }, { passive: true });
    dialog.addEventListener('touchend', event => {
      if (touchX === null) return;
      const dx = event.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
      touchX = null;
    });
    tiles.forEach((tile, index) => {
      if (hasScroller) tile.addEventListener('focus', () => tile.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
      tile.addEventListener('click', () => {
        opener = tile;
        savedScrollY = window.scrollY;
        show(index);
        document.documentElement.classList.add('ml-gallery-modal-open');
        // The open dialog sits in the browser's top layer, above everything else,
        // so the custom cursor has to move inside it to stay visible.
        dialog.append(...document.querySelectorAll('.cursor, .cursor-glow'));
        dialog.showModal();
        window.scrollTo({ top: savedScrollY, behavior: 'instant' });
      });
    });
    dialog.querySelector('.ml-lightbox__close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      const rect = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('ml-gallery-modal-open');
      document.body.prepend(...dialog.querySelectorAll('.cursor, .cursor-glow'));
      window.scrollTo({ top: savedScrollY, behavior: 'instant' });
      tiles[current]?.focus({ preventScroll: true });
    });
    if (hasScroller) new ResizeObserver(update).observe(track);
    update();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

// ========================================
// CONTACT FORM VALIDATION
// Replaces the browser's floating "fill out this field" bubble, which can
// stay stuck on screen while scrolling, with messages under each field.
// ========================================

(() => {
  const form = document.querySelector('.contact-form');
  if (!form) return;

  const fields = [...form.querySelectorAll('input[required], textarea[required]')];

  const errorFor = (field) => {
    let error = document.getElementById(`${field.id}-error`);
    if (!error) {
      error = document.createElement('p');
      error.className = 'contact-error';
      error.id = `${field.id}-error`;
      error.hidden = true;
      field.insertAdjacentElement('afterend', error);
      field.setAttribute('aria-describedby', error.id);
    }
    return error;
  };

  const check = (field) => {
    const error = errorFor(field);
    let message = '';
    if (field.validity.valueMissing) message = 'Please fill out this field.';
    else if (field.validity.typeMismatch) message = 'Please enter a valid email address.';
    else if (!field.validity.valid) message = field.validationMessage;

    error.textContent = message;
    error.hidden = !message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !message;
  };

  fields.forEach((field) => {
    field.addEventListener('input', () => {
      if (field.hasAttribute('aria-invalid')) check(field);
    });
  });

  form.addEventListener('submit', (event) => {
    const invalid = fields.filter((field) => !check(field));
    if (invalid.length) {
      event.preventDefault();
      invalid[0].focus();
    }
  });
})();
