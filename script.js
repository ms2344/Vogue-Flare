/* ═══════════════════════════════════════════════════════════
   VOGUE FLARE — MASTER JS v9.0
   Full-Stack Grade · Ultra Professional · Zero Errors
   ═══════════════════════════════════════════════════════════ */

"use strict";

/* ─────────────────────────────────────────────
   0. GLOBAL STATE
───────────────────────────────────────────── */
const VF = {
  loaded: false,
  scrollY: 0,
  lastScrollY: 0,
  scrollDir: "down",
  mouseX: 0,
  mouseY: 0,
  cursorX: 0,
  cursorY: 0,
  ringX: 0,
  ringY: 0,
  trailX: 0,
  trailY: 0,
  raf: null,
  doorOpened: false,
  doorProgress: 0,
  cartItems: [],
  toastQueue: [],
  isToasting: false,
  observers: [],
  gsapReady: typeof gsap !== "undefined",
};

/* ─────────────────────────────────────────────
   1. UTILITIES
───────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
const lerp = (a, b, t) => a + (b - a) * t;
const mapRange = (v, inMin, inMax, outMin, outMax) =>
  ((v - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin;
const debounce = (fn, ms) => {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
};
const throttle = (fn, ms) => {
  let last = 0;
  return (...args) => {
    const now = Date.now();
    if (now - last >= ms) {
      last = now;
      fn(...args);
    }
  };
};

/* ─────────────────────────────────────────────
   2. PRELOADER
───────────────────────────────────────────── */
function initPreloader() {
  const preloader = $("#preloader");
  const barFill = $("#preBarFill");
  const pct = $("#prePercent");
  const status = $("#preStatus");
  const canvas = $("#preCanvas");

  if (!preloader) return;

  const messages = [
    "Initializing Maison…",
    "Loading Collections…",
    "Preparing Atelier…",
    "Curating the Vault…",
    "Almost Ready…",
  ];

  // Particle canvas in preloader
  if (canvas) {
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      a: Math.random(),
    }));

    let animFrame;
    function drawPreCanvas() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(201,169,110,${p.a * 0.35})`;
        ctx.fill();
      });
      animFrame = requestAnimationFrame(drawPreCanvas);
    }
    drawPreCanvas();

    // Clean up canvas animation when done
    window._preCanvasFrame = animFrame;
    window._cancelPreCanvas = () => cancelAnimationFrame(animFrame);
  }

  let progress = 0;
  let msgIdx = 0;
  const duration = 2800;
  const start = performance.now();

  function tick(now) {
    const elapsed = now - start;
    progress = clamp(elapsed / duration, 0, 1);

    // Ease progress curve
    const eased = 1 - Math.pow(1 - progress, 3);
    const pInt = Math.round(eased * 100);

    if (barFill) barFill.style.width = `${pInt}%`;
    if (pct) pct.textContent = `${pInt}%`;

    // Cycle status messages
    const newIdx = Math.min(
      Math.floor(eased * messages.length),
      messages.length - 1,
    );
    if (status && newIdx !== msgIdx) {
      msgIdx = newIdx;
      status.style.opacity = "0";
      setTimeout(() => {
        if (status) {
          status.textContent = messages[msgIdx];
          status.style.opacity = "1";
        }
      }, 150);
    }

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      // Done — reveal site
      setTimeout(revealSite, 300);
    }
  }

  requestAnimationFrame(tick);
}

function revealSite() {
  const preloader = $("#preloader");
  if (!preloader) return;

  preloader.classList.add("out");
  if (window._cancelPreCanvas) window._cancelPreCanvas();

  setTimeout(() => {
    preloader.style.display = "none";
    VF.loaded = true;
    initRevealAnimations();
    animateHeroStats();
  }, 900);

  // Add scroll progress bar
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.id = "scrollProgress";
  document.body.appendChild(bar);
}

/* ─────────────────────────────────────────────
   3. CUSTOM CURSOR
───────────────────────────────────────────── */
function initCursor() {
  const dot = $("#cursorDot");
  const ring = $("#cursorRing");
  const trail = $("#cursorTrail");
  const label = $("#cursorLabel");
  if (!dot || !ring) return;

  // Only on non-touch devices
  if (window.matchMedia("(pointer: coarse)").matches) return;

  document.addEventListener("mousemove", (e) => {
    VF.mouseX = e.clientX;
    VF.mouseY = e.clientY;
  });

  // Cursor hover states
  const hoverTargets =
    'a, button, [role="button"], input, .cc-card, .lb-item, .dp-handle, .so-tag, .cc-wish, .cc-swatch';

  document.addEventListener("mouseover", (e) => {
    if (e.target.closest(hoverTargets)) {
      document.body.classList.add("is-hovering");
      const t = e.target.closest("[data-cursor]");
      if (label && t) label.textContent = t.dataset.cursor;
    }
  });
  document.addEventListener("mouseout", (e) => {
    if (e.target.closest(hoverTargets)) {
      document.body.classList.remove("is-hovering");
    }
  });

  document.addEventListener("mousedown", () => {
    if (ring) {
      ring.style.transform = "translate(-50%,-50%) scale(0.75)";
    }
  });
  document.addEventListener("mouseup", () => {
    if (ring) {
      ring.style.transform = "";
    }
  });

  function cursorLoop() {
    // Dot follows mouse directly
    VF.cursorX = lerp(VF.cursorX, VF.mouseX, 0.95);
    VF.cursorY = lerp(VF.cursorY, VF.mouseY, 0.95);
    if (dot)
      dot.style.transform = `translate(${VF.mouseX}px,${VF.mouseY}px) translate(-50%,-50%)`;

    // Ring follows with lag
    VF.ringX = lerp(VF.ringX, VF.mouseX, 0.12);
    VF.ringY = lerp(VF.ringY, VF.mouseY, 0.12);
    if (ring)
      ring.style.transform = `translate(${VF.ringX}px,${VF.ringY}px) translate(-50%,-50%)`;
    if (label)
      label.style.transform = `translate(${VF.ringX}px,${VF.ringY}px) translate(-50%,-50%)`;

    // Trail follows even slower
    VF.trailX = lerp(VF.trailX, VF.mouseX, 0.06);
    VF.trailY = lerp(VF.trailY, VF.mouseY, 0.06);
    if (trail)
      trail.style.transform = `translate(${VF.trailX}px,${VF.trailY}px) translate(-50%,-50%)`;

    requestAnimationFrame(cursorLoop);
  }
  cursorLoop();
}

/* ─────────────────────────────────────────────
   4. SCROLL HANDLING
───────────────────────────────────────────── */
function initScroll() {
  const header = $("#header");
  const progress = () => $("#scrollProgress");

  const onScroll = throttle(() => {
    VF.scrollDir = window.scrollY > VF.lastScrollY ? "down" : "up";
    VF.lastScrollY = VF.scrollY;
    VF.scrollY = window.scrollY;

    // Header state
    if (header) {
      header.classList.toggle("scrolled", VF.scrollY > 60);
      // Hide header on scroll down, show on scroll up
      if (VF.scrollY > 200) {
        header.style.transform =
          VF.scrollDir === "down" ? "translateY(-100%)" : "translateY(0)";
      } else {
        header.style.transform = "translateY(0)";
      }
    }

    // Scroll progress bar
    const bar = progress();
    if (bar) {
      const total = document.body.scrollHeight - window.innerHeight;
      bar.style.width = `${(VF.scrollY / total) * 100}%`;
    }

    // Door section parallax + open logic
    handleDoorScroll();
  }, 16);

  window.addEventListener("scroll", onScroll, { passive: true });

  // Smooth header transition
  if (header) {
    header.style.transition =
      "transform 0.5s cubic-bezier(0.16,1,0.3,1), background 0.4s, border-color 0.4s, box-shadow 0.4s";
  }
}

/* ─────────────────────────────────────────────
   5. HERO CANVAS — Animated Starfield + Orbs
───────────────────────────────────────────── */
function initHeroCanvas() {
  const canvas = $("#heroCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let W, H, stars, nebulae;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    buildScene();
  }

  function buildScene() {
    // Stars
    stars = Array.from({ length: 180 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.2 + 0.2,
      a: Math.random() * 0.6 + 0.1,
      spd: Math.random() * 0.015 + 0.005,
      phase: Math.random() * Math.PI * 2,
    }));

    // Nebula blobs
    nebulae = Array.from({ length: 5 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 250 + 100,
      a: Math.random() * 0.06 + 0.02,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
    }));
  }

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    t += 0.008;

    // Nebulae
    nebulae.forEach((n) => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < -n.r) n.x = W + n.r;
      if (n.x > W + n.r) n.x = -n.r;
      if (n.y < -n.r) n.y = H + n.r;
      if (n.y > H + n.r) n.y = -n.r;

      const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
      g.addColorStop(0, `rgba(201,169,110,${n.a})`);
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Stars with twinkle
    stars.forEach((s) => {
      const alpha = s.a * (0.5 + 0.5 * Math.sin(t * s.spd * 60 + s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201,169,110,${alpha})`;
      ctx.fill();
    });

    // Shooting star (occasional)
    if (Math.random() < 0.002) spawnShootingStar(ctx, W, H);

    requestAnimationFrame(draw);
  }

  // Shooting star pool
  const shootingStars = [];
  function spawnShootingStar(ctx, W, H) {
    shootingStars.push({
      x: Math.random() * W * 0.7,
      y: Math.random() * H * 0.4,
      len: Math.random() * 120 + 60,
      spd: Math.random() * 8 + 6,
      a: 1,
    });
  }

  // Override draw to include shooting stars
  const originalDraw = draw;
  function drawWithShooters() {
    ctx.clearRect(0, 0, W, H);
    t += 0.008;

    nebulae.forEach((n) => {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < -n.r) n.x = W + n.r;
      if (n.x > W + n.r) n.x = -n.r;
      if (n.y < -n.r) n.y = H + n.r;
      if (n.y > H + n.r) n.y = -n.r;
      const g = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
      g.addColorStop(0, `rgba(201,169,110,${n.a})`);
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    });

    stars.forEach((s) => {
      const alpha = s.a * (0.5 + 0.5 * Math.sin(t * s.spd * 60 + s.phase));
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(201,169,110,${alpha})`;
      ctx.fill();
    });

    // Shooting stars
    if (Math.random() < 0.003) spawnShootingStar(ctx, W, H);
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const ss = shootingStars[i];
      ss.x += ss.spd * 1.4;
      ss.y += ss.spd * 0.6;
      ss.a -= 0.025;
      if (ss.a <= 0) {
        shootingStars.splice(i, 1);
        continue;
      }
      const grd = ctx.createLinearGradient(
        ss.x,
        ss.y,
        ss.x - ss.len,
        ss.y - ss.len * 0.4,
      );
      grd.addColorStop(0, `rgba(232,212,160,${ss.a})`);
      grd.addColorStop(1, "transparent");
      ctx.strokeStyle = grd;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ss.x, ss.y);
      ctx.lineTo(ss.x - ss.len, ss.y - ss.len * 0.4);
      ctx.stroke();
    }

    requestAnimationFrame(drawWithShooters);
  }

  resize();
  window.addEventListener("resize", debounce(resize, 200));
  drawWithShooters();

  // Mouse parallax on hero
  const hero = $("#hero");
  if (hero) {
    hero.addEventListener("mousemove", (e) => {
      const rect = hero.getBoundingClientRect();
      const mx = (e.clientX - rect.left) / rect.width - 0.5;
      const my = (e.clientY - rect.top) / rect.height - 0.5;
      const orbs = $$(".orb", hero);
      orbs.forEach((orb, i) => {
        const factor = (i + 1) * 12;
        orb.style.transform = `translate(${mx * factor}px, ${my * factor}px)`;
      });
    });
  }
}

/* ─────────────────────────────────────────────
   6. HERO HEADING REVEAL (line by line)
───────────────────────────────────────────── */
function initRevealAnimations() {
  // Animate heading lines
  const lines = $$("[data-reveal-line] .hh-inner");
  lines.forEach((el, i) => {
    el.style.transition = `transform 1.1s cubic-bezier(0.16,1,0.3,1) ${0.1 + i * 0.14}s`;
    setTimeout(() => {
      el.style.transform = "translateY(0)";
    }, 50);
  });

  // Intersection observer for all [data-reveal]
  const revealObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.dataset.revealDelay || 0;
          setTimeout(
            () => entry.target.classList.add("is-visible"),
            Number(delay),
          );
          revealObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -60px 0px" },
  );

  $$("[data-reveal]").forEach((el, i) => {
    el.dataset.revealDelay = i * 80;
    revealObs.observe(el);
  });
  VF.observers.push(revealObs);

  // Collection cards stagger
  const cardObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const idx = Number(entry.target.dataset.index || 0);
          setTimeout(() => entry.target.classList.add("in-view"), idx * 120);
          cardObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 },
  );

  $$(".cs-card").forEach((card) => cardObs.observe(card));
  VF.observers.push(cardObs);
}

/* ─────────────────────────────────────────────
   7. HERO STATS COUNTER
───────────────────────────────────────────── */
function animateHeroStats() {
  const nums = $$("[data-count]");

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.count);
        const suffix = el.dataset.suffix || "";
        const dur = 1800;
        const start = performance.now();

        function update(now) {
          const p = clamp((now - start) / dur, 0, 1);
          const ease = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(ease * target) + suffix;
          if (p < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
        obs.unobserve(el);
      });
    },
    { threshold: 0.5 },
  );

  nums.forEach((n) => obs.observe(n));
  VF.observers.push(obs);
}

/* ─────────────────────────────────────────────
   8. DOOR SECTION — Scroll-driven opening
───────────────────────────────────────────── */
function initDoor() {
  const section = $("#doorSection");
  const dpLeft = $("#dpLeft");
  const dpRight = $("#dpRight");
  const seam = $("#doorSeam");
  const light = $("#doorLight");
  const prompt = $("#doorPrompt");
  const vault = $("#vaultContent");
  const particles = $("#dbParticles");
  if (!section || !dpLeft || !dpRight) return;

  // Build particle cloud behind door
  if (particles) buildDoorParticles(particles);

  // Build vault cards
  buildVaultCards();
}

function handleDoorScroll() {
  const section = $("#doorSection");
  if (!section || VF.doorOpened) return;

  const rect = section.getBoundingClientRect();
  const winH = window.innerHeight;
  const secH = section.offsetHeight;
  const progress = clamp(-rect.top / (secH - winH), 0, 1);

  VF.doorProgress = progress;

  const dpLeft = $("#dpLeft");
  const dpRight = $("#dpRight");
  const seam = $("#doorSeam");
  const light = $("#doorLight");
  const prompt = $("#doorPrompt");
  const vault = $("#vaultContent");

  if (!dpLeft || !dpRight) return;

  // Door opening angle max 88deg with easing
  const eased = 1 - Math.pow(1 - progress, 2.5);
  const angle = eased * 88;

  dpLeft.style.transform = `perspective(1800px) rotateY(${-angle}deg)`;
  dpRight.style.transform = `perspective(1800px) rotateY(${angle}deg)`;

  // Shadow deepens as door opens
  const shadow = `inset ${-angle * 0.25}px 0 ${angle * 0.8}px rgba(0,0,0,0.7)`;
  dpLeft.style.boxShadow = shadow;
  dpRight.style.boxShadow = shadow.replace("inset", "inset").replace("-", "");

  // Seam light
  if (seam) seam.classList.toggle("lit", progress > 0.05);

  // Door glow
  if (light) {
    light.style.opacity = `${eased * 0.85}`;
    light.classList.toggle("on", progress > 0.1);
  }

  // Hide prompt
  if (prompt) prompt.classList.toggle("hidden", progress > 0.1);

  // Reveal vault content
  if (vault) {
    vault.classList.toggle("revealed", progress > 0.55);

    if (progress > 0.55 && !VF.doorFullyRevealed) {
      VF.doorFullyRevealed = true;
      animateVaultCards();
    }
  }

  if (progress >= 0.99 && !VF.doorOpened) {
    VF.doorOpened = true;
  }
}

function buildDoorParticles(container) {
  container.innerHTML = "";
  for (let i = 0; i < 55; i++) {
    const p = document.createElement("div");
    const size = Math.random() * 3 + 1;
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const delay = Math.random() * 8;
    const dur = Math.random() * 10 + 8;
    p.style.cssText = `
      position:absolute;
      width:${size}px; height:${size}px;
      border-radius:50%;
      background:rgba(201,169,110,${Math.random() * 0.5 + 0.1});
      left:${x}%; top:${y}%;
      animation: particleFloat ${dur}s ease-in-out ${delay}s infinite;
      pointer-events:none;
    `;
    container.appendChild(p);
  }

  // Add keyframes if not present
  if (!document.getElementById("vf-particle-kf")) {
    const style = document.createElement("style");
    style.id = "vf-particle-kf";
    style.textContent = `
      @keyframes particleFloat {
        0%,100% { transform: translateY(0) scale(1); opacity: 0.4; }
        33%  { transform: translateY(-35px) translateX(15px) scale(1.1); opacity: 0.8; }
        66%  { transform: translateY(-18px) translateX(-10px) scale(0.9); opacity: 0.6; }
      }
    `;
    document.head.appendChild(style);
  }
}

const VAULT_PIECES = [
  { icon: "✦", tag: "EXCLUSIVE", name: "Noir Phantom Gown", price: "$8,400" },
  { icon: "◆", tag: "LIMITED", name: "Velvet Mirage Cape", price: "$5,200" },
  { icon: "❖", tag: "RARE", name: "Crystal Illusion Bodice", price: "$6,800" },
  { icon: "✧", tag: "VAULT", name: "Obsidian Empress Coat", price: "$4,900" },
];

function buildVaultCards() {
  const grid = $("#vcGrid");
  if (!grid) return;
  grid.innerHTML = "";

  VAULT_PIECES.forEach((piece, i) => {
    const card = document.createElement("div");
    card.className = "vc-card";
    card.style.transitionDelay = `${i * 0.1}s`;
    card.innerHTML = `
      <div class="vcc-icon">${piece.icon}</div>
      <span class="vcc-tag">${piece.tag}</span>
      <div class="vcc-name">${piece.name}</div>
      <div class="vcc-price">${piece.price}</div>
    `;
    grid.appendChild(card);

    // Hover ripple
    card.addEventListener("mouseenter", () => addRipple(card));
  });
}

function animateVaultCards() {
  const cards = $$(".vc-card");
  cards.forEach((card, i) => {
    setTimeout(() => card.classList.add("show"), i * 140);
  });
}

/* ─────────────────────────────────────────────
   9. MOBILE NAV
───────────────────────────────────────────── */
function initMobileNav() {
  const burger = $("#burger");
  const mobileNav = $("#mobileNav");
  if (!burger || !mobileNav) return;

  let isOpen = false;

  function toggle() {
    isOpen = !isOpen;
    burger.classList.toggle("open", isOpen);
    mobileNav.classList.toggle("open", isOpen);
    mobileNav.setAttribute("aria-hidden", String(!isOpen));
    burger.setAttribute("aria-expanded", String(isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  burger.addEventListener("click", toggle);

  // Close on nav link click
  $$(".mn-link", mobileNav).forEach((link) => {
    link.addEventListener("click", () => {
      if (isOpen) toggle();
    });
  });

  // Close on escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen) toggle();
  });
}

/* ─────────────────────────────────────────────
   10. SEARCH OVERLAY
───────────────────────────────────────────── */
function initSearch() {
  const btn = $("#searchBtn");
  const overlay = $("#searchOverlay");
  const closeBtn = $("#searchClose");
  const input = $("#searchInput");
  if (!btn || !overlay) return;

  function open() {
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setTimeout(() => input?.focus(), 400);
  }

  function close() {
    overlay.classList.remove("open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (input) input.value = "";
  }

  btn.addEventListener("click", open);
  closeBtn?.addEventListener("click", close);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("open")) close();
  });

  // Tag click fills input
  $$(".so-tag", overlay).forEach((tag) => {
    tag.addEventListener("click", () => {
      if (input) {
        input.value = tag.textContent;
        input.focus();
      }
    });
  });

  // Typing animation in input
  if (input) {
    input.addEventListener(
      "input",
      debounce(() => {
        // Could connect to a real search API here
      }, 300),
    );
  }
}

/* ─────────────────────────────────────────────
   11. CART SIDEBAR
───────────────────────────────────────────── */
const INITIAL_CART = [
  { id: 1, name: "Ivory Drape Gown", price: 2890, qty: 1, icon: "I" },
  { id: 2, name: "Obsidian Blazer", price: 980, qty: 1, icon: "O" },
  { id: 3, name: "Noir Luxe Coat", price: 1240, qty: 1, icon: "N" },
];

function initCart() {
  VF.cartItems = [...INITIAL_CART];

  const cartBtn = $("#cartBtn");
  const cartSidebar = $("#cartSidebar");
  const cartOverlay = $("#cartOverlay");
  const cartClose = $("#cartClose");
  const cartItems = $("#cartItems");
  const cartTotal = $("#cartTotal");
  const bagBadge = $("#bagBadge");

  if (!cartBtn || !cartSidebar) return;

  function openCart() {
    renderCart();
    cartSidebar.classList.add("open");
    cartSidebar.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeCart() {
    cartSidebar.classList.remove("open");
    cartSidebar.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  cartBtn.addEventListener("click", openCart);
  cartClose?.addEventListener("click", closeCart);
  cartOverlay?.addEventListener("click", closeCart);

  function renderCart() {
    if (!cartItems) return;
    cartItems.innerHTML = "";

    if (VF.cartItems.length === 0) {
      cartItems.innerHTML = `
        <div style="text-align:center;padding:60px 20px;color:rgba(244,237,228,0.3)">
          <div style="font-size:2rem;margin-bottom:16px;opacity:0.4">✦</div>
          <p style="font-size:0.72rem;letter-spacing:2px">Your selection is empty</p>
        </div>`;
    } else {
      VF.cartItems.forEach((item) => {
        const el = document.createElement("div");
        el.className = "cart-item";
        el.dataset.id = item.id;
        el.innerHTML = `
          <div class="ci-thumb">${item.icon}</div>
          <div class="ci-info">
            <div class="ci-name">${item.name}</div>
            <div class="ci-price">$${(item.price * item.qty).toLocaleString()}</div>
            <div class="ci-qty">
              <button class="ci-qty-btn ci-dec" aria-label="Decrease qty">−</button>
              <span class="ci-qty-num">${item.qty}</span>
              <button class="ci-qty-btn ci-inc" aria-label="Increase qty">+</button>
            </div>
          </div>
          <button class="ci-remove" aria-label="Remove item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>`;

        el.querySelector(".ci-dec").addEventListener("click", () => {
          const i = VF.cartItems.findIndex((x) => x.id === item.id);
          if (VF.cartItems[i].qty > 1) {
            VF.cartItems[i].qty--;
          } else {
            VF.cartItems.splice(i, 1);
          }
          renderCart();
          updateBadge();
        });

        el.querySelector(".ci-inc").addEventListener("click", () => {
          const i = VF.cartItems.findIndex((x) => x.id === item.id);
          VF.cartItems[i].qty++;
          renderCart();
          updateBadge();
        });

        el.querySelector(".ci-remove").addEventListener("click", () => {
          const i = VF.cartItems.findIndex((x) => x.id === item.id);
          VF.cartItems.splice(i, 1);
          renderCart();
          updateBadge();
          showToast(`${item.name} removed`, "remove");
        });

        cartItems.appendChild(el);
      });
    }

    // Total
    const total = VF.cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
    if (cartTotal) cartTotal.textContent = `$${total.toLocaleString()}`;
  }

  function updateBadge() {
    const count = VF.cartItems.reduce((s, i) => s + i.qty, 0);
    if (bagBadge) {
      bagBadge.textContent = count;
      bagBadge.style.transform = "scale(1.4)";
      setTimeout(() => {
        bagBadge.style.transform = "";
        bagBadge.style.transition = "transform 0.3s";
      }, 200);
    }
  }

  // Add to cart buttons
  $$(".cc-add-cart").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const card = btn.closest(".cs-card");
      const name = card?.querySelector(".cc-name")?.textContent || "Piece";
      const price =
        parseInt(
          (card?.querySelector(".cc-price")?.textContent || "$0").replace(
            /[$,]/g,
            "",
          ),
        ) || 0;
      const icon = name[0];

      const existing = VF.cartItems.find((i) => i.name === name);
      if (existing) {
        existing.qty++;
      } else {
        VF.cartItems.push({ id: Date.now(), name, price, qty: 1, icon });
      }
      updateBadge();
      showToast(`${name} added to your selection`, "add");

      // Button feedback
      btn.textContent = "✓ Added";
      btn.style.background = "rgba(201,169,110,0.3)";
      btn.style.color = "#c9a96e";
      setTimeout(() => {
        btn.textContent = "+ Add to Cart";
        btn.style.background = "";
        btn.style.color = "";
      }, 1800);
    });
  });

  // Checkout button
  const checkout = $(".csb-checkout", cartSidebar);
  if (checkout) {
    checkout.addEventListener("click", () => {
      showToast("Redirecting to checkout…", "info");
      setTimeout(closeCart, 800);
    });
  }
}

