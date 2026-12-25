/* ==========================================================================
   The Alyana Family — Griha Pravesh Invitation
   Interactive behavior, animations, gallery, guestbook & RSVP
   ========================================================================== */

const EVENT = {
  family: "The Alyana Family Home",
  host: "Alyana Gyanu Kumar, Alyana Bhagyashree, and Alyana Purvika",
  date: "2027-02-11T00:00:00+05:30",
  venue: "Alyana Family Home",
  address: "Full address to be added from Google Maps link",
  maps: "https://maps.google.com/?q=Q3CQ%2BWCF",
  whatsapp: "919876543210",
  phone: "919876543210"
};

const ROOM_ICONS = {
  exterior: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6a2.5 2.5 0 0 1 5 0v6"/></svg>',
  living: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.6 4.8L18.5 9.5l-4.9 1.7L12 16l-1.6-4.8L5.5 9.5l4.9-1.7z"/><path d="M6 20h12"/><path d="M8 20c0-2 2-3 4-3s4 1 4 3"/></svg>',
  guest: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5"/><path d="M3 15h18"/><path d="M5 10V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 19v-2M21 19v-2"/></svg>',
  kitchen: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-4 2-5 0 2 1.5 2 1.5 0 0-2 .5-3 1.5-4z"/><path d="M6 21h12"/></svg>'
};

const PHOTOS = [
  ["exterior", "A warm welcome", "front.jpg"],
  ["exterior", "Home after sunset", "night.jpg"],
  ["living", "Room for everyone", "living.jpg"],
  ["living", "A place for prayer", "pooja.jpg"],
  ["guest", "A little corner to rest", "guest1.jpg"],
  ["guest", "Made for slow mornings", "guest2.jpg"],
  ["kitchen", "Where the good things happen", "kitchen.jpg"],
  ["kitchen", "A little fresh air", "balcony.jpg"]
].map(([category, title, file]) => ({
  category,
  title,
  src: "media/rooms/" + file
}));

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Toast Helper ---------- */
let toastTimer = null;
function showToast(message) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

/* ---------- Theme Switch (Persisted) ---------- */
const THEME_KEY = "alyana-theme";
const heroFallback = "media/family-main.jpg";

function setHeroImage(mode) {
  const im = $("#heroImage");
  if (!im) return;
  im.style.opacity = "0.2";
  im.dataset.fallback = "";
  im.onerror = () => {
    if (im.dataset.fallback) {
      im.style.display = "none";
      im.onerror = null;
      return;
    }
    im.dataset.fallback = "1";
    im.src = heroFallback;
  };
  im.onload = () => {
    im.style.display = "";
    im.style.opacity = "1";
  };
  im.src = `media/home-${mode}.jpg`;
}

