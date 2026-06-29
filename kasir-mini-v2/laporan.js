// =============================================
//   TokoKu — Laporan Penjualan
//   laporan.js
// =============================================

const fmt = n => "Rp " + Math.round(n).toLocaleString("id-ID");
let chartInstance = null;

// ---------- Ambil Data ----------
function getAllTrx() {
  return JSON.parse(localStorage.getItem("tokoku_transaksi") || "[]");
}

function getFilteredTrx() {
  const range  = document.getElementById("filter-range").value;
  const all    = getAllTrx();
  const now    = new Date();

  return all.filter(t => {
    const tgl = new Date(t.tanggal);
    if (range === "hari")   return tgl.toDateString() === now.toDateString();
    if (range === "minggu") return (now - tgl) <= 7  * 24 * 60 * 60 * 1000;
    if (range === "bulan")  return (now - tgl) <= 30 * 24 * 60 * 60 * 1000;
    return true; // semua
  });
}

// ---------- Render Semua ----------
function renderAll() {
  const trx = getFilteredTrx();
  renderStats(trx);
  renderChart(trx);
  renderTopProducts(trx);
  renderTable();
}

// ---------- Statistik ----------
function renderStats(trx) {
  const totalPendapatan = trx.reduce((s, t) => s + t.total, 0);
  const totalDiskon     = trx.reduce((s, t) => s + t.diskon, 0);
  const totalItem       = trx.reduce((s, t) => s + t.items.reduce((si, i) => si + i.qty, 0), 0);
  const rataPerTrx      = trx.length ? totalPendapatan / trx.length : 0;

  const STATS = [
    { icon: "ti-receipt",    color: "blue",   label: "Total Transaksi",    value: trx.length + " trx"  },
    { icon: "ti-cash",       color: "green",  label: "Total Pendapatan",   value: fmt(totalPendapatan)  },
    { icon: "ti-packages",   color: "amber",  label: "Item Terjual",       value: totalItem + " pcs"   },
    { icon: "ti-tag",        color: "purple", label: "Total Diskon",       value: fmt(totalDiskon)      },
    { icon: "ti-chart-line", color: "blue",   label: "Rata-rata / Transaksi", value: fmt(rataPerTrx)   },
  ];

  const colorMap = {
    blue:   "stat-icon blue",
    green:  "stat-icon green",
    amber:  "stat-icon amber",
    purple: "stat-icon purple",
  };

  document.getElementById("stats-grid").innerHTML = STATS.map(s => `
    <div class="stat-card">
      <div class="${colorMap[s.color]}"><i class="ti ${s.icon}"></i></div>
      <div class="stat-info">
        <p class="stat-label">${s.label}</p>
        <p class="stat-value" style="font-size:16px">${s.value}</p>
      </div>
    </div>
  `).join("");
}

// ---------- Grafik ----------
function renderChart(trx) {
  const canvas = document.getElementById("chart-pendapatan");
  const emptyEl = document.getElementById("chart-empty");

  if (!trx.length) {
    canvas.style.display = "none";
    emptyEl.style.display = "block";
    if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
    return;
  }

  canvas.style.display = "block";
  emptyEl.style.display = "none";

  // Kelompokkan per hari
  const perHari = {};
  trx.forEach(t => {
    const tgl = new Date(t.tanggal).toLocaleDateString("id-ID", { day:"2-digit", month:"short" });
    perHari[tgl] = (perHari[tgl] || 0) + t.total;
  });

  const labels = Object.keys(perHari);
  const data   = Object.values(perHari);

  if (chartInstance) chartInstance.destroy();

  chartInstance = new Chart(canvas, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        label: "Pendapatan (Rp)",
        data,
        backgroundColor: "rgba(59,130,246,0.15)",
        borderColor:     "#3b82f6",
        borderWidth: 2,
        borderRadius: 6,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => fmt(ctx.raw)
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: v => "Rp " + (v / 1000).toFixed(0) + "k"
          },
          grid: { color: "#f4f4f2" }
        },
        x: { grid: { display: false } }
      }
    }
  });
}

