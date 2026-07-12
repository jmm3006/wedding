(function () {
  "use strict";

  const API = window.API_BASE || "";
  const $ = (sel) => document.querySelector(sel);
  const $all = (sel) => Array.from(document.querySelectorAll(sel));

  async function api(path, opts = {}) {
    const res = await fetch(API + path, {
      headers: { "Content-Type": "application/json" },
      ...opts,
    });
    if (!res.ok) throw new Error("API xatosi: " + res.status);
    return res.json();
  }

  function fullUrl(url) {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    return API + url;
  }

  // ---------------- LOADER ----------------
  function runLoader(done) {
    const fill = $("#loader-bar");
    const pct = $("#loader-percent");
    let p = 0;
    const timer = setInterval(() => {
      p += Math.random() * 18 + 6;
      if (p >= 100) {
        p = 100;
        clearInterval(timer);
        setTimeout(() => {
          $("#loader").classList.add("hide");
          done();
        }, 400);
      }
      fill.style.width = p + "%";
      pct.textContent = Math.floor(p) + "%";
    }, 220);
  }

  // ---------------- ENVELOPE ----------------
  function showEnvelope() {
    $("#envelope-screen").classList.add("show");
    $("#wax-seal").addEventListener("click", () => {
      $("#envelope").classList.add("open");
      setTimeout(() => {
        $("#envelope-screen").classList.add("dismissed");
        revealSite();
      }, 1600);
    });
  }

  function revealSite() {
    const site = $("#site");
    site.classList.remove("hidden-site");
    site.classList.add("visible");
    $("#music-player").classList.add("visible");
    startScrollReveal();
    tryAutoplayMusic();
  }

  // ---------------- PARTICLES ----------------
  let regenerateParticles = null;
  const DENSITY_MULTIPLIER = { low: 0.45, medium: 1, high: 1.9 };

  function applyParticleDensity(level) {
    if (regenerateParticles) regenerateParticles(DENSITY_MULTIPLIER[level] || 1);
  }

  function initParticles() {
    const canvas = $("#particles-canvas");
    const ctx = canvas.getContext("2d");
    let w, h, particles;
    let multiplier = 1;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    function makeParticles() {
      const count = Math.min(90, Math.floor(((w * h) / 22000) * multiplier));
      particles = Array.from({ length: count }, (_, i) => {
        const isSparkle = i % 9 === 0; // har 9-zarrachadan biri kattaroq, "yaltiroq" bo'ladi
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: isSparkle ? Math.random() * 2 + 1.6 : Math.random() * 1.6 + 0.4,
          vy: Math.random() * 0.25 + 0.05,
          vx: (Math.random() - 0.5) * 0.15,
          alpha: Math.random() * 0.5 + 0.15,
          twinkle: isSparkle,
          twinkleSpeed: Math.random() * 0.02 + 0.01,
          phase: Math.random() * Math.PI * 2,
        };
      });
    }
    resize();
    makeParticles();
    window.addEventListener("resize", () => { resize(); makeParticles(); });
    regenerateParticles = (newMultiplier) => { multiplier = newMultiplier; makeParticles(); };

    function frame() {
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -10) p.y = h + 10;
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        let a = p.alpha;
        if (p.twinkle) {
          p.phase += p.twinkleSpeed;
          a = p.alpha * (0.5 + Math.sin(p.phase) * 0.5);
          // yaltiroq zarrachalar uchun yumshoq porlash (glow)
          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
          glow.addColorStop(0, `rgba(228,201,137,${a})`);
          glow.addColorStop(1, "rgba(228,201,137,0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = a;
        ctx.fillStyle = "#C9A15A";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // ---------------- CURSOR GLOW ----------------
  function initCursor() {
    const glow = $("#cursor-glow");
    if (!glow) return;
    window.addEventListener("mousemove", (e) => {
      glow.style.left = e.clientX + "px";
      glow.style.top = e.clientY + "px";
    });
    $all("a, button, .gallery-item").forEach((el) => {
      el.addEventListener("mouseenter", () => glow.classList.add("hover"));
      el.addEventListener("mouseleave", () => glow.classList.remove("hover"));
    });
  }

  // ---------------- SCROLL REVEAL ----------------
  function startScrollReveal() {
    const items = $all(".reveal-up, .reveal-scale");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.transition = "opacity 1s cubic-bezier(.16,.84,.44,1), transform 1s cubic-bezier(.16,.84,.44,1)";
            entry.target.style.opacity = "1";
            entry.target.style.transform = "none";
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    items.forEach((el, i) => {
      el.style.transitionDelay = (i % 5) * 0.08 + "s";
      io.observe(el);
    });
  }

  // ---------------- COUNTDOWN ----------------
  function startCountdown(targetDateStr) {
    const target = new Date(targetDateStr).getTime();
    function tick() {
      const now = Date.now();
      let diff = Math.max(0, target - now);
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor((diff % 86400000) / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      $("#cd-days").textContent = String(days).padStart(2, "0");
      $("#cd-hours").textContent = String(hours).padStart(2, "0");
      $("#cd-mins").textContent = String(mins).padStart(2, "0");
      $("#cd-secs").textContent = String(secs).padStart(2, "0");
    }
    tick();
    setInterval(tick, 1000);
  }

  // ---------------- CONTENT ----------------
  let SITE_CONTENT = null;

  async function loadContent() {
    const c = await api("/api/content");
    SITE_CONTENT = c;

    document.title = c.seo_title || document.title;
    $("#page-title").textContent = c.seo_title || "";
    $("#page-description").setAttribute("content", c.seo_description || "");

    document.documentElement.lang = c.language || "uz";
    document.documentElement.style.setProperty("--gold", c.primary_color || "#C9A15A");
    document.documentElement.style.setProperty("--ink", c.secondary_color || "#0B0B0E");
    document.documentElement.style.setProperty("--ivory", c.accent_color || "#F5EFE0");
    document.documentElement.style.setProperty("--font-display", `"${c.heading_font || "Playfair Display"}", serif`);
    document.documentElement.style.setProperty("--font-body", `"${c.body_font || "Cormorant Garamond"}", serif`);
    loadGoogleFont(c.heading_font);
    loadGoogleFont(c.body_font);
    applyCustomCss(c.custom_css);
    applySectionToggles(c);

    const brideInitial = (c.bride_name || "M")[0];
    const groomInitial = (c.groom_name || "S")[0];
    $("#loader-initial-a").textContent = brideInitial;
    $("#loader-initial-b").textContent = groomInitial;

    $("#env-bride").textContent = c.bride_name;
    $("#env-groom").textContent = c.groom_name;
    $("#hero-bride").textContent = c.bride_name;
    $("#hero-groom").textContent = c.groom_name;
    $("#ty-bride").textContent = c.bride_name;
    $("#ty-groom").textContent = c.groom_name;

    const dateObj = new Date(c.wedding_date);
    const dateFmt = dateObj.toLocaleDateString("uz-UZ", { day: "numeric", month: "long", year: "numeric" });
    $("#env-date").textContent = dateFmt;
    $("#hero-venue").textContent = `${dateFmt} • ${c.wedding_venue || ""}`;

    $("#hero-subtitle").textContent = c.hero_subtitle || "";
    if (c.hero_background_url) {
      $("#hero-bg").style.backgroundImage = `url('${fullUrl(c.hero_background_url)}')`;
    }

    $("#story-title").textContent = c.story_title || "";
    $("#story-text").textContent = c.story_text || "";

    $("#bride-parents").textContent = c.bride_parents || "—";
    $("#groom-parents").textContent = c.groom_parents || "—";

    if (c.quote_text && c.show_quote !== false) {
      $("#quote-section").style.display = "";
      $("#quote-text").textContent = `"${c.quote_text}"`;
      $("#quote-author").textContent = c.quote_author || "";
    }

    $("#footer-text").textContent = c.footer_text || "";

    initLocation(c);

    startCountdown(c.wedding_date);
    return c;
  }

  function loadGoogleFont(fontName) {
    if (!fontName) return;
    const id = "gf-" + fontName.replace(/[^a-zA-Z0-9]/g, "-");
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontName).replace(/%20/g, "+")}:ital,wght@0,400;0,500;0,600;0,700;1,500&display=swap`;
    document.head.appendChild(link);
  }

  function applyCustomCss(css) {
    let styleTag = document.getElementById("custom-admin-css");
    if (!styleTag) {
      styleTag = document.createElement("style");
      styleTag.id = "custom-admin-css";
      document.head.appendChild(styleTag);
    }
    styleTag.textContent = css || "";
  }

  function applySectionToggles(c) {
    $("#gallery-section").style.display = c.show_gallery === false ? "none" : "";
    $("#schedule-section").style.display = c.show_schedule === false ? "none" : "";
    $("#guestbook").style.display = c.show_guestbook === false ? "none" : "";
  }

  function initLocation(c) {
    if (c.show_location === false) return;
    const lat = parseFloat(c.venue_latitude);
    const lng = parseFloat(c.venue_longitude);
    const hasCoords = !isNaN(lat) && !isNaN(lng);

    if (!hasCoords && !c.maps_url) return; // manzil kiritilmagan bo'lsa, bo'limni yashiramiz

    $("#location-section").style.display = "";
    $("#location-address").textContent = c.wedding_address || c.wedding_venue || "";

    const directionsBtn = $("#directions-btn");
    if (c.maps_url) {
      directionsBtn.href = c.maps_url;
    } else if (hasCoords) {
      directionsBtn.href = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    }

    if (hasCoords && window.L) {
      const map = L.map("map", { scrollWheelZoom: false }).setView([lat, lng], 15);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
      }).addTo(map);
      const goldIcon = L.divIcon({
        className: "gold-marker",
        html: '<div style="width:16px;height:16px;border-radius:50%;background:#C9A15A;border:2px solid #F5EFE0;box-shadow:0 0 10px #C9A15A;"></div>',
        iconSize: [16, 16],
      });
      L.marker([lat, lng], { icon: goldIcon }).addTo(map)
        .bindPopup(c.wedding_venue || "To'y manzili");
    } else {
      // koordinata yo'q, faqat havola bo'lsa — xarita o'rniga izoh ko'rsatamiz
      $(".map-frame").style.display = "none";
    }
  }

  async function loadGallery() {
    const images = await api("/api/gallery");
    const grid = $("#gallery-grid");
    grid.innerHTML = "";
    const floatEnabled = !SITE_CONTENT || SITE_CONTENT.images_float !== false;
    images.forEach((img, i) => {
      const item = document.createElement("div");
      item.className = "gallery-item reveal-up" + (floatEnabled ? " floaty" : "");
      // tasodifiy ozgina og'ish (random tilt) — har bir rasmga o'ziga xos "polaroid" hissi beradi
      const tilt = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 4 - 2; // deterministik pseudo-random
      item.style.setProperty("--tilt", tilt.toFixed(2) + "deg");
      if (floatEnabled) {
        item.style.setProperty("--float-dur", (4 + (i % 4)) + "s");
        item.style.setProperty("--float-delay", ((i % 5) * 0.4) + "s");
      }
      item.innerHTML = `<div class="frame-inner"><img src="${fullUrl(img.url)}" alt="${img.caption || ""}" loading="lazy" /></div><span class="gallery-caption">${img.caption || ""}</span>`;
      item.addEventListener("click", () => openLightbox(fullUrl(img.url)));
      grid.appendChild(item);
    });
  }

  function openLightbox(src) {
    $("#lightbox-img").src = src;
    $("#lightbox").classList.add("show");
  }
  function closeLightbox() {
    $("#lightbox").classList.remove("show");
  }

  async function loadSchedule() {
    const items = await api("/api/schedule");
    const list = $("#timeline-list");
    list.innerHTML = "";
    items.forEach((it) => {
      const row = document.createElement("div");
      row.className = "timeline-item";
      row.innerHTML = `
        <div class="timeline-time">${it.time_label || ""}</div>
        <div>
          <div class="timeline-dot"></div>
          <div class="timeline-title">${it.title || ""}</div>
          <div class="timeline-desc">${it.description || ""}</div>
        </div>`;
      list.appendChild(row);
    });
  }

  async function loadVideo(content) {
    if (content && content.show_video === false) return;
    const v = await api("/api/video");
    if (v.url) {
      $("#video-section").style.display = "";
      const videoEl = $("#wedding-video");
      videoEl.src = fullUrl(v.url);
      if (v.poster_url) videoEl.setAttribute("poster", fullUrl(v.poster_url));
    }
  }

  // ---------------- MUSIC ----------------
  let musicList = [];
  let musicIndex = 0;

  async function loadMusic() {
    musicList = (await api("/api/music")).filter((t) => t.is_active);
    if (!musicList.length) {
      $("#music-player").style.display = "none";
      return;
    }
    setTrack(0);
    $("#music-toggle").addEventListener("click", toggleMusic);
  }

  function setTrack(i) {
    musicIndex = i;
    const t = musicList[i];
    $("#music-title").textContent = t.title || "Nomsiz";
    $("#music-artist").textContent = t.artist || "";
    $("#vinyl-cover").src = fullUrl(t.cover_url) || "";
    const audio = $("#audio-el");
    audio.src = fullUrl(t.url);
  }

  function tryAutoplayMusic() {
    const audio = $("#audio-el");
    audio.play().then(() => {
      $("#vinyl-disc").classList.add("spinning");
    }).catch(() => {
      // Autoplay blocked by browser — user must tap the vinyl to start
    });
  }

  function toggleMusic() {
    const audio = $("#audio-el");
    if (audio.paused) {
      audio.play();
      $("#vinyl-disc").classList.add("spinning");
    } else {
      audio.pause();
      $("#vinyl-disc").classList.remove("spinning");
    }
  }

  // ---------------- RSVP ----------------
  function initRSVP() {
    $("#rsvp-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const status = $("#rsvp-status");
      status.textContent = "Yuborilmoqda...";
      try {
        await api("/api/rsvp", {
          method: "POST",
          body: JSON.stringify({
            full_name: $("#rsvp-name").value,
            phone: $("#rsvp-phone").value,
            guests_count: parseInt($("#rsvp-guests").value || "1", 10),
            attending: document.querySelector('input[name="attending"]:checked').value === "yes",
            message: $("#rsvp-message").value,
          }),
        });
        status.textContent = "Rahmat! Tashrifingiz tasdiqlandi.";
        e.target.reset();
      } catch (err) {
        status.textContent = "Xatolik yuz berdi. Qaytadan urinib ko'ring.";
      }
    });
  }

  // ---------------- GUESTBOOK ----------------
  async function loadGuestbook() {
    const entries = await api("/api/guestbook");
    renderGuestbook(entries);
  }

  function renderGuestbook(entries) {
    const list = $("#guestbook-list");
    list.innerHTML = "";
    entries.forEach((e) => {
      const div = document.createElement("div");
      div.className = "guestbook-entry";
      div.innerHTML = `<div class="gb-name">${escapeHtml(e.name)}</div><div class="gb-message">${escapeHtml(e.message)}</div>`;
      list.appendChild(div);
    });
  }

  function escapeHtml(str) {
    const d = document.createElement("div");
    d.textContent = str;
    return d.innerHTML;
  }

  function initGuestbookForm() {
    $("#guestbook-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await api("/api/guestbook", {
          method: "POST",
          body: JSON.stringify({ name: $("#gb-name").value, message: $("#gb-message").value }),
        });
        e.target.reset();
        loadGuestbook();
      } catch (err) {
        alert("Xatolik yuz berdi. Qaytadan urinib ko'ring.");
      }
    });
  }

  // ---------------- INIT ----------------
  async function init() {
    initParticles();
    initCursor();
    $("#lightbox-close").addEventListener("click", closeLightbox);
    $("#lightbox").addEventListener("click", (e) => { if (e.target.id === "lightbox") closeLightbox(); });
    initRSVP();
    initGuestbookForm();

    try {
      await loadContent();
      applyParticleDensity(SITE_CONTENT ? SITE_CONTENT.particle_density : "medium");
      await Promise.all([loadGallery(), loadSchedule(), loadVideo(SITE_CONTENT), loadMusic(), loadGuestbook()]);
    } catch (err) {
      console.error("Ma'lumotlarni yuklashda xatolik:", err);
    }

    runLoader(() => {
      showEnvelope();
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
