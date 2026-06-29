// =============================================
//   TokoKu — Auth & Session
//   auth.js
// =============================================

// ---------- Data User ----------
const USERS = [
  { username: "admin",  password: "admin123", role: "admin",  nama: "Administrator" },
  { username: "owner",  password: "owner123", role: "owner",  nama: "Budi Santoso"  },
  { username: "kasir1", password: "kasir123", role: "kasir",  nama: "Siti Rahayu"  },
  { username: "kasir2", password: "kasir123", role: "kasir",  nama: "Andi Pratama"  },
];

// ---------- Fungsi Login ----------
function doLogin() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const errorMsg = document.getElementById("error-msg");

  if (!username || !password) {
    showError("Username dan password tidak boleh kosong.");
    return;
  }

  const user = USERS.find(u => u.username === username && u.password === password);

  if (!user) {
    showError("Username atau password salah.");
    // Goyangkan input
    document.getElementById("username").style.borderColor = "#ef4444";
    document.getElementById("password").style.borderColor = "#ef4444";
    setTimeout(() => {
      document.getElementById("username").style.borderColor = "";
      document.getElementById("password").style.borderColor = "";
    }, 2000);
    return;
  }

  // Simpan session
  const session = {
    username: user.username,
    nama:     user.nama,
    role:     user.role,
    loginAt:  new Date().toISOString(),
  };
  sessionStorage.setItem("tokoku_session", JSON.stringify(session));

  // Redirect ke dashboard
  window.location.href = "dashboard.html";
}

// ---------- Fungsi Logout ----------
function doLogout() {
  sessionStorage.removeItem("tokoku_session");
  window.location.href = "login.html";
}

// ---------- Ambil Session ----------
function getSession() {
  return JSON.parse(sessionStorage.getItem("tokoku_session") || "null");
}

// ---------- Guard: Wajib Login ----------
function requireLogin() {
  const session = getSession();
  if (!session) {
    window.location.href = "login.html";
    return null;
  }
  return session;
}

// ---------- Guard: Khusus Role Tertentu ----------
function requireRole(allowedRoles) {
  const session = requireLogin();
  if (!session) return null;
  if (!allowedRoles.includes(session.role)) {
    alert("Akses ditolak. Halaman ini hanya untuk: " + allowedRoles.join(", "));
    window.location.href = "dashboard.html";
    return null;
  }
  return session;
}

// ---------- Helper ----------
function showError(msg) {
  const el   = document.getElementById("error-msg");
  const text = document.getElementById("error-text");
  if (el && text) {
    text.textContent = msg;
    el.style.display = "flex";
  }
}

function togglePassword() {
  const input = document.getElementById("password");
  const icon  = document.getElementById("pw-icon");
  if (input.type === "password") {
    input.type    = "text";
    icon.className = "ti ti-eye-off";
  } else {
    input.type    = "password";
    icon.className = "ti ti-eye";
  }
}

function getRoleBadge(role) {
  const map = {
    admin: { label: "Admin",  color: "#92400e", bg: "#fef3c7" },
    owner: { label: "Owner",  color: "#6b21a8", bg: "#f3e8ff" },
    kasir: { label: "Kasir",  color: "#1e40af", bg: "#dbeafe" },
  };
  const r = map[role] || { label: role, color: "#555", bg: "#eee" };
  return `<span style="
    display:inline-block;
    padding:2px 10px;
    border-radius:99px;
    font-size:12px;
    font-weight:600;
    background:${r.bg};
    color:${r.color};
  ">${r.label}</span>`;
}