let ambienceReady = false;
function applyTheme(isNight) {
  document.body.classList.toggle("night", isNight);
  const toggle = $("#themeToggle");
  if (toggle) {
    toggle.setAttribute("aria-label", isNight ? "Switch to day view" : "Switch to night view");
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.content = isNight ? "#09141d" : "#faf5ea";
  setHeroImage(isNight ? "night" : "day");
  if (ambienceReady) ensureAmbienceLoop();
}

let savedNight = true;
try {
  const storedTheme = localStorage.getItem(THEME_KEY);
  if (storedTheme === "day") savedNight = false;
  else if (storedTheme === "night") savedNight = true;
} catch {}
applyTheme(savedNight);

$("#themeToggle")?.addEventListener("click", () => {
  const nextNight = !document.body.classList.contains("night");
  applyTheme(nextNight);
  try {
    localStorage.setItem(THEME_KEY, nextNight ? "night" : "day");
  } catch {}
  showToast(nextNight ? "Midnight temple view enabled" : "Royal ivory day view enabled");
});

/* ---------- Ambient Canvas: Gold Dust, Fireflies & Door-Open Burst ---------- */
const ambienceCanvas = $("#ambience");
const ctx = ambienceCanvas.getContext("2d");
let viewW = 0;
let viewH = 0;
let dustParticles = [];
let burstParticles = [];

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewW = window.innerWidth;
  viewH = window.innerHeight;
  ambienceCanvas.width = Math.floor(viewW * dpr);
  ambienceCanvas.height = Math.floor(viewH * dpr);
  ambienceCanvas.style.width = `${viewW}px`;
  ambienceCanvas.style.height = `${viewH}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = viewW < 700 ? 18 : 30;
  dustParticles = Array.from({ length: count }, () => ({
    x: Math.random() * viewW,
    y: Math.random() * viewH,
    r: 1 + Math.random() * 2.1,
    vy: 0.14 + Math.random() * 0.25,
    phase: Math.random() * Math.PI * 2
  }));
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function spawnBurst(originX = viewW / 2, originY = viewH / 2, amount = 110) {
  if (reducedMotion()) return;
  const palette = ["#f2d586", "#c9963b", "#e88b35", "#c94f35", "#fff4cf", "#357557"];
  for (let i = 0; i < amount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.5 + Math.random() * 9.5;
    burstParticles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 4.5,
      size: 4 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.22,
      life: 85 + Math.random() * 55,
      maxLife: 140,
      kind: Math.random() < 0.2 ? "heart" : Math.random() < 0.55 ? "petal" : "spark",
      color: palette[(Math.random() * palette.length) | 0]
    });
  }
  ensureAmbienceLoop();
}

const isLowPowerDevice = () =>
  Boolean(navigator.connection?.saveData) ||
  (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4);

let ambienceRAF = null;

function shouldAnimateDust() {
  if (reducedMotion() || document.hidden) return false;
  const onCover = !document.body.classList.contains("entered");
  const isNight = document.body.classList.contains("night");
  return onCover || isNight;
}

function ensureAmbienceLoop() {
  if (ambienceRAF === null && !document.hidden && (shouldAnimateDust() || burstParticles.length > 0)) {
    ambienceRAF = requestAnimationFrame(animateAmbience);
  }
}

function animateAmbience() {
  ambienceRAF = null;
  ctx.clearRect(0, 0, viewW, viewH);

  const isNight = document.body.classList.contains("night");
  const useGlow = !isLowPowerDevice();

  if (shouldAnimateDust()) {
    for (const p of dustParticles) {
      p.phase += 0.025;
      p.y -= p.vy;
      p.x += Math.sin(p.phase) * 0.35;
      if (p.y < -12) {
        p.y = viewH + 12;
        p.x = Math.random() * viewW;
      }
      const alpha = (isNight ? 0.22 : 0.25) + 0.48 * (0.5 + 0.5 * Math.sin(p.phase * 1.3));
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(245, 214, 130, ${alpha.toFixed(3)})`;
      if (useGlow) {
        ctx.shadowBlur = isNight ? 12 : 8;
        ctx.shadowColor = "#f5cf74";
      }
      ctx.fill();
      ctx.restore();
    }
  }

  // Celebratory confetti / petals / hearts burst
  if (burstParticles.length > 0) {
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.vx *= 0.992;
      p.rot += p.vrot;
      p.life -= 1;

      if (p.life <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }

      const alpha = Math.min(1, p.life / 28);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;

      if (p.kind === "heart") {
        ctx.font = `${Math.round(p.size + 8)}px serif`;
        ctx.fillText("♥", 0, 0);
      } else if (p.kind === "petal") {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 0.95, p.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.72);
      }
      ctx.restore();
    }
  }

  ensureAmbienceLoop();
}

document.addEventListener("visibilitychange", ensureAmbienceLoop);
ambienceReady = true;
ensureAmbienceLoop();

