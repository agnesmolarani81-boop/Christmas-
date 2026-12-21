// ===== BOLEH DIEDIT =====
const MESSAGE = "Merry Christmas, my favorite person. Thank you for being part of my little world. Here's a tiny collection of our memories. ♡";
const DEFAULT_PHOTOS = ["foto1.jpg", "foto2.jpg", "foto3.jpg"]; // opsional
// ========================

const $ = id => document.getElementById(id);
const preview = $("preview"), out = $("out"), music = $("music");
const photos = [0, 1, 2].map(() => ({ img: null, zoom: 1, x: 0, y: 0 }));
const BOXES = [[132, 140, 704, 716], [132, 986, 704, 628], [132, 1740, 704, 660]];
const template = new Image();
template.onload = () => draw();
template.src = "template.png";

function draw() {
  const c = preview.getContext("2d");
  c.clearRect(0, 0, preview.width, preview.height);
  photos.forEach((p, i) => {
    const [x, y, w, h] = BOXES[i];
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = "#d9382f"; c.fillRect(x, y, w, h);
    if (p.img) {
      const s = Math.max(w / p.img.width, h / p.img.height) * p.zoom;
      const dw = p.img.width * s, dh = p.img.height * s;
      c.drawImage(p.img, x + (w - dw) / 2 + p.x * Math.abs(dw - w) / 2,
        y + (h - dh) / 2 + p.y * Math.abs(dh - h) / 2, dw, dh);
    } else {
      c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "56px serif";
      c.fillText("Foto " + (i + 1), x + w / 2, y + h / 2);
    }
    c.restore();
  });
  if (template.complete) c.drawImage(template, 0, 0);
}

function load(i, src, isFile) {
  const img = new Image();
  img.onload = () => {
    Object.assign(photos[i], { img, zoom: 1, x: 0, y: 0 });
    $("slots").children[i].querySelectorAll("[data-k]").forEach(r => r.value = photos[i][r.dataset.k]);
    draw();
    if (isFile) URL.revokeObjectURL(src);
  };
  img.onerror = () => { if (isFile) alert("Foto ini tidak bisa dibuka. Coba format JPG atau PNG."); };
  img.src = src;
}
const loadFile = (i, f) => f && load(i, URL.createObjectURL(f), true);

photos.forEach((p, i) => {
  const d = document.createElement("div");
  d.className = "slotrow";
  const range = (name, k, min, max, v) => `<label>${name}<input type="range" data-k="${k}" min="${min}" max="${max}" step="0.01" value="${v}"></label>`;
  d.innerHTML = `<label class="btn">Ganti foto ${i + 1}<input type="file" accept="image/*" hidden></label>`
    + range("Zoom", "zoom", .5, 3, 1) + range("Geser ↔", "x", -1, 1, 0) + range("Geser ↕", "y", -1, 1, 0);
  d.querySelector("[type=file]").onchange = e => loadFile(i, e.target.files[0]);
  d.oninput = e => { if (e.target.dataset.k) { p[e.target.dataset.k] = +e.target.value; draw(); } };
  $("slots").append(d);
  load(i, DEFAULT_PHOTOS[i]);
});
$("all").onchange = e => [...e.target.files].slice(0, 3).forEach((f, i) => loadFile(i, f));

// Gerak kertas mengikuti video: 8 dorongan, mulai detik 1,2, tiap 1,2 detik
$("print").onclick = () => {
  if (printing) return;
  if (photos.some(p => !p.img) && !confirm("Masih ada foto kosong. Tetap cetak?")) return;
  printing = true;
  draw();
  const c = out.getContext("2d");
  c.clearRect(0, 0, out.width, out.height);
  c.drawImage(preview, 0, 0);
  $("print").disabled = true; $("result").hidden = true; $("see").hidden = true;
  $("flip").classList.remove("flipped");
  out.style.transform = "translateY(-101%)";
  document.querySelector(".stage").scrollIntoView({ behavior: "smooth" });
  music.currentTime = 0;
  playMusic();
  const start = performance.now();
  function tick() {
    const t = !music.paused && music.currentTime < 12 ? music.currentTime : (performance.now() - start) / 1000;
    const k = Math.max(0, (t - 1.2) / 1.2), n = Math.floor(k);
    const p = Math.min(1, (n + Math.min(1, (k - n) / .42)) / 8);
    out.style.transform = `translateY(${-101 * (1 - p)}%)`;
    if (t < 10.3) return requestAnimationFrame(tick);
    out.style.transform = "none";
    $("front").src = out.toDataURL();
    $("message").textContent = MESSAGE;
    $("result").hidden = false; $("see").hidden = false;
    $("print").disabled = false;
    printing = false;
    setTimeout(() => $("flip").classList.add("flipped"), 2000);
  }
  requestAnimationFrame(tick);
};
$("again").onclick = () => { $("result").hidden = true; $("print").click(); };
$("turn").onclick = () => $("flip").classList.toggle("flipped");
$("close").onclick = () => $("result").hidden = true;
$("see").onclick = () => $("result").hidden = false;
$("download").onclick = () => out.toBlob(blob => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "christmas-photostrip.png";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}, "image/png");

function playMusic() {
  music.volume = $("volume").value;
  music.play().then(() => $("toggle").textContent = "Pause musik")
    .catch(() => $("toggle").textContent = "Play musik");
}
$("open").onclick = () => {
  playMusic();
  $("intro").classList.add("bye");
  setTimeout(() => { $("intro").hidden = true; $("booth").hidden = false; }, 700);
};
$("toggle").onclick = () => {
  if (music.paused) playMusic();
  else { music.pause(); $("toggle").textContent = "Play musik"; }
};
$("volume").oninput = e => music.volume = e.target.value;
draw();
