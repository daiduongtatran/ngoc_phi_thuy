/* =====================================================================
   AN NGỌC CÁC – MAIN.JS
   JavaScript thuần, không thư viện. Dữ liệu sản phẩm lấy từ PRODUCTS
   (data/products.js, được nạp trước file này).
   ===================================================================== */
(function () {
  "use strict";

  /* -------------------------------------------------------------------
     0. CẤU HÌNH & TIỆN ÍCH
     ------------------------------------------------------------------- */
  const CONFIG = {
    pageSize: 8,                 // số sản phẩm hiện lúc đầu
    loadMoreStep: 4,             // thêm bao nhiêu khi bấm "XEM THÊM"
    scrolledOffset: 40,          // cuộn quá bao nhiêu px thì header đổi nền
    zaloUrl: "#",                // TODO: link Zalo, VD "https://zalo.me/0900000000"
    cookieKey: "anc-cookie-consent",
    noticeKey: "anc-notice-closed"
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDesktop = () => window.matchMedia("(min-width: 1100px)").matches;
  const pad2 = (n) => String(n).padStart(2, "0");

  function escapeHtml(str) {
    return String(str ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  // 48000000 -> "48.000.000 ₫"; null -> null (hiển thị "LIÊN HỆ")
  function formatPrice(price) {
    if (price === null || price === undefined || price === "") return null;
    return new Intl.NumberFormat("vi-VN").format(price) + " ₫";
  }
  // Bỏ dấu để tìm "vong tay" vẫn ra "Vòng tay"
  function normalize(str) {
    return String(str).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
  }
  function storage(type) {
    try { return window[type]; } catch (e) { return null; } // trình duyệt chặn storage
  }

  // Khoá cuộn trang (đếm số lớp phủ đang mở)
  let lockCount = 0;
  function lockScroll(on) {
    lockCount = Math.max(0, lockCount + (on ? 1 : -1));
    document.body.classList.toggle("is-locked", lockCount > 0);
  }

  // Giữ phím Tab trong một vùng (modal, ngăn kéo)
  function focusables(root) {
    return $$('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])', root)
      .filter((el) => el.getClientRects().length && !el.closest("[inert]"));
  }
  function trapFocus(root, e) {
    if (e.key !== "Tab") return;
    const list = focusables(root);
    if (!list.length) return;
    const first = list[0], last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* -------------------------------------------------------------------
     1. HIỆN DẦN KHI CUỘN (IntersectionObserver)
     ------------------------------------------------------------------- */
  const revealObserver = ("IntersectionObserver" in window && !reduceMotion)
    ? new IntersectionObserver((entries, obs) => {
        entries.forEach((en) => {
          if (en.isIntersecting) { en.target.classList.add("is-visible"); obs.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 })
    : null;
  function reveal(els) {
    els.forEach((el) => (revealObserver ? revealObserver.observe(el) : el.classList.add("is-visible")));
  }

  /* -------------------------------------------------------------------
     2. HEADER: đổi nền khi cuộn / mở mega menu
     ------------------------------------------------------------------- */
  const header = $("#site-header");
  const headerState = { mega: false, search: false };
  function updateHeader() {
    const scrolled = window.scrollY > CONFIG.scrolledOffset;
    header.classList.toggle("is-scrolled", scrolled);
    header.classList.toggle("is-solid", scrolled || headerState.mega || headerState.search);
  }
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  /* -------------------------------------------------------------------
     3. MEGA MENU (desktop): rê chuột hoặc bấm để mở
     ------------------------------------------------------------------- */
  const navItems = $$(".main-nav__item");
  let openTimer, closeTimer;

  function setMega(item, open) {
    const btn = $(".main-nav__link", item);
    const panel = $(".mega", item);
    btn.setAttribute("aria-expanded", String(open));
    panel.classList.toggle("is-open", open);
  }
  function openMega(item) {
    navItems.forEach((it) => setMega(it, it === item));
    headerState.mega = true; updateHeader();
  }
  function closeMega() {
    navItems.forEach((it) => setMega(it, false));
    headerState.mega = false; updateHeader();
  }

  navItems.forEach((item) => {
    const btn = $(".main-nav__link", item);
    item.addEventListener("mouseenter", () => {
      if (!isDesktop()) return;
      clearTimeout(closeTimer);
      openTimer = setTimeout(() => openMega(item), 90);
    });
    item.addEventListener("mouseleave", () => {
      clearTimeout(openTimer);
      closeTimer = setTimeout(closeMega, 180);
    });
    btn.addEventListener("click", () => {
      const isOpen = btn.getAttribute("aria-expanded") === "true";
      isOpen ? closeMega() : openMega(item);
    });
    // Rời focus khỏi cả mục (bàn phím) thì đóng
    item.addEventListener("focusout", (e) => { if (!item.contains(e.relatedTarget)) setTimeout(() => { if (!item.contains(document.activeElement)) closeMega(); }, 0); });
    $$(".mega a", item).forEach((a) => a.addEventListener("click", closeMega));
  });
  document.addEventListener("click", (e) => { if (headerState.mega && !e.target.closest(".main-nav")) closeMega(); });

  /* -------------------------------------------------------------------
     4. NGĂN KÉO (menu mobile + panel tư vấn) và lớp nền mờ
     ------------------------------------------------------------------- */
  const scrim = $("#scrim");
  const drawerState = { el: null, trigger: null };

  function openDrawer(drawer, trigger) {
    if (drawerState.el) closeDrawer({ restoreFocus: false });
    drawerState.el = drawer; drawerState.trigger = trigger || document.activeElement;
    scrim.hidden = false;
    requestAnimationFrame(() => scrim.classList.add("is-visible"));
    drawer.classList.add("is-open");
    drawer.removeAttribute("inert");
    drawer.setAttribute("aria-hidden", "false");
    if (trigger && trigger.hasAttribute("aria-expanded")) trigger.setAttribute("aria-expanded", "true");
    lockScroll(true);
    setTimeout(() => { const f = focusables(drawer)[0]; if (f) f.focus(); }, 60);
  }
  function closeDrawer({ restoreFocus = true } = {}) {
    const drawer = drawerState.el;
    if (!drawer) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("inert", "");
    drawer.setAttribute("aria-hidden", "true");
    scrim.classList.remove("is-visible");
    setTimeout(() => { if (!drawerState.el) scrim.hidden = true; }, 400);
    const trigger = drawerState.trigger;
    if (trigger && trigger.hasAttribute("aria-expanded")) trigger.setAttribute("aria-expanded", "false");
    drawerState.el = null; drawerState.trigger = null;
    lockScroll(false);
    if (restoreFocus && trigger && document.contains(trigger)) trigger.focus();
  }
  scrim.addEventListener("click", () => closeDrawer());
  $$("[data-close-drawer]").forEach((b) => b.addEventListener("click", () => closeDrawer()));
  $$(".drawer").forEach((d) => d.addEventListener("keydown", (e) => trapFocus(d, e)));

  // ---- Menu mobile: dựng từ menu chính để chỉ sửa một chỗ trong HTML
  const mobileNav = $("#mobile-nav");
  const mobileList = $("#mobile-nav-list");
  navItems.forEach((item, i) => {
    const label = $(".main-nav__link", item).textContent.trim();
    const links = $$(".mega__list a, .mega__all", item);
    const li = document.createElement("li");
    li.innerHTML = `
      <button class="mobile-nav__toggle" type="button" aria-expanded="false" aria-controls="mnav-${i}">${escapeHtml(label)}</button>
      <div class="mobile-nav__sub" id="mnav-${i}" inert><ul></ul></div>`;
    const ul = $("ul", li);
    links.forEach((a) => {
      const sub = document.createElement("li");
      const copy = a.cloneNode(true);
      copy.removeAttribute("class");
      sub.appendChild(copy);
      ul.appendChild(sub);
    });
    mobileList.appendChild(li);
  });
  mobileList.addEventListener("click", (e) => {
    const toggle = e.target.closest(".mobile-nav__toggle");
    if (toggle) {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      const sub = document.getElementById(toggle.getAttribute("aria-controls"));
      toggle.setAttribute("aria-expanded", String(open));
      sub.classList.toggle("is-open", open);
      sub.toggleAttribute("inert", !open);
      return;
    }
    // Bấm link -> đóng menu (trừ khi link vừa mở panel khác, VD "Liên hệ")
    if (e.target.closest("a") && drawerState.el === mobileNav) closeDrawer({ restoreFocus: false });
  });
  const navToggle = $(".nav-toggle");
  navToggle.addEventListener("click", () => openDrawer(mobileNav, navToggle));

  /* -------------------------------------------------------------------
     5. PANEL TƯ VẤN
     ------------------------------------------------------------------- */
  const consult = $("#consult");
  $("#consult-zalo").href = CONFIG.zaloUrl;
  function openConsult(product, trigger) {
    const box = $("#consult-product");
    if (product) {
      $("#consult-img").src = product.image;
      $("#consult-img").alt = product.name;
      $("#consult-name").textContent = product.name;
      $("#consult-code").textContent = `Mã ${product.code} · ${product.grade}`;
      box.hidden = false;
    } else {
      box.hidden = true;
    }
    openDrawer(consult, trigger);
  }
  $$("[data-open-consult]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); openConsult(null, b); }));

  /* -------------------------------------------------------------------
     6. TÌM KIẾM (lọc sản phẩm theo tên / mã)
     ------------------------------------------------------------------- */
  const searchForm = $("#header-search");
  const searchToggle = $(".search-toggle");
  const searchInput = $("#search-input");
  function setSearchOpen(open) {
    searchForm.classList.toggle("is-open", open);
    searchToggle.setAttribute("aria-expanded", String(open));
    headerState.search = open; updateHeader();
    if (open) searchInput.focus();
  }
  searchToggle.addEventListener("click", () => setSearchOpen(!searchForm.classList.contains("is-open")));
  // Mỗi trang tự nghe sự kiện "anc:search" để lọc danh sách của mình.
  // Ô cuộn tới khi bấm Enter: phần tử có [data-search-target].
  const emitSearch = () => document.dispatchEvent(new CustomEvent("anc:search", { detail: searchInput.value.trim() }));
  let searchTimer;
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(emitSearch, 250);
  });
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    emitSearch();
    const target = $("[data-search-target]");
    if (target) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  });

  /* -------------------------------------------------------------------
     7. HERO VIDEO NỀN
     ------------------------------------------------------------------- */
  const heroVideo = $(".hero__video");
  const heroToggle = $("[data-video-toggle]");
  function setHeroPaused(paused) {
    if (paused) heroVideo.pause(); else heroVideo.play().catch(() => {});
    heroToggle.setAttribute("aria-pressed", String(paused));
    heroToggle.setAttribute("aria-label", paused ? "Phát video nền" : "Tạm dừng video nền");
  }
  if (heroVideo && heroToggle) {
    heroToggle.addEventListener("click", () => setHeroPaused(!heroVideo.paused));
    if (reduceMotion) { heroVideo.removeAttribute("autoplay"); setHeroPaused(true); }
  }

  /* -------------------------------------------------------------------
     8. KHÁM PHÁ DANH MỤC (trang chủ) – hai cột so le
     Ô lẻ ở cột trái, ô chẵn ở cột phải (cột phải lùi xuống nửa ô),
     tạo nhịp đối xứng khi cuộn. Dữ liệu: CATEGORIES + SHOWCASE_EXTRA.
     ------------------------------------------------------------------- */
  const products = typeof PRODUCTS !== "undefined" && Array.isArray(PRODUCTS) ? PRODUCTS : [];
  const categories = typeof CATEGORIES !== "undefined" && Array.isArray(CATEGORIES) ? CATEGORIES : [];
  const showcaseExtra = typeof SHOWCASE_EXTRA !== "undefined" && Array.isArray(SHOWCASE_EXTRA) ? SHOWCASE_EXTRA : [];

  const showcase = $("#showcase-grid");
  if (showcase) {
    const tiles = [
      ...categories.map((c) => ({
        name: c.name, image: c.image, href: `danh-muc.html?loai=${encodeURIComponent(c.key)}`,
        note: `${pad2(products.filter((p) => p.category === c.key).length)} sản phẩm`
      })),
      ...showcaseExtra
    ];
    const tile = (t, i) => `
      <a class="show-card fade-up" href="${escapeHtml(t.href)}">
        <span class="show-card__media"><img src="${escapeHtml(t.image)}" alt="" loading="lazy" width="900" height="1350"></span>
        <span class="show-card__bar">
          <span class="show-card__index mono">${pad2(i + 1)}</span>
          <span class="show-card__name">${escapeHtml(t.name)}</span>
          <span class="show-card__note mono">${escapeHtml(t.note || "")}</span>
          <svg class="show-card__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </span>
      </a>`;
    const left = tiles.map((t, i) => (i % 2 === 0 ? tile(t, i) : "")).join("");
    const right = tiles.map((t, i) => (i % 2 === 1 ? tile(t, i) : "")).join("");
    showcase.innerHTML = `<div class="showcase__col">${left}</div><div class="showcase__col showcase__col--offset">${right}</div>`;
  }

  /* -------------------------------------------------------------------
     9. THẺ SẢN PHẨM (dùng chung cho trang chủ và trang danh mục)
     ------------------------------------------------------------------- */
  function cardTemplate(p, i) {
    const id = escapeHtml(p.id);
    const price = formatPrice(p.price);
    const specs = (p.specs || []).map((s) => `<div><dt>${escapeHtml(s.label)}</dt><dd>${escapeHtml(s.value)}</dd></div>`).join("");
    return `
      <article class="card fade-up" data-id="${id}" style="--d:${(i % 4) * 90}ms">
        <div class="card__media">
          <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" width="800" height="800">
          ${p.isNew ? '<span class="badge-new">MỚI</span>' : ""}
        </div>
        <h3 class="card__name">${escapeHtml(p.name)}</h3>
        <p class="card__meta mono">Mã ${escapeHtml(p.code)} · ${escapeHtml(p.grade)}</p>
        <p class="card__price${price ? "" : " mono"}">${price ? escapeHtml(price) : "Liên hệ"}</p>
        <div class="card__actions">
          <button class="card-action" type="button" data-action="gallery" aria-haspopup="dialog">Xem ảnh</button>
          <button class="card-action" type="button" data-action="details" aria-expanded="false" aria-controls="spec-${id}">Chi tiết</button>
          <button class="card-action" type="button" data-action="consult" aria-haspopup="dialog">Tư vấn</button>
        </div>
        <div class="card__details" id="spec-${id}" aria-hidden="true" inert>
          <div><dl class="spec">${specs}</dl></div>
        </div>
      </article>`;
  }

  // Nút trong thẻ (XEM ẢNH / CHI TIẾT / TƯ VẤN) – bắt chung ở document
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".card [data-action]");
    if (!btn) return;
    const card = btn.closest(".card");
    const product = products.find((p) => p.id === card.dataset.id);
    const action = btn.dataset.action;
    if (action === "details") {
      const panel = $(".card__details", card);
      const open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      panel.classList.toggle("is-open", open);
      panel.setAttribute("aria-hidden", String(!open));
      panel.toggleAttribute("inert", !open);
      card.classList.toggle("has-open", open);
    }
    if (action === "gallery") openLightbox(product, btn);
    if (action === "consult") openConsult(product, btn);
  });

  /* -------------------------------------------------------------------
     9b. LƯỚI SẢN PHẨM TRANG CHỦ: lọc, tìm, xem thêm
     ------------------------------------------------------------------- */
  const grid = $("#product-grid");
  if (grid) {
    const loadMoreBtn = $("#load-more");
    const statusEl = $("#products-status");
    const filterBtns = $$(".filter-btn");
    const state = { filter: "all", query: "", visible: CONFIG.pageSize };

    const filtered = () => {
      const q = normalize(state.query);
      return products.filter((p) =>
        (state.filter === "all" || p.category === state.filter) &&
        (!q || normalize(`${p.name} ${p.code}`).includes(q)));
    };

    // reset = true: vẽ lại (khi lọc/tìm); false: nối thêm (khi "XEM THÊM")
    const renderProducts = (reset) => {
      const list = filtered();
      if (reset) { state.visible = CONFIG.pageSize; grid.innerHTML = ""; }
      const slice = list.slice(grid.children.length, state.visible);
      grid.insertAdjacentHTML("beforeend", slice.map(cardTemplate).join(""));
      reveal($$(".card.fade-up:not(.is-visible)", grid));
      const shown = Math.min(state.visible, list.length);
      loadMoreBtn.hidden = shown >= list.length;
      statusEl.textContent = list.length ? `${pad2(shown)} / ${pad2(list.length)} sản phẩm` : "Không tìm thấy sản phẩm phù hợp";
    };

    const setFilter = (value) => {
      state.filter = value;
      filterBtns.forEach((b) => {
        const on = b.dataset.filter === value;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      renderProducts(true);
    };
    filterBtns.forEach((b) => b.addEventListener("click", () => setFilter(b.dataset.filter)));

    // Link có data-filter-link (VD banner) -> lọc sẵn lưới trang chủ
    document.addEventListener("click", (e) => {
      const link = e.target.closest("[data-filter-link]");
      if (link && !e.defaultPrevented) setFilter(link.dataset.filterLink);
    });
    document.addEventListener("anc:search", (e) => { state.query = e.detail; renderProducts(true); });
    loadMoreBtn.addEventListener("click", () => { state.visible += CONFIG.loadMoreStep; renderProducts(false); });

    renderProducts(true);
  }

  /* -------------------------------------------------------------------
     10. LIGHTBOX "XEM ẢNH"
     ------------------------------------------------------------------- */
  const lb = $("#lightbox");
  const lbImg = $(".lightbox__img", lb);
  const lbCaption = $(".lightbox__caption", lb);
  const lbCount = $(".lightbox__count", lb);
  const lbThumbs = $(".lightbox__thumbs", lb);
  const lbState = { images: [], index: 0, trigger: null, name: "" };

  function openLightbox(product, trigger) {
    if (!product) return;
    lbState.images = product.gallery && product.gallery.length ? product.gallery : [{ src: product.image, caption: "Góc chính" }];
    lbState.trigger = trigger; lbState.name = product.name;
    $("#lightbox-title").textContent = product.name;
    lbThumbs.innerHTML = lbState.images.map((img, i) =>
      `<button type="button" data-lb-index="${i}" aria-label="Ảnh ${i + 1}: ${escapeHtml(img.caption)}"><img src="${escapeHtml(img.src)}" alt=""></button>`).join("");
    lb.hidden = false;
    lockScroll(true);
    showImage(0, false);
    $("[data-lb-close].icon-btn", lb).focus();
  }
  function closeLightbox() {
    if (lb.hidden) return;
    lb.hidden = true;
    lockScroll(false);
    if (lbState.trigger) lbState.trigger.focus();
  }
  function showImage(i, animate = true) {
    const total = lbState.images.length;
    lbState.index = (i + total) % total;
    const img = lbState.images[lbState.index];
    const apply = () => { lbImg.src = img.src; lbImg.alt = `${lbState.name} – ${img.caption}`; lbImg.classList.remove("is-switching"); };
    if (animate && !reduceMotion) { lbImg.classList.add("is-switching"); setTimeout(apply, 160); } else apply();
    lbCaption.textContent = img.caption;
    lbCount.textContent = `${pad2(lbState.index + 1)} / ${pad2(total)}`;
    $$("button", lbThumbs).forEach((b, k) => b.setAttribute("aria-current", String(k === lbState.index)));
  }
  $$("[data-lb-close]", lb).forEach((el) => el.addEventListener("click", closeLightbox));
  $("[data-lb-prev]", lb).addEventListener("click", () => showImage(lbState.index - 1));
  $("[data-lb-next]", lb).addEventListener("click", () => showImage(lbState.index + 1));
  lbThumbs.addEventListener("click", (e) => { const b = e.target.closest("[data-lb-index]"); if (b) showImage(Number(b.dataset.lbIndex)); });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") showImage(lbState.index - 1);
    if (e.key === "ArrowRight") showImage(lbState.index + 1);
    trapFocus(lb, e);
  });
  // Vuốt trên điện thoại
  (function swipe() {
    const stage = $(".lightbox__stage", lb);
    let x0 = null, y0 = 0;
    stage.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; x0 = e.clientX; y0 = e.clientY; });
    stage.addEventListener("pointerup", (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) showImage(lbState.index + (dx < 0 ? 1 : -1));
    });
    stage.addEventListener("pointercancel", () => { x0 = null; });
  })();

  /* -------------------------------------------------------------------
     11. VIDEO BANNER: chỉ chạy khi cuộn tới, nút tắt tiếng / tạm dừng
     ------------------------------------------------------------------- */
  $$("video[data-autoplay-inview]").forEach((video) => {
    const box = video.closest(".banner");
    const muteBtn = $("[data-mute-toggle]", box);
    const playBtn = $("[data-play-toggle]", box);
    let userPaused = reduceMotion;
    const syncPlay = () => { playBtn.textContent = video.paused ? "Phát" : "Tạm dừng"; playBtn.setAttribute("aria-pressed", String(video.paused)); };
    video.addEventListener("play", syncPlay);
    video.addEventListener("pause", syncPlay);
    muteBtn.addEventListener("click", () => {
      video.muted = !video.muted;
      muteBtn.textContent = video.muted ? "Bật tiếng" : "Tắt tiếng";
      muteBtn.setAttribute("aria-pressed", String(video.muted));
    });
    playBtn.addEventListener("click", () => {
      if (video.paused) { userPaused = false; video.play().catch(() => {}); }
      else { userPaused = true; video.pause(); }
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => {
        if (en.isIntersecting && !userPaused) video.play().catch(() => {});
        else if (!en.isIntersecting) video.pause();
      }, { threshold: 0.35 }).observe(video);
    }
    syncPlay();
  });

  /* -------------------------------------------------------------------
     12. COOKIE & THÔNG BÁO NHỎ
     ------------------------------------------------------------------- */
  const cookie = $("#cookie");
  const local = storage("localStorage");
  if (!(local && local.getItem(CONFIG.cookieKey))) {
    setTimeout(() => { cookie.hidden = false; document.body.classList.add("has-cookie"); }, 800);
  }
  $$("[data-cookie]", cookie).forEach((b) => b.addEventListener("click", () => {
    if (local) local.setItem(CONFIG.cookieKey, b.dataset.cookie); // "accepted" | "declined"
    cookie.hidden = true;
    document.body.classList.remove("has-cookie");
  }));

  const notice = $("#notice");
  const session = storage("sessionStorage");
  if (!(session && session.getItem(CONFIG.noticeKey))) setTimeout(() => { notice.hidden = false; }, 1500);
  $("#notice-close").addEventListener("click", () => {
    notice.hidden = true;
    if (session) session.setItem(CONFIG.noticeKey, "1");
  });

  /* -------------------------------------------------------------------
     13. PHÍM ESC: đóng lớp trên cùng
     ------------------------------------------------------------------- */
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!lb.hidden) return closeLightbox();
    if (drawerState.el) return closeDrawer();
    if (headerState.mega) { const btn = $('.main-nav__link[aria-expanded="true"]'); closeMega(); if (btn) btn.focus(); return; }
    if (headerState.search) { setSearchOpen(false); searchToggle.focus(); }
  });

  /* -------------------------------------------------------------------
     14. FORM NHẬN TIN (placeholder) & LINH TINH
     ------------------------------------------------------------------- */
  const nlForm = $("#newsletter-form");
  const nlMsg = $("#newsletter-msg");
  nlForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#newsletter-email");
    if (!input.value || !input.checkValidity()) { nlMsg.textContent = "Vui lòng nhập email hợp lệ"; input.focus(); return; }
    // TODO: gửi email tới dịch vụ nhận tin (Mailchimp, Google Form…)
    nlMsg.textContent = "Cảm ơn bạn đã đăng ký";
    nlForm.reset();
  });

  $("#year").textContent = new Date().getFullYear();
  reveal($$(".fade-up:not(.card)"));

  // Dùng chung cho js/category.js (trang danh mục)
  window.ANC = { products, cardTemplate, reveal, formatPrice, normalize, escapeHtml, pad2, reduceMotion };
})();