/* ─────────────────────────────────────────────
   12. TOAST NOTIFICATIONS
───────────────────────────────────────────── */
function showToast(msg, type = "info") {
  const container = $("#toastContainer");
  if (!container) return;

  const icons = {
    add: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c9a96e" stroke-width="1.5"><path d="M20 6L9 17l-5-5"/></svg>`,
    remove: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e86060" stroke-width="1.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    info: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c9a96e" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  };

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<span class="toast-icon">${icons[type] || icons.info}</span><span class="toast-msg">${msg}</span>`;
  container.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add("show"));
  });

  setTimeout(() => {
    toast.classList.add("hide");
    toast.addEventListener("transitionend", () => toast.remove(), {
      once: true,
    });
  }, 3200);
}

/* ─────────────────────────────────────────────
   13. COLLECTION FILTERS
───────────────────────────────────────────── */
function initFilters() {
  const btns = $$(".csf-btn");
  const cards = $$(".cs-card");
  const indicator = $(".csf-indicator");
  if (!btns.length) return;

  function setIndicator(btn) {
    if (!indicator) return;
    const parent = btn.closest(".cs-filters");
    const pr = parent.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    indicator.style.width = `${br.width}px`;
    indicator.style.transform = `translateX(${br.left - pr.left}px)`;
  }

  // Init indicator position
  const activeBtn = btns.find((b) => b.classList.contains("active"));
  if (activeBtn) setIndicator(activeBtn);

  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      btns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      setIndicator(btn);

      const filter = btn.dataset.filter;

      cards.forEach((card, i) => {
        const cat = card.dataset.category;
        const show = filter === "all" || cat === filter;
        card.style.transition = `opacity 0.4s ease ${i * 0.05}s, transform 0.4s ease ${i * 0.05}s`;
        if (show) {
          card.style.opacity = "";
          card.style.transform = "";
          card.style.pointerEvents = "";
          card.style.display = "";
        } else {
          card.style.opacity = "0";
          card.style.transform = "scale(0.94)";
          card.style.pointerEvents = "none";
          setTimeout(() => {
            if (!show) card.style.display = "none";
          }, 400);
        }
      });
    });
  });
}

/* ─────────────────────────────────────────────
   14. WISHLIST
───────────────────────────────────────────── */
function initWishlist() {
  $$(".cc-wish").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isActive = btn.classList.toggle("active");
      const name =
        btn.closest(".cs-card")?.querySelector(".cc-name")?.textContent ||
        "Piece";
      if (isActive) {
        showToast(`${name} added to wishlist`, "add");
        // Heart burst animation
        heartBurst(btn);
      } else {
        showToast(`${name} removed from wishlist`, "remove");
      }
    });
  });
}

function heartBurst(btn) {
  const rect = btn.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  for (let i = 0; i < 8; i++) {
    const p = document.createElement("div");
    const angle = (i / 8) * Math.PI * 2;
    const dist = Math.random() * 40 + 20;
    p.style.cssText = `
      position:fixed; left:${cx}px; top:${cy}px;
      width:5px; height:5px; border-radius:50%;
      background:#c9a96e; pointer-events:none; z-index:99999;
      transform:translate(-50%,-50%);
      transition: transform 0.6s ease-out, opacity 0.6s ease-out;
    `;
    document.body.appendChild(p);
    requestAnimationFrame(() => {
      p.style.transform = `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist}px)) scale(0)`;
      p.style.opacity = "0";
    });
    setTimeout(() => p.remove(), 600);
  }
}

/* ─────────────────────────────────────────────
   15. QUICK VIEW MODAL
───────────────────────────────────────────── */
function initQuickView() {
  $$(".cc-quick-view").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".cs-card");
      const name = card?.querySelector(".cc-name")?.textContent || "";
      const material = card?.querySelector(".cc-material")?.textContent || "";
      const price = card?.querySelector(".cc-price")?.textContent || "";
      const svgHTML = card?.querySelector(".cc-visual")?.innerHTML || "";

      openQuickView({ name, material, price, svgHTML });
    });
  });
}

function openQuickView({ name, material, price, svgHTML }) {
  // Remove existing
  $("#vf-quick-modal")?.remove();

  const modal = document.createElement("div");
  modal.id = "vf-quick-modal";
  modal.style.cssText = `
    position:fixed; inset:0; z-index:88888; display:flex; align-items:center; justify-content:center;
    background:rgba(0,0,0,0.75); backdrop-filter:blur(12px);
    opacity:0; transition:opacity 0.4s;
  `;

  modal.innerHTML = `
    <div style="
      background:linear-gradient(145deg,#141109,#1c1810);
      border:1px solid rgba(201,169,110,0.2);
      border-radius:6px; padding:52px; max-width:680px; width:90%;
      display:grid; grid-template-columns:1fr 1fr; gap:44px; align-items:center;
      transform:translateY(30px); transition:transform 0.5s cubic-bezier(0.16,1,0.3,1);
      position:relative;
    " id="vf-qm-inner">
      <button id="vf-qm-close" style="
        position:absolute; top:20px; right:20px; background:none; border:none;
        color:rgba(244,237,228,0.4); cursor:none; font-size:1.2rem; line-height:1;
        transition:color 0.2s, transform 0.3s;
      " aria-label="Close">✕</button>

      <div style="display:flex; align-items:center; justify-content:center; min-height:260px;">
        ${svgHTML}
      </div>

      <div>
        <span style="font-size:0.5rem;letter-spacing:5px;color:#c9a96e;text-transform:uppercase;display:block;margin-bottom:14px">✦ QUICK VIEW ✦</span>
        <h2 style="font-family:'Playfair Display',serif;font-size:1.6rem;font-weight:600;margin-bottom:8px;color:#f4ede4">${name}</h2>
        <p style="font-size:0.72rem;color:rgba(244,237,228,0.4);letter-spacing:1px;margin-bottom:20px">${material}</p>
        <div style="font-family:'Playfair Display',serif;font-size:1.8rem;color:#c9a96e;font-weight:600;margin-bottom:28px">${price}</div>

        <div style="display:flex;flex-direction:column;gap:10px;">
          <button onclick="document.getElementById('vf-quick-modal').remove();document.body.style.overflow=''" style="
            padding:14px 24px; background:linear-gradient(135deg,#c9a96e,#8a6030);
            border:none; border-radius:2px; font-family:'Montserrat',sans-serif;
            font-size:0.6rem; letter-spacing:3px; text-transform:uppercase; color:#070503;
            cursor:none; transition:filter 0.3s; width:100%;
          " onmouseover="this.style.filter='brightness(1.1)'" onmouseout="this.style.filter=''">
            Add to Selection
          </button>
          <button onclick="document.getElementById('vf-quick-modal').remove();document.body.style.overflow=''" style="
            padding:12px 24px; background:none;
            border:1px solid rgba(201,169,110,0.3); border-radius:2px;
            font-family:'Montserrat',sans-serif; font-size:0.6rem;
            letter-spacing:3px; text-transform:uppercase; color:rgba(244,237,228,0.5);
            cursor:none; transition:all 0.3s; width:100%;
          " onmouseover="this.style.borderColor='#c9a96e';this.style.color='#c9a96e'" onmouseout="this.style.borderColor='rgba(201,169,110,0.3)';this.style.color='rgba(244,237,228,0.5)'">
            View Full Details
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  document.body.style.overflow = "hidden";

  requestAnimationFrame(() => {
    modal.style.opacity = "1";
    const inner = $("#vf-qm-inner");
    if (inner) inner.style.transform = "translateY(0)";
  });

  function closeModal() {
    modal.style.opacity = "0";
    setTimeout(() => {
      modal.remove();
      document.body.style.overflow = "";
    }, 400);
  }

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  $("#vf-qm-close")?.addEventListener("click", closeModal);
  document.addEventListener("keydown", function onEsc(e) {
    if (e.key === "Escape") {
      closeModal();
      document.removeEventListener("keydown", onEsc);
    }
  });

  // Hover on close
  const closeEl = $("#vf-qm-close");
  if (closeEl) {
    closeEl.addEventListener("mouseenter", () => {
      closeEl.style.color = "#c9a96e";
      closeEl.style.transform = "rotate(90deg)";
    });
    closeEl.addEventListener("mouseleave", () => {
      closeEl.style.color = "rgba(244,237,228,0.4)";
      closeEl.style.transform = "";
    });
  }
}

/* ─────────────────────────────────────────────
   16. AUTH CARD
───────────────────────────────────────────── */
function initAuth() {
  const googleBtn = $("#googleLogin");
  const fbBtn = $("#facebookLogin");
  const emailBtn = $("#emailLogin");
  const emailInput = $("#emailInput");
  const authCard = $("#authCard");

  const providers = {
    google: { name: "Google", color: "#4285F4" },
    facebook: { name: "Facebook", color: "#1877F2" },
  };

  function handleSocialLogin(provider) {
    const p = providers[provider];
    if (!authCard) return;
    // Shimmer effect on card
    authCard.style.boxShadow = `0 0 50px rgba(201,169,110,0.2), 0 0 0 1px rgba(201,169,110,0.3)`;
    setTimeout(() => {
      authCard.style.boxShadow = "";
    }, 800);
    showToast(`Connecting with ${p.name}…`, "info");
  }

  googleBtn?.addEventListener("click", () => handleSocialLogin("google"));
  fbBtn?.addEventListener("click", () => handleSocialLogin("facebook"));

  emailBtn?.addEventListener("click", () => {
    const email = emailInput?.value?.trim();
    if (!email || !email.includes("@")) {
      // Shake animation
      if (emailInput) {
        emailInput.style.animation = "none";
        void emailInput.offsetWidth;
        emailInput.style.animation = "vfShake 0.5s ease";
        emailInput.style.borderBottomColor = "#e86060";
        setTimeout(() => {
          emailInput.style.borderBottomColor = "";
        }, 1000);
      }
      return;
    }
    showToast(`Welcome to the Inner Circle`, "add");
    if (authCard) {
      authCard.style.transform = "scale(1.02)";
      setTimeout(() => {
        authCard.style.transform = "";
        authCard.style.transition = "transform 0.4s";
      }, 300);
    }
  });

  // Inject shake keyframe
  if (!document.getElementById("vf-shake-kf")) {
    const s = document.createElement("style");
    s.id = "vf-shake-kf";
    s.textContent = `@keyframes vfShake {
      0%,100%{transform:translateX(0)}
      20%{transform:translateX(-6px)}
      40%{transform:translateX(6px)}
      60%{transform:translateX(-4px)}
      80%{transform:translateX(4px)}
    }`;
    document.head.appendChild(s);
  }
}

/* ─────────────────────────────────────────────
   17. AUTH SECTION CANVAS
───────────────────────────────────────────── */
function initAuthCanvas() {
  const canvas = $("#asCanvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let W, H;
  const lines = [];

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    buildLines();
  }

  function buildLines() {
    lines.length = 0;
    for (let i = 0; i < 18; i++) {
      lines.push({
        x1: Math.random() * W,
        y1: Math.random() * H,
        x2: Math.random() * W,
        y2: Math.random() * H,
        a: Math.random() * 0.06 + 0.01,
        spd: Math.random() * 0.005 + 0.002,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    t += 0.005;
    lines.forEach((l) => {
      const alpha = l.a * (0.5 + 0.5 * Math.sin(t * l.spd * 60 + l.phase));
      ctx.strokeStyle = `rgba(201,169,110,${alpha})`;
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(l.x1, l.y1);
      ctx.lineTo(l.x2, l.y2);
      ctx.stroke();
    });
    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", debounce(resize, 300));
  draw();
}

/* ─────────────────────────────────────────────
   18. NEWSLETTER FORM
───────────────────────────────────────────── */
function initNewsletter() {
  const form = $(".sfn-form");
  const input = $(".sfn-input", form || document);
  const btn = $(".sfn-btn", form || document);
  if (!btn || !input) return;

  btn.addEventListener("click", () => {
    const email = input.value.trim();
    if (!email || !email.includes("@")) {
      input.style.borderColor = "rgba(232,96,96,0.5)";
      input.focus();
      setTimeout(() => {
        input.style.borderColor = "";
      }, 1200);
      return;
    }
    showToast("You have joined the Inner Circle", "add");
    input.value = "";
    btn.textContent = "✓ Subscribed";
    btn.style.background = "rgba(201,169,110,0.4)";
    setTimeout(() => {
      btn.textContent = "Subscribe";
      btn.style.background = "";
    }, 3000);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") btn.click();
  });
}

/* ─────────────────────────────────────────────
   19. RIPPLE EFFECT (buttons)
───────────────────────────────────────────── */
function addRipple(el) {
  const ripple = document.createElement("span");
  ripple.style.cssText = `
    position:absolute; border-radius:50%;
    background:rgba(201,169,110,0.25); pointer-events:none;
    width:8px; height:8px; left:50%; top:50%;
    transform:translate(-50%,-50%) scale(0);
    animation:vfRipple 0.7s ease-out forwards;
  `;
  el.style.position = "relative";
  el.style.overflow = "hidden";
  el.appendChild(ripple);
  setTimeout(() => ripple.remove(), 700);
}

function initRipples() {
  if (!document.getElementById("vf-ripple-kf")) {
    const s = document.createElement("style");
    s.id = "vf-ripple-kf";
    s.textContent = `@keyframes vfRipple {
      to { transform:translate(-50%,-50%) scale(30); opacity:0; }
    }`;
    document.head.appendChild(s);
  }

  $$(".btn-primary, .btn-ghost, .ac-email-btn, .sfn-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const r = document.createElement("span");
      r.style.cssText = `
        position:absolute; border-radius:50%;
        background:rgba(255,255,255,0.12); pointer-events:none;
        width:8px; height:8px; left:${x}px; top:${y}px;
        transform:translate(-50%,-50%) scale(0);
        animation:vfRipple 0.7s ease-out forwards;
      `;
      btn.style.position = "relative";
      btn.style.overflow = "hidden";
      btn.appendChild(r);
      setTimeout(() => r.remove(), 700);
    });
  });
}

/* ─────────────────────────────────────────────
   20. SMOOTH ANCHOR SCROLLING
───────────────────────────────────────────── */
function initSmoothScroll() {
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const target = $(link.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: "smooth" });
    });
  });
}

