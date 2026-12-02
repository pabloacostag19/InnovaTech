import { auth, db } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";

const WHATSAPP = '18090000000'; // ← cambia por tu número, con código de país y sin signos

const CAT_ICONS = {
  celulares: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
  tablets: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
  laptops: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><line x1="2" y1="20" x2="22" y2="20"/></svg>',
  audifonos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
  relojes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="6"/><polyline points="12 10 12 12 13 13"/><path d="m16.13 7.66-.81-4.05a2 2 0 0 0-2-1.61h-2.68a2 2 0 0 0-2 1.61l-.78 4.05"/><path d="m7.88 16.36.8 4a2 2 0 0 0 2 1.61h2.72a2 2 0 0 0 2-1.61l.81-4.05"/></svg>',
  'acc-celular': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
  'acc-audifonos': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  'acc-reloj': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="7"/><polyline points="12 9 12 12 13.5 13.5"/><path d="M5 3 2 6"/><path d="m22 6-3-3"/></svg>'
};

const CATS = [
  ['celulares','Celulares','📱'],
  ['tablets','Tablets','📋'],
  ['laptops','Laptops','💻'],
  ['audifonos','Audífonos','🎧'],
  ['relojes','Relojes','⌚'],
  ['acc-celular','Accesorios celular','🔌'],
  ['acc-audifonos','Accesorios audio','🎶'],
  ['acc-reloj','Accesorios reloj','⏱']
];

// [id, nombre, categoría, precio, emoji, recomendado(1/0)]
const P = [
  ['c1','iPhone 18 Pro Max Glaciar 256 GB','celulares',1199,'📱',1],
  ['c2','iPhone 18 Pro Max Borgoña 256 GB','celulares',1299,'📱',1],
  ['c3','iPhone 17 128 GB','celulares',799,'📱',0],
  ['c4','iPhone Duo 256 GB','celulares',899,'📱',0],
  ['c5','iPhone 17 Pro Max 256 GB','celulares',899,'📱',0],
  ['c6','iPhone 15 Pro Max 256 GB','celulares',395,'📱',0],
  ['t1','iPad Air 11" 128 GB','tablets',599,'📋',0],
  ['t2','iPad 10.ª generación','tablets',449,'📋',0],
  ['t3','Samsung Galaxy Tab S9','tablets',549,'📋',0],
  ['t4','iPad Pro 11" M4 256 GB','tablets',999,'📋',1],
  ['t5','Xiaomi Pad 6 128 GB','tablets',349,'📋',0],
  ['t6','Lenovo Tab P12','tablets',399,'📋',0],
  ['l1','MacBook Air 13" M3','laptops',1099,'💻',1],
  ['l2','Laptop HP 15" Core i5','laptops',649,'💻',0],
  ['l3','Laptop Dell Inspiron 15','laptops',699,'💻',0],
  ['l4','MacBook Pro 14" M3','laptops',1599,'💻',1],
  ['l5','Laptop Lenovo IdeaPad 3 15"','laptops',549,'💻',0],
  ['l6','Laptop ASUS VivoBook 15','laptops',579,'💻',0],
  ['a1','AirPods Pro 2','audifonos',249,'🎧',1],
  ['a2','AirPods 4','audifonos',179,'🎧',0],
  ['a3','Sony WH-1000XM5','audifonos',349,'🎧',0],
  ['a4','AirPods Max','audifonos',549,'🎧',0],
  ['a5','Samsung Galaxy Buds 3 Pro','audifonos',229,'🎧',0],
  ['a6','JBL Tune 770NC','audifonos',99,'🎧',0],
  ['r1','Apple Watch Series 11','relojes',429,'⌚',1],
  ['r2','Apple Watch SE','relojes',249,'⌚',0],
  ['r3','Samsung Galaxy Watch 7','relojes',299,'⌚',0],
  ['r4','Apple Watch Ultra 2','relojes',799,'⌚',0],
  ['r5','Garmin Forerunner 265','relojes',449,'⌚',0],
  ['r6','Xiaomi Smart Band 8','relojes',49,'⌚',0],
  ['ac1','Funda MagSafe para iPhone 18 Pro Max','acc-celular',35,'🔌',1],
  ['ac2','Cargador USB-C 20 W','acc-celular',25,'🔌',0],
  ['ac3','Cable USB-C 1 m','acc-celular',20,'🔌',0],
  ['ac4','Protector de pantalla templado','acc-celular',15,'🔌',0],
  ['ac5','Soporte de celular para carro','acc-celular',18,'🔌',0],
  ['ac6','Power bank 10 000 mAh','acc-celular',30,'🔌',0],
  ['aa1','Estuche para AirPods Pro','acc-audifonos',15,'🎶',0],
  ['aa2','Almohadillas de repuesto','acc-audifonos',12,'🎶',0],
  ['aa3','Estuche para AirPods 4','acc-audifonos',15,'🎶',0],
  ['aa4','Cable de audio 3.5 mm','acc-audifonos',10,'🎶',0],
  ['aa5','Soporte para audífonos','acc-audifonos',22,'🎶',0],
  ['aa6','Adaptador Bluetooth','acc-audifonos',20,'🎶',0],
  ['ar1','Correa deportiva para reloj','acc-reloj',25,'⏱',0],
  ['ar2','Cargador magnético para reloj','acc-reloj',29,'⏱',0],
  ['ar3','Correa de silicona para Apple Watch','acc-reloj',20,'⏱',0],
  ['ar4','Protector de pantalla para reloj','acc-reloj',10,'⏱',0],
  ['ar5','Base de carga para reloj','acc-reloj',18,'⏱',0],
  ['ar6','Funda protectora para reloj','acc-reloj',15,'⏱',0]
].map(([id,n,c,p,e,r]) => ({id,n,c,p,e,r}));

