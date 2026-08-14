// ============================================================
// STAR FIELD GENERATOR
// ============================================================
function scatterStars(container, count, opts = {}) {
  if (!container) return;
  const { minSize = 1, maxSize = 3, color = "#ffffff" } = opts;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    const size = Math.random() * (maxSize - minSize) + minSize;
    s.style.position = "absolute";
    s.style.left = Math.random() * 100 + "%";
    s.style.top = Math.random() * 100 + "%";
    s.style.width = size + "px";
    s.style.height = size + "px";
    s.style.borderRadius = "50%";
    s.style.background = color;
    s.style.opacity = (Math.random() * 0.6 + 0.3).toFixed(2);
    s.style.animation = `twinkle ${3 + Math.random() * 4}s ease-in-out ${Math.random() * 4}s infinite`;
    frag.appendChild(s);
  }
  container.appendChild(frag);
}
const twinkleStyle = document.createElement("style");
twinkleStyle.textContent = `@keyframes twinkle{0%,100%{opacity:.15}50%{opacity:.9}}`;
document.head.appendChild(twinkleStyle);

// ============================================================
// INTRO TIMELINE — pure setTimeout/CSS-class driven, autoplay,
// mirrors the reference video's timing (no external deps).
// ============================================================
function runIntro() {
  const intro = document.getElementById("intro");
  const flash = document.getElementById("flashFrame");
  const stageWhite = document.getElementById("stage-white");
  const stageDark = document.getElementById("stage-dark");
  const stageBreathe = document.getElementById("stage-breathe");
  const hero = document.getElementById("hero");
  const nav = document.querySelector(".topnav");

  const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));

  let finished = false;
  const finishNow = () => {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    intro.classList.remove("intro-hidden");
    // force-hide instantly
    intro.style.transition = "none";
    intro.classList.add("intro-hidden");
    intro.classList.add("intro-removed");
    document.body.classList.remove("intro-lock");
    hero.classList.add("reveal-on");
    nav.classList.add("show");
  };

  // Allow a quiet skip via click or Escape (no visible button, per request)
  intro.addEventListener("click", finishNow);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") finishNow();
  });

  // --- Timeline (ms), matched against reference video pacing ---
  // 0.00 - 0.28s : quick red glitch flash "YOU"
  at(0, () => flash.classList.add("flash-on"));

  // 0.28s : white stage on, neon draw-in (fast flicker-on)
  at(280, () => stageWhite.classList.add("stage-on"));

  // 0.75s : crossfade to dark/pink stage with falling figure
  at(750, () => {
    stageWhite.classList.remove("stage-on");
    stageDark.classList.add("stage-on");
  });

  // 3.60s : crossfade to purple "breathe" stage
  at(3600, () => {
    stageDark.classList.remove("stage-on");
    stageBreathe.classList.add("stage-on");
  });

  // 6.30s : subtle hue shift purple -> magenta mid-hold
  at(6300, () => stageBreathe.classList.add("hue-shift"));

  // 8.20s : begin closing breathe stage + fading whole overlay to reveal hero
  at(8200, () => {
    stageBreathe.classList.remove("stage-on");
  });
  at(8500, () => {
    intro.style.transition = "";
    intro.classList.add("intro-hidden");
    hero.classList.add("reveal-on");
    nav.classList.add("show");
  });
  at(9250, () => {
    intro.classList.add("intro-removed");
    document.body.classList.remove("intro-lock");
    finished = true;
  });
}

// ============================================================
// PARALLAX — continuous rAF loop combining scroll depth +
// subtle mouse-driven drift for hero layers.
// ============================================================
function setupParallax() {
  const els = Array.from(document.querySelectorAll(".pw"));
  if (!els.length) return;

  let mouseX = 0, mouseY = 0; // normalized -1..1
  const hero = document.getElementById("hero");
  if (hero) {
    hero.addEventListener("mousemove", (e) => {
      const r = hero.getBoundingClientRect();
      mouseX = ((e.clientX - r.left) / r.width - 0.5) * 2;
      mouseY = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    hero.addEventListener("mouseleave", () => { mouseX = 0; mouseY = 0; });
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function tick() {
    const vh = window.innerHeight;
    for (const el of els) {
      const speed = parseFloat(el.dataset.speed) || 0;
      const rect = el.getBoundingClientRect();
      // skip work for elements far outside viewport (perf)
      if (rect.bottom < -400 || rect.top > vh + 400) continue;
      const centerDelta = (rect.top + rect.height / 2) - vh / 2;
      let ty = -centerDelta * speed * 0.15;
      let tx = 0;
      if (!reduced && el.classList.contains("pw-mouse")) {
        tx += mouseX * 12 * Math.abs(speed) * 3;
        ty += mouseY * 10 * Math.abs(speed) * 3;
      }
      el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ============================================================
// SCROLL REVEALS — IntersectionObserver, no external deps
// ============================================================
function setupScrollReveals() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
      } else {
        entry.target.classList.remove("in-view");
      }
    });
  }, { threshold: 0.22 });

  document.querySelectorAll(".item").forEach((item) => io.observe(item));

  const sunset = document.getElementById("sunset");
  if (sunset) {
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("in-view");
      });
    }, { threshold: 0.15 });
    io2.observe(sunset);
  }
}

// ============================================================
// NAV SHOW/HIDE
// ============================================================
function setupNav() {
  const nav = document.querySelector(".topnav");
  window.addEventListener("scroll", () => {
    if (window.scrollY > window.innerHeight * 0.5) {
      nav.classList.add("show");
    } else if (document.body.classList.contains("intro-lock")) {
      nav.classList.remove("show");
    }
  }, { passive: true });
}

// ============================================================
// INIT
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
  scatterStars(document.getElementById("heroStars"), 40, { minSize: 1, maxSize: 2 });
  scatterStars(document.querySelector(".journey-stars"), 70, { minSize: 1, maxSize: 2.4 });

  runIntro();
  setupParallax();
  setupScrollReveals();
  setupNav();
});
