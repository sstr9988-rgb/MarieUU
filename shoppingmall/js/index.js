let allProducts = [];
let currentCategory = "all";

document.addEventListener("DOMContentLoaded", async () => {
  updateCartBadge();
  setupFilters();
  setupModal();
  await loadProducts();
});

async function loadProducts() {
  const grid = document.getElementById("productsGrid");
  grid.innerHTML = '<div class="loading">상품을 불러오는 중입니다.</div>';

  try {
    allProducts = await getProducts(false);
    renderProducts();
  } catch (error) {
    console.error(error);
    grid.innerHTML = '<div class="empty-state">상품을 불러오지 못했습니다.</div>';
  }
}

function setupFilters() {
  document.querySelectorAll(".filter-btn").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      currentCategory = button.dataset.category;
      renderProducts();
    });
  });
}

function renderProducts() {
  const grid = document.getElementById("productsGrid");
  const products = currentCategory === "all"
    ? allProducts
    : allProducts.filter((product) => product.category === currentCategory);

  if (products.length === 0) {
    grid.innerHTML = '<div class="empty-state">표시할 상품이 없습니다.</div>';
    return;
  }

  grid.innerHTML = products.map((product) => {
    const salePrice = getSalePrice(product);
    return `
      <article class="product-card" data-id="${escapeHtml(product.id)}">
        <div class="product-image">
          ${product.imageUrl
            ? `<img src="${escapeHtml(product.imageUrl)}" alt="${escapeHtml(product.name)}">`
            : `<span>${escapeHtml(CATEGORY_LABELS[product.category] || "상품")}</span>`}
        </div>
        <div class="product-body">
          <div class="product-meta">
            <span>${escapeHtml(CATEGORY_LABELS[product.category] || product.category)}</span>
            <span>${escapeHtml(product.status === "soldout" ? "품절" : "판매중")}</span>
          </div>
          <h3>${escapeHtml(product.name)}</h3>
          <p>${escapeHtml(product.description)}</p>
          <div class="price-row">
            <strong>${formatPrice(salePrice)}</strong>
            ${product.discountPrice ? `<del>${formatPrice(product.price)}</del>` : ""}
          </div>
          <div class="product-actions">
            <button class="btn btn-secondary detail-btn" type="button" data-id="${escapeHtml(product.id)}">상세</button>
            <button class="btn btn-primary cart-btn" type="button" data-id="${escapeHtml(product.id)}" ${product.status === "soldout" ? "disabled" : ""}>장바구니</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  document.querySelectorAll(".detail-btn, .product-card").forEach((element) => {
    element.addEventListener("click", (event) => {
      if (event.target.classList.contains("cart-btn")) return;
      const product = allProducts.find((item) => item.id === element.dataset.id);
      if (product) showProductDetail(product);
    });
  });

  document.querySelectorAll(".cart-btn").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      const product = allProducts.find((item) => item.id === button.dataset.id);
      if (!product) return;
      Cart.add(product);
      showToast("장바구니에 담았습니다.");
    });
  });
}

function setupModal() {
  const modal = document.getElementById("productModal");
  modal.querySelector(".modal-close").addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
}

function closeModal() {
  const modal = document.getElementById("productModal");
  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");
}

function showProductDetail(product) {
  const modal = document.getElementById("productModal");
  const body = document.getElementById("modalBody");
  body.innerHTML = `
    <div class="detail-view">
      <div class="detail-image">
        ${product.imageUrl
          ? `<img src="${escapeHtml(product.imageUrl)}" alt="${escapeHtml(product.name)}">`
          : `<span>${escapeHtml(CATEGORY_LABELS[product.category] || "상품")}</span>`}
      </div>
      <div>
        <span class="pill">${escapeHtml(CATEGORY_LABELS[product.category] || product.category)}</span>
        <h2>${escapeHtml(product.name)}</h2>
        <p>${escapeHtml(product.description)}</p>
        <div class="summary-row"><span>재고</span><strong>${Number(product.stock || 0)}</strong></div>
        <div class="summary-row total"><span>가격</span><strong>${formatPrice(getSalePrice(product))}</strong></div>
        <button class="btn btn-primary btn-full" id="modalCartBtn" type="button">장바구니 담기</button>
      </div>
    </div>
  `;
  document.getElementById("modalCartBtn").addEventListener("click", () => {
    Cart.add(product);
    showToast("장바구니에 담았습니다.");
    closeModal();
  });
  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
}