// Descuentos, etiquetas y valoraciones de exhibición (los precios reales del carrito se mantienen intactos)
const OFERTAS = {
  c1:  { badge: 'Nuevo', rate: '4.9' },
  c2:  { rate: '5.0' },
  c3:  { desc: 15, antes: 940, rate: '4.8' },
  t2:  { desc: 10, antes: 499, rate: '4.8' },
  t4:  { desc: 15, antes: 1179, rate: '5.0' },
  l1:  { desc: 15, antes: 1299, rate: '4.9' },
  l4:  { rate: '4.9' },
  a1:  { desc: 30, antes: 349, rate: '4.9' },
  a4:  { desc: 15, antes: 649, rate: '4.8' },
  r1:  { desc: 20, antes: 535, rate: '4.9' },
  r4:  { rate: '5.0' },
  ac1: { desc: 25, antes: 47, rate: '4.9' },
  ac6: { desc: 20, antes: 38, rate: '4.8' },
  aa1: { desc: 25, antes: 20, rate: '4.7' },
  ar1: { desc: 20, antes: 32, rate: '4.8' }
};

const byId = Object.fromEntries(P.map(p => [p.id,p]));
const catName = id => (CATS.find(c => c[0] === id) || [])[1];

// Fotos reales de los productos (limpias y sin fondo)
const FOTOS = {
  c1:'imágenes/tienda/img1.png', c2:'imágenes/tienda/img2.png', c3:'imágenes/tienda/img7.png',
  c4:'imágenes/tienda/img8.png', c5:'imágenes/tienda/img9.png', c6:'imágenes/tienda/img10.png',
  t1:'imágenes/tienda/img11.png', t2:'imágenes/tienda/img12.png', t3:'imágenes/tienda/img13.png',
  t4:'imágenes/tienda/img14.png', t5:'imágenes/tienda/img15.png', t6:'imágenes/tienda/img16.png',
  l1:'imágenes/tienda/img3.png', l2:'imágenes/tienda/img4.png', l3:'imágenes/tienda/img17.png',
  l4:'imágenes/tienda/img18.png', l5:'imágenes/tienda/img19.png', l6:'imágenes/tienda/img20.png',
  a1:'imágenes/tienda/img5.png', a2:'imágenes/tienda/img21.png', a3:'imágenes/tienda/img26.png',
  a4:'imágenes/tienda/img23.png', a5:'imágenes/tienda/img24.png', a6:'imágenes/tienda/img25.png',
  r1:'imágenes/tienda/img6.png', r2:'imágenes/tienda/img27.png', r3:'imágenes/tienda/img28.png',
  r4:'imágenes/tienda/img29.png', r5:'imágenes/tienda/img30.png', r6:'imágenes/tienda/img31.png',
  ac1:'imágenes/tienda/imgg1.png', ac2:'imágenes/tienda/imgg2.png', ac3:'imágenes/tienda/imgg3.png',
  ac4:'imágenes/tienda/imgg4.png', ac5:'imágenes/tienda/imgg5.png', ac6:'imágenes/tienda/imgg6.png',
  aa1:'imágenes/tienda/imgg7.png', aa2:'imágenes/tienda/imgg8.png', aa3:'imágenes/tienda/imgg9.png',
  aa4:'imágenes/tienda/imgg10.png', aa5:'imágenes/tienda/imgg11.png', aa6:'imágenes/tienda/imgg12.png',
  ar1:'imágenes/tienda/imgg13.png', ar2:'imágenes/tienda/imgg14.png', ar3:'imágenes/tienda/imgg15.png',
  ar4:'imágenes/tienda/imgg16.png', ar5:'imágenes/tienda/imgg17.png', ar6:'imágenes/tienda/imgg18.png'
};

