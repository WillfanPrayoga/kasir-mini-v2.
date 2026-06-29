// =============================================
//   TokoKu — Kasir Mini
//   app.js
// =============================================

// ---------- Data Produk ----------
const PRODUCTS = [
  { id: 1,  name: "Nasi Goreng Spesial", cat: "Makanan",      price: 25000, emoji: "🍳", stock: 20  },
  { id: 2,  name: "Mie Ayam",            cat: "Makanan",      price: 18000, emoji: "🍜", stock: 15  },
  { id: 3,  name: "Ayam Bakar",          cat: "Makanan",      price: 35000, emoji: "🍗", stock: 10  },
  { id: 4,  name: "Soto Ayam",           cat: "Makanan",      price: 20000, emoji: "🥣", stock: 12  },
  { id: 5,  name: "Gado-gado",           cat: "Makanan",      price: 22000, emoji: "🥗", stock: 8   },
  { id: 6,  name: "Bakso Kuah",          cat: "Makanan",      price: 20000, emoji: "🍲", stock: 25  },
  { id: 7,  name: "Es Teh Manis",        cat: "Minuman",      price: 5000,  emoji: "🧋", stock: 50  },
  { id: 8,  name: "Jus Jeruk",           cat: "Minuman",      price: 12000, emoji: "🍊", stock: 30  },
  { id: 9,  name: "Es Kopi Susu",        cat: "Minuman",      price: 18000, emoji: "☕", stock: 20  },
  { id: 10, name: "Air Mineral",         cat: "Minuman",      price: 3000,  emoji: "💧", stock: 100 },
  { id: 11, name: "Teh Botol",           cat: "Minuman",      price: 7000,  emoji: "🍵", stock: 40  },
  { id: 12, name: "Kerupuk",             cat: "Camilan",      price: 5000,  emoji: "🫙", stock: 30  },
  { id: 13, name: "Pisang Goreng",       cat: "Camilan",      price: 10000, emoji: "🍌", stock: 15  },
  { id: 14, name: "Martabak Mini",       cat: "Camilan",      price: 15000, emoji: "🥞", stock: 10  },
  { id: 15, name: "Kacang Bawang",       cat: "Camilan",      price: 8000,  emoji: "🥜", stock: 25  },
  { id: 16, name: "Tisu Meja",           cat: "Perlengkapan", price: 3000,  emoji: "🧻", stock: 50  },
  { id: 17, name: "Saos Sambal",         cat: "Perlengkapan", price: 5000,  emoji: "🌶️", stock: 20  },
  { id: 18, name: "Sedotan",             cat: "Perlengkapan", price: 1000,  emoji: "🥤", stock: 200 },
];

// ---------- Data Kategori ----------
const CATS = [
  { id: "all",          label: "Semua",        icon: "ti-layout-grid" },
  { id: "Makanan",      label: "Makanan",       icon: "ti-bowl-spoon"  },
  { id: "Minuman",      label: "Minuman",       icon: "ti-glass"       },
  { id: "Camilan",      label: "Camilan",       icon: "ti-cookie"      },
  { id: "Perlengkapan", label: "Perlengkapan",  icon: "ti-tools"       },
];

// ---------- State ----------
let cart      = {};
let activeCat = "all";
let searchQ   = "";
let sortBy    = "name";
let discPct   = 0;
let payMethod = "cash";

// ---------- Helper ----------
const fmt = n => "Rp " + Math.round(n).toLocaleString("id-ID");

// =============================================
//   RENDER FUNGSI
// =============================================

function renderCats() {
  const el = document.getElementById("cat-list");
  el.innerHTML = CATS.map(c => `
    <button class="cat-btn ${activeCat === c.id ? 'active' : ''}" onclick="setCat('${c.id}')">
      <i class="ti ${c.icon}"></i> ${c.label}
    </button>
  `).join("");
}

function setCat(id) {
  activeCat = id;
  renderCats();
  renderProducts();
}

function getFiltered() {
  let p = PRODUCTS;

  if (activeCat !== "all") {
    p = p.filter(x => x.cat === activeCat);
  }

  if (searchQ) {
    p = p.filter(x => x.name.toLowerCase().includes(searchQ.toLowerCase()));
  }

  if (sortBy === "name") {
    p = [...p].sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === "price-asc") {
    p = [...p].sort((a, b) => a.price - b.price);
  } else if (sortBy === "price-desc") {
    p = [...p].sort((a, b) => b.price - a.price);
  }

  return p;
}

