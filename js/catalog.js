function renderProducts() {
  const grid = document.getElementById("productGrid") || document.getElementById("fullProductGrid");
  if (!grid) return;

  const detailPage = window.location.pathname.toLowerCase().includes("/webpages/")
    ? "detail.html"
    : "webpages/detail.html";
  const searchInput = document.getElementById("searchInput");
  const searchText = searchInput ? searchInput.value.trim().toLocaleLowerCase("vi") : "";
  let visibleProducts = getCatalog();

  if (selectedCategory !== "All") {
    visibleProducts = visibleProducts.filter(product => product.category === selectedCategory);
  }
  if (searchText) {
    visibleProducts = visibleProducts.filter(product =>
      `${product.name} ${product.category}`.toLocaleLowerCase("vi").includes(searchText)
    );
  }
  if (grid.id === "productGrid") {
    visibleProducts = visibleProducts.slice(0, 4);
  }

  if (visibleProducts.length === 0) {
    grid.innerHTML = '<p class="empty-message">Không tìm thấy sản phẩm phù hợp.</p>';
    return;
  }

  grid.innerHTML = visibleProducts.map(product => `
    <article class="product-card">
      <a href="${detailPage}?id=${product.id}">
        <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" class="product-img">
      </a>
      <div class="product-info">
        <span class="product-category">${escapeHTML(product.category)}</span>
        <h3 class="product-title">
          <a href="${detailPage}?id=${product.id}">${escapeHTML(product.name)}</a>
        </h3>
        <p class="product-price">${formatCurrency(product.price)}</p>
        <button class="btn btn-primary" type="button" data-add-to-cart="${product.id}">
          <i class="fa-solid fa-cart-plus"></i> Thêm vào giỏ
        </button>
      </div>
    </article>
  `).join("");
}

function renderProductDetail() {
  const container = document.getElementById("productDetailContainer");
  if (!container) return;

  const productId = Number(new URLSearchParams(window.location.search).get("id"));
  const product = getCatalog().find(item => item.id === productId);
  if (!product) {
    container.innerHTML = '<p class="empty-message">Không tìm thấy sản phẩm. <a href="products.html">Quay lại cửa hàng</a></p>';
    return;
  }

  container.innerHTML = `
    <div class="detail-img-box">
      <img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}">
    </div>
    <div class="detail-info">
      <span class="badge">${escapeHTML(product.category)}</span>
      <h1>${escapeHTML(product.name)}</h1>
      <div class="detail-price">${formatCurrency(product.price)}</div>
      <p class="detail-desc">${escapeHTML(product.description || "Sản phẩm gaming dành cho bạn.")}</p>
      <ul class="specs-list">
        <li><i class="fa-solid fa-check"></i> Sản phẩm dành cho game thủ</li>
        <li><i class="fa-solid fa-bolt"></i> Đặt hàng nhanh chóng</li>
        <li><i class="fa-solid fa-shield-halved"></i> Hỗ trợ khách hàng G-Market</li>
      </ul>
      <button class="btn btn-primary" type="button" data-add-to-cart="${product.id}">
        <i class="fa-solid fa-cart-plus"></i> Thêm vào giỏ hàng
      </button>
    </div>
  `;
}

async function loadApiProducts() {
  const status = document.getElementById("apiStatus");
  try {
    const response = await fetch("https://dummyjson.com/products/category/laptops?limit=6");
    if (!response.ok) {
      throw new Error(`API phản hồi ${response.status}`);
    }

    const data = await response.json();
    apiProducts = data.products.map(product => ({
      id: 10000 + Number(product.id),
      name: `Gaming Gear: ${product.title}`,
      price: Math.round(Number(product.price) * 25000),
      image: product.thumbnail,
      category: "Gaming Gear",
      description: product.description
    }));
    saveStorage(API_PRODUCTS_KEY, apiProducts);
    if (status) status.textContent = "Một số sản phẩm thiết bị công nghệ được tải từ DummyJSON.";
    renderProducts();
    renderProductDetail();
    renderCart();
  } catch (error) {
    console.error("Không thể tải sản phẩm từ DummyJSON:", error);
    if (status) status.textContent = "Không tải được dữ liệu API. Cửa hàng vẫn hiển thị sản phẩm có sẵn.";
  }
}