const $ = s => document.querySelector(s);
const money = n => '$' + n.toLocaleString('en-US');
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store = {
  get:(k,d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } },
  set:(k,v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }
};

let cart = {}, user = null, cat = null, term = '', view = 'tienda', recCat = 'todos', claveCarrito = null, uid = null;

/* ---------- Tienda ---------- */
const card = p => {
  const info = OFERTAS[p.id] || {};
  const badgeText = info.desc ? `-${info.desc}%` : (info.badge || '');
  const badge = badgeText ? `<span class="disc-badge">${badgeText}</span>` : '';
  const rate = info.rate || '4.8';
  const oldPrice = info.antes ? `<span class="pr-old">${money(info.antes)}</span>` : '';
  const chips = p.p >= 30
    ? '<div class="chips"><em>Entrega rápida</em><em class="g">Envío gratis</em></div>'
    : '<div class="chips"><em>Entrega rápida</em></div>';
  return `<article class="card">
    <div class="im">${badge}${FOTOS[p.id] ? `<img src="${FOTOS[p.id]}" alt="${esc(p.n)}">` : `<span>${p.e}</span>`}</div>
    <div class="card-meta"><span class="card-cat">${esc(catName(p.c) || p.c)}</span><span class="card-rate"><b>★</b>${rate}</span></div>
    <h3>${esc(p.n)}</h3>
    <div class="price-row"><div class="pr">${money(p.p)}</div>${oldPrice}</div>
    ${chips}
    <button class="add" data-add="${p.id}">Agregar al carrito</button>
  </article>`;
};

const sec = (eyebrow, t, l, c, extraRight = '') => `
  <section class="blk">
    <div class="bh">
      <div>
        <p class="eyebrow">${eyebrow}</p>
        <h2>${t}</h2>
      </div>
      ${extraRight || (c ? `<button class="lnk" data-cat="${c}">VER TODO ›</button>` : '')}
    </div>
    <div class="wrap">${l.map(card).join('')}</div>
  </section>`;

const bannerOfertas = () => `
  <section class="promo-banner">
    <div class="promo-banner-copy">
      <p class="eyebrow">// OFERTAS DE TEMPORADA</p>
      <h3>PRECIOS QUE<br>NO SE REPITEN</h3>
      <p class="sec-cursive">solo por tiempo limitado</p>
      <p class="b-desc">Equipos originales sellados de fábrica con garantía real y envío asegurado el mismo día.</p>
    </div>
    <button class="btn" type="button" data-opencart>Ir a pagar mi carrito</button>
  </section>`;