function renderProducts() {
  const el = document.getElementById("products-grid");
  const items = getFiltered();

  if (!items.length) {
    el.innerHTML = `
      <div class="no-results">
        <i class="ti ti-search-off"></i>
        <span>Produk tidak ditemukan</span>
      </div>`;
    return;
  }

  el.innerHTML = items.map(p => `
    <div class="prod-card" onclick="addToCart(${p.id})">
      <div class="prod-emoji">${p.emoji}</div>
      <div class="prod-name">${p.name}</div>
      <div class="prod-cat">${p.cat}</div>
      <div class="prod-price">${fmt(p.price)}</div>
      <div class="prod-stock">Stok: ${p.stock}</div>
      <button class="add-btn">
        <i class="ti ti-plus"></i> Tambah
      </button>
    </div>
  `).join("");
}

function renderCart() {
  const el = document.getElementById("cart-items");
  const items = Object.values(cart);
  const totalQty = items.reduce((s, i) => s + i.qty, 0);

  document.getElementById("cart-badge").textContent = totalQty;

  if (!items.length) {
    el.innerHTML = `
      <div class="empty-cart">
        <i class="ti ti-shopping-cart-off"></i>
        <span>Keranjang kosong</span>
      </div>`;
    document.getElementById("checkout-btn").disabled = true;
    return;
  }

  document.getElementById("checkout-btn").disabled = false;

  el.innerHTML = items.map(it => `
    <div class="cart-item">
      <div class="ci-emoji">${it.emoji}</div>
      <div class="ci-info">
        <div class="ci-name">${it.name}</div>
        <div class="ci-price">${fmt(it.price)} / pcs</div>
      </div>
      <div class="ci-qty">
        <button class="qty-btn" onclick="changeQty(${it.id}, -1)">−</button>
        <span class="qty-num">${it.qty}</span>
        <button class="qty-btn" onclick="changeQty(${it.id}, 1)">+</button>
      </div>
      <button class="remove-btn" onclick="removeItem(${it.id})">
        <i class="ti ti-x"></i>
      </button>
    </div>
  `).join("");
}

// =============================================
//   AKSI KERANJANG
// =============================================

function addToCart(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;

  if (cart[id]) {
    if (cart[id].qty >= p.stock) return;
    cart[id].qty++;
  } else {
    cart[id] = { ...p, qty: 1 };
  }

  renderCart();
  updateTotals();
}

function changeQty(id, delta) {
  if (!cart[id]) return;
  const newQty = cart[id].qty + delta;
  const maxStock = PRODUCTS.find(x => x.id === id)?.stock || 99;

  if (newQty < 1) {
    delete cart[id];
  } else if (newQty > maxStock) {
    cart[id].qty = maxStock;
  } else {
    cart[id].qty = newQty;
  }

  renderCart();
  updateTotals();
}

function removeItem(id) {
  delete cart[id];
  renderCart();
  updateTotals();
}

function clearCart() {
  cart = {};
  discPct = 0;
  document.getElementById("disc-input").value = "";
  renderCart();
  updateTotals();
}

// =============================================
//   KALKULASI TOTAL
// =============================================

function getSubtotal() {
  return Object.values(cart).reduce((s, i) => s + i.price * i.qty, 0);
}

function updateTotals() {
  const sub   = getSubtotal();
  const disc  = sub * discPct / 100;
  const total = sub - disc;

  document.getElementById("subtotal-val").textContent = fmt(sub);
  document.getElementById("disc-val").textContent     = "- " + fmt(disc);
  document.getElementById("total-val").textContent    = fmt(total);
}

function applyDisc() {
  const v = parseFloat(document.getElementById("disc-input").value) || 0;
  discPct = Math.min(Math.max(v, 0), 100);
  updateTotals();
}

// =============================================
//   MODAL CHECKOUT
// =============================================