/* ---------- Opening Curtain & Sacred Doors ---------- */
function openInvitation() {
  if (document.body.classList.contains("entered")) return;
  const curtain = $("#curtain");
  document.body.classList.remove("locked");
  document.body.classList.add("entered");
  curtain?.classList.add("open");
  window.scrollTo({ top: 0, behavior: "instant" });

  // Celebratory shower of marigold petals, gold sparks & hearts
  spawnBurst(viewW / 2, viewH * 0.48, 125);
  setTimeout(() => spawnBurst(viewW * 0.28, viewH * 0.36, 40), 260);
  setTimeout(() => spawnBurst(viewW * 0.72, viewH * 0.36, 40), 340);

  setTimeout(() => {
    curtain?.remove();
  }, 1500);
}

$("#enterButton")?.addEventListener("click", openInvitation);

/* ---------- Interactive Diya Lamp Blessing ---------- */
let diyaLitTimer = null;
$("#diyaButton")?.addEventListener("click", (e) => {
  const band = $("#puja-moment");
  const hint = $("#diyaHint");
  const rect = e.currentTarget.getBoundingClientRect();
  band?.classList.add("lit");
  if (hint) hint.textContent = "Blessed with warmth & golden light ✦";
  spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 3, 28);
  clearTimeout(diyaLitTimer);
  diyaLitTimer = setTimeout(() => {
    band?.classList.remove("lit");
    if (hint) hint.textContent = "Tap the diya to brighten the blessing";
  }, 3600);
});

/* ---------- Scroll Progress, Parallax & Active Nav ---------- */
const progressBar = $("#scrollProgress");
const heroArch = $("#heroParallax");
const navLinks = $$("#mainNav a");
const trackedSections = navLinks
  .map((a) => ({ link: a, el: $(a.getAttribute("href")) }))
  .filter((x) => x.el);

function onScroll() {
  const docH = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docH > 0 ? Math.min(100, (window.scrollY / docH) * 100) : 0;
  if (progressBar) progressBar.style.width = `${pct}%`;

  // Subtle hero portrait parallax on desktop
  if (heroArch && !reducedMotion() && window.innerWidth > 780) {
    const shift = Math.min(48, window.scrollY * 0.085);
    heroArch.style.transform = `translate3d(0, ${shift}px, 0)`;
  } else if (heroArch) {
    heroArch.style.transform = "";
  }

  // Active section highlight
  const marker = window.scrollY + 180;
  let activeLink = null;
  for (const item of trackedSections) {
    if (item.el.offsetTop <= marker) activeLink = item.link;
  }
  navLinks.forEach((a) => a.classList.toggle("active", a === activeLink));
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Countdown Timer ---------- */
const countdownEl = $("#countdown");
const targetTime = Date.parse(EVENT.date);
let lastSecond = -1;

function updateCountdown() {
  if (!countdownEl) return;
  const diff = Math.max(0, targetTime - Date.now());
  const values = [
    Math.floor(diff / 864e5),
    Math.floor((diff % 864e5) / 36e5),
    Math.floor((diff % 36e5) / 6e4),
    Math.floor((diff % 6e4) / 1e3)
  ];
  const labels = ["Days", "Hours", "Minutes", "Seconds"];

  if (!countdownEl.children.length) {
    countdownEl.innerHTML = labels
      .map(
        (label, i) =>
          `<div class="count-unit"><strong data-unit="${i}">00</strong><span>${label}</span></div>`
      )
      .join("");
  }

  values.forEach((val, i) => {
    const strong = countdownEl.querySelector(`[data-unit="${i}"]`);
    if (!strong) return;
    const formatted = String(val).padStart(2, "0");
    if (strong.textContent !== formatted) {
      strong.textContent = formatted;
      if (i === 3 && lastSecond !== -1 && !reducedMotion()) {
        strong.classList.remove("tick");
        void strong.offsetWidth;
        strong.classList.add("tick");
      }
    }
  });
  lastSecond = values[3];
}

updateCountdown();
setInterval(updateCountdown, 1000);

/* ---------- Room Tour Gallery & Lightbox ---------- */
const galleryEl = $("#gallery");
let currentFilter = "all";
const loadedPhotoSet = new Set();

function renderGallery(filter = "all") {
  currentFilter = filter;
  if (!galleryEl) return;

  const cards = PHOTOS.map((photo, index) => {
    if (filter !== "all" && filter !== photo.category) return null;

    const btn = document.createElement("button");
    btn.className = "room-card";
    btn.type = "button";
    btn.dataset.index = String(index);

    const img = document.createElement("img");
    img.src = photo.src;
    img.alt = photo.title;
    img.loading = "lazy";

    const cap = document.createElement("span");
    cap.className = "room-caption";
    cap.textContent = photo.title;

    img.addEventListener("load", () => {
      loadedPhotoSet.add(index);
    });

    img.addEventListener("error", () => {
      img.remove();
      btn.disabled = true;
      btn.classList.add("empty");
      btn.innerHTML =
        `<span class="room-placeholder-icon" aria-hidden="true">${ROOM_ICONS[photo.category] || ROOM_ICONS.exterior}</span>` +
        `<span class="room-caption"></span>` +
        `<span class="room-soon">Photo coming soon</span>`;
      btn.querySelector(".room-caption").textContent = photo.title;
    });

    btn.append(img, cap);
    return btn;
  }).filter(Boolean);

  galleryEl.replaceChildren(...cards);
}

renderGallery("all");

$$(".filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    $$(".filter").forEach((x) => x.classList.toggle("active", x === btn));
    renderGallery(btn.dataset.filter);
  });
});

