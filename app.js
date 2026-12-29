/* ============================================================
   Nad's Boutique — Application Logic (Vanilla JS, no frameworks)
   ============================================================ */

(function () {
  "use strict";

  /* ---------------- STATE ---------------- */
  const state = {
    cart: loadJSON("nb_cart", []),
    wishlist: loadJSON("nb_wishlist", []),
    user: loadJSON("nb_current_user", null),
    route: "home",
    shopFilters: { category: "all", color: "all", sort: "featured", maxPrice: 100000, query: "" },
    visibleCount: 8,
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* storage full/unavailable */ }
  }

  /* ---------------- ART GENERATION (SVG placeholders, no external images) ---------------- */
  const TONE_GRADIENTS = {
    maroon: ["#7A1F2B", "#9A2E3B", "#3a0f16"],
    green: ["#1B3A2F", "#245240", "#0d1f19"],
    gold: ["#8a6d18", "#C9A227", "#5b4610"],
  };
  function toneFor(category) {
    return CATEGORY_META[category] ? CATEGORY_META[category].tone : "green";
  }
  function hashStr(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }

  /* ---------------- CURATED PHOTOGRAPHY (free-to-use stock, royalty-free) ---------------- */
  function pexelsUrl(id, w) { return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w || 800}`; }
  const IMAGE_IDS = {
    bridal: [18862319, 18932250, 19221260, 19221330, 19248024, 19281272, 19281279, 19281543, 19292780, 19401523, 19401634, 19511807, 19956008, 20420559, 31874446, 20702676],
    casual: [18862631, 18885579, 32532668, 20792022],
    ready: [18976989, 18977034, 19248233, 19733567, 19389292, 29413562],
    sale: [18932250, 18862631, 18976989, 19281543, 32532668, 19733567, 20702676, 19401634],
  };
  const IMAGE_POOLS = Object.fromEntries(Object.entries(IMAGE_IDS).map(([k, ids]) => [k, ids.map((id) => pexelsUrl(id))]));
  function imageFor(product, variant, w) {
    const pool = IMAGE_IDS[product.category] || IMAGE_IDS.bridal;
    const h = hashStr(product.id + variant);
    return pexelsUrl(pool[h % pool.length], w);
  }
  function productPhoto(product, variant, w) {
    return `<img class="ph-img" src="${imageFor(product, variant, w)}" alt="${escapeAttr(product.name)}" loading="lazy" decoding="async" onerror="this.style.display='none'">`;
  }

  // Garment silhouette paths (simple, elegant line-art), chosen by hash
  const SILHOUETTES = [
    // A-line gown
    "M100 40c-14 0-24 12-24 24 0 8 4 14 4 14l-34 150c-6 26 14 46 40 46h28c26 0 46-20 40-46l-34-150s4-6 4-14c0-12-10-24-24-24z",
    // Lehenga / flared skirt
    "M100 36c-16 0-26 14-26 28 0 6 2 10 2 10l4 40h40l4-40s2-4 2-10c0-14-10-28-26-28zM60 114l-38 130c-4 16 8 30 24 30h108c16 0 28-14 24-30l-38-130z",
    // Kurta / straight suit
    "M100 38c-16 0-28 12-28 26 0 6 3 12 3 12l-14 46-14 100c-3 18 10 34 28 34h50c18 0 31-16 28-34l-14-100-14-46s3-6 3-12c0-14-12-26-28-26z",
    // Saree drape
    "M100 34c-15 0-25 13-25 26 0 7 3 12 3 12l-40 60 20 20-16 100c-3 16 9 30 25 30h66c16 0 28-14 25-30l-16-100 20-20-40-60s3-5 3-12c0-13-10-26-25-26z",
  ];

  function svgPlaceholder(product, variant) {
    const tone = toneFor(product.category);
    const [c1, c2, c3] = TONE_GRADIENTS[tone];
    const h = hashStr(product.id + variant);
    const path = SILHOUETTES[h % SILHOUETTES.length];
    const flip = variant === "b" ? "scale(-1,1) translate(-200,0)" : "";
    const rot = variant === "b" ? (h % 5) - 2 : 0;
    const gid = "g" + h;
    const pid = "p" + h;
    const initials = product.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
    return `
    <svg viewBox="0 0 200 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeAttr(product.name)}">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="60%" stop-color="${c2}"/>
          <stop offset="100%" stop-color="${c3}"/>
        </linearGradient>
        <pattern id="${pid}" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#E4C766" opacity="0.35"/>
        </pattern>
      </defs>
      <rect width="200" height="280" fill="url(#${gid})"/>
      <rect width="200" height="280" fill="url(#${pid})"/>
      <g transform="${flip} rotate(${rot} 100 140)" opacity="0.92">
        <path d="${path}" fill="none" stroke="#F7F2E9" stroke-width="2.2" stroke-linejoin="round" opacity="0.85"/>
        <path d="${path}" fill="#F7F2E9" opacity="0.08"/>
      </g>
      <circle cx="30" cy="250" r="26" fill="#F7F2E9" opacity="0.06"/>
      <text x="100" y="270" text-anchor="middle" font-family="Marcellus, serif" font-size="11" fill="#E4C766" opacity="0.55" letter-spacing="2">${escapeAttr(initials)}</text>
    </svg>`;
  }
  function escapeAttr(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  function productArtHTML(product, variant, cls) {
    return `<div class="${cls} tone-${toneFor(product.category)}">${productPhoto(product, variant)}</div>`;
  }

  /* ---------------- TOASTS ---------------- */
  const toastWrap = document.getElementById("toastWrap");
  function toast(msg, type) {
    const el = document.createElement("div");
    el.className = "toast" + (type === "error" ? " error" : "");
    el.innerHTML = `<span>${msg}</span>`;
    toastWrap.appendChild(el);
    setTimeout(() => el.remove(), 3100);
  }

  /* ---------------- HEADER SCROLL ---------------- */
  const header = document.getElementById("siteHeader");
  window.addEventListener("scroll", () => {
    header.classList.toggle("scrolled", window.scrollY > 40);
  }, { passive: true });

  /* ---------------- MOBILE NAV ---------------- */
  const hamburger = document.getElementById("hamburger");
  const mobileNav = document.getElementById("mobileNav");
  const mobileNavOverlay = document.getElementById("mobileNavOverlay");
  function toggleMobileNav(open) {
    const isOpen = open !== undefined ? open : !mobileNav.classList.contains("open");
    mobileNav.classList.toggle("open", isOpen);
    mobileNavOverlay.classList.toggle("open", isOpen);
    hamburger.classList.toggle("open", isOpen);
    hamburger.setAttribute("aria-expanded", String(isOpen));
  }
  hamburger.addEventListener("click", () => toggleMobileNav());
  mobileNavOverlay.addEventListener("click", () => toggleMobileNav(false));
  mobileNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggleMobileNav(false)));

  /* ---------------- SEARCH OVERLAY ---------------- */
  const searchOverlay = document.getElementById("searchOverlay");
  const searchInput = document.getElementById("searchInput");
  const searchResults = document.getElementById("searchResults");
  function openSearch() {
    searchOverlay.classList.add("open");
    setTimeout(() => searchInput.focus(), 200);
  }
  function closeSearch() { searchOverlay.classList.remove("open"); searchInput.value = ""; searchResults.innerHTML = ""; }
  document.getElementById("searchIconBtn").addEventListener("click", openSearch);
  document.getElementById("searchCloseBtn").addEventListener("click", closeSearch);
  searchOverlay.addEventListener("click", (e) => { if (e.target === searchOverlay) closeSearch(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeSearch(); closeCart(); closeAuthModal(); closeQuickView(); closeWishlistModalSafe(); } });
  function closeWishlistModalSafe() { const m = document.getElementById("wishlistModal"); if (m) m.classList.remove("open"); }

  searchInput.addEventListener("input", debounce(() => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) { searchResults.innerHTML = ""; return; }
    const matches = PRODUCTS.filter((p) => p.name.toLowerCase().includes(q) || p.category.includes(q)).slice(0, 6);
    if (!matches.length) {
      searchResults.innerHTML = `<div class="search-hint">No products found for "${escapeAttr(q)}". Try "bridal", "kurti", or "lehenga".</div>`;
      return;
    }
    searchResults.innerHTML = matches.map((p) => `
      <a class="search-result-item" href="#/product/${p.id}">
        <div class="search-thumb tone-${toneFor(p.category)}">${productPhoto(p, "a", 100)}</div>
        <div>
          <div style="font-size:13.5px;font-weight:700;">${escapeAttr(p.name)}</div>
          <div style="font-size:12px;color:#8a8175;">Rs. ${p.price.toLocaleString()}</div>
        </div>
      </a>`).join("");
  }, 200));

  function debounce(fn, ms) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  }

  /* ---------------- ROUTING ---------------- */
  const routes = ["home", "shop", "bridal", "casual", "ready", "sale", "about", "contact", "product"];
  function parseHash() {
    const raw = location.hash.replace(/^#\//, "");
    const [route, param] = raw.split("/");
    return { route: routes.includes(route) ? route : "home", param };
  }
  window.addEventListener("hashchange", () => render());
  function navigate(route, param) {
    location.hash = "/" + route + (param ? "/" + param : "");
  }
  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      navigate(el.getAttribute("data-nav"));
      closeSearch(); toggleMobileNav(false);
    });
  });

  function setActiveNav(route) {
    document.querySelectorAll(".main-nav a, .mobile-nav a").forEach((a) => {
      a.classList.toggle("active", a.getAttribute("data-nav") === route);
    });
  }

  /* ---------------- SCROLL REVEAL ---------------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("in"); revealObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.12 });
  function observeReveals(root) {
    root.querySelectorAll(".reveal, .reveal-stagger").forEach((el) => revealObserver.observe(el));
  }

  /* ---------------- RENDER: HOME ---------------- */
  function renderCategoryCards(container) {
    const cats = Object.keys(CATEGORY_META);
    container.innerHTML = cats.map((cat) => {
      const meta = CATEGORY_META[cat];
      const sample = PRODUCTS.find((p) => p.category === cat);
      return `
      <div class="category-card" data-nav="${cat}" tabindex="0" role="button" aria-label="Shop ${meta.label}">
        <div class="cat-art tone-${meta.tone}">${productPhoto(sample, "a", 700)}</div>
        <div class="cat-overlay"></div>
        <div class="cat-label">
          <span class="eyebrow">${meta.tagline}</span>
          <h3>${meta.label}</h3>
          <div class="cat-cta">Shop Collection →</div>
        </div>
      </div>`;
    }).join("");
    container.querySelectorAll("[data-nav]").forEach((el) => {
      el.addEventListener("click", () => navigate(el.getAttribute("data-nav")));
      el.addEventListener("keydown", (e) => { if (e.key === "Enter") navigate(el.getAttribute("data-nav")); });
    });
  }

  function renderFeatured(container) {
    const featured = [...PRODUCTS].sort((a, b) => b.rating - a.rating).slice(0, 8);
    container.innerHTML = featured.map((p) => productCardHTML(p)).join("");
    bindProductCardEvents(container);
  }

  /* ---------------- PRODUCT CARD ---------------- */
  function productCardHTML(p) {
    const isWished = state.wishlist.includes(p.id);
    return `
    <article class="product-card" data-id="${p.id}">
      <div class="product-media">
        <div class="badge-row">
          ${p.isNew ? '<span class="tag new">New</span>' : ""}
          ${p.originalPrice ? '<span class="tag sale">Sale</span>' : ""}
        </div>
        <button class="wishlist-btn ${isWished ? "active" : ""}" aria-label="Toggle wishlist" data-wish="${p.id}">
          <svg viewBox="0 0 24 24" stroke-width="2"><path d="M12 21s-7.5-4.6-10-9.3C.4 8 2 4 6 4c2.1 0 3.7 1.2 6 3.8C14.3 5.2 15.9 4 18 4c4 0 5.6 4 4 7.7C19.5 16.4 12 21 12 21z"/></svg>
        </button>
        <a href="#/product/${p.id}" aria-label="${escapeAttr(p.name)}">
          ${productArtHTML(p, "a", "art-primary")}
          ${productArtHTML(p, "b", "art-secondary")}
        </a>
        <button class="quick-add" data-quickadd="${p.id}">Add to Cart</button>
      </div>
      <div class="product-info">
        <div class="p-cat">${CATEGORY_META[p.category].label}</div>
        <a href="#/product/${p.id}"><h4>${escapeAttr(p.name)}</h4></a>
        <div class="price-row">
          <span class="price-now">Rs. ${p.price.toLocaleString()}</span>
          ${p.originalPrice ? `<span class="price-old">Rs. ${p.originalPrice.toLocaleString()}</span>` : ""}
        </div>
        <div class="rating-row"><span class="stars">${"★".repeat(Math.round(p.rating))}${"☆".repeat(5 - Math.round(p.rating))}</span> (${p.reviews})</div>
      </div>
    </article>`;
  }

  function bindProductCardEvents(container) {
    container.querySelectorAll("[data-wish]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault(); e.stopPropagation();
        toggleWishlist(btn.getAttribute("data-wish"));
        btn.classList.toggle("active");
      });
    });
    container.querySelectorAll("[data-quickadd]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault(); e.stopPropagation();
        addToCart(btn.getAttribute("data-quickadd"), 1);
      });
    });
  }

  /* ---------------- WISHLIST ---------------- */
  function toggleWishlist(id) {
    const idx = state.wishlist.indexOf(id);
    if (idx >= 0) { state.wishlist.splice(idx, 1); toast("Removed from wishlist"); }
    else { state.wishlist.push(id); toast("Added to wishlist ♥"); }
    saveJSON("nb_wishlist", state.wishlist);
    updateWishlistBadge();
  }
  function updateWishlistBadge() {
    const el = document.getElementById("wishlistBadge");
    el.textContent = state.wishlist.length;
    el.style.display = state.wishlist.length ? "flex" : "none";
  }

  /* ---------------- CART ---------------- */
  function addToCart(id, qty, size) {
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product) return;
    const chosenSize = size || product.sizes[0];
    const existing = state.cart.find((c) => c.id === id && c.size === chosenSize);
    if (existing) existing.qty += qty;
    else state.cart.push({ id, qty, size: chosenSize });
    saveJSON("nb_cart", state.cart);
    updateCartBadge(true);
    renderCartDrawer();
    toast(`${product.name} added to cart!`);
  }
  function updateCartQty(id, size, delta) {
    const item = state.cart.find((c) => c.id === id && c.size === size);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) state.cart = state.cart.filter((c) => !(c.id === id && c.size === size));
    saveJSON("nb_cart", state.cart);
    updateCartBadge(false);
    renderCartDrawer();
  }
  function removeFromCart(id, size) {
    state.cart = state.cart.filter((c) => !(c.id === id && c.size === size));
    saveJSON("nb_cart", state.cart);
    updateCartBadge(false);
    renderCartDrawer();
    toast("Item removed from cart");
  }
  function cartCount() { return state.cart.reduce((sum, c) => sum + c.qty, 0); }
  function cartSubtotal() {
    return state.cart.reduce((sum, c) => {
      const p = PRODUCTS.find((pp) => pp.id === c.id);
      return sum + (p ? p.price * c.qty : 0);
    }, 0);
  }
  function updateCartBadge(pulse) {
    const el = document.getElementById("cartBadge");
    const n = cartCount();
    el.textContent = n;
    el.style.display = n ? "flex" : "none";
    if (pulse) { el.classList.remove("pulse"); void el.offsetWidth; el.classList.add("pulse"); }
  }

  const cartDrawer = document.getElementById("cartDrawer");
  const cartDrawerOverlay = document.getElementById("cartDrawerOverlay");
  function openCart() { renderCartDrawer(); cartDrawer.classList.add("open"); cartDrawerOverlay.classList.add("open"); }
  function closeCart() { cartDrawer.classList.remove("open"); cartDrawerOverlay.classList.remove("open"); }
  document.getElementById("cartIconBtn").addEventListener("click", openCart);
  document.getElementById("cartCloseBtn").addEventListener("click", closeCart);
  cartDrawerOverlay.addEventListener("click", closeCart);

  function renderCartDrawer() {
    const itemsWrap = document.getElementById("cartItemsWrap");
    const summaryWrap = document.getElementById("cartSummaryWrap");
    if (!state.cart.length) {
      itemsWrap.innerHTML = `<div class="cart-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 6h15l-1.5 9h-12z"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/><path d="M6 6L4 3H2"/></svg>
        <p>Your bag is empty.</p>
        <p style="font-size:12px;margin-top:6px;">Discover something beautiful today.</p>
      </div>`;
      summaryWrap.innerHTML = "";
      return;
    }
    itemsWrap.innerHTML = state.cart.map((c) => {
      const p = PRODUCTS.find((pp) => pp.id === c.id);
      if (!p) return "";
      return `
      <div class="cart-item">
        <div class="cart-item-art tone-${toneFor(p.category)}">${productPhoto(p, "a", 140)}</div>
        <div class="cart-item-info">
          <h5>${escapeAttr(p.name)}</h5>
          <div class="cart-item-meta">Size: ${c.size} · Rs. ${p.price.toLocaleString()}</div>
          <div class="qty-control">
            <button data-qty="-1" data-id="${c.id}" data-size="${c.size}" aria-label="Decrease quantity">−</button>
            <span>${c.qty}</span>
            <button data-qty="1" data-id="${c.id}" data-size="${c.size}" aria-label="Increase quantity">+</button>
          </div>
          <a href="#" class="cart-item-remove" data-remove="${c.id}" data-size="${c.size}">Remove</a>
        </div>
        <div class="cart-item-price">Rs. ${(p.price * c.qty).toLocaleString()}</div>
      </div>`;
    }).join("");

    const subtotal = cartSubtotal();
    const shipping = subtotal > 15000 || subtotal === 0 ? 0 : 350;
    summaryWrap.innerHTML = `
      <div class="summary-row"><span>Subtotal</span><span>Rs. ${subtotal.toLocaleString()}</span></div>
      <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? "Free" : "Rs. " + shipping}</span></div>
      <div class="summary-row total"><span>Total</span><span>Rs. ${(subtotal + shipping).toLocaleString()}</span></div>
      <button class="btn-primary" id="checkoutBtn">Proceed to Checkout</button>
    `;
    document.getElementById("checkoutBtn").addEventListener("click", () => {
      if (!state.user) { toast("Please log in to checkout", "error"); closeCart(); openAuthModal("login"); return; }
      toast("Order placed! Thank you for shopping with Nad's Boutique 🌿");
      state.cart = []; saveJSON("nb_cart", state.cart); updateCartBadge(false); renderCartDrawer();
      setTimeout(closeCart, 900);
    });
    itemsWrap.querySelectorAll("[data-qty]").forEach((btn) => {
      btn.addEventListener("click", () => updateCartQty(btn.getAttribute("data-id"), btn.getAttribute("data-size"), Number(btn.getAttribute("data-qty"))));
    });
    itemsWrap.querySelectorAll("[data-remove]").forEach((btn) => {
      btn.addEventListener("click", (e) => { e.preventDefault(); removeFromCart(btn.getAttribute("data-remove"), btn.getAttribute("data-size")); });
    });
  }

  /* ---------------- AUTH ---------------- */
  const authModal = document.getElementById("authModal");
  const authModalBody = document.getElementById("authModalBody");
  function openAuthModal(mode) {
    renderAuthModal(mode || (state.user ? "account" : "login"));
    authModal.classList.add("open");
  }
  function closeAuthModal() { authModal.classList.remove("open"); }
  document.getElementById("authModalClose").addEventListener("click", closeAuthModal);
  authModal.addEventListener("click", (e) => { if (e.target === authModal) closeAuthModal(); });
  document.getElementById("accountBtn").addEventListener("click", () => openAuthModal());

  function getUsers() { return loadJSON("nb_users", {}); }

  function renderAuthModal(mode) {
    if (mode === "account" && state.user) {
      authModalBody.innerHTML = `
        <div class="logged-in-panel">
          <div class="avatar-circle">${state.user.name.charAt(0).toUpperCase()}</div>
          <h2>${escapeAttr(state.user.name)}</h2>
          <p class="modal-sub">${escapeAttr(state.user.email)}</p>
          <button class="btn-primary" id="logoutBtn">Log Out</button>
        </div>`;
      document.getElementById("logoutBtn").addEventListener("click", () => {
        state.user = null; saveJSON("nb_current_user", null);
        toast("Logged out successfully");
        closeAuthModal(); updateAccountBtn();
      });
      return;
    }
    if (mode === "register") {
      authModalBody.innerHTML = `
        <h2>Create Account</h2>
        <p class="modal-sub">Join Nad's Boutique for a personalised experience</p>
        <form id="registerForm" novalidate>
          <div class="form-group" data-field="name"><label>Full Name</label><input type="text" name="name" autocomplete="name"><div class="error-text">Please enter your full name.</div></div>
          <div class="form-group" data-field="email"><label>Email</label><input type="email" name="email" autocomplete="email"><div class="error-text">Please enter a valid email address.</div></div>
          <div class="form-group" data-field="password"><label>Password</label><input type="password" name="password" autocomplete="new-password"><div class="error-text">Password must be at least 6 characters.</div></div>
          <div class="form-group" data-field="confirm"><label>Confirm Password</label><input type="password" name="confirm" autocomplete="new-password"><div class="error-text">Passwords do not match.</div></div>
          <button type="submit" class="btn-primary" style="width:100%;justify-content:center;">Register</button>
        </form>
        <div class="modal-switch">Already have an account? <button id="toLogin">Log in</button></div>`;
      document.getElementById("toLogin").addEventListener("click", () => renderAuthModal("login"));
      document.getElementById("registerForm").addEventListener("submit", handleRegister);
      return;
    }
    // login
    authModalBody.innerHTML = `
      <h2>Welcome Back</h2>
      <p class="modal-sub">Log in to your Nad's Boutique account</p>
      <form id="loginForm" novalidate>
        <div class="form-group" data-field="email"><label>Email</label><input type="email" name="email" autocomplete="email"><div class="error-text">Enter your registered email.</div></div>
        <div class="form-group" data-field="password"><label>Password</label><input type="password" name="password" autocomplete="current-password"><div class="error-text">Invalid email or password.</div></div>
        <button type="submit" class="btn-primary" style="width:100%;justify-content:center;">Log In</button>
      </form>
      <div class="modal-switch">New here? <button id="toRegister">Create an account</button></div>`;
    document.getElementById("toRegister").addEventListener("click", () => renderAuthModal("register"));
    document.getElementById("loginForm").addEventListener("submit", handleLogin);
  }

  function setFieldError(form, field, hasError) {
    const group = form.querySelector(`[data-field="${field}"]`);
    if (group) group.classList.toggle("error", hasError);
  }

  function handleRegister(e) {
    e.preventDefault();
    const form = e.target;
    const name = form.name.value.trim();
    const email = form.email.value.trim().toLowerCase();
    const password = form.password.value;
    const confirm = form.confirm.value;
    let valid = true;
    setFieldError(form, "name", !name); if (!name) valid = false;
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    setFieldError(form, "email", !emailOk); if (!emailOk) valid = false;
    setFieldError(form, "password", password.length < 6); if (password.length < 6) valid = false;
    setFieldError(form, "confirm", confirm !== password); if (confirm !== password) valid = false;
    if (!valid) return;
    const users = getUsers();
    if (users[email]) { setFieldError(form, "email", true); toast("An account with this email already exists", "error"); return; }
    users[email] = { name, email, password };
    saveJSON("nb_users", users);
    state.user = { name, email };
    saveJSON("nb_current_user", state.user);
    toast("Registration successful! Welcome, " + name);
    closeAuthModal(); updateAccountBtn();
  }

  function handleLogin(e) {
    e.preventDefault();
    const form = e.target;
    const email = form.email.value.trim().toLowerCase();
    const password = form.password.value;
    const users = getUsers();
    const record = users[email];
    if (!record || record.password !== password) {
      setFieldError(form, "password", true);
      toast("Invalid email or password.", "error");
      return;
    }
    setFieldError(form, "password", false);
    state.user = { name: record.name, email: record.email };
    saveJSON("nb_current_user", state.user);
    toast("Login successful! Welcome back, " + record.name);
    closeAuthModal(); updateAccountBtn();
  }

  function updateAccountBtn() {
    const btn = document.getElementById("accountBtn");
    btn.innerHTML = state.user ? `<span class="txt">${escapeAttr(state.user.name.split(" ")[0])}</span>` : `<span class="txt">Login</span>`;
  }

  /* ---------------- WISHLIST MODAL ---------------- */
  const wishlistModal = document.getElementById("wishlistModal");
  const wishlistBody = document.getElementById("wishlistBody");
  function openWishlistModal() {
    renderWishlistModal();
    wishlistModal.classList.add("open");
  }
  function closeWishlistModal() { wishlistModal.classList.remove("open"); }
  document.getElementById("wishlistModalClose").addEventListener("click", closeWishlistModal);
  wishlistModal.addEventListener("click", (e) => { if (e.target === wishlistModal) closeWishlistModal(); });
  document.getElementById("wishlistIconBtn").addEventListener("click", openWishlistModal);

  function renderWishlistModal() {
    const items = PRODUCTS.filter((p) => state.wishlist.includes(p.id));
    if (!items.length) {
      wishlistBody.innerHTML = `<div class="cart-empty"><p>Your wishlist is empty.</p><p style="font-size:12px;margin-top:6px;">Tap the heart on any product to save it here.</p></div>`;
      return;
    }
    wishlistBody.innerHTML = items.map((p) => `
      <div class="cart-item">
        <div class="cart-item-art tone-${toneFor(p.category)}">${productPhoto(p, "a", 140)}</div>
        <div class="cart-item-info">
          <h5>${escapeAttr(p.name)}</h5>
          <div class="cart-item-meta">Rs. ${p.price.toLocaleString()}</div>
          <a href="#/product/${p.id}" class="cart-item-remove" style="color:var(--ink-green);" data-wgo="${p.id}">View item</a>
          &nbsp;·&nbsp;
          <a href="#" class="cart-item-remove" data-wremove="${p.id}">Remove</a>
        </div>
      </div>`).join("");
    wishlistBody.querySelectorAll("[data-wgo]").forEach((a) => a.addEventListener("click", closeWishlistModal));
    wishlistBody.querySelectorAll("[data-wremove]").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault(); toggleWishlist(a.getAttribute("data-wremove")); renderWishlistModal();
    }));
  }

  /* ---------------- QUICK VIEW ---------------- */
  const qvModal = document.getElementById("quickViewModal");
  const qvBody = document.getElementById("qvBody");
  function openQuickView(id) {
    const p = PRODUCTS.find((pp) => pp.id === id);
    if (!p) return;
    let chosenSize = p.sizes[0];
    function draw() {
      qvBody.innerHTML = `
        <div class="qv-grid">
          <div class="qv-art tone-${toneFor(p.category)}">${productPhoto(p, "a", 700)}</div>
          <div class="qv-info">
            <div class="p-cat">${CATEGORY_META[p.category].label}</div>
            <h3>${escapeAttr(p.name)}</h3>
            <div class="rating-row" style="margin:8px 0;"><span class="stars">${"★".repeat(Math.round(p.rating))}${"☆".repeat(5 - Math.round(p.rating))}</span> (${p.reviews} reviews)</div>
            <div class="price-row"><span class="price-now">Rs. ${p.price.toLocaleString()}</span>${p.originalPrice ? `<span class="price-old">Rs. ${p.originalPrice.toLocaleString()}</span>` : ""}</div>
            <p style="font-size:13.5px;color:#5c5346;line-height:1.7;margin-top:14px;">Hand-finished in ${p.color.toLowerCase()} tones with intricate embroidery detail. A signature Nad's Boutique piece, tailored for the modern occasion.</p>
            <div class="size-row">
              ${p.sizes.map((s) => `<button class="size-chip ${s === chosenSize ? "active" : ""}" data-size="${s}">${s}</button>`).join("")}
            </div>
            <div class="qv-actions">
              <button class="btn-primary" id="qvAddBtn">Add to Cart</button>
              <button class="icon-btn" id="qvWishBtn" aria-label="Toggle wishlist" style="border:1px solid rgba(20,42,34,0.15);">
                <svg viewBox="0 0 24 24" stroke="${state.wishlist.includes(p.id) ? "var(--maroon)" : "var(--ink-green)"}" fill="${state.wishlist.includes(p.id) ? "var(--maroon)" : "none"}" stroke-width="2"><path d="M12 21s-7.5-4.6-10-9.3C.4 8 2 4 6 4c2.1 0 3.7 1.2 6 3.8C14.3 5.2 15.9 4 18 4c4 0 5.6 4 4 7.7C19.5 16.4 12 21 12 21z"/></svg>
              </button>
            </div>
          </div>
        </div>`;
      qvBody.querySelectorAll(".size-chip").forEach((chip) => chip.addEventListener("click", () => { chosenSize = chip.getAttribute("data-size"); draw(); }));
      document.getElementById("qvAddBtn").addEventListener("click", () => { addToCart(p.id, 1, chosenSize); });
      document.getElementById("qvWishBtn").addEventListener("click", () => { toggleWishlist(p.id); draw(); });
    }
    draw();
    qvModal.classList.add("open");
  }
  function closeQuickView() { qvModal.classList.remove("open"); }
  document.getElementById("qvModalClose").addEventListener("click", closeQuickView);
  qvModal.addEventListener("click", (e) => { if (e.target === qvModal) closeQuickView(); });

  /* ---------------- SHOP / CATEGORY PAGE ---------------- */
  function renderShopPage(root, fixedCategory) {
    const meta = fixedCategory ? CATEGORY_META[fixedCategory] : null;
    root.innerHTML = `
      <div class="page-hero reveal">
        <span class="eyebrow">${fixedCategory ? "Collection" : "The Full Edit"}</span>
        <h1>${fixedCategory ? meta.label : "Shop All"}</h1>
        <p>${fixedCategory ? meta.tagline : "Every silhouette, every occasion — browse our complete edit."}</p>
      </div>
      <div class="section">
        <div class="container">
          <div class="filters-bar reveal">
            <div class="filter-group">
              <label>Category</label>
              <select id="fCategory" ${fixedCategory ? "disabled" : ""}>
                <option value="all">All Categories</option>
                ${Object.keys(CATEGORY_META).map((c) => `<option value="${c}">${CATEGORY_META[c].label}</option>`).join("")}
              </select>
            </div>
            <div class="filter-group">
              <label>Max Price: <span id="priceLabel">Rs. 100,000</span></label>
              <input type="range" id="fPrice" min="2000" max="100000" step="1000" value="100000">
            </div>
            <div class="filter-group">
              <label>Colour</label>
              <div class="filter-swatches" id="fColor"></div>
            </div>
            <div class="filter-group">
              <label>Sort By</label>
              <select id="fSort">
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest</option>
                <option value="popular">Popular</option>
              </select>
            </div>
          </div>
          <div class="results-count" id="resultsCount"></div>
          <div class="product-grid reveal-stagger" id="productGrid"></div>
          <div class="load-more-wrap"><button class="btn-outline-ivory" style="color:var(--ink-green);border-color:var(--ink-green);" id="loadMoreBtn">Load More</button></div>
        </div>
      </div>`;

    state.shopFilters.category = fixedCategory || "all";
    state.visibleCount = 8;

    const colorSet = ["all", ...new Set(PRODUCTS.map((p) => p.color))];
    const colorSwatchHex = { all: "#ffffff", Maroon: "#7A1F2B", Emerald: "#1B3A2F", Gold: "#C9A227", Ivory: "#F7F2E9", Blush: "#E8B4B8", Navy: "#1d2b53", Charcoal: "#2A2420" };
    document.getElementById("fColor").innerHTML = colorSet.map((c) => `<button class="swatch-btn ${c === "all" ? "active" : ""}" data-color="${c}" title="${c}" style="background:${colorSwatchHex[c] || "#ccc"};border:1px solid rgba(0,0,0,0.15);"></button>`).join("");

    const fCategory = document.getElementById("fCategory");
    const fPrice = document.getElementById("fPrice");
    const priceLabel = document.getElementById("priceLabel");
    const fSort = document.getElementById("fSort");
    const fColorWrap = document.getElementById("fColor");

    if (!fixedCategory) {
      fCategory.value = state.shopFilters.category;
      fCategory.addEventListener("change", () => { state.shopFilters.category = fCategory.value; state.visibleCount = 8; drawGrid(); });
    }
    fPrice.addEventListener("input", () => { state.shopFilters.maxPrice = Number(fPrice.value); priceLabel.textContent = "Rs. " + Number(fPrice.value).toLocaleString(); state.visibleCount = 8; drawGrid(); });
    fSort.addEventListener("change", () => { state.shopFilters.sort = fSort.value; drawGrid(); });
    fColorWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-color]");
      if (!btn) return;
      state.shopFilters.color = btn.getAttribute("data-color");
      fColorWrap.querySelectorAll(".swatch-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.visibleCount = 8; drawGrid();
    });
    document.getElementById("loadMoreBtn").addEventListener("click", () => { state.visibleCount += 8; drawGrid(); });

    function getFiltered() {
      let list = PRODUCTS.filter((p) => {
        if (state.shopFilters.category !== "all" && p.category !== state.shopFilters.category) return false;
        if (state.shopFilters.color !== "all" && p.color !== state.shopFilters.color) return false;
        if (p.price > state.shopFilters.maxPrice) return false;
        if (state.shopFilters.query && !p.name.toLowerCase().includes(state.shopFilters.query)) return false;
        return true;
      });
      switch (state.shopFilters.sort) {
        case "price-asc": list.sort((a, b) => a.price - b.price); break;
        case "price-desc": list.sort((a, b) => b.price - a.price); break;
        case "newest": list.sort((a, b) => b.dateAdded - a.dateAdded); break;
        case "popular": list.sort((a, b) => b.reviews - a.reviews); break;
        default: list.sort((a, b) => b.rating - a.rating);
      }
      return list;
    }

    function drawGrid() {
      const list = getFiltered();
      const grid = document.getElementById("productGrid");
      const visible = list.slice(0, state.visibleCount);
      document.getElementById("resultsCount").textContent = `${list.length} product${list.length !== 1 ? "s" : ""} found`;
      document.getElementById("loadMoreBtn").style.display = state.visibleCount >= list.length ? "none" : "inline-flex";
      if (!list.length) {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>No products found</h3><p>Try adjusting your filters or search terms.</p></div>`;
        return;
      }
      grid.innerHTML = visible.map((p) => productCardHTML(p)).join("");
      grid.classList.add("in");
      bindProductCardEvents(grid);
      bindQuickView(grid);
    }
    drawGrid();
    observeReveals(root);
  }

  function bindQuickView(grid) {
    grid.querySelectorAll(".product-card").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("[data-wish]") || e.target.closest("[data-quickadd]")) return;
        e.preventDefault();
        openQuickView(card.getAttribute("data-id"));
      });
    });
  }

  /* ---------------- PRODUCT DETAIL PAGE ---------------- */
  function renderProductPage(root, id) {
    const p = PRODUCTS.find((pp) => pp.id === id);
    if (!p) { root.innerHTML = `<div class="section container"><div class="empty-state"><h3>Product not found</h3><a href="#/shop" class="btn-primary" style="margin-top:14px;display:inline-flex;">Back to Shop</a></div></div>`; return; }
    let chosenSize = p.sizes[0];
    root.innerHTML = `
      <div class="section container reveal">
        <div class="breadcrumb"><a href="#/shop" data-nav="shop">Shop</a> / ${CATEGORY_META[p.category].label} / ${escapeAttr(p.name)}</div>
        <div class="qv-grid" style="margin-top:24px;gap:60px;" id="pdpGrid"></div>
        <div style="margin-top:80px;">
          <div class="section-head"><span class="eyebrow">You May Also Like</span><h2>Complete the Look</h2></div>
          <div class="product-grid reveal-stagger" id="relatedGrid"></div>
        </div>
      </div>`;
    function draw() {
      document.getElementById("pdpGrid").innerHTML = `
        <div class="qv-art tone-${toneFor(p.category)}" style="aspect-ratio:3/4.3;">${productPhoto(p, "a", 900)}</div>
        <div class="qv-info">
          <div class="p-cat">${CATEGORY_META[p.category].label}</div>
          <h3 style="font-size:28px;">${escapeAttr(p.name)}</h3>
          <div class="rating-row" style="margin:10px 0;"><span class="stars">${"★".repeat(Math.round(p.rating))}${"☆".repeat(5 - Math.round(p.rating))}</span> (${p.reviews} reviews)</div>
          <div class="price-row"><span class="price-now" style="font-size:22px;">Rs. ${p.price.toLocaleString()}</span>${p.originalPrice ? `<span class="price-old">Rs. ${p.originalPrice.toLocaleString()}</span>` : ""}</div>
          <p style="font-size:14.5px;color:#5c5346;line-height:1.8;margin-top:16px;max-width:440px;">Hand-finished in ${p.color.toLowerCase()} tones with intricate embroidery detail, crafted from premium fabric for lasting comfort and elegance. A signature Nad's Boutique piece for the modern occasion.</p>
          <div class="size-row">${p.sizes.map((s) => `<button class="size-chip ${s === chosenSize ? "active" : ""}" data-size="${s}">${s}</button>`).join("")}</div>
          <div class="qv-actions">
            <button class="btn-primary" id="pdpAddBtn">Add to Cart</button>
            <button class="icon-btn" id="pdpWishBtn" style="border:1px solid rgba(20,42,34,0.15);">
              <svg viewBox="0 0 24 24" stroke="${state.wishlist.includes(p.id) ? "var(--maroon)" : "var(--ink-green)"}" fill="${state.wishlist.includes(p.id) ? "var(--maroon)" : "none"}" stroke-width="2"><path d="M12 21s-7.5-4.6-10-9.3C.4 8 2 4 6 4c2.1 0 3.7 1.2 6 3.8C14.3 5.2 15.9 4 18 4c4 0 5.6 4 4 7.7C19.5 16.4 12 21 12 21z"/></svg>
            </button>
          </div>
        </div>`;
      document.getElementById("pdpGrid").querySelectorAll(".size-chip").forEach((chip) => chip.addEventListener("click", () => { chosenSize = chip.getAttribute("data-size"); draw(); }));
      document.getElementById("pdpAddBtn").addEventListener("click", () => addToCart(p.id, 1, chosenSize));
      document.getElementById("pdpWishBtn").addEventListener("click", () => { toggleWishlist(p.id); draw(); });
    }
    draw();
    const related = PRODUCTS.filter((pp) => pp.category === p.category && pp.id !== p.id).slice(0, 4);
    const relatedGrid = document.getElementById("relatedGrid");
    relatedGrid.innerHTML = related.map((rp) => productCardHTML(rp)).join("");
    bindProductCardEvents(relatedGrid);
    bindQuickView(relatedGrid);
    observeReveals(root);
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }

  /* ---------------- CONTACT FORM ---------------- */
  function bindContactForm(root) {
    const form = root.querySelector("#contactForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const subject = form.subject.value.trim();
      const message = form.message.value.trim();
      setFieldError(form, "name", !name); if (!name) valid = false;
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      setFieldError(form, "email", !emailOk); if (!emailOk) valid = false;
      setFieldError(form, "subject", !subject); if (!subject) valid = false;
      setFieldError(form, "message", message.length < 10); if (message.length < 10) valid = false;
      if (!valid) return;
      toast("Message sent! We'll be in touch within 24 hours.");
      form.reset();
    });
  }

  /* ---------------- NEWSLETTER ---------------- */
  document.querySelectorAll(".newsletter-form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = form.querySelector("input");
      if (!input.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) { toast("Please enter a valid email", "error"); return; }
      toast("Subscribed! Welcome to the inner circle.");
      input.value = "";
    });
  });

  /* ---------------- MAIN RENDER / ROUTER ---------------- */
  const viewRoot = document.getElementById("viewRoot");

  function render() {
    const { route, param } = parseHash();
    state.route = route;
    setActiveNav(route === "product" ? null : route);
    window.scrollTo({ top: 0 });

    if (route === "home") { viewRoot.innerHTML = homeTemplate(); afterHomeRender(); }
    else if (route === "shop") { viewRoot.innerHTML = `<div id="shopRoot"></div>`; renderShopPage(document.getElementById("shopRoot")); }
    else if (["bridal", "casual", "ready", "sale"].includes(route)) { viewRoot.innerHTML = `<div id="shopRoot"></div>`; renderShopPage(document.getElementById("shopRoot"), route); }
    else if (route === "about") { viewRoot.innerHTML = aboutTemplate(); observeReveals(viewRoot); }
    else if (route === "contact") { viewRoot.innerHTML = contactTemplate(); observeReveals(viewRoot); bindContactForm(viewRoot); }
    else if (route === "product") { viewRoot.innerHTML = `<div id="pdpRoot"></div>`; renderProductPage(document.getElementById("pdpRoot"), param); }
    else { viewRoot.innerHTML = homeTemplate(); afterHomeRender(); }
  }

  function homeTemplate() {
    return `
    <section class="hero">
      <video class="hero-video" autoplay muted loop playsinline preload="auto" poster="${pexelsUrl(20792022, 1600)}">
        <source src="media/hero.mp4" type="video/mp4">
      </video>
      <div class="hero-video-overlay"></div>
      <div class="hero-jaali"></div>
      <div class="hero-arch"></div>
      <div class="container">
        <div class="hero-content">
          <span class="hero-eyebrow">Lahore · Est. Craftsmanship</span>
          <h1>Elegance That <em>Defines</em> You</h1>
          <p class="tagline">Discover timeless fashion — bridal couture, festive ready-to-wear, and everyday elegance — designed for every occasion.</p>
          <div class="hero-ctas">
            <a href="#/shop" class="btn-gold" data-nav="shop">Shop Now</a>
            <a href="#/bridal" class="btn-outline-ivory" data-nav="bridal">View Bridal Edit</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">Our Collections</span>
          <h2>Shop by Category</h2>
          <p>From heirloom bridal wear to easy everyday staples — find the piece for your moment.</p>
        </div>
        <div class="category-grid reveal-stagger" id="categoryGrid"></div>
      </div>
    </section>

    <section class="section alt">
      <div class="container">
        <div class="section-head reveal">
          <span class="eyebrow">Handpicked</span>
          <h2>Featured Pieces</h2>
          <p>Our most-loved silhouettes this season, chosen for their craftsmanship and detail.</p>
        </div>
        <div class="product-grid reveal-stagger" id="featuredGrid"></div>
        <div class="load-more-wrap"><a href="#/shop" class="btn-primary" data-nav="shop">Explore Full Collection</a></div>
      </div>
    </section>

    <div class="jaali-divider"></div>

    <section class="section">
      <div class="container">
        <div class="values-grid reveal-stagger">
          <div class="value-card">
            <svg class="value-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 2l2.9 6.3L21 9.3l-4.6 4.5L17.5 21 12 17.8 6.5 21l1.1-7.2L3 9.3l6.1-1z"/></svg>
            <h4>Hand-Finished Craft</h4>
            <p>Every embroidery detail is finished by hand from our Lahore ateliers.</p>
          </div>
          <div class="value-card">
            <svg class="value-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 12l2-2 4 4 10-10 2 2-12 12z"/></svg>
            <h4>Quality Assured</h4>
            <p>Premium fabrics sourced and tested for comfort that lasts.</p>
          </div>
          <div class="value-card">
            <svg class="value-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M20 7l-9 9-4-4M4 4v16h16"/></svg>
            <h4>Made To Delight</h4>
            <p>Thoughtful service and easy returns, from checkout to your doorstep.</p>
          </div>
        </div>
      </div>
    </section>`;
  }
  function afterHomeRender() {
    renderCategoryCards(document.getElementById("categoryGrid"));
    renderFeatured(document.getElementById("featuredGrid"));
    bindQuickView(document.getElementById("featuredGrid"));
    viewRoot.querySelectorAll("[data-nav]").forEach((el) => {
      el.addEventListener("click", (e) => { e.preventDefault(); navigate(el.getAttribute("data-nav")); });
    });
    observeReveals(viewRoot);
  }

  function aboutTemplate() {
    return `
    <div class="page-hero reveal"><span class="eyebrow">Our Story</span><h1>About Nad's Boutique</h1><p>Where heritage craftsmanship meets modern elegance.</p></div>
    <section class="section">
      <div class="container about-grid">
        <div class="about-art reveal tone-maroon">${productPhoto(PRODUCTS.find((p) => p.category === "bridal"), "a", 900)}</div>
        <div class="about-copy reveal">
          <span class="eyebrow">Since Our First Stitch</span>
          <h2 style="margin:10px 0 18px;">Fashion Rooted in Craft</h2>
          <p>Nad's Boutique began as a small atelier in Lahore, driven by a love of hand embroidery and rich, jewel-toned fabric. Today, we bring that same devotion to every bridal lehenga, festive suit, and everyday kurti we create.</p>
          <p>Our design team blends traditional zardozi and gota techniques with modern silhouettes — because elegance should feel like you, not a costume. Every piece is finished with intention, from the first sketch to the final stitch.</p>
          <p>We believe getting dressed for a milestone moment, or simply for a Tuesday, deserves the same care. That belief shapes everything we make.</p>
          <div class="about-stats">
            <div><div class="stat-num">12+</div><div class="stat-label">Years of Craft</div></div>
            <div><div class="stat-num">70+</div><div class="stat-label">Signature Styles</div></div>
            <div><div class="stat-num">8k+</div><div class="stat-label">Happy Customers</div></div>
          </div>
        </div>
      </div>
    </section>`;
  }

  function contactTemplate() {
    return `
    <div class="page-hero reveal"><span class="eyebrow">Get In Touch</span><h1>Contact Us</h1><p>We'd love to help with your order, sizing, or a special occasion request.</p></div>
    <section class="section">
      <div class="container contact-grid">
        <form id="contactForm" novalidate class="reveal" noValidate>
          <div class="form-group" data-field="name"><label>Name</label><input type="text" name="name"><div class="error-text">Please enter your name.</div></div>
          <div class="form-group" data-field="email"><label>Email</label><input type="email" name="email"><div class="error-text">Please enter a valid email.</div></div>
          <div class="form-group" data-field="subject"><label>Subject</label><input type="text" name="subject"><div class="error-text">Please add a subject.</div></div>
          <div class="form-group" data-field="message"><label>Message</label><textarea name="message" rows="5"></textarea><div class="error-text">Message should be at least 10 characters.</div></div>
          <button type="submit" class="btn-primary" style="width:100%;justify-content:center;">Send Message</button>
        </form>
        <div class="contact-info-card reveal">
          <h3>Visit or Reach Us</h3>
          <div class="contact-info-row"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21s-7-6.2-7-11a7 7 0 1114 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg><span>Gulberg III, Lahore, Pakistan</span></div>
          <div class="contact-info-row"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 4h16v16H4z"/><path d="M4 4l8 8 8-8"/></svg><span>hello@nadsboutique.com</span></div>
          <div class="contact-info-row"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.3 1.8.6 2.7a2 2 0 01-.5 2.1L8 9.7a16 16 0 006 6l1.2-1.2a2 2 0 012.1-.5c.9.3 1.8.5 2.7.6a2 2 0 011.7 2.3z"/></svg><span>+92 300 1234567</span></div>
          <div class="social-row">
            <a href="#" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 22v-9h3l1-4h-4V7c0-1 .3-2 2-2h2V1h-3c-3 0-5 2-5 5v3H6v4h3v9z"/></svg></a>
            <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg></a>
            <a href="#" aria-label="Pinterest"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><path d="M9 17c1-3 1.5-6 2-9M12 12a3 3 0 103-3"/></svg></a>
          </div>
        </div>
      </div>
    </section>`;
  }

  /* ---------------- INIT ---------------- */
  function init() {
    updateCartBadge(false);
    updateWishlistBadge();
    updateAccountBtn();
    render();
    setTimeout(() => document.getElementById("pageLoader").classList.add("hidden"), 500);
  }
  document.addEventListener("DOMContentLoaded", init);
})();
