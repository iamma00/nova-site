// ============ STAR FIELD GENERATOR ============
function scatterStars(container, count, opts = {}) {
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

// twinkle keyframes (inject once)
const styleTag = document.createElement("style");
styleTag.textContent = `@keyframes twinkle{0%,100%{opacity:.15}50%{opacity:.9}}`;
document.head.appendChild(styleTag);

document.addEventListener("DOMContentLoaded", () => {
  scatterStars(document.getElementById("heroStars"), 40, { minSize: 1, maxSize: 2, color: "#ffffff" });
  scatterStars(document.querySelector(".journey-stars"), 70, { minSize: 1, maxSize: 2.4, color: "#ffffff" });

  runIntro();
  setupScrollReveals();
  setupNav();
});

// ============ INTRO TIMELINE ============
function runIntro() {
  const intro = document.getElementById("intro");
  const stageA = document.getElementById("stage-madeit");
  const stageB = document.getElementById("stage-madeit-dark");
  const stageC = document.getElementById("stage-breathe");
  const skipBtn = document.getElementById("skipIntro");

  document.body.style.overflow = "hidden";

  let tl;

  const finishIntro = () => {
    if (tl) tl.kill();
    const done = () => {
      intro.style.display = "none";
      document.body.style.overflow = "";
      document.querySelector(".topnav").classList.add("show");
    };
    if (typeof gsap === "undefined") {
      intro.style.transition = "opacity .7s ease";
      intro.style.opacity = "0";
      setTimeout(done, 700);
      return;
    }
    gsap.to(intro, {
      autoAlpha: 0,
      duration: 0.7,
      ease: "power2.out",
      onComplete: done
    });
  };

  skipBtn.addEventListener("click", finishIntro);

  if (typeof gsap === "undefined") {
    // fallback if CDN fails
    finishIntro();
    return;
  }

  gsap.set([stageB, stageC], { autoAlpha: 0 });
  gsap.set(stageA, { autoAlpha: 1 });

  tl = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    onComplete: finishIntro
  });

  tl.from(".layer-a", { opacity: 0, duration: 0.6 })
    .from(".layer-b", { opacity: 0, duration: 0.6 }, "<0.15")
    .to(stageA, { autoAlpha: 0, duration: 0.6 }, "+=0.9")
    .set(stageA, { display: "none" })
    .to(stageB, { autoAlpha: 1, duration: 0.6 }, "<")
    .from(".madeit-text.dark", { y: 10, opacity: 0, duration: 0.6 }, "<")
    .from(".mini-figure", { opacity: 0, y: -20, duration: 0.8 }, "<0.2")
    .to(stageB, { autoAlpha: 0, duration: 0.7 }, "+=1.1")
    .set(stageB, { display: "none" })
    .to(stageC, { autoAlpha: 1, duration: 0.7 }, "<")
    .from(".breathe-copy h2", { y: 16, opacity: 0, duration: 0.7 }, "<0.1")
    .from(".breathe-copy p", { y: 12, opacity: 0, duration: 0.7 }, "<0.15")
    .from(".seated-svg", { opacity: 0, x: 30, duration: 0.9 }, "<0.1")
    .to(stageC, { autoAlpha: 0, duration: 0.9 }, "+=1.8");
}

// ============ SCROLL REVEALS ============
function setupScrollReveals() {
  if (typeof gsap === "undefined") {
    document.querySelectorAll(".item").forEach(el => {
      el.style.opacity = 1;
      el.style.transform = "none";
    });
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  gsap.utils.toArray(".item").forEach((item, i) => {
    gsap.to(item, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: "power3.out",
      scrollTrigger: {
        trigger: item,
        start: "top 85%",
        toggleActions: "play none none reverse"
      }
    });
    const icon = item.querySelector(".item-icon");
    if (icon) {
      gsap.fromTo(icon, { opacity: 0, scale: 0.7 }, {
        opacity: 0.95,
        scale: 1,
        duration: 1,
        ease: "back.out(1.6)",
        scrollTrigger: {
          trigger: item,
          start: "top 75%",
          toggleActions: "play none none reverse"
        }
      });
    }
  });

  gsap.from(".sunset-copy", {
    opacity: 0,
    y: 30,
    duration: 1,
    scrollTrigger: { trigger: ".sunset", start: "top 70%" }
  });
  gsap.from(".cta-btn", {
    opacity: 0,
    y: 20,
    duration: 1,
    delay: 0.2,
    scrollTrigger: { trigger: ".sunset", start: "top 55%" }
  });
}

// ============ NAV SHOW/HIDE ON SCROLL ============
function setupNav() {
  const nav = document.querySelector(".topnav");
  window.addEventListener("scroll", () => {
    if (window.scrollY > window.innerHeight * 0.6) {
      nav.classList.add("show");
    } else {
      nav.classList.remove("show");
    }
  });
}
