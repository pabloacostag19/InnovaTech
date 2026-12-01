/**
 * InnovaTech - Controlador del Menú de Navegación
 * Funcionalidades:
 * 1. Menú fijo inteligente que se oculta al bajar y reaparece al subir.
 * 2. Protección en la zona superior (hero) para que nunca se oculte allí.
 * 3. Optimización con requestAnimationFrame y tolerancia anti-parpadeo.
 * 4. Menú hamburguesa responsivo y accesible para celulares.
 * 5. Bloqueo de ocultación cuando el menú móvil está abierto.
 */

document.addEventListener('DOMContentLoaded', () => {
  const nav = document.getElementById('mainNav');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navBackdrop = document.getElementById('navBackdrop');
  const hero = document.getElementById('hero');

  if (!nav) return;

  const isMobile = () => window.innerWidth <= 800;

  // ========================================================
  // 1. COMPORTAMIENTO INTELIGENTE AL HACER SCROLL (HEADROOM)
  // ========================================================
  let lastScrollY = window.scrollY;
  let ticking = false;
  const DELTA_MIN = 8; // Ignora movimientos menores a 8px para evitar parpadeos

  const updateNavbar = () => {
    const currentScrollY = Math.max(window.scrollY, 0);
    const isMobileMenuOpen = navMenu && navMenu.classList.contains('is-open');

    // Umbral del hero: no empieza a ocultarse hasta salir del hero (mínimo 100px)
    const heroHeight = hero ? hero.offsetHeight : 600;
    const topThreshold = Math.max(heroHeight - 100, 100);

    // Si el menú móvil está abierto, nunca debe ocultarse
    if (isMobileMenuOpen) {
      nav.classList.remove('it-nav--hidden');
      lastScrollY = currentScrollY;
      ticking = false;
      return;
    }

    // Estilo translúcido con mayor contraste fuera del mero inicio
    if (currentScrollY > 20) {
      nav.classList.add('it-nav--scrolled');
    } else {
      nav.classList.remove('it-nav--scrolled');
    }

    // En la zona superior (hero), el menú siempre permanece visible
    if (currentScrollY <= topThreshold) {
      nav.classList.remove('it-nav--hidden');
      lastScrollY = currentScrollY;
      ticking = false;
      return;
    }

    // Diferencia respecto a la posición anterior de scroll
    const diff = currentScrollY - lastScrollY;

    // Ignorar deltas muy pequeños para prevenir parpadeos
    if (Math.abs(diff) < DELTA_MIN) {
      ticking = false;
      return;
    }

    // Scroll hacia abajo: ocultar menú
    if (diff > 0) {
      nav.classList.add('it-nav--hidden');
    }
    // Scroll hacia arriba: reaparecer menú
    else {
      nav.classList.remove('it-nav--hidden');
    }

    lastScrollY = currentScrollY;
    ticking = false;
  };

  // Listener optimizado con requestAnimationFrame y passive: true
  const onScroll = () => {
    if (!ticking) {
      window.requestAnimationFrame(updateNavbar);
      ticking = true;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  updateNavbar(); // Ejecución inicial

  // ========================================================
  // 2. MENÚ HAMBURGUESA EN DISPOSITIVOS MÓVILES
  // ========================================================
  function openMobileDrawer() {
    if (!navToggle || !navMenu || !navBackdrop) return;
    nav.classList.remove('it-nav--hidden'); // Asegura visibilidad de la barra
    navToggle.classList.add('is-active');
    navToggle.setAttribute('aria-expanded', 'true');
    navMenu.classList.add('is-open');
    navBackdrop.classList.add('is-active');
    document.body.style.overflow = 'hidden'; // Evita scroll de fondo
  }

  function closeMobileDrawer() {
    if (!navToggle || !navMenu || !navBackdrop) return;
    navToggle.classList.remove('is-active');
    navToggle.setAttribute('aria-expanded', 'false');
    navMenu.classList.remove('is-open');
    navBackdrop.classList.remove('is-active');
    document.body.style.overflow = '';
  }

  if (navToggle && navMenu && navBackdrop) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.contains('is-open');
      isOpen ? closeMobileDrawer() : openMobileDrawer();
    });

    navBackdrop.addEventListener('click', closeMobileDrawer);
  }

  // Cerrar menú móvil al pulsar cualquier enlace
  const links = navMenu ? navMenu.querySelectorAll('a') : [];
  links.forEach(link => {
    link.addEventListener('click', () => {
      if (isMobile()) closeMobileDrawer();
    });
  });

  // Cerrar con tecla Escape para accesibilidad
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu && navMenu.classList.contains('is-open')) {
      closeMobileDrawer();
      if (navToggle) navToggle.focus();
    }
  });

  // Limpieza al redimensionar ventana
  window.addEventListener('resize', () => {
    if (!isMobile()) {
      closeMobileDrawer();
    }
  });
});
