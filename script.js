const MESSAGE = "Merry Christmas, my favorite person. Thank you for being part of my little world. Here's a tiny collection of our memories. ♡";

const $ = id => document.getElementById(id);
const out = $("out"), music = $("music");
let printing = false;
const ready = new Promise(ok => {
  const img = new Image();
  img.onload = () => ok(img);
  img.onerror = () => ok(null);
  img.src = "strip.webp";
});
let strip;
const draw = c => strip && c.drawImage(strip, 0, 0, out.width, out.height);

// batas bagian dari bawah: tulisan, foto 3, foto 2, foto 1
const PARTS = [0, .14, .41, .67, 1];

// Gerak kertas mengikuti video: 8 dorongan, mulai detik 1,2, tiap 1,2 detik
function print() {
  if (printing) return;
  printing = true;
  const c = out.getContext("2d");
  c.clearRect(0, 0, out.width, out.height);
  draw(c);
  $("result").hidden = true; $("see").hidden = true;
  $("flip").classList.remove("flipped");
  out.style.transform = "translateY(-101%)";
  document.querySelector(".stage").scrollIntoView({ behavior: "smooth" });
  music.currentTime = 0;
  playMusic();
  const start = performance.now();
  function tick() {
    const t = !music.paused && music.currentTime < 12 ? music.currentTime : (performance.now() - start) / 1000;
    const k = Math.max(0, (t - 1.2) / 1.2), n = Math.floor(k);
    const step = Math.min(8, n + Math.min(1, (k - n) / .6)); // 2 dorongan per bagian
    const i = Math.min(3, Math.floor(step / 2));
    const p = PARTS[i] + (PARTS[i + 1] - PARTS[i]) * (step - i * 2) / 2;
    out.style.transform = `translateY(${-101 * (1 - p)}%)`;
    if (t < 10.3) return requestAnimationFrame(tick);
    out.style.transform = "none";
    $("front").src = out.toDataURL();
    $("message").textContent = MESSAGE;
    $("result").hidden = false; $("see").hidden = false;
    printing = false;
  }
  requestAnimationFrame(tick);
}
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
// lagu kedua saat ucapan terbuka (file: ucapan.mp3)
const song = new Audio("ucapan.mp3");
song.loop = false;
music.loop = false; // suara mesin cukup sekali
$("toggle").hidden = true;
song.preload = "auto";
function stopSong() {
  if (song.paused) return;
  song.pause();
}
$("flip").onclick = () => {
  if (!$("flip").classList.toggle("flipped")) return stopSong();
  song.currentTime = 0;
  song.play().then(() => music.pause()).catch(() => {});
};
$("again").onclick = () => { stopSong(); $("result").hidden = true; print(); };
$("close").onclick = () => { stopSong(); $("result").hidden = true; };
$("see").onclick = () => $("result").hidden = false;
function playMusic() {
  music.play().then(() => $("toggle").textContent = "Pause musik")
    .catch(() => $("toggle").textContent = "Play musik");
}
$("toggle").onclick = () => {
  if (!song.paused) song.pause();
  else if (music.paused) playMusic();
  else { music.pause(); $("toggle").textContent = "Play musik"; }
};
$("open").onclick = async () => {
  $("open").disabled = true;
  playMusic();
  $("open").classList.add("loading");
  strip = await ready;
  $("intro").hidden = true;
  $("booth").hidden = false;
  print();
};
