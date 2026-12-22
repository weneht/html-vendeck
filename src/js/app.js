// vendeck.com — komponenty Alpine i drobne zachowania strony
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('alpine:init', () => {
  const Alpine = window.Alpine;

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

  // Przewijany rząd kart — przyciski i strzałki
  Alpine.data('rail', () => ({
    by(dir) {
      const el = this.$refs.track;
      el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: reduced() ? 'auto' : 'smooth' });
    },
  }));

  /* ---------- Katalog pokładów (indeks z buildu) i formularz (publiczne API fabostore: leady, fabostore/docs/API_PUBLIC.md) ---------- */

  // Forma liczebnika: [1, 2–4, 5+] — PL: 22–24 jak 2–4 (bez 12–14), CS: tylko 2–4; EN/DE: druga = trzecia
  const plural = (forms, n) => {
    const d = n % 10, t = n % 100;
    const few = document.documentElement.lang === 'cs' ? n >= 2 && n <= 4 : d >= 2 && d <= 4 && (t < 12 || t > 14);
    const i = n === 1 ? 0 : few ? 1 : 2;
    return forms[i].replace('%n', n);
  };

  // Wyszukiwarka modeli łodzi: działa na indeksie wygenerowanym przy buildzie (/_frag/catalog/<lang>.json) — bez zapytań
  // do API. Indeks zawiera tylko zbudowane strony modeli, więc każdy wynik prowadzi do istniejącej strony.
  // Normalizacja jak `searchNorm` w scripts/lib/catalog.mjs (małe litery, bez diakrytyków, ł → l).
  const searchNorm = (s) => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').replace(/ł/gi, 'l').toLowerCase();

  // Odległość Levenshteina z odcięciem (literówki: baylinr → bayliner)
  const within = (a, b, max) => {
    if (Math.abs(a.length - b.length) > max) return false;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length] <= max;
  };

  // 0 = wszystkie słowa frazy występują w tekście wpisu, 1 = z literówką, null = brak dopasowania
  const matchScore = (entryText, tokens) => {
    let score = 0;
    const words = entryText.split(/\s+/);
    for (const t of tokens) {
      if (entryText.includes(t)) continue;
      const max = t.length >= 8 ? 2 : t.length >= 4 ? 1 : 0;
      if (!max || !words.some((w) => within(t, w, max))) return null;
      score = 1;
    }
    return score;
  };

  Alpine.data('boatSearch', (c) => ({
    q: '',
    results: [],
    message: '',
    open: false,
    index: null,
    async loadIndex() {
      if (this.index) return;
      const res = await fetch(c.index);
      if (!res.ok) throw new Error(res.status);
      this.index = await res.json();
    },
    async run(submit = false) {
      const q = searchNorm(this.q).trim();
      if (!q) { this.results = []; this.message = ''; this.open = false; return; }
      if (q.length < 2) { this.results = []; this.message = c.t.tooShort.replace('%n', 2); this.open = true; return; }
      try {
        await this.loadIndex();
        const tokens = q.split(/\s+/);
        this.results = this.index
          .map((e) => ({ e, score: matchScore(e.q, tokens) }))
          .filter((m) => m.score !== null)
          .sort((a, b) => a.score - b.score || (a.e.brand + a.e.name).localeCompare(b.e.brand + b.e.name))
          .slice(0, 30)
          .map(({ e }) => ({
            id: e.id, href: e.url, thumbnail: e.thumb, brand: { name: e.brand }, name: e.name,
            meta: [e.years, plural(c.t.decks, e.decks)].filter(Boolean).join(' · '),
          }));
        this.message = this.results.length ? '' : c.t.notFound.replace('%q', this.q.trim());
        if (submit && this.results.length === 1) { window.location.href = this.results[0].href; return; }
      } catch {
        this.results = [];
        this.message = c.t.error;
      }
      this.open = true;
    },
  }));

  // Formularz skanowania / wyceny: token i konfiguracja z API, wysyłka fetch (multipart), błędy pól z API.
  // Rodzaj liczony jak w API: adres lub pinezka (przy otwartej karcie skanowania) → skanowanie, inaczej wycena.
  Alpine.data('leadForm', (c) => ({
    t: c.t,
    icons: c.icons,
    ready: false,
    sending: false,
    done: false,
    result: {},
    errors: {},
    message: '',
    configError: '',
    token: '',
    materials: [],
    mapConfig: null,
    maxPhotos: 10,
    boatModel: '',
    deck: '',
    material: '',
    consent: false,
    scanOpen: c.mode === 'scan',
    hasPin: false,
    hasAddress: false,
    boatLabel: '',
    get deckLabel() {
      const d = c.decks[this.deck];
      return d && String(d.model) === String(this.boatModel) ? d.label : '';
    },
    get materialLabel() { return this.materials.find((m) => m.slug === this.material)?.name ?? c.t.advise; },
    get kind() { return this.scanOpen && (this.hasAddress || this.hasPin) ? 'scan' : 'quote'; },
    get kindLabel() { return this.kind === 'scan' ? c.t.kindScan : c.t.kindQuote; },
    get submitLabel() { return this.kind === 'scan' ? c.t.submitScan : c.t.submitQuote; },
    get form() { return this.$root.querySelector('form'); },

    async init() {
      // /wycena/?temat=arkusze → zapytanie o arkusze ma własny formularz na podstronie Arkusze
      if (c.sheetsUrl && new URLSearchParams(location.search).get('temat') === 'arkusze') { location.replace(`${c.sheetsUrl}#zapytanie`); return; }
      const params = new URLSearchParams(location.search);
      const deck = c.decks[params.get('deck')];
      const select = this.form.elements.namedItem('boat_model');
      const hasOption = (v) => select && [...select.options].some((o) => o.value === String(v));
      if (deck && hasOption(deck.model)) { this.deck = params.get('deck'); this.boatModel = String(deck.model); }
      else if (hasOption(params.get('model'))) this.boatModel = params.get('model');
      else if (params.get('brand') || params.get('name')) {
        this.form.elements.namedItem('boat_brand_name').value = params.get('brand') ?? '';
        this.form.elements.namedItem('boat_model_name').value = params.get('name') ?? '';
      }
      // Konfiguracja wybrana na stronie pokładu → uwagi (widoczne i do zmiany); przyjmujemy tylko znane formaty
      const config = [['Color', /^[\p{L} ]+ \(\d+\) \/ [\p{L} ]+ \(\d+\)$/u], ['Pattern', /^P\d{1,2}$/], ['Style', /^S\d$/]]
        .map(([k, re]) => [c.t[`config${k}`], params.get(k.toLowerCase()) ?? '', re])
        .filter(([, v, re]) => v.length < 80 && re.test(v)).map(([label, v]) => `${label}: ${v}`);
      const notes = this.form.elements.namedItem('notes');
      if (config.length && notes && !notes.value) notes.value = config.join('\n');
      this.$watch('boatModel', () => { if (!this.deckLabel) this.deck = ''; this.$nextTick(() => this.refresh()); });
      await this.loadConfig();
      if (this.materials.some((m) => m.slug === params.get('material'))) this.material = params.get('material');
      this.$nextTick(() => this.refresh());
    },

    async loadConfig() {
      try {
        const res = await fetch(`${c.api}/leads/config/?lang=${c.lang}`);
        if (!res.ok) throw new Error(res.status);
        const cfg = await res.json();
        this.token = cfg.form_token;
        this.materials = cfg.materials;
        this.maxPhotos = cfg.max_photos;
        this.mapConfig = cfg.map;
        if (cfg.default_country && !this.form.elements.namedItem('country')?.value) {
          const country = this.form.elements.namedItem('country');
          if (country) country.value = cfg.default_country;
        }
        this.configError = '';
        this.ready = true;
      } catch {
        this.configError = navigator.onLine ? c.t.configFailed : c.t.offline;
      }
    },

    refresh() {
      const el = this.form.elements;
      const value = (name) => (el.namedItem(name)?.value ?? '').trim();
      const select = el.namedItem('boat_model');
      this.boatLabel = select && select.value
        ? select.selectedOptions[0].text.trim()
        : [value('boat_brand_name'), value('boat_model_name')].filter(Boolean).join(' ');
      this.hasAddress = ['street', 'postal_code', 'city'].some((name) => value(name) !== '');
    },

    toggleScan() { this.scanOpen = !this.scanOpen; },

    async submit() {
      if (this.sending) return;
      this.errors = {};
      this.message = '';
      if (!navigator.onLine) { this.message = c.t.offline; return; }
      if (!this.ready) await this.loadConfig();
      if (!this.ready) return;
      this.sending = true;
      const body = new FormData(this.form);
      body.set('form_token', this.token);
      let res;
      try {
        res = await fetch(`${c.api}/leads/?lang=${c.lang}`, { method: 'POST', body });
      } catch {
        this.message = navigator.onLine ? c.t.failed : c.t.offline;
        this.sending = false;
        return;
      }
      let data = {};
      try { data = await res.json(); } catch { /* odpowiedź bez JSON */ }
      this.sending = false;
      if (res.status === 201) {
        this.result = data;
        this.done = true;
        this.$nextTick(() => { this.$refs.thanks.scrollIntoView({ block: 'center' }); this.$refs.thanks.focus({ preventScroll: true }); });
      } else if (res.status === 400 && data.form_token) {
        // Token wygasł — nowy z API; dane zostają w formularzu
        await this.loadConfig();
        this.message = data.form_token[0];
      } else if (res.status === 400) {
        this.errors = data;
        this.message = c.t.errors;
        this.$nextTick(() => this.form.querySelector('[aria-invalid="true"]')?.focus());
      } else {
        this.message = data.detail ?? c.t.failed;
      }
    },
  }));

  // Formularz zamówienia produktu: token i lista produktów z API (leads/config/), wysyłka fetch z polem `product`.
  // Produkt z adresu (?product=slug); model łodzi pokazywany tylko dla produktów z asks_boat (folia na szablony).
  Alpine.data('orderForm', (c) => ({
    t: c.t,
    ready: false,
    sending: false,
    done: false,
    result: {},
    errors: {},
    message: '',
    configError: '',
    token: '',
    products: [],
    product: '',
    quantity: 1,
    variant: '',
    size: '',
    consent: false,
    maxPhotos: 10,
    get current() { return this.products.find((p) => p.slug === this.product); },
    get productLabel() { return this.current?.name ?? ''; },
    // Zdjęcie jest w jednym z dwóch miejsc (nad podsumowaniem albo w pierwszym kroku), więc pobiera się raz
    wide: matchMedia('(min-width: 1024px)').matches,
    get image() { return (this.current && c.images[this.product]) || null; },
    // Wybrany kolor (z miniaturą) — do podglądu na przycisku listy wariantów
    get selectedOption() {
      return (this.current?.variant?.groups ?? []).flatMap((g) => g.options).find((o) => o.value === this.variant);
    },
    // Produkt ze strony (products.yaml): wariant z listy i/lub wymiar składają się na `product_variant`
    get variantSummary() {
      if (!this.current?.sitePl && !this.current?.variant && !this.current?.field) return '';
      const size = this.size.trim();
      return [this.variant, size && (/mm$/i.test(size) ? size : `${size} mm`)].filter(Boolean).join(' · ');
    },
    // To samo co variantSummary, ale z nazwą koloru w języku strony (do podglądu); do zamówienia idzie nazwa PL
    get variantDisplay() {
      const size = this.size.trim();
      return [this.selectedOption?.text ?? this.variant, size && (/mm$/i.test(size) ? size : `${size} mm`)].filter(Boolean).join(' · ');
    },
    get asksBoat() { return Boolean(this.current?.asks_boat); },
    get form() { return this.$root.querySelector('form'); },

    async init() {
      const q = new URLSearchParams(location.search);
      matchMedia('(min-width: 1024px)').addEventListener('change', (e) => { this.wide = e.matches; });
      const fromUrl = () => { if (!this.product && this.products.some((p) => p.slug === q.get('product'))) this.product = q.get('product'); };
      this.$watch('product', () => { this.variant = ''; this.size = ''; });
      // Produkty ze strony są znane od razu, pozostałe dopiero po odpowiedzi API
      const loading = this.loadConfig();
      fromUrl();
      await loading;
      fromUrl();
    },

    async loadConfig() {
      // Produkty ze strony (products.yaml, tylko w tym języku) widać od razu, także gdy API nie odpowiada
      const site = (c.siteProducts ?? []).map((p) => ({ ...p, sitePl: true }));
      this.products = site;
      try {
        const res = await fetch(`${c.api}/leads/config/?lang=${c.lang}`);
        if (!res.ok) throw new Error(res.status);
        const cfg = await res.json();
        this.token = cfg.form_token;
        this.maxPhotos = cfg.max_photos ?? this.maxPhotos;
        // Produkty historyczne z API + produkty ze strony
        this.products = [...(cfg.products ?? []), ...site];
        if (cfg.default_country) {
          const country = this.form.elements.namedItem('country');
          if (country && !country.value) country.value = cfg.default_country;
        }
        this.configError = '';
        this.ready = true;
      } catch {
        this.configError = navigator.onLine ? c.t.configFailed : c.t.offline;
      }
    },

    async submit() {
      if (this.sending) return;
      this.errors = {};
      this.message = '';
      if (!navigator.onLine) { this.message = c.t.offline; return; }
      if (!this.ready) await this.loadConfig();
      if (!this.ready) return;
      const cur = this.current;
      if (cur?.sitePl) {
        const missing = {};
        if (cur.variant && !this.variant) missing.product_variant = [c.t.variantRequired];
        if (cur.field && !this.size.trim()) missing.product_variant = [c.t.sizeRequired];
        if (Object.keys(missing).length) { this.errors = missing; this.message = c.t.errors; return; }
      }
      this.sending = true;
      const body = new FormData(this.form);
      body.set('form_token', this.token);
      if (!cur?.sitePl) body.delete('photos');
      if (cur?.sitePl) {
        body.set('product_name', cur.namePl);
        if (this.variantSummary) body.set('product_variant', this.variantSummary);
      }
      let res;
      try {
        res = await fetch(`${c.api}/leads/?lang=${c.lang}`, { method: 'POST', body });
      } catch {
        this.message = navigator.onLine ? c.t.failed : c.t.offline;
        this.sending = false;
        return;
      }
      let data = {};
      try { data = await res.json(); } catch { /* odpowiedź bez JSON */ }
      this.sending = false;
      if (res.status === 201) {
        this.result = data;
        this.done = true;
        this.$nextTick(() => { this.$refs.thanks.scrollIntoView({ block: 'center' }); this.$refs.thanks.focus({ preventScroll: true }); });
      } else if (res.status === 400 && data.form_token) {
        // Token wygasł — nowy z API; dane zostają w formularzu
        await this.loadConfig();
        this.message = data.form_token[0];
      } else if (res.status === 400) {
        this.errors = data;
        this.message = c.t.errors;
        this.$nextTick(() => this.form.querySelector('[aria-invalid="true"]')?.focus());
      } else {
        this.message = data.detail ?? c.t.failed;
      }
    },
  }));

  // Łączy obiekty zachowując gettery (spread wykonałby je od razu, a `this.$root` jeszcze nie istnieje).
  const mix = (...parts) => Object.defineProperties({}, Object.assign({}, ...parts.map(Object.getOwnPropertyDescriptors)));

  // Formularze tematyczne (arkusze `sheets`, stocznia `shipyard`): wspólny token i wysyłka jak w orderForm.
  const topicBase = (c) => ({
    t: c.t,
    ready: false,
    sending: false,
    done: false,
    result: {},
    errors: {},
    message: '',
    configError: '',
    token: '',
    company: '',
    consent: false,
    get form() { return this.$root.querySelector('form'); },

    async initBase() {
      await this.loadConfig();
      this.form.elements.namedItem('company_name')?.addEventListener('input', (e) => { this.company = e.target.value; });
    },

    async loadConfig() {
      try {
        const res = await fetch(`${c.api}/leads/config/?lang=${c.lang}`);
        if (!res.ok) throw new Error(res.status);
        this.token = (await res.json()).form_token;
        this.configError = '';
        this.ready = true;
      } catch {
        this.configError = navigator.onLine ? c.t.configFailed : c.t.offline;
      }
    },

    async submit() {
      if (this.sending) return;
      this.errors = {};
      this.message = '';
      if (!navigator.onLine) { this.message = c.t.offline; return; }
      if (!this.ready) await this.loadConfig();
      if (!this.ready) return;
      this.sending = true;
      const body = new FormData(this.form);
      body.set('form_token', this.token);
      let res;
      try {
        res = await fetch(`${c.api}/leads/?lang=${c.lang}`, { method: 'POST', body });
      } catch {
        this.message = navigator.onLine ? c.t.failed : c.t.offline;
        this.sending = false;
        return;
      }
      let data = {};
      try { data = await res.json(); } catch { /* odpowiedź bez JSON */ }
      this.sending = false;
      if (res.status === 201) {
        this.result = data;
        this.done = true;
        this.$nextTick(() => { this.$refs.thanks.scrollIntoView({ block: 'center' }); this.$refs.thanks.focus({ preventScroll: true }); });
      } else if (res.status === 400 && data.form_token) {
        // Token wygasł — nowy z API; dane zostają w formularzu
        await this.loadConfig();
        this.message = data.form_token[0];
      } else if (res.status === 400) {
        this.errors = data;
        this.message = c.t.errors;
        this.$nextTick(() => this.form.querySelector('[aria-invalid="true"]')?.focus());
      } else {
        this.message = data.detail ?? c.t.failed;
      }
    },
  });

  // Zapytanie o arkusze pianki (temat `sheets`)
  Alpine.data('sheetsForm', (c) => mix(topicBase(c), {
    color: '',
    quantity: 1,
    get colorLabel() {
      if (this.color === 'advise') return c.t.adviseColor;
      return c.colors.find((x) => x.value === this.color)?.name ?? '';
    },
    async init() {
      await this.initBase();
      const q = new URLSearchParams(location.search).get('kolor');
      if (q && c.colors.some((x) => x.value === q)) this.color = q;
    },
  }));

  // Zapytanie stoczni (temat `shipyard`): firma, kraj, modele łodzi i ilości w roku; bez plików (etap 1)
  Alpine.data('shipyardForm', (c) => mix(topicBase(c), {
    country: '',
    async init() {
      await this.initBase();
      this.form.elements.namedItem('country').addEventListener('input', (e) => { this.country = e.target.value; });
    },
  }));

  // Formularz kontaktowy (temat `contact`): imię i nazwisko, e-mail lub telefon, wiadomość; bez firmy i adresu
  Alpine.data('contactForm', (c) => mix(topicBase(c), {
    async init() { await this.initBase(); },
  }));

  // Zdjęcia: przeciągnij i upuść (komputer), aparat lub galeria (telefon), podgląd, usuwanie.
  // Lista plików trafia do <input name="photos"> przez DataTransfer — FormData wysyła ją razem z formularzem.
  Alpine.data('photoDrop', () => {
    const isImage = (f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name);
    const canPreview = (f) => /^image\/(jpe?g|png|webp|gif|avif)$/.test(f.type);
    const fileKey = (f) => `${f.name}:${f.size}:${f.lastModified}`;
    let files = [];
    return {
      items: [],
      dragging: false,
      error: '',
      get countText() { return this.t.photoCount.replace('%(count)s', this.items.length).replace('%(max)s', this.maxPhotos); },
      get limitText() { return this.t.photosLimit.replace('%(count)s', this.maxPhotos); },
      add(list) {
        this.error = '';
        const incoming = Array.from(list || []);
        if (incoming.some((f) => !isImage(f))) this.error = this.t.notImage;
        for (const f of incoming.filter(isImage)) {
          if (files.some((x) => fileKey(x) === fileKey(f))) continue;
          if (files.length >= this.maxPhotos) { this.error = this.t.tooMany.replace('%(count)s', this.maxPhotos); break; }
          files.push(f);
          this.items.push({ key: fileKey(f), name: f.name, url: canPreview(f) ? URL.createObjectURL(f) : null });
        }
        this.sync();
      },
      remove(i) {
        const [item] = this.items.splice(i, 1);
        if (item?.url) URL.revokeObjectURL(item.url);
        files.splice(i, 1);
        this.error = '';
        this.sync();
      },
      onDrop(e) { this.dragging = false; this.add(e.dataTransfer.files); },
      onLeave(e) { if (!e.currentTarget.contains(e.relatedTarget)) this.dragging = false; },
      sync() {
        const dt = new DataTransfer();
        files.forEach((f) => dt.items.add(f));
        this.$refs.input.files = dt.files;
      },
    };
  });

  // Miejsce łodzi: mapa OpenStreetMap (Leaflet), pinezka, lokalizacja z telefonu (tylko po kliknięciu).
  // Mapa powstaje po pobraniu konfiguracji i otwarciu karty skanowania. Obiekty Leaflet poza danymi Alpine.
  Alpine.data('locationPicker', () => {
    let map = null, marker = null, circle = null;
    const round6 = (v) => Math.round(v * 1e6) / 1e6;
    return {
      lat: null,
      lng: null,
      source: 'none',
      accuracy: null,
      locating: false,
      error: '',
      get hasPin() { return this.lat !== null && this.lng !== null; },
      get statusText() {
        if (!this.hasPin) return this.t.mapHint;
        return this.source === 'gps' && this.accuracy ? this.t.mapGps.replace('%(m)s', Math.round(this.accuracy)) : this.t.mapPin;
      },
      init() {
        const start = () => {
          if (map) { if (this.scanOpen) setTimeout(() => map.invalidateSize(), 60); return; }
          if (this.mapConfig && this.scanOpen && window.L) this.$nextTick(() => this.create());
        };
        this.$watch('mapConfig', start);
        this.$watch('scanOpen', start);
        start();
      },
      create() {
        const L = window.L;
        const cfg = this.mapConfig;
        const icon = L.icon({ iconUrl: this.icons.icon, iconRetinaUrl: this.icons.icon2x, shadowUrl: this.icons.shadow, iconSize: [25, 41], iconAnchor: [12, 41], shadowSize: [41, 41] });
        map = L.map(this.$refs.map, { scrollWheelZoom: false }).setView(cfg.center, cfg.zoom);
        L.tileLayer(cfg.tile_url, { maxZoom: 19, attribution: cfg.attribution, referrerPolicy: 'strict-origin-when-cross-origin' }).addTo(map);
        marker = L.marker(cfg.center, { icon, draggable: true, autoPan: true });
        marker.on('dragend', () => { const p = marker.getLatLng(); this.setPin(p.lat, p.lng, 'pin'); });
        map.on('click', (e) => this.setPin(e.latlng.lat, e.latlng.lng, 'pin'));
        setTimeout(() => map.invalidateSize(), 200);
      },
      setPin(lat, lng, source, accuracy = null) {
        this.lat = round6(lat);
        this.lng = round6(lng);
        this.source = source;
        this.accuracy = source === 'gps' ? accuracy : null;
        this.error = '';
        marker.setLatLng([this.lat, this.lng]);
        if (!map.hasLayer(marker)) marker.addTo(map);
        if (circle) { circle.remove(); circle = null; }
        if (this.accuracy) {
          // Kolor z tokenu marki (bez wpisanego HEX)
          const brand = getComputedStyle(document.documentElement).getPropertyValue('--color-brand').trim();
          circle = window.L.circle([this.lat, this.lng], { radius: this.accuracy, color: brand, weight: 1, fillOpacity: 0.15 }).addTo(map);
        }
        map.setView([this.lat, this.lng], Math.max(map.getZoom(), 16));
        this.$dispatch('pin-change', { hasPin: true });
      },
      clearPin() {
        this.lat = this.lng = this.accuracy = null;
        this.source = 'none';
        marker?.remove();
        if (circle) { circle.remove(); circle = null; }
        this.$dispatch('pin-change', { hasPin: false });
      },
      locate() {
        if (!('geolocation' in navigator)) { this.error = this.t.mapUnsupported; return; }
        this.locating = true;
        this.error = '';
        navigator.geolocation.getCurrentPosition(
          (p) => { this.locating = false; if (map) this.setPin(p.coords.latitude, p.coords.longitude, 'gps', p.coords.accuracy); },
          (f) => { this.locating = false; this.error = f.code === f.PERMISSION_DENIED ? this.t.mapDenied : this.t.mapFailed; },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
        );
      },
    };
  });

  // Mapa kolorów z fabo → wizualizacja w wybranych kolorach. Kanały mapy: R = wierzch, G = dno fugi, B = światło
  // (opis: fabostore/docs/API_FABO.md §2.7). `pixels` to dane mapy, zostają bez zmian.
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  async function tint(pixels, [topHex, grooveHex]) {
    const top = rgb(topHex);
    const groove = rgb(grooveHex);
    const { data: src, width, height } = pixels;
    const out = new ImageData(width, height);
    for (let i = 0; i < src.length; i += 4) {
      const alpha = src[i + 3];
      if (!alpha) continue;
      const light = src[i + 2];
      const a = Math.max(0, src[i] - light) / 255;
      const b = Math.max(0, src[i + 1] - light) / 255;
      for (let k = 0; k < 3; k++) out.data[i + k] = a * top[k] + b * groove[k] + light;
      out.data[i + 3] = alpha;
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d').putImageData(out, 0, 0);
    // Obraz zamiast canvasa na stronie: przeglądarka zmniejsza go bez rwania cienkich fug
    const blob = await new Promise((resolve) => canvas.toBlob(resolve));
    const img = new Image();
    img.src = URL.createObjectURL(blob);
    await img.decode();
    return { src: img.src, w: width, h: height };
  }
  async function loadPixels(src) {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const g = canvas.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0);
    return g.getImageData(0, 0, canvas.width, canvas.height);
  }

  // Strona pokładu: wybór koloru, wzoru i stylu. Podgląd (`view`): gotowa grafika wariantu („render”),
  // inaczej mapa kolorów wzoru („map”). Zawsze widać pokład: wzór bez mapy pokazujemy na wzorze, który ją ma,
  // a gdy mapa się nie wczyta — gotową grafikę. `seen` = co naprawdę jest na podglądzie
  Alpine.data('deckProduct', (c) => {
    const maps = {}; // wzór → Promise z pikselami; poza stanem Alpine (proxy spowalnia tablice)
    return {
    color: c.variants[0]?.color ?? '',
    pattern: c.variants[0]?.pattern ?? '',
    style: c.variants[0]?.style ?? '',
    photo: null,
    view: 'render',
    shown: 0,
    job: 0,
    tinted: { src: '', w: 0, h: 0 },
    seen: { color: c.variants[0]?.color ?? '', pattern: c.variants[0]?.pattern ?? '' },
    init() { this.refresh(); },
    destroy() { URL.revokeObjectURL(this.tinted.src); },
    async refresh() {
      const job = ++this.job;
      const { color } = this;
      if (this.variant >= 0 && c.variants[this.variant].image) { this.render(this.variant); return; }
      const pattern = [this.pattern, this.seen.pattern, ...Object.keys(c.maps)].find((p) => c.maps[p]);
      // Zastępczy wzór może mieć gotową grafikę w tym kolorze
      const ready = pattern === this.pattern ? -1 : c.variants.findIndex((v) => v.image && v.color === color && v.pattern === pattern);
      if (ready >= 0) { this.render(ready); return; }
      const hex = c.hex[color];
      if (!pattern || !hex) { this.fallback(); return; }
      try {
        const pixels = await (maps[pattern] ??= loadPixels(c.maps[pattern]));
        if (job !== this.job) return; // w międzyczasie wybrano coś innego
        const next = await tint(pixels, hex);
        if (job !== this.job) { URL.revokeObjectURL(next.src); return; }
        URL.revokeObjectURL(this.tinted.src);
        this.tinted = next;
        this.seen = { color, pattern };
        this.view = 'map';
      } catch {
        delete maps[pattern];
        if (job === this.job) this.fallback();
      }
    },
    render(i) {
      const { color, pattern } = c.variants[i];
      this.shown = i;
      this.seen = { color, pattern };
      this.view = 'render';
    },
    // Najbliższa gotowa grafika: ten sam wzór, potem ten sam kolor, potem dowolna
    fallback() {
      const find = (test) => c.variants.findIndex((v) => v.image && test(v));
      const i = [find((v) => v.pattern === this.pattern), find((v) => v.color === this.color), find(() => true)].find((n) => n >= 0);
      if (i !== undefined) this.render(i);
    },
    get exact() { return this.seen.color === this.color && this.seen.pattern === this.pattern; },
    get variant() {
      return c.variants.findIndex((v) => v.color === this.color && v.pattern === this.pattern && (!v.style || !this.style || v.style === this.style));
    },
    get patternLabel() { return [this.pattern, c.names[this.pattern]].filter(Boolean).join(' — '); },
    get summary() { return [this.color, this.pattern, this.style].filter(Boolean).join(' · '); },
    pick(kind, value) {
      this[kind] = kind === 'style' && this.style === value ? '' : value; // styl można odznaczyć
      this.photo = null;
      this.refresh();
    },
    useVariant(i) {
      const v = c.variants[i];
      this.color = v.color;
      this.pattern = v.pattern;
      if (v.style) this.style = v.style;
      this.photo = null;
      this.refresh();
    },
    leadHref(base) {
      const q = new URLSearchParams(Object.entries({ color: this.color, pattern: this.pattern, style: this.style }).filter(([, v]) => v));
      return String(q) ? `${base}&${q}` : base;
    },
    };
  });

  // Pełnoekranowe okno pokładu na stronie modelu: treść ze strony pokładu, adres w pasku = adres tej strony (wstecz zamyka okno)
  Alpine.data('deckModal', () => ({
    open: false,
    loading: false,
    title: '',
    request: 0,
    init() {
      const pageTitle = document.title;
      this.hide = () => { this.request++; this.open = false; document.title = pageTitle; };
      document.addEventListener('click', (e) => {
        const a = e.target.closest('a[data-deck]');
        if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        history.pushState({ deck: true }, '', a.href);
        this.show(a.href);
      });
      window.addEventListener('deck-route', (e) => (e.detail ? this.show(e.detail) : this.hide()));
    },
    async show(url) {
      const id = ++this.request;
      this.title = '';
      this.$refs.body.replaceChildren();
      this.loading = true;
      this.open = true;
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(res.status);
        const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
        const product = doc.getElementById('deck-product');
        if (!product) throw new Error('brak #deck-product');
        if (id !== this.request) return;
        this.title = product.dataset.title;
        document.title = doc.title;
        this.$refs.body.replaceChildren(document.importNode(product, true));
        this.$refs.panel.scrollTop = 0;
        this.loading = false;
      } catch {
        if (id === this.request) window.location.reload(); // adres to już strona pokładu — zwykłe wczytanie
      }
    },
    close() { if (this.open) history.back(); },
  }));

  // Lightbox: zbiera elementy [data-lb="grupa"] w chwili otwarcia (działa też z doładowanymi przez htmx)
  // Zbliżenie: `z` to skala, `x`/`y` przesunięcie zdjęcia; `live` wyłącza animację, gdy obraz idzie za palcem lub kółkiem
  Alpine.data('lightbox', () => {
    const pointers = new Map(); // aktywne palce / mysz: id → pozycja
    let start = null;
    let touch = false;
    let lastTap = 0;
    let pinchFrom = 1;
    return {
    open: false,
    items: [],
    i: 0,
    tx: 0,
    loaded: false,
    z: 1,
    zMax: 3,
    x: 0,
    y: 0,
    live: false,
    moved: false,
    multi: false,
    get current() { return this.items[this.i] ?? {}; },
    // Podpis dwutonowy: część przed pierwszym „ — ” i reszta
    get heading() { return (this.current.caption ?? '').split(' — ')[0]; },
    get detail() { return (this.current.caption ?? '').split(' — ').slice(1).join(' — '); },
    show(el) {
      const group = el.dataset.lb;
      const nodes = [...document.querySelectorAll(`[data-lb="${group}"]`)].filter((n) => n.offsetParent !== null);
      this.items = nodes.map((n) => ({ src: n.getAttribute('href'), srcset: n.dataset.srcset, caption: n.dataset.caption, note: n.dataset.note, w: n.dataset.w, h: n.dataset.h }));
      this.unzoom();
      this.go(Math.max(0, nodes.indexOf(el)));
      this.open = true;
    },
    go(i) {
      if (i === this.i && this.loaded) return;
      this.unzoom();
      this.loaded = false;
      this.i = i;
    },
    next() { this.go((this.i + 1) % this.items.length); },
    prev() { this.go((this.i - 1 + this.items.length) % this.items.length); },
    close() { this.open = false; },
    swipe(x) {
      if (this.z > 1 || this.multi) return; // przy zbliżeniu palec przesuwa kadr
      const dx = x - this.tx;
      if (Math.abs(dx) > 50) dx < 0 ? this.next() : this.prev();
    },

    /* Zbliżenie */
    unzoom() { this.live = false; this.z = 1; this.x = 0; this.y = 0; },
    // Przesunięcie w granicach: zdjęcie większe od okna nie odsłania tła, mniejsze zostaje na środku
    place(x, y) {
      const { img, stage } = this.$refs;
      const fit = (v, size, center, room) => {
        const half = (size * this.z) / 2;
        return half * 2 <= room ? 0 : Math.min(half - center, Math.max(room - center - half, v));
      };
      this.x = fit(x, img.offsetWidth, img.offsetLeft + img.offsetWidth / 2, stage.clientWidth);
      this.y = fit(y, img.offsetHeight, img.offsetTop + img.offsetHeight / 2, stage.clientHeight);
    },
    // Skala wokół punktu ekranu — to, co pod kursorem lub palcami, zostaje na miejscu
    zoomTo(z, clientX, clientY) {
      const { img, stage } = this.$refs;
      const box = stage.getBoundingClientRect();
      const px = clientX - box.left - img.offsetLeft - img.offsetWidth / 2;
      const py = clientY - box.top - img.offsetTop - img.offsetHeight / 2;
      const next = Math.min(this.zMax, Math.max(1, z));
      const k = next / this.z;
      this.z = next;
      this.place(px - (px - this.x) * k, py - (py - this.y) * k);
    },
    zoomStep(dir) {
      const box = this.$refs.stage.getBoundingClientRect();
      this.live = false;
      this.zoomTo(this.z * 1.5 ** dir, box.left + box.width / 2, box.top + box.height / 2);
    },
    zoomKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return; // zoom strony zostaje przeglądarce
      if (e.key === '+' || e.key === '=') this.zoomStep(1);
      else if (e.key === '-') this.zoomStep(-1);
    },
    wheel(e) {
      this.live = true;
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      this.zoomTo(this.z * Math.exp(-delta * (e.ctrlKey ? 0.01 : 0.002)), e.clientX, e.clientY);
    },
    // Szczypanie na touchpadzie w Safari (inne przeglądarki wysyłają wheel z ctrlKey); na iOS działają zdarzenia pointer
    pinch(e) {
      if (pointers.size) return;
      if (e.type === 'gesturestart') pinchFrom = this.z;
      this.live = true;
      this.zoomTo(pinchFrom * e.scale, e.clientX, e.clientY);
    },
    grab(e) {
      if (e.button) return;
      if (!pointers.size) {
        this.moved = false;
        this.multi = false;
        start = { x: e.clientX, y: e.clientY };
        touch = e.pointerType === 'touch';
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size > 1) this.multi = this.moved = true;
      e.target.setPointerCapture?.(e.pointerId);
    },
    drag(e) {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      const now = { x: e.clientX, y: e.clientY };
      const other = [...pointers].find(([id]) => id !== e.pointerId)?.[1];
      pointers.set(e.pointerId, now);
      if (other) {
        const span = (p) => Math.hypot(p.x - other.x, p.y - other.y) || 1;
        this.live = true;
        this.zoomTo(this.z * (span(now) / span(prev)), (now.x + other.x) / 2, (now.y + other.y) / 2);
        this.place(this.x + (now.x - prev.x) / 2, this.y + (now.y - prev.y) / 2);
        return;
      }
      if (!this.moved && Math.hypot(now.x - start.x, now.y - start.y) > (touch ? 10 : 4)) this.moved = true;
      if (this.moved && this.z > 1) {
        this.live = true;
        this.place(this.x + now.x - prev.x, this.y + now.y - prev.y);
      }
    },
    release(e) {
      pointers.delete(e.pointerId);
      if (!pointers.size && this.z < 1.05) this.unzoom();
    },
    // Mysz: klik przybliża i oddala; dotyk: podwójne stuknięcie
    tap(e) {
      if (this.moved) return;
      if (touch) {
        const quick = e.timeStamp - lastTap < 350;
        lastTap = quick ? 0 : e.timeStamp;
        if (!quick) return;
      }
      if (this.z > 1) { this.unzoom(); return; }
      this.live = false;
      this.zoomTo(2, e.clientX, e.clientY);
    },
    };
  });
});

// Wstecz/dalej między stroną modelu a oknem pokładu. Po odświeżeniu na adresie pokładu dokument jest już inny niż wpis
// w historii, a przeglądarka zgłasza tylko popstate — wtedy trzeba wczytać właściwą stronę.
const documentPath = location.pathname;
window.addEventListener('popstate', (e) => {
  const modal = document.querySelector('[x-data="deckModal"]');
  const route = (detail) => window.dispatchEvent(new CustomEvent('deck-route', { detail }));
  if (location.pathname === documentPath) { if (modal) route(null); }
  else if (modal && e.state?.deck) route(location.href);
  else location.reload();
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
