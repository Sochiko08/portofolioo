const menuBtn = document.querySelector('#menuBtn');
const navLinks = document.querySelector('#navLinks');
menuBtn.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(isOpen));
  menuBtn.setAttribute('aria-label', isOpen ? 'Tutup menu' : 'Buka menu');
  menuBtn.textContent = isOpen ? '×' : '☰';
});
navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  navLinks.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
  menuBtn.setAttribute('aria-label', 'Buka menu');
  menuBtn.textContent = '☰';
}));

const projectFilterButtons = [...document.querySelectorAll('[data-project-filter]')];
const projectCards = [...document.querySelectorAll('.project[data-project-category]')];
const projectFilterStatus = document.querySelector('#projectFilterStatus');

projectFilterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const selectedCategory = button.dataset.projectFilter;
    let visibleCount = 0;

    projectCards.forEach((card) => {
      const shouldShow = selectedCategory === 'all' || card.dataset.projectCategory === selectedCategory;
      card.hidden = !shouldShow;
      if (shouldShow) visibleCount += 1;
    });

    projectFilterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle('active', isActive);
      filterButton.setAttribute('aria-pressed', String(isActive));
    });

    projectFilterStatus.textContent = 'Menampilkan ' + visibleCount + ' karya.';
  });
});
const projectDetails = {
  donut: { category: 'WEB DEVELOPMENT', title: 'Website UMKM Donat Kentang', description: 'Katalog produk untuk membantu UMKM menampilkan pilihan donat kentang dan menerima pesanan secara praktis.', highlights: ['Etalase produk yang mudah dijelajahi', 'Pemesanan pelanggan melalui WhatsApp', 'Pengelolaan pesanan untuk admin'], tags: ['Laravel', 'PHP', 'MySQL'] },
  reminder: { category: 'DESKTOP APPLICATION', title: 'SmartClass Reminder', description: 'Aplikasi pengingat jadwal perkuliahan agar mahasiswa lebih siap mengikuti kelas online maupun offline.', highlights: ['Jadwal kelas dalam satu tempat', 'Pengingat sebelum kelas dimulai', 'Dibuat sebagai aplikasi desktop'], tags: ['Java', 'NetBeans', 'Swing'] },
  cvt: { category: 'EDUCATIONAL MEDIA', title: 'Video Pembelajaran Sistem CVT', description: 'Media belajar yang menjelaskan sistem CVT pada sepeda motor matic dengan penyampaian visual yang mudah diikuti.', highlights: ['Pengenalan komponen dan fungsinya', 'Penjelasan cara kerja CVT', 'Visualisasi untuk mendukung pembelajaran'], tags: ['Video editing', 'Animasi', 'Edukasi'] },
};
const dialog = document.querySelector('#projectDialog');
const shopDialog = document.querySelector('#shopDialog');
const tryShopButton = document.querySelector('#tryShopButton');
const products = [
  { id: 'sugar', name: 'Donat Gula Halus', description: 'Lembut dengan taburan gula klasik.', price: 7000, category: 'single', emoji: '🍩', tone: 'sugar' },
  { id: 'choco', name: 'Donat Cokelat', description: 'Cokelat manis dengan meses renyah.', price: 9000, category: 'single', emoji: '🍩', tone: 'choco' },
  { id: 'matcha', name: 'Donat Matcha', description: 'Glasir matcha dengan rasa teh yang lembut.', price: 10000, category: 'single', emoji: '🍵', tone: 'matcha' },
  { id: 'mix6', name: 'Paket Berbagi', description: 'Isi 6 donat campur untuk dinikmati bersama.', price: 50000, category: 'bundle', emoji: '🎁', tone: 'bundle' },
];
const cart = new Map();
let activeFilter = 'all';
const money = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);
const makeElement = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
const renderProducts = () => {
  const list = document.querySelector('#shopProducts');
  const query = document.querySelector('#shopSearch').value.trim().toLocaleLowerCase('id');
  const visible = products.filter((product) => (activeFilter === 'all' || product.category === activeFilter) && `${product.name} ${product.description}`.toLocaleLowerCase('id').includes(query));
  list.replaceChildren();
  if (!visible.length) { list.append(makeElement('p', 'shop-empty', 'Menu tidak ditemukan. Coba kata pencarian lain.')); return; }
  visible.forEach((product) => {
    const card = makeElement('article', `menu-card ${product.tone}`);
    const art = makeElement('div', 'menu-art');
    art.append(makeElement('span', 'menu-art-emoji', product.emoji), makeElement('span', 'menu-art-label', product.category === 'bundle' ? 'PAKET HEMAT' : 'FAVORIT'));
    const info = makeElement('div', 'menu-info');
    const copy = makeElement('div');
    copy.append(makeElement('h3', '', product.name), makeElement('p', '', product.description), makeElement('b', 'menu-price', money(product.price)));
    const add = makeElement('button', 'menu-add', cart.has(product.id) ? 'Tambah lagi +' : 'Tambah +');
    add.type = 'button';
    add.setAttribute('aria-label', `Tambah ${product.name} ke keranjang`);
    add.addEventListener('click', () => { cart.set(product.id, (cart.get(product.id) || 0) + 1); renderShop(); });
    info.append(copy, add); card.append(art, info); list.append(card);
  });
};
const renderCart = () => {
  const container = document.querySelector('#shopCartItems');
  container.replaceChildren();
  let count = 0; let total = 0;
  cart.forEach((quantity, id) => {
    const product = products.find((item) => item.id === id);
    count += quantity; total += product.price * quantity;
    const row = makeElement('div', 'cart-item');
    const copy = makeElement('div', 'cart-item-copy');
    copy.append(makeElement('b', '', product.name), makeElement('small', '', `${money(product.price)} / item`));
    const controls = makeElement('div', 'quantity-control');
    const minus = makeElement('button', '', '−'); minus.type = 'button'; minus.setAttribute('aria-label', `Kurangi ${product.name}`);
    minus.addEventListener('click', () => { const next = quantity - 1; if (next) cart.set(id, next); else cart.delete(id); renderShop(); });
    const amount = makeElement('span', '', String(quantity));
    const plus = makeElement('button', '', '+'); plus.type = 'button'; plus.setAttribute('aria-label', `Tambah ${product.name}`);
    plus.addEventListener('click', () => { cart.set(id, quantity + 1); renderShop(); });
    controls.append(minus, amount, plus); row.append(copy, controls); container.append(row);
  });
  if (!count) container.append(makeElement('p', 'cart-empty', 'Keranjangmu masih kosong. Yuk, pilih donat favorit!'));
  document.querySelector('#shopCartCount').textContent = String(count);
  document.querySelector('#shopTotal').textContent = money(total);
  document.querySelector('#checkoutButton').disabled = count === 0;
};
const renderShop = () => { renderProducts(); renderCart(); };
const closeProjectDialog = () => dialog.close();
document.querySelectorAll('.project-open').forEach((button) => {
  button.addEventListener('click', () => {
    const projectId = button.closest('.project').dataset.project;
    const detail = projectDetails[projectId];
    document.querySelector('#dialogCategory').textContent = detail.category;
    document.querySelector('#dialogTitle').textContent = detail.title;
    document.querySelector('#dialogDescription').textContent = detail.description;
    document.querySelector('#dialogHighlights').replaceChildren(...detail.highlights.map((item, index) => {
      const row = makeElement('div', 'dialog-highlight');
      row.append(makeElement('span', '', `0${index + 1}`), makeElement('b', '', item)); return row;
    }));
    document.querySelector('#dialogTags').replaceChildren(...detail.tags.map((item) => makeElement('span', '', item)));
    tryShopButton.hidden = projectId !== 'donut';
    dialog.showModal();
  });
});
document.querySelector('.dialog-close').addEventListener('click', closeProjectDialog);
dialog.addEventListener('click', (event) => { if (event.target === dialog) closeProjectDialog(); });
tryShopButton.addEventListener('click', () => { closeProjectDialog(); window.setTimeout(() => { renderShop(); shopDialog.showModal(); }, 0); });
document.querySelector('#shopClose').addEventListener('click', () => shopDialog.close());
shopDialog.addEventListener('click', (event) => { if (event.target === shopDialog) shopDialog.close(); });
document.querySelector('#shopSearch').addEventListener('input', renderProducts);
document.querySelectorAll('[data-filter]').forEach((button) => button.addEventListener('click', () => {
  activeFilter = button.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach((filter) => filter.classList.toggle('active', filter === button));
  renderProducts();
}));
document.querySelector('#checkoutButton').addEventListener('click', () => {
  const nameInput = document.querySelector('#customerName'); const addressInput = document.querySelector('#customerAddress');
  const name = nameInput.value.trim(); const address = addressInput.value.trim();
  if (!name || !address || !cart.size) {
    nameInput.required = true; addressInput.required = true;
    if (!name) nameInput.reportValidity(); else if (!address) addressInput.reportValidity();
    return;
  }
  const lines = [...cart.entries()].map(([id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return `• ${product.name} x${quantity} — ${money(product.price * quantity)}`;
  });
  const total = [...cart.entries()].reduce((sum, [id, quantity]) => sum + products.find((item) => item.id === id).price * quantity, 0);
  const message = ['Halo, saya ingin memesan:', '', ...lines, '', `Total contoh: ${money(total)}`, `Nama: ${name}`, `Alamat pengantaran: ${address}`, '', 'Pesanan dari demo portofolio Sochiko.'].join('\n');
  window.open(`https://wa.me/6281262115377?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
});

// Tautan kontak yang diberikan pemilik portofolio.
const contactTargets = {
  whatsapp: 'https://wa.me/6281262115377',
  github: 'https://github.com/Sochiko08',
  email: 'mailto:sochikohanada@gmail.com',
  instagram: 'https://www.instagram.com/sochikohanada_/',
};
document.querySelectorAll('[data-contact]').forEach((card) => {
  const target = contactTargets[card.dataset.contact];
  if (!target) return;
  card.href = target;
  if (target.startsWith('https://')) { card.target = '_blank'; card.rel = 'noopener noreferrer'; }
  card.setAttribute('aria-disabled', 'false');
});