const bannerCreativo = () => `
  <section class="promo-banner">
    <div class="promo-banner-copy">
      <p class="eyebrow">// EDICIÓN CREATIVA PRO</p>
      <h3>CREA SIN LÍMITES<br>CON IPAD PRO</h3>
      <p class="sec-cursive">potencia portátil para tu estudio</p>
      <p class="b-desc">Pantalla Ultra Retina XDR y precisión milimétrica. Equipos sellados de fábrica con garantía oficial.</p>
    </div>
    <div class="promo-banner-art">
      <img src="${FOTOS.t4}" alt="iPad Pro 11 M4">
    </div>
  </section>`;

const bannerEnergia = () => `
  <section class="promo-banner">
    <div class="promo-banner-copy">
      <p class="eyebrow">// ECOSISTEMA DE ENERGÍA</p>
      <h3>CARGA RÁPIDA<br>EN CADA DETALLE</h3>
      <p class="sec-cursive">diseñada para acompañarte siempre</p>
      <p class="b-desc">Combina tu smartwatch con bases magnéticas y carga certificada con envío asegurado.</p>
    </div>
    <div class="promo-banner-art">
      <img src="${FOTOS.r1}" alt="Apple Watch Series 11">
      <img class="secondary" src="${FOTOS.ar5}" alt="Base de carga para reloj">
    </div>
  </section>`;

function updateNavUI() {
  document.querySelectorAll('#topNav .nav-btn').forEach(btn => {
    btn.classList.toggle('on', btn.dataset.nav === view && !cat && !term);
  });
}

function renderShop() {
  const shop = $('#shop');
  const hero = $('#sec-hero');
  const catsSec = $('#sec-categorias');

  updateNavUI();

  if (cat || term) {
    hero.style.display = 'none';
    catsSec.style.display = '';
    const list = P.filter(p => (!cat || p.c === cat) && (!term || (p.n + ' ' + catName(p.c)).toLowerCase().includes(term)));
    const t = term ? `Resultados para “${esc(term)}”` : catName(cat);
    const eyebrow = term ? '// BÚSQUEDA EN TIENDA' : '// CATEGORÍA';
    shop.innerHTML = `<section class="blk"><div class="bh"><div><p class="eyebrow">${eyebrow}</p><h2>${esc(t)}</h2></div><button class="lnk" data-reset>VER TODA LA TIENDA ›</button></div>${list.length ? `<div class="wrap">${list.map(card).join('')}</div>` : '<p class="empty">No encontramos productos con esa búsqueda.</p>'}</section>`;
    return;
  }

  if (view === 'ofertas') {
    hero.style.display = 'none';
    catsSec.style.display = 'none';
    const offersList = P.filter(p => OFERTAS[p.id]?.desc);
    shop.innerHTML = `<section class="blk">
      <div class="bh">
        <div>
          <p class="eyebrow">// OFERTAS DE TEMPORADA</p>
          <h2>DISPOSITIVOS EN OFERTA</h2>
        </div>
        <button class="lnk" data-reset>VER TODA LA TIENDA ›</button>
      </div>
      <div class="wrap">${offersList.map(card).join('')}</div>
    </section>`;
    return;
  }

  if (view === 'recomendados') {
    hero.style.display = 'none';
    catsSec.style.display = 'none';
    const recList = P.filter(p => p.r && (recCat === 'todos' || p.c === recCat));
    const pills = renderRecPills();
    shop.innerHTML = sec('// SELECCIÓN DESTACADA', 'INNOVATECH RECOMIENDA', recList, '', pills);
    return;
  }

  // Vista normal: 'tienda' o 'categorias'
  hero.style.display = view === 'categorias' ? 'none' : '';
  catsSec.style.display = '';

  const recList = P.filter(p => p.r && (recCat === 'todos' || p.c === recCat));
  const recSection = view === 'categorias'
    ? ''
    : sec('// SELECCIÓN DESTACADA', 'INNOVATECH RECOMIENDA', recList, '', renderRecPills()) + bannerOfertas();

  const catSections = CATS.map(([id, n]) => {
    const list = P.filter(p => p.c === id).slice(0, 4);
    const headerEyebrow = id.startsWith('acc-') ? '// ENERGÍA Y PROTECCIÓN' : '// CATEGORÍA';
    let html = sec(headerEyebrow, n, list, id);
    if (id === 'tablets' && view !== 'categorias') html += bannerCreativo();
    return html;
  }).join('');

  shop.innerHTML = recSection + catSections + (view !== 'categorias' ? bannerEnergia() : '');
}

