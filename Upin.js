import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, doc, onSnapshot, runTransaction } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig), auth = getAuth(app), db = getFirestore(app);
const $ = id => document.getElementById(id);

/* Samakan dengan CONFIG di index.html */
const HARI = [
  { id: "sel", nama: "Selasa 15 Des", sesi: ["10.30", "11.40", "13.35"] },
  { id: "rab", nama: "Rabu 16 Des",   sesi: ["08.35", "10.00", "11.10", "13.00", "14.10"] },
  { id: "kam", nama: "Kamis 17 Des",  sesi: ["08.35", "10.00", "11.10", "13.00", "14.10"] }
];
const PAKET = {
  hemat:    { nama: "Paket Hemat",    harga: 5000,  tiket: 1 },
  kenyang:  { nama: "Paket Kenyang",  harga: 10000, tiket: 1 },
  supreme:  { nama: "Paket Supreme",  harga: 15000, tiket: 1 },
  romantis: { nama: "Paket Romantis", harga: 18000, tiket: 2 }
};
const TAMBAHAN_VIP = 2000;

const SESI = HARI.flatMap(h => h.sesi.map((jam, i) => ({ id: `${h.id}-${i + 1}`, nama: `${h.nama}, ${jam} WIB` })));
const namaSesi = id => SESI.find(s => s.id === id)?.nama || id;
const LABEL = { menunggu: "Menunggu bayar", bukti: "Bukti masuk", lunas: "Lunas", ditolak: "Ditolak" };
const rp = n => "Rp " + Number(n).toLocaleString("id-ID");
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const waNum = n => { n = String(n).replace(/\D/g, ""); return n.startsWith("0") ? "62" + n.slice(1) : n; };
const harga = o => {
  const p = PAKET[o.paket];
  if (!p || o.seats.length % p.tiket) return null;
  return o.seats.length / p.tiket * p.harga + o.seats.filter(s => s[0] === "D").length * TAMBAHAN_VIP;
};

let orders = [], seats = {}, proofs = {}, view = "orders", filter = "semua", unsubs = [];
const status = o => o.status === "menunggu" && proofs[o.secret] ? "bukti" : o.status;
const ownsAll = o => o.seats.every(s => seats[`${o.s}-${s}`]?.oid === o.id);

/* ---------- Login ---------- */
$("loginBtn").onclick = () => signInWithPopup(auth, new GoogleAuthProvider())
  .catch(e => $("err").textContent = "Gagal masuk: " + e.code);
$("logout").onclick = () => signOut(auth);

onAuthStateChanged(auth, user => {
  unsubs.forEach(u => u()); unsubs = []; orders = []; seats = {}; proofs = {};
  $("logout").hidden = !user; $("login").hidden = !!user; $("app").hidden = !user;
  if (!user) return;
  $("err").textContent = "";
  const gagal = e => {
    $("login").hidden = false; $("app").hidden = true;
    $("err").textContent = e.code === "permission-denied"
      ? `${user.email} tidak punya akses. Cek email admin di Firestore Rules, lalu pastikan sudah di-Publish.`
      : "Gagal memuat data: " + e.code;
  };
  const listen = (name, cb) => unsubs.push(onSnapshot(collection(db, name), s => { cb(s); render(); }, gagal));
  listen("fz_orders", s => orders = s.docs.map(d => ({ ...d.data(), id: d.id }))
    .sort((a, b) => (b.at?.seconds || 0) - (a.at?.seconds || 0)));
  listen("fz_seats", s => seats = Object.fromEntries(s.docs.map(d => [d.id, d.data()])));
  listen("fz_proofs", s => proofs = Object.fromEntries(s.docs.map(d => [d.id, d.data()])));
});

/* ---------- Tampilan ---------- */
const options = (el, first) => el.innerHTML = (first ? `<option value="">${first}</option>` : "") +
  SESI.map(s => `<option value="${s.id}">${s.nama}</option>`).join("");
options($("fSesi"), "Semua sesi"); options($("mSesi"));

const tabs = (el, items, active, key) => el.innerHTML = items.map(([k, t]) =>
  `<button type="button" data-${key}="${k}" aria-pressed="${k === active}">${t}</button>`).join("");