/* ─────────────────────────────────────────────
   21. LOOKBOOK HOVER LABELS
───────────────────────────────────────────── */
function initLookbook() {
  $$(".lb-item").forEach((item) => {
    const overlay = item.querySelector(".lb-overlay");
    if (!overlay) return;

    item.addEventListener("mouseenter", () => {
      overlay.style.transform = "translateY(0)";
    });

    // Tilt effect
    item.addEventListener("mousemove", (e) => {
      const rect = item.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
      item.style.transform = `perspective(800px) rotateY(${x}deg) rotateX(${-y}deg) scale(1.02)`;
    });

    item.addEventListener("mouseleave", () => {
      item.style.transform = "";
      item.style.transition = "transform 0.5s cubic-bezier(0.16,1,0.3,1)";
    });
  });
}

/* ─────────────────────────────────────────────
   22. COLLECTION CARD TILT
───────────────────────────────────────────── */
function initCardTilt() {
  $$(".cs-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
      card.style.transform = `translateY(-10px) perspective(600px) rotateY(${x}deg) rotateX(${-y}deg)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transition =
        "transform 0.6s cubic-bezier(0.16,1,0.3,1), border-color 0.4s, box-shadow 0.4s";
      card.style.transform = "";
    });

    card.addEventListener("mouseenter", () => {
      card.style.transition =
        "transform 0.15s ease, border-color 0.4s, box-shadow 0.4s";
    });
  });
}

/* ─────────────────────────────────────────────
   23. SWATCHES
───────────────────────────────────────────── */
function initSwatches() {
  $$(".cc-swatch").forEach((swatch) => {
    swatch.addEventListener("click", () => {
      const siblings = $$(".cc-swatch", swatch.closest(".cc-swatches"));
      siblings.forEach((s) => (s.style.outline = ""));
      swatch.style.outline = "2px solid rgba(201,169,110,0.8)";
      swatch.style.outlineOffset = "2px";
    });
  });
}

/* ─────────────────────────────────────────────
   24. PARALLAX ON SCROLL
───────────────────────────────────────────── */
function initParallax() {
  const elements = [
    { el: $(".at-frame"), factor: 0.08 },
    { el: $(".hero-right"), factor: 0.05 },
  ].filter((x) => x.el);

  if (!elements.length) return;

  window.addEventListener(
    "scroll",
    throttle(() => {
      elements.forEach(({ el, factor }) => {
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2 - window.innerHeight / 2;
        el.style.transform = `translateY(${center * factor}px)`;
      });
    }, 16),
    { passive: true },
  );
}

/* ─────────────────────────────────────────────
   25. KEYBOARD NAVIGATION ACCESSIBILITY
───────────────────────────────────────────── */
function initAccessibility() {
  // Focus visible only on keyboard
  document.addEventListener("mousedown", () => {
    document.body.classList.add("using-mouse");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Tab") document.body.classList.remove("using-mouse");
  });

  const style = document.createElement("style");
  style.textContent = `
    body.using-mouse *:focus { outline: none !important; }
    *:focus-visible { outline: 2px solid #c9a96e !important; outline-offset: 3px !important; }
  `;
  document.head.appendChild(style);

  // Door keyboard access
  $$("#dpLeft, #dpRight").forEach((panel) => {
    panel.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        window.scrollBy({ top: window.innerHeight * 0.5, behavior: "smooth" });
      }
    });
  });
}

/* ─────────────────────────────────────────────
   26. PAGE TRANSITION (nav links)
───────────────────────────────────────────── */
function initPageTransitions() {
  const pt = $("#pageTransition");
  const panels = $$(".pt-panel", pt || document);
  if (!pt || !panels.length) return;

  // Just for effect on external links (not hash links)
  $$('a:not([href^="#"]):not([target])').forEach((link) => {
    const href = link.getAttribute("href");
    if (!href || href.startsWith("javascript") || href.startsWith("mailto"))
      return;

    link.addEventListener("click", (e) => {
      e.preventDefault();
      // Animate panels in
      panels.forEach((p, i) => {
        p.style.transition = `transform 0.55s cubic-bezier(0.76,0,0.24,1) ${i * 0.06}s`;
        p.style.transformOrigin = "bottom";
        p.style.transform = "scaleY(1)";
      });
      setTimeout(() => {
        window.location.href = href;
      }, 700);
    });
  });
}

/* ─────────────────────────────────────────────
   27. ATELIER SECTION — number counter on scroll
───────────────────────────────────────────── */
function initAtelierCounters() {
  const pillars = $$(".atp-number");

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.textContent) || 0;
        const dur = 2000;
        const start = performance.now();
        function tick(now) {
          const p = clamp((now - start) / dur, 0, 1);
          const ease = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(ease * target);
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        obs.unobserve(el);
      });
    },
    { threshold: 0.5 },
  );

  pillars.forEach((p) => obs.observe(p));
  VF.observers.push(obs);
}

/* ─────────────────────────────────────────────
   28. GSAP ENHANCEMENTS (if available)
───────────────────────────────────────────── */
function initGSAP() {
  if (!VF.gsapReady || typeof ScrollTrigger === "undefined") return;

  gsap.registerPlugin(ScrollTrigger);

  // Brand marquee direction on scroll
  const bmTrack = $(".bm-track");
  if (bmTrack) {
    ScrollTrigger.create({
      trigger: ".brand-marquee",
      onUpdate: (self) => {
        const dir = self.direction;
        bmTrack.style.animationDirection = dir === -1 ? "reverse" : "normal";
      },
    });
  }

  // Hero heading parallax
  const heroHeading = $(".hero-heading");
  if (heroHeading) {
    gsap.to(heroHeading, {
      y: -80,
      ease: "none",
      scrollTrigger: {
        trigger: "#hero",
        start: "top top",
        end: "bottom top",
        scrub: 1,
      },
    });
  }

  // Atelier image reveal
  const atFrame = $(".at-frame");
  if (atFrame) {
    gsap.from(atFrame, {
      clipPath: "inset(0 0 100% 0)",
      duration: 1.4,
      ease: "power4.out",
      scrollTrigger: {
        trigger: atFrame,
        start: "top 75%",
      },
    });
  }
}

/* ─────────────────────────────────────────────
   29. WINDOW RESIZE HANDLER
───────────────────────────────────────────── */
function initResize() {
  const handler = debounce(() => {
    // Update CSS variable for viewport height (mobile fix)
    document.documentElement.style.setProperty(
      "--vh",
      `${window.innerHeight * 0.01}px`,
    );
    // Reset door on resize
    VF.doorOpened = false;
    VF.doorFullyRevealed = false;
  }, 250);

  window.addEventListener("resize", handler);
  handler(); // Init
}

/* ─────────────────────────────────────────────
   30. TICKER PAUSE ON HOVER
───────────────────────────────────────────── */
function initTicker() {
  const ticker = $(".header-ticker");
  const track = $(".ticker-track");
  if (!ticker || !track) return;

  ticker.addEventListener("mouseenter", () => {
    track.style.animationPlayState = "paused";
  });
  ticker.addEventListener("mouseleave", () => {
    track.style.animationPlayState = "running";
  });
}

/* ─────────────────────────────────────────────
   INIT — MASTER BOOT SEQUENCE
───────────────────────────────────────────── */
function boot() {
  // Phase 1: Non-visual init (no DOM rendering needed)
  initCursor();
  initScroll();
  initAccessibility();
  initResize();

  // Phase 2: Preloader (kicks off visual loading)
  initPreloader();

  // Phase 3: Everything else (after DOM ready)
  initHeroCanvas();
  initDoor();
  initMobileNav();
  initSearch();
  initCart();
  initFilters();
  initWishlist();
  initQuickView();
  initAuth();
  initAuthCanvas();
  initNewsletter();
  initRipples();
  initSmoothScroll();
  initLookbook();
  initCardTilt();
  initSwatches();
  initParallax();
  initPageTransitions();
  initAtelierCounters();
  initTicker();

  // Phase 4: GSAP (if loaded)
  if (document.readyState === "complete") {
    initGSAP();
  } else {
    window.addEventListener("load", initGSAP, { once: true });
  }
}

/* ─────────────────────────────────────────────
   ENTRY POINT
───────────────────────────────────────────── */
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