function renderRecPills() {
  const tabs = [
    ['todos', 'Todos'],
    ['celulares', 'Celulares'],
    ['laptops', 'Laptops'],
    ['tablets', 'Tablets'],
    ['audifonos', 'Audífonos'],
    ['relojes', 'Relojes']
  ];
  return `<div class="rec-pills">${tabs.map(([id, label]) =>
    `<button type="button" class="pill${recCat === id ? ' on' : ''}" data-rec="${id}">${label}</button>`
  ).join('')}</div>`;
}

function renderCats() {
  $('#cats').innerHTML = CATS.map(([id, n]) =>
    `<button type="button" class="cat${cat === id ? ' on' : ''}" data-cat="${id}">
      <span class="cat-ico" aria-hidden="true">${CAT_ICONS[id] || ''}</span>
      <b>${n}</b>
    </button>`
  ).join('');
}

function setCat(c) {
  cat = (cat === c) ? null : c;
  term = '';
  if (cat) view = 'tienda';
  $('#q').value = '';
  renderShop();
  renderCats();
  if (cat) $('#shop').scrollIntoView({behavior:'smooth'});
}

function setNav(target) {
  view = target;
  cat = null;
  term = '';
  $('#q').value = '';
  renderShop();
  renderCats();
  if (target === 'tienda') window.scrollTo({ top: 0, behavior: 'smooth' });
  else if (target === 'categorias') $('#sec-categorias').scrollIntoView({ behavior: 'smooth' });
  else $('#shop').scrollIntoView({ behavior: 'smooth' });
}

$('#q').addEventListener('input', e => {
  term = e.target.value.trim().toLowerCase();
  cat = null;
  renderShop();
  renderCats();
});
$('#sf').addEventListener('submit', e => {
  e.preventDefault();
  $('#shop').scrollIntoView({behavior:'smooth'});
});

/* ---------- Carrito (lógica 100% intacta) ---------- */
function openCart()  { $('#drawer').classList.add('open'); $('#ov').classList.add('on'); }
function closeCart() { $('#drawer').classList.remove('open'); $('#ov').classList.remove('on'); }
function saveCart()  { if (claveCarrito) store.set(claveCarrito, cart); renderCart(); }
function add(id)     { cart[id] = (cart[id] || 0) + 1; saveCart(); openCart(); }
function setQty(id,d){ cart[id] = (cart[id] || 0) + d; if (cart[id] <= 0) delete cart[id]; saveCart(); }

function renderCart() {
  const ids = Object.keys(cart).filter(id => byId[id]);
  const n = ids.reduce((s,id) => s + cart[id], 0);
  const total = ids.reduce((s,id) => s + cart[id] * byId[id].p, 0);
  $('#cartN').textContent = n; $('#cartN').hidden = !n;
  $('#items').innerHTML = ids.length ? ids.map(id => {
    const p = byId[id];
    return `<li><span class="th">${FOTOS[id] ? `<img src="${FOTOS[id]}" alt="">` : p.e}</span><div><b>${p.n}</b><small>${money(p.p)}</small><div class="qty"><button data-q="${id}" data-d="-1" aria-label="Quitar uno">−</button><span>${cart[id]}</span><button data-q="${id}" data-d="1" aria-label="Agregar uno">+</button></div></div><button class="x" data-q="${id}" data-d="-999" aria-label="Eliminar">×</button></li>`;
  }).join('') : '<li class="empty">Tu carrito está vacío.</li>';
  $('#total').textContent = money(total);
  const w = $('#checkout');
  w.style.display = n ? '' : 'none';
}

