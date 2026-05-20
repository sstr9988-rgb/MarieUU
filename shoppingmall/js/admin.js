let adminProducts = [];
let adminOrders = [];

document.addEventListener("DOMContentLoaded", async () => {
  updateCartBadge();
  setupTabs();
  setupProductForm();
  setupOrderModal();
  await Promise.all([loadAdminProducts(), loadAdminOrders()]);
});

function setupTabs() {
  document.querySelectorAll(".tab-btn").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((item) => item.classList.remove("active"));
      document.querySelectorAll(".tab-content").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      document.getElementById(`${button.dataset.tab}Tab`).classList.add("active");
    });
  });
}

function setupProductForm() {
  document.getElementById("cancelEditBtn").addEventListener("click", resetProductForm);
  document.getElementById("productForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const product = {
      id: document.getElementById("editingProductId").value || null,
      name: document.getElementById("productName").value.trim(),
      category: document.getElementById("productCategory").value,
      price: document.getElementById("productPrice").value,
      discountPrice: document.getElementById("discountPrice").value,
      stock: document.getElementById("stock").value,
      status: document.getElementById("status").value,
      imageUrl: document.getElementById("imageUrl").value.trim(),
      description: document.getElementById("description").value.trim()
    };

    await saveProduct(product);
    showToast(product.id ? "상품을 수정했습니다." : "상품을 등록했습니다.");
    resetProductForm();
    await loadAdminProducts();
  });
}

async function loadAdminProducts() {
  const list = document.getElementById("productsList");
  list.innerHTML = '<div class="loading">상품을 불러오는 중입니다.</div>';

  try {
    adminProducts = await getProducts(true);
    if (adminProducts.length === 0) {
      list.innerHTML = '<div class="empty-state">등록된 상품이 없습니다.</div>';
      return;
    }

    list.innerHTML = adminProducts.map((product) => `
      <article class="list-item">
        <div class="thumb">
          ${product.imageUrl ? `<img src="${escapeHtml(product.imageUrl)}" alt="">` : ""}
        </div>
        <div>
          <h3>${escapeHtml(product.name)}</h3>
          <p>${escapeHtml(CATEGORY_LABELS[product.category] || product.category)} · ${formatPrice(getSalePrice(product))} · ${escapeHtml(product.status)}</p>
        </div>
        <div class="list-actions">
          <button class="btn btn-secondary edit-product" type="button" data-id="${escapeHtml(product.id)}">수정</button>
          <button class="btn btn-ghost delete-product" type="button" data-id="${escapeHtml(product.id)}">삭제</button>
        </div>
      </article>
    `).join("");

    document.querySelectorAll(".edit-product").forEach((button) => {
      button.addEventListener("click", () => editProduct(button.dataset.id));
    });
    document.querySelectorAll(".delete-product").forEach((button) => {
      button.addEventListener("click", async () => {
        if (!confirm("상품을 삭제하시겠습니까?")) return;
        await deleteProductById(button.dataset.id);
        await loadAdminProducts();
        showToast("상품을 삭제했습니다.");
      });
    });
  } catch (error) {
    console.error(error);
    list.innerHTML = '<div class="empty-state">상품을 불러오지 못했습니다.</div>';
  }
}