// ---------- Top Produk ----------
function renderTopProducts(trx) {
  const el = document.getElementById("top-products");

  if (!trx.length) {
    el.innerHTML = `<p class="no-top-product"><i class="ti ti-packages"></i><br>Belum ada data.</p>`;
    return;
  }

  // Hitung qty per produk
  const prodMap = {};
  trx.forEach(t => {
    t.items.forEach(i => {
      if (!prodMap[i.id]) prodMap[i.id] = { name: i.name, emoji: i.emoji, qty: 0, total: 0 };
      prodMap[i.id].qty   += i.qty;
      prodMap[i.id].total += i.subtotal;
    });
  });

  const sorted = Object.values(prodMap).sort((a, b) => b.qty - a.qty).slice(0, 7);
  const maxQty = sorted[0]?.qty || 1;
  const rankClass = ["gold", "silver", "bronze"];

  el.innerHTML = sorted.map((p, idx) => `
    <div class="top-product-item">
      <div class="tp-rank ${rankClass[idx] || ''}">${idx + 1}</div>
      <div class="tp-emoji">${p.emoji}</div>
      <div class="tp-info">
        <div class="tp-name">${p.name}</div>
        <div class="tp-sold">${p.qty} terjual</div>
      </div>
      <div class="tp-bar-wrap">
        <div class="tp-bar-bg">
          <div class="tp-bar-fill" style="width:${Math.round(p.qty / maxQty * 100)}%"></div>
        </div>
      </div>
      <div class="tp-total">${fmt(p.total)}</div>
    </div>
  `).join("");
}

// ---------- Tabel Transaksi ----------
function renderTable() {
  const tbody   = document.getElementById("trx-body");
  const emptyEl = document.getElementById("table-empty");
  const search  = document.getElementById("search-trx").value.toLowerCase();
  let   trx     = getFilteredTrx();

  if (search) {
    trx = trx.filter(t =>
      t.id.toLowerCase().includes(search) ||
      t.kasir.toLowerCase().includes(search)
    );
  }

  // Urutkan terbaru dulu
  trx = [...trx].sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

  if (!trx.length) {
    tbody.innerHTML = "";
    emptyEl.style.display = "flex";
    return;
  }

  emptyEl.style.display = "none";

  tbody.innerHTML = trx.map(t => {
    const tgl  = new Date(t.tanggal);
    const jam  = tgl.toLocaleTimeString("id-ID", { hour:"2-digit", minute:"2-digit" });
    const hari = tgl.toLocaleDateString("id-ID", { day:"2-digit", month:"short", year:"numeric" });
    const totalItem = t.items.reduce((s, i) => s + i.qty, 0);

    return `
      <tr>
        <td><span class="trx-id">${t.id}</span></td>
        <td>${hari} ${jam}</td>
        <td>${t.kasir}</td>
        <td>${totalItem} item</td>
        <td><span class="metode-badge ${t.metode}">${t.metode.toUpperCase()}</span></td>
        <td>${t.discPct > 0 ? t.discPct + "%" : "-"}</td>
        <td><strong>${fmt(t.total)}</strong></td>
        <td>
          <button class="detail-btn" onclick="showDetail('${t.id}')">
            <i class="ti ti-eye"></i> Detail
          </button>
        </td>
      </tr>
    `;
  }).join("");
}

// ---------- Modal Detail ----------
function showDetail(id) {
  const trx = getAllTrx().find(t => t.id === id);
  if (!trx) return;

  const tgl = new Date(trx.tanggal).toLocaleString("id-ID", {
    weekday: "long", year: "numeric", month: "long",
    day: "numeric", hour: "2-digit", minute: "2-digit"
  });

  document.getElementById("detail-box").innerHTML = `
    <h3><i class="ti ti-receipt"></i> Detail Transaksi</h3>
    <p class="sub">${trx.id} &bull; ${tgl}</p>
    <p class="sub">Kasir: <strong>${trx.kasir}</strong> &bull; Metode: <strong>${trx.metode.toUpperCase()}</strong></p>

    ${trx.items.map(i => `
      <div class="detail-item-row">
        <span>${i.emoji} ${i.name} <span style="color:#aaa">x${i.qty}</span></span>
        <span>${fmt(i.subtotal)}</span>
      </div>
    `).join("")}

    ${trx.discPct > 0 ? `
      <div class="detail-item-row">
        <span style="color:#16a34a">Diskon ${trx.discPct}%</span>
        <span style="color:#16a34a">- ${fmt(trx.diskon)}</span>
      </div>
    ` : ""}

    <div class="detail-total-row">
      <span>Total Bayar</span>
      <span>${fmt(trx.total)}</span>
    </div>

    <button class="modal-close-btn" onclick="closeDetail()">Tutup</button>
  `;

  document.getElementById("detail-modal").style.display = "flex";
}

function closeDetail(e) {
  if (!e || e.target === document.getElementById("detail-modal")) {
    document.getElementById("detail-modal").style.display = "none";
  }
}

// ---------- Hapus Data ----------
function konfirmasiHapus() {
  if (confirm("Yakin ingin menghapus SEMUA data transaksi? Tindakan ini tidak bisa dibatalkan.")) {
    localStorage.removeItem("tokoku_transaksi");
    renderAll();
  }
}