async function irAPagar() {
  const ids = Object.keys(cart).filter(id => byId[id]);
  if (!ids.length || !uid) return;
  const btn = $('#checkout');
  btn.disabled = true;
  btn.textContent = 'Un momento...';
  try {
    const snap = await getDoc(doc(db, 'usuarios', uid));
    const datos = snap.exists() ? snap.data() : {};
    if (datos.direccionCompleta) {
      window.location.href = 'pago.html';
    } else {
      window.location.href = 'envio.html';
    }
  } catch (e) {
    alert('No pudimos verificar tus datos. Intenta de nuevo.');
    btn.disabled = false;
    btn.textContent = 'Ir a pagar';
  }
}

/* ---------- Cuenta (sesión real con Firebase) ---------- */
function renderUser() {
  $('#userBtn').title = user ? user : 'Cuenta';
  $('#userL').textContent = user ? user[0].toUpperCase() : '';
}

function openLogin() {
  const d = $('#login');
  d.innerHTML = '<h3>Hola, <span id="un"></span></h3><small>Sesión iniciada en InnovaTech.</small><button class="btn" data-out>Cerrar sesión</button> <button class="lnk" data-close>Cerrar</button>';
  $('#un').textContent = user || '';
  d.showModal();
  const o = d.querySelector('[data-out]');
  if (o) o.onclick = async () => {
    await signOut(auth);
    window.location.href = 'login.html';
  };
}

// Proteger la tienda: solo entra quien tenga sesión
onAuthStateChanged(auth, async (usuario) => {
  if (!usuario) { window.location.href = 'login.html'; return; }
  uid = usuario.uid;
  claveCarrito = 'it_cart_' + usuario.uid;
  cart = store.get(claveCarrito, {});
  localStorage.removeItem('it_cart');
  renderCart();
  try {
    const snap = await getDoc(doc(db, 'usuarios', usuario.uid));
    user = snap.exists() ? snap.data().nombre : usuario.email.split('@')[0];
  } catch {
    user = usuario.email.split('@')[0];
  }
  renderUser();
});

/* ---------- Carrusel ---------- */
const sl = [...document.querySelectorAll('.slide')], dots = $('#dots');
let si = 0, timer;
dots.innerHTML = sl.map((_,i) => `<i data-s="${i}"></i>`).join('');
function go(i) {
  si = (i + sl.length) % sl.length;
  sl.forEach((s,k) => s.classList.toggle('on', k === si));
  [...dots.children].forEach((d,k) => d.classList.toggle('on', k === si));
  clearInterval(timer);
  timer = setInterval(() => go(si + 1), 5500);
}

/* ---------- Clics ---------- */
document.addEventListener('click', e => {
  const g = s => e.target.closest(s);
  let t;
  if (t = g('[data-add]')) add(t.dataset.add);
  else if (t = g('[data-q]')) setQty(t.dataset.q, +t.dataset.d);
  else if (t = g('[data-nav]')) setNav(t.dataset.nav);
  else if (t = g('[data-rec]')) { recCat = t.dataset.rec; renderShop(); }
  else if (t = g('[data-cat]')) setCat(t.dataset.cat);
  else if (g('[data-reset]')) setNav('tienda');
  else if (g('[data-opencart]')) openCart();
  else if (t = g('[data-s]')) go(+t.dataset.s);
  else if (g('[data-prev]')) go(si - 1);
  else if (g('[data-next]')) go(si + 1);
  else if (g('#cartBtn')) openCart();
  else if (g('#checkout')) irAPagar();
  else if (g('[data-closecart]')) closeCart();
  else if (g('#userBtn')) openLogin();
  else if (g('[data-close]')) $('#login').close();
});

$('#wa').href = `https://wa.me/${WHATSAPP}`;

renderShop(); renderCats(); renderCart(); renderUser(); go(0);
