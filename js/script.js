const products = [
  { id: 1, name: "Apple iPad Air 13 2026 M4 128GB Wi-Fi Starlight", price: 2999, old: 3199, img: "images/product-1.png", storage: "128 GB", chip: "M4", bf: true, new: false },
  { id: 2, name: "Apple iPad Air 13 2026 M4 128GB Wi-Fi Purple", price: 2999, old: 3199, img: "images/product-2.png", storage: "128 GB", chip: "M4", bf: true, new: false },
  { id: 3, name: "Apple iPad Air 11 2026 M4 128GB Wi-Fi Space Grey", price: 2199, old: 2349, img: "images/product-3.png", storage: "128 GB", chip: "M4", bf: true, new: false },
  { id: 4, name: "Apple iPad Air 11 2026 M4 128GB Wi-Fi Purple", price: 2199, old: 2349, img: "images/product-4.png", storage: "128 GB", chip: "M4", bf: true, new: false },
  { id: 5, name: "Apple iPad Air 11 2026 M4 128GB Wi-Fi Blue", price: 2199, old: 2349, img: "images/product-5.png", storage: "128 GB", chip: "M4", bf: true, new: false },
  { id: 6, name: "Apple iPad Mini 2026 8th Generation A20 Pro Nano", price: 3149, old: null, img: "images/product-6.png", storage: "128 GB", chip: "A20 Pro", bf: false, new: false },
  { id: 7, name: "Apple iPad Mini 2026 8th Generation A20 Pro Standart", price: 2779, old: null, img: "images/product-7.png", storage: "128 GB", chip: "A20 Pro", bf: false, new: true },
  { id: 8, name: "Apple iPad Mini 2026 8th Generation A20 Pro Standart", price: 2779, old: null, img: "images/product-8.png", storage: "128 GB", chip: "A20 Pro", bf: false, new: false },
  { id: 9, name: "Apple iPad Mini 2026 8th Generation A16 Bionic", price: 2399, old: null, img: "images/product-9.png", storage: "128 GB", chip: "A16 Bionic", bf: false, new: false },
  { id: 10, name: "Apple iPad Mini 2026 8th Generation A16 Bionic", price: 2399, old: null, img: "images/product-10.png", storage: "128 GB", chip: "A16 Bionic", bf: false, new: false },
  { id: 11, name: "Apple iPad Air 11 2026 M4 256GB Wi-Fi Space Grey", price: 2599, old: 2749, img: "images/product-11.png", storage: "256 GB", chip: "M4", bf: true, new: false },
  { id: 12, name: "Apple iPad 2025 11th Generation Wi-Fi 128GB", price: 1399, old: null, img: "images/product-12.png", storage: "128 GB", chip: "A16", bf: true, new: false }
    ];

    // cart: { [productId]: quantity }
    let cart = {};
    try {
      cart = JSON.parse(localStorage.getItem("zoommer_cart") || "{}");
    } catch (_) { cart = {}; }

    const grid = document.getElementById("productGrid");
    const cartCountEl = document.getElementById("cartCount");
    const cartDrawerCount = document.getElementById("cartDrawerCount");
    const toast = document.getElementById("toast");
    const toastText = document.getElementById("toastText");
    const resultCount = document.getElementById("resultCount");
    const cartOverlay = document.getElementById("cartOverlay");
    const cartDrawer = document.getElementById("cartDrawer");
    const cartItemsEl = document.getElementById("cartItems");
    const cartEmpty = document.getElementById("cartEmpty");
    const cartFooter = document.getElementById("cartFooter");
    const cartSubtotalEl = document.getElementById("cartSubtotal");
    const cartShippingEl = document.getElementById("cartShipping");
    const cartTotalEl = document.getElementById("cartTotal");

    function formatPrice(n) {
      return Math.round(n).toLocaleString("ka-GE") + " ₾";
    }

    function discountPercent(p) {
      if (!p.old) return 0;
      return Math.round(((p.old - p.price) / p.old) * 100);
    }

    function cartTotalQty() {
      return Object.values(cart).reduce((s, q) => s + q, 0);
    }

    function saveCart() {
      localStorage.setItem("zoommer_cart", JSON.stringify(cart));
      updateCartBadge();
    }

    function updateCartBadge() {
      const n = cartTotalQty();
      cartCountEl.textContent = n;
      cartDrawerCount.textContent = n;
      cartCountEl.style.display = n > 0 ? "grid" : "none";
    }

    function openCart() {
      cartOverlay.classList.add("open");
      cartDrawer.classList.add("open");
      document.body.style.overflow = "hidden";
      renderCart();
    }

    function closeCart() {
      cartOverlay.classList.remove("open");
      cartDrawer.classList.remove("open");
      document.body.style.overflow = "";
    }

    function addToCart(id, qty = 1) {
      id = String(id);
      cart[id] = (cart[id] || 0) + qty;
      saveCart();
      const p = products.find((x) => x.id === +id);
      showToast("დამატებულია: " + (p ? p.name.split(" ").slice(0, 4).join(" ") + "…" : "პროდუქტი"));
    }

    function setQty(id, qty) {
      id = String(id);
      if (qty <= 0) {
        delete cart[id];
      } else {
        cart[id] = qty;
      }
      saveCart();
      renderCart();
    }

    function removeFromCart(id) {
      delete cart[String(id)];
      saveCart();
      renderCart();
      showToast("პროდუქტი ამოშლილია კალათიდან");
    }

    function clearCart() {
      cart = {};
      saveCart();
      renderCart();
      showToast("კალათა გასუფთავებულია");
    }

    function renderCart() {
      const ids = Object.keys(cart);
      if (ids.length === 0) {
        cartEmpty.style.display = "block";
        cartItemsEl.innerHTML = "";
        cartFooter.style.display = "none";
        return;
      }
      cartEmpty.style.display = "none";
      cartFooter.style.display = "block";

      let subtotal = 0;
      cartItemsEl.innerHTML = ids.map((id) => {
        const p = products.find((x) => x.id === +id);
        if (!p) return "";
        const q = cart[id];
        const line = p.price * q;
        subtotal += line;
        return `
          <div class="cart-item" data-id="${id}">
            <div class="cart-item-img">
              <img src="${p.img}" alt="${p.name}" />
            </div>
            <div class="cart-item-info">
              <div class="cart-item-name">${p.name}</div>
              <div>
                <span class="cart-item-price">${formatPrice(p.price)}</span>
                ${p.old ? `<span class="cart-item-old">${formatPrice(p.old)}</span>` : ""}
              </div>
              <div class="cart-qty">
                <button type="button" data-action="dec" data-id="${id}" aria-label="შემცირება">−</button>
                <span>${q}</span>
                <button type="button" data-action="inc" data-id="${id}" aria-label="გაზრდა">+</button>
              </div>
            </div>
            <button class="cart-item-remove" type="button" data-action="remove" data-id="${id}" title="წაშლა" aria-label="წაშლა">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>
            </button>
          </div>
        `;
      }).join("");

      const shippingFree = subtotal >= 100;
      cartSubtotalEl.textContent = formatPrice(subtotal);
      cartShippingEl.textContent = shippingFree ? "უფასო" : "15 ₾";
      cartShippingEl.style.color = shippingFree ? "var(--green)" : "";
      const total = subtotal + (shippingFree ? 0 : 15);
      cartTotalEl.textContent = formatPrice(total);
    }

    // cart item buttons (event delegation)
    cartItemsEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const id = btn.dataset.id;
      const action = btn.dataset.action;
      if (action === "inc") setQty(id, (cart[id] || 0) + 1);
      else if (action === "dec") setQty(id, (cart[id] || 0) - 1);
      else if (action === "remove") removeFromCart(id);
    });

    document.getElementById("cartBtn").addEventListener("click", openCart);
    document.getElementById("cartClose").addEventListener("click", closeCart);
    cartOverlay.addEventListener("click", closeCart);
    document.getElementById("cartContinue").addEventListener("click", closeCart);
    document.getElementById("cartClear").addEventListener("click", clearCart);
    document.getElementById("cartCheckout").addEventListener("click", () => {
      if (cartTotalQty() === 0) return;
      showToast("გადახდა წარმატებით დაიწყო 🎉");
      clearCart();
      closeCart();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeCart();
    });

    function renderProducts(list) {
      grid.innerHTML = "";
      resultCount.textContent = list.length;
      list.forEach((p) => {
        const disc = discountPercent(p);
        const card = document.createElement("article");
        card.className = "product-card";
        card.dataset.price = p.price;
        card.dataset.name = p.name.toLowerCase();
        card.innerHTML = `
          <div class="card-badges">
            ${p.bf ? '<span class="badge-bf">Black Friday</span>' : ""}
            ${p.new ? '<span class="badge-new">NEW</span>' : ""}
            ${disc > 0 ? `<span class="badge-discount">-${disc}%</span>` : ""}
          </div>
          <div class="card-image">
            <img src="${p.img}" alt="${p.name}" loading="lazy" width="600" height="600" />
          </div>
          <div class="card-body">
            <div class="price-row">
              <span class="price-current">${formatPrice(p.price)}</span>
              ${p.old ? `<span class="price-old">${formatPrice(p.old)}</span>` : ""}
              ${disc > 0 ? `<span class="price-save">დაზოგე ${formatPrice(p.old - p.price)}</span>` : ""}
            </div>
            <a href="#" class="product-name">${p.name}</a>
            <div class="product-meta">${p.storage} · ${p.chip}</div>
            <div class="card-actions">
              <button class="btn-compare" type="button" title="შედარება" aria-label="შედარება">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M4 4l5 5"/></svg>
              </button>
              <button class="btn-cart" type="button" data-id="${p.id}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6h15l-1.5 9h-12z"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M6 6L5 3H2"/></svg>
                დამატება
              </button>
            </div>
          </div>
        `;
        grid.appendChild(card);
      });

      document.querySelectorAll(".btn-cart").forEach((btn) => {
        btn.addEventListener("click", () => addToCart(btn.dataset.id));
      });
    }

    function showToast(msg) {
      toastText.textContent = msg;
      toast.classList.add("show");
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
    }

    updateCartBadge();

    // Filters + search + sort
    function applyFilters() {
      const min = +document.getElementById("minPrice").value || 0;
      const max = +document.getElementById("maxPrice").value || 99999;
      const q = (document.getElementById("searchInput").value || "").toLowerCase().trim();
      const sort = document.getElementById("sortSelect").value;

      let list = products.filter((p) => {
        if (p.price < min || p.price > max) return false;
        if (q && !p.name.toLowerCase().includes(q)) return false;
        return true;
      });

      if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
      else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
      else if (sort === "discount") list.sort((a, b) => discountPercent(b) - discountPercent(a));

      renderProducts(list);
    }

    document.getElementById("minPrice").addEventListener("input", applyFilters);
    document.getElementById("maxPrice").addEventListener("input", applyFilters);
    document.getElementById("searchInput").addEventListener("input", applyFilters);
    document.getElementById("sortSelect").addEventListener("change", applyFilters);

    // Collapse filters
    document.querySelectorAll("[data-toggle]").forEach((el) => {
      el.addEventListener("click", () => {
        el.closest(".filter-group").classList.toggle("collapsed");
      });
    });

    // Countdown (ends in ~2 days from now for demo)
    const end = Date.now() + (2 * 24 * 60 * 60 + 14 * 60 * 60 + 37 * 60 + 9) * 1000;
    function tick() {
      const diff = Math.max(0, end - Date.now());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      document.getElementById("tDays").textContent = String(d).padStart(2, "0");
      document.getElementById("tHours").textContent = String(h).padStart(2, "0");
      document.getElementById("tMins").textContent = String(m).padStart(2, "0");
      document.getElementById("tSecs").textContent = String(s).padStart(2, "0");
    }
    tick();
    setInterval(tick, 1000);

    // Initial render
    renderProducts(products);