function openCheckout() {
  const sub   = getSubtotal();
  const disc  = sub * discPct / 100;
  const total = sub - disc;
  const items = Object.values(cart);

  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";

  overlay.innerHTML = `
    <div class="modal">
      <h3><i class="ti ti-receipt"></i> Konfirmasi Pembayaran</h3>
      <p class="sub">Pilih metode pembayaran</p>

      <div class="payment-opts">
        <button class="pay-opt active" id="pay-cash"     onclick="selectPay('cash')">
          <i class="ti ti-cash"></i> Tunai
        </button>
        <button class="pay-opt"        id="pay-transfer" onclick="selectPay('transfer')">
          <i class="ti ti-building-bank"></i> Transfer
        </button>
        <button class="pay-opt"        id="pay-qris"     onclick="selectPay('qris')">
          <i class="ti ti-qrcode"></i> QRIS
        </button>
      </div>

      <div id="cash-section">
        <input
          type="number"
          class="cash-input"
          placeholder="Uang diterima (Rp)"
          id="cash-given-input"
          oninput="calcChange(${total})"
        >
        <div class="change-row" id="change-row">
          <span>Kembalian</span>
          <span id="change-val">Rp 0</span>
        </div>
      </div>

      ${items.map(it => `
        <div class="receipt-row">
          <span>${it.emoji} ${it.name} x${it.qty}</span>
          <span>${fmt(it.price * it.qty)}</span>
        </div>
      `).join("")}

      ${discPct > 0 ? `
        <div class="receipt-row">
          <span>Diskon ${discPct}%</span>
          <span style="color:#16a34a">- ${fmt(disc)}</span>
        </div>
      ` : ""}

      <div class="receipt-total">
        <span>Total</span>
        <span>${fmt(total)}</span>
      </div>

      <div class="modal-actions">
        <button class="modal-btn secondary" onclick="closeModal()">Batal</button>
        <button class="modal-btn primary"   onclick="finishTx(${total})">
          <i class="ti ti-check"></i> Selesaikan
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  payMethod = "cash";
}

function closeModal() {
  document.querySelector(".modal-overlay")?.remove();
}

function selectPay(method) {
  payMethod = method;

  ["cash", "transfer", "qris"].forEach(m => {
    const el = document.getElementById("pay-" + m);
    if (el) el.classList.toggle("active", m === method);
  });

  const cs = document.getElementById("cash-section");
  if (cs) cs.style.display = method === "cash" ? "block" : "none";
}

function calcChange(total) {
  const given  = parseFloat(document.getElementById("cash-given-input").value) || 0;
  const change = given - total;
  const el     = document.getElementById("change-val");
  const row    = document.getElementById("change-row");

  if (el) {
    el.textContent    = fmt(Math.max(change, 0));
    el.style.color    = change >= 0 ? "#16a34a" : "#ef4444";
  }
  if (row) {
    row.style.background = change >= 0 ? "#dcfce7" : "#fee2e2";
  }
}

function finishTx(total) {
  if (payMethod === "cash") {
    const given = parseFloat(document.getElementById("cash-given-input")?.value) || 0;
    if (given < total) {
      alert("Uang tidak cukup!");
      return;
    }
  }

  saveTransaction(total);
  closeModal();
  showSuccess(total);
  clearCart();
}

function saveTransaction(total) {
  const session  = getSession ? getSession() : null;
  const sub      = getSubtotal();
  const disc     = sub * discPct / 100;
  const items    = Object.values(cart).map(i => ({
    id: i.id, name: i.name, emoji: i.emoji,
    price: i.price, qty: i.qty, subtotal: i.price * i.qty
  }));

  const trx = {
    id:        "TRX-" + Date.now(),
    tanggal:   new Date().toISOString(),
    kasir:     session ? session.nama : "Kasir",
    items,
    subtotal:  sub,
    diskon:    disc,
    discPct,
    total,
    metode:    payMethod,
  };

  const existing = JSON.parse(localStorage.getItem("tokoku_transaksi") || "[]");
  existing.push(trx);
  localStorage.setItem("tokoku_transaksi", JSON.stringify(existing));
}

function showSuccess(total) {
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";

  overlay.innerHTML = `
    <div class="modal" style="text-align:center">
      <div style="font-size:52px; margin-bottom:12px">✅</div>
      <h3>Transaksi Berhasil!</h3>
      <p class="sub">Total dibayar: ${fmt(total)}</p>
      <p style="font-size:12px; color:#aaa; margin-bottom:20px">Terima kasih sudah berbelanja!</p>
      <button class="modal-btn primary" style="width:100%" onclick="closeModal()">
        Transaksi Baru
      </button>
    </div>
  `;

  document.body.appendChild(overlay);
}

// =============================================
//   EVENT LISTENER
// =============================================

document.getElementById("search-input").addEventListener("input", e => {
  searchQ = e.target.value;
  renderProducts();
});

document.getElementById("sort-select").addEventListener("change", e => {
  sortBy = e.target.value;
  renderProducts();
});

// ---------- Init ----------
renderCats();
renderProducts();
renderCart();
updateTotals();