let modalEl = null;
let modalIndex = 0;

function getAvailableIndices() {
  return [...loadedPhotoSet].sort((a, b) => a - b);
}

function updateModal() {
  if (!modalEl) return;
  const photo = PHOTOS[modalIndex];
  const img = modalEl.querySelector("img");
  const title = modalEl.querySelector(".modal-title");
  const counter = modalEl.querySelector(".modal-counter");
  const available = getAvailableIndices();
  const pos = available.indexOf(modalIndex);

  img.src = photo.src;
  img.alt = photo.title;
  title.textContent = photo.title;
  counter.textContent = available.length > 0 ? `${pos + 1} / ${available.length}` : "";
}

function stepModal(delta) {
  const available = getAvailableIndices();
  if (available.length <= 1) return;
  const cur = available.indexOf(modalIndex);
  modalIndex = available[(cur + delta + available.length) % available.length];
  updateModal();
}

function closeModal() {
  modalEl?.remove();
  modalEl = null;
}

galleryEl?.addEventListener("click", (e) => {
  const card = e.target.closest(".room-card");
  if (!card || card.disabled || card.classList.contains("empty")) return;
  modalIndex = Number(card.dataset.index);

  modalEl = document.createElement("div");
  modalEl.className = "modal";
  modalEl.setAttribute("role", "dialog");
  modalEl.setAttribute("aria-modal", "true");
  modalEl.innerHTML =
    '<button class="modal-close" type="button" aria-label="Close photo">×</button>' +
    '<button class="modal-nav prev" type="button" aria-label="Previous photo">‹</button>' +
    '<img alt="">' +
    '<div class="modal-meta"><p class="modal-title"></p><span class="modal-counter"></span></div>' +
    '<button class="modal-nav next" type="button" aria-label="Next photo">›</button>';

  document.body.append(modalEl);
  updateModal();

  modalEl.querySelector(".modal-close").addEventListener("click", closeModal);
  modalEl.querySelector(".prev").addEventListener("click", () => stepModal(-1));
  modalEl.querySelector(".next").addEventListener("click", () => stepModal(1));
  modalEl.addEventListener("click", (ev) => {
    if (ev.target === modalEl) closeModal();
  });

  // Hide prev/next if only one photo loaded
  if (getAvailableIndices().length <= 1) {
    modalEl.querySelector(".prev").style.display = "none";
    modalEl.querySelector(".next").style.display = "none";
  }

  // Touch swipe navigation
  let startX = 0;
  modalEl.addEventListener("touchstart", (ev) => {
    startX = ev.changedTouches[0].screenX;
  }, { passive: true });
  modalEl.addEventListener("touchend", (ev) => {
    const dx = ev.changedTouches[0].screenX - startX;
    if (Math.abs(dx) > 45) stepModal(dx < 0 ? 1 : -1);
  }, { passive: true });
});

