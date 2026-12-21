const enchants = [
  { name: "Sharpness", max: 5, for: "Sword, Axe" },
  { name: "Efficiency", max: 5, for: "Pickaxe, Axe, Shovel" },
  { name: "Unbreaking", max: 3, for: "Universal" },
  { name: "Mending", max: 1, for: "Universal" },
  { name: "Fortune", max: 3, for: "Pickaxe, Axe, Shovel " },
  { name: "Silk Touch", max: 1, for: "Tools" },
  { name: "Protection", max: 4, for: "Armor" },
  { name: "Power", max: 5, for: "Bow" },
  { name: "Infinity", max: 1, for: "Bow" },
];

const isiTabel = document.getElementById("isi-tabel");
const cari = document.getElementById("cari");

function tampilkan(daftar) {
  isiTabel.innerHTML = "";
  for (const e of daftar) {
    isiTabel.innerHTML += `
     <tr>
       <td>${e.name}</td>
       <td>${e.max}</td>
       <td>${e.for}</td>
     </tr>`;
  }
}

cari.addEventListener("input", function () {
  const kata = cari.value.toLowerCase();
  const hasil = enchants.filter(function (e) {
    return (e.name + e.for).toLowerCase().includes(kata);
  });
  tampilkan(hasil);
});

tampilkan(enchants);

const inputX = document.getElementById("x");
const inputY = document.getElementById("y");
const inputZ = document.getElementById("z");
const hasilCoords = document.getElementById("hasil-coords");

function hitungKoordinat() {
  const x = Number(inputX.value);
  const y = inputY.value;
  const z = Number(inputZ.value);

  const netherX = Math.floor(x / 8);
  const netherZ = Math.floor(z / 8);
  const overX = x * 8;
  const overZ = z * 8;
  const chunkX = Math.floor(x / 16);
  const chunkZ = Math.floor(z / 16);

  hasilCoords.innerHTML = `
    <p>Nether: <b>${netherX}, ${y}, ${netherZ}</b></p>
    <p>Overworld: <b>${overX}, ${y}, ${overZ}</b></p>
    <p>Chunk: <b>${chunkX}, ${chunkZ}</b></p>
  `;
}

inputX.addEventListener("input", hitungKoordinat);
inputY.addEventListener("input", hitungKoordinat);
inputZ.addEventListener("input", hitungKoordinat);

const wpName = document.getElementById("wp-name");
const wpX = document.getElementById("wp-x");
const wpY = document.getElementById("wp-y");
const wpZ = document.getElementById("wp-z");
const wpDim = document.getElementById("wp-dim");
const wpList = document.getElementById("wp-list");

let waypoints = JSON.parse(localStorage.getItem("waypoints")) || [];

function simpanWaypoint() {
  localStorage.setItem("waypoints", JSON.stringify(waypoints));
}

function tampilkanWaypoint() {
  wpList.innerHTML = "";
  waypoints.forEach(function (w, i) {
    let info = "";
    if (w.dim === "Overworld") {
      info = ` → Nether: ${Math.floor(w.x / 8)}, ${w.y}, ${Math.floor(w.z / 8)}`;
    } else if (w.dim === "Nether") {
      info = ` → Overworld: ${w.x * 8}, ${w.y}, ${w.z * 8}`;
    }
    wpList.innerHTML += `
      <li>
        <b>${w.name}</b> (${w.dim}): ${w.x}, ${w.y}, ${w.z}${info}
        <button onclick="hapusWaypoint(${i})">Delete</button>
      </li>`;
  });
}

function hapusWaypoint(i) {
  waypoints.splice(i, 1);
  simpanWaypoint();
  tampilkanWaypoint();
}

document.getElementById("wp-add").addEventListener("click", function () {
  if (wpName.value.trim() === "") return;
  waypoints.push({
    name: wpName.value.trim(),
    x: Number(wpX.value),
    y: Number(wpY.value),
    z: Number(wpZ.value),
    dim: wpDim.value,
  });
  simpanWaypoint();
  tampilkanWaypoint();
  wpName.value = "";
});

tampilkanWaypoint();

function bacaSeed(teks) {
  teks = teks.trim();
  if (/^-?\d+$/.test(teks)) {
    return BigInt.asIntN(64, BigInt(teks));
  }
  let h = 0;
  for (const c of teks) {
    h = (Math.imul(31, h) + c.charCodeAt(0)) | 0;
  }
  return BigInt(h);
}

const MASK = (1n << 48n) - 1n;
const MUL = 0x5deece66dn;

function isSlimeChunk(seed, cx, cz) {
  let s =
    seed +
    BigInt(Math.imul(Math.imul(cx, cx), 0x4c1906)) +
    BigInt(Math.imul(cx, 0x5ac0db)) +
    BigInt(Math.imul(cz, cz)) * 0x4307a7n +
    BigInt(Math.imul(cz, 0x5f24f));
  s = BigInt.asIntN(64, s) ^ 0x3ad8025fn;

  let r = (s ^ MUL) & MASK;
  while (true) {
    r = (r * MUL + 0xbn) & MASK;
    const bits = Number(r >> 17n);
    const v = bits % 10;
    if (bits - v + 9 <= 2147483647) return v === 0;
  }
}

const slSeed = document.getElementById("sl-seed");
const slX = document.getElementById("sl-x");
const slZ = document.getElementById("sl-z");
const slInfo = document.getElementById("sl-info");
const canvas = document.getElementById("sl-canvas");
const ctx = canvas.getContext("2d");

function gambarSlime() {
  const seed = bacaSeed(slSeed.value || "0");
  const tengahX = Math.floor((Number(slX.value) || 0) / 16);
  const tengahZ = Math.floor((Number(slZ.value) || 0) / 16);
  const n = 33;
  const ukuran = 12;
  const setengah = Math.floor(n / 2);

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const cx = tengahX - setengah + i;
      const cz = tengahZ - setengah + j;
      ctx.fillStyle = isSlimeChunk(seed, cx, cz) ? "#5ec13b" : "#cccccc";
      ctx.fillRect(i * ukuran, j * ukuran, ukuran - 1, ukuran - 1);
    }
  }

  ctx.strokeStyle = "red";
  ctx.lineWidth = 2;
  ctx.strokeRect(setengah * ukuran, setengah * ukuran, ukuran - 1, ukuran - 1);

  slInfo.textContent =
    `Chunk (${tengahX}, ${tengahZ}): ` +
    (isSlimeChunk(seed, tengahX, tengahZ)
      ? "it's slime chunk ✅"
      : "it's not a slime chunk ❌");
}

document.getElementById("sl-go").addEventListener("click", gambarSlime);

const temaBtn = document.getElementById("tema-btn");

function setTema(tema) {
  document.body.dataset.tema = tema;
  localStorage.setItem("tema", tema);
}

const tersimpan = localStorage.getItem("tema");
const preferensi = window.matchMedia("(prefers-color-scheme: light)").matches
  ? "terang"
  : "gelap";
setTema(tersimpan || preferensi);

temaBtn.addEventListener("click", function () {
  setTema(document.body.dataset.tema === "gelap" ? "terang" : "gelap");
});
