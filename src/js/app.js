// vendeck.com — komponenty Alpine i drobne zachowania strony
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('alpine:init', () => {
  const Alpine = window.Alpine;

  // <fabostore> — blok kopiowany do products.vendeck.com (scripts/export-fabostore.mjs)
  // Rozwijane menu (desktop): klik, hover, klawiatura (↓ otwiera, ↑↓ Home End, Esc zamyka)
  Alpine.data('dropdown', () => ({
    open: false,
    timer: null,
    toggle() { this.open = !this.open; },
    close(focusBtn = false) {
      if (!this.open) return;
      this.open = false;
      if (focusBtn) this.$refs.btn.focus();
    },
    openFocus() {
      this.open = true;
      // panel musi być już widoczny, żeby dało się na nim ustawić fokus
      setTimeout(() => this.$focus.within(this.$refs.panel).first(), 40);
    },
    enter() {
      if (!window.matchMedia('(hover: hover)').matches) return;
      clearTimeout(this.timer);
      this.open = true;
    },
    leave() {
      if (!window.matchMedia('(hover: hover)').matches) return;
      this.timer = setTimeout(() => (this.open = false), 180);
    },
  }));

  // </fabostore>

  // Przyklejony nagłówek po przewinięciu hero
  Alpine.data('sticky', () => ({
    show: false,
    init() {
      const update = () => {
        this.show = window.scrollY > Math.min(560, window.innerHeight * 0.7);
        this.$el.inert = !this.show;
      };
      update();
      window.addEventListener('scroll', update, { passive: true });
    },
  }));

  // Karuzela "stos zdjęć" — strzałki, klawiatura, autoodtwarzanie (pauza na hover/focus)
  Alpine.data('stack', (n) => ({
    i: 0,
    n,
    pause: false,
    init() {
      if (reduced()) return;
      setInterval(() => { if (!this.pause && !document.hidden) this.next(); }, 4500);
    },
    next() { this.i = (this.i + 1) % this.n; },
    prev() { this.i = (this.i - 1 + this.n) % this.n; },
  }));

  // Przewijany rząd kart — przyciski i strzałki
  Alpine.data('rail', () => ({
    by(dir) {
      const el = this.$refs.track;
      el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduced() ? 'auto' : 'smooth' });
    },
  }));

  // Lightbox: zbiera elementy [data-lb="grupa"] w chwili otwarcia (działa też z doładowanymi przez htmx)
  Alpine.data('lightbox', () => ({
    open: false,
    items: [],
    i: 0,
    tx: 0,
    loaded: false,
    get current() { return this.items[this.i] ?? {}; },
    show(el) {
      const group = el.dataset.lb;
      const nodes = [...document.querySelectorAll(`[data-lb="${group}"]`)].filter((n) => n.offsetParent !== null);
      this.items = nodes.map((n) => ({ src: n.getAttribute('href'), srcset: n.dataset.srcset, caption: n.dataset.caption, w: n.dataset.w, h: n.dataset.h }));
      this.go(Math.max(0, nodes.indexOf(el)));
      this.open = true;
    },
    go(i) {
      if (i === this.i && this.loaded) return;
      this.loaded = false;
      this.i = i;
    },
    next() { this.go((this.i + 1) % this.items.length); },
    prev() { this.go((this.i - 1 + this.items.length) % this.items.length); },
    close() { this.open = false; },
    swipe(x) {
      const dx = x - this.tx;
      if (Math.abs(dx) > 50) dx < 0 ? this.next() : this.prev();
    },
  }));
});

// Otwieranie lightboxa — delegacja zdarzeń (bez JS link prowadzi do pełnego zdjęcia)
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-lb]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  window.dispatchEvent(new CustomEvent('lb-open', { detail: a }));
});

// Pojawianie się sekcji przy przewijaniu
const io = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
  : null;
const observe = (root = document) => root.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => (io ? io.observe(el) : el.classList.add('is-in')));
document.addEventListener('DOMContentLoaded', () => observe());
document.addEventListener('htmx:afterSettle', (e) => observe(e.target));

// PWA — service worker (poza localhost, żeby nie przeszkadzał przy pracy)
if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
}
