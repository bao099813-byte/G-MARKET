function getCart() {
  const savedCart = readStorage(CART_KEY, []);
  const quantities = new Map();

  if (!Array.isArray(savedCart)) {
    return [];
  }

  savedCart.forEach(item => {
    const id = typeof item === "number" ? item : Number(item.id);
    const quantity = typeof item === "number" ? 1 : Number(item.quantity);
    if (Number.isInteger(id) && Number.isInteger(quantity) && quantity > 0) {
      quantities.set(id, (quantities.get(id) || 0) + quantity);
    }
  });

  return Array.from(quantities, ([id, quantity]) => ({ id, quantity }));
}

function saveCart(cart) {
  saveStorage(CART_KEY, cart);
  updateCartCount();
}

function updateCartCount() {
  const badge = document.getElementById("cartCount");
  if (badge) {
    badge.textContent = getCart().reduce((total, item) => total + item.quantity, 0);
  }
}

function addToCart(productId) {
  const id = Number(productId);
  if (!getCatalog().some(product => product.id === id)) {
    alert("Không tìm thấy sản phẩm này.");
    return;
  }

  const cart = getCart();
  const item = cart.find(product => product.id === id);
  if (item) {
    item.quantity += 1;
  } else {
    cart.push({ id, quantity: 1 });
  }

  saveCart(cart);
  renderCart();
  alert("Đã thêm sản phẩm vào giỏ hàng.");
}

function updateCartQuantity(productId, quantity) {
  const id = Number(productId);
  const nextQuantity = Number(quantity);
  if (!Number.isInteger(nextQuantity) || nextQuantity < 1) {
    renderCart();
    return;
  }

  const cart = getCart();
  const item = cart.find(product => product.id === id);
  if (item) {
    item.quantity = nextQuantity;
    saveCart(cart);
    renderCart();
  }
}

function changeCartQuantity(productId, change) {
  const cart = getCart();
  const item = cart.find(product => product.id === Number(productId));
  if (item) {
    updateCartQuantity(productId, item.quantity + Number(change));
  }
}

function removeFromCart(productId) {
  const cart = getCart().filter(item => item.id !== Number(productId));
  saveCart(cart);
  renderCart();
}

function renderCart() {
  const container = document.getElementById("cartContainer");
  if (!container) return;

  const catalog = getCatalog();
  const cart = getCart();
  const validItems = cart.filter(item => catalog.some(product => product.id === item.id));
  if (validItems.length !== cart.length) {
    saveCart(validItems);
  }

  if (validItems.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <i class="fa-solid fa-cart-arrow-down"></i>
        <h2>Giỏ hàng của bạn đang trống</h2>
        <p>Hãy quay lại cửa hàng để chọn sản phẩm nhé!</p>
        <a href="products.html" class="btn btn-primary">Xem sản phẩm</a>
      </div>
    `;
    return;
  }

  let total = 0;
  const rows = validItems.map(item => {
    const product = catalog.find(entry => entry.id === item.id);
    const subtotal = product.price * item.quantity;
    total += subtotal;
    return `
      <article class="cart-item">
        <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}">
        <div class="cart-item-info">
          <h2>${escapeHTML(product.name)}</h2>
          <p class="product-price">${formatCurrency(product.price)}</p>
          <div class="quantity-controls">
            <button type="button" aria-label="Giảm số lượng" data-quantity-change="${product.id}" data-change="-1">−</button>
            <input type="number" min="1" value="${item.quantity}" aria-label="Số lượng ${escapeHTML(product.name)}" data-quantity-input="${product.id}">
            <button type="button" aria-label="Tăng số lượng" data-quantity-change="${product.id}" data-change="1">+</button>
            <button type="button" class="remove-item" data-remove-from-cart="${product.id}">
              <i class="fa-solid fa-trash"></i> Xóa
            </button>
          </div>
        </div>
        <strong class="cart-subtotal">${formatCurrency(subtotal)}</strong>
      </article>
    `;
  }).join("");

  container.innerHTML = `
    <div class="cart-layout">
      <div class="cart-items">${rows}</div>
      <aside class="cart-summary">
        <h2>Tổng thanh toán</h2>
        <p><span>Tổng tiền hàng</span><strong>${formatCurrency(total)}</strong></p>
        <button type="button" class="btn btn-primary" id="checkoutButton">Tiến hành thanh toán</button>
      </aside>
    </div>
  `;
}
