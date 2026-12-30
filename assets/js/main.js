// main.js — Бургер-меню, Swiper v11 (loop: true), scroll-snap точки, FAQ, відео-модалка, форма

const initMobileMenu = () => {
  const toggleBtn = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (!toggleBtn || !navMenu) return;

  const setOpen = (open) => {
    navMenu.classList.toggle('is-open', open);
    toggleBtn.setAttribute('aria-expanded', String(open));
    toggleBtn.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    document.body.classList.toggle('no-scroll', open);
  };

  toggleBtn.addEventListener('click', () => setOpen(!navMenu.classList.contains('is-open')));
  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('is-open')) setOpen(false);
  });
  window.matchMedia('(min-width: 768px)').addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
  });
};

const initSwipers = () => {
  if (typeof window.Swiper !== 'function') return;

  try {
    new window.Swiper('#edu-swiper', {
      loop: true,
      speed: 350,
      spaceBetween: 20,
      slidesPerView: 1,
      navigation: {
        prevEl: '.edu-prev',
        nextEl: '.edu-next',
      },
      pagination: {
        el: '.edu-pagination',
        clickable: true,
      },
      breakpoints: {
        768: { slidesPerView: 2, spaceBetween: 24 },
        1024: { slidesPerView: 3, spaceBetween: 24 },
      },
    });

    new window.Swiper('#faq-swiper', {
      loop: true,
      speed: 350,
      spaceBetween: 16,
      slidesPerView: 1.45,
      navigation: {
        prevEl: '.faq-prev',
        nextEl: '.faq-next',
      },
      pagination: {
        el: '.faq-pagination',
        clickable: true,
      },
      breakpoints: {
        768: { slidesPerView: 2, spaceBetween: 24 },
        1024: { slidesPerView: 3, spaceBetween: 24 },
        1280: { slidesPerView: 4, spaceBetween: 24 },
      },
    });
  } catch (error) {
    console.error('Swiper init failed:', error);
  }
};

const initSnapDots = () => {
  document.querySelectorAll('[data-snap-dots]').forEach((dotsContainer) => {
    const trackId = dotsContainer.getAttribute('data-snap-dots');
    const track = trackId ? document.getElementById(trackId) : null;
    if (!track) return;

    const cards = Array.from(track.children);
    if (!cards.length) return;

    dotsContainer.innerHTML = '';
    const dots = cards.map((card, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `Картка ${index + 1}`);
      if (index === 0) btn.classList.add('is-active');
      btn.addEventListener('click', () => {
        card.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      });
      dotsContainer.appendChild(btn);
      return btn;
    });

    const syncActiveDot = () => {
      const trackLeft = track.getBoundingClientRect().left;
      let activeIdx = 0;
      let minDist = Infinity;
      cards.forEach((card, idx) => {
        const dist = Math.abs(card.getBoundingClientRect().left - trackLeft);
        if (dist < minDist) {
          minDist = dist;
          activeIdx = idx;
        }
      });
      dots.forEach((dot, idx) => dot.classList.toggle('is-active', idx === activeIdx));
    };

    track.addEventListener('scroll', syncActiveDot, { passive: true });
  });
};

const initFaqDefaultState = () => {
  const firstFaq = document.getElementById('faq-first');
  if (!firstFaq) return;
  // На >= 768px 1-й пункт відкритий за замовчуванням, на мобілці (< 768px) — усі згорнуті
  firstFaq.open = window.matchMedia('(min-width: 768px)').matches;
};

const initVideoModal = () => {
  const modal = document.getElementById('video-modal');
  const titleEl = document.getElementById('video-modal-title');
  const iframe = document.getElementById('video-modal-iframe');
  const closeBtn = document.getElementById('video-modal-close');
  if (!modal || !titleEl || !iframe || !closeBtn) return;

  const closeModal = () => {
    modal.hidden = true;
    iframe.src = '';
    document.body.classList.remove('no-scroll');
  };

  document.querySelectorAll('[data-video-url]').forEach((btn) => {
    btn.addEventListener('click', () => {
      titleEl.textContent = btn.getAttribute('data-video-title') || '';
      iframe.src = btn.getAttribute('data-video-url') || '';
      modal.hidden = false;
      document.body.classList.add('no-scroll');
      closeBtn.focus();
    });
  });

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });
};

const initBookingForm = () => {
  const form = document.getElementById('booking-form');
  const feedback = document.getElementById('booking-feedback');
  if (!form || !feedback) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const inputs = Array.from(form.querySelectorAll('input[required]'));
    let isValid = true;

    inputs.forEach((input) => {
      const ok = input.checkValidity() && input.value.trim().length > 0;
      input.classList.toggle('is-invalid', !ok);
      if (!ok) isValid = false;
    });

    if (!isValid) {
      feedback.textContent = 'Будь ласка, заповніть усі поля коректно.';
      feedback.classList.add('is-error');
      feedback.hidden = false;
      return;
    }

    try {
      // Точка інтеграції для Cloudflare Pages Functions (/api/booking -> SendPulse + оплата)
      feedback.textContent = 'Дякуємо! На вказану пошту надіслано деталі оплати та посилання на вибір часу.';
      feedback.classList.remove('is-error');
      feedback.hidden = false;
      form.reset();
    } catch (error) {
      console.error('Booking submit error:', error);
      feedback.textContent = 'Сталася помилка. Спробуйте ще раз або напишіть на пошту.';
      feedback.classList.add('is-error');
      feedback.hidden = false;
    }
  });
};

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initSwipers();
  initSnapDots();
  initFaqDefaultState();
  initVideoModal();
  initBookingForm();
});