function render(){
  const count = k => orders.filter(o => status(o) === k).length;
  const lunas = orders.filter(o => o.status === "lunas");
  $("stats").innerHTML = [
    [count("bukti"), "Bukti perlu dicek"],
    [count("menunggu"), "Menunggu bayar"],
    [lunas.reduce((a, o) => a + o.seats.length, 0), "Tiket lunas"],
    [rp(lunas.reduce((a, o) => a + o.total, 0)), "Pemasukan lunas"]
  ].map(([n, t]) => `<div class="stat"><b>${n}</b><span>${t}</span></div>`).join("");
  tabs($("views"), [["orders", "Pesanan"], ["map", "Denah kursi"]], view, "view");
  $("vOrders").hidden = view !== "orders"; $("vMap").hidden = view !== "map";
  tabs($("filters"), [["semua", `Semua (${orders.length})`], ...Object.keys(LABEL).map(k => [k, `${LABEL[k]} (${count(k)})`])], filter, "filter");
  renderList(); renderMap();
}

function renderList(){
  const q = $("q").value.trim().toLowerCase(), sesi = $("fSesi").value;
  const rows = orders.filter(o =>
    (filter === "semua" || status(o) === filter) && (!sesi || o.s === sesi) &&
    [o.id, o.nama, o.kelas, o.wa, o.seats.join(" ")].join(" ").toLowerCase().includes(q));

  $("list").innerHTML = rows.length ? rows.map(o => {
    const st = status(o), paket = PAKET[o.paket]?.nama || o.paket;
    const waktu = o.at?.toDate ? o.at.toDate().toLocaleString("id-ID", { dateStyle: "short", timeStyle: "short" }) : "-";
    const pesan = encodeURIComponent(`Halo ${o.nama}, ini panitia Forza Tiket Film. Pesanan ${o.id}: kursi ${o.seats.join(", ")}, ${namaSesi(o.s)}, ${paket}, total ${rp(o.total)}.`);
    const btn = (a, cls, t) => `<button class="${cls}" data-act="${a}" data-id="${esc(o.id)}">${t}</button>`;
    return `<article class="card">
      <div class="top"><span class="code">${esc(o.id)}</span><span class="tag ${st}">${LABEL[st]}</span></div>
      <div><b>${esc(o.nama)}</b> · ${esc(o.kelas)}<div class="meta">${esc(o.wa)} · dipesan ${waktu}</div></div>
      <div>${esc(namaSesi(o.s))}<br>Kursi <b>${esc(o.seats.join(", "))}</b> · ${esc(paket)}<br><b>${rp(o.total)}</b></div>
      ${o.catatan ? `<div class="meta">Catatan: ${esc(o.catatan)}</div>` : ""}
      ${harga(o) !== o.total ? `<div class="alert">Total tidak sesuai harga (seharusnya ${harga(o) === null ? "jumlah kursi salah" : rp(harga(o))}).</div>` : ""}
      ${o.status !== "ditolak" && !ownsAll(o) ? `<div class="alert">Kursi tidak terkunci atas pesanan ini.</div>` : ""}
      ${proofs[o.secret] ? `<img class="proof" data-zoom="${esc(o.id)}" alt="Bukti bayar">` : ""}
      <div class="acts">
        <a class="btn" target="_blank" rel="noopener" href="https://wa.me/${waNum(o.wa)}?text=${pesan}">WhatsApp</a>
        ${o.status === "menunggu" ? btn("lunas", "green", "Tandai lunas") + btn("tolak", "red", "Tolak") : ""}
        ${o.status === "lunas" ? btn("tolak", "red", "Batalkan") : ""}
        ${o.status === "ditolak" ? btn("hapus", "red", "Hapus") : ""}
      </div>
    </article>`;
  }).join("") : `<p class="meta">Belum ada pesanan.</p>`;

  // Gambar dipasang lewat properti, bukan HTML, agar aman
  $("list").querySelectorAll("[data-zoom]").forEach(img =>
    img.src = proofs[orders.find(o => o.id === img.dataset.zoom).secret].img);
}