function editProduct(productId) {
  const product = adminProducts.find((item) => item.id === productId);
  if (!product) return;
  document.getElementById("productFormTitle").textContent = "상품 수정";
  document.getElementById("editingProductId").value = product.id;
  document.getElementById("productName").value = product.name || "";
  document.getElementById("productCategory").value = product.category || "";
  document.getElementById("productPrice").value = product.price || "";
  document.getElementById("discountPrice").value = product.discountPrice || "";
  document.getElementById("stock").value = product.stock ?? 0;
  document.getElementById("status").value = product.status || "active";
  document.getElementById("imageUrl").value = product.imageUrl || "";
  document.getElementById("description").value = product.description || "";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetProductForm() {
  document.getElementById("productFormTitle").textContent = "상품 등록";
  document.getElementById("productForm").reset();
  document.getElementById("editingProductId").value = "";
  document.getElementById("stock").value = 999;
  document.getElementById("status").value = "active";
}

async function loadAdminOrders() {
  const list = document.getElementById("ordersList");
  list.innerHTML = '<tr><td colspan="9" class="loading">주문을 불러오는 중입니다.</td></tr>';

  try {
    adminOrders = await getOrders();
    if (adminOrders.length === 0) {
      list.innerHTML = '<tr><td colspan="9" class="empty-cell">주문이 없습니다.</td></tr>';
      return;
    }

    list.innerHTML = adminOrders.map((order) => `
      <tr>
        <td>${escapeHtml(order.orderId || order.id)}</td>
        <td>${escapeHtml(order.customerName)}</td>
        <td>${escapeHtml(order.phone)}</td>
        <td>${order.items.map((item) => `${escapeHtml(item.name)} x ${Number(item.quantity)}`).join("<br>")}</td>
        <td>${formatPrice(order.totalPrice)}</td>
        <td>${escapeHtml(PAYMENT_STATUS[order.paymentStatus] || order.paymentStatus)}</td>
        <td><span class="status ${escapeHtml(order.orderStatus)}">${escapeHtml(ORDER_STATUS[order.orderStatus] || order.orderStatus)}</span></td>
        <td>${formatDate(order.createdAt)}</td>
        <td><button class="btn btn-secondary view-order" type="button" data-id="${escapeHtml(order.id)}">보기</button></td>
      </tr>
    `).join("");

    document.querySelectorAll(".view-order").forEach((button) => {
      button.addEventListener("click", () => showOrderDetail(button.dataset.id));
    });
  } catch (error) {
    console.error(error);
    list.innerHTML = '<tr><td colspan="9" class="empty-cell">주문을 불러오지 못했습니다.</td></tr>';
  }
}

function setupOrderModal() {
  const modal = document.getElementById("orderModal");
  modal.querySelector(".modal-close").addEventListener("click", closeOrderModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeOrderModal();
  });
}

function closeOrderModal() {
  const modal = document.getElementById("orderModal");
  modal.classList.remove("active");
  modal.setAttribute("aria-hidden", "true");
}

function showOrderDetail(orderId) {
  const order = adminOrders.find((item) => item.id === orderId);
  if (!order) return;

  document.getElementById("orderModalBody").innerHTML = `
    <div class="order-detail">
      <h2>주문 상세</h2>
      <div class="summary-row"><span>주문번호</span><strong>${escapeHtml(order.orderId || order.id)}</strong></div>
      <div class="summary-row"><span>고객명</span><strong>${escapeHtml(order.customerName)}</strong></div>
      <div class="summary-row"><span>연락처</span><strong>${escapeHtml(order.phone)}</strong></div>
      <div class="summary-row"><span>주소</span><strong>${escapeHtml(order.address)}</strong></div>
      <div class="summary-row"><span>요청사항</span><strong>${escapeHtml(order.memo || "-")}</strong></div>
      <h3>상품</h3>
      ${order.items.map((item) => `
        <div class="order-item">
          <span>${escapeHtml(item.name)} x ${Number(item.quantity)}</span>
          <strong>${formatPrice(item.price * item.quantity)}</strong>
        </div>
      `).join("")}
      <div class="summary-row total"><span>총 금액</span><strong>${formatPrice(order.totalPrice)}</strong></div>
      <label>주문상태
        <select id="orderStatusSelect">
          ${Object.entries(ORDER_STATUS).map(([value, label]) => `<option value="${value}" ${order.orderStatus === value ? "selected" : ""}>${label}</option>`).join("")}
        </select>
      </label>
      <button class="btn btn-primary btn-full" id="saveOrderStatusBtn" type="button">상태 저장</button>
    </div>
  `;

  document.getElementById("saveOrderStatusBtn").addEventListener("click", async () => {
    await updateOrderStatus(order.id, document.getElementById("orderStatusSelect").value);
    showToast("주문상태를 변경했습니다.");
    closeOrderModal();
    await loadAdminOrders();
  });

  const modal = document.getElementById("orderModal");
  modal.classList.add("active");
  modal.setAttribute("aria-hidden", "false");
}
