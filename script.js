/* ==========================================================================
   JULIA MANICURE — script.js
   Navbar inteligente, menu mobile, reveal on scroll, contadores animados,
   accordion do FAQ, lightbox da galeria e ano automático no rodapé.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------------------------------
     1) NAVBAR INTELIGENTE (fundo ao rolar + esconder/mostrar)
  --------------------------------------------------------------------- */
  const header = document.getElementById('siteHeader');
  let lastScrollY = window.scrollY;

  const handleHeaderScroll = () => {
    const currentScrollY = window.scrollY;

    header.classList.toggle('is-scrolled', currentScrollY > 40);

    // Esconde ao descer, mostra ao subir (apenas em desktop, evita "pulos" no mobile).
    // Importante: no mobile o header NÃO recebe transform nenhum, pois um transform no
    // cabeçalho vira "containing block" do menu (position:fixed) e quebra o menu mobile.
    if (window.innerWidth > 899) {
      if (currentScrollY > lastScrollY && currentScrollY > 200) {
        header.style.transform = 'translateY(-100%)';
      } else {
        header.style.transform = 'translateY(0)';
      }
    } else if (header.style.transform) {
      header.style.transform = '';
    }
    lastScrollY = currentScrollY;
  };

  header.style.transition = 'transform .4s ease, background .4s ease, border-color .4s ease';
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });

  /* ---------------------------------------------------------------------
     2) MENU MOBILE
  --------------------------------------------------------------------- */
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');

  const closeMenu = () => {
    navToggle.setAttribute('aria-expanded', 'false');
    mainNav.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  navToggle.addEventListener('click', () => {
    const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!isOpen));
    mainNav.classList.toggle('is-open');
    document.body.style.overflow = isOpen ? '' : 'hidden';
  });

  mainNav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 899) {
      closeMenu();
    } else if (header.style.transform) {
      header.style.transform = '';
    }
  });

  /* ---------------------------------------------------------------------
     3) REVEAL ON SCROLL (fade + slide sutil)
  --------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // pequeno atraso escalonado para elementos próximos
          setTimeout(() => entry.target.classList.add('is-visible'), i * 40);
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------------------------------------------------------------------
     4) CONTADORES ANIMADOS (estatísticas do Hero)
  --------------------------------------------------------------------- */
  const counters = document.querySelectorAll('[data-count]');

  const animateCounter = (el) => {
    const target = parseFloat(el.getAttribute('data-count'));
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1600;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window && counters.length) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });

    counters.forEach(el => counterObserver.observe(el));
  } else {
    counters.forEach(el => animateCounter(el));
  }

  /* ---------------------------------------------------------------------
     5) ACCORDION — FAQ
  --------------------------------------------------------------------- */
  const accordionItems = document.querySelectorAll('.accordion-item');

  accordionItems.forEach(item => {
    const trigger = item.querySelector('.accordion-trigger');
    const panel = item.querySelector('.accordion-panel');

    trigger.addEventListener('click', () => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';

      // fecha todos os outros (comportamento estilo "um por vez")
      accordionItems.forEach(other => {
        if (other !== item) {
          other.querySelector('.accordion-trigger').setAttribute('aria-expanded', 'false');
          other.querySelector('.accordion-panel').style.maxHeight = null;
        }
      });

      trigger.setAttribute('aria-expanded', String(!isOpen));
      panel.style.maxHeight = isOpen ? null : panel.scrollHeight + 'px';
    });
  });

  /* ---------------------------------------------------------------------
     6) LIGHTBOX — Galeria
  --------------------------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const galleryItems = document.querySelectorAll('.gallery-item');
  let lastFocusedEl = null;

  const openLightbox = (src, alt) => {
    lastFocusedEl = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    lightboxImg.src = '';
    document.body.style.overflow = '';
    if (lastFocusedEl) lastFocusedEl.focus();
  };

  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const full = item.getAttribute('data-full');
      const img = item.querySelector('img');
      openLightbox(full, img ? img.alt : '');
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
  });

  /* ---------------------------------------------------------------------
     7) DEPOIMENTOS — arraste com o mouse (desktop) para navegar
  --------------------------------------------------------------------- */
  const track = document.getElementById('testimonialsTrack');
  if (track) {
    let isDown = false;
    let startX;
    let scrollLeft;

    track.addEventListener('mousedown', (e) => {
      isDown = true;
      track.style.cursor = 'grabbing';
      startX = e.pageX - track.offsetLeft;
      scrollLeft = track.scrollLeft;
    });
    ['mouseleave', 'mouseup'].forEach(evt =>
      track.addEventListener(evt, () => { isDown = false; track.style.cursor = 'grab'; })
    );
    track.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      const walk = (x - startX) * 1.2;
      track.scrollLeft = scrollLeft - walk;
    });
    track.style.cursor = 'grab';
  }

  /* ---------------------------------------------------------------------
     8) LINKS INTERNOS — Política de Privacidade / Termos (placeholders)
  --------------------------------------------------------------------- */
  const placeholderLinks = ['linkPrivacidade', 'linkTermos'];
  placeholderLinks.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        alert('Página em preparação. Em breve disponível.');
      });
    }
  });

  /* ---------------------------------------------------------------------
     9) ANO AUTOMÁTICO NO RODAPÉ
  --------------------------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------------------
     10) SCROLL SUAVE COM OFFSET PARA O HEADER FIXO
  --------------------------------------------------------------------- */
  const headerHeight = () => header.offsetHeight;

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId.length <= 1) return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      e.preventDefault();
      const top = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight() + 1;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

});