document.addEventListener("keydown", (e) => {
  if (!modalEl) return;
  if (e.key === "Escape") closeModal();
  if (e.key === "ArrowLeft") stepModal(-1);
  if (e.key === "ArrowRight") stepModal(1);
});

/* ---------- Before / After Comparison & Family Images ---------- */
function checkLocalImage(img, path) {
  if (!img) return;
  img.style.display = "";
  img.onerror = () => {
    img.style.display = "none";
    img.onerror = null;
    if (img.closest(".compare")) {
      const section = $("#beforeAfterSection");
      if (section) section.hidden = true;
    }
  };
  img.onload = () => {
    if (path.includes("family-candid")) {
      img.closest(".family-grid")?.classList.add("has-candids");
    }
  };
  img.src = path;
}

checkLocalImage($(".compare-after"), "media/after.jpg");
checkLocalImage($("#beforeClip img"), "media/before.jpg");

const familyFiles = ["family-main.jpg", "family-candid-1.jpg", "family-candid-2.jpg"];
$$(".family-grid img").forEach((img, idx) => {
  checkLocalImage(img, `media/${familyFiles[idx]}`);
});

const compareBox = $("#compare");
const beforeImg = $("#beforeClip img");
const compareRange = $("#compare input");
function sizeCompare() {
  if (compareBox && beforeImg) {
    beforeImg.style.width = `${compareBox.clientWidth}px`;
  }
}
sizeCompare();
window.addEventListener("resize", sizeCompare);

compareRange?.addEventListener("input", (e) => {
  const val = `${e.target.value}%`;
  const clip = $("#beforeClip");
  const handle = $(".compare-handle");
  if (clip) clip.style.width = val;
  if (handle) handle.style.left = val;
});

/* ---------- Venue, Phone & Calendar Export ---------- */
$("#directionsLink")?.setAttribute("href", EVENT.maps);
$("#callHero")?.setAttribute("href", `tel:+${EVENT.phone}`);
$("#callRSVP")?.setAttribute("href", `tel:+${EVENT.phone}`);

