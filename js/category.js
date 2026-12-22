/* =====================================================================
   AN NGỌC CÁC – CATEGORY.JS (trang danh-muc.html)
   Hiện sản phẩm của một danh mục, chia theo phân khúc (TIERS) từ cao cấp
   đến bình dân, kèm giá tham khảo và nút sắp xếp giá.
   Đọc / ghi tham số trên địa chỉ trang:
     danh-muc.html?loai=vong-tay&tier=cao-cap&sort=asc
     loai : key trong CATEGORIES (bỏ trống = tất cả)
     tier : key trong TIERS (bỏ trống = mọi phân khúc)
     sort : "asc" (thấp → cao) | "desc" (cao → thấp) | bỏ trống = mặc định
   Cần nạp sau data/products.js và js/main.js (dùng window.ANC).
   ===================================================================== */
(function () {
  "use strict";

  const ANC = window.ANC;
  const root = document.getElementById("tier-sections");
  if (!ANC || !root) return;

  const { products, cardTemplate, reveal, formatPrice, normalize, escapeHtml, pad2 } = ANC;
  const categories = typeof CATEGORIES !== "undefined" ? CATEGORIES : [];
  const tiers = typeof TIERS !== "undefined" ? TIERS : [];
  const $ = (sel, r = document) => r.querySelector(sel);
  const $$ = (sel, r = document) => Array.from(r.querySelectorAll(sel));

  const ALL_IMAGE = "assets/images/category-05.jpg";   // ảnh nền khi xem "Tất cả"
  const ALL_DESC = "Toàn bộ trang sức phỉ thúy của An Ngọc Các, chia theo phân khúc để bạn dễ so sánh.";

  /* -------------------------------------------------------------------
     TRẠNG THÁI (đồng bộ với địa chỉ trang)
     ------------------------------------------------------------------- */
  const params = new URLSearchParams(location.search);
  const state = {
    loai: categories.some((c) => c.key === params.get("loai")) ? params.get("loai") : "all",
    tier: tiers.some((t) => t.key === params.get("tier")) ? params.get("tier") : "all",
    sort: ["asc", "desc"].includes(params.get("sort")) ? params.get("sort") : "default",
    query: ""
  };

  function syncUrl() {
    const q = new URLSearchParams();
    if (state.loai !== "all") q.set("loai", state.loai);
    if (state.tier !== "all") q.set("tier", state.tier);
    if (state.sort !== "default") q.set("sort", state.sort);
    const url = location.pathname + (q.toString() ? "?" + q : "");
    try { history.replaceState(null, "", url); } catch (e) { /* file:// trên vài trình duyệt */ }
  }

  /* -------------------------------------------------------------------
     DỰNG NÚT (tab danh mục, chip phân khúc)
     ------------------------------------------------------------------- */
  const tabsEl = $("#cat-tabs");
  tabsEl.innerHTML = [{ key: "all", name: "Tất cả" }, ...categories]
    .map((c) => `<button class="filter-btn" type="button" data-loai="${escapeHtml(c.key)}" aria-pressed="false">${escapeHtml(c.name)}</button>`)
    .join("");

  const chipsEl = $("#tier-chips");
  chipsEl.innerHTML = [{ key: "all", name: "Mọi phân khúc" }, ...tiers]
    .map((t) => `<button class="chip" type="button" data-tier="${escapeHtml(t.key)}" aria-pressed="false">${escapeHtml(t.name)}</button>`)
    .join("");

  const sortBtns = $$("[data-sort]");

  /* -------------------------------------------------------------------
     VẼ TRANG
     ------------------------------------------------------------------- */
  // Giá null ("Liên hệ") luôn xếp cuối
  const byPrice = (dir) => (a, b) => {
    if (a.price == null && b.price == null) return 0;
    if (a.price == null) return 1;
    if (b.price == null) return -1;
    return dir === "asc" ? a.price - b.price : b.price - a.price;
  };

  function priceRange(list) {
    const prices = list.map((p) => p.price).filter((v) => v != null);
    if (!prices.length) return "";
    const lo = Math.min(...prices), hi = Math.max(...prices);
    return lo === hi ? formatPrice(lo) : `${formatPrice(lo)} – ${formatPrice(hi)}`;
  }

  function renderHero() {
    const cat = categories.find((c) => c.key === state.loai);
    const name = cat ? cat.name : "Toàn bộ sản phẩm";
    $("#cat-title").textContent = name;
    $("#cat-crumb").textContent = name;
    $("#cat-desc").textContent = cat ? cat.desc : ALL_DESC;
    $("#cat-hero-img").src = cat ? cat.image : ALL_IMAGE;
    document.title = `${name} – An Ngọc Các`;
  }

  function render() {
    const q = normalize(state.query);
    const inCat = products.filter((p) =>
      (state.loai === "all" || p.category === state.loai) &&
      (!q || normalize(`${p.name} ${p.code}`).includes(q)));

    // Thứ tự phân khúc: mặc định & cao→thấp = cao cấp trước; thấp→cao = bình dân trước
    let tierList = tiers.filter((t) => state.tier === "all" || t.key === state.tier);
    if (state.sort === "asc") tierList = tierList.slice().reverse();

    let total = 0, index = 0;
    root.innerHTML = tierList.map((t) => {
      let list = inCat.filter((p) => p.tier === t.key);
      if (state.sort !== "default") list = list.slice().sort(byPrice(state.sort));
      total += list.length;
      const range = priceRange(list);
      const body = list.length
        ? `<div class="product-grid">${list.map((p) => cardTemplate(p, index++)).join("")}</div>`
        : `<p class="tier__empty mono">Đang cập nhật sản phẩm cho phân khúc này</p>`;
      return `
        <section class="tier" aria-labelledby="tier-${escapeHtml(t.key)}">
          <header class="tier__head">
            <div class="tier__title-wrap">
              <h2 class="tier__title" id="tier-${escapeHtml(t.key)}">${escapeHtml(t.name)}</h2>
              <span class="tier__count mono">${pad2(list.length)} sản phẩm</span>
            </div>
            <p class="tier__desc">${escapeHtml(t.desc || "")}</p>
            <dl class="tier__price">
              <div><dt class="mono">Giá tham khảo</dt><dd>${escapeHtml(t.priceHint || "")}</dd></div>
              ${range ? `<div><dt class="mono">Trong mục này</dt><dd>${escapeHtml(range)}</dd></div>` : ""}
            </dl>
          </header>
          ${body}
        </section>`;
    }).join("");

    reveal($$(".card.fade-up", root));
    $("#listing-status").textContent = total
      ? `${pad2(total)} sản phẩm${state.query ? ` khớp “${state.query}”` : ""}`
      : "Không tìm thấy sản phẩm phù hợp";

    // Trạng thái nút
    $$("[data-loai]", tabsEl).forEach((b) => setPressed(b, b.dataset.loai === state.loai));
    $$("[data-tier]", chipsEl).forEach((b) => setPressed(b, b.dataset.tier === state.tier));
    sortBtns.forEach((b) => setPressed(b, b.dataset.sort === state.sort));
  }

  function setPressed(btn, on) {
    btn.classList.toggle("is-active", on);
    btn.setAttribute("aria-pressed", String(on));
  }

  /* -------------------------------------------------------------------
     SỰ KIỆN
     ------------------------------------------------------------------- */
  tabsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-loai]");
    if (!b) return;
    state.loai = b.dataset.loai;
    renderHero(); render(); syncUrl();
  });
  chipsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tier]");
    if (!b) return;
    state.tier = b.dataset.tier;
    render(); syncUrl();
  });
  sortBtns.forEach((b) => b.addEventListener("click", () => {
    state.sort = b.dataset.sort;
    render(); syncUrl();
  }));
  document.addEventListener("anc:search", (e) => { state.query = e.detail; render(); });

  // Link menu trỏ tới chính trang này (VD mega menu "Nhẫn") -> đổi tại chỗ, không tải lại
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="danh-muc.html"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const q = new URLSearchParams(a.getAttribute("href").split("?")[1] || "");
    e.preventDefault();
    state.loai = categories.some((c) => c.key === q.get("loai")) ? q.get("loai") : "all";
    state.tier = tiers.some((t) => t.key === q.get("tier")) ? q.get("tier") : "all";
    state.sort = "default";
    renderHero(); render(); syncUrl();
    window.scrollTo({ top: 0, behavior: ANC.reduceMotion ? "auto" : "smooth" });
  });

  renderHero();
  render();
})();
