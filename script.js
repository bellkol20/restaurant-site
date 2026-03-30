document.addEventListener("DOMContentLoaded", () => {
  const CART_STORAGE_KEY = "sunsetBistroCart";

  function formatCurrency(value) {
    return `$${value.toFixed(2)}`;
  }

  function getStoredCart() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }

  function getCartItemCount(cart) {
    return cart.reduce((total, item) => total + item.quantity, 0);
  }

  function renderCartBadge() {
    const cartCountBadge = document.getElementById("cartCount");
    if (!cartCountBadge) return;
    const count = getCartItemCount(getStoredCart());
    cartCountBadge.textContent = String(count);
  }

  const yearSpan = document.getElementById("year");
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      mainNav.classList.toggle("is-open");
      navToggle.classList.toggle("is-open");
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("is-open");
        navToggle.classList.remove("is-open");
      });
    });
  }

  const slider = document.getElementById("gallerySlider");
  if (slider) {
    const track = slider.querySelector(".slider-track");
    const slides = Array.from(slider.querySelectorAll(".slide"));
    const prevBtn = slider.querySelector(".prev");
    const nextBtn = slider.querySelector(".next");
    const dotsContainer = slider.querySelector(".slider-dots");

    if (!track || slides.length === 0 || !prevBtn || !nextBtn || !dotsContainer) return;

    let currentIndex = 0;

    slides.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.className = "slider-dot";
      if (index === 0) dot.classList.add("is-active");
      dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
      dot.addEventListener("click", () => goToSlide(index));
      dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.querySelectorAll(".slider-dot"));

    function goToSlide(index) {
      currentIndex = (index + slides.length) % slides.length;
      const offset = -currentIndex * 100;
      track.style.transform = `translateX(${offset}%)`;
      dots.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === currentIndex);
      });
    }

    prevBtn.addEventListener("click", () => {
      goToSlide(currentIndex - 1);
    });

    nextBtn.addEventListener("click", () => {
      goToSlide(currentIndex + 1);
    });

    let autoSlideId = setInterval(() => {
      goToSlide(currentIndex + 1);
    }, 5000);

    slider.addEventListener("mouseenter", () => clearInterval(autoSlideId));
    slider.addEventListener("mouseleave", () => {
      autoSlideId = setInterval(() => {
        goToSlide(currentIndex + 1);
      }, 5000);
    });
  }

  renderCartBadge();

  const menuButtons = Array.from(document.querySelectorAll(".add-to-cart-btn"));
  const cartItemsList = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  const clearCartBtn = document.getElementById("clearCartBtn");
  const cartEmptyMessage = document.getElementById("cartEmptyMessage");

  if (menuButtons.length > 0 && cartItemsList && cartTotal && clearCartBtn && cartEmptyMessage) {
    let cart = getStoredCart();

    function renderCart() {
      cartItemsList.innerHTML = "";
      const hasItems = cart.length > 0;
      cartEmptyMessage.style.display = hasItems ? "none" : "block";
      clearCartBtn.disabled = !hasItems;

      if (!hasItems) {
        cartTotal.textContent = formatCurrency(0);
        renderCartBadge();
        return;
      }

      let total = 0;

      cart.forEach((item) => {
        const lineTotal = item.price * item.quantity;
        total += lineTotal;

        const itemElement = document.createElement("li");
        itemElement.className = "cart-item";
        itemElement.innerHTML = `
          <span class="cart-item-name">${item.name}</span>
          <div class="cart-item-meta">
            <button class="cart-qty-btn" data-action="decrease" data-name="${item.name}" aria-label="Decrease quantity for ${item.name}" type="button">-</button>
            <span>Qty: ${item.quantity}</span>
            <button class="cart-qty-btn" data-action="increase" data-name="${item.name}" aria-label="Increase quantity for ${item.name}" type="button">+</button>
            <span>${formatCurrency(item.price)} each</span>
            <span>Line: ${formatCurrency(lineTotal)}</span>
            <button class="remove-item-btn" data-action="remove" data-name="${item.name}" type="button">Remove</button>
          </div>
        `;

        cartItemsList.appendChild(itemElement);
      });

      cartTotal.textContent = formatCurrency(total);
      renderCartBadge();
    }

    function addItemToCart(name, price) {
      const existingItem = cart.find((item) => item.name === name);
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cart.push({ name, price, quantity: 1 });
      }
      saveCart(cart);
      renderCart();
    }

    function updateItemQuantity(name, action) {
      cart = cart
        .map((item) => {
          if (item.name !== name) return item;
          const updatedQty = action === "increase" ? item.quantity + 1 : item.quantity - 1;
          return { ...item, quantity: updatedQty };
        })
        .filter((item) => item.quantity > 0);

      saveCart(cart);
      renderCart();
    }

    function removeItem(name) {
      cart = cart.filter((item) => item.name !== name);
      saveCart(cart);
      renderCart();
    }

    menuButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const name = button.dataset.name;
        const price = Number(button.dataset.price);
        if (!name || Number.isNaN(price)) return;
        addItemToCart(name, price);
      });
    });

    cartItemsList.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const action = target.dataset.action;
      const name = target.dataset.name;
      if (!action || !name) return;

      if (action === "increase" || action === "decrease") {
        updateItemQuantity(name, action);
      } else if (action === "remove") {
        removeItem(name);
      }
    });

    clearCartBtn.addEventListener("click", () => {
      cart = [];
      saveCart(cart);
      renderCart();
    });

    renderCart();
  }
});