$("#calendarButton")?.addEventListener("click", () => {
  const fmt = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (x) =>
    x.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Alyana Family//Griha Pravesh//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@alyana-home`,
    `DTSTAMP:${fmt(new Date())}`,
    "DTSTART;VALUE=DATE:20270211",
    "DTEND;VALUE=DATE:20270212",
    `SUMMARY:${esc(`Griha Pravesh · ${EVENT.family}`)}`,
    `DESCRIPTION:${esc(`Join ${EVENT.host} for a housewarming celebration. Time to be announced.`)}`,
    `LOCATION:${esc(`${EVENT.address} · ${EVENT.venue}`)}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "alyana-griha-pravesh.ics";
  a.click();
  URL.revokeObjectURL(url);
  showToast("Calendar invite downloaded");
});

/* ---------- Blessings Guestbook (XSS-safe localStorage) ---------- */
const WISH_KEY = "alyana-house-blessings-v1";
const SAMPLE_WISHES = [
  {
    name: "Ananya & Rahul",
    message: "May your new home be filled with laughter, peace, and endless cups of chai!"
  },
  {
    name: "The Rao Family",
    message: "Wishing you a lifetime of beautiful memories in your lovely new home."
  },
  {
    name: "Priya",
    message: "May every corner hold happiness and every doorway welcome good fortune."
  }
];

const MAX_WISHES = 100;

function sanitizeWish(item) {
  if (!item || typeof item !== "object") return null;
  const name = typeof item.name === "string" ? item.name.trim().slice(0, 50) : "";
  const message = typeof item.message === "string" ? item.message.trim().slice(0, 240) : "";
  if (!name || !message) return null;
  return { name, message };
}

function getWishes() {
  try {
    const raw = localStorage.getItem(WISH_KEY);
    if (!raw) return SAMPLE_WISHES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SAMPLE_WISHES;
    const cleaned = parsed.map(sanitizeWish).filter(Boolean).slice(0, MAX_WISHES);
    return cleaned.length > 0 ? cleaned : SAMPLE_WISHES;
  } catch {
    return SAMPLE_WISHES;
  }
}

function renderWishes() {
  const wall = $("#blessingWall");
  if (!wall) return;
  wall.replaceChildren();
  getWishes().forEach((item, idx) => {
    const card = document.createElement("article");
    const p = document.createElement("p");
    const strong = document.createElement("strong");
    card.className = "blessing-card";
    card.style.animationDelay = `${Math.min(idx * 60, 300)}ms`;
    p.textContent = `“${item.message}”`;
    strong.textContent = `— ${item.name}`;
    card.append(p, strong);
    wall.append(card);
  });
}

renderWishes();

const blessingInput = $("#blessingMessage");
const blessingCount = $("#blessingCount");
blessingInput?.addEventListener("input", () => {
  if (blessingCount) blessingCount.textContent = `${blessingInput.value.length} / 240`;
});

$("#blessingForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const name = String(data.get("name") || "").trim();
  const message = String(data.get("message") || "").trim();
  if (!name || !message) return;

  const all = getWishes();
  const next = sanitizeWish({ name, message });
  if (!next) return;
  all.unshift(next);
  try {
    localStorage.setItem(WISH_KEY, JSON.stringify(all.slice(0, MAX_WISHES)));
  } catch {}
  renderWishes();
  e.currentTarget.reset();
  if (blessingCount) blessingCount.textContent = "0 / 240";
  showToast("Thank you for your lovely blessing");
});

/* ---------- RSVP Form (WhatsApp) ---------- */
const attendanceSelect = $("#attendanceSelect");
const guestsField = $("#guestsField");
const guestsInput = $("#guestsInput");

function syncGuestField() {
  if (!attendanceSelect || !guestsField || !guestsInput) return;
  const attending = attendanceSelect.value === "Attending";
  guestsField.classList.toggle("dimmed", !attending);
  guestsInput.required = attending;
}
attendanceSelect?.addEventListener("change", syncGuestField);
syncGuestField();

$("#rsvpForm")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(e.currentTarget);
  const name = String(data.get("name") || "").trim().slice(0, 80);
  if (!name) return;
  const attendance = data.get("attendance") === "Not attending" ? "Not attending" : "Attending";
  const rawGuests = Math.floor(Number(data.get("guests")) || 1);
  const guests = attendance === "Attending" ? String(Math.max(1, Math.min(30, rawGuests))) : "0";
  const note = String(data.get("note") || "").trim().slice(0, 300);

  const message = [
    "Griha Pravesh RSVP",
    `Name: ${name}`,
    `Attendance: ${attendance}`,
    attendance === "Attending" ? `Number of guests: ${guests}` : null,
    note ? `Note: ${note}` : null,
    "",
    `${EVENT.family} · ${EVENT.venue}`
  ]
    .filter((line) => line !== null)
    .join("\n");

  showToast("Opening WhatsApp with your RSVP…");
  window.open(
    `https://wa.me/${EVENT.whatsapp}?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener,noreferrer"
  );
});

/* ---------- Scroll Reveal Observer ---------- */
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
);

$$(".reveal").forEach((el) => observer.observe(el));
