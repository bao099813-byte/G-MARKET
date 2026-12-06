function initializePage() {
  const savedTheme = readStorage("gmarket_theme", "dark");
  setTheme(savedTheme === "light" ? "light" : "dark");
  renderUser();
  updateCartCount();
  renderProducts();
  renderProductDetail();
  renderCart();
  initializeAuthForms();

  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => navMenu.classList.toggle("active"));
  }

  const themeToggle = document.getElementById("themeToggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    });
  }

  const userName = document.getElementById("userName");
  if (userName) {
    userName.addEventListener("click", () => {
      if (confirm("Bạn muốn đăng xuất khỏi G-Market?")) {
        localStorage.removeItem(CURRENT_USER_KEY);
        localStorage.removeItem("currentUser");
        renderUser();
        window.location.href = window.location.pathname.toLowerCase().includes("/webpages/")
          ? "../index.html"
          : "index.html";
      }
    });
  }

  document.addEventListener("click", event => {
    const addButton = event.target.closest("[data-add-to-cart]");
    if (addButton) addToCart(addButton.dataset.addToCart);

    const quantityButton = event.target.closest("[data-quantity-change]");
    if (quantityButton) {
      changeCartQuantity(quantityButton.dataset.quantityChange, quantityButton.dataset.change);
    }

    const removeButton = event.target.closest("[data-remove-from-cart]");
    if (removeButton) removeFromCart(removeButton.dataset.removeFromCart);

    const categoryButton = event.target.closest("[data-category]");
    if (categoryButton) {
      selectedCategory = categoryButton.dataset.category;
      document.querySelectorAll(".filter-btn").forEach(button => button.classList.remove("active"));
      categoryButton.classList.add("active");
      renderProducts();
    }

    if (event.target.closest("#checkoutButton")) {
      alert("Đặt hàng thành công! Cảm ơn bạn đã mua sắm tại G-Market.");
      saveCart([]);
      renderCart();
    }
  });

  document.addEventListener("change", event => {
    if (event.target.matches("[data-quantity-input]")) {
      updateCartQuantity(event.target.dataset.quantityInput, event.target.value);
    }
  });

  const searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.addEventListener("input", renderProducts);

  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", event => {
      event.preventDefault();
      alert("Cảm ơn bạn đã gửi tin nhắn. Đội ngũ G-Market sẽ sớm liên hệ lại.");
      event.target.reset();
    });
  }

  window.addEventListener("storage", event => {
    if ([CART_KEY, CURRENT_USER_KEY, API_PRODUCTS_KEY].includes(event.key)) {
      apiProducts = readStorage(API_PRODUCTS_KEY, []);
      renderUser();
      updateCartCount();
      renderProducts();
      renderProductDetail();
      renderCart();
    }
  });

  const catalogPage = document.getElementById("productGrid") ||
    document.getElementById("fullProductGrid") ||
    document.getElementById("productDetailContainer") ||
    document.getElementById("cartContainer");
  if (catalogPage) loadApiProducts();
}

document.addEventListener("DOMContentLoaded", initializePage);