function renderMap(){
  const k = $("mSesi").value;
  $("map").innerHTML = [["C", "Baris C"], ["D", "Lesehan VIP (D)"], ["A", "Baris A"], ["B", "Baris B"]].map(([r, t]) =>
    `<h3>${t}</h3>` + [1, 2, 3, 4].map(n => {
      const id = r + n, seat = seats[`${k}-${id}`], o = seat && orders.find(x => x.id === seat.oid);
      const cls = seat ? (seat.oid === "admin" ? "block" : o?.status === "lunas" ? "paid" : "held") : r === "D" ? "vip" : "";
      const who = seat ? (seat.oid === "admin" ? "Blokir" : o?.nama || "?") : "";
      return `<button type="button" class="seat ${cls}" data-seat="${id}">${id}<small>${esc(who)}</small></button>`;
    }).join("")).join("");
}

/* ---------- Aksi ---------- */
async function aksi(act, o){
  const ref = doc(db, "fz_orders", o.id);
  const tanya = { lunas: `Tandai ${o.id} (${o.nama}) lunas?`, tolak: `Kursi ${o.seats.join(", ")} akan dikosongkan. Lanjut?`, hapus: "Hapus data pesanan ini?" };
  if (!confirm(tanya[act])) return;
  await runTransaction(db, async tx => {
    const refs = o.seats.map(s => doc(db, "fz_seats", `${o.s}-${s}`));
    const snaps = await Promise.all(refs.map(r => tx.get(r)));
    const mine = snaps.map(s => s.exists() && s.data().oid === o.id);
    if (act === "lunas"){
      if (mine.includes(false)) throw new Error("Kursi tidak terkunci atas pesanan ini. Tolak pesanan ini.");
      tx.update(ref, { status: "lunas" });
      return;
    }
    refs.forEach((r, i) => { if (mine[i]) tx.delete(r); });   // jangan hapus kursi milik orang lain
    if (act === "tolak") tx.update(ref, { status: "ditolak" });
    else { tx.delete(ref); tx.delete(doc(db, "fz_proofs", o.secret)); }
  });
}

async function blokir(id){
  const k = $("mSesi").value, key = `${k}-${id}`, cur = seats[key];
  if (cur && cur.oid !== "admin"){          // sudah dipesan: buka pesanannya
    view = "orders"; filter = "semua"; $("fSesi").value = ""; $("q").value = cur.oid; render();
    return;
  }
  if (!confirm(cur ? `Buka blokir kursi ${id}?` : `Blokir kursi ${id}?`)) return;
  const ref = doc(db, "fz_seats", key);
  await runTransaction(db, async tx => {
    const snap = await tx.get(ref);
    if (snap.exists() && snap.data().oid !== "admin") throw new Error("Kursi baru saja dipesan pembeli.");
    if (cur) tx.delete(ref); else tx.set(ref, { s: k, seat: id, oid: "admin" });
  });
}

document.addEventListener("click", async e => {
  const d = e.target.closest("[data-view],[data-filter],[data-act],[data-seat],[data-zoom]")?.dataset;
  if (!d) return;
  try {
    if (d.view){ view = d.view; render(); }
    else if (d.filter){ filter = d.filter; render(); }
    else if (d.zoom){ $("zoomImg").src = e.target.src; $("zoom").hidden = false; }
    else if (d.act) await aksi(d.act, orders.find(o => o.id === d.id));
    else if (d.seat) await blokir(d.seat);
  } catch(err){ alert("Gagal: " + (err.code || err.message)); }
});
$("zoom").onclick = () => $("zoom").hidden = true;
$("q").oninput = renderList;
$("fSesi").onchange = renderList;
$("mSesi").onchange = renderMap;

$("csv").onclick = () => {
  const cell = v => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const rows = [["Kode", "Nama", "Kelas", "WA", "Jadwal", "Kursi", "Paket", "Total", "Status", "Catatan"],
    ...orders.map(o => [o.id, o.nama, o.kelas, o.wa, namaSesi(o.s), o.seats.join(" "), PAKET[o.paket]?.nama, o.total, LABEL[status(o)], o.catatan])];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + rows.map(r => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
  a.download = "pesanan-mafia-kawe.csv"; a.click();
};
