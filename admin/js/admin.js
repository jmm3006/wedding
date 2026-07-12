(function () {
  "use strict";

  const API = window.API_BASE || "";
  const $ = (sel) => document.querySelector(sel);
  const $all = (sel) => Array.from(document.querySelectorAll(sel));
  const TOKEN_KEY = "wedding_admin_token";

  function getToken() { return localStorage.getItem(TOKEN_KEY); }
  function setToken(t) { localStorage.setItem(TOKEN_KEY, t); }
  function clearToken() { localStorage.removeItem(TOKEN_KEY); }

  async function api(path, opts = {}) {
    const headers = { "Content-Type": "application/json", ...(opts.headers || {}) };
    const token = getToken();
    if (token) headers["Authorization"] = "Bearer " + token;
    const res = await fetch(API + path, { ...opts, headers });
    if (res.status === 401) {
      clearToken();
      showLogin();
      throw new Error("Avtorizatsiya muddati tugagan");
    }
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.detail || "Xatolik: " + res.status);
    }
    if (res.status === 204) return null;
    return res.json();
  }

  async function apiUpload(path, file) {
    const token = getToken();
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(API + path, {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
      body: form,
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.detail || "Yuklashda xatolik");
    }
    return res.json();
  }

  function fullUrl(url) {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    return API + url;
  }

  function showLogin() {
    $("#login-screen").classList.remove("hidden");
    $("#dashboard").classList.add("hidden");
  }
  function showDashboard() {
    $("#login-screen").classList.add("hidden");
    $("#dashboard").classList.remove("hidden");
    loadAll();
  }

  // ---------------- LOGIN ----------------
  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorEl = $("#login-error");
    errorEl.textContent = "";
    try {
      const res = await fetch(API + "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: $("#login-username").value,
          password: $("#login-password").value,
        }),
      });
      if (!res.ok) throw new Error("Login yoki parol noto'g'ri");
      const data = await res.json();
      setToken(data.access_token);
      showDashboard();
    } catch (err) {
      errorEl.textContent = err.message;
    }
  });

  $("#logout-btn").addEventListener("click", () => {
    clearToken();
    showLogin();
  });

  // ---------------- TAB NAV ----------------
  $all(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      $all(".nav-btn").forEach((b) => b.classList.remove("active"));
      $all(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      $("#tab-" + btn.dataset.tab).classList.add("active");
    });
  });

  // ---------------- CONTENT TAB ----------------
  const contentFields = [
    "bride_name", "groom_name", "wedding_venue", "wedding_address", "hero_subtitle",
    "hero_background_url", "story_title", "story_text", "bride_parents", "groom_parents",
    "quote_text", "quote_author", "footer_text", "seo_title", "seo_description",
    "venue_latitude", "venue_longitude", "maps_url",
  ];

  async function loadContentTab() {
    const c = await api("/api/content");
    contentFields.forEach((f) => {
      const el = $("#c-" + f);
      if (el) el.value = c[f] || "";
    });
    if (c.wedding_date) {
      const d = new Date(c.wedding_date);
      $("#c-wedding_date").value = d.toISOString().slice(0, 16);
    }
    $("#t-primary_color").value = c.primary_color || "#C9A15A";
    $("#t-secondary_color").value = c.secondary_color || "#0B0B0E";
    $("#t-accent_color").value = c.accent_color || "#F5EFE0";
    $("#t-heading_font").value = c.heading_font || "";
    $("#t-body_font").value = c.body_font || "";
    $("#t-images_float").value = c.images_float === false ? "false" : "true";
    $("#t-particle_density").value = c.particle_density || "medium";
    $("#t-custom_css").value = c.custom_css || "";
    $("#t-show_gallery").checked = c.show_gallery !== false;
    $("#t-show_schedule").checked = c.show_schedule !== false;
    $("#t-show_video").checked = c.show_video !== false;
    $("#t-show_quote").checked = c.show_quote !== false;
    $("#t-show_location").checked = c.show_location !== false;
    $("#t-show_guestbook").checked = c.show_guestbook !== false;
  }

  $("#content-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $("#content-status");
    status.textContent = "Saqlanmoqda...";
    try {
      const payload = {};
      contentFields.forEach((f) => { payload[f] = $("#c-" + f).value; });
      if ($("#c-wedding_date").value) {
        payload.wedding_date = new Date($("#c-wedding_date").value).toISOString();
      }
      await api("/api/content", { method: "PUT", body: JSON.stringify(payload) });
      status.textContent = "Saqlandi ✓";
    } catch (err) {
      status.textContent = "Xatolik: " + err.message;
    }
  });

  $("#theme-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $("#theme-status");
    status.textContent = "Saqlanmoqda...";
    try {
      await api("/api/content", {
        method: "PUT",
        body: JSON.stringify({
          primary_color: $("#t-primary_color").value,
          secondary_color: $("#t-secondary_color").value,
          accent_color: $("#t-accent_color").value,
          heading_font: $("#t-heading_font").value,
          body_font: $("#t-body_font").value,
          images_float: $("#t-images_float").value === "true",
          particle_density: $("#t-particle_density").value,
          custom_css: $("#t-custom_css").value,
          show_gallery: $("#t-show_gallery").checked,
          show_schedule: $("#t-show_schedule").checked,
          show_video: $("#t-show_video").checked,
          show_quote: $("#t-show_quote").checked,
          show_location: $("#t-show_location").checked,
          show_guestbook: $("#t-show_guestbook").checked,
        }),
      });
      status.textContent = "Saqlandi ✓";
    } catch (err) {
      status.textContent = "Xatolik: " + err.message;
    }
  });

  // ---------------- GALLERY TAB ----------------
  async function loadGalleryTab() {
    const images = await api("/api/gallery");
    const grid = $("#gallery-admin-grid");
    grid.innerHTML = "";
    images.forEach((img) => {
      const card = document.createElement("div");
      card.className = "admin-card";
      card.innerHTML = `
        <img src="${fullUrl(img.url)}" alt="" />
        <div class="admin-card-body">
          <input type="text" value="${img.caption || ""}" data-caption />
          <div class="admin-card-actions">
            <button class="btn-small" data-save>Saqlash</button>
            <button class="btn-small danger" data-delete>O'chirish</button>
          </div>
        </div>`;
      card.querySelector("[data-save]").addEventListener("click", async () => {
        await api(`/api/gallery/${img.id}`, {
          method: "PUT",
          body: JSON.stringify({ caption: card.querySelector("[data-caption]").value }),
        });
      });
      card.querySelector("[data-delete]").addEventListener("click", async () => {
        if (!confirm("Rasmni o'chirishni tasdiqlaysizmi?")) return;
        await api(`/api/gallery/${img.id}`, { method: "DELETE" });
        loadGalleryTab();
      });
      grid.appendChild(card);
    });
  }

  $("#gallery-upload-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const file = $("#gallery-file").files[0];
    if (!file) return;
    try {
      const up = await apiUpload("/api/upload/gallery", file);
      await api("/api/gallery", {
        method: "POST",
        body: JSON.stringify({ url: up.url, caption: $("#gallery-caption").value, sort_order: 0 }),
      });
      e.target.reset();
      loadGalleryTab();
    } catch (err) {
      alert(err.message);
    }
  });

  // ---------------- MUSIC TAB ----------------
  async function loadMusicTab() {
    const tracks = await api("/api/music");
    const list = $("#music-admin-list");
    list.innerHTML = "";
    tracks.forEach((t) => {
      const row = document.createElement("div");
      row.className = "list-row";
      row.innerHTML = `
        <div class="grow">
          <div class="title">${t.title || "Nomsiz"} ${t.artist ? "— " + t.artist : ""}</div>
          <div class="meta">${t.is_active ? "Faol" : "Faol emas"}</div>
        </div>
        <button class="btn-small" data-toggle>${t.is_active ? "O'chirish" : "Yoqish"}</button>
        <button class="btn-small danger" data-delete>O'chirish (butunlay)</button>`;
      row.querySelector("[data-toggle]").addEventListener("click", async () => {
        await api(`/api/music/${t.id}`, { method: "PUT", body: JSON.stringify({ is_active: !t.is_active }) });
        loadMusicTab();
      });
      row.querySelector("[data-delete]").addEventListener("click", async () => {
        if (!confirm("Musiqani o'chirishni tasdiqlaysizmi?")) return;
        await api(`/api/music/${t.id}`, { method: "DELETE" });
        loadMusicTab();
      });
      list.appendChild(row);
    });
  }

  $("#music-upload-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const file = $("#music-file").files[0];
    if (!file) return;
    try {
      const up = await apiUpload("/api/upload/music", file);
      await api("/api/music", {
        method: "POST",
        body: JSON.stringify({
          url: up.url,
          title: $("#music-title-input").value,
          artist: $("#music-artist-input").value,
          is_active: true,
        }),
      });
      e.target.reset();
      loadMusicTab();
    } catch (err) {
      alert(err.message);
    }
  });

  // ---------------- VIDEO TAB ----------------
  async function loadVideoTab() {
    const v = await api("/api/video");
    const holder = $("#video-current");
    holder.innerHTML = v.url ? `<video src="${fullUrl(v.url)}" controls></video>` : "<p>Video yuklanmagan</p>";
  }

  $("#video-upload-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const file = $("#video-file").files[0];
    if (!file) return;
    try {
      const up = await apiUpload("/api/upload/video", file);
      await api("/api/video", { method: "PUT", body: JSON.stringify({ url: up.url }) });
      e.target.reset();
      loadVideoTab();
    } catch (err) {
      alert(err.message);
    }
  });

  // ---------------- SCHEDULE TAB ----------------
  async function loadScheduleTab() {
    const items = await api("/api/schedule");
    const list = $("#schedule-admin-list");
    list.innerHTML = "";
    items.forEach((it) => {
      const row = document.createElement("div");
      row.className = "list-row";
      row.innerHTML = `
        <div class="grow">
          <div class="title">${it.time_label} — ${it.title}</div>
          <div class="meta">${it.description || ""}</div>
        </div>
        <button class="btn-small danger" data-delete>O'chirish</button>`;
      row.querySelector("[data-delete]").addEventListener("click", async () => {
        await api(`/api/schedule/${it.id}`, { method: "DELETE" });
        loadScheduleTab();
      });
      list.appendChild(row);
    });
  }

  $("#schedule-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await api("/api/schedule", {
        method: "POST",
        body: JSON.stringify({
          time_label: $("#sch-time").value,
          title: $("#sch-title").value,
          description: $("#sch-desc").value,
          sort_order: 0,
        }),
      });
      e.target.reset();
      loadScheduleTab();
    } catch (err) {
      alert(err.message);
    }
  });

  // ---------------- RSVP TAB ----------------
  async function loadRsvpTab() {
    const entries = await api("/api/rsvp");
    const list = $("#rsvp-admin-list");
    list.innerHTML = entries.length ? "" : "<p>Hozircha tasdiqlar yo'q</p>";
    entries.forEach((r) => {
      const row = document.createElement("div");
      row.className = "list-row";
      row.innerHTML = `
        <div class="grow">
          <div class="title">${r.full_name} ${r.attending ? "✓ Boradi" : "✗ Bormaydi"} (${r.guests_count} kishi)</div>
          <div class="meta">${r.phone || ""} ${r.message ? "— " + r.message : ""}</div>
        </div>
        <button class="btn-small danger" data-delete>O'chirish</button>`;
      row.querySelector("[data-delete]").addEventListener("click", async () => {
        await api(`/api/rsvp/${r.id}`, { method: "DELETE" });
        loadRsvpTab();
      });
      list.appendChild(row);
    });
  }

  // ---------------- GUESTBOOK TAB ----------------
  async function loadGuestbookTab() {
    const entries = await api("/api/guestbook");
    const list = $("#guestbook-admin-list");
    list.innerHTML = entries.length ? "" : "<p>Hozircha yozuvlar yo'q</p>";
    entries.forEach((g) => {
      const row = document.createElement("div");
      row.className = "list-row";
      row.innerHTML = `
        <div class="grow">
          <div class="title">${g.name}</div>
          <div class="meta">${g.message}</div>
        </div>
        <button class="btn-small danger" data-delete>O'chirish</button>`;
      row.querySelector("[data-delete]").addEventListener("click", async () => {
        await api(`/api/guestbook/${g.id}`, { method: "DELETE" });
        loadGuestbookTab();
      });
      list.appendChild(row);
    });
  }

  async function loadAll() {
    try {
      await Promise.all([
        loadContentTab(), loadGalleryTab(), loadMusicTab(),
        loadVideoTab(), loadScheduleTab(), loadRsvpTab(), loadGuestbookTab(),
      ]);
    } catch (err) {
      console.error(err);
    }
  }

  // ---------------- SECURITY / PASSWORD ----------------
  $("#password-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $("#password-status");
    const newPw = $("#pw-new").value;
    const confirmPw = $("#pw-confirm").value;
    if (newPw !== confirmPw) {
      status.textContent = "Yangi parollar bir-biriga mos kelmadi";
      return;
    }
    status.textContent = "Yangilanmoqda...";
    try {
      await api("/api/auth/change-password", {
        method: "PUT",
        body: JSON.stringify({ current_password: $("#pw-current").value, new_password: newPw }),
      });
      status.textContent = "Parol muvaffaqiyatli yangilandi ✓";
      e.target.reset();
    } catch (err) {
      status.textContent = "Xatolik: " + err.message;
    }
  });

  // ---------------- INIT ----------------
  if (getToken()) {
    showDashboard();
  } else {
    showLogin();
  }
})();
