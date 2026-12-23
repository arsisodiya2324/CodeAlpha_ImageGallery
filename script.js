// Edit this list to use your own images (add thumb/full paths instead of id)
const DATA = [
  { t: "Morning Light",  c: "Nature",       id: 10,   r: 1.25 },
  { t: "Green Escape",   c: "Nature",       id: 15,   r: 0.75 },
  { t: "Still Waters",   c: "Nature",       id: 1015, r: 1 },
  { t: "Mountain Calm",  c: "Nature",       id: 1018, r: 0.75 },
  { t: "Best Friend",    c: "Animals",      id: 237,  r: 1.25 },
  { t: "Curious Look",   c: "Animals",      id: 1025, r: 1 },
  { t: "Wild Gaze",      c: "Animals",      id: 1003, r: 0.75 },
  { t: "Sky Watcher",    c: "Animals",      id: 1024, r: 1.25 },
  { t: "Old Stones",     c: "Architecture", id: 1040, r: 0.75 },
  { t: "Urban Lines",    c: "Architecture", id: 1031, r: 1.25 },
  { t: "Open Space",     c: "Architecture", id: 164,  r: 1 },
  { t: "Quiet Corner",   c: "Architecture", id: 1067, r: 0.75 },
  { t: "On the Water",   c: "Travel",       id: 1011, r: 1 },
  { t: "Road Ahead",     c: "Travel",       id: 1016, r: 1.25 },
  { t: "Coastal Escape", c: "Travel",       id: 1041, r: 0.75 },
  { t: "Golden Hour",    c: "Travel",       id: 1043, r: 1 }
];

const $ = id => document.getElementById(id);
const grid = $("grid"), tabs = $("tabs"), lb = $("lb"), img = $("img"), cap = $("cap");
const count = $("count"), strip = $("strip"), playBtn = $("play");
let cards = [], vis = [], cur = 0, timer = null, token = 0;

// ----- build cards -----
DATA.forEach((d, i) => {
  d.thumb = `https://picsum.photos/id/${d.id}/600/${Math.round(600 * d.r)}`;
  d.full  = `https://picsum.photos/id/${d.id}/1400/${Math.round(1400 * d.r)}`;
  const b = document.createElement("button");
  b.className = "card";
  b.dataset.cat = d.c;
  b.dataset.i = i;
  b.style.aspectRatio = `1 / ${d.r}`;
  b.style.animationDelay = `${i * 40}ms`;
  b.setAttribute("aria-label", "Open " + d.t);
  b.innerHTML = `<img src="${d.thumb}" alt="${d.t}" loading="lazy"><span><b>${d.t}</b><small>${d.c}</small></span>`;
  b.onclick = () => openLb(b);
  grid.append(b);
  cards.push(b);
});
vis = [...cards];

// ----- category tabs -----
["All", ...new Set(DATA.map(d => d.c))].forEach((c, i) => {
  const b = document.createElement("button");
  b.textContent = c;
  if (!i) b.className = "on";
  b.onclick = () => {
    [...tabs.children].forEach(x => x.classList.remove("on"));
    b.classList.add("on");
    cards.forEach(k => {
      const show = c === "All" || k.dataset.cat === c;
      k.hidden = !show;
      if (show) { k.style.animation = "none"; void k.offsetHeight; k.style.animation = ""; }
    });
    vis = cards.filter(k => !k.hidden);
  };
  tabs.append(b);
});

// ----- lightbox -----
function openLb(card) {
  strip.innerHTML = "";
  vis.forEach((k, j) => {
    const t = document.createElement("img");
    t.src = DATA[k.dataset.i].thumb;
    t.alt = "";
    t.onclick = () => show(j);
    strip.append(t);
  });
  lb.classList.add("open");
  document.body.style.overflow = "hidden";
  show(vis.indexOf(card));
  $("close").focus();
}

function closeLb() {
  stopPlay();
  lb.classList.remove("open");
  document.body.style.overflow = "";
  if (document.fullscreenElement) document.exitFullscreen();
}

function show(i) {
  cur = (i + vis.length) % vis.length;
  const d = DATA[vis[cur].dataset.i], t = ++token;
  img.classList.add("fade");
  const l = new Image();
  l.onload = l.onerror = () => {
    if (t !== token) return;
    img.src = d.full; img.alt = d.t;
    cap.textContent = `${d.t} · ${d.c}`;
    count.textContent = `${cur + 1} / ${vis.length}`;
    img.classList.remove("fade");
  };
  l.src = d.full;
  [...strip.children].forEach((s, j) => s.classList.toggle("on", j === cur));
  strip.children[cur].scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
}

const next = () => show(cur + 1), prev = () => show(cur - 1);

function stopPlay() { clearInterval(timer); timer = null; playBtn.textContent = "▶ Slideshow"; }
playBtn.onclick = () => {
  if (timer) return stopPlay();
  timer = setInterval(next, 3000);
  playBtn.textContent = "❚❚ Pause";
};

$("next").onclick = next;
$("prev").onclick = prev;
$("close").onclick = closeLb;
$("full").onclick = () => document.fullscreenElement ? document.exitFullscreen() : lb.requestFullscreen?.();

document.addEventListener("keydown", e => {
  if (!lb.classList.contains("open")) return;
  if (e.key === "ArrowRight") next();
  if (e.key === "ArrowLeft") prev();
  if (e.key === "Escape") closeLb();
  if (e.key === " " && e.target === document.body) { e.preventDefault(); playBtn.click(); }
});

// swipe on touch screens
let x0 = 0;
lb.addEventListener("touchstart", e => x0 = e.changedTouches[0].clientX, { passive: true });
lb.addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - x0;
  if (Math.abs(dx) > 50) dx < 0 ? next() : prev();
}, { passive: